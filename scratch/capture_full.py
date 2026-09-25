import subprocess, time, json, socket, base64, os, sys
from urllib.parse import urlparse
import urllib.request
import tempfile, shutil

temp_dir = tempfile.mkdtemp()
port = 9330
proc = subprocess.Popen([
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    "--headless=new",
    f"--remote-debugging-port={port}",
    f"--user-data-dir={temp_dir}",
    "--disable-gpu",
    "http://localhost:8080/index.html"
])
time.sleep(2.5)

try:
    with urllib.request.urlopen(f"http://localhost:{port}/json") as resp:
        tabs = json.loads(resp.read().decode())
    pages = [t for t in tabs if t.get("type") == "page"]
    ws_url = (pages[0] if pages else tabs[0]).get("webSocketDebuggerUrl")
    parsed = urlparse(ws_url)
    s = socket.create_connection((parsed.hostname, parsed.port))
    key = base64.b64encode(os.urandom(16)).decode()
    s.sendall(f"GET {parsed.path} HTTP/1.1\r\nHost: {parsed.hostname}:{parsed.port}\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Key: {key}\r\nSec-WebSocket-Version: 13\r\n\r\n".encode())
    s.recv(4096)
    
    msg_id = 1
    def cdp(method, params=None):
        global msg_id
        mid = msg_id
        msg_id += 1
        p = json.dumps({"id": mid, "method": method, "params": params or {}}).encode()
        frame = bytearray([0x81])
        mask = os.urandom(4)
        length = len(p)
        if length < 126:
            frame.append(0x80 | length)
        elif length < 65536:
            frame.append(0x80 | 126)
            frame.extend(length.to_bytes(2, "big"))
        else:
            frame.append(0x80 | 127)
            frame.extend(length.to_bytes(8, "big"))
        frame.extend(mask)
        frame.extend(bytearray(b ^ mask[i % 4] for i, b in enumerate(p)))
        s.sendall(frame)
        while True:
            d = s.recv(65536)
            b1 = d[1]
            l = b1 & 0x7F
            off = 2
            if l == 126:
                l = int.from_bytes(d[2:4], "big")
                off = 4
            elif l == 127:
                l = int.from_bytes(d[2:10], "big")
                off = 10
            payload = d[off:off+l]
            while len(payload) < l:
                payload += s.recv(l - len(payload))
            res = json.loads(payload.decode(errors="ignore"))
            if res.get("id") == mid: return res

    def full_shot(vp, view, w, h, mob):
        cdp("Emulation.setDeviceMetricsOverride", {"width": w, "height": h, "deviceScaleFactor": 2 if mob else 1, "mobile": mob})
        cdp("Runtime.evaluate", {"expression": f"switchView('{view}')"})
        time.sleep(0.18)
        res = cdp("Page.captureScreenshot", {"captureBeyondViewport": True, "format": "png"})
        data = res.get("result", {}).get("data")
        if data:
            os.makedirs("scratch/full_shots", exist_ok=True)
            with open(f"scratch/full_shots/{vp}_{view}_full.png", "wb") as f:
                f.write(base64.b64decode(data))
            print(f"Captured {vp}_{view}_full.png")

    for vp, w, h, mob in [("mobile", 375, 812, True), ("tablet", 768, 1024, False), ("laptop", 1024, 768, False), ("desktop", 1440, 900, False)]:
        for v in ["dashboard", "subjects", "tasks", "planner", "timer", "progress"]:
            full_shot(vp, v, w, h, mob)

    print("All full page shots captured successfully!")
finally:
    try:
        proc.terminate()
        proc.wait(timeout=3)
    except:
        pass
    shutil.rmtree(temp_dir, ignore_errors=True)
