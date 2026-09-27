import subprocess
import time
import json
import socket
import base64
import os
import sys
from urllib.parse import urlparse

if sys.stdout.encoding != 'utf-8':
    try:
        sys.stdout.reconfigure(encoding='utf-8')
    except Exception:
        pass

import tempfile
import shutil

temp_dir = tempfile.mkdtemp()
port = 9265

CHROME_PATH = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
proc = subprocess.Popen([
    CHROME_PATH,
    "--headless=new",
    f"--remote-debugging-port={port}",
    f"--user-data-dir={temp_dir}",
    "--disable-gpu",
    "--no-first-run",
    "--no-default-browser-check",
    "http://localhost:8089/index.html"
])

time.sleep(2.5)

import urllib.request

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
    if "101 " not in resp:
        print("Handshake failed:", resp)
        exit(1)
        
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

    def set_viewport(width, height, is_mobile=False):
        cdp("Emulation.setDeviceMetricsOverride", {
            "width": width,
            "height": height,
            "deviceScaleFactor": 2 if is_mobile else 1,
            "mobile": is_mobile
        })

    def switch_view(vname):
        evaluate(f"switchView('{vname}')")
        time.sleep(0.1)

    views = ["dashboard", "subjects", "tasks", "planner", "timer", "progress"]
    viewports = [
        ("Mobile", 375, 812, True),
        ("Mobile-Large", 425, 900, True),
        ("Tablet", 768, 1024, False),
        ("Laptop", 1024, 768, False),
        ("Desktop", 1440, 900, False),
    ]

    print("=======================================================")
    print("STARTING COMPREHENSIVE VIEWPORT AUDIT")
    print("=======================================================")

    report = {}

    for vp_name, w, h, is_mob in viewports:
        set_viewport(w, h, is_mob)
        report[vp_name] = {}
        print(f"\n--- Checking Viewport: {vp_name} ({w}x{h}) ---")
        
        for v in views:
            switch_view(v)
            time.sleep(0.15)
            
            # Check overflow & offenders
            audit_js = f"""
            (() => {{
                const targetW = {w};
                const docScrollW = document.documentElement.scrollWidth;
                const bodyScrollW = document.body.scrollWidth;
                const maxScrollW = Math.max(docScrollW, bodyScrollW);
                const hasOverflow = maxScrollW > targetW;
                
                const offenders = [];
                if (hasOverflow) {{
                    document.querySelectorAll('*').forEach(el => {{
                        if (el.id === 'appSidebar' || el.closest('#appSidebar') || el.classList.contains('sidebar-backdrop') || el.classList.contains('modal-backdrop')) return;
                        const r = el.getBoundingClientRect();
                        if (r.right > targetW + 1) {{
                            offenders.push({{
                                tag: el.tagName.toLowerCase(),
                                id: el.id,
                                className: (el.className && typeof el.className === 'string') ? el.className.slice(0, 50) : '',
                                right: Math.round(r.right),
                                width: Math.round(r.width),
                                excess: Math.round(r.right - targetW)
                            }});
                        }}
                    }});
                }}
                
                // Sort by excess
                offenders.sort((a, b) => b.excess - a.excess);
                
                return {{
                    view: '{v}',
                    targetW,
                    maxScrollW,
                    hasOverflow,
                    offendersCount: offenders.length,
                    topOffenders: offenders.slice(0, 8)
                }};
            }})()
            """
            data = evaluate(audit_js)
            report[vp_name][v] = data
            status = "❌ OVERFLOW" if data.get("hasOverflow") else "✅ PASS"
            print(f"  [{status}] View: {v.upper():10} | Target: {w}px | Actual ScrollWidth: {data.get('maxScrollW')}px | Offenders: {data.get('offendersCount')}")
            if data.get("hasOverflow"):
                for off in data.get("topOffenders", [])[:3]:
                    print(f"       -> <{off['tag']} id='{off['id']}' class='{off['className']}'> width={off['width']}px, right={off['right']}px (+{off['excess']}px)")

    # Test Modals on Mobile (375px)
    print("\n--- Testing Modals on Mobile (375px) ---")
    set_viewport(375, 812, True)
    modals = [
        ("Subject Modal", "document.getElementById('subjectModalBackdrop').classList.add('active'); document.getElementById('subjectModalBackdrop').style.display='flex';", "subjectModal"),
        ("Task Modal", "document.getElementById('taskModalBackdrop').classList.add('active'); document.getElementById('taskModalBackdrop').style.display='flex';", "taskModal"),
        ("Session Modal", "document.getElementById('sessionModalBackdrop').classList.add('active'); document.getElementById('sessionModalBackdrop').style.display='flex';", "sessionModal"),
        ("Global Search Modal", "document.getElementById('globalSearchModalBackdrop').classList.add('active'); document.getElementById('globalSearchModalBackdrop').style.display='flex';", "globalSearchModal"),
    ]
    
    for m_name, open_js, m_id in modals:
        evaluate(open_js)
        time.sleep(0.1)
        m_audit = f"""
        (() => {{
            const el = document.getElementById('{m_id}');
            if (!el) return {{ found: false }};
            const r = el.getBoundingClientRect();
            return {{
                found: true,
                width: Math.round(r.width),
                right: Math.round(r.right),
                overflow: r.right > 375,
                fits: r.width <= 375
            }};
        }})()
        """
        res = evaluate(m_audit)
        status = "✅ FITS" if res.get("fits") else "❌ OVERFLOWS"
        print(f"  [{status}] {m_name:20} -> width: {res.get('width')}px, right: {res.get('right')}px")
        # Close modal
        evaluate("document.querySelectorAll('.modal-backdrop').forEach(b => { b.classList.remove('active'); b.style.display='none'; })")

finally:
    try:
        proc.terminate()
        proc.wait(timeout=3)
    except Exception:
        pass
    shutil.rmtree(temp_dir, ignore_errors=True)

