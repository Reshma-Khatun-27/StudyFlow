import urllib.request, json, socket, base64, os, sys, subprocess, time, tempfile
from urllib.parse import urlparse

CHROME_PATH = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
port = 58921
temp_dir = tempfile.mkdtemp()
proc = subprocess.Popen([
    CHROME_PATH,
    "--headless=new",
    f"--remote-debugging-port={port}",
    f"--user-data-dir={temp_dir}",
    "--disable-gpu",
    "--no-first-run",
    "http://localhost:8089/index.html"
])
time.sleep(2.0)

try:
    with urllib.request.urlopen(f"http://localhost:{port}/json") as resp:
        tabs = json.loads(resp.read().decode())
    ws_url = tabs[0]["webSocketDebuggerUrl"]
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
    s.recv(4096)

    def eval_js(code):
        payload = json.dumps({"id": 1, "method": "Runtime.evaluate", "params": {"expression": code, "returnByValue": True}}).encode()
        frame = bytearray([0x81, 0x80 | len(payload)]) + os.urandom(4)
        frame.extend(bytearray(b ^ frame[2 + (i % 4)] for i, b in enumerate(payload)))
        s.sendall(frame)
        data = s.recv(65536)
        payload_res = data[2:]
        return json.loads(payload_res.decode(errors='ignore'))

    # Check search with input event
    r_search = eval_js("""
        (() => {
            const input = document.getElementById('globalSearchInput');
            input.value = 'Physics';
            input.dispatchEvent(new Event('input'));
            const items = document.querySelectorAll('.search-result-item');
            return { count: items.length, html: items[0] ? items[0].outerHTML : '' };
        })()
    """)
    print("Search result:", json.dumps(r_search, indent=2))

    # Check deadlineAlertsList
    r_alerts = eval_js("""
        (() => {
            const list = document.getElementById('deadlineAlertsList');
            return {
                exists: Boolean(list),
                innerHTML: list ? list.innerHTML.slice(0, 200) : null,
                itemsCount: list ? list.querySelectorAll('.alert-task-item').length : 0,
                emptyCount: list ? list.querySelectorAll('.search-empty-state').length : 0
            };
        })()
    """)
    print("Alerts result:", json.dumps(r_alerts, indent=2))

finally:
    proc.terminate()
