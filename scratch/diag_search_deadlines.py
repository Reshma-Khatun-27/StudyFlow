import subprocess, tempfile, urllib.request, json, socket, os, time, sys

CHROME_CANDIDATES = [
    r'C:\Program Files\Google\Chrome\Application\chrome.exe',
    r'C:\Program Files (x86)\Google\Chrome\Application\chrome.exe',
    os.path.expandvars(r'%LOCALAPPDATA%\Google\Chrome\Application\chrome.exe')
]
chrome_bin = next((c for c in CHROME_CANDIDATES if os.path.exists(c)), None)

temp_dir = tempfile.mkdtemp(prefix='studyflow_diag_')
port = 52999
proc = subprocess.Popen([
    chrome_bin,
    '--headless=new',
    f'--remote-debugging-port={port}',
    f'--user-data-dir={temp_dir}',
    '--no-first-run',
    '--disable-gpu',
    'http://127.0.0.1:8089'
])

try:
    time.sleep(1.5)
    res = urllib.request.urlopen(f'http://127.0.0.1:{port}/json').read()
    tabs = json.loads(res)
    ws_url = tabs[0]['webSocketDebuggerUrl']

    from urllib.parse import urlparse
    p = urlparse(ws_url)
    s = socket.create_connection((p.hostname, p.port), timeout=5)

    key = 'dGhlIHNhbXBsZSBub25jZQ=='
    req = (
        f'GET {p.path} HTTP/1.1\r\n'
        f'Host: {p.hostname}:{p.port}\r\n'
        'Upgrade: websocket\r\n'
        'Connection: Upgrade\r\n'
        f'Sec-WebSocket-Key: {key}\r\n'
        'Sec-WebSocket-Version: 13\r\n\r\n'
    )
    s.sendall(req.encode())
    while b'\r\n\r\n' not in s.recv(4096):
        pass

    msg_id = 1
    def cdp(method, params=None):
        global msg_id
        current_id = msg_id
        msg_id += 1
        payload = json.dumps({'id': current_id, 'method': method, 'params': params or {}}).encode()
        frame = bytearray([0x81])
        mask = os.urandom(4)
        length = len(payload)
        if length < 126:
            frame.append(0x80 | length)
        elif length < 65536:
            frame.append(0x80 | 126)
            frame.extend(length.to_bytes(2, 'big'))
        frame.extend(mask)
        frame.extend(bytearray(b ^ mask[i % 4] for i, b in enumerate(payload)))
        s.sendall(frame)
        while True:
            data = s.recv(65536)
            if not data: return {}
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
            if res.get('id') == current_id:
                return res

    def evaluate(expr):
        r = cdp('Runtime.evaluate', {'expression': expr, 'returnByValue': True})
        return r

    cdp('Page.enable')
    cdp('Page.navigate', {'url': 'http://127.0.0.1:8089'})
    time.sleep(1.5)
    cdp('Runtime.enable')

    print('--- Global Search Modal & Input Check ---')
    print('openGlobalSearchModal exists?', evaluate('typeof openGlobalSearchModal'))
    print('triggerGlobalSearch exists?', evaluate('typeof triggerGlobalSearch'))
    evaluate('openGlobalSearchModal()')
    print('Input value after open:', evaluate('document.getElementById("globalSearchInput")?.value'))
    evaluate('document.getElementById("globalSearchInput").value = "Physics"')
    print('Input value after set:', evaluate('document.getElementById("globalSearchInput")?.value'))
    print('performGlobalSearch("Physics"):', evaluate('performGlobalSearch("Physics", "all")'))
    print('Calling triggerGlobalSearch directly:', evaluate('triggerGlobalSearch()'))
    print('Search results count:', evaluate('document.querySelectorAll(".search-result-item").length'))

    print('\n--- Deadline Alerts Check ---')
    print('deadlineAlertsList innerHTML length:', evaluate('document.getElementById("deadlineAlertsList")?.innerHTML.length'))
    print('deadlineAlertsList innerHTML preview:', evaluate('document.getElementById("deadlineAlertsList")?.innerHTML.slice(0, 150)'))
    print('renderDeadlineAlerts exists?', evaluate('typeof renderDeadlineAlerts'))
    print('Calling renderDeadlineAlerts("all", "all"):', evaluate('renderDeadlineAlerts("all", "all")'))
    print('querySelector alert-task-item:', evaluate('Boolean(document.querySelector("#deadlineAlertsList .alert-task-item, #deadlineAlertsList .search-empty-state"))'))
    print('alert-task-item length:', evaluate('document.querySelectorAll("#deadlineAlertsList .alert-task-item").length'))
    print('search-empty-state length:', evaluate('document.querySelectorAll("#deadlineAlertsList .search-empty-state").length'))
finally:
    proc.terminate()
    proc.wait()
