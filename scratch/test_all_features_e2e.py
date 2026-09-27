import subprocess
import time
import json
import socket
import base64
import os
import sys
import tempfile
import urllib.request
from urllib.parse import urlparse

if sys.stdout.encoding != 'utf-8':
    try:
        sys.stdout.reconfigure(encoding='utf-8')
    except Exception:
        pass

def get_free_port():
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.bind(('', 0))
        return s.getsockname()[1]

port = get_free_port()
temp_dir = tempfile.mkdtemp()
CHROME_PATH = r"C:\Program Files\Google\Chrome\Application\chrome.exe"

print(f"Launching Chrome Headless on remote debugging port {port}...")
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

passed = 0
failed = 0

def assert_eq(test_name, actual, expected, detail=""):
    global passed, failed
    if actual == expected:
        print(f"  ✓ PASS: {test_name} (got {actual})")
        passed += 1
    else:
        print(f"  ✗ FAIL: {test_name} - Expected '{expected}', got '{actual}'. {detail}")
        failed += 1

def assert_true(test_name, condition, detail=""):
    global passed, failed
    if bool(condition):
        print(f"  ✓ PASS: {test_name}")
        passed += 1
    else:
        print(f"  ✗ FAIL: {test_name}. {detail}")
        failed += 1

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
            if not data:
                return {}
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

    def evaluate(expr):
        r = cdp("Runtime.evaluate", {"expression": expr, "returnByValue": True})
        return r.get("result", {}).get("result", {}).get("value")

    cdp("Page.enable")
    cdp("Runtime.enable")

    # Install error trap in page
    evaluate("""
        window.__errors = [];
        window.addEventListener('error', (e) => {
            window.__errors.push({ message: e.message, filename: e.filename, lineno: e.lineno });
        });
    """)

    time.sleep(1.0)

    print("=======================================================")
    print("      STUDYFLOW COMPLETE 16-FEATURE QA PASS VERIFICATION")
    print("=======================================================\n")

    # --- FEATURE 1: DASHBOARD ---
    print("\n--- 1. Dashboard ---")
    greeting = evaluate("document.getElementById('studentGreeting')?.textContent")
    assert_true("Greeting displayed", "Welcome back" in (greeting or ""), f"greeting was: {greeting}")

    current_date = evaluate("document.getElementById('currentDate')?.textContent")
    assert_true("Date badge formatted", len(current_date or "") > 5, f"date: {current_date}")

    overall_progress = evaluate("document.querySelector('#cardOverallProgress .metric-number')?.textContent")
    assert_true("Overall progress is dynamically calculated", "%" in (overall_progress or ""), f"got: {overall_progress}")

    dash_today_badge = evaluate("document.querySelector('#panelTodayTasks .panel-counter-badge')?.textContent")
    assert_true("Dashboard today's tasks badge dynamic", "done" in (dash_today_badge or ""), f"got: {dash_today_badge}")

    # --- FEATURE 2: SUBJECTS ---
    print("\n--- 2. Subjects ---")
    evaluate("switchView('subjects')")
    time.sleep(0.1)
    subj_count = evaluate("document.querySelectorAll('.subject-card').length")
    assert_true("Subjects rendered", subj_count >= 4, f"count: {subj_count}")

    # Test open subject modal & validation
    evaluate("openSubjectModal()")
    assert_true("Subject modal opened", evaluate("document.getElementById('subjectModalBackdrop')?.classList.contains('active')"))
    evaluate("handleSaveSubject(new Event('submit'))")
    name_err = evaluate("document.getElementById('nameError')?.textContent")
    assert_true("Subject form validates required name", len(name_err or "") > 0, f"name_err: {name_err}")
    evaluate("closeSubjectModal()")
    assert_true("Subject modal closed", not evaluate("document.getElementById('subjectModalBackdrop')?.classList.contains('active')"))

    # --- FEATURE 3: TASKS ---
    print("\n--- 3. Tasks ---")
    evaluate("switchView('tasks')")
    time.sleep(0.1)
    task_count = evaluate("document.querySelectorAll('.task-manager-item').length")
    assert_true("Tasks rendered in manager", task_count >= 5, f"count: {task_count}")

    # Test toggle task completion
    t_id = evaluate("tasks[0].id")
    prev_comp = evaluate("tasks[0].completed")
    evaluate(f"handleToggleTaskComplete('{t_id}')")
    new_comp = evaluate(f"tasks.find(t => t.id === '{t_id}').completed")
    assert_eq("Toggle task completion flips state", new_comp, not prev_comp)
    evaluate(f"handleToggleTaskComplete('{t_id}')") # revert

    # --- FEATURE 4: LOCALSTORAGE ---
    print("\n--- 4. LocalStorage ---")
    storage_tasks = evaluate("localStorage.getItem('studyflow_tasks')")
    assert_true("Tasks stored in LocalStorage", storage_tasks and len(storage_tasks) > 50)
    storage_subjects = evaluate("localStorage.getItem('studyflow_subjects')")
    assert_true("Subjects stored in LocalStorage", storage_subjects and len(storage_subjects) > 50)
    storage_streak = evaluate("localStorage.getItem('studyflow_streak')")
    assert_true("Streak stored in LocalStorage", storage_streak and "studyDays" in storage_streak)

    # --- FEATURE 5: WEEKLY PLANNER ---
    print("\n--- 5. Weekly Planner ---")
    evaluate("switchView('planner')")
    time.sleep(0.1)
    cols = evaluate("document.querySelectorAll('.planner-day-col').length")
    assert_eq("7 calendar columns rendered", cols, 7)

    # Test session modal validation (showFieldError test)
    evaluate("openSessionModal()")
    assert_true("Session modal open", evaluate("document.getElementById('sessionModalBackdrop')?.classList.contains('active')"))
    
    # Try save without filling title - MUST NOT THROW JS ERROR!
    evaluate("handleSaveSession(new Event('submit'))")
    session_title_err = evaluate("document.getElementById('sessionTitleError')?.textContent")
    assert_true("showFieldError validates empty session title without crashing", len(session_title_err or "") > 0, f"err: {session_title_err}")
    evaluate("closeSessionModal()")

    # --- FEATURE 6: FOCUS TIMER ---
    print("\n--- 6. Focus Timer ---")
    evaluate("switchView('timer')")
    time.sleep(0.1)
    assert_eq("Timer initial focus display is 25:00", evaluate("document.getElementById('timerDisplay')?.textContent.trim()"), "25:00")
    
    # Test mode switch with aliases
    evaluate("switchTimerMode('short_break')")
    assert_eq("Short break mode displays 05:00", evaluate("document.getElementById('timerDisplay')?.textContent.trim()"), "05:00")
    evaluate("switchTimerMode('long_break')")
    assert_eq("Long break mode displays 15:00", evaluate("document.getElementById('timerDisplay')?.textContent.trim()"), "15:00")
    evaluate("switchTimerMode('focus')")
    assert_eq("Switched back to focus 25:00", evaluate("document.getElementById('timerDisplay')?.textContent.trim()"), "25:00")

    # --- FEATURE 7 & 8: XP & LEVELS ---
    print("\n--- 7 & 8. XP & Levels ---")
    curr_xp = evaluate("currentXp")
    user_lvl = evaluate("userLevel")
    assert_true("XP is non-negative number", curr_xp >= 0)
    assert_true("User level is at least 1", user_lvl >= 1)

    # Check for duplicate XP bug: unchecking and re-checking task-1
    t1_comp = evaluate("tasks.find(t => t.id === 'task-1').completed")
    if not t1_comp:
        evaluate("handleToggleTaskComplete('task-1')")
    xp_before_uncheck = evaluate("currentXp")
    # Uncheck task-1
    evaluate("handleToggleTaskComplete('task-1')")
    xp_after_uncheck = evaluate("currentXp")
    # Re-check task-1
    evaluate("handleToggleTaskComplete('task-1')")
    xp_after_recheck = evaluate("currentXp")
    assert_eq("No duplicate XP on unchecking and rechecking task-1", xp_after_recheck, xp_before_uncheck)

    # --- FEATURE 9: STREAKS ---
    print("\n--- 9. Streaks ---")
    streak_cur = evaluate("streakData.currentStreak")
    streak_long = evaluate("streakData.longestStreak")
    assert_true("Current streak is number", streak_cur >= 0)
    assert_true("Longest streak >= current streak", streak_long >= streak_cur)

    # --- FEATURE 10: DAILY MISSIONS ---
    print("\n--- 10. Daily Missions ---")
    mission_obj = evaluate("dailyMission")
    assert_true("Daily mission exists with target", mission_obj and mission_obj.get("target") > 0)
    assert_true("Daily mission has title", len(mission_obj.get("title", "")) > 0)

    # --- FEATURE 11: PROGRESS ANALYTICS ---
    print("\n--- 11. Progress Analytics ---")
    evaluate("switchView('progress')")
    time.sleep(0.1)
    bars_count = evaluate("document.querySelectorAll('.chart-bar-group').length")
    assert_eq("Weekly study chart renders 7 bars", bars_count, 7)
    progress_subj_items = evaluate("document.querySelectorAll('.subject-progress-item').length")
    assert_true("Subject progress list populated", progress_subj_items >= 4)

    # --- FEATURE 12: SEARCH ---
    print("\n--- 12. Search ---")
    evaluate("openGlobalSearchModal()")
    assert_true("Global search modal open", evaluate("document.getElementById('globalSearchModalBackdrop')?.classList.contains('active')"))
    evaluate("""
        const sInput = document.getElementById('globalSearchInput');
        if (sInput) {
            sInput.value = 'Physics';
            sInput.dispatchEvent(new Event('input', { bubbles: true }));
        }
    """)
    time.sleep(0.15)
    search_count = evaluate("document.querySelectorAll('.search-result-item').length")
    if search_count < 1:
        s_val = evaluate("document.getElementById('globalSearchInput')?.value")
        s_res = evaluate("(() => { try { return JSON.stringify(performGlobalSearch('Physics', 'all')); } catch(e) { return e.toString(); } })()")
        s_html = evaluate("document.getElementById('globalSearchResults')?.innerHTML?.slice(0, 200)")
        print(f"DEBUG SEARCH: input_val={s_val}, performGlobalSearch={s_res}, html={s_html}")
    assert_true("Search returns matches for 'Physics'", search_count >= 1, f"matches: {search_count}")
    
    # Test search navigation to task with filter reset
    first_task_match_id = evaluate("document.querySelector('.search-result-item[data-type=\"task\"]')?.getAttribute('data-id')")
    if first_task_match_id:
        evaluate(f"navigateToTaskItem('{first_task_match_id}')")
        time.sleep(0.15)
        highlighted = evaluate(f"Boolean(document.querySelector('.task-manager-item[data-id=\"{first_task_match_id}\"]'))")
        assert_true("Search navigates to task in Tasks view", highlighted)
    evaluate("closeGlobalSearchModal()")

    # --- FEATURE 13: DEADLINE STATES ---
    print("\n--- 13. Deadline States ---")
    evaluate("toggleDeadlinePopover(true)")
    popover_active = evaluate("document.getElementById('deadlineAlertsPopover')?.style.display !== 'none'")
    assert_true("Deadline popover opened", popover_active)
    
    # Verify filter tabs
    for ftab in ["all", "overdue", "due_today", "due_tomorrow", "upcoming"]:
        err_res = evaluate(f"(() => {{ try {{ renderDeadlineAlerts('{ftab}', 'all'); return 'OK'; }} catch(e) {{ return e.toString() + ' ' + e.stack; }} }})()")
        inner_html = evaluate("document.getElementById('deadlineAlertsList')?.innerHTML")
        has_items_or_empty = evaluate("Boolean(document.querySelector('#deadlineAlertsList .alert-task-item, #deadlineAlertsList .search-empty-state'))")
        if not has_items_or_empty:
            print(f"DEBUG ftab={ftab}, err_res={err_res}, inner_html={repr(inner_html)}")
        assert_true(f"Deadline filter tab '{ftab}' renders cleanly", has_items_or_empty)
    evaluate("toggleDeadlinePopover(false)")

    # --- FEATURE 14: DARK/LIGHT MODE ---
    print("\n--- 14. Dark/Light Mode ---")
    evaluate("applyTheme('dark')")
    assert_eq("Dark mode attribute applied", evaluate("document.documentElement.getAttribute('data-theme')"), "dark")
    evaluate("applyTheme('light')")
    assert_eq("Light mode attribute applied", evaluate("document.documentElement.getAttribute('data-theme')"), "light")

    # --- FEATURE 15: SETTINGS ---
    print("\n--- 15. Settings ---")
    evaluate("switchView('settings')")
    time.sleep(0.1)
    # Test clear data modal cancel safety
    evaluate("openClearDataModal()")
    assert_true("Clear data modal open", evaluate("document.getElementById('clearDataModalBackdrop')?.classList.contains('active')"))
    evaluate("closeClearDataModal()")
    assert_true("Clear data modal closed safely", not evaluate("document.getElementById('clearDataModalBackdrop')?.classList.contains('active')"))

    # Test reset app modal cancel safety
    evaluate("openResetAppModal()")
    assert_true("Reset app modal open", evaluate("document.getElementById('resetAppModalBackdrop')?.classList.contains('active')"))
    evaluate("closeResetAppModal()")
    assert_true("Reset app modal closed safely", not evaluate("document.getElementById('resetAppModalBackdrop')?.classList.contains('active')"))

    # --- FEATURE 16: RESPONSIVE MOBILE LAYOUT ---
    print("\n--- 16. Responsive Mobile Layout ---")
    # Mobile sidebar open & close
    cdp("Emulation.setDeviceMetricsOverride", {
        "width": 375,
        "height": 812,
        "deviceScaleFactor": 2,
        "mobile": True
    })
    time.sleep(0.1)
    evaluate("document.getElementById('mobileMenuBtn').click()")
    assert_true("Mobile sidebar opens on hamburger click", evaluate("document.getElementById('appSidebar')?.classList.contains('open')"))
    evaluate("document.getElementById('sidebarCloseBtn').click()")
    assert_true("Mobile sidebar closes", not evaluate("document.getElementById('appSidebar')?.classList.contains('open')"))

    # Check for horizontal overflow on mobile
    for vname in ["dashboard", "subjects", "tasks", "planner", "timer", "progress", "settings"]:
        evaluate(f"switchView('{vname}')")
        time.sleep(0.1)
        doc_w = evaluate("document.documentElement.scrollWidth")
        win_w = evaluate("window.innerWidth")
        assert_true(f"No horizontal overflow on mobile in view '{vname}'", doc_w <= win_w + 1, f"scrollWidth={doc_w}, innerWidth={win_w}")

    # Check for any uncaught runtime errors captured
    errors = evaluate("window.__errors")
    print("\n--- JavaScript Runtime Error Check ---")
    assert_eq("Zero uncaught JavaScript errors", len(errors or []), 0, f"Errors logged: {errors}")

    print("\n=======================================================")
    print(f"Final Results: {passed} PASSED, {failed} FAILED")
    print("=======================================================\n")

    if failed > 0:
        sys.exit(1)

finally:
    try:
        proc.terminate()
        proc.wait(timeout=3)
    except Exception:
        pass
    import shutil
    shutil.rmtree(temp_dir, ignore_errors=True)
