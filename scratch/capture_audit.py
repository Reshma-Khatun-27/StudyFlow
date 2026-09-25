import subprocess, time, json, socket, base64, os, sys
from urllib.parse import urlparse
import urllib.request
import tempfile
import shutil

CHROME_PATH = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
temp_dir = tempfile.mkdtemp()
port = 9310
proc = subprocess.Popen([
    CHROME_PATH,
    "--headless=new",
    f"--remote-debugging-port={port}",
    f"--user-data-dir={temp_dir}",
    "--disable-gpu",
    "--no-first-run",
    "--no-default-browser-check",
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
    handshake = (
        f"GET {parsed.path} HTTP/1.1\r\n"
        f"Host: {parsed.hostname}:{parsed.port}\r\n"
        f"Upgrade: websocket\r\n"
        f"Connection: Upgrade\r\n"
        f"Sec-WebSocket-Key: {key}\r\n"
        f"Sec-WebSocket-Version: 13\r\n\r\n"
    )
    s.sendall(handshake.encode())
    resp = s.recv(4096).decode(errors='ignore')
    
    msg_id = 1
    def cdp(method, params=None):
        global msg_id
        current_id = msg_id
        msg_id += 1
        payload = json.dumps({"id": current_id, "method": method, "params": params or {}}).encode()
        frame = bytearray([0x81])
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
        frame.extend(bytearray(b ^ mask[i % 4] for i, b in enumerate(payload)))
        s.sendall(frame)
        
        while True:
            data = s.recv(65536)
            b1 = data[1]
            length = b1 & 0x7F
            offset = 2
            if length == 126:
                length = int.from_bytes(data[2:4], 'big')
                offset = 4
            elif length == 127:
                length = int.from_bytes(data[2:10], 'big')
                offset = 10
            payload_res = data[offset:offset+length]
            while len(payload_res) < length:
                payload_res += s.recv(length - len(payload_res))
            res = json.loads(payload_res.decode(errors='ignore'))
            if res.get("id") == current_id:
                return res

    def evaluate(expression):
        res = cdp("Runtime.evaluate", {"expression": expression, "returnByValue": True})
        return res.get("result", {}).get("result", {}).get("value")

    def screenshot(filename):
        res = cdp("Page.captureScreenshot", {"format": "png"})
        data = res.get("result", {}).get("data", "")
        if data:
            os.makedirs("scratch/audit_shots", exist_ok=True)
            with open(f"scratch/audit_shots/{filename}", "wb") as f:
                f.write(base64.b64decode(data))
            print(f"Saved scratch/audit_shots/{filename}")

    def set_viewport(width, height, is_mobile=False):
        cdp("Emulation.setDeviceMetricsOverride", {
            "width": width,
            "height": height,
            "deviceScaleFactor": 2 if is_mobile else 1,
            "mobile": is_mobile
        })

    viewports = [
        ("mobile", 375, 812, True),
        ("tablet", 768, 1024, False),
        ("laptop", 1024, 768, False),
        ("desktop", 1440, 900, False)
    ]
    views = ["dashboard", "subjects", "tasks", "planner", "timer", "progress"]

    for vp, w, h, mob in viewports:
        set_viewport(w, h, mob)
        for view in views:
            evaluate(f"switchView('{view}')")
            time.sleep(0.12)
            screenshot(f"{vp}_{view}.png")

    # Mobile drawer open
    set_viewport(375, 812, True)
    evaluate("document.getElementById('mobileMenuBtn').click()")
    time.sleep(0.3)
    screenshot("mobile_sidebar_open.png")
    evaluate("document.getElementById('sidebarCloseBtn').click()")
    time.sleep(0.2)

    # Mobile search modal
    evaluate("document.getElementById('mobileSearchBtn') && document.getElementById('mobileSearchBtn').click()")
    time.sleep(0.3)
    screenshot("mobile_search_open.png")
    evaluate("document.getElementById('closeGlobalSearchModalBtn') && document.getElementById('closeGlobalSearchModalBtn').click()")
    time.sleep(0.2)

    # Mobile task modal
    evaluate("switchView('tasks')")
    time.sleep(0.1)
    evaluate("document.getElementById('openAddTaskBtn') && document.getElementById('openAddTaskBtn').click()")
    time.sleep(0.3)
    screenshot("mobile_task_modal.png")
    evaluate("document.getElementById('closeTaskModalBtn') && document.getElementById('closeTaskModalBtn').click()")
    time.sleep(0.2)

    # Mobile subject modal
    evaluate("switchView('subjects')")
    time.sleep(0.1)
    evaluate("document.getElementById('openAddSubjectBtn') && document.getElementById('openAddSubjectBtn').click()")
    time.sleep(0.3)
    screenshot("mobile_subject_modal.png")
    evaluate("document.getElementById('closeSubjectModalBtn') && document.getElementById('closeSubjectModalBtn').click()")
    time.sleep(0.2)

    print("Audit screenshots captured successfully!")
finally:
    try:
        proc.terminate()
        proc.wait(timeout=3)
    except:
        pass
    shutil.rmtree(temp_dir, ignore_errors=True)
