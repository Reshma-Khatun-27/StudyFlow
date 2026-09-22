/**
 * StudyFlow — Progress Analytics Test Suite
 * Tests calculation engines, data transformations, empty state resilience,
 * high-volume data handling, and automatic reactivity.
 */

// Mock DOM & LocalStorage for Node environment
const mockStorage = {};
const mockElements = {};

function createMockElement(id) {
  let _text = "";
  let _html = "";
  return {
    id,
    get textContent() { return _text; },
    set textContent(v) { _text = String(v ?? ""); },
    get innerHTML() { return _html; },
    set innerHTML(v) { _html = String(v ?? ""); },
    className: "",
    style: {},
    hidden: false,
    classList: {
      _classes: new Set(),
      add: function(c) { this._classes.add(c); },
      remove: function(c) { this._classes.delete(c); },
      contains: function(c) { return this._classes.has(c); }
    },
    querySelector: function(sel) { return null; },
    querySelectorAll: function(sel) { return []; }
  };
}

global.document = {
  getElementById: (id) => {
    if (!mockElements[id]) {
      mockElements[id] = createMockElement(id);
    }
    return mockElements[id];
  },
  querySelectorAll: (sel) => [],
  addEventListener: () => {}
};

global.window = {
  localStorage: {
    getItem: (k) => mockStorage[k] || null,
    setItem: (k, v) => { mockStorage[k] = String(v); },
    removeItem: (k) => { delete mockStorage[k]; },
    clear: () => { Object.keys(mockStorage).forEach(k => delete mockStorage[k]); }
  },
  scrollTo: () => {}
};

// Import modules
const StudyFlowStorage = require("../js/storage.js");
global.StudyFlowStorage = StudyFlowStorage;

const app = require("../js/app.js");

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

console.log("=== 1. Progress Analytics Engine API Verification ===");
assert(typeof app.initProgressAnalyticsFeature === "function", "initProgressAnalyticsFeature is a function");
assert(typeof app.renderProgressAnalytics === "function", "renderProgressAnalytics is a function");
assert(typeof app.calculateDailyStudyHoursForWeek === "function", "calculateDailyStudyHoursForWeek is a function");
assert(typeof app.renderWeeklyStudyHoursChart === "function", "renderWeeklyStudyHoursChart is a function");
assert(typeof app.renderSubjectProgressList === "function", "renderSubjectProgressList is a function");
assert(typeof app.renderWeeklyStreakTracker === "function", "renderWeeklyStreakTracker is a function");

console.log("\n=== 2. Default Dataset Verification ===");
// Run render with default data
app.renderProgressAnalytics();

// Verify Weekly Study Hours
const hoursVal = parseFloat(mockElements["analyticsWeeklyHoursVal"].textContent);
assert(!isNaN(hoursVal) && hoursVal >= 18.0, `Weekly Study Hours is valid number (got ${hoursVal})`);
assert(mockElements["analyticsWeeklyHoursGoal"].textContent === "/ 25.0 hrs", "Weekly Study Hours Goal is 25.0 hrs");
assert(mockElements["analyticsWeeklyHoursFill"].style.width.includes("%"), "Hours progress fill has percentage width");

// Verify Coursework Tasks
const completedTasks = parseInt(mockElements["analyticsTasksCompletedVal"].textContent, 10);
assert(!isNaN(completedTasks) && completedTasks >= 0, `Completed tasks count is valid (got ${completedTasks})`);
assert(mockElements["analyticsTasksTotalVal"].textContent.includes("Tasks"), "Tasks total label includes 'Tasks'");

// Verify Focus Sessions
const focusCount = parseInt(mockElements["analyticsFocusCountVal"].textContent, 10);
assert(!isNaN(focusCount) && focusCount >= 0, `Focus sessions count is valid (got ${focusCount})`);

// Verify XP & Gamification
const totalXp = mockElements["analyticsTotalXpVal"].textContent;
assert(totalXp && totalXp.length > 0, `Total XP is populated (got ${totalXp})`);
assert(mockElements["analyticsXpLevelBadge"].textContent.includes("LEVEL"), `XP Level badge contains 'LEVEL' (got ${mockElements["analyticsXpLevelBadge"].textContent})`);

// Verify Habit Streak
const currentStreak = parseInt(mockElements["analyticsCurrentStreakVal"].textContent, 10);
const longestStreak = parseInt(mockElements["analyticsLongestStreakVal"].textContent, 10);
const totalStudyDays = parseInt(mockElements["analyticsTotalStudyDaysVal"].textContent, 10);
assert(!isNaN(currentStreak) && currentStreak >= 0, `Current streak is valid (got ${currentStreak})`);
assert(!isNaN(longestStreak) && longestStreak >= currentStreak, `Longest streak is >= current streak (got ${longestStreak})`);
assert(!isNaN(totalStudyDays) && totalStudyDays >= 0, `Total study days is valid (got ${totalStudyDays})`);

// Verify Daily Study Hours for Week
const dailyHours = app.calculateDailyStudyHoursForWeek();
assert(Array.isArray(dailyHours) && dailyHours.length === 7, `calculateDailyStudyHoursForWeek returns 7 days for Mon-Sun (got ${dailyHours.length})`);
assert(dailyHours[0].dayShort === "Mon", "First day of week is Monday");
assert(dailyHours[6].dayShort === "Sun", "Last day of week is Sunday");
dailyHours.forEach(d => {
  assert(typeof d.hours === "number" && !isNaN(d.hours) && d.hours >= 0, `Day ${d.dayShort} hours is non-negative number (${d.hours}h)`);
});

// Verify SVG Chart generation
assert(mockElements["analyticsHoursSvgChart"].innerHTML.includes("<svg") || mockElements["analyticsHoursSvgChart"].innerHTML.includes("<rect"), "SVG chart renders bar elements");
assert(mockElements["analyticsHoursSvgChart"].innerHTML.includes("hoursBarGrad"), "SVG chart includes linear gradient definition");

// Verify Subject Progress list
assert(mockElements["analyticsSubjectProgressList"].innerHTML.includes("subject-progress-item"), "Subject Progress list renders subject items");
assert(mockElements["analyticsSubjectProgressList"].innerHTML.includes("CS 201") || mockElements["analyticsSubjectProgressList"].innerHTML.includes("MATH 215"), "Subject progress items display real course codes");

console.log("\n=== 3. Edge Case: Empty Dataset Resilience ===");
// Set all datasets to empty
app.setTasks([]);
app.setSubjects([]);
app.setSessions([]);
app.setTimerLogs([]);
app.setTotalStudyHours(0);
app.setStreakData({ currentStreak: 0, longestStreak: 0, totalStudyDays: 0, studyDays: [] });

// Run render on empty data
app.renderProgressAnalytics();

assert(mockElements["analyticsWeeklyHoursVal"].textContent === "0.0", "Empty state: Weekly hours displays 0.0 without NaN");
assert(mockElements["analyticsTasksCompletedVal"].textContent === "0", "Empty state: Tasks completed displays 0");
assert(mockElements["analyticsTasksTotalVal"].textContent === "/ 0 Tasks", "Empty state: Tasks total displays 0 Tasks");
assert(mockElements["analyticsTasksFill"].style.width === "0%", "Empty state: Task fill is 0% without NaN");
assert(mockElements["analyticsFocusCountVal"].textContent === "0", "Empty state: Focus sessions is 0");
assert(mockElements["analyticsFocusTotalTimeVal"].textContent === "0 mins", "Empty state: Focus time is 0 mins");
assert(mockElements["analyticsCurrentStreakVal"].textContent === "0", "Empty state: Streak is 0");
assert(mockElements["analyticsSubjectProgressList"].innerHTML.includes("No Subjects Enrolled"), "Empty state: Subject list renders friendly empty state");
assert(mockElements["analyticsPriorityBars"].innerHTML.includes("No tasks available"), "Empty state: Priority breakdown renders friendly empty state");
assert(mockElements["analyticsFocusSubjectBars"].innerHTML.includes("No Focus Sessions Logged"), "Empty state: Focus breakdown renders friendly empty state");

console.log("\n=== 4. Edge Case: High Volume Dataset Handling ===");
const largeTasks = [];
for (let i = 1; i <= 60; i++) {
  largeTasks.push({
    id: `task-large-${i}`,
    title: `Research Experiment Task #${i}`,
    subjectId: `subj-${(i % 5) + 1}`,
    priority: i % 3 === 0 ? "high" : i % 3 === 1 ? "medium" : "low",
    completed: i % 2 === 0,
    dueDate: "2026-09-22"
  });
}

const largeSubjects = [
  { id: "subj-1", name: "Computer Systems Architecture", code: "CS 350", color: "cs", progress: 92, studyHours: 54.0, completedTasks: 20, pendingTasks: 2 },
  { id: "subj-2", name: "Advanced Multivariable Calculus", code: "MATH 302", color: "math", progress: 85, studyHours: 42.5, completedTasks: 18, pendingTasks: 4 },
  { id: "subj-3", name: "Neurobiology & Synaptic Transmission", code: "NEUR 220", color: "psych", progress: 78, studyHours: 35.0, completedTasks: 14, pendingTasks: 5 },
  { id: "subj-4", name: "Quantum Mechanics & Wavepackets", code: "PHYS 240", color: "physics", progress: 65, studyHours: 28.0, completedTasks: 10, pendingTasks: 6 },
  { id: "subj-5", name: "Probability & Stochastic Processes", code: "STAT 310", color: "emerald", progress: 88, studyHours: 31.5, completedTasks: 16, pendingTasks: 3 }
];

const largeLogs = [];
for (let i = 1; i <= 35; i++) {
  largeLogs.push({
    id: `focus-large-${i}`,
    durationMinutes: 25,
    timestamp: "2026-09-22T10:00:00.000Z",
    subjectId: `subj-${(i % 5) + 1}`
  });
}

app.setTasks(largeTasks);
app.setSubjects(largeSubjects);
app.setTimerLogs(largeLogs);
app.setTotalStudyHours(32.5);
app.setStreakData({ currentStreak: 28, longestStreak: 45, totalStudyDays: 94, studyDays: ["2026-09-22"] });

app.renderProgressAnalytics();

assert(mockElements["analyticsWeeklyHoursVal"].textContent === "32.5", "High volume: Weekly hours accurately reflects 32.5");
assert(mockElements["analyticsWeeklyHoursFill"].style.width === "100%", "High volume: Goal exceeded capped at 100% fill");
assert(mockElements["analyticsTasksCompletedVal"].textContent === "30", "High volume: Completed tasks accurately 30");
assert(mockElements["analyticsTasksTotalVal"].textContent === "/ 60 Tasks", "High volume: Total tasks accurately 60");
assert(mockElements["analyticsTasksFill"].style.width === "50%", "High volume: Task completion accurately 50%");
assert(mockElements["analyticsFocusCountVal"].textContent === "35", "High volume: Focus count accurately 35");
assert(mockElements["analyticsFocusTotalTimeVal"].textContent === "14.6 hrs", "High volume: Total focus time converts to hours accurately (35 * 25m = 875m = 14.6h)");
assert(mockElements["analyticsCurrentStreakVal"].textContent === "28", "High volume: Streak counter displays 28");
assert(mockElements["analyticsLongestStreakVal"].textContent === "45", "High volume: Longest streak displays 45");
assert(mockElements["analyticsTotalStudyDaysVal"].textContent === "94", "High volume: Total study days displays 94");
assert(mockElements["analyticsSubjectCountBadge"].textContent === "5 Enrolled Courses", "High volume: Subject count badge shows 5 courses");

console.log("\n=== 5. Dynamic Reactivity Verification ===");
// Toggle task completion
const testTask = largeTasks[0]; // initially completed = false (i=1, 1%2 != 0)
assert(testTask.completed === false, "Test task initially uncompleted");
testTask.completed = true;
app.renderProgressAnalytics();
assert(mockElements["analyticsTasksCompletedVal"].textContent === "31", `Toggling task complete updates completed tasks count to 31 (got ${mockElements["analyticsTasksCompletedVal"].textContent})`);

// Complete a new focus session
const newLog = { id: "focus-reactive-test", durationMinutes: 25, timestamp: "2026-09-22T15:00:00.000Z", subjectId: "subj-1" };
largeLogs.push(newLog);
app.setTimerLogs(largeLogs);
app.setTotalStudyHours(32.9);
app.renderProgressAnalytics();

assert(mockElements["analyticsFocusCountVal"].textContent === "36", `Adding completed focus session updates session count to 36 (got ${mockElements["analyticsFocusCountVal"].textContent})`);
assert(mockElements["analyticsWeeklyHoursVal"].textContent === "32.9", `Updating study hours updates weekly hours to 32.9 (got ${mockElements["analyticsWeeklyHoursVal"].textContent})`);

// Add a new subject
largeSubjects.push({
  id: "subj-6",
  name: "Machine Learning Foundations",
  code: "CS 380",
  color: "cs",
  progress: 50,
  studyHours: 12.0,
  completedTasks: 5,
  pendingTasks: 5
});
app.setSubjects(largeSubjects);
app.renderProgressAnalytics();

assert(mockElements["analyticsSubjectCountBadge"].textContent === "6 Enrolled Courses", `Adding subject updates subject badge to 6 Enrolled Courses (got ${mockElements["analyticsSubjectCountBadge"].textContent})`);
assert(mockElements["analyticsSubjectProgressList"].innerHTML.includes("CS 380"), "New subject CS 380 is rendered in Subject Progress list");

console.log(`\n========================================`);
console.log(`Test Results: ${passed} passed, ${failed} failed`);
console.log(`========================================`);

if (failed > 0) {
  process.exit(1);
}
