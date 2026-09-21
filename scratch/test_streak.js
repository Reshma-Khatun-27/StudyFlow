/**
 * StudyFlow — Study Streak System Node Test Suite
 * Tests streak calculation, LocalStorage persistence, and all 5 requirement scenarios:
 * 1. First study day
 * 2. Second consecutive day
 * 3. Multiple sessions on one day
 * 4. Missing day
 * 5. Longest streak calculation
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

console.log("=== 1. Storage API Verification ===");
assert(typeof StudyFlowStorage.loadStreak === 'function', 'StudyFlowStorage.loadStreak is a function');
assert(typeof StudyFlowStorage.saveStreak === 'function', 'StudyFlowStorage.saveStreak is a function');
assert(typeof StudyFlowStorage.recordStudyActivity === 'function', 'StudyFlowStorage.recordStudyActivity is a function');
assert(typeof StudyFlowStorage.calculateStreak === 'function', 'StudyFlowStorage.calculateStreak is a function');
assert(typeof StudyFlowStorage.clearStreak === 'function', 'StudyFlowStorage.clearStreak is a function');
assert(StudyFlowStorage.KEYS.STREAK === 'studyflow_streak', 'KEYS.STREAK is correctly set');

console.log("\n=== 2. Scenario 1: First Study Day ===");
StudyFlowStorage.clearStreak();
let initial = StudyFlowStorage.loadStreak();
assert(initial.currentStreak === 0, 'Initial currentStreak is 0');
assert(initial.longestStreak === 0, 'Initial longestStreak is 0');
assert(initial.totalStudyDays === 0, 'Initial totalStudyDays is 0');

// User completes first session on 2026-09-01
let state = StudyFlowStorage.recordStudyActivity("focus_session", { durationMinutes: 25 }, "2026-09-01");
assert(state.currentStreak === 1, `First study day currentStreak is 1 (got ${state.currentStreak})`);
assert(state.longestStreak === 1, `First study day longestStreak is 1 (got ${state.longestStreak})`);
assert(state.totalStudyDays === 1, `First study day totalStudyDays is 1 (got ${state.totalStudyDays})`);
assert(state.lastStudyDate === "2026-09-01", `First study day lastStudyDate is 2026-09-01`);

console.log("\n=== 3. Scenario 2: Second Consecutive Day ===");
// User completes session on next calendar day 2026-09-02
state = StudyFlowStorage.recordStudyActivity("focus_session", { durationMinutes: 25 }, "2026-09-02");
assert(state.currentStreak === 2, `Second consecutive day currentStreak is 2 (got ${state.currentStreak})`);
assert(state.longestStreak === 2, `Second consecutive day longestStreak is 2 (got ${state.longestStreak})`);
assert(state.totalStudyDays === 2, `Second consecutive day totalStudyDays is 2 (got ${state.totalStudyDays})`);
assert(state.lastStudyDate === "2026-09-02", `Second consecutive day lastStudyDate is 2026-09-02`);

console.log("\n=== 4. Scenario 3: Multiple Sessions on One Day ===");
// User completes second session on the same day 2026-09-02
state = StudyFlowStorage.recordStudyActivity("focus_session", { durationMinutes: 25 }, "2026-09-02");
assert(state.currentStreak === 2, `Multiple sessions on same day: currentStreak remains 2 (got ${state.currentStreak})`);
assert(state.longestStreak === 2, `Multiple sessions on same day: longestStreak remains 2 (got ${state.longestStreak})`);
assert(state.totalStudyDays === 2, `Multiple sessions on same day: totalStudyDays remains 2 (got ${state.totalStudyDays})`);

// User completes a third session (coursework task) on the same day
state = StudyFlowStorage.recordStudyActivity("task_completed", { taskId: "task-1" }, "2026-09-02");
assert(state.currentStreak === 2, `Third activity on same day: currentStreak still 2 (got ${state.currentStreak})`);
assert(state.totalStudyDays === 2, `Third activity on same day: totalStudyDays still 2 (got ${state.totalStudyDays})`);

console.log("\n=== 5. Scenario 4: Missing Day ===");
// Day 2026-09-03 has NO study activity.
// Evaluation on 2026-09-04 before any session:
let evalMissing = StudyFlowStorage.calculateStreak(state.studyDays, "2026-09-04", state.longestStreak);
assert(evalMissing.daysSinceLastStudy === 2, `Days since last study is 2 on 2026-09-04 (got ${evalMissing.daysSinceLastStudy})`);
assert(evalMissing.currentStreak === 0, `Missing day: currentStreak breaks to 0 before new study (got ${evalMissing.currentStreak})`);
assert(evalMissing.longestStreak === 2, `Missing day: longestStreak permanently preserved at 2 (got ${evalMissing.longestStreak})`);
assert(evalMissing.totalStudyDays === 2, `Missing day: totalStudyDays remains 2`);

// Now user studies on 2026-09-04 after missing 2026-09-03
state = StudyFlowStorage.recordStudyActivity("focus_session", { durationMinutes: 25 }, "2026-09-04");
assert(state.currentStreak === 1, `After missing day, new session restarts currentStreak at 1 (got ${state.currentStreak})`);
assert(state.longestStreak === 2, `After missing day, longestStreak remains 2 (got ${state.longestStreak})`);
assert(state.totalStudyDays === 3, `After missing day, totalStudyDays increments to 3 (got ${state.totalStudyDays})`);

console.log("\n=== 6. Scenario 5: Longest Streak Calculation ===");
// User studies on consecutive days 2026-09-05 and 2026-09-06
state = StudyFlowStorage.recordStudyActivity("focus_session", { durationMinutes: 25 }, "2026-09-05");
assert(state.currentStreak === 2, `Consecutive day 2026-09-05: currentStreak is 2 (got ${state.currentStreak})`);
assert(state.longestStreak === 2, `Longest streak is still 2`);

state = StudyFlowStorage.recordStudyActivity("focus_session", { durationMinutes: 25 }, "2026-09-06");
assert(state.currentStreak === 3, `Consecutive day 2026-09-06: currentStreak is 3 (got ${state.currentStreak})`);
assert(state.longestStreak === 3, `Longest streak automatically updates to new high: 3 (got ${state.longestStreak})`);
assert(state.totalStudyDays === 5, `Total study days is 5 (got ${state.totalStudyDays})`);

// Now user misses 2026-09-07 and checks on 2026-09-08
let evalBreak = StudyFlowStorage.calculateStreak(state.studyDays, "2026-09-08", state.longestStreak);
assert(evalBreak.currentStreak === 0, `Streak broken on 2026-09-08: currentStreak is 0 (got ${evalBreak.currentStreak})`);
assert(evalBreak.longestStreak === 3, `Longest streak is permanently retained as 3 (got ${evalBreak.longestStreak})`);

// User studies on 2026-09-08 to start a new streak
state = StudyFlowStorage.recordStudyActivity("focus_session", { durationMinutes: 25 }, "2026-09-08");
assert(state.currentStreak === 1, `New streak restarted at 1 (got ${state.currentStreak})`);
assert(state.longestStreak === 3, `Longest streak permanently preserved at 3 (got ${state.longestStreak})`);
assert(state.totalStudyDays === 6, `Total study days is now 6 (got ${state.totalStudyDays})`);

console.log("\n=== 7. LocalStorage Persistence & Reload Test ===");
// Verify stored JSON string in mockStorage
const rawStored = mockStorage[StudyFlowStorage.KEYS.STREAK];
assert(typeof rawStored === 'string' && rawStored.length > 0, 'Streak JSON is saved in mockStorage');

const parsed = JSON.parse(rawStored);
assert(parsed.longestStreak === 3, 'Stored JSON preserves longestStreak 3');
assert(parsed.totalStudyDays === 6, 'Stored JSON preserves totalStudyDays 6');
assert(parsed.studyDays.length === 6, 'Stored JSON preserves all 6 study days');

// Verify loadStreak returns accurate synchronized state
const loaded = StudyFlowStorage.loadStreak();
assert(loaded.longestStreak === 3, 'loadStreak() preserves longestStreak 3');
assert(loaded.totalStudyDays === 6, 'loadStreak() preserves totalStudyDays 6');

console.log("\n==========================================");
console.log(`Results: ${passed} PASSED, ${failed} FAILED`);
console.log("==========================================");

if (failed > 0) {
  process.exit(1);
}
