import subprocess
import time
import json
import socket
import base64
import os

# Start Chrome with remote debugging
CHROME_PATH = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
proc = subprocess.Popen([
    CHROME_PATH,
    "--headless=new",
    "--remote-debugging-port=9230",
    "--disable-gpu",
    "--window-size=375,812",
    "http://localhost:8080/index.html"
])

time.sleep(2)

import urllib.request

try:
    with urllib.request.urlopen("http://localhost:9230/json") as resp:
        tabs = json.loads(resp.read().decode())
    
    ws_url = None
    for tab in tabs:
        if "localhost:8080" in tab.get("url", ""):
            ws_url = tab.get("webSocketDebuggerUrl")
            break
    if not ws_url and tabs:
        ws_url = tabs[0].get("webSocketDebuggerUrl")
        
    print("Connecting to ws:", ws_url)
    
    # Simple RFC 6455 websocket handshake
    from urllib.parse import urlparse
    parsed = urlparse(ws_url)
    host = parsed.hostname
    port = parsed.port
    path = parsed.path
    
    s = socket.create_connection((host, port))
    
    key = base64.b64encode(os.urandom(16)).decode()
    handshake = (
        f"GET {path} HTTP/1.1\r\n"
        f"Host: {host}:{port}\r\n"
        f"Upgrade: websocket\r\n"
        f"Connection: Upgrade\r\n"
        f"Sec-WebSocket-Key: {key}\r\n"
        f"Sec-WebSocket-Version: 13\r\n\r\n"
    )
    s.sendall(handshake.encode())
    resp = s.recv(4096).decode(errors='ignore')
    if "101 " not in resp:
        print("Handshake failed:", resp)
        exit(1)
        
    print("WebSocket connected successfully!")
    
    def send_cdp(method, params=None, msg_id=1):
        payload = json.dumps({"id": msg_id, "method": method, "params": params or {}}).encode()
        # Framing client text message (masked)
        frame = bytearray()
        frame.append(0x81) # FIN + text
        mask = os.urandom(4)
        length = len(payload)
        if length < 126:
            frame.append(0x80 | length)
        elif length < 65536:
            frame.append(0x80 | 126)
            frame.extend(length.to_bytes(2, 'big'))
        else:
            frame.append(0x80 | 127)
            frame.extend(length.to_bytes(8, 'big'))
        frame.extend(mask)
        masked_payload = bytearray(b ^ mask[i % 4] for i, b in enumerate(payload))
        frame.extend(masked_payload)
        s.sendall(frame)
        
    def recv_cdp():
        # Receive frame
        data = s.recv(65536)
        # Parse unmasked server frame
        b0 = data[0]
        b1 = data[1]
        length = b1 & 0x7F
        offset = 2
        if length == 126:
            length = int.from_bytes(data[2:4], 'big')
            offset = 4
        elif length == 127:
            length = int.from_bytes(data[2:10], 'big')
            offset = 10
        payload = data[offset:offset+length]
        while len(payload) < length:
            payload += s.recv(length - len(payload))
        return json.loads(payload.decode(errors='ignore'))

    # Set mobile device metrics override (375x812, mobile: true)
    send_cdp("Emulation.setDeviceMetricsOverride", {
        "width": 375,
        "height": 812,
        "deviceScaleFactor": 2,
        "mobile": True
    }, msg_id=5)
    r_emu = recv_cdp()
    while r_emu.get("id") != 5:
        r_emu = recv_cdp()
    print("Emulation set successfully!")
        
    # Find elements whose scrollWidth or min-content forces width > 335
    js_eval = """
    (() => {
        const docW = 335;
        const res = [];
        document.querySelectorAll('*').forEach(el => {
            if (el.scrollWidth > 350 && el.id !== 'appSidebar' && !el.closest('#appSidebar')) {
                res.push({
                    tag: el.tagName.toLowerCase(),
                    id: el.id,
                    className: el.className,
                    scrollWidth: el.scrollWidth,
                    clientWidth: el.clientWidth,
                    offsetWidth: el.offsetWidth,
                    text: el.textContent.trim().slice(0, 30)
                });
            }
        });
        // Sort descending by scrollWidth
        res.sort((a, b) => b.scrollWidth - a.scrollWidth);
        return res.slice(0, 25);
    })()
    """
    
    send_cdp("Runtime.evaluate", {"expression": js_eval, "returnByValue": True}, msg_id=16)
    res = recv_cdp()
    while res.get("id") != 16:
        res = recv_cdp()
        
    print("TOP ELEMENTS WITH SCROLLWIDTH > 350:")
    print(json.dumps(res.get("result", {}).get("result", {}).get("value", []), indent=2))

finally:
    proc.terminate()
