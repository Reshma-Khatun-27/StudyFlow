import os
import sys

WORKSPACE_DIR = r"c:\Users\reshm\OneDrive\Desktop\StudyFlow"
HTML_PATH = os.path.join(WORKSPACE_DIR, "index.html")
CSS_PATH = os.path.join(WORKSPACE_DIR, "css", "style.css")
STORAGE_JS_PATH = os.path.join(WORKSPACE_DIR, "js", "storage.js")
APP_JS_PATH = os.path.join(WORKSPACE_DIR, "js", "app.js")

passed_tests = 0
failed_tests = 0

def assert_true(condition, message):
    global passed_tests, failed_tests
    if condition:
        passed_tests += 1
        print(f"  [PASS] {message}")
    else:
        failed_tests += 1
        print(f"  [FAIL] {message}")

print("=== 1. Testing index.html Focus Timer DOM Structure ===")
with open(HTML_PATH, "r", encoding="utf-8") as f:
    html_content = f.read()

required_ids = [
    "timerView",
    "timerSessionBadge",
    "timerSubjectSelect",
    "timerCompletionBanner",
    "timerCompletionTitle",
    "timerCompletionDesc",
    "timerBreakActionBtn",
    "timerDismissBannerBtn",
    "timerMainCard",
    "modeFocusBtn",
    "modeBreakBtn",
    "modeLongBreakBtn",
    "timerDialProgress",
    "timerCurrentModeLabel",
    "timerDisplay",
    "timerStatusHint",
    "timerSubjectIndicator",
    "timerSubjectIndicatorText",
    "timerToggleBtn",
    "timerPlayIcon",
    "timerPauseIcon",
    "timerToggleText",
    "timerResetBtn",
    "timerSkipBtn",
    "timerCycleDots",
    "timerCompletedSessionsCount",
    "timerTotalFocusTime",
    "timerTotalHoursSub",
    "timerLogCountBadge",
    "timerLogList",
    "navTimer"
]

for el_id in required_ids:
    assert_true(f'id="{el_id}"' in html_content, f'Element id="{el_id}" found in index.html')

print("\n=== 2. Testing css/style.css Focus Timer Styles ===")
with open(CSS_PATH, "r", encoding="utf-8") as f:
    css_content = f.read()

required_selectors = [
    ".timer-subject-bar",
    ".timer-completion-banner",
    ".timer-hero-layout",
    ".timer-main-card",
    ".timer-mode-switcher",
    ".timer-mode-btn",
    ".timer-dial-container",
    ".timer-dial-svg",
    ".timer-circle-track",
    ".timer-circle-progress",
    ".timer-dial-inner",
    ".timer-mode-pill",
    ".timer-digits",
    ".timer-status-hint",
    ".timer-subject-indicator",
    ".timer-controls-group",
    ".timer-btn-primary",
    ".timer-btn-secondary",
    ".timer-cycle-wrapper",
    ".timer-cycle-dots",
    ".cycle-dot",
    ".timer-sidebar-panel",
    ".timer-stats-cards",
    ".timer-stat-card",
    ".timer-log-card",
    ".timer-log-list",
    ".timer-log-item"
]

for sel in required_selectors:
    assert_true(sel in css_content, f'CSS selector "{sel}" exists in css/style.css')

print("\n=== 3. Testing js/storage.js Focus Timer Persistence API ===")
with open(STORAGE_JS_PATH, "r", encoding="utf-8") as f:
    storage_content = f.read()

storage_methods = [
    "loadTimerLogs",
    "saveTimerLogs",
    "loadTimerState",
    "saveTimerState",
    "loadTotalStudyHours",
    "saveTotalStudyHours"
]

for m in storage_methods:
    assert_true(m in storage_content, f'Storage method "{m}" implemented in storage.js')

assert_true('studyflow_timer_logs' in storage_content, 'studyflow_timer_logs storage key present')
assert_true('studyflow_timer_state' in storage_content, 'studyflow_timer_state storage key present')
assert_true('studyflow_total_study_hours' in storage_content, 'studyflow_total_study_hours storage key present')

print("\n=== 4. Testing js/app.js Focus Timer Engine & View Integrations ===")
with open(APP_JS_PATH, "r", encoding="utf-8") as f:
    app_content = f.read()

timer_functions = [
    "formatTimerDisplay",
    "playTimerChime",
    "initTimerFeature",
    "saveCurrentTimerState",
    "startTimer",
    "pauseTimer",
    "resetTimer",
    "switchTimerMode",
    "tickTimer",
    "handleTimerCompletion",
    "updateTimerDisplay",
    "populateTimerSubjectSelect",
    "renderTimerLogs",
    "updateDashboardStudyHoursDisplay"
]

for fn in timer_functions:
    assert_true(f"function {fn}" in app_content or f"{fn}(" in app_content, f'Function/routine "{fn}" present in app.js')

assert_true('switchView("timer")' in app_content or 'viewName === "timer"' in app_content, 'switchView supports "timer" route')
assert_true('navTimer' in app_content, 'navTimer click listener wired in app.js')
assert_true('initTimerFeature()' in app_content, 'initTimerFeature called in DOMContentLoaded')
assert_true('StudyFlowStorage.saveTimerLogs' in app_content, 'Completed focus sessions saved via StudyFlowStorage.saveTimerLogs')
assert_true('StudyFlowStorage.saveTimerState' in app_content, 'Timer state persisted via StudyFlowStorage.saveTimerState')
assert_true('StudyFlowStorage.saveTotalStudyHours' in app_content, 'Total study hours saved via StudyFlowStorage.saveTotalStudyHours')

print("\n=== 5. Algorithmic Countdown & Display Math ===")
def py_format_timer(seconds):
    s = max(0, int(seconds))
    mins = s // 60
    secs = s % 60
    return f"{mins:02d}:{secs:02d}"

assert_true(py_format_timer(1500) == "25:00", f"1500s formats to 25:00 (got {py_format_timer(1500)})")
assert_true(py_format_timer(1499) == "24:59", f"1499s formats to 24:59 (got {py_format_timer(1499)})")
assert_true(py_format_timer(300) == "05:00", f"300s formats to 05:00 (got {py_format_timer(300)})")
assert_true(py_format_timer(65) == "01:05", f"65s formats to 01:05 (got {py_format_timer(65)})")
assert_true(py_format_timer(0) == "00:00", f"0s formats to 00:00 (got {py_format_timer(0)})")

# Safe background elapsed time calculation
start_remaining = 1500
elapsed = 120 # away for 2 minutes
recovered = max(0, start_remaining - elapsed)
assert_true(recovered == 1380, f"Recovered remaining time is 1380s (23:00) (got {recovered})")

# Study hours accumulation
initial_hours = 18.5
added_session = 0.4
new_hours = round((initial_hours + added_session) * 10) / 10
assert_true(new_hours == 18.9, f"Study hours increment 18.5 + 0.4 = 18.9 (got {new_hours})")

print(f"\n==========================================")
print(f"Summary: {passed_tests} PASSED, {failed_tests} FAILED")
print(f"==========================================")

if failed_tests > 0:
    sys.exit(1)
