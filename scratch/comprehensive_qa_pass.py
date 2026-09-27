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

print(f"Starting Chrome on debug port {port}...")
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
    events = []
    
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
            elif "method" in res:
                events.append(res)

    def js_eval(expr):
        r = cdp("Runtime.evaluate", {"expression": expr, "returnByValue": True})
        return r.get("result", {}).get("result", {}).get("value")

    # Enable runtime & console
    cdp("Runtime.enable")
    cdp("Page.enable")
    cdp("Console.enable")

    # Set desktop viewport
    cdp("Emulation.setDeviceMetricsOverride", {
        "width": 1440,
        "height": 900,
        "deviceScaleFactor": 1,
        "mobile": False
    })

    time.sleep(1.0)

    print("\n=======================================================")
    print("      STUDYFLOW COMPREHENSIVE AUTOMATED QA PASS        ")
    print("=======================================================\n")

    results = {"pass": 0, "fail": 0, "issues": []}

    def check(name, condition, error_msg=""):
        if condition:
            print(f"  [PASS] {name}")
            results["pass"] += 1
        else:
            print(f"  [FAIL] {name} -> {error_msg}")
            results["fail"] += 1
            results["issues"].append(f"{name}: {error_msg}")

    # Check JS console errors
    console_errors = js_eval("""
        (() => {
            return window.__errors || [];
        })()
    """)

    # 1. Dashboard functionality
    print("\n--- 1. DASHBOARD AUDIT ---")
    greeting = js_eval("document.getElementById('studentGreeting') ? document.getElementById('studentGreeting').textContent : ''")
    check("Greeting rendered", bool(greeting), f"Got: '{greeting}'")

    date_str = js_eval("document.getElementById('currentDateStr') ? document.getElementById('currentDateStr').textContent : ''")
    check("Current date display rendered", bool(date_str), f"Got: '{date_str}'")

    streak_longest = js_eval("document.getElementById('cardStreakLongest') ? document.getElementById('cardStreakLongest').textContent : ''")
    check("Streak longest display", streak_longest != "", f"Got: '{streak_longest}'")

    xp_val = js_eval("document.getElementById('cardXpCurrent') ? document.getElementById('cardXpCurrent').textContent : ''")
    check("XP current value displayed", xp_val != "", f"Got: '{xp_val}'")

    xp_fill = js_eval("document.getElementById('cardXpProgressFill') ? document.getElementById('cardXpProgressFill').style.width : ''")
    check("XP progress fill styled", "%" in (xp_fill or ""), f"Got: '{xp_fill}'")

    hours_val = js_eval("document.querySelector('#cardStudyHours .metric-number') ? document.querySelector('#cardStudyHours .metric-number').textContent : ''")
    check("Study hours metric displayed", hours_val != "", f"Got: '{hours_val}'")

    overall_progress_val = js_eval("document.querySelector('#cardOverallProgress .metric-number') ? document.querySelector('#cardOverallProgress .metric-number').textContent : ''")
    check("Overall progress metric displayed", overall_progress_val != "", f"Got: '{overall_progress_val}'")

    mission_title = js_eval("document.getElementById('missionTitle') ? document.getElementById('missionTitle').textContent : ''")
    check("Daily mission card title rendered", bool(mission_title), f"Got: '{mission_title}'")

    deadlines_count = js_eval("document.getElementById('dashboardDeadlinesBadge') ? document.getElementById('dashboardDeadlinesBadge').textContent : ''")
    check("Deadlines badge rendered", "Deadlines" in (deadlines_count or ""), f"Got: '{deadlines_count}'")

    # 2. Subjects functionality
    print("\n--- 2. SUBJECTS AUDIT ---")
    js_eval("switchView('subjects')")
    time.sleep(0.3)
    subjects_view_visible = js_eval("!document.getElementById('subjectsView').hidden")
    check("Subjects view opens", subjects_view_visible, "subjectsView is hidden")

    subjects_count = js_eval("document.querySelectorAll('.subject-card').length")
    check("Subjects cards rendered", subjects_count > 0, f"Found {subjects_count} cards")

    # Test open Add Subject modal
    js_eval("openSubjectModal()")
    modal_open = js_eval("document.getElementById('subjectModalBackdrop').classList.contains('active')")
    check("Add Subject modal opens", modal_open, "Modal not active")

    # Test validation error on empty submit
    js_eval("handleSaveSubject(new Event('submit'))")
    name_error = js_eval("document.getElementById('subjectNameError').textContent")
    check("Subject validation flags empty name", bool(name_error), "No validation message shown")

    # Close modal
    js_eval("closeSubjectModal()")
    modal_closed = js_eval("!document.getElementById('subjectModalBackdrop').classList.contains('active')")
    check("Subject modal closes", modal_closed, "Modal still active")

    # 3. Tasks functionality
    print("\n--- 3. TASKS AUDIT ---")
    js_eval("switchView('tasks')")
    time.sleep(0.3)
    tasks_view_visible = js_eval("!document.getElementById('tasksView').hidden")
    check("Tasks view opens", tasks_view_visible, "tasksView is hidden")

    tasks_count = js_eval("document.querySelectorAll('.task-manager-item').length")
    check("Tasks rendered in manager", tasks_count > 0, f"Found {tasks_count} tasks")

    # Test task filter by search
    js_eval("document.getElementById('taskSearchInput').value = 'Linear Algebra'; document.getElementById('taskSearchInput').dispatchEvent(new Event('input'))")
    filtered_count = js_eval("document.querySelectorAll('.task-manager-item').length")
    check("Task search filter works", filtered_count >= 1, f"Found {filtered_count} matches for 'Linear Algebra'")

    # Reset search filter
    js_eval("document.getElementById('taskSearchInput').value = ''; document.getElementById('taskSearchInput').dispatchEvent(new Event('input'))")

    # Test task completion toggle
    first_task_id = js_eval("tasks[0].id")
    prev_status = js_eval("tasks[0].completed")
    prev_xp = js_eval("currentXp")
    js_eval(f"handleToggleTaskComplete('{first_task_id}')")
    new_status = js_eval(f"tasks.find(t => t.id === '{first_task_id}').completed")
    check("Task completion status toggled", new_status != prev_status, f"Was {prev_status}, now {new_status}")

    # Revert toggle
    js_eval(f"handleToggleTaskComplete('{first_task_id}')")
    reverted_status = js_eval(f"tasks.find(t => t.id === '{first_task_id}').completed")
    check("Task completion status reverted", reverted_status == prev_status, f"Reverted to {reverted_status}")

    # 4. Weekly Planner functionality
    print("\n--- 4. WEEKLY PLANNER AUDIT ---")
    js_eval("switchView('planner')")
    time.sleep(0.3)
    planner_view_visible = js_eval("!document.getElementById('plannerView').hidden")
    check("Planner view opens", planner_view_visible, "plannerView is hidden")

    planner_day_columns = js_eval("document.querySelectorAll('.planner-day-column').length")
    check("7 day columns rendered", planner_day_columns == 7, f"Found {planner_day_columns} columns")

    sessions_count = js_eval("document.querySelectorAll('.planner-session-card').length")
    check("Planner sessions rendered", sessions_count > 0, f"Found {sessions_count} sessions")

    # 5. Focus Timer functionality
    print("\n--- 5. FOCUS TIMER AUDIT ---")
    js_eval("switchView('timer')")
    time.sleep(0.3)
    timer_view_visible = js_eval("!document.getElementById('timerView').hidden")
    check("Timer view opens", timer_view_visible, "timerView is hidden")

    timer_digits = js_eval("document.getElementById('timerDisplay').textContent.trim()")
    check("Timer displays 25:00 initially", timer_digits == "25:00", f"Got '{timer_digits}'")

    # Test switch mode
    js_eval("switchTimerMode('short_break')")
    break_digits = js_eval("document.getElementById('timerDisplay').textContent.trim()")
    check("Short break mode switches to 05:00", break_digits == "05:00", f"Got '{break_digits}'")

    js_eval("switchTimerMode('focus')")

    # 6. Progress Analytics functionality
    print("\n--- 6. PROGRESS ANALYTICS AUDIT ---")
    js_eval("switchView('progress')")
    time.sleep(0.3)
    progress_view_visible = js_eval("!document.getElementById('progressView').hidden")
    check("Analytics view opens", progress_view_visible, "progressView is hidden")

    chart_bars = js_eval("document.querySelectorAll('.analytics-bar-group').length")
    check("Weekly hours chart renders 7 bars", chart_bars == 7, f"Found {chart_bars} bars")

    # 7. Deadline States & Popover
    print("\n--- 7. DEADLINE STATES & POPOVER AUDIT ---")
    js_eval("toggleDeadlinePopover(true)")
    popover_active = js_eval("document.getElementById('deadlineAlertsPopover').classList.contains('active')")
    check("Deadline alerts popover opens", popover_active, "Popover not active")

    # Test popover filtering tabs
    filter_tabs = ["overdue", "due_today", "due_tomorrow", "upcoming", "all"]
    for ftab in filter_tabs:
        js_eval(f"renderDeadlineAlerts('{ftab}', 'all')")
        items_or_empty = js_eval("Boolean(document.querySelector('#deadlineAlertsList .alert-task-item, #deadlineAlertsList .search-empty-state'))")
        check(f"Popover renders cleanly for tab '{ftab}'", items_or_empty, f"No content or empty state for {ftab}")

    js_eval("toggleDeadlinePopover(false)")

    # 8. Global Search
    print("\n--- 8. GLOBAL SEARCH AUDIT ---")
    js_eval("openGlobalSearchModal()")
    search_modal_active = js_eval("document.getElementById('globalSearchModalBackdrop').classList.contains('active')")
    check("Global search modal opens", search_modal_active, "Modal not active")

    js_eval("performGlobalSearch('Physics', 'all')")
    search_results_count = js_eval("document.querySelectorAll('.search-result-item').length")
    check("Global search matches results for 'Physics'", search_results_count > 0, f"Found {search_results_count} results")

    js_eval("closeGlobalSearchModal()")

    # 9. Dark/Light Mode & Settings
    print("\n--- 9. DARK/LIGHT THEME & SETTINGS AUDIT ---")
    js_eval("switchView('settings')")
    time.sleep(0.3)
    settings_view_visible = js_eval("!document.getElementById('settingsView').hidden")
    check("Settings view opens", settings_view_visible, "settingsView is hidden")

    # Test apply dark theme
    js_eval("applyTheme('dark')")
    doc_theme = js_eval("document.documentElement.getAttribute('data-theme')")
    check("Dark mode applies data-theme='dark'", doc_theme == "dark", f"Got: '{doc_theme}'")

    # Test apply light theme
    js_eval("applyTheme('light')")
    doc_theme_light = js_eval("document.documentElement.getAttribute('data-theme')")
    check("Light mode applies data-theme='light'", doc_theme_light == "light", f"Got: '{doc_theme_light}'")

    # Test accent switch
    js_eval("applyThemeAccent('math')")
    doc_accent = js_eval("document.documentElement.getAttribute('data-accent')")
    check("Accent color applies data-accent='math'", doc_accent == "math", f"Got: '{doc_accent}'")
    js_eval("applyThemeAccent('cs')")

    # Profile name change
    orig_name = js_eval("currentUserName")
    js_eval("document.getElementById('profileNameInput').value = 'Taylor Swift'; document.getElementById('saveProfileBtn').click()")
    new_name = js_eval("currentUserName")
    check("Profile name updates in state", new_name == "Taylor Swift", f"Got '{new_name}'")
    nav_name = js_eval("document.getElementById('sidebarUserName').textContent")
    check("Profile name updates in sidebar UI", "Taylor Swift" in nav_name, f"Got '{nav_name}'")

    # Reset profile
    js_eval("document.getElementById('resetProfileBtn').click()")
    reset_name = js_eval("currentUserName")
    check("Profile resets to default 'Alex Morgan'", reset_name == "Alex Morgan", f"Got '{reset_name}'")

    # 10. Responsive Viewports & Overflow
    print("\n--- 10. RESPONSIVE MOBILE LAYOUT & OVERFLOW AUDIT ---")
    viewports = [
        ("Mobile iPhone (375x812)", 375, 812),
        ("Mobile Large (414x896)", 414, 896),
        ("Tablet Portrait (768x1024)", 768, 1024),
        ("Desktop (1440x900)", 1440, 900)
    ]

    all_views = ["dashboard", "subjects", "tasks", "planner", "timer", "progress", "settings"]

    overflow_issues = []

    for vp_name, width, height in viewports:
        cdp("Emulation.setDeviceMetricsOverride", {
            "width": width,
            "height": height,
            "deviceScaleFactor": 1,
            "mobile": width < 768
        })
        time.sleep(0.3)

        for view_name in all_views:
            js_eval(f"switchView('{view_name}')")
            time.sleep(0.1)

            # Check if document horizontal scroll exceeds viewport
            has_overflow = js_eval("""
                (() => {
                    const docWidth = document.documentElement.scrollWidth;
                    const winWidth = window.innerWidth;
                    return docWidth > winWidth + 1;
                })()
            """)

            if has_overflow:
                diff = js_eval("document.documentElement.scrollWidth - window.innerWidth")
                overflow_issues.append(f"{vp_name} in view '{view_name}': {diff}px horizontal overflow")

    if overflow_issues:
        for iss in overflow_issues:
            check("No horizontal overflow", False, iss)
    else:
        check("No horizontal overflow across all viewports & views", True)

    # Test Mobile Sidebar open/close
    cdp("Emulation.setDeviceMetricsOverride", {
        "width": 375,
        "height": 812,
        "deviceScaleFactor": 1,
        "mobile": True
    })
    time.sleep(0.2)
    js_eval("openSidebar()")
    sidebar_active = js_eval("document.getElementById('appSidebar').classList.contains('active')")
    check("Mobile sidebar opens on mobile viewport", sidebar_active, "Sidebar not active")

    js_eval("closeSidebar()")
    sidebar_closed = js_eval("!document.getElementById('appSidebar').classList.contains('active')")
    check("Mobile sidebar closes", sidebar_closed, "Sidebar still active")

    # Mobile Bottom Navigation
    mobile_nav_btn = js_eval("Boolean(document.getElementById('mobileNavTasks'))")
    check("Mobile bottom nav bar items exist", mobile_nav_btn, "mobileNavTasks not found")

    print("\n=======================================================")
    print(f"Audit Summary: {results['pass']} PASSED, {results['fail']} FAILED")
    if results["issues"]:
        print("\nDiscovered Issues:")
        for iss in results["issues"]:
            print(f"  - {iss}")
    print("=======================================================\n")

finally:
    proc.terminate()
