import re
import os
import sys
from datetime import datetime, timedelta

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

print("=== 1. Testing index.html Weekly Planner DOM Structure ===")
with open(HTML_PATH, "r", encoding="utf-8") as f:
    html_content = f.read()

required_ids = [
    "plannerView",
    "plannerWeekRange",
    "prevWeekBtn",
    "currentWeekBtn",
    "nextWeekBtn",
    "openAddSessionBtn",
    "summaryTotalSessions",
    "summaryTotalSessionHours",
    "summaryTopSubject",
    "summaryTodaySessions",
    "plannerMobileDayTabs",
    "weeklyPlannerGrid",
    "sessionModalBackdrop",
    "sessionModal",
    "sessionModalTitle",
    "closeSessionModalBtn",
    "sessionForm",
    "sessionFormId",
    "sessionTitleInput",
    "sessionTitleError",
    "sessionSubjectSelect",
    "sessionSubjectError",
    "sessionDateInput",
    "sessionDateError",
    "sessionStartTimeInput",
    "sessionStartTimeError",
    "sessionDurationSelect",
    "sessionDurationError",
    "sessionNotesInput",
    "sessionNotesError",
    "cancelSessionModalBtn",
    "saveSessionBtn",
    "deleteSessionModalBackdrop",
    "deleteSessionModal",
    "deleteSessionModalTitle",
    "deleteSessionConfirmText",
    "cancelDeleteSessionBtn",
    "confirmDeleteSessionBtn",
    "navPlanner"
]

for el_id in required_ids:
    assert_true(f'id="{el_id}"' in html_content, f'Element with id="{el_id}" found in index.html')

print("\n=== 2. Testing css/style.css Weekly Planner Styling ===")
with open(CSS_PATH, "r", encoding="utf-8") as f:
    css_content = f.read()

required_selectors = [
    ".planner-header-actions",
    ".week-nav-group",
    ".week-nav-btn",
    ".planner-summary-bar",
    ".planner-mobile-day-tabs",
    ".planner-day-tab",
    ".weekly-planner-grid",
    ".planner-day-col",
    ".planner-day-col.is-today",
    ".day-col-header",
    ".day-name-label",
    ".day-date-number",
    ".today-indicator-pill",
    ".day-count-badge",
    ".day-col-body",
    ".empty-day-slot",
    ".planner-session-card",
    ".session-card-header",
    ".session-subject-tag",
    ".session-actions-menu",
    ".session-action-btn",
    ".session-time-row",
    ".session-duration-tag",
    ".session-card-title",
    ".session-card-notes",
    ".day-col-add-btn"
]

for sel in required_selectors:
    assert_true(sel in css_content, f'CSS selector "{sel}" exists in css/style.css')

print("\n=== 3. Testing js/storage.js Planner Persistence API ===")
with open(STORAGE_JS_PATH, "r", encoding="utf-8") as f:
    storage_content = f.read()

assert_true('KEYS.SESSIONS' in storage_content or 'studyflow_sessions' in storage_content, 'Sessions key defined in storage.js')
assert_true('loadSessions' in storage_content, 'loadSessions function implemented in storage.js')
assert_true('saveSessions' in storage_content, 'saveSessions function implemented in storage.js')

print("\n=== 4. Testing js/app.js Weekly Planner Logic & Integrations ===")
with open(APP_JS_PATH, "r", encoding="utf-8") as f:
    app_content = f.read()

required_functions = [
    "formatISODate",
    "isSameDate",
    "getMondayOfWeek",
    "getWeekDates",
    "formatTime12Hour",
    "calculateEndTime",
    "getDefaultSessions",
    "initWeeklyPlannerFeature",
    "renderWeeklyPlanner",
    "renderPlannerSessionCard",
    "populateSessionModalSubjectSelect",
    "openSessionModal",
    "closeSessionModal",
    "clearSessionFormErrors",
    "handleSaveSession",
    "openDeleteSessionModal",
    "closeDeleteSessionModal",
    "handleConfirmDeleteSession"
]

for fn in required_functions:
    assert_true(f"function {fn}" in app_content or f"{fn}(" in app_content, f'Function/routine "{fn}" present in js/app.js')

assert_true('switchView("planner")' in app_content or 'viewName === "planner"' in app_content, 'switchView supports "planner" route')
assert_true('navPlanner' in app_content, 'navPlanner click listener wired')
assert_true('initWeeklyPlannerFeature()' in app_content, 'initWeeklyPlannerFeature called in DOMContentLoaded')
assert_true('StudyFlowStorage.loadSessions' in app_content, 'Sessions loaded via StudyFlowStorage.loadSessions')
assert_true('StudyFlowStorage.saveSessions' in app_content, 'Sessions saved via StudyFlowStorage.saveSessions')

print("\n=== 5. Algorithmic Date & Time Validation ===")
# Test Python model of the Monday-Sunday week calculation
def py_get_monday(dt, offset=0):
    # dt.weekday(): 0=Mon, 1=Tue, ..., 6=Sun
    day = dt.weekday()
    # Distance to Monday:
    # Python weekday 0 is Monday (diff=0), 6 is Sunday (diff=-6)
    diff = -day + (offset * 7)
    return dt + timedelta(days=diff)

sunday = datetime(2026, 9, 20) # Sunday
monday_calc = py_get_monday(sunday, 0)
assert_true(monday_calc.weekday() == 0, f"Sunday 2026-09-20 calculates Monday as {monday_calc.strftime('%Y-%m-%d')} (weekday {monday_calc.weekday()})")
assert_true(monday_calc.day == 14, f"Monday is Sep 14 (got {monday_calc.day})")

next_monday = py_get_monday(sunday, 1)
assert_true(next_monday.day == 21, f"Next week Monday is Sep 21 (got {next_monday.day})")

prev_monday = py_get_monday(sunday, -1)
assert_true(prev_monday.day == 7, f"Prev week Monday is Sep 7 (got {prev_monday.day})")

print(f"\n==========================================")
print(f"Summary: {passed_tests} PASSED, {failed_tests} FAILED")
print(f"==========================================")

if failed_tests > 0:
    sys.exit(1)
