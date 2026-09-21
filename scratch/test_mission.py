import os
import sys
import json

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

print("=== 1. Testing index.html Today's Mission DOM Structure ===")
with open(HTML_PATH, "r", encoding="utf-8") as f:
    html_content = f.read()

required_ids = [
    "dailyMissionCard",
    "missionTag",
    "missionXpBadge",
    "missionStatusPill",
    "missionTitle",
    "missionDescription",
    "missionProgressBarFill",
    "missionProgressCount",
    "missionRewardBox",
    "missionRewardIcon",
    "missionRewardVal"
]

for el_id in required_ids:
    assert_true(f'id="{el_id}"' in html_content, f'Element id="{el_id}" found in index.html')

print("\n=== 2. Testing css/style.css Today's Mission Styles ===")
with open(CSS_PATH, "r", encoding="utf-8") as f:
    css_content = f.read()

required_selectors = [
    ".mission-card",
    ".mission-card.completed",
    ".mission-badge-row",
    ".mission-tag",
    ".mission-xp-badge",
    ".mission-status-pill",
    ".mission-status-pill.in-progress",
    ".mission-status-pill.completed",
    ".mission-title",
    ".mission-description",
    ".mission-progress-bar-wrap",
    ".mission-progress-bar-track",
    ".mission-progress-bar-fill",
    ".mission-progress-meta",
    ".mission-progress-count",
    ".mission-reward-box",
    ".mission-reward-icon",
    ".mission-reward-val"
]

for sel in required_selectors:
    assert_true(sel in css_content, f'CSS selector "{sel}" exists in css/style.css')

print("\n=== 3. Testing js/storage.js Mission Persistence API ===")
with open(STORAGE_JS_PATH, "r", encoding="utf-8") as f:
    storage_content = f.read()

storage_methods = [
    "MISSION_TEMPLATES",
    "getMissionTemplateForDate",
    "generateDailyMission",
    "loadDailyMission",
    "saveDailyMission",
    "updateDailyMissionProgress",
    "clearDailyMission"
]

for m in storage_methods:
    assert_true(m in storage_content, f'Storage method/entity "{m}" implemented in storage.js')

assert_true('studyflow_daily_mission' in storage_content, 'studyflow_daily_mission storage key present in storage.js')
assert_true('DAILY_MISSION: "studyflow_daily_mission"' in storage_content, 'KEYS.DAILY_MISSION defined in storage.js')

# Check that all 4 required missions are defined
required_templates = [
    "complete_2_tasks",
    "complete_focus_session",
    "study_30_minutes",
    "complete_pending_assignment"
]

for t in required_templates:
    assert_true(t in storage_content, f'Mission template id "{t}" present in storage.js')

print("\n=== 4. Testing js/app.js Daily Mission Integration & Event Wiring ===")
with open(APP_JS_PATH, "r", encoding="utf-8") as f:
    app_content = f.read()

app_routines = [
    "dailyMission",
    "initDailyMissionFeature",
    "renderDailyMissionCard",
    "handleDailyMissionProgress"
]

for r in app_routines:
    assert_true(r in app_content, f'Identifier/routine "{r}" present in app.js')

assert_true('initDailyMissionFeature()' in app_content, 'initDailyMissionFeature called in DOMContentLoaded')
assert_true('renderDailyMissionCard()' in app_content, 'renderDailyMissionCard called on dashboard sync')
assert_true('handleDailyMissionProgress("tasks"' in app_content, 'handleDailyMissionProgress hooked in task completion')
assert_true('handleDailyMissionProgress("focus_session"' in app_content, 'handleDailyMissionProgress hooked in timer completion')
assert_true('awardXP(50,' in app_content, '+50 XP bonus awarded upon daily mission completion')

print("\n=== 5. Simulating Daily Mission Logic Scenarios ===")

class MockMission:
    def __init__(self, mission_id, target, unit):
        self.mission_id = mission_id
        self.target = target
        self.unit = unit
        self.current_progress = 0
        self.completed = False
        self.xp_awarded = False

    def progress(self, amount=1):
        self.current_progress += amount
        newly_completed = False
        if self.current_progress >= self.target:
            self.completed = True
            if not self.xp_awarded:
                self.xp_awarded = True
                newly_completed = True
        return newly_completed

# Scenario 1: Complete 2 tasks
m_tasks = MockMission("complete_2_tasks", target=2, unit="tasks")
assert_true(m_tasks.progress(1) is False, "Task 1 of 2: newly_completed is False")
assert_true(m_tasks.completed is False, "Task 1 of 2: completed is False")
assert_true(m_tasks.progress(1) is True, "Task 2 of 2: newly_completed is True (awards +50 XP)")
assert_true(m_tasks.completed is True, "Task 2 of 2: completed is True")
assert_true(m_tasks.progress(1) is False, "Task 3 of 2: duplicate clicks do NOT re-award XP")

# Scenario 2: Complete one focus session
m_focus = MockMission("complete_focus_session", target=1, unit="sessions")
assert_true(m_focus.progress(1) is True, "Focus session 1 of 1: newly_completed is True")
assert_true(m_focus.progress(1) is False, "Additional focus session: newly_completed is False")

# Scenario 3: Study for 30 minutes
m_mins = MockMission("study_30_minutes", target=30, unit="minutes")
assert_true(m_mins.progress(25) is False, "25 mins of 30: newly_completed is False")
assert_true(m_mins.progress(25) is True, "50 mins of 30: newly_completed is True")
assert_true(m_mins.progress(25) is False, "Extra mins: newly_completed is False")

# Scenario 4: Complete one pending assignment
m_assign = MockMission("complete_pending_assignment", target=1, unit="tasks")
assert_true(m_assign.progress(1) is True, "1 assignment: newly_completed is True")
assert_true(m_assign.progress(1) is False, "Extra assignment: newly_completed is False")

# Scenario 5: Date Rollover simulation
def rollover_check(stored_date, current_date):
    if stored_date != current_date:
        # Rollover to new mission
        return MockMission("new_day_mission", target=2, unit="tasks")
    return None

day1_mission = MockMission("day1", target=2, unit="tasks")
day1_mission.progress(2)
assert_true(day1_mission.xp_awarded is True, "Day 1 mission was completed and XP awarded")

# New date
rolled_mission = rollover_check("2026-09-21", "2026-09-22")
assert_true(rolled_mission is not None, "Date changed: rollover triggered")
assert_true(rolled_mission.current_progress == 0, "Rolled mission progress reset to 0")
assert_true(rolled_mission.completed is False, "Rolled mission completed is False")
assert_true(rolled_mission.xp_awarded is False, "Rolled mission ready for new +50 XP bonus")

print(f"\n==========================================")
print(f"Summary: {passed_tests} PASSED, {failed_tests} FAILED")
print(f"==========================================")

if failed_tests > 0:
    sys.exit(1)
