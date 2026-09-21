/**
 * StudyFlow — Today's Mission Node Test Suite
 * Tests daily mission templates, progress tracking, +50 XP bonus award,
 * duplicate award prevention, LocalStorage persistence, and date rollover.
 */

// Mock browser window and localStorage for Node environment
const mockStorage = {};
global.window = {
  localStorage: {
    getItem: (k) => mockStorage[k] || null,
    setItem: (k, v) => { mockStorage[k] = String(v); },
    removeItem: (k) => { delete mockStorage[k]; },
    clear: () => { Object.keys(mockStorage).forEach(k => delete mockStorage[k]); }
  }
};

const StudyFlowStorage = require('../js/storage.js');

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    passed++;
    console.log(`  [PASS] ${message}`);
  } else {
    failed++;
    console.error(`  [FAIL] ${message}`);
  }
}

console.log("=== 1. Mission Templates Verification ===");
const expectedTemplates = [
  "complete_2_tasks",
  "complete_focus_session",
  "study_30_minutes",
  "complete_pending_assignment"
];

assert(Array.isArray(StudyFlowStorage.MISSION_TEMPLATES), "MISSION_TEMPLATES is an array");
assert(StudyFlowStorage.MISSION_TEMPLATES.length === 4, `MISSION_TEMPLATES has 4 templates (got ${StudyFlowStorage.MISSION_TEMPLATES.length})`);

expectedTemplates.forEach(tId => {
  const found = StudyFlowStorage.MISSION_TEMPLATES.find(t => t.id === tId);
  assert(Boolean(found), `Template "${tId}" exists`);
});

assert(StudyFlowStorage.KEYS.DAILY_MISSION === "studyflow_daily_mission", "KEYS.DAILY_MISSION is correctly defined");

console.log("\n=== 2. Deterministic Mission Assignment Across Dates ===");
const m1 = StudyFlowStorage.getMissionTemplateForDate("2026-09-21");
const m2 = StudyFlowStorage.getMissionTemplateForDate("2026-09-21");
assert(m1.id === m2.id, `Same date produces same mission (${m1.id} === ${m2.id})`);

console.log("\n=== 3. Mission Generation & Initial State ===");
StudyFlowStorage.clearDailyMission();
const fresh = StudyFlowStorage.loadDailyMission("2026-09-21");
assert(fresh.date === "2026-09-21", `Generated mission has date 2026-09-21`);
assert(fresh.currentProgress === 0, `Initial progress is 0`);
assert(fresh.completed === false, `Initial completed is false`);
assert(fresh.xpAwarded === false, `Initial xpAwarded is false`);
assert(fresh.xpReward === 50, `Mission xpReward is 50`);

console.log("\n=== 4. Testing 'Complete 2 Tasks' Mission Progress & Bonus Award ===");
StudyFlowStorage.clearDailyMission();
// Force template complete_2_tasks
const taskMission = StudyFlowStorage.generateDailyMission("2026-09-21", "complete_2_tasks");
StudyFlowStorage.saveDailyMission(taskMission);

// Step 1: Complete 1 task
let res1 = StudyFlowStorage.updateDailyMissionProgress("tasks", 1, "2026-09-21");
assert(res1.mission.currentProgress === 1, `Progress after 1 task is 1 (got ${res1.mission.currentProgress})`);
assert(res1.mission.completed === false, `Mission not yet completed at 1/2`);
assert(res1.newlyCompleted === false, `newlyCompleted is false at 1/2`);
assert(res1.mission.xpAwarded === false, `xpAwarded is false at 1/2`);

// Step 2: Complete 2nd task (target reached!)
let res2 = StudyFlowStorage.updateDailyMissionProgress("tasks", 1, "2026-09-21");
assert(res2.mission.currentProgress === 2, `Progress after 2nd task is 2 (got ${res2.mission.currentProgress})`);
assert(res2.mission.completed === true, `Mission is marked completed at 2/2`);
assert(res2.newlyCompleted === true, `newlyCompleted is TRUE on target completion`);
assert(res2.mission.xpAwarded === true, `xpAwarded is TRUE`);
assert(Boolean(res2.mission.completedAt), `completedAt timestamp is recorded`);

// Step 3: Repeated clicks / additional tasks must NOT re-award bonus XP
let res3 = StudyFlowStorage.updateDailyMissionProgress("tasks", 1, "2026-09-21");
assert(res3.mission.completed === true, `Mission remains completed`);
assert(res3.newlyCompleted === false, `Duplicate prevention: newlyCompleted is FALSE for 3rd task`);
assert(res3.mission.xpAwarded === true, `xpAwarded remains true`);

console.log("\n=== 5. Testing 'Complete One Focus Session' Mission ===");
StudyFlowStorage.clearDailyMission();
const focusMission = StudyFlowStorage.generateDailyMission("2026-09-21", "complete_focus_session");
StudyFlowStorage.saveDailyMission(focusMission);

let fRes = StudyFlowStorage.updateDailyMissionProgress("focus_session", 1, "2026-09-21");
assert(fRes.mission.currentProgress === 1, `Focus session progress is 1`);
assert(fRes.mission.completed === true, `Focus session mission completed`);
assert(fRes.newlyCompleted === true, `newlyCompleted is true`);

// Extra session
let fRes2 = StudyFlowStorage.updateDailyMissionProgress("focus_session", 1, "2026-09-21");
assert(fRes2.newlyCompleted === false, `Extra focus session does NOT re-trigger newlyCompleted`);

console.log("\n=== 6. Testing 'Study for 30 Minutes' Mission ===");
StudyFlowStorage.clearDailyMission();
const timeMission = StudyFlowStorage.generateDailyMission("2026-09-21", "study_30_minutes");
StudyFlowStorage.saveDailyMission(timeMission);

// Session 1: 25 minutes
let tRes1 = StudyFlowStorage.updateDailyMissionProgress("study_minutes", 25, "2026-09-21");
assert(tRes1.mission.currentProgress === 25, `Progress is 25 mins`);
assert(tRes1.mission.completed === false, `Not completed at 25/30`);
assert(tRes1.newlyCompleted === false, `newlyCompleted is false at 25/30`);

// Session 2: 25 minutes (total 50 >= 30)
let tRes2 = StudyFlowStorage.updateDailyMissionProgress("study_minutes", 25, "2026-09-21");
assert(tRes2.mission.currentProgress === 50, `Progress is 50 mins`);
assert(tRes2.mission.completed === true, `Completed at 50/30 mins`);
assert(tRes2.newlyCompleted === true, `newlyCompleted is TRUE when 30 mins exceeded`);

// Session 3: extra
let tRes3 = StudyFlowStorage.updateDailyMissionProgress("study_minutes", 25, "2026-09-21");
assert(tRes3.newlyCompleted === false, `newlyCompleted is FALSE for extra minutes`);

console.log("\n=== 7. Testing 'Complete Pending Assignment' Mission ===");
StudyFlowStorage.clearDailyMission();
const assignMission = StudyFlowStorage.generateDailyMission("2026-09-21", "complete_pending_assignment");
StudyFlowStorage.saveDailyMission(assignMission);

let aRes = StudyFlowStorage.updateDailyMissionProgress("pending_assignment", 1, "2026-09-21");
assert(aRes.mission.currentProgress === 1, `Pending assignment progress is 1`);
assert(aRes.mission.completed === true, `Pending assignment completed`);
assert(aRes.newlyCompleted === true, `newlyCompleted is true`);

console.log("\n=== 8. Testing Date Rollover (New Calendar Day) ===");
// Save completed mission for 2026-09-21
const completedDay1 = StudyFlowStorage.generateDailyMission("2026-09-21", "complete_2_tasks");
completedDay1.currentProgress = 2;
completedDay1.completed = true;
completedDay1.xpAwarded = true;
StudyFlowStorage.saveDailyMission(completedDay1);

// Load on Day 1
const loadedDay1 = StudyFlowStorage.loadDailyMission("2026-09-21");
assert(loadedDay1.completed === true, "Day 1 mission is loaded as completed");

// Transition to Day 2 (2026-09-22)
const day2Mission = StudyFlowStorage.loadDailyMission("2026-09-22");
assert(day2Mission.date === "2026-09-22", "Day 2 mission has date 2026-09-22");
assert(day2Mission.currentProgress === 0, "Day 2 mission progress resets to 0");
assert(day2Mission.completed === false, "Day 2 mission completed is false");
assert(day2Mission.xpAwarded === false, "Day 2 mission xpAwarded is false, eligible for new +50 XP bonus!");

console.log("\n=== 9. LocalStorage Persistence Verification ===");
const rawStorage = mockStorage[StudyFlowStorage.KEYS.DAILY_MISSION];
assert(typeof rawStorage === "string" && rawStorage.length > 0, "Daily mission serialized to LocalStorage");
const parsed = JSON.parse(rawStorage);
assert(parsed.date === "2026-09-22", "Stored mission preserves date");

console.log("\n==========================================");
console.log(`Results: ${passed} PASSED, ${failed} FAILED`);
console.log("==========================================");

if (failed > 0) {
  process.exit(1);
}
