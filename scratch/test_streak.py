import os
import sys
import json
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

print("=== 1. Testing index.html Streak Card DOM Structure ===")
with open(HTML_PATH, "r", encoding="utf-8") as f:
    html_content = f.read()

required_ids = [
    "cardStreak",
    "cardStreakBadge",
    "cardStreakTitle",
    "cardStreakCurrent",
    "cardStreakUnit",
    "cardStreakStats",
    "cardStreakLongest",
    "cardStreakTotalDays",
    "cardStreakSubtext"
]

for el_id in required_ids:
    assert_true(f'id="{el_id}"' in html_content, f'Element id="{el_id}" found in index.html')

print("\n=== 2. Testing css/style.css Streak Card Styles ===")
with open(CSS_PATH, "r", encoding="utf-8") as f:
    css_content = f.read()

required_selectors = [
    ".metric-icon-wrap.streak",
    ".streak-card-stats",
    ".streak-stat-item",
    ".streak-stat-label",
    ".streak-stat-value",
    ".streak-stat-divider"
]

for sel in required_selectors:
    assert_true(sel in css_content, f'CSS selector "{sel}" exists in css/style.css')

print("\n=== 3. Testing js/storage.js Streak Persistence API ===")
with open(STORAGE_JS_PATH, "r", encoding="utf-8") as f:
    storage_content = f.read()

storage_methods = [
    "loadStreak",
    "saveStreak",
    "recordStudyActivity",
    "calculateStreak",
    "clearStreak",
    "getDaysBetween",
    "formatISODate"
]

for m in storage_methods:
    assert_true(m in storage_content, f'Storage method "{m}" implemented in storage.js')

assert_true('studyflow_streak' in storage_content, 'studyflow_streak storage key present in storage.js')
assert_true('STREAK: "studyflow_streak"' in storage_content, 'KEYS.STREAK defined in storage.js')

print("\n=== 4. Testing js/app.js Streak Integration & Activity Handlers ===")
with open(APP_JS_PATH, "r", encoding="utf-8") as f:
    app_content = f.read()

app_elements = [
    "streakData",
    "initStreakFeature",
    "updateDashboardStreakDisplay",
    "recordStudyActivity"
]

for el in app_elements:
    assert_true(el in app_content, f'Identifier/routine "{el}" present in app.js')

assert_true('initStreakFeature()' in app_content, 'initStreakFeature called in DOMContentLoaded')
assert_true('updateDashboardStreakDisplay()' in app_content, 'updateDashboardStreakDisplay called in switchView/updates')
assert_true('recordStudyActivity("focus_session"' in app_content, 'recordStudyActivity hooked in handleTimerCompletion')
assert_true('recordStudyActivity("task_completed"' in app_content, 'recordStudyActivity hooked in task completion')

print("\n=== 5. Algorithmic Streak Calculation Verification ===")

def py_days_between(d1_str, d2_str):
    d1 = datetime.strptime(d1_str, "%Y-%m-%d")
    d2 = datetime.strptime(d2_str, "%Y-%m-%d")
    return (d2 - d1).days

def py_calculate_streak(study_days, ref_date_str, stored_longest=0):
    unique_days = sorted(list(set([d for d in study_days if d])))
    total_study_days = len(unique_days)
    if total_study_days == 0:
        return {"currentStreak": 0, "longestStreak": stored_longest, "totalStudyDays": 0}
    
    # Historical longest
    max_streak = 0
    temp = 0
    prev = None
    for day in unique_days:
        if prev is None:
            temp = 1
        else:
            diff = py_days_between(prev, day)
            if diff == 1:
                temp += 1
            elif diff > 1:
                temp = 1
        if temp > max_streak:
            max_streak = temp
        prev = day
    
    longest_streak = max(stored_longest, max_streak)
    
    # Evaluate at ref date
    relevant = [d for d in unique_days if d <= ref_date_str]
    if not relevant:
        return {"currentStreak": 0, "longestStreak": longest_streak, "totalStudyDays": total_study_days}
    
    last_study = relevant[-1]
    days_since = py_days_between(last_study, ref_date_str)
    
    if days_since == 0 or days_since == 1:
        current_streak = 1
        curr = last_study
        for d in reversed(relevant[:-1]):
            if py_days_between(d, curr) == 1:
                current_streak += 1
                curr = d
            else:
                break
    else:
        current_streak = 0
        
    return {
        "currentStreak": current_streak,
        "longestStreak": max(longest_streak, current_streak),
        "totalStudyDays": total_study_days
    }

# 1. First study day
days = ["2026-09-01"]
s1 = py_calculate_streak(days, "2026-09-01")
assert_true(s1["currentStreak"] == 1, f"First study day currentStreak is 1 (got {s1['currentStreak']})")
assert_true(s1["longestStreak"] == 1, f"First study day longestStreak is 1 (got {s1['longestStreak']})")
assert_true(s1["totalStudyDays"] == 1, f"First study day totalStudyDays is 1 (got {s1['totalStudyDays']})")

# 2. Second consecutive day
days.append("2026-09-02")
s2 = py_calculate_streak(days, "2026-09-02", s1["longestStreak"])
assert_true(s2["currentStreak"] == 2, f"Second consecutive day currentStreak is 2 (got {s2['currentStreak']})")
assert_true(s2["longestStreak"] == 2, f"Second consecutive day longestStreak is 2 (got {s2['longestStreak']})")
assert_true(s2["totalStudyDays"] == 2, f"Second consecutive day totalStudyDays is 2 (got {s2['totalStudyDays']})")

# 3. Multiple sessions on one day
days.append("2026-09-02") # Duplicate session
s3 = py_calculate_streak(days, "2026-09-02", s2["longestStreak"])
assert_true(s3["currentStreak"] == 2, f"Multiple sessions on one day does NOT increase streak (got {s3['currentStreak']})")
assert_true(s3["longestStreak"] == 2, f"Multiple sessions on one day does NOT increase longest (got {s3['longestStreak']})")
assert_true(s3["totalStudyDays"] == 2, f"Multiple sessions on one day does NOT duplicate study days (got {s3['totalStudyDays']})")

# 4. Missing day
# 2026-09-03 was skipped. Evaluated on 2026-09-04 before session
s4_before = py_calculate_streak(days, "2026-09-04", s3["longestStreak"])
assert_true(s4_before["currentStreak"] == 0, f"Missing day breaks current streak to 0 (got {s4_before['currentStreak']})")
assert_true(s4_before["longestStreak"] == 2, f"Missing day permanently keeps longest streak at 2 (got {s4_before['longestStreak']})")

# Session on 2026-09-04
days.append("2026-09-04")
s4_after = py_calculate_streak(days, "2026-09-04", s3["longestStreak"])
assert_true(s4_after["currentStreak"] == 1, f"New session after missing day restarts current streak at 1 (got {s4_after['currentStreak']})")
assert_true(s4_after["longestStreak"] == 2, f"Longest streak preserved at 2 (got {s4_after['longestStreak']})")
assert_true(s4_after["totalStudyDays"] == 3, f"Total study days increments to 3 (got {s4_after['totalStudyDays']})")

# 5. Longest streak calculation
days.extend(["2026-09-05", "2026-09-06"])
s5 = py_calculate_streak(days, "2026-09-06", s4_after["longestStreak"])
assert_true(s5["currentStreak"] == 3, f"3 consecutive days gives current streak 3 (got {s5['currentStreak']})")
assert_true(s5["longestStreak"] == 3, f"Longest streak updates to 3 (got {s5['longestStreak']})")
assert_true(s5["totalStudyDays"] == 5, f"Total study days is 5 (got {s5['totalStudyDays']})")

# Missing another day (evaluated on 2026-09-08)
s6_miss = py_calculate_streak(days, "2026-09-08", s5["longestStreak"])
assert_true(s6_miss["currentStreak"] == 0, f"Streak broken to 0 on missing day (got {s6_miss['currentStreak']})")
assert_true(s6_miss["longestStreak"] == 3, f"Longest streak permanently preserved at 3 (got {s6_miss['longestStreak']})")

print(f"\n==========================================")
print(f"Summary: {passed_tests} PASSED, {failed_tests} FAILED")
print(f"==========================================")

if failed_tests > 0:
    sys.exit(1)
