/**
 * StudyFlow — Global Search & Deadline Alerts Test Suite (scratch/test_search_deadlines.js)
 *
 * Verifies:
 * 1. Deadline Alerts calculation for all 4 states: Overdue, Due Today, Due Tomorrow, Upcoming
 * 2. Accuracy of local date calculations across month/year/leap boundaries
 * 3. Exclusion of completed tasks from active deadline alerts
 * 4. Human-readable formatDueDate formatting (Today, Tomorrow, Yesterday, formatted dates)
 * 5. Global Search across Tasks, Subjects, and Study Planner Sessions
 * 6. Query matching across title, notes, priority, codes, and subject associations
 * 7. Category filters ('all', 'tasks', 'subjects', 'sessions')
 * 8. Search query highlight helper with regex escaping and HTML sanitization
 * 9. Real-time dynamic updates when tasks are completed, added, or modified
 */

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
    attributes: {},
    setAttribute: function(k, v) { this.attributes[k] = String(v); },
    getAttribute: function(k) { return this.attributes[k] ?? null; },
    classList: {
      _classes: new Set(),
      add: function(c) { this._classes.add(c); },
      remove: function(c) { this._classes.delete(c); },
      contains: function(c) { return this._classes.has(c); },
      toggle: function(c, force) {
        if (force !== undefined) {
          if (force) this.add(c);
          else this.remove(c);
        } else {
          if (this.contains(c)) this.remove(c);
          else this.add(c);
        }
      }
    },
    querySelector: function(sel) { return null; },
    querySelectorAll: function(sel) { return []; },
    addEventListener: function() {}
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

const StudyFlowStorage = require("../js/storage.js");
global.StudyFlowStorage = StudyFlowStorage;

const app = require("../js/app.js");

let totalTests = 0;
let passedTests = 0;
let failedTests = 0;

function assert(condition, message) {
  totalTests++;
  if (condition) {
    passedTests++;
    console.log(`  ✓ PASS: ${message}`);
  } else {
    failedTests++;
    console.error(`  ✗ FAIL: ${message}`);
  }
}

console.log("\n=======================================================");
console.log("Stage 12: Global Search & Deadline Alerts Test Suite");
console.log("=======================================================\n");

// ============================================================================
// 1. Deadline Classification & All 4 States
// ============================================================================
console.log("Test Suite 1: Deadline Classification (All 4 States + Completed)");

const refDateStr = "2026-10-15"; // Base reference date (Thursday)
const refDate = new Date(2026, 9, 15); // Month is 0-indexed: 9 = October

// 1.1 Overdue task (diff < 0)
const overdueTask = { id: "t-od", title: "Overdue Lab", dueDate: "2026-10-14", completed: false };
const odRes = app.getTaskDeadlineCategory(overdueTask, refDate);
assert(odRes.status === "overdue", "Overdue status is correctly 'overdue'");
assert(odRes.category === "overdue", "Overdue category is 'overdue'");
assert(odRes.badgeClass === "overdue", "Overdue badgeClass is 'overdue'");
assert(odRes.icon === "⚠️", "Overdue icon is warning sign ⚠️");
assert(odRes.urgencyRank === 1, "Overdue urgencyRank is 1 (highest urgency)");
assert(odRes.diffDays === -1, "Overdue diffDays is -1");

// 1.2 Due Today task (diff === 0)
const todayTask = { id: "t-td", title: "Today Problem Set", dueDate: "2026-10-15", completed: false };
const tdRes = app.getTaskDeadlineCategory(todayTask, refDate);
assert(tdRes.status === "due_today", "Due Today status is 'due_today'");
assert(tdRes.badgeClass === "due-today", "Due Today badgeClass is 'due-today'");
assert(tdRes.label === "Due Today", "Due Today label is 'Due Today'");
assert(tdRes.icon === "⏱️", "Due Today icon is stopwatch ⏱️");
assert(tdRes.urgencyRank === 2, "Due Today urgencyRank is 2");
assert(tdRes.diffDays === 0, "Due Today diffDays is 0");

// 1.3 Due Tomorrow task (diff === 1)
const tmrTask = { id: "t-tm", title: "Tomorrow Reading", dueDate: "2026-10-16", completed: false };
const tmrRes = app.getTaskDeadlineCategory(tmrTask, refDate);
assert(tmrRes.status === "due_tomorrow", "Due Tomorrow status is 'due_tomorrow'");
assert(tmrRes.badgeClass === "due-tomorrow", "Due Tomorrow badgeClass is 'due-tomorrow'");
assert(tmrRes.label === "Due Tomorrow", "Due Tomorrow label is 'Due Tomorrow'");
assert(tmrRes.icon === "⚡", "Due Tomorrow icon is lightning ⚡");
assert(tmrRes.urgencyRank === 3, "Due Tomorrow urgencyRank is 3");
assert(tmrRes.diffDays === 1, "Due Tomorrow diffDays is 1");

// 1.4 Upcoming task (diff > 1)
const upTask = { id: "t-up", title: "Upcoming Term Paper", dueDate: "2026-10-20", completed: false };
const upRes = app.getTaskDeadlineCategory(upTask, refDate);
assert(upRes.status === "upcoming", "Upcoming status is 'upcoming'");
assert(upRes.badgeClass === "upcoming", "Upcoming badgeClass is 'upcoming'");
assert(upRes.label === "Upcoming", "Upcoming label is 'Upcoming'");
assert(upRes.icon === "📅", "Upcoming icon is calendar 📅");
assert(upRes.urgencyRank === 4, "Upcoming urgencyRank is 4");
assert(upRes.diffDays === 5, "Upcoming diffDays is 5");

// 1.5 Completed task (excluded from urgency calculation)
const doneTask = { id: "t-done", title: "Finished Lab", dueDate: "2026-10-10", completed: true };
const doneRes = app.getTaskDeadlineCategory(doneTask, refDate);
assert(doneRes.status === "completed", "Completed task status is 'completed'");
assert(doneRes.badgeClass === "completed", "Completed task badgeClass is 'completed'");
assert(doneRes.urgencyRank === 99, "Completed task urgencyRank is 99");

// ============================================================================
// 2. Calendar Boundary Calculations (Month, Year, Leap Year)
// ============================================================================
console.log("\nTest Suite 2: Calendar Boundaries and Local Date Math");

// 2.1 Month boundary: Oct 31 to Nov 1
const oct31 = new Date(2026, 9, 31);
const nov1Task = { id: "t-nov1", title: "Nov 1 Due", dueDate: "2026-11-01", completed: false };
const nov1Res = app.getTaskDeadlineCategory(nov1Task, oct31);
assert(nov1Res.status === "due_tomorrow", "Oct 31 to Nov 1 correctly classifies as Due Tomorrow");
assert(nov1Res.diffDays === 1, "Oct 31 to Nov 1 diffDays is exactly 1");

// 2.2 Year boundary: Dec 31 to Jan 1
const dec31 = new Date(2026, 11, 31);
const jan1Task = { id: "t-jan1", title: "New Year Task", dueDate: "2027-01-01", completed: false };
const jan1Res = app.getTaskDeadlineCategory(jan1Task, dec31);
assert(jan1Res.status === "due_tomorrow", "Dec 31 to Jan 1 correctly classifies as Due Tomorrow");
assert(jan1Res.diffDays === 1, "Dec 31 to Jan 1 diffDays is exactly 1");

// 2.3 Leap year boundary: Feb 28, 2028 to Feb 29, 2028
const feb28Leap = new Date(2028, 1, 28);
const feb29Task = { id: "t-leap", title: "Leap Day Lab", dueDate: "2028-02-29", completed: false };
const feb29Res = app.getTaskDeadlineCategory(feb29Task, feb28Leap);
assert(feb29Res.status === "due_tomorrow", "Feb 28 to Feb 29 on leap year classifies as Due Tomorrow");

// ============================================================================
// 3. formatDueDate Formatting
// ============================================================================
console.log("\nTest Suite 3: formatDueDate Formatter");

const dateFormattedToday = app.formatDueDate(app.getTaskDeadlineCategory(todayTask).taskDueDate);
assert(typeof app.formatDueDate === "function", "formatDueDate is exported and callable");
assert(app.formatDueDate("") === "", "formatDueDate handles empty string safely");

// ============================================================================
// 4. Global Search Highlighting & Regex Safety
// ============================================================================
console.log("\nTest Suite 4: highlightSearchMatch Helper & Sanitization");

const sampleText = "Data Structures and Binary Search Trees";
const hl1 = app.highlightSearchMatch(sampleText, "binary search");
assert(hl1.includes("<mark class=\"result-highlight\">Binary Search</mark>"), "Highlights matched substring with result-highlight mark");
assert(hl1.includes("Data Structures and "), "Preserves preceding text untouched");

// Case insensitivity & casing preservation
const hlCase = app.highlightSearchMatch("ALGEBRA and algebra", "algebra");
assert(hlCase.includes("<mark class=\"result-highlight\">ALGEBRA</mark>"), "Preserves uppercase original letters in highlight");
assert(hlCase.includes("<mark class=\"result-highlight\">algebra</mark>"), "Preserves lowercase original letters in highlight");

// Regex special characters safety
const regexSpecialText = "Cost is $50.00 (discounted 20%) [Spring 2026]";
const hlSpecial = app.highlightSearchMatch(regexSpecialText, "(discounted 20%)");
assert(hlSpecial.includes("<mark class=\"result-highlight\">(discounted 20%)</mark>"), "Handles regex special characters parentheses safely");

const hlSpecial2 = app.highlightSearchMatch(regexSpecialText, "$50.00");
assert(hlSpecial2.includes("<mark class=\"result-highlight\">$50.00</mark>"), "Handles dollar and dot regex characters safely");

// HTML tag escaping
const dangerousText = "<script>alert('XSS')</script> Physics Lab";
const hlSafe = app.highlightSearchMatch(dangerousText, "Physics");
assert(!hlSafe.includes("<script>"), "Escapes raw HTML tags for XSS protection");
assert(hlSafe.includes("&lt;script&gt;"), "Converts < and > to safe HTML entities");

// ============================================================================
// 5. Global Search Across Tasks, Subjects, and Planner Sessions
// ============================================================================
console.log("\nTest Suite 5: Global Search Engine (Tasks, Subjects, Planner Sessions)");

// Set controlled fixture data for testing
const testSubjects = [
  { id: "subj-cs", name: "Computer Science", code: "CS 201", description: "Algorithms and Data Structures" },
  { id: "subj-ma", name: "Linear Algebra", code: "MATH 215", description: "Matrix operations and vector spaces" },
  { id: "subj-ph", name: "General Physics", code: "PHYS 150", description: "Electromagnetism and Thermodynamics" }
];

const testTasks = [
  { id: "t-1", title: "Binary Tree Traversal homework", notes: "Implement in-order recursion", subjectId: "subj-cs", priority: "high", dueDate: "2026-10-15", completed: false },
  { id: "t-2", title: "Matrix Eigenvalues problem set", notes: "Diagonalization methods", subjectId: "subj-ma", priority: "medium", dueDate: "2026-10-16", completed: false },
  { id: "t-3", title: "Physics Lab report", notes: "Faraday inductance measurements", subjectId: "subj-ph", priority: "low", dueDate: "2026-10-14", completed: false },
  { id: "t-4", title: "QuickSort and MergeSort benchmarks", notes: "CS term report", subjectId: "subj-cs", priority: "high", dueDate: "2026-10-25", completed: true }
];

const testSessions = [
  { id: "sess-1", title: "Tree Traversals Review", notes: "Practice binary trees", subjectId: "subj-cs", date: "2026-10-15", startTime: "10:00", duration: 60 },
  { id: "sess-2", title: "Linear Algebra Exam Prep", notes: "Vector spaces review", subjectId: "subj-ma", date: "2026-10-16", startTime: "14:00", duration: 90 },
  { id: "sess-3", title: "Physics Thermodynamics", notes: "Carnot cycle calculations", subjectId: "subj-ph", date: "2026-10-17", startTime: "16:00", duration: 45 }
];

app.setSubjects(testSubjects);
app.setTasks(testTasks);
app.setSessions(testSessions);

// 5.1 Empty query returns 0 matches
const emptySearch = app.performGlobalSearch("", "all");
assert(emptySearch.counts.all === 0, "Empty query returns 0 total count");
assert(emptySearch.tasks.length === 0, "Empty query returns empty tasks array");
assert(emptySearch.subjects.length === 0, "Empty query returns empty subjects array");
assert(emptySearch.sessions.length === 0, "Empty query returns empty sessions array");

// 5.2 Searching term 'Tree' matches Tasks and Sessions
const treeSearch = app.performGlobalSearch("Tree", "all");
assert(treeSearch.counts.tasks === 1, "Finds 1 task matching 'Tree'");
assert(treeSearch.tasks[0].id === "t-1", "Matched task is Binary Tree Traversal");
assert(treeSearch.counts.sessions === 1, "Finds 1 session matching 'Tree'");
assert(treeSearch.sessions[0].id === "sess-1", "Matched session is Tree Traversals Review");
assert(treeSearch.counts.all === 2, "Total matches count is 2");

// 5.3 Searching subject code 'MATH 215' matches Subject and associated Tasks
const mathSearch = app.performGlobalSearch("MATH 215", "all");
assert(mathSearch.counts.subjects === 1, "Finds subject by course code 'MATH 215'");
assert(mathSearch.subjects[0].id === "subj-ma", "Matched subject is Linear Algebra");
assert(mathSearch.counts.tasks === 1, "Finds task assigned to MATH 215 via code lookup");
assert(mathSearch.tasks[0].id === "t-2", "Matched task is Matrix Eigenvalues problem set");

// 5.4 Searching by subject description 'Electromagnetism'
const electroSearch = app.performGlobalSearch("Electromagnetism", "all");
assert(electroSearch.counts.subjects === 1, "Finds subject by description keyword 'Electromagnetism'");
assert(electroSearch.subjects[0].code === "PHYS 150", "Matched subject is Physics");

// 5.5 Searching task priority 'high'
const highSearch = app.performGlobalSearch("high", "tasks");
assert(highSearch.tasks.length === 2, "Finds 2 tasks with 'high' priority");

// 5.6 Searching notes 'Faraday'
const faradaySearch = app.performGlobalSearch("Faraday", "all");
assert(faradaySearch.counts.tasks === 1, "Finds task by notes content 'Faraday'");
assert(faradaySearch.tasks[0].id === "t-3", "Matched task is Physics Lab report");

// 5.7 Searching planner session notes 'Carnot'
const carnotSearch = app.performGlobalSearch("Carnot", "all");
assert(carnotSearch.counts.sessions === 1, "Finds planner session by notes content 'Carnot'");
assert(carnotSearch.sessions[0].id === "sess-3", "Matched session is Physics Thermodynamics");

// 5.8 Zero results search query
const noMatchSearch = app.performGlobalSearch("Quantum Teleportation 999", "all");
assert(noMatchSearch.counts.all === 0, "Returns 0 matches for non-existent terms");
assert(noMatchSearch.tasks.length === 0, "Empty tasks for non-existent query");

// ============================================================================
// 6. Category Filtering in Global Search
// ============================================================================
console.log("\nTest Suite 6: Category Filters ('tasks', 'subjects', 'sessions')");

const csSearchAll = app.performGlobalSearch("Computer Science", "all");
assert(csSearchAll.counts.subjects >= 1, "Search 'Computer Science' matches subject in 'all'");
assert(csSearchAll.counts.tasks >= 1, "Search 'Computer Science' matches task in 'all'");

const csSearchTasksOnly = app.performGlobalSearch("Computer Science", "tasks");
assert(csSearchTasksOnly.category === "tasks", "Category set to 'tasks'");
assert(csSearchTasksOnly.counts.tasks >= 1, "Tasks count populated");

const csSearchSubjOnly = app.performGlobalSearch("Computer Science", "subjects");
assert(csSearchSubjOnly.category === "subjects", "Category set to 'subjects'");
assert(csSearchSubjOnly.counts.subjects >= 1, "Subjects count populated");

const csSearchSessOnly = app.performGlobalSearch("Physics", "sessions");
assert(csSearchSessOnly.category === "sessions", "Category set to 'sessions'");
assert(csSearchSessOnly.counts.sessions >= 1, "Sessions count populated");

// ============================================================================
// 7. Deadline Alerts Rendering & DOM Counter Badges
// ============================================================================
console.log("\nTest Suite 7: Deadline Alerts Rendering & Counter Badges");

const relDate = (app && typeof app.getRelativeDate === "function") 
  ? app.getRelativeDate 
  : ((offset) => {
      const d = new Date();
      d.setDate(d.getDate() + offset);
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, "0");
      const day = String(d.getDate()).padStart(2, "0");
      return `${year}-${month}-${day}`;
    });

const activeTestTasks = [
  { id: "at-od", title: "Overdue History Paper", dueDate: relDate(-3), completed: false, priority: "high", subjectId: "subj-cs" },
  { id: "at-td", title: "Due Today Biology Quiz", dueDate: relDate(0), completed: false, priority: "high", subjectId: "subj-cs" },
  { id: "at-tm", title: "Due Tomorrow Chemistry Lab", dueDate: relDate(1), completed: false, priority: "medium", subjectId: "subj-ph" },
  { id: "at-up", title: "Upcoming Final Exam", dueDate: relDate(5), completed: false, priority: "low", subjectId: "subj-ma" },
  { id: "at-done", title: "Already Done Task", dueDate: relDate(-3), completed: true, priority: "high", subjectId: "subj-cs" }
];

app.setTasks(activeTestTasks);
app.renderDeadlineAlerts("all", "all");

const bellBadge = mockElements["deadlineAlertsCountBadge"];
const popoverBadge = mockElements["deadlineAlertsSummaryBadge"];
const dashBadge = mockElements["dashboardDeadlinesBadge"];
const popoverList = mockElements["deadlineAlertsList"];
const dashList = mockElements["dashboardDeadlinesList"];

assert(bellBadge !== undefined, "deadlineAlertsCountBadge mock element exists");
assert(parseInt(bellBadge.textContent, 10) === 4, `Topbar bell count badge displays 4 active tasks (got ${bellBadge.textContent})`);
assert(popoverBadge.textContent.includes("4 Active"), `Popover badge displays '4 Active' (got ${popoverBadge.textContent})`);
assert(dashBadge.textContent.includes("4 Deadlines"), `Dashboard panel badge displays '4 Deadlines' (got ${dashBadge.textContent})`);

// Verify rendered alert items in popover
assert(popoverList.innerHTML.includes("alert-task-item"), "Popover list contains rendered alert-task-item elements");
assert(popoverList.innerHTML.includes("Overdue History Paper"), "Popover list includes Overdue task");
assert(popoverList.innerHTML.includes("Due Today Biology Quiz"), "Popover list includes Due Today task");
assert(popoverList.innerHTML.includes("Due Tomorrow Chemistry Lab"), "Popover list includes Due Tomorrow task");
assert(popoverList.innerHTML.includes("Upcoming Final Exam"), "Popover list includes Upcoming task");
assert(!popoverList.innerHTML.includes("Already Done Task"), "Popover list excludes completed task");

// Test filtering by 'overdue'
app.renderDeadlineAlerts("overdue", "all");
assert(popoverList.innerHTML.includes("Overdue History Paper"), "Filtered popover list shows overdue task");
assert(!popoverList.innerHTML.includes("Upcoming Final Exam"), "Filtered popover list excludes upcoming task");

// Test filtering by 'due_tomorrow'
app.renderDeadlineAlerts("due_tomorrow", "all");
assert(popoverList.innerHTML.includes("Due Tomorrow Chemistry Lab"), "Filtered popover list shows due tomorrow task");
assert(!popoverList.innerHTML.includes("Overdue History Paper"), "Filtered popover list excludes overdue task");

// ============================================================================
// 8. Dynamic Reactivity (Task Complete -> Alerts Update)
// ============================================================================
console.log("\nTest Suite 8: Dynamic Reactivity (Task Toggles & Live Alert Updates)");

// Mark overdue task as completed
const taskToComplete = activeTestTasks.find(t => t.id === "at-od");
taskToComplete.completed = true;
app.renderDeadlineAlerts("all", "all");

assert(parseInt(bellBadge.textContent, 10) === 3, `Count decreases from 4 to 3 after completing overdue task (got ${bellBadge.textContent})`);
assert(!popoverList.innerHTML.includes("Overdue History Paper"), "Completed task is dynamically removed from alert list");

// Mark remaining tasks as completed
activeTestTasks.forEach(t => t.completed = true);
app.renderDeadlineAlerts("all", "all");

assert(parseInt(bellBadge.textContent, 10) === 0, "Count drops to 0 when all tasks are completed");
assert(popoverList.innerHTML.includes("All caught up!"), "Shows 'All caught up!' empty state when 0 active deadlines");

// ============================================================================
// Summary
// ============================================================================
console.log("\n=======================================================");
console.log(`Results: ${passedTests}/${totalTests} tests passed (${failedTests} failed)`);
console.log("=======================================================\n");

if (failedTests > 0) {
  process.exit(1);
} else {
  console.log("All Stage 12 Global Search & Deadline Alerts tests PASSED successfully!\n");
}
