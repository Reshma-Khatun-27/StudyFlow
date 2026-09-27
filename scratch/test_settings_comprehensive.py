import subprocess
import time
import json
import socket
import base64
import os
import sys
import tempfile
import shutil
import urllib.request
from urllib.parse import urlparse

if sys.stdout.encoding != 'utf-8':
    try:
        sys.stdout.reconfigure(encoding='utf-8')
    except Exception:
        pass

temp_dir = tempfile.mkdtemp()
def get_free_port():
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.bind(('', 0))
        return s.getsockname()[1]

port = get_free_port()
CHROME_PATH = r"C:\Program Files\Google\Chrome\Application\chrome.exe"

print(f"Launching Chrome on port {port}...", flush=True)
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
        sys.exit(1)
        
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

    def js_eval(expr):
        r = cdp("Runtime.evaluate", {"expression": expr, "returnByValue": True})
        return r.get("result", {}).get("result", {}).get("value")

    def capture_screenshot(filename):
        os.makedirs("scratch/test_shots", exist_ok=True)
        r = cdp("Page.captureScreenshot", {"format": "png"})
        data = base64.b64decode(r.get("result", {}).get("data", ""))
        filepath = os.path.join("scratch/test_shots", filename)
        with open(filepath, "wb") as f:
            f.write(data)
        print(f"  📸 Screenshot saved: {filepath}")

    # Enable Page and Runtime domains
    cdp("Page.enable")
    cdp("Runtime.enable")

    # Set viewport to standard 1440x900
    cdp("Emulation.setDeviceMetricsOverride", {
        "width": 1440,
        "height": 900,
        "deviceScaleFactor": 1,
        "mobile": False
    })

    cdp("Page.navigate", {"url": "http://localhost:8089/index.html"})
    time.sleep(1.5)

    print("\n--- STEP 1: Verify Page Load & Default Greeting ---")
    greeting = None
    for _ in range(20):
        greeting = js_eval("document.getElementById('studentGreeting') ? document.getElementById('studentGreeting').textContent : null")
        if greeting:
            break
        time.sleep(0.3)

    sidebar_name = js_eval("document.getElementById('sidebarUserName') ? document.getElementById('sidebarUserName').textContent : ''")
    sidebar_avatar = js_eval("document.getElementById('sidebarUserAvatar') ? document.getElementById('sidebarUserAvatar').textContent : ''")
    print(f"Default Greeting: {greeting}")
    print(f"Default Sidebar Name: {sidebar_name}")
    print(f"Default Avatar Initials: {sidebar_avatar}")
    assert greeting and "Alex" in greeting, "Expected Alex in greeting"
    assert sidebar_name == "Alex Morgan", "Expected Alex Morgan in sidebar"
    assert sidebar_avatar == "AM", "Expected AM avatar"

    print("\n--- STEP 2: Navigate to Settings Page ---")
    js_eval("document.getElementById('navSettings').click()")
    time.sleep(0.5)
    settings_visible = js_eval("!document.getElementById('settingsView').hidden")
    settings_active = js_eval("document.getElementById('settingsView').classList.contains('active')")
    nav_active = js_eval("document.getElementById('navSettings').classList.contains('active')")
    print(f"Settings view visible: {settings_visible}, active class: {settings_active}, nav active: {nav_active}")
    assert settings_visible and settings_active and nav_active, "Settings view should be visible and active"

    # Capture Settings initial screenshot
    capture_screenshot("settings_initial_light.png")

    print("\n--- STEP 3: Test User Name Update & Persistence ---")
    js_eval("document.getElementById('settingsUserNameInput').value = 'Samantha Vance'")
    js_eval("document.getElementById('settingsUserNameInput').dispatchEvent(new Event('input'))")
    preview_name = js_eval("document.getElementById('settingsPreviewName').textContent")
    preview_avatar = js_eval("document.getElementById('settingsAvatarPreview').textContent")
    print(f"Live Preview Name: {preview_name}, Avatar: {preview_avatar}")
    assert preview_name == "Samantha Vance", "Preview name should update on input"
    assert preview_avatar == "SV", "Preview avatar should be SV"

    # Submit profile form
    js_eval("document.getElementById('settingsProfileForm').dispatchEvent(new Event('submit'))")
    time.sleep(0.5)

    stored_name = js_eval("localStorage.getItem('studyflow_user_name')")
    updated_sidebar_name = js_eval("document.getElementById('sidebarUserName').textContent")
    updated_avatar = js_eval("document.getElementById('sidebarUserAvatar').textContent")
    updated_mobile_avatar = js_eval("document.getElementById('mobileUserAvatar').textContent")
    updated_greeting = js_eval("document.getElementById('studentGreeting').textContent")

    print(f"Stored Name in LocalStorage: {stored_name}")
    print(f"Updated Sidebar Name: {updated_sidebar_name}")
    print(f"Updated Sidebar Avatar: {updated_avatar}")
    print(f"Updated Mobile Avatar: {updated_mobile_avatar}")
    print(f"Updated Greeting: {updated_greeting}")

    assert stored_name == "Samantha Vance", "LocalStorage must have Samantha Vance"
    assert updated_sidebar_name == "Samantha Vance", "Sidebar name must be Samantha Vance"
    assert updated_avatar == "SV", "Avatar must be SV"
    assert updated_mobile_avatar == "SV", "Mobile avatar must be SV"
    assert "Samantha" in updated_greeting, "Greeting must update to Samantha"

    # Reload page to test full reload persistence
    print("\n--- STEP 4: Test Page Reload Persistence ---")
    cdp("Page.navigate", {"url": "http://localhost:8089/index.html#settings"})
    time.sleep(1.5)
    reloaded_greeting = js_eval("document.getElementById('studentGreeting').textContent")
    reloaded_sidebar_name = js_eval("document.getElementById('sidebarUserName').textContent")
    reloaded_avatar = js_eval("document.getElementById('sidebarUserAvatar').textContent")
    print(f"After Reload Greeting: {reloaded_greeting}")
    print(f"After Reload Sidebar Name: {reloaded_sidebar_name}")
    print(f"After Reload Avatar: {reloaded_avatar}")
    assert "Samantha" in reloaded_greeting, "Greeting should persist across reloads"
    assert reloaded_sidebar_name == "Samantha Vance", "Sidebar name should persist across reloads"
    assert reloaded_avatar == "SV", "Avatar should persist across reloads"

    print("\n--- STEP 5: Test Theme Preference ---")
    # Switch to Dark Theme
    js_eval("document.querySelector('input[name=\"themeMode\"][value=\"dark\"]').click()")
    time.sleep(0.5)
    theme_attr = js_eval("document.documentElement.getAttribute('data-theme')")
    stored_theme = js_eval("localStorage.getItem('studyflow_theme')")
    dark_card_active = js_eval("document.getElementById('themeOptionDark').classList.contains('active')")
    print(f"Active Theme Attribute: {theme_attr}, Stored: {stored_theme}, Dark card active: {dark_card_active}")
    assert theme_attr == "dark", "data-theme should be dark"
    assert stored_theme == "dark", "LocalStorage should store dark theme"
    assert dark_card_active, "Dark theme option card should have active class"

    capture_screenshot("settings_dark_mode.png")

    # Switch Accent Color to Emerald
    js_eval("document.querySelector('input[name=\"themeAccent\"][value=\"emerald\"]').click()")
    time.sleep(0.3)
    accent_attr = js_eval("document.documentElement.getAttribute('data-accent')")
    stored_accent = js_eval("localStorage.getItem('studyflow_theme_accent')")
    print(f"Active Accent Attribute: {accent_attr}, Stored: {stored_accent}")
    assert accent_attr == "emerald", "data-accent should be emerald"
    assert stored_accent == "emerald", "LocalStorage should store emerald accent"

    # Switch back to Light Theme
    js_eval("document.querySelector('input[name=\"themeMode\"][value=\"light\"]').click()")
    time.sleep(0.3)
    print("Switched back to Light Theme successfully.")

    print("\n--- STEP 6: Test Application Information Diagnostics ---")
    version_text = js_eval("document.querySelector('.info-code').textContent")
    diag_subj = js_eval("document.getElementById('diagSubjectsCount').textContent")
    diag_tasks = js_eval("document.getElementById('diagTasksCount').textContent")
    diag_hours = js_eval("document.getElementById('diagStudyHours').textContent")
    diag_bytes = js_eval("document.getElementById('diagStorageSize').textContent")
    print(f"App Version: {version_text}")
    print(f"Diagnostics: Subjects={diag_subj}, Tasks={diag_tasks}, Hours={diag_hours}, Storage={diag_bytes}")
    assert "v1.4.0" in version_text, "App version should be v1.4.0"
    assert int(diag_subj) >= 4, "Should report at least 4 default subjects"
    assert int(diag_tasks) >= 8, "Should report at least 8 default tasks"

    print("\n--- STEP 7: Test Clear All Data Modal & Cancellation Safety ---")
    # Click Clear All Data button to open modal
    js_eval("document.getElementById('openClearDataModalBtn').click()")
    time.sleep(0.4)
    modal_open = js_eval("document.getElementById('clearDataModalBackdrop').classList.contains('active')")
    btn_disabled = js_eval("document.getElementById('confirmClearDataBtn').disabled")
    print(f"Clear Modal Open: {modal_open}, Confirm Button Disabled: {btn_disabled}")
    assert modal_open, "Modal should open"
    assert btn_disabled, "Confirm button MUST be disabled until checkbox is checked"

    capture_screenshot("clear_data_modal.png")

    # Cancel without checking checkbox
    js_eval("document.getElementById('cancelClearDataBtn').click()")
    time.sleep(0.4)
    modal_closed = js_eval("!document.getElementById('clearDataModalBackdrop').classList.contains('active')")
    subj_count = js_eval("getSubjects().length")
    print(f"Modal Closed: {modal_closed}, Subjects intact: {subj_count}")
    assert modal_closed, "Modal should close on Cancel"
    assert subj_count >= 4, "No data should be deleted when cancelled"

    # Open again, check checkbox, and confirm deletion
    print("\n--- STEP 8: Test Clear All Data Execution ---")
    js_eval("document.getElementById('openClearDataModalBtn').click()")
    time.sleep(0.3)
    js_eval("document.getElementById('confirmClearDataCheckbox').click()")
    btn_now_enabled = js_eval("!document.getElementById('confirmClearDataBtn').disabled")
    print(f"Checkbox checked, button enabled: {btn_now_enabled}")
    assert btn_now_enabled, "Button should be enabled once checkbox is checked"

    # Execute permanent clear
    js_eval("document.getElementById('confirmClearDataBtn').click()")
    time.sleep(0.5)

    cleared_subj = js_eval("getSubjects().length")
    cleared_tasks = js_eval("getTasks().length")
    cleared_sessions = js_eval("getSessions().length")
    cleared_hours = js_eval("getTotalStudyHours()")
    stored_subj_raw = js_eval("localStorage.getItem('studyflow_subjects')")

    print(f"Cleared Subjects: {cleared_subj}")
    print(f"Cleared Tasks: {cleared_tasks}")
    print(f"Cleared Sessions: {cleared_sessions}")
    print(f"Cleared Hours: {cleared_hours}")
    print(f"Stored Subjects Raw: {stored_subj_raw}")

    assert cleared_subj == 0, "Subjects must be empty (0)"
    assert cleared_tasks == 0, "Tasks must be empty (0)"
    assert cleared_sessions == 0, "Sessions must be empty (0)"
    assert cleared_hours == 0, "Hours must be 0"
    assert stored_subj_raw == "[]", "LocalStorage must store empty array []"

    capture_screenshot("settings_cleared_state.png")

    print("\n--- STEP 9: Test Reset Application Modal & Execution ---")
    # Click Reset Application button to open modal
    js_eval("document.getElementById('openResetAppModalBtn').click()")
    time.sleep(0.4)
    reset_modal_open = js_eval("document.getElementById('resetAppModalBackdrop').classList.contains('active')")
    print(f"Reset Modal Open: {reset_modal_open}")
    assert reset_modal_open, "Reset modal should open"

    capture_screenshot("reset_app_modal.png")

    # Cancel check
    js_eval("document.getElementById('cancelResetAppBtn').click()")
    time.sleep(0.4)
    reset_modal_closed = js_eval("!document.getElementById('resetAppModalBackdrop').classList.contains('active')")
    print(f"Reset Modal Closed on Cancel: {reset_modal_closed}")
    assert reset_modal_closed, "Modal should close on Cancel"
    assert js_eval("getSubjects().length") == 0, "Data should still be 0 after cancel"

    # Open again and confirm Reset Application
    js_eval("document.getElementById('openResetAppModalBtn').click()")
    time.sleep(0.3)
    js_eval("document.getElementById('confirmResetAppBtn').click()")
    time.sleep(0.6)

    restored_subj = js_eval("getSubjects().length")
    restored_tasks = js_eval("getTasks().length")
    restored_sessions = js_eval("getSessions().length")
    restored_hours = js_eval("getTotalStudyHours()")
    restored_name = js_eval("getCurrentUserName()")
    restored_greeting = js_eval("document.getElementById('studentGreeting').textContent")

    print(f"Restored Subjects: {restored_subj}")
    print(f"Restored Tasks: {restored_tasks}")
    print(f"Restored Sessions: {restored_sessions}")
    print(f"Restored Hours: {restored_hours}")
    print(f"Restored User Name: {restored_name}")
    print(f"Restored Greeting: {restored_greeting}")

    assert restored_subj == 4, "Expected 4 restored default subjects"
    assert restored_tasks == 8, "Expected 8 restored default tasks"
    assert restored_sessions == 7, "Expected 7 restored weekly sessions"
    assert restored_hours == 18.5, "Expected 18.5 restored study hours"
    assert restored_name == "Alex Morgan", "Expected Alex Morgan as restored name"
    assert "Alex" in restored_greeting, "Greeting must be restored to Alex"

    capture_screenshot("settings_restored_state.png")

    print("\n🎉 ALL TESTS PASSED SUCCESSFULLY! Every setting requirement verified.")

finally:
    try:
        proc.terminate()
        proc.wait(timeout=3)
    except Exception:
        pass
    shutil.rmtree(temp_dir, ignore_errors=True)
