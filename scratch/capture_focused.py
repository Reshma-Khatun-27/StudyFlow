import subprocess, time, json, socket, base64, os, sys
from urllib.parse import urlparse
import urllib.request
import tempfile, shutil

temp_dir = tempfile.mkdtemp()
port = 9345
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

    def capture(name, w, h, mob, action_js=""):
        cdp("Emulation.setDeviceMetricsOverride", {"width": w, "height": h, "deviceScaleFactor": 2 if mob else 1, "mobile": mob})
        if action_js:
            cdp("Runtime.evaluate", {"expression": action_js})
            time.sleep(0.3)
        res = cdp("Page.captureScreenshot", {"captureBeyondViewport": False, "format": "png"})
        data = res.get("result", {}).get("data")
        if data:
            os.makedirs("scratch/focused_shots", exist_ok=True)
            with open(f"scratch/focused_shots/{name}.png", "wb") as f:
                f.write(base64.b64decode(data))
            print(f"Captured {name}.png")

    # 1. Mobile Deadline Alerts Popover
    capture("mobile_deadline_alerts", 375, 812, True, "switchView('dashboard'); toggleDeadlinePopover(true);")
    # 2. Desktop Deadline Alerts Popover
    capture("desktop_deadline_alerts", 1440, 900, False, "switchView('dashboard'); toggleDeadlinePopover(true);")
    # 3. Mobile Planner (Day Tabs + Active Day)
    capture("mobile_planner", 375, 812, True, "toggleDeadlinePopover(false); switchView('planner');")
    # 4. Mobile Timer
    capture("mobile_timer", 375, 812, True, "switchView('timer');")
    # 5. Laptop Timer
    capture("laptop_timer", 1024, 768, False, "switchView('timer');")
    # 6. Laptop Planner
    capture("laptop_planner", 1024, 768, False, "switchView('planner');")
    # 7. Mobile Task Modal
    capture("mobile_task_modal", 375, 812, True, "switchView('tasks'); openTaskModal();")
    # 8. Mobile Progress Summary
    capture("mobile_progress", 375, 812, True, "closeTaskModal(); switchView('progress');")

    print("Focused shots completed!")
finally:
    try:
        proc.terminate()
        proc.wait(timeout=3)
    except:
        pass
    shutil.rmtree(temp_dir, ignore_errors=True)
