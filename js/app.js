/**
 * StudyFlow — Smart Student Dashboard
 * Application Architecture & UI Controller (js/app.js)
 *
 * Core Modules & Systems:
 * 1.  View Routing & Navigation (Dashboard, Subjects, Tasks, Planner, Timer, Progress, Settings)
 * 2.  Task Manager (CRUD, Urgency Classification, Dynamic Multi-Filter, Instant Toggles)
 * 3.  Subjects Management (CRUD, Hours Tracking, Progress Math, Linked Tasks)
 * 4.  Weekly Study Planner (Monday–Sunday Timetable, Week Navigation, Session Scheduling)
 * 5.  Focus Timer (Pomodoro Engine, Audio Synthesis, Course Linking, State Recovery)
 * 6.  Gamification & XP Engine (Levels, XP Progression, Duplicate Protection, Audio/Toasts)
 * 7.  Study Streak System (Daily Study Activity Deduplication, Longest Streak Tracking)
 * 8.  Today's Mission & Daily Quests (Rotating Objectives, Midnight Rollover, XP Bonuses)
 * 9.  Progress & Analytics Engine (Scalable SVG Bar Chart, Consistency Strip, Mastery Breakdowns)
 * 10. Global Search Command Palette (Ctrl+K, Omni-Search Across Tasks/Subjects/Sessions)
 * 11. Smart Deadline Alerts Hub (Popover & Panel, Urgency Tiers, Instant Completion)
 * 12. Settings & Preferences (Student Profile, Dark/Light Themes, Accent Palettes, Data Reset)
 * 13. Persistent Storage Sync (Bi-directional Synchronization with StudyFlowStorage)
 */

// ============================================================================
// Helper: Relative Date & Time Utilities
// ============================================================================
function getRelativeDate(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Returns a 'YYYY-MM-DD' formatted string from a Date object
 */
function formatISODate(d) {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Checks if two Date objects correspond to the same calendar date
 */
function isSameDate(d1, d2) {
  return (
    d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate()
  );
}

/**
 * Calculates the Monday Date of a given week based on offset from current date
 */
function getMondayOfWeek(baseDate = new Date(), weekOffset = 0) {
  const d = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate());
  const day = d.getDay(); // 0 is Sunday, 1 is Monday, ..., 6 is Saturday
  // Distance to Monday: Sunday (0) was 6 days ago (-6), otherwise (1 - day)
  const diff = (day === 0 ? -6 : 1 - day) + (weekOffset * 7);
  d.setDate(d.getDate() + diff);
  return d;
}

/**
 * Returns an array of 7 day descriptors (Monday through Sunday) for the given week offset
 */
function getWeekDates(weekOffset = 0) {
  const monday = getMondayOfWeek(new Date(), weekOffset);
  const daysShort = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const daysFull = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  const today = new Date();

  const week = [];
  for (let i = 0; i < 7; i++) {
    const dayDate = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
    week.push({
      index: i,
      dateObj: dayDate,
      dateStr: formatISODate(dayDate),
      dayShort: daysShort[i],
      dayFull: daysFull[i],
      dayNum: dayDate.getDate(),
      monthShort: dayDate.toLocaleDateString("en-US", { month: "short" }),
      isToday: isSameDate(dayDate, today)
    });
  }
  return week;
}

/**
 * Formats "HH:MM" 24-hour time to "hh:mm AM/PM"
 */
function formatTime12Hour(timeStr) {
  if (!timeStr || typeof timeStr !== "string") return "";
  const parts = timeStr.split(":");
  if (parts.length < 2) return timeStr;
  let hours = parseInt(parts[0], 10);
  const minutes = String(parts[1]).padStart(2, "0");
  if (isNaN(hours)) return timeStr;
  const ampm = hours >= 12 ? "PM" : "AM";
  hours = hours % 12;
  hours = hours ? hours : 12; // 0 becomes 12
  const formattedHours = String(hours).padStart(2, "0");
  return `${formattedHours}:${minutes} ${ampm}`;
}

/**
 * Computes end time formatted string based on start "HH:MM" and duration in minutes
 */
function calculateEndTime(startTimeStr, durationMinutes) {
  if (!startTimeStr || typeof startTimeStr !== "string") return "";
  const parts = startTimeStr.split(":");
  if (parts.length < 2) return "";
  let hours = parseInt(parts[0], 10);
  let minutes = parseInt(parts[1], 10);
  if (isNaN(hours) || isNaN(minutes)) return "";

  const dur = parseInt(durationMinutes, 10) || 0;
  const totalMinutes = hours * 60 + minutes + dur;
  const endHours = Math.floor(totalMinutes / 60) % 24;
  const endMinutes = totalMinutes % 60;

  const endStr = `${String(endHours).padStart(2, "0")}:${String(endMinutes).padStart(2, "0")}`;
  return formatTime12Hour(endStr);
}

/**
 * Generates default study sessions for the current Monday-Sunday calendar week
 */
function getDefaultSessions() {
  const monday = getMondayOfWeek(new Date(), 0);
  const getDateStr = (dayOffset) => {
    const d = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + dayOffset);
    return formatISODate(d);
  };

  return [
    {
      id: "sess-1",
      title: "Tree Traversals & Binary Search Trees",
      subjectId: "subj-1",
      date: getDateStr(0), // Monday
      startTime: "10:00",
      duration: 60,
      notes: "Implement tree height calculations and solve practice BST problems."
    },
    {
      id: "sess-2",
      title: "Eigenvalues & Diagonalization Practice",
      subjectId: "subj-2",
      date: getDateStr(1), // Tuesday
      startTime: "14:00",
      duration: 90,
      notes: "Review characteristic equations and compute eigenvalues for 3x3 matrices."
    },
    {
      id: "sess-3",
      title: "Memory Encoding & Neural Networks",
      subjectId: "subj-3",
      date: getDateStr(2), // Wednesday
      startTime: "11:30",
      duration: 45,
      notes: "Create flashcard summaries for episodic vs semantic memory pathways."
    },
    {
      id: "sess-4",
      title: "Faraday's Law & Magnetic Induction",
      subjectId: "subj-4",
      date: getDateStr(3), // Thursday
      startTime: "16:00",
      duration: 60,
      notes: "Work through textbook sample problems 8.1 to 8.7."
    },
    {
      id: "sess-5",
      title: "Time Complexity & Sorting Benchmarks",
      subjectId: "subj-1",
      date: getDateStr(4), // Friday
      startTime: "09:30",
      duration: 90,
      notes: "Analyze recurrence relations for MergeSort and QuickSort edge cases."
    },
    {
      id: "sess-6",
      title: "Gram-Schmidt Orthogonalization",
      subjectId: "subj-2",
      date: getDateStr(5), // Saturday
      startTime: "11:00",
      duration: 60,
      notes: "Complete practice problem set 4.3 with step-by-step projection vectors."
    },
    {
      id: "sess-7",
      title: "Thermodynamics & Carnot Cycle Efficiency",
      subjectId: "subj-4",
      date: getDateStr(6), // Sunday
      startTime: "15:00",
      duration: 60,
      notes: "Prepare summary formula sheet for upcoming midterm review."
    }
  ];
}

// ============================================================================
// Default Baseline Datasets (Used when LocalStorage is empty or unavailable)
// ============================================================================
const DEFAULT_SUBJECTS = [
  {
    id: "subj-1",
    name: "Computer Science",
    code: "CS 201",
    color: "cs",
    description: "Data Structures, Algorithms, and Core System Architecture",
    progress: 82,
    studyHours: 34.5,
    completedTasks: 8,
    pendingTasks: 2
  },
  {
    id: "subj-2",
    name: "Linear Algebra",
    code: "MATH 215",
    color: "math",
    description: "Vector Spaces, Eigenvalues, and Matrix Factorizations",
    progress: 70,
    studyHours: 26.0,
    completedTasks: 6,
    pendingTasks: 3
  },
  {
    id: "subj-3",
    name: "Cognitive Psychology",
    code: "PSYC 101",
    color: "psych",
    description: "Human Memory Encoding, Perception, and Neural Networks",
    progress: 75,
    studyHours: 19.5,
    completedTasks: 5,
    pendingTasks: 2
  },
  {
    id: "subj-4",
    name: "General Physics",
    code: "PHYS 150",
    color: "physics",
    description: "Electromagnetic Induction, Wave Mechanics, and Thermodynamics",
    progress: 68,
    studyHours: 18.5,
    completedTasks: 4,
    pendingTasks: 2
  }
];

const DEFAULT_TASKS = [
  {
    id: "task-1",
    title: "Review Linear Algebra eigenvalues & eigenvectors notes",
    notes: "Focus on section 4.3 matrix diagonalizations and practice problems 1-8.",
    subjectId: "subj-2",
    priority: "high",
    dueDate: getRelativeDate(0), // Today
    completed: true,
    xpAwarded: true,
    createdAt: new Date().toISOString()
  },
  {
    id: "task-2",
    title: "Submit Data Structures Lab 4 binary search tree solution",
    notes: "Implement node deletion, in-order traversal, and submit to portal before 11:59 PM.",
    subjectId: "subj-1",
    priority: "high",
    dueDate: getRelativeDate(0), // Today
    completed: true,
    xpAwarded: true,
    createdAt: new Date().toISOString()
  },
  {
    id: "task-3",
    title: "Read Cognitive Psychology chapter 5 on memory encoding",
    notes: "Prepare summary notes on sensory vs working memory models.",
    subjectId: "subj-3",
    priority: "medium",
    dueDate: getRelativeDate(0), // Today
    completed: true,
    xpAwarded: true,
    createdAt: new Date().toISOString()
  },
  {
    id: "task-4",
    title: "Complete Physics weekly quiz on electromagnetic induction",
    notes: "Faraday's Law, Lenz's Law, and mutual inductance questions.",
    subjectId: "subj-4",
    priority: "high",
    dueDate: getRelativeDate(0), // Today
    completed: false,
    createdAt: new Date().toISOString()
  },
  {
    id: "task-5",
    title: "Draft outline for CS team term project proposal",
    notes: "Coordinate with team on API contracts and database schema design.",
    subjectId: "subj-1",
    priority: "medium",
    dueDate: getRelativeDate(2), // In 2 days (Upcoming)
    completed: false,
    createdAt: new Date().toISOString()
  },
  {
    id: "task-6",
    title: "Calculus problem set 5 proof revisions",
    notes: "Re-verify epsilon-delta convergence proofs for section 2.4.",
    subjectId: "subj-2",
    priority: "low",
    dueDate: getRelativeDate(-2), // 2 days ago (Overdue)
    completed: false,
    createdAt: new Date().toISOString()
  },
  {
    id: "task-7",
    title: "Psychology research essay preliminary citations",
    notes: "Find 5 peer-reviewed journal articles on selective auditory attention.",
    subjectId: "subj-3",
    priority: "low",
    dueDate: getRelativeDate(5), // In 5 days (Upcoming)
    completed: false,
    createdAt: new Date().toISOString()
  },
  {
    id: "task-8",
    title: "Prepare Physics Lab 3 apparatus & pre-lab questions",
    notes: "Review safety guidelines and calculate predicted oscillation frequencies.",
    subjectId: "subj-4",
    priority: "medium",
    dueDate: getRelativeDate(1), // Tomorrow (Due Tomorrow)
    completed: false,
    createdAt: new Date().toISOString()
  }
];

// ============================================================================
// State: Load from LocalStorage with fallback to Defaults
// ============================================================================
let subjects = (typeof StudyFlowStorage !== "undefined")
  ? StudyFlowStorage.loadSubjects(DEFAULT_SUBJECTS)
  : JSON.parse(JSON.stringify(DEFAULT_SUBJECTS));

let tasks = (typeof StudyFlowStorage !== "undefined")
  ? StudyFlowStorage.loadTasks(DEFAULT_TASKS)
  : JSON.parse(JSON.stringify(DEFAULT_TASKS));

// Active tracking for deletions
let subjectIdToDelete = null;
let taskIdToDelete = null;
let sessionIdToDelete = null;

// Active tracking for Weekly Planner
let currentWeekOffset = 0;
let activeMobileDayIndex = 0;

let sessions = (typeof StudyFlowStorage !== "undefined")
  ? StudyFlowStorage.loadSessions(getDefaultSessions())
  : getDefaultSessions();

// Active tracking for Focus Timer
const TIMER_DURATIONS = {
  focus: 25 * 60,
  break: 5 * 60,
  "long-break": 15 * 60
};

let timerMode = "focus";
let timerDuration = TIMER_DURATIONS.focus;
let timerRemaining = TIMER_DURATIONS.focus;
let timerIsRunning = false;
let timerInterval = null;
let timerSessionCount = 0;
let timerCycleStep = 1;
let timerSelectedSubjectId = "";

let totalStudyHours = (typeof StudyFlowStorage !== "undefined")
  ? StudyFlowStorage.loadTotalStudyHours(18.5)
  : 18.5;

let timerLogs = (typeof StudyFlowStorage !== "undefined")
  ? StudyFlowStorage.loadTimerLogs([])
  : [];

// Active filters for Task Manager
let taskFilters = {
  search: "",
  subject: "all",
  priority: "all",
  status: "all"
};

// Active tracking for Gamification & XP System
const XP_PER_LEVEL = 1000;
let userLevel = 3;
let currentXp = 820;
let totalXp = 2820;
let awardedTaskIds = ["task1", "task2", "task3"];

// Active tracking for Study Streak System
let streakData = {
  currentStreak: 0,
  longestStreak: 0,
  totalStudyDays: 0,
  lastStudyDate: null,
  studyDays: [],
  history: []
};

// Active tracking for Today's Mission System
let dailyMission = null;

// Active tracking for Settings & Preferences
let currentUserName = (typeof StudyFlowStorage !== "undefined")
  ? StudyFlowStorage.loadUserName("Alex Morgan")
  : "Alex Morgan";

let currentUserRole = (typeof StudyFlowStorage !== "undefined")
  ? StudyFlowStorage.loadUserRole("Computer Science • Year 2")
  : "Computer Science • Year 2";

let currentTheme = (typeof StudyFlowStorage !== "undefined")
  ? StudyFlowStorage.loadTheme("light")
  : "light";

let currentThemeAccent = (typeof StudyFlowStorage !== "undefined")
  ? StudyFlowStorage.loadThemeAccent("cs")
  : "cs";

// Active tracking for Deadline Alerts & Global Search
let currentDeadlinePopoverFilter = "all";
let currentDashboardDeadlinesFilter = "all";
let currentGlobalSearchCategory = "all";
let currentSelectedSearchResultIndex = -1;

// Early theme application to prevent flash of unstyled theme
(function applyEarlyTheme() {
  try {
    if (typeof document === "undefined") return;
    const storedTheme = (typeof StudyFlowStorage !== "undefined")
      ? StudyFlowStorage.loadTheme("light")
      : (localStorage.getItem("studyflow_theme") || "light");
    let effective = storedTheme;
    if (storedTheme === "system") {
      const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
      effective = prefersDark ? "dark" : "light";
    }
    document.documentElement.setAttribute("data-theme", effective);
    document.documentElement.setAttribute("data-theme-setting", storedTheme);

    const storedAccent = (typeof StudyFlowStorage !== "undefined")
      ? StudyFlowStorage.loadThemeAccent("cs")
      : (localStorage.getItem("studyflow_theme_accent") || "cs");
    document.documentElement.setAttribute("data-accent", storedAccent);
  } catch (e) {}
})();

// ============================================================================
// Initialization on DOM Load
// ============================================================================
function initApp() {
  console.log("StudyFlow initialized with persistent LocalStorage support.");

  initCurrentDate();
  initTimeGreeting();
  initMobileSidebar();
  initNavigationSwitcher();
  initTaskCheckboxes();
  initSubjectsFeature();
  initTasksFeature();
  initWeeklyPlannerFeature();
  initTimerFeature();
  initGamificationFeature();
  initStreakFeature();
  initDailyMissionFeature();
  initProgressAnalyticsFeature();
  initDeadlineAlertsFeature();
  initGlobalSearchFeature();
  initSettingsFeature();
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initApp);
  } else if (document.readyState === "interactive" || document.readyState === "complete") {
    initApp();
  }
}

// ============================================================================
// 1. View Routing & Navigation Switcher
// ============================================================================
function switchView(viewName) {
  const dashboardView = document.getElementById("dashboardView");
  const subjectsView = document.getElementById("subjectsView");
  const tasksView = document.getElementById("tasksView");
  const plannerView = document.getElementById("plannerView");
  const timerView = document.getElementById("timerView");
  const progressView = document.getElementById("progressView");
  const settingsView = document.getElementById("settingsView");

  const navDashboard = document.getElementById("navDashboard");
  const navSubjects = document.getElementById("navSubjects");
  const navTasks = document.getElementById("navTasks");
  const navPlanner = document.getElementById("navPlanner");
  const navTimer = document.getElementById("navTimer");
  const navProgress = document.getElementById("navProgress");
  const navSettings = document.getElementById("navSettings");

  if (!dashboardView || !subjectsView || !tasksView) return;

  // Hide all views first
  dashboardView.hidden = true;
  dashboardView.classList.remove("active");
  subjectsView.hidden = true;
  subjectsView.classList.remove("active");
  tasksView.hidden = true;
  tasksView.classList.remove("active");
  if (plannerView) {
    plannerView.hidden = true;
    plannerView.classList.remove("active");
  }
  if (timerView) {
    timerView.hidden = true;
    timerView.classList.remove("active");
  }
  if (progressView) {
    progressView.hidden = true;
    progressView.classList.remove("active");
  }
  if (settingsView) {
    settingsView.hidden = true;
    settingsView.classList.remove("active");
  }

  // Deactivate all sidebar items
  if (navDashboard) navDashboard.classList.remove("active");
  if (navSubjects) navSubjects.classList.remove("active");
  if (navTasks) navTasks.classList.remove("active");
  if (navPlanner) navPlanner.classList.remove("active");
  if (navTimer) navTimer.classList.remove("active");
  if (navProgress) navProgress.classList.remove("active");
  if (navSettings) navSettings.classList.remove("active");

  if (viewName === "subjects") {
    subjectsView.hidden = false;
    subjectsView.classList.add("active");
    if (navSubjects) navSubjects.classList.add("active");
    renderSubjects();
    window.scrollTo({ top: 0, behavior: "smooth" });
  } else if (viewName === "tasks") {
    tasksView.hidden = false;
    tasksView.classList.add("active");
    if (navTasks) navTasks.classList.add("active");
    populateSubjectFilterOptions();
    renderTasks();
    window.scrollTo({ top: 0, behavior: "smooth" });
  } else if (viewName === "planner") {
    if (plannerView) {
      plannerView.hidden = false;
      plannerView.classList.add("active");
    }
    if (navPlanner) navPlanner.classList.add("active");
    renderWeeklyPlanner();
    window.scrollTo({ top: 0, behavior: "smooth" });
  } else if (viewName === "timer") {
    if (timerView) {
      timerView.hidden = false;
      timerView.classList.add("active");
    }
    if (navTimer) navTimer.classList.add("active");
    populateTimerSubjectSelect();
    renderTimerLogs();
    updateTimerDisplay();
    window.scrollTo({ top: 0, behavior: "smooth" });
  } else if (viewName === "progress") {
    if (progressView) {
      progressView.hidden = false;
      progressView.classList.add("active");
    }
    if (navProgress) navProgress.classList.add("active");
    renderProgressAnalytics();
    window.scrollTo({ top: 0, behavior: "smooth" });
  } else if (viewName === "settings") {
    if (settingsView) {
      settingsView.hidden = false;
      settingsView.classList.add("active");
    }
    if (navSettings) navSettings.classList.add("active");
    renderSettingsPage();
    window.scrollTo({ top: 0, behavior: "smooth" });
  } else {
    // Default to Dashboard
    dashboardView.hidden = false;
    dashboardView.classList.add("active");
    if (navDashboard) navDashboard.classList.add("active");
    updateDashboardGamificationDisplay();
    updateDashboardStreakDisplay();
    renderDailyMissionCard();
    if (typeof renderDeadlineAlerts === "function") {
      renderDeadlineAlerts();
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

function initNavigationSwitcher() {
  const navDashboard = document.getElementById("navDashboard");
  const navSubjects = document.getElementById("navSubjects");
  const navTasks = document.getElementById("navTasks");
  const navPlanner = document.getElementById("navPlanner");
  const navTimer = document.getElementById("navTimer");
  const navProgress = document.getElementById("navProgress");
  const navSettings = document.getElementById("navSettings");

  if (navDashboard) {
    navDashboard.addEventListener("click", (e) => {
      e.preventDefault();
      switchView("dashboard");
      closeMobileSidebar();
    });
  }

  if (navSubjects) {
    navSubjects.addEventListener("click", (e) => {
      e.preventDefault();
      switchView("subjects");
      closeMobileSidebar();
    });
  }

  if (navTasks) {
    navTasks.addEventListener("click", (e) => {
      e.preventDefault();
      switchView("tasks");
      closeMobileSidebar();
    });
  }

  if (navPlanner) {
    navPlanner.addEventListener("click", (e) => {
      e.preventDefault();
      switchView("planner");
      closeMobileSidebar();
    });
  }

  if (navTimer) {
    navTimer.addEventListener("click", (e) => {
      e.preventDefault();
      switchView("timer");
      closeMobileSidebar();
    });
  }

  if (navProgress) {
    navProgress.addEventListener("click", (e) => {
      e.preventDefault();
      switchView("progress");
      closeMobileSidebar();
    });
  }

  if (navSettings) {
    navSettings.addEventListener("click", (e) => {
      e.preventDefault();
      switchView("settings");
      closeMobileSidebar();
    });
  }

  // Other inactive sidebar items
  const otherNavItems = document.querySelectorAll(
    ".sidebar-nav .nav-item:not(#navDashboard):not(#navSubjects):not(#navTasks):not(#navPlanner):not(#navTimer):not(#navProgress):not(#navSettings)"
  );
  otherNavItems.forEach((item) => {
    item.addEventListener("click", (e) => {
      e.preventDefault();
      document.querySelectorAll(".sidebar-nav .nav-item").forEach(n => n.classList.remove("active"));
      item.classList.add("active");
      closeMobileSidebar();
    });
  });

  // Support in-page links
  document.querySelectorAll('a[href="#dashboard"]').forEach(link => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      switchView("dashboard");
      closeMobileSidebar();
    });
  });

  document.querySelectorAll('a[href="#subjects"]').forEach(link => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      switchView("subjects");
      closeMobileSidebar();
    });
  });

  document.querySelectorAll('a[href="#tasks"]').forEach(link => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      switchView("tasks");
      closeMobileSidebar();
    });
  });

  document.querySelectorAll('a[href="#planner"]').forEach(link => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      switchView("planner");
      closeMobileSidebar();
    });
  });

  document.querySelectorAll('a[href="#timer"]').forEach(link => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      switchView("timer");
      closeMobileSidebar();
    });
  });

  document.querySelectorAll('a[href="#progress"]').forEach(link => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      switchView("progress");
      closeMobileSidebar();
    });
  });

  document.querySelectorAll('a[href="#settings"]').forEach(link => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      switchView("settings");
      closeMobileSidebar();
    });
  });
}


function closeMobileSidebar() {
  const sidebar = document.getElementById("appSidebar");
  const backdrop = document.getElementById("sidebarBackdrop");
  if (window.innerWidth <= 992 && sidebar && sidebar.classList.contains("open")) {
    sidebar.classList.remove("open");
    if (backdrop) backdrop.classList.remove("active");
    document.body.style.overflow = "";
  }
}

// ============================================================================
// 2. Task Manager Feature (CRUD, Filters, Classification, Persistence)
// ============================================================================

/**
 * Accurately calculates task deadline urgency and classification relative to local user date:
 * - Overdue: dueDate < today (diff < 0)
 * - Due Today: dueDate === today (diff === 0)
 * - Due Tomorrow: dueDate === tomorrow (diff === 1)
 * - Upcoming: dueDate > tomorrow (diff > 1)
 * - Completed: task.completed === true
 *
 * @param {Object} task - Task object with dueDate and completed properties
 * @param {Date|string} [refDate=new Date()] - Optional reference date for local time calculation
 * @returns {Object} Deadline classification metadata
 */
function getTaskDeadlineCategory(task, refDate = new Date()) {
  if (!task) {
    return {
      status: "unknown",
      category: "unknown",
      label: "Unknown",
      badgeClass: "unknown",
      icon: "❓",
      urgencyRank: 99,
      diffDays: 0
    };
  }

  if (task.completed) {
    return {
      status: "completed",
      category: "completed",
      label: "Completed",
      badgeClass: "completed",
      icon: "✓",
      urgencyRank: 99,
      diffDays: 0
    };
  }

  const todayStr = (refDate instanceof Date) ? formatISODate(refDate) : String(refDate);
  const taskDueDate = task.dueDate || todayStr;

  let diff = 0;
  if (typeof StudyFlowStorage !== "undefined" && typeof StudyFlowStorage.getDaysBetween === "function") {
    diff = StudyFlowStorage.getDaysBetween(todayStr, taskDueDate);
  } else {
    const tParts = todayStr.split("-").map(Number);
    const dParts = taskDueDate.split("-").map(Number);
    const d1 = Date.UTC(tParts[0], tParts[1] - 1, tParts[2]);
    const d2 = Date.UTC(dParts[0], dParts[1] - 1, dParts[2]);
    diff = Math.round((d2 - d1) / (1000 * 60 * 60 * 24));
  }

  if (diff < 0) {
    return {
      status: "overdue",
      category: "overdue",
      label: "Overdue",
      badgeClass: "overdue",
      icon: "⚠️",
      urgencyRank: 1,
      diffDays: diff
    };
  } else if (diff === 0) {
    return {
      status: "due_today",
      category: "due_today",
      label: "Due Today",
      badgeClass: "due-today",
      icon: "⏱️",
      urgencyRank: 2,
      diffDays: diff
    };
  } else if (diff === 1) {
    return {
      status: "due_tomorrow",
      category: "due_tomorrow",
      label: "Due Tomorrow",
      badgeClass: "due-tomorrow",
      icon: "⚡",
      urgencyRank: 3,
      diffDays: diff
    };
  } else {
    return {
      status: "upcoming",
      category: "upcoming",
      label: "Upcoming",
      badgeClass: "upcoming",
      icon: "📅",
      urgencyRank: 4,
      diffDays: diff
    };
  }
}

/**
 * Backward-compatible helper for task classification
 */
function getTaskDateClassification(task) {
  return getTaskDeadlineCategory(task);
}

/**
 * Readable date formatter (e.g. "Today", "Tomorrow", "Yesterday", or "Oct 28, 2024")
 */
function formatDueDate(dueDateStr) {
  if (!dueDateStr) return "";
  const todayStr = getRelativeDate(0);
  const tomorrowStr = getRelativeDate(1);
  const yesterdayStr = getRelativeDate(-1);

  if (dueDateStr === todayStr) return "Today";
  if (dueDateStr === tomorrowStr) return "Tomorrow";
  if (dueDateStr === yesterdayStr) return "Yesterday";

  const parts = dueDateStr.split("-");
  if (parts.length === 3) {
    const year = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10) - 1;
    const day = parseInt(parts[2], 10);
    const dateObj = new Date(year, month, day);
    return dateObj.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  }

  return dueDateStr;
}

function initTasksFeature() {
  renderTasks();

  // Search input handler with clear button
  const searchInput = document.getElementById("taskSearchInput");
  const clearSearchBtn = document.getElementById("clearTaskSearchBtn");

  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      taskFilters.search = e.target.value.trim().toLowerCase();
      if (clearSearchBtn) {
        clearSearchBtn.style.display = taskFilters.search ? "block" : "none";
      }
      renderTasks();
    });
  }

  if (clearSearchBtn) {
    clearSearchBtn.addEventListener("click", () => {
      if (searchInput) {
        searchInput.value = "";
        searchInput.focus();
      }
      taskFilters.search = "";
      clearSearchBtn.style.display = "none";
      renderTasks();
    });
  }

  // Filter select handlers
  const subjectFilter = document.getElementById("taskSubjectFilter");
  const priorityFilter = document.getElementById("taskPriorityFilter");
  const statusFilter = document.getElementById("taskStatusFilter");

  if (subjectFilter) {
    subjectFilter.addEventListener("change", (e) => {
      taskFilters.subject = e.target.value;
      renderTasks();
    });
  }

  if (priorityFilter) {
    priorityFilter.addEventListener("change", (e) => {
      taskFilters.priority = e.target.value;
      renderTasks();
    });
  }

  if (statusFilter) {
    statusFilter.addEventListener("change", (e) => {
      taskFilters.status = e.target.value;
      renderTasks();
    });
  }

  // Add Task Buttons
  const openAddTaskBtn = document.getElementById("openAddTaskBtn");
  const emptyAddTaskBtn = document.getElementById("emptyAddTaskBtn");
  if (openAddTaskBtn) openAddTaskBtn.addEventListener("click", () => openTaskModal(null));
  if (emptyAddTaskBtn) emptyAddTaskBtn.addEventListener("click", () => openTaskModal(null));

  // Task Modal Close / Cancel Buttons
  const closeTaskModalBtn = document.getElementById("closeTaskModalBtn");
  const cancelTaskModalBtn = document.getElementById("cancelTaskModalBtn");
  const taskModalBackdrop = document.getElementById("taskModalBackdrop");
  if (closeTaskModalBtn) closeTaskModalBtn.addEventListener("click", closeTaskModal);
  if (cancelTaskModalBtn) cancelTaskModalBtn.addEventListener("click", closeTaskModal);
  if (taskModalBackdrop) {
    taskModalBackdrop.addEventListener("click", (e) => {
      if (e.target === taskModalBackdrop) closeTaskModal();
    });
  }

  // Task Form Submit
  const taskForm = document.getElementById("taskForm");
  if (taskForm) {
    taskForm.addEventListener("submit", handleSaveTask);
  }

  // Delete Task Modal Actions
  const cancelDeleteTaskBtn = document.getElementById("cancelDeleteTaskBtn");
  const confirmDeleteTaskBtn = document.getElementById("confirmDeleteTaskBtn");
  const deleteTaskModalBackdrop = document.getElementById("deleteTaskModalBackdrop");
  if (cancelDeleteTaskBtn) cancelDeleteTaskBtn.addEventListener("click", closeDeleteTaskModal);
  if (confirmDeleteTaskBtn) confirmDeleteTaskBtn.addEventListener("click", handleConfirmDeleteTask);
  if (deleteTaskModalBackdrop) {
    deleteTaskModalBackdrop.addEventListener("click", (e) => {
      if (e.target === deleteTaskModalBackdrop) closeDeleteTaskModal();
    });
  }

  // Task list event delegation (toggle checkbox, edit, delete)
  const tasksManagerList = document.getElementById("tasksManagerList");
  if (tasksManagerList) {
    tasksManagerList.addEventListener("click", (e) => {
      const editBtn = e.target.closest(".btn-icon.edit");
      const deleteBtn = e.target.closest(".btn-icon.delete");

      if (editBtn) {
        const id = editBtn.dataset.id;
        openTaskModal(id);
      } else if (deleteBtn) {
        const id = deleteBtn.dataset.id;
        promptDeleteTask(id);
      }
    });

    tasksManagerList.addEventListener("change", (e) => {
      if (e.target.classList.contains("task-manager-checkbox")) {
        const id = e.target.dataset.id;
        handleToggleTaskComplete(id);
      }
    });
  }
}

/**
 * Populate Subject Select Options in Filter & Modal
 */
function populateSubjectFilterOptions() {
  const subjectFilter = document.getElementById("taskSubjectFilter");
  if (!subjectFilter) return;

  const currentVal = subjectFilter.value;
  subjectFilter.innerHTML = '<option value="all">All Subjects</option>';

  subjects.forEach((subj) => {
    const opt = document.createElement("option");
    opt.value = subj.id;
    opt.textContent = `${subj.code} — ${subj.name}`;
    subjectFilter.appendChild(opt);
  });

  subjectFilter.value = currentVal;
}

function populateTaskModalSubjectSelect(selectedSubjectId = "") {
  const select = document.getElementById("taskSubjectSelect");
  if (!select) return;

  select.innerHTML = '<option value="">Select a subject...</option>';

  subjects.forEach((subj) => {
    const opt = document.createElement("option");
    opt.value = subj.id;
    opt.textContent = `${subj.code} — ${subj.name}`;
    if (subj.id === selectedSubjectId) {
      opt.selected = true;
    }
    select.appendChild(opt);
  });
}

/**
 * Render all tasks matching active filters and update summary statistics
 */
function renderTasks() {
  const tasksList = document.getElementById("tasksManagerList");
  const emptyState = document.getElementById("tasksEmptyState");
  const emptyTitle = document.getElementById("tasksEmptyTitle");
  const emptyDesc = document.getElementById("tasksEmptyDesc");
  const summaryTotal = document.getElementById("summaryTotalTasks");
  const summaryCompleted = document.getElementById("summaryCompletedTasks");
  const summaryDueToday = document.getElementById("summaryDueTodayTasks");
  const summaryOverdue = document.getElementById("summaryOverdueTasks");
  const navBadge = document.querySelector("#navTasks .nav-badge");

  if (!tasksList) return;

  const todayStr = getRelativeDate(0);

  // 1. Calculate overall summary statistics (unfiltered)
  const totalTasksCount = tasks.length;
  let completedCount = 0;
  let dueTodayCount = 0;
  let overdueCount = 0;

  tasks.forEach((t) => {
    if (t.completed) {
      completedCount++;
    } else {
      if (t.dueDate === todayStr) {
        dueTodayCount++;
      } else if (t.dueDate < todayStr) {
        overdueCount++;
      }
    }
  });

  const pendingCount = totalTasksCount - completedCount;

  if (summaryTotal) summaryTotal.textContent = totalTasksCount;
  if (summaryCompleted) summaryCompleted.textContent = completedCount;
  if (summaryDueToday) summaryDueToday.textContent = dueTodayCount;
  if (summaryOverdue) summaryOverdue.textContent = overdueCount;

  // 2. Update Sidebar Badge (displays active pending tasks)
  if (navBadge) {
    navBadge.textContent = pendingCount;
  }

  // 3. Filter Tasks based on active filters
  const filteredTasks = tasks.filter((task) => {
    // Subject filter
    if (taskFilters.subject !== "all" && task.subjectId !== taskFilters.subject) {
      return false;
    }

    // Priority filter
    if (taskFilters.priority !== "all" && task.priority !== taskFilters.priority) {
      return false;
    }

    // Status filter
    const classification = getTaskDateClassification(task);
    if (taskFilters.status === "pending" && task.completed) return false;
    if (taskFilters.status === "completed" && !task.completed) return false;
    if (taskFilters.status === "due_today" && classification.status !== "due_today") return false;
    if (taskFilters.status === "overdue" && classification.status !== "overdue") return false;
    if (taskFilters.status === "upcoming" && (classification.status !== "upcoming" && classification.status !== "due_tomorrow")) return false;
    if (taskFilters.status === "due_tomorrow" && classification.status !== "due_tomorrow") return false;

    // Search query filter
    if (taskFilters.search) {
      const subj = subjects.find(s => s.id === task.subjectId);
      const subjText = subj ? `${subj.name} ${subj.code}`.toLowerCase() : "";
      const matchesTitle = task.title.toLowerCase().includes(taskFilters.search);
      const matchesNotes = (task.notes || "").toLowerCase().includes(taskFilters.search);
      const matchesSubj = subjText.includes(taskFilters.search);

      if (!matchesTitle && !matchesNotes && !matchesSubj) {
        return false;
      }
    }

    return true;
  });

  // 4. Handle Empty State
  if (filteredTasks.length === 0) {
    tasksList.style.display = "none";
    if (emptyState) {
      emptyState.style.display = "flex";
      if (tasks.length === 0) {
        if (emptyTitle) emptyTitle.textContent = "No tasks yet";
        if (emptyDesc) emptyDesc.textContent = "You don't have any coursework tasks. Add your first task to stay organized!";
      } else {
        if (emptyTitle) emptyTitle.textContent = "No matching tasks";
        if (emptyDesc) emptyDesc.textContent = "No tasks match your current filter and search criteria. Try resetting filters.";
      }
    }
    tasksList.innerHTML = "";
    return;
  }

  if (emptyState) emptyState.style.display = "none";
  tasksList.style.display = "flex";

  // 5. Render Task List HTML
  tasksList.innerHTML = filteredTasks.map((task) => {
    const safeId = escapeHtml(task.id);
    const safeTitle = escapeHtml(task.title);
    const safeNotes = task.notes ? escapeHtml(task.notes) : "";
    const priority = task.priority || "medium";
    const priorityLabel = priority.charAt(0).toUpperCase() + priority.slice(1);

    const classification = getTaskDateClassification(task);
    const dateFormatted = formatDueDate(task.dueDate);

    // Get assigned subject metadata
    const subj = subjects.find(s => s.id === task.subjectId) || {
      code: "ACAD",
      color: "cs"
    };

    let itemStateClass = "";
    if (task.completed) {
      itemStateClass = "is-completed";
    } else if (classification.status === "overdue") {
      itemStateClass = "is-overdue";
    } else if (classification.status === "due_today") {
      itemStateClass = "is-due-today";
    }

    return `
      <article class="task-manager-item ${itemStateClass}" data-id="${safeId}">
        <div class="task-checkbox-wrap">
          <input type="checkbox" 
                 class="task-checkbox task-manager-checkbox" 
                 id="chk-${safeId}" 
                 data-id="${safeId}" 
                 ${task.completed ? "checked" : ""} 
                 aria-label="Mark task ${safeTitle} as done">
        </div>

        <div class="task-item-content">
          <div class="task-item-header">
            <h3 class="task-item-title">${safeTitle}</h3>
          </div>
          
          ${safeNotes ? `<p class="task-item-notes">${safeNotes}</p>` : ""}

          <div class="task-item-meta">
            <!-- Subject Badge -->
            <span class="subject-badge ${escapeHtml(subj.color)}">${escapeHtml(subj.code)}</span>

            <!-- Priority Badge -->
            <span class="priority-badge ${escapeHtml(priority)}">${escapeHtml(priorityLabel)} Priority</span>

            <!-- Date Status Badge (Overdue, Due Today, Upcoming, Completed) -->
            <span class="status-badge ${classification.badgeClass}">
              <span aria-hidden="true">${classification.icon}</span> ${classification.label}
            </span>

            <!-- Formatted Due Date -->
            <span class="task-date-text">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <rect width="18" height="18" x="3" y="4" rx="2" ry="2"/>
                <line x1="16" y1="2" x2="16" y2="6"/>
                <line x1="8" y1="2" x2="8" y2="6"/>
                <line x1="3" y1="10" x2="21" y2="10"/>
              </svg>
              ${dateFormatted}
            </span>
          </div>
        </div>

        <!-- Action buttons (Edit, Delete) -->
        <div class="task-item-actions">
          <button type="button" class="btn-icon edit" data-id="${safeId}" aria-label="Edit task ${safeTitle}" title="Edit Task">
            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path>
            </svg>
          </button>
          <button type="button" class="btn-icon delete" data-id="${safeId}" aria-label="Delete task ${safeTitle}" title="Delete Task">
            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
              <line x1="10" y1="11" x2="10" y2="17"></line>
              <line x1="14" y1="11" x2="14" y2="17"></line>
            </svg>
          </button>
        </div>
      </article>
    `;
  }).join("");

  if (typeof renderProgressAnalytics === "function") {
    renderProgressAnalytics();
  }

  if (typeof renderDeadlineAlerts === "function") {
    renderDeadlineAlerts();
  }

  if (typeof renderDashboardTodayTasks === "function") {
    renderDashboardTodayTasks();
  }

  if (typeof updateDashboardOverallProgress === "function") {
    updateDashboardOverallProgress();
  }
}

/**
 * Toggle Task Completion State, persist to LocalStorage, and update visual styling
 */
function handleToggleTaskComplete(taskId) {
  const task = tasks.find(t => t.id === taskId);
  if (!task) return;

  task.completed = !task.completed;

  // Award +20 XP if newly completed and not previously awarded
  if (task.completed) {
    const altId = taskId.includes("-")
      ? taskId.replace("-", "")
      : (taskId.startsWith("task") ? `task-${taskId.slice(4)}` : taskId);
    const alreadyAwarded = Boolean(task.xpAwarded) || awardedTaskIds.includes(taskId) || awardedTaskIds.includes(altId);
    if (!alreadyAwarded) {
      task.xpAwarded = true;
      if (!awardedTaskIds.includes(taskId)) {
        awardedTaskIds.push(taskId);
      }
      if (!awardedTaskIds.includes(altId)) {
        awardedTaskIds.push(altId);
      }
      awardXP(20, `Completed task: ${task.title}`);
    }
    recordStudyActivity("task_completed", { taskId: task.id, title: task.title });
    handleDailyMissionProgress("tasks", 1);
    handleDailyMissionProgress("pending_assignment", 1);
  }

  // Persist updated completion state immediately
  if (typeof StudyFlowStorage !== "undefined") {
    StudyFlowStorage.saveTasks(tasks);
  }

  // Re-render tasks and update summary stats immediately
  renderTasks();
}

/**
 * Open Task Add / Edit Modal
 */
function openTaskModal(taskId = null) {
  const modalBackdrop = document.getElementById("taskModalBackdrop");
  const modalTitle = document.getElementById("taskModalTitle");
  const idInput = document.getElementById("taskFormId");
  const titleInput = document.getElementById("taskTitleInput");
  const subjectSelect = document.getElementById("taskSubjectSelect");
  const prioritySelect = document.getElementById("taskPrioritySelect");
  const dueDateInput = document.getElementById("taskDueDateInput");
  const completedCheckbox = document.getElementById("taskCompletedCheckbox");
  const notesInput = document.getElementById("taskNotesInput");

  if (!modalBackdrop) return;

  clearTaskFormErrors();

  if (taskId) {
    // Edit Mode
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    if (modalTitle) modalTitle.textContent = "Edit Task";
    if (idInput) idInput.value = task.id;
    if (titleInput) titleInput.value = task.title;

    populateTaskModalSubjectSelect(task.subjectId);

    if (prioritySelect) prioritySelect.value = task.priority;
    if (dueDateInput) dueDateInput.value = task.dueDate;
    if (completedCheckbox) completedCheckbox.checked = Boolean(task.completed);
    if (notesInput) notesInput.value = task.notes || "";
  } else {
    // Add Mode
    if (modalTitle) modalTitle.textContent = "Add New Task";
    if (idInput) idInput.value = "";
    if (titleInput) titleInput.value = "";

    populateTaskModalSubjectSelect("");

    if (prioritySelect) prioritySelect.value = "medium";
    if (dueDateInput) dueDateInput.value = getRelativeDate(0); // default to today
    if (completedCheckbox) completedCheckbox.checked = false;
    if (notesInput) notesInput.value = "";
  }

  modalBackdrop.classList.add("active");
  if (titleInput) setTimeout(() => titleInput.focus(), 50);
}

function closeTaskModal() {
  const modalBackdrop = document.getElementById("taskModalBackdrop");
  if (modalBackdrop) modalBackdrop.classList.remove("active");
  clearTaskFormErrors();
}

/**
 * Handle Task Form Submission with Validation and LocalStorage Save
 */
function handleSaveTask(e) {
  e.preventDefault();
  clearTaskFormErrors();

  const idInput = document.getElementById("taskFormId");
  const titleInput = document.getElementById("taskTitleInput");
  const subjectSelect = document.getElementById("taskSubjectSelect");
  const prioritySelect = document.getElementById("taskPrioritySelect");
  const dueDateInput = document.getElementById("taskDueDateInput");
  const completedCheckbox = document.getElementById("taskCompletedCheckbox");
  const notesInput = document.getElementById("taskNotesInput");

  const id = idInput?.value.trim() || "";
  const title = titleInput?.value.trim() || "";
  const subjectId = subjectSelect?.value.trim() || "";
  const priority = prioritySelect?.value || "medium";
  const dueDate = dueDateInput?.value.trim() || "";
  const completed = Boolean(completedCheckbox?.checked);
  const notes = notesInput?.value.trim() || "";

  let hasError = false;

  // 1. Title Validation
  if (!title) {
    setFieldError("taskTitleError", titleInput, "Task title is required.");
    hasError = true;
  } else if (title.length < 2) {
    setFieldError("taskTitleError", titleInput, "Title must be at least 2 characters.");
    hasError = true;
  }

  // 2. Subject Validation
  if (!subjectId) {
    setFieldError("taskSubjectError", subjectSelect, "Please assign a subject.");
    hasError = true;
  }

  // 3. Priority Validation
  if (!["low", "medium", "high"].includes(priority)) {
    setFieldError("taskPriorityError", prioritySelect, "Please select a valid priority.");
    hasError = true;
  }

  // 4. Due Date Validation
  if (!dueDate) {
    setFieldError("taskDueDateError", dueDateInput, "Due date is required.");
    hasError = true;
  } else if (!/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) {
    setFieldError("taskDueDateError", dueDateInput, "Please provide a valid date format.");
    hasError = true;
  }

  if (hasError) return;

  if (id) {
    // Update existing task
    const existingIndex = tasks.findIndex(t => t.id === id);
    if (existingIndex !== -1) {
      const prev = tasks[existingIndex];
      const newlyCompleted = !prev.completed && completed;
      tasks[existingIndex] = {
        ...prev,
        title,
        subjectId,
        priority,
        dueDate,
        completed,
        notes
      };
      if (newlyCompleted) {
        const alreadyAwarded = Boolean(prev.xpAwarded) || awardedTaskIds.includes(id);
        if (!alreadyAwarded) {
          tasks[existingIndex].xpAwarded = true;
          if (!awardedTaskIds.includes(id)) awardedTaskIds.push(id);
          awardXP(20, `Completed task: ${title}`);
        }
        recordStudyActivity("task_completed", { taskId: id, title });
        handleDailyMissionProgress("tasks", 1);
        handleDailyMissionProgress("pending_assignment", 1);
      }
    }
  } else {
    // Add new task
    const newTask = {
      id: "task-" + Date.now(),
      title,
      subjectId,
      priority,
      dueDate,
      completed,
      notes,
      createdAt: new Date().toISOString(),
      xpAwarded: completed
    };
    tasks.unshift(newTask);
    if (completed) {
      awardedTaskIds.push(newTask.id);
      awardXP(20, `Completed task: ${title}`);
      recordStudyActivity("task_completed", { taskId: newTask.id, title });
      handleDailyMissionProgress("tasks", 1);
      handleDailyMissionProgress("pending_assignment", 1);
    }
  }

  // Persist tasks to LocalStorage
  if (typeof StudyFlowStorage !== "undefined") {
    StudyFlowStorage.saveTasks(tasks);
  }

  closeTaskModal();
  renderTasks();
}

function clearTaskFormErrors() {
  document.querySelectorAll("#taskForm .form-error").forEach(el => el.textContent = "");
  document.querySelectorAll("#taskForm .form-input, #taskForm .form-textarea").forEach(el => el.classList.remove("input-error"));
}

/**
 * Delete Task Confirmation Modal
 */
function promptDeleteTask(taskId) {
  const task = tasks.find(t => t.id === taskId);
  if (!task) return;

  taskIdToDelete = taskId;

  const confirmText = document.getElementById("deleteTaskConfirmText");
  if (confirmText) {
    confirmText.textContent = `Are you sure you want to delete "${task.title}"? This action cannot be undone.`;
  }

  const modalBackdrop = document.getElementById("deleteTaskModalBackdrop");
  if (modalBackdrop) modalBackdrop.classList.add("active");
}

function closeDeleteTaskModal() {
  taskIdToDelete = null;
  const modalBackdrop = document.getElementById("deleteTaskModalBackdrop");
  if (modalBackdrop) modalBackdrop.classList.remove("active");
}

function handleConfirmDeleteTask() {
  if (!taskIdToDelete) return;

  tasks = tasks.filter(t => t.id !== taskIdToDelete);

  // Persist updated tasks list to LocalStorage
  if (typeof StudyFlowStorage !== "undefined") {
    StudyFlowStorage.saveTasks(tasks);
  }

  closeDeleteTaskModal();
  renderTasks();
}

// ============================================================================
// 3. Subjects Feature Management (CRUD, UI & Persistence)
// ============================================================================
function initSubjectsFeature() {
  renderSubjects();

  // "Add New Subject" buttons
  const openAddBtn = document.getElementById("openAddSubjectBtn");
  const emptyAddBtn = document.getElementById("emptyAddSubjectBtn");
  if (openAddBtn) openAddBtn.addEventListener("click", () => openSubjectModal(null));
  if (emptyAddBtn) emptyAddBtn.addEventListener("click", () => openSubjectModal(null));

  // Modal Cancel / Close buttons
  const closeSubjectModalBtn = document.getElementById("closeSubjectModalBtn");
  const cancelSubjectModalBtn = document.getElementById("cancelSubjectModalBtn");
  const subjectModalBackdrop = document.getElementById("subjectModalBackdrop");
  if (closeSubjectModalBtn) closeSubjectModalBtn.addEventListener("click", closeSubjectModal);
  if (cancelSubjectModalBtn) cancelSubjectModalBtn.addEventListener("click", closeSubjectModal);
  if (subjectModalBackdrop) {
    subjectModalBackdrop.addEventListener("click", (e) => {
      if (e.target === subjectModalBackdrop) closeSubjectModal();
    });
  }

  // Subject Form Submit
  const subjectForm = document.getElementById("subjectForm");
  if (subjectForm) {
    subjectForm.addEventListener("submit", handleSaveSubject);
  }

  // Delete Confirmation Modal Actions
  const cancelDeleteBtn = document.getElementById("cancelDeleteBtn");
  const confirmDeleteBtn = document.getElementById("confirmDeleteBtn");
  const deleteConfirmBackdrop = document.getElementById("deleteConfirmModalBackdrop");
  if (cancelDeleteBtn) cancelDeleteBtn.addEventListener("click", closeDeleteModal);
  if (confirmDeleteBtn) confirmDeleteBtn.addEventListener("click", handleConfirmDelete);
  if (deleteConfirmBackdrop) {
    deleteConfirmBackdrop.addEventListener("click", (e) => {
      if (e.target === deleteConfirmBackdrop) closeDeleteModal();
    });
  }

  // Global Escape key listener to dismiss active modals
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (subjectModalBackdrop && subjectModalBackdrop.classList.contains("active")) {
        closeSubjectModal();
      }
      if (deleteConfirmBackdrop && deleteConfirmBackdrop.classList.contains("active")) {
        closeDeleteModal();
      }
      const taskModalBackdrop = document.getElementById("taskModalBackdrop");
      if (taskModalBackdrop && taskModalBackdrop.classList.contains("active")) {
        closeTaskModal();
      }
      const deleteTaskModalBackdrop = document.getElementById("deleteTaskModalBackdrop");
      if (deleteTaskModalBackdrop && deleteTaskModalBackdrop.classList.contains("active")) {
        closeDeleteTaskModal();
      }
      const sessionModalBackdrop = document.getElementById("sessionModalBackdrop");
      if (sessionModalBackdrop && sessionModalBackdrop.classList.contains("active")) {
        closeSessionModal();
      }
      const deleteSessionModalBackdrop = document.getElementById("deleteSessionModalBackdrop");
      if (deleteSessionModalBackdrop && deleteSessionModalBackdrop.classList.contains("active")) {
        closeDeleteSessionModal();
      }
    }
  });

  // Card Action Button Delegation (Edit & Delete)
  const subjectsGrid = document.getElementById("subjectsGrid");
  if (subjectsGrid) {
    subjectsGrid.addEventListener("click", (e) => {
      const editBtn = e.target.closest(".btn-icon.edit");
      const deleteBtn = e.target.closest(".btn-icon.delete");

      if (editBtn) {
        const id = editBtn.dataset.id;
        openSubjectModal(id);
      } else if (deleteBtn) {
        const id = deleteBtn.dataset.id;
        promptDeleteSubject(id);
      }
    });
  }
}

/**
 * Render all subject cards and update summary statistics
 */
function renderSubjects() {
  const subjectsGrid = document.getElementById("subjectsGrid");
  const emptyState = document.getElementById("subjectsEmptyState");
  const summaryTotal = document.getElementById("summaryTotalSubjects");
  const summaryAvg = document.getElementById("summaryAvgProgress");
  const summaryHours = document.getElementById("summaryTotalHours");
  const summaryTasks = document.getElementById("summaryPendingTasks");
  const navBadge = document.querySelector("#navSubjects .nav-badge");

  if (!subjectsGrid) return;

  // 1. Update Sidebar Badge
  if (navBadge) {
    navBadge.textContent = subjects.length;
  }

  // 2. Update Summary Bar
  const totalCount = subjects.length;
  let totalHours = 0;
  let totalProgress = 0;
  let totalPendingTasks = 0;

  subjects.forEach((s) => {
    totalHours += Number(s.studyHours) || 0;
    totalProgress += Number(s.progress) || 0;
    totalPendingTasks += Number(s.pendingTasks) || 0;
  });

  const avgProgress = totalCount > 0 ? Math.round(totalProgress / totalCount) : 0;

  if (summaryTotal) summaryTotal.textContent = totalCount;
  if (summaryAvg) summaryAvg.textContent = `${avgProgress}%`;
  if (summaryHours) summaryHours.textContent = `${totalHours.toFixed(1)} hrs`;
  if (summaryTasks) summaryTasks.textContent = `${totalPendingTasks} pending`;

  // 3. Handle Empty State vs Card Grid
  if (totalCount === 0) {
    subjectsGrid.style.display = "none";
    if (emptyState) emptyState.style.display = "flex";
    subjectsGrid.innerHTML = "";
    return;
  }

  if (emptyState) emptyState.style.display = "none";
  subjectsGrid.style.display = "grid";

  // 4. Render Subject Cards HTML
  subjectsGrid.innerHTML = subjects.map((subj) => {
    const safeName = escapeHtml(subj.name);
    const safeCode = escapeHtml(subj.code);
    const safeDesc = escapeHtml(subj.description);
    const safeColor = escapeHtml(subj.color || "cs");
    const progress = Math.min(100, Math.max(0, Number(subj.progress) || 0));
    const hours = (Number(subj.studyHours) || 0).toFixed(1);
    const completed = Number(subj.completedTasks) || 0;
    const pending = Number(subj.pendingTasks) || 0;

    return `
      <article class="subject-card" data-id="${subj.id}">
        <div class="subject-card-header">
          <div class="subject-badge-group">
            <span class="subject-badge ${safeColor}">${safeCode}</span>
          </div>
          <div class="subject-actions">
            <button type="button" class="btn-icon edit" data-id="${subj.id}" aria-label="Edit subject ${safeName}" title="Edit Subject">
              <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path>
              </svg>
            </button>
            <button type="button" class="btn-icon delete" data-id="${subj.id}" aria-label="Delete subject ${safeName}" title="Delete Subject">
              <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <polyline points="3 6 5 6 21 6"></polyline>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                <line x1="10" y1="11" x2="10" y2="17"></line>
                <line x1="14" y1="11" x2="14" y2="17"></line>
              </svg>
            </button>
          </div>
        </div>

        <h3 class="subject-title">${safeName}</h3>
        <p class="subject-description">${safeDesc}</p>

        <!-- Progress Section -->
        <div class="subject-progress-section">
          <div class="subject-progress-header">
            <span class="progress-title-label">Course Progress</span>
            <span class="progress-pct-value">${progress}%</span>
          </div>
          <div class="subject-progress-track" aria-hidden="true">
            <div class="subject-progress-bar ${safeColor}" style="width: ${progress}%;"></div>
          </div>
        </div>

        <!-- Meta Metrics Row -->
        <div class="subject-stats-row">
          <div class="subject-stat-pill">
            <span class="pill-num">${hours}</span>
            <span class="pill-text">Hours</span>
          </div>
          <div class="subject-stat-pill">
            <span class="pill-num">${completed}</span>
            <span class="pill-text">Done</span>
          </div>
          <div class="subject-stat-pill">
            <span class="pill-num">${pending}</span>
            <span class="pill-text">Pending</span>
          </div>
        </div>
      </article>
    `;
  }).join("");

  if (typeof renderProgressAnalytics === "function") {
    renderProgressAnalytics();
  }

  if (typeof updateDashboardOverallProgress === "function") {
    updateDashboardOverallProgress();
  }
}

/**
 * Open Modal for Adding or Editing Subject
 */
function openSubjectModal(subjectId = null) {
  const modalBackdrop = document.getElementById("subjectModalBackdrop");
  const modalTitle = document.getElementById("subjectModalTitle");
  const idInput = document.getElementById("subjectFormId");
  const nameInput = document.getElementById("subjectNameInput");
  const codeInput = document.getElementById("subjectCodeInput");
  const descInput = document.getElementById("subjectDescInput");
  const progressInput = document.getElementById("subjectProgressInput");
  const hoursInput = document.getElementById("subjectHoursInput");
  const completedInput = document.getElementById("subjectCompletedTasksInput");
  const pendingInput = document.getElementById("subjectPendingTasksInput");

  if (!modalBackdrop) return;

  clearFormErrors();

  if (subjectId) {
    // Edit Mode
    const subject = subjects.find(s => s.id === subjectId);
    if (!subject) return;

    if (modalTitle) modalTitle.textContent = "Edit Subject";
    if (idInput) idInput.value = subject.id;
    if (nameInput) nameInput.value = subject.name;
    if (codeInput) codeInput.value = subject.code;
    if (descInput) descInput.value = subject.description;
    if (progressInput) progressInput.value = subject.progress;
    if (hoursInput) hoursInput.value = subject.studyHours;
    if (completedInput) completedInput.value = subject.completedTasks;
    if (pendingInput) pendingInput.value = subject.pendingTasks;

    const colorRadio = document.querySelector(`input[name="subjectColor"][value="${subject.color}"]`);
    if (colorRadio) {
      colorRadio.checked = true;
    }
  } else {
    // Add Mode
    if (modalTitle) modalTitle.textContent = "Add New Subject";
    if (idInput) idInput.value = "";
    if (nameInput) nameInput.value = "";
    if (codeInput) codeInput.value = "";
    if (descInput) descInput.value = "";
    if (progressInput) progressInput.value = "0";
    if (hoursInput) hoursInput.value = "0";
    if (completedInput) completedInput.value = "0";
    if (pendingInput) pendingInput.value = "0";

    const defaultColorRadio = document.querySelector(`input[name="subjectColor"][value="cs"]`);
    if (defaultColorRadio) defaultColorRadio.checked = true;
  }

  modalBackdrop.classList.add("active");
  if (nameInput) setTimeout(() => nameInput.focus(), 50);
}

function closeSubjectModal() {
  const modalBackdrop = document.getElementById("subjectModalBackdrop");
  if (modalBackdrop) modalBackdrop.classList.remove("active");
  clearFormErrors();
}

/**
 * Handle Subject Form Submit with Validation and LocalStorage Save
 */
function handleSaveSubject(e) {
  e.preventDefault();
  clearFormErrors();

  const idInput = document.getElementById("subjectFormId");
  const nameInput = document.getElementById("subjectNameInput");
  const codeInput = document.getElementById("subjectCodeInput");
  const descInput = document.getElementById("subjectDescInput");
  const progressInput = document.getElementById("subjectProgressInput");
  const hoursInput = document.getElementById("subjectHoursInput");
  const completedInput = document.getElementById("subjectCompletedTasksInput");
  const pendingInput = document.getElementById("subjectPendingTasksInput");
  const selectedColor = document.querySelector('input[name="subjectColor"]:checked')?.value || "cs";

  const id = idInput?.value.trim() || "";
  const name = nameInput?.value.trim() || "";
  const code = codeInput?.value.trim() || "";
  const description = descInput?.value.trim() || "";
  const progressVal = progressInput?.value.trim();
  const hoursVal = hoursInput?.value.trim();
  const completedVal = completedInput?.value.trim();
  const pendingVal = pendingInput?.value.trim();

  let hasError = false;

  if (!name) {
    setFieldError("nameError", nameInput, "Subject name is required.");
    hasError = true;
  } else if (name.length < 2) {
    setFieldError("nameError", nameInput, "Name must be at least 2 characters.");
    hasError = true;
  }

  if (!code) {
    setFieldError("codeError", codeInput, "Course code is required (e.g., CS 201).");
    hasError = true;
  } else if (code.length < 2) {
    setFieldError("codeError", codeInput, "Course code must be at least 2 characters.");
    hasError = true;
  }

  if (!description) {
    setFieldError("descError", descInput, "Short description is required.");
    hasError = true;
  } else if (description.length < 3) {
    setFieldError("descError", descInput, "Description must be at least 3 characters.");
    hasError = true;
  }

  const progressNum = Number(progressVal);
  if (progressVal === "" || isNaN(progressNum)) {
    setFieldError("progressError", progressInput, "Please enter a valid progress number.");
    hasError = true;
  } else if (progressNum < 0 || progressNum > 100) {
    setFieldError("progressError", progressInput, "Progress must be between 0% and 100%.");
    hasError = true;
  }

  const hoursNum = Number(hoursVal);
  if (hoursVal === "" || isNaN(hoursNum)) {
    setFieldError("hoursError", hoursInput, "Please enter a valid number of study hours.");
    hasError = true;
  } else if (hoursNum < 0) {
    setFieldError("hoursError", hoursInput, "Study hours cannot be negative.");
    hasError = true;
  }

  const completedNum = Number(completedVal);
  if (completedVal === "" || isNaN(completedNum) || !Number.isInteger(completedNum)) {
    setFieldError("completedTasksError", completedInput, "Please enter a valid whole number.");
    hasError = true;
  } else if (completedNum < 0) {
    setFieldError("completedTasksError", completedInput, "Task count cannot be negative.");
    hasError = true;
  }

  const pendingNum = Number(pendingVal);
  if (pendingVal === "" || isNaN(pendingNum) || !Number.isInteger(pendingNum)) {
    setFieldError("pendingTasksError", pendingInput, "Please enter a valid whole number.");
    hasError = true;
  } else if (pendingNum < 0) {
    setFieldError("pendingTasksError", pendingInput, "Task count cannot be negative.");
    hasError = true;
  }

  if (hasError) return;

  if (id) {
    const existingIndex = subjects.findIndex(s => s.id === id);
    if (existingIndex !== -1) {
      subjects[existingIndex] = {
        id,
        name,
        code,
        description,
        color: selectedColor,
        progress: progressNum,
        studyHours: hoursNum,
        completedTasks: completedNum,
        pendingTasks: pendingNum
      };
    }
  } else {
    const newSubject = {
      id: "subj-" + Date.now(),
      name,
      code,
      description,
      color: selectedColor,
      progress: progressNum,
      studyHours: hoursNum,
      completedTasks: completedNum,
      pendingTasks: pendingNum
    };
    subjects.unshift(newSubject);
  }

  // Persist subjects to LocalStorage
  if (typeof StudyFlowStorage !== "undefined") {
    StudyFlowStorage.saveSubjects(subjects);
  }

  closeSubjectModal();
  renderSubjects();
  populateSubjectFilterOptions();
  if (typeof populateTimerSubjectSelect === "function") {
    populateTimerSubjectSelect();
  }
}

function setFieldError(errorElementId, inputElement, message) {
  const errEl = document.getElementById(errorElementId);
  if (errEl) errEl.textContent = message;
  if (inputElement) inputElement.classList.add("input-error");
}

function clearFormErrors() {
  document.querySelectorAll("#subjectForm .form-error").forEach(el => el.textContent = "");
  document.querySelectorAll("#subjectForm .form-input, #subjectForm .form-textarea").forEach(el => el.classList.remove("input-error"));
}

/**
 * Delete Subject Confirmation Dialog
 */
function promptDeleteSubject(subjectId) {
  const subject = subjects.find(s => s.id === subjectId);
  if (!subject) return;

  subjectIdToDelete = subjectId;

  const confirmText = document.getElementById("deleteSubjectConfirmText");
  if (confirmText) {
    confirmText.textContent = `Are you sure you want to delete "${subject.name} (${subject.code})"? All associated tasks, hours, and statistics will be removed.`;
  }

  const modalBackdrop = document.getElementById("deleteConfirmModalBackdrop");
  if (modalBackdrop) modalBackdrop.classList.add("active");
}

function closeDeleteModal() {
  subjectIdToDelete = null;
  const modalBackdrop = document.getElementById("deleteConfirmModalBackdrop");
  if (modalBackdrop) modalBackdrop.classList.remove("active");
}

function handleConfirmDelete() {
  if (!subjectIdToDelete) return;

  subjects = subjects.filter(s => s.id !== subjectIdToDelete);

  // Persist updated subjects to LocalStorage
  if (typeof StudyFlowStorage !== "undefined") {
    StudyFlowStorage.saveSubjects(subjects);
  }

  closeDeleteModal();
  renderSubjects();
  populateSubjectFilterOptions();
  if (typeof renderWeeklyPlanner === "function") {
    renderWeeklyPlanner();
  }
  if (typeof populateTimerSubjectSelect === "function") {
    populateTimerSubjectSelect();
  }
}

/**
 * Helper to escape HTML characters for safe rendering
 */
function escapeHtml(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// ============================================================================
// 4. Current Date Display
// ============================================================================
function initCurrentDate() {
  const dateElement = document.getElementById("currentDate");
  if (!dateElement) return;

  const now = new Date();
  const options = {
    weekday: "long",
    month: "short",
    day: "numeric",
    year: "numeric"
  };

  dateElement.textContent = now.toLocaleDateString("en-US", options);
}

// ============================================================================
// 5. Time-Based Greeting
// ============================================================================
function initTimeGreeting() {
  const greetingTag = document.getElementById("greetingTag");
  const studentGreeting = document.getElementById("studentGreeting");

  const currentHour = new Date().getHours();
  let timeOfDay = "Morning";
  let icon = "✨";

  if (currentHour < 12) {
    timeOfDay = "Morning";
    icon = "🌅";
  } else if (currentHour < 17) {
    timeOfDay = "Afternoon";
    icon = "☀️";
  } else {
    timeOfDay = "Evening";
    icon = "🌙";
  }

  if (greetingTag) {
    greetingTag.innerHTML = `<span aria-hidden="true">${icon}</span> Good ${timeOfDay}`;
  }

  if (studentGreeting) {
    const firstName = getFirstName(currentUserName);
    studentGreeting.textContent = `Welcome back, ${firstName}! 👋`;
  }

  updateUserIdentityUI(currentUserName, currentUserRole);
}

// ============================================================================
// 6. Mobile Sidebar Drawer Toggle
// ============================================================================
function initMobileSidebar() {
  const sidebar = document.getElementById("appSidebar");
  const menuBtn = document.getElementById("mobileMenuBtn");
  const closeBtn = document.getElementById("sidebarCloseBtn");
  const backdrop = document.getElementById("sidebarBackdrop");

  if (!sidebar) return;

  function openSidebar() {
    sidebar.classList.add("open");
    if (backdrop) backdrop.classList.add("active");
    document.body.style.overflow = "hidden";
  }

  function closeSidebar() {
    sidebar.classList.remove("open");
    if (backdrop) backdrop.classList.remove("active");
    document.body.style.overflow = "";
  }

  if (menuBtn) menuBtn.addEventListener("click", openSidebar);
  if (closeBtn) closeBtn.addEventListener("click", closeSidebar);
  if (backdrop) backdrop.addEventListener("click", closeSidebar);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && sidebar.classList.contains("open")) {
      closeSidebar();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 992 && sidebar.classList.contains("open")) {
      closeSidebar();
    }
  });
}

// ============================================================================
// 7. Interactive Visual Checkboxes & Real-Time Dashboard Task Synchronization
// ============================================================================

/**
 * Dynamically updates the Dashboard Overall Progress metric card
 */
function updateDashboardOverallProgress() {
  const card = document.getElementById("cardOverallProgress");
  if (!card) return;
  const numEl = card.querySelector(".metric-number");
  const fillEl = card.querySelector(".metric-progress-fill");
  const badgeEl = card.querySelector(".metric-trend-badge");

  const totalCount = (subjects || []).length;
  let totalProgress = 0;
  (subjects || []).forEach(s => {
    totalProgress += Number(s.progress) || 0;
  });
  const avg = totalCount > 0 ? Math.round(totalProgress / totalCount) : 0;
  if (numEl) numEl.textContent = `${avg}%`;
  if (fillEl) fillEl.style.width = `${avg}%`;
  if (badgeEl) {
    if (avg >= 70) {
      badgeEl.className = "metric-trend-badge positive";
      badgeEl.textContent = "On Track";
    } else if (avg >= 40) {
      badgeEl.className = "metric-trend-badge neutral";
      badgeEl.textContent = "In Progress";
    } else {
      badgeEl.className = "metric-trend-badge neutral";
      badgeEl.textContent = totalCount > 0 ? "Needs Focus" : "No Courses";
    }
  }
}

/**
 * Dynamically renders Today's Tasks in the Dashboard panel (#panelTodayTasks)
 */
function renderDashboardTodayTasks() {
  const panel = document.getElementById("panelTodayTasks");
  if (!panel) return;
  const badge = panel.querySelector(".panel-counter-badge");
  const tasksList = panel.querySelector(".tasks-list");
  if (!tasksList) return;

  const todayStr = getRelativeDate(0);
  const taskList = Array.isArray(tasks) ? tasks : [];

  let todayTasks = taskList.filter(t => t.dueDate === todayStr);
  if (todayTasks.length === 0 && taskList.length > 0) {
    todayTasks = taskList.slice(0, 5);
  }

  const completedCount = todayTasks.filter(t => t.completed).length;
  if (badge) {
    badge.textContent = `${completedCount} of ${todayTasks.length} done`;
  }

  if (todayTasks.length === 0) {
    tasksList.innerHTML = `
      <div class="search-empty-state" style="padding: 2rem 1rem;">
        <div class="search-empty-icon">📝</div>
        <div class="search-empty-title">No tasks scheduled</div>
        <div class="search-empty-desc">You're all caught up for today!</div>
      </div>
    `;
    return;
  }

  tasksList.innerHTML = todayTasks.map((task) => {
    const safeId = escapeHtml(task.id);
    const safeTitle = escapeHtml(task.title);
    const subj = (subjects || []).find(s => s.id === task.subjectId) || { code: "ACAD", color: "cs" };
    const priority = task.priority || "medium";
    const priorityLabel = priority.charAt(0).toUpperCase() + priority.slice(1);
    const isCompleted = Boolean(task.completed);

    return `
      <div class="task-item ${isCompleted ? 'completed' : ''}" data-task-id="${safeId}">
        <div class="task-checkbox-wrap">
          <input type="checkbox" 
                 class="task-checkbox dashboard-task-chk" 
                 id="dash-chk-${safeId}" 
                 data-id="${safeId}" 
                 ${isCompleted ? 'checked' : ''} 
                 aria-label="Mark task ${safeTitle} as done">
        </div>
        <div class="task-details">
          <p class="task-title" data-nav-task="${safeId}" style="cursor: pointer;" title="Click to view task">${safeTitle}</p>
          <div class="task-meta-row">
            <span class="subject-badge ${escapeHtml(subj.color)}">${escapeHtml(subj.code)}</span>
            <span class="priority-tag ${escapeHtml(priority)}">${escapeHtml(priorityLabel)} Priority</span>
          </div>
        </div>
      </div>
    `;
  }).join("");
}

function initTaskCheckboxes() {
  const panel = document.getElementById("panelTodayTasks");
  if (!panel) return;
  const tasksList = panel.querySelector(".tasks-list");
  if (!tasksList) return;

  tasksList.addEventListener("change", (e) => {
    const chk = e.target.closest(".dashboard-task-chk, .task-checkbox");
    if (!chk) return;
    const taskId = chk.getAttribute("data-id") || chk.id;
    if (taskId) {
      handleToggleTaskComplete(taskId);
    }
  });

  tasksList.addEventListener("click", (e) => {
    const titleEl = e.target.closest("[data-nav-task]");
    if (titleEl) {
      const taskId = titleEl.getAttribute("data-nav-task");
      if (taskId) navigateToTaskItem(taskId);
    }
  });

  renderDashboardTodayTasks();
  updateDashboardOverallProgress();
}

// ============================================================================
// 8. Weekly Study Planner Feature (CRUD, Week Navigation, LocalStorage)
// ============================================================================

/**
 * Initialize all Weekly Study Planner event listeners & interactions
 */
function initWeeklyPlannerFeature() {
  const openAddSessionBtn = document.getElementById("openAddSessionBtn");
  const closeSessionModalBtn = document.getElementById("closeSessionModalBtn");
  const cancelSessionModalBtn = document.getElementById("cancelSessionModalBtn");
  const sessionForm = document.getElementById("sessionForm");
  const sessionModalBackdrop = document.getElementById("sessionModalBackdrop");

  const cancelDeleteSessionBtn = document.getElementById("cancelDeleteSessionBtn");
  const confirmDeleteSessionBtn = document.getElementById("confirmDeleteSessionBtn");
  const deleteSessionModalBackdrop = document.getElementById("deleteSessionModalBackdrop");

  const prevWeekBtn = document.getElementById("prevWeekBtn");
  const currentWeekBtn = document.getElementById("currentWeekBtn");
  const nextWeekBtn = document.getElementById("nextWeekBtn");

  const weeklyPlannerGrid = document.getElementById("weeklyPlannerGrid");

  if (openAddSessionBtn) {
    openAddSessionBtn.addEventListener("click", () => openSessionModal());
  }

  if (closeSessionModalBtn) {
    closeSessionModalBtn.addEventListener("click", closeSessionModal);
  }

  if (cancelSessionModalBtn) {
    cancelSessionModalBtn.addEventListener("click", closeSessionModal);
  }

  if (sessionForm) {
    sessionForm.addEventListener("submit", handleSaveSession);
  }

  if (sessionModalBackdrop) {
    sessionModalBackdrop.addEventListener("click", (e) => {
      if (e.target === sessionModalBackdrop) closeSessionModal();
    });
  }

  if (cancelDeleteSessionBtn) {
    cancelDeleteSessionBtn.addEventListener("click", closeDeleteSessionModal);
  }

  if (confirmDeleteSessionBtn) {
    confirmDeleteSessionBtn.addEventListener("click", handleConfirmDeleteSession);
  }

  if (deleteSessionModalBackdrop) {
    deleteSessionModalBackdrop.addEventListener("click", (e) => {
      if (e.target === deleteSessionModalBackdrop) closeDeleteSessionModal();
    });
  }

  if (prevWeekBtn) {
    prevWeekBtn.addEventListener("click", () => {
      currentWeekOffset--;
      renderWeeklyPlanner();
    });
  }

  if (currentWeekBtn) {
    currentWeekBtn.addEventListener("click", () => {
      currentWeekOffset = 0;
      renderWeeklyPlanner();
    });
  }

  if (nextWeekBtn) {
    nextWeekBtn.addEventListener("click", () => {
      currentWeekOffset++;
      renderWeeklyPlanner();
    });
  }

  // Delegated clicks inside weekly grid (edit, delete, add slot)
  if (weeklyPlannerGrid) {
    weeklyPlannerGrid.addEventListener("click", (e) => {
      const editBtn = e.target.closest(".edit-session-btn");
      const deleteBtn = e.target.closest(".delete-session-btn");
      const emptySlotBtn = e.target.closest(".empty-day-slot");
      const colAddBtn = e.target.closest(".day-col-add-btn");

      if (editBtn) {
        e.stopPropagation();
        openSessionModal(editBtn.dataset.id);
        return;
      }

      if (deleteBtn) {
        e.stopPropagation();
        openDeleteSessionModal(deleteBtn.dataset.id);
        return;
      }

      if (emptySlotBtn) {
        e.stopPropagation();
        openSessionModal(null, emptySlotBtn.dataset.date);
        return;
      }

      if (colAddBtn) {
        e.stopPropagation();
        openSessionModal(null, colAddBtn.dataset.date);
        return;
      }
    });
  }

  // Populate dynamic select for tasks when app loads
  populateSessionModalSubjectSelect();
}

/**
 * Render the entire Weekly Study Planner UI:
 * - Week range header display
 * - Summary metric counters
 * - Mobile day selector tabs
 * - 7-day grid (Mon through Sun) with session cards
 */
function renderWeeklyPlanner() {
  const plannerWeekRange = document.getElementById("plannerWeekRange");
  const summaryTotalSessions = document.getElementById("summaryTotalSessions");
  const summaryTotalSessionHours = document.getElementById("summaryTotalSessionHours");
  const summaryTopSubject = document.getElementById("summaryTopSubject");
  const summaryTodaySessions = document.getElementById("summaryTodaySessions");
  const plannerMobileDayTabs = document.getElementById("plannerMobileDayTabs");
  const weeklyPlannerGrid = document.getElementById("weeklyPlannerGrid");

  if (!weeklyPlannerGrid) return;

  const weekDates = getWeekDates(currentWeekOffset);
  const weekDateSet = new Set(weekDates.map(d => d.dateStr));

  // 1. Update Week Range Badge
  if (plannerWeekRange && weekDates.length === 7) {
    const start = weekDates[0];
    const end = weekDates[6];
    const year = end.dateObj.getFullYear();
    const rangeText = (start.monthShort === end.monthShort)
      ? `${start.monthShort} ${start.dayNum} – ${end.dayNum}, ${year}`
      : `${start.monthShort} ${start.dayNum} – ${end.monthShort} ${end.dayNum}, ${year}`;
    plannerWeekRange.textContent = rangeText;
  }

  // 2. Filter Sessions for Current Week
  const weekSessions = sessions.filter(s => weekDateSet.has(s.date));

  // 3. Update Quick Stats
  if (summaryTotalSessions) {
    summaryTotalSessions.textContent = weekSessions.length;
  }

  if (summaryTotalSessionHours) {
    const totalMinutes = weekSessions.reduce((acc, s) => acc + (parseInt(s.duration, 10) || 0), 0);
    summaryTotalSessionHours.textContent = (totalMinutes / 60).toFixed(1) + " hrs";
  }

  if (summaryTopSubject) {
    const subjectCounts = {};
    weekSessions.forEach(s => {
      if (s.subjectId) {
        subjectCounts[s.subjectId] = (subjectCounts[s.subjectId] || 0) + 1;
      }
    });

    let topSubjectId = null;
    let highestCount = 0;
    for (const [subjId, count] of Object.entries(subjectCounts)) {
      if (count > highestCount) {
        highestCount = count;
        topSubjectId = subjId;
      }
    }

    if (topSubjectId) {
      const topSubj = subjects.find(s => s.id === topSubjectId);
      summaryTopSubject.textContent = topSubj ? (topSubj.code || topSubj.name) : "—";
    } else {
      summaryTopSubject.textContent = "—";
    }
  }

  if (summaryTodaySessions) {
    const todayStr = formatISODate(new Date());
    summaryTodaySessions.textContent = sessions.filter(s => s.date === todayStr).length;
  }

  // Set default active mobile tab: if today is in this week, select today's day; otherwise Monday (0)
  const todayIndexInWeek = weekDates.findIndex(d => d.isToday);
  if (currentWeekOffset === 0 && todayIndexInWeek !== -1) {
    activeMobileDayIndex = todayIndexInWeek;
  } else if (activeMobileDayIndex < 0 || activeMobileDayIndex > 6) {
    activeMobileDayIndex = 0;
  }

  // 4. Render Mobile Day Tabs
  if (plannerMobileDayTabs) {
    plannerMobileDayTabs.innerHTML = weekDates.map((day) => {
      const daySessionsCount = weekSessions.filter(s => s.date === day.dateStr).length;
      const isSelected = day.index === activeMobileDayIndex;
      return `
        <button type="button" 
          class="planner-day-tab ${isSelected ? 'active' : ''} ${day.isToday ? 'is-today' : ''}" 
          data-day-index="${day.index}" 
          role="tab" 
          aria-selected="${isSelected ? 'true' : 'false'}"
          aria-label="${day.dayFull}, ${day.monthShort} ${day.dayNum}, ${daySessionsCount} sessions">
          <span class="tab-day-name">${day.dayShort}</span>
          <span class="tab-day-num">${day.dayNum}</span>
          <span class="tab-count-badge">${daySessionsCount}</span>
        </button>
      `;
    }).join("");

    // Mobile tabs click switcher
    plannerMobileDayTabs.querySelectorAll(".planner-day-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        const index = parseInt(tab.dataset.dayIndex, 10);
        if (isNaN(index)) return;
        activeMobileDayIndex = index;

        // Update tabs active state
        plannerMobileDayTabs.querySelectorAll(".planner-day-tab").forEach(t => {
          t.classList.remove("active");
          t.setAttribute("aria-selected", "false");
        });
        tab.classList.add("active");
        tab.setAttribute("aria-selected", "true");

        // Update columns active state on mobile
        weeklyPlannerGrid.querySelectorAll(".planner-day-col").forEach(col => {
          if (parseInt(col.dataset.dayIndex, 10) === activeMobileDayIndex) {
            col.classList.add("mobile-active");
          } else {
            col.classList.remove("mobile-active");
          }
        });
      });
    });
  }

  // 5. Render 7-Day Grid (Monday to Sunday)
  weeklyPlannerGrid.innerHTML = weekDates.map((day) => {
    const daySessions = weekSessions.filter(s => s.date === day.dateStr);
    daySessions.sort((a, b) => (a.startTime || "").localeCompare(b.startTime || ""));

    const isMobileActive = day.index === activeMobileDayIndex;

    return `
      <div class="planner-day-col ${day.isToday ? 'is-today' : ''} ${isMobileActive ? 'mobile-active' : ''}" data-day-index="${day.index}">
        
        <!-- Day Column Header -->
        <div class="day-col-header">
          <div class="day-header-left">
            <span class="day-name-label">${day.dayShort}</span>
            <span class="day-date-number">${day.monthShort} ${day.dayNum}</span>
          </div>
          <div class="day-badge-wrap">
            ${day.isToday ? '<span class="today-indicator-pill">Today</span>' : ''}
            <span class="day-count-badge" title="${daySessions.length} session${daySessions.length === 1 ? '' : 's'} scheduled">${daySessions.length}</span>
          </div>
        </div>

        <!-- Day Sessions List Body -->
        <div class="day-col-body">
          ${
            daySessions.length === 0
              ? `
                <button type="button" class="empty-day-slot" data-date="${day.dateStr}" aria-label="Add study session for ${day.dayFull}, ${day.monthShort} ${day.dayNum}">
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="12" y1="5" x2="12" y2="19"></line>
                    <line x1="5" y1="12" x2="19" y2="12"></line>
                  </svg>
                  <span>+ Add Session</span>
                </button>
              `
              : daySessions.map(renderPlannerSessionCard).join("")
          }
        </div>

        <!-- Quick Add Button at Bottom of Column (if column has sessions) -->
        ${
          daySessions.length > 0
            ? `
              <button type="button" class="day-col-add-btn" data-date="${day.dateStr}" aria-label="Add another session for ${day.dayFull}">
                <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                  <line x1="12" y1="5" x2="12" y2="19"></line>
                  <line x1="5" y1="12" x2="19" y2="12"></line>
                </svg>
                <span>Add Session</span>
              </button>
            `
            : ''
        }

      </div>
    `;
  }).join("");
}

/**
 * Render individual session card within a day column
 */
function renderPlannerSessionCard(session) {
  const subject = subjects.find(s => s.id === session.subjectId);
  const colorClass = subject && subject.color ? subject.color : "cs";
  const subjectLabel = subject ? (subject.code || subject.name) : "Course";
  const formattedStart = formatTime12Hour(session.startTime);
  const formattedEnd = calculateEndTime(session.startTime, session.duration);

  return `
    <div class="planner-session-card subj-${escapeHtml(colorClass)}" data-session-id="${escapeHtml(session.id)}">
      <div class="session-card-header">
        <span class="session-subject-tag subject-tag-${escapeHtml(colorClass)}">
          ${escapeHtml(subjectLabel)}
        </span>
        <div class="session-actions-menu">
          <button type="button" class="session-action-btn edit-session-btn" data-id="${escapeHtml(session.id)}" title="Edit Session" aria-label="Edit study session">
            <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
            </svg>
          </button>
          <button type="button" class="session-action-btn delete delete-session-btn" data-id="${escapeHtml(session.id)}" title="Delete Session" aria-label="Delete study session">
            <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            </svg>
          </button>
        </div>
      </div>

      <div class="session-time-row">
        <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="10"></circle>
          <polyline points="12 6 12 12 16 14"></polyline>
        </svg>
        <span>${escapeHtml(formattedStart)}${formattedEnd ? ' – ' + escapeHtml(formattedEnd) : ''}</span>
        <span class="session-duration-tag">${session.duration}m</span>
      </div>

      <div class="session-card-title">${escapeHtml(session.title)}</div>
      
      ${session.notes ? `<div class="session-card-notes">${escapeHtml(session.notes)}</div>` : ''}
    </div>
  `;
}

/**
 * Populate Subject dropdown in Study Session Add/Edit Modal
 */
function populateSessionModalSubjectSelect(selectedSubjectId = "") {
  const subjectSelect = document.getElementById("sessionSubjectSelect");
  if (!subjectSelect) return;

  subjectSelect.innerHTML = `<option value="">Select a course / subject...</option>`;
  if (subjects && subjects.length > 0) {
    subjects.forEach((subj) => {
      const opt = document.createElement("option");
      opt.value = subj.id;
      opt.textContent = `${subj.code ? subj.code + " — " : ""}${subj.name}`;
      if (subj.id === selectedSubjectId) {
        opt.selected = true;
      }
      subjectSelect.appendChild(opt);
    });
  } else {
    const opt = document.createElement("option");
    opt.value = "";
    opt.textContent = "No subjects found. Please add a subject first.";
    opt.disabled = true;
    subjectSelect.appendChild(opt);
  }
}

/**
 * Open Study Session Add / Edit Modal
 */
function openSessionModal(sessionId = null, prefillDate = null) {
  const modalBackdrop = document.getElementById("sessionModalBackdrop");
  const modalTitle = document.getElementById("sessionModalTitle");
  const idInput = document.getElementById("sessionFormId");
  const titleInput = document.getElementById("sessionTitleInput");
  const subjectSelect = document.getElementById("sessionSubjectSelect");
  const dateInput = document.getElementById("sessionDateInput");
  const startTimeInput = document.getElementById("sessionStartTimeInput");
  const durationSelect = document.getElementById("sessionDurationSelect");
  const notesInput = document.getElementById("sessionNotesInput");

  if (!modalBackdrop) return;

  clearSessionFormErrors();

  if (sessionId) {
    // Edit Session Mode
    const session = sessions.find(s => s.id === sessionId);
    if (!session) return;

    if (modalTitle) modalTitle.textContent = "Edit Study Session";
    if (idInput) idInput.value = session.id;
    if (titleInput) titleInput.value = session.title;

    populateSessionModalSubjectSelect(session.subjectId);

    if (dateInput) dateInput.value = session.date;
    if (startTimeInput) startTimeInput.value = session.startTime;
    if (durationSelect) durationSelect.value = String(session.duration || "60");
    if (notesInput) notesInput.value = session.notes || "";
  } else {
    // Add Session Mode
    if (modalTitle) modalTitle.textContent = "Add Study Session";
    if (idInput) idInput.value = "";
    if (titleInput) titleInput.value = "";

    populateSessionModalSubjectSelect("");

    // Determine initial date
    if (dateInput) {
      if (prefillDate) {
        dateInput.value = prefillDate;
      } else {
        const weekDates = getWeekDates(currentWeekOffset);
        const todayDateStr = formatISODate(new Date());
        const hasToday = weekDates.some(d => d.dateStr === todayDateStr);
        dateInput.value = hasToday ? todayDateStr : weekDates[0].dateStr;
      }
    }

    if (startTimeInput) startTimeInput.value = "10:00";
    if (durationSelect) durationSelect.value = "60";
    if (notesInput) notesInput.value = "";
  }

  modalBackdrop.classList.add("active");
  if (titleInput) setTimeout(() => titleInput.focus(), 60);
}

/**
 * Close Study Session Modal
 */
function closeSessionModal() {
  const modalBackdrop = document.getElementById("sessionModalBackdrop");
  if (modalBackdrop) modalBackdrop.classList.remove("active");
  clearSessionFormErrors();
}

/**
 * Clear all Session Form validation error messages and styling
 */
function clearSessionFormErrors() {
  const errorIds = [
    "sessionTitleError",
    "sessionSubjectError",
    "sessionDateError",
    "sessionStartTimeError",
    "sessionDurationError",
    "sessionNotesError"
  ];

  errorIds.forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.textContent = "";
  });

  const inputIds = [
    "sessionTitleInput",
    "sessionSubjectSelect",
    "sessionDateInput",
    "sessionStartTimeInput",
    "sessionDurationSelect",
    "sessionNotesInput"
  ];

  inputIds.forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.classList.remove("input-error");
  });
}

/**
 * Sets an input error state and displays the validation message
 */
function showFieldError(inputId, errorId, message) {
  const inputEl = document.getElementById(inputId);
  const errorEl = document.getElementById(errorId);
  if (inputEl) inputEl.classList.add("input-error");
  if (errorEl) errorEl.textContent = message;
}

/**
 * Handle Study Session Form Save with Strict Validation and LocalStorage Save
 */
function handleSaveSession(e) {
  e.preventDefault();
  clearSessionFormErrors();

  const idInput = document.getElementById("sessionFormId");
  const titleInput = document.getElementById("sessionTitleInput");
  const subjectSelect = document.getElementById("sessionSubjectSelect");
  const dateInput = document.getElementById("sessionDateInput");
  const startTimeInput = document.getElementById("sessionStartTimeInput");
  const durationSelect = document.getElementById("sessionDurationSelect");
  const notesInput = document.getElementById("sessionNotesInput");

  const id = idInput?.value.trim() || "";
  const title = titleInput?.value.trim() || "";
  const subjectId = subjectSelect?.value.trim() || "";
  const date = dateInput?.value.trim() || "";
  const startTime = startTimeInput?.value.trim() || "";
  const durationVal = durationSelect?.value.trim() || "60";
  const notes = notesInput?.value.trim() || "";

  let isValid = true;

  // 1. Validate Topic / Title
  if (!title) {
    showFieldError("sessionTitleInput", "sessionTitleError", "Please enter a study topic or title.");
    isValid = false;
  } else if (title.length < 2) {
    showFieldError("sessionTitleInput", "sessionTitleError", "Topic must be at least 2 characters.");
    isValid = false;
  }

  // 2. Validate Subject
  if (!subjectId) {
    showFieldError("sessionSubjectSelect", "sessionSubjectError", "Please select a course / subject.");
    isValid = false;
  } else if (!subjects.some(s => s.id === subjectId)) {
    showFieldError("sessionSubjectSelect", "sessionSubjectError", "Selected subject is no longer available.");
    isValid = false;
  }

  // 3. Validate Date
  if (!date) {
    showFieldError("sessionDateInput", "sessionDateError", "Please choose a session date.");
    isValid = false;
  } else if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    showFieldError("sessionDateInput", "sessionDateError", "Invalid date format.");
    isValid = false;
  }

  // 4. Validate Start Time
  if (!startTime) {
    showFieldError("sessionStartTimeInput", "sessionStartTimeError", "Please specify a start time.");
    isValid = false;
  } else if (!/^\d{1,2}:\d{2}$/.test(startTime)) {
    showFieldError("sessionStartTimeInput", "sessionStartTimeError", "Invalid time format (HH:MM).");
    isValid = false;
  }

  // 5. Validate Duration
  const durationNum = parseInt(durationVal, 10);
  if (isNaN(durationNum) || durationNum <= 0) {
    showFieldError("sessionDurationSelect", "sessionDurationError", "Please select a valid duration.");
    isValid = false;
  }

  if (!isValid) return;

  if (id) {
    // Edit existing session
    const session = sessions.find(s => s.id === id);
    if (session) {
      session.title = title;
      session.subjectId = subjectId;
      session.date = date;
      session.startTime = startTime;
      session.duration = durationNum;
      session.notes = notes;
    }
  } else {
    // Add new session
    const newSession = {
      id: "sess-" + Date.now(),
      title,
      subjectId,
      date,
      startTime,
      duration: durationNum,
      notes
    };
    sessions.push(newSession);
  }

  // Persist updated sessions to LocalStorage
  if (typeof StudyFlowStorage !== "undefined") {
    StudyFlowStorage.saveSessions(sessions);
  }

  closeSessionModal();
  renderWeeklyPlanner();
}

/**
 * Open Study Session Delete Confirmation Modal
 */
function openDeleteSessionModal(sessionId) {
  const session = sessions.find(s => s.id === sessionId);
  if (!session) return;

  sessionIdToDelete = sessionId;

  const confirmText = document.getElementById("deleteSessionConfirmText");
  if (confirmText) {
    confirmText.textContent = `Are you sure you want to delete "${session.title}"? This action cannot be undone.`;
  }

  const modalBackdrop = document.getElementById("deleteSessionModalBackdrop");
  if (modalBackdrop) modalBackdrop.classList.add("active");
}

/**
 * Close Study Session Delete Confirmation Modal
 */
function closeDeleteSessionModal() {
  sessionIdToDelete = null;
  const modalBackdrop = document.getElementById("deleteSessionModalBackdrop");
  if (modalBackdrop) modalBackdrop.classList.remove("active");
}

/**
 * Confirm and execute session deletion
 */
function handleConfirmDeleteSession() {
  if (!sessionIdToDelete) return;

  sessions = sessions.filter(s => s.id !== sessionIdToDelete);

  // Persist updated sessions to LocalStorage
  if (typeof StudyFlowStorage !== "undefined") {
    StudyFlowStorage.saveSessions(sessions);
  }

  closeDeleteSessionModal();
  renderWeeklyPlanner();
}

// ============================================================================
// 9. Focus Timer Feature (Pomodoro System, Audio Chime, LocalStorage)
// ============================================================================

/**
 * Format total seconds to MM:SS string
 */
function formatTimerDisplay(seconds) {
  const s = Math.max(0, parseInt(seconds, 10) || 0);
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

/**
 * Synthesizes a melodic chime using the Web Audio API (zero external audio file dependencies)
 */
function playTimerChime() {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();

    const now = ctx.currentTime;
    // Tone 1: D5 (587.33 Hz)
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = "sine";
    osc1.frequency.setValueAtTime(587.33, now);
    gain1.gain.setValueAtTime(0.18, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.6);

    // Tone 2: A5 (880 Hz)
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = "sine";
    osc2.frequency.setValueAtTime(880, now + 0.22);
    gain2.gain.setValueAtTime(0.22, now + 0.22);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.95);
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(now + 0.22);
    osc2.stop(now + 0.95);
  } catch (e) {
    console.warn("Audio chime disabled or blocked by autoplay policy.", e);
  }
}

/**
 * Initialize all event listeners, controls, and persisted state for the Focus Timer
 */
function initTimerFeature() {
  const toggleBtn = document.getElementById("timerToggleBtn");
  const resetBtn = document.getElementById("timerResetBtn");
  const skipBtn = document.getElementById("timerSkipBtn");
  const subjectSelect = document.getElementById("timerSubjectSelect");
  const modeFocusBtn = document.getElementById("modeFocusBtn");
  const modeBreakBtn = document.getElementById("modeBreakBtn");
  const modeLongBreakBtn = document.getElementById("modeLongBreakBtn");
  const dismissBannerBtn = document.getElementById("timerDismissBannerBtn");
  const breakActionBtn = document.getElementById("timerBreakActionBtn");

  // Restore persisted timer state if available
  if (typeof StudyFlowStorage !== "undefined") {
    const savedState = StudyFlowStorage.loadTimerState(null);
    if (savedState && typeof savedState === "object") {
      timerMode = savedState.mode || "focus";
      timerDuration = TIMER_DURATIONS[timerMode] || TIMER_DURATIONS.focus;
      timerSessionCount = parseInt(savedState.sessionCount, 10) || 0;
      timerCycleStep = parseInt(savedState.cycleStep, 10) || 1;
      timerSelectedSubjectId = savedState.selectedSubjectId || "";

      if (savedState.isRunning && savedState.lastTimestamp) {
        // Calculate elapsed seconds while page was backgrounded/reloading
        const elapsed = Math.floor((Date.now() - savedState.lastTimestamp) / 1000);
        if (elapsed >= (savedState.remaining || timerDuration)) {
          // Timer finished while user was away
          timerRemaining = 0;
          setTimeout(() => handleTimerCompletion(false), 200);
        } else {
          timerRemaining = (savedState.remaining || timerDuration) - elapsed;
          startTimer();
        }
      } else {
        timerRemaining = (typeof savedState.remaining === "number") ? savedState.remaining : timerDuration;
      }
    }
  }

  // Populate subject select
  populateTimerSubjectSelect();

  if (subjectSelect) {
    subjectSelect.value = timerSelectedSubjectId;
    subjectSelect.addEventListener("change", (e) => {
      timerSelectedSubjectId = e.target.value;
      updateTimerSubjectIndicator();
      saveCurrentTimerState();
    });
  }

  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      if (timerIsRunning) {
        pauseTimer();
      } else {
        startTimer();
      }
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", resetTimer);
  }

  if (skipBtn) {
    skipBtn.addEventListener("click", skipTimer);
  }

  if (modeFocusBtn) {
    modeFocusBtn.addEventListener("click", () => switchTimerMode("focus"));
  }

  if (modeBreakBtn) {
    modeBreakBtn.addEventListener("click", () => switchTimerMode("break"));
  }

  if (modeLongBreakBtn) {
    modeLongBreakBtn.addEventListener("click", () => switchTimerMode("long-break"));
  }

  if (dismissBannerBtn) {
    dismissBannerBtn.addEventListener("click", () => {
      const banner = document.getElementById("timerCompletionBanner");
      if (banner) banner.style.display = "none";
    });
  }

  if (breakActionBtn) {
    breakActionBtn.addEventListener("click", () => {
      const banner = document.getElementById("timerCompletionBanner");
      if (banner) banner.style.display = "none";
      if (timerMode === "break") {
        startTimer();
      } else {
        switchTimerMode("break");
        startTimer();
      }
    });
  }

  // Synchronize initial dashboard study hours display
  updateDashboardStudyHoursDisplay();
  updateTimerDisplay();
  renderTimerLogs();
}

/**
 * Save active timer state to LocalStorage for seamless recovery across reloads
 */
function saveCurrentTimerState() {
  if (typeof StudyFlowStorage === "undefined") return;

  const state = {
    mode: timerMode,
    remaining: timerRemaining,
    duration: timerDuration,
    isRunning: timerIsRunning,
    sessionCount: timerSessionCount,
    cycleStep: timerCycleStep,
    selectedSubjectId: timerSelectedSubjectId,
    lastTimestamp: Date.now()
  };

  StudyFlowStorage.saveTimerState(state);
}

/**
 * Start or resume countdown
 */
function startTimer() {
  if (timerIsRunning) return;

  timerIsRunning = true;

  // UI state
  const mainCard = document.getElementById("timerMainCard");
  const playIcon = document.getElementById("timerPlayIcon");
  const pauseIcon = document.getElementById("timerPauseIcon");
  const toggleText = document.getElementById("timerToggleText");
  const statusHint = document.getElementById("timerStatusHint");

  if (mainCard) mainCard.classList.add("is-running");
  if (playIcon) playIcon.style.display = "none";
  if (pauseIcon) pauseIcon.style.display = "block";
  if (toggleText) toggleText.textContent = "Pause";

  if (statusHint) {
    statusHint.textContent = (timerMode === "focus") ? "Stay focused & immersed..." : "Rest and recharge...";
  }

  saveCurrentTimerState();

  clearInterval(timerInterval);
  timerInterval = setInterval(tickTimer, 1000);
}

/**
 * Pause active countdown
 */
function pauseTimer() {
  if (!timerIsRunning) return;

  timerIsRunning = false;
  clearInterval(timerInterval);

  const mainCard = document.getElementById("timerMainCard");
  const playIcon = document.getElementById("timerPlayIcon");
  const pauseIcon = document.getElementById("timerPauseIcon");
  const toggleText = document.getElementById("timerToggleText");
  const statusHint = document.getElementById("timerStatusHint");

  if (mainCard) mainCard.classList.remove("is-running");
  if (playIcon) playIcon.style.display = "block";
  if (pauseIcon) pauseIcon.style.display = "none";
  if (toggleText) toggleText.textContent = "Resume";
  if (statusHint) statusHint.textContent = "Timer paused";

  document.title = `Paused (${formatTimerDisplay(timerRemaining)}) • StudyFlow`;

  saveCurrentTimerState();
}

/**
 * Reset timer to the full duration for the current mode
 */
function resetTimer() {
  pauseTimer();
  timerRemaining = timerDuration;

  const toggleText = document.getElementById("timerToggleText");
  const statusHint = document.getElementById("timerStatusHint");
  if (toggleText) toggleText.textContent = (timerMode === "focus") ? "Start Focus" : "Start Break";
  if (statusHint) statusHint.textContent = "Ready to begin";

  document.title = "StudyFlow — Smart Student Dashboard";

  updateTimerDisplay();
  saveCurrentTimerState();
}

/**
 * Skip current session and toggle between focus and break
 */
function skipTimer() {
  if (timerMode === "focus") {
    switchTimerMode("break");
  } else {
    switchTimerMode("focus");
  }
}

/**
 * Switch timer mode (Focus, Short Break, Long Break)
 */
function switchTimerMode(newMode) {
  if (newMode === "short_break") newMode = "break";
  if (newMode === "long_break") newMode = "long-break";
  if (!TIMER_DURATIONS[newMode]) return;

  pauseTimer();

  timerMode = newMode;
  timerDuration = TIMER_DURATIONS[newMode];
  timerRemaining = timerDuration;

  // Update tabs active state
  const modeButtons = {
    focus: document.getElementById("modeFocusBtn"),
    break: document.getElementById("modeBreakBtn"),
    "long-break": document.getElementById("modeLongBreakBtn")
  };

  Object.entries(modeButtons).forEach(([m, btn]) => {
    if (!btn) return;
    if (m === newMode) {
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");
    } else {
      btn.classList.remove("active");
      btn.setAttribute("aria-selected", "false");
    }
  });

  // Card classes
  const mainCard = document.getElementById("timerMainCard");
  if (mainCard) {
    mainCard.classList.remove("mode-break", "mode-long-break");
    if (newMode === "break") mainCard.classList.add("mode-break");
    if (newMode === "long-break") mainCard.classList.add("mode-long-break");
  }

  // Labels
  const modeLabel = document.getElementById("timerCurrentModeLabel");
  const toggleText = document.getElementById("timerToggleText");
  const statusHint = document.getElementById("timerStatusHint");

  if (modeLabel) {
    if (newMode === "focus") modeLabel.textContent = "FOCUS BLOCK";
    else if (newMode === "break") modeLabel.textContent = "SHORT BREAK";
    else modeLabel.textContent = "LONG BREAK";
  }

  if (toggleText) {
    toggleText.textContent = (newMode === "focus") ? "Start Focus" : "Start Break";
  }

  if (statusHint) {
    statusHint.textContent = "Ready to begin";
  }

  updateTimerDisplay();
  saveCurrentTimerState();
}

/**
 * 1-second tick loop
 */
function tickTimer() {
  if (timerRemaining > 0) {
    timerRemaining--;
    updateTimerDisplay();
    saveCurrentTimerState();

    if (timerRemaining === 0) {
      handleTimerCompletion(true);
    }
  }
}

/**
 * Handle session completion: chimes, records log, updates total hours, switches mode
 */
function handleTimerCompletion(shouldChime = true) {
  clearInterval(timerInterval);
  timerIsRunning = false;

  if (shouldChime) {
    playTimerChime();
  }

  const mainCard = document.getElementById("timerMainCard");
  const playIcon = document.getElementById("timerPlayIcon");
  const pauseIcon = document.getElementById("timerPauseIcon");
  const toggleText = document.getElementById("timerToggleText");
  const statusHint = document.getElementById("timerStatusHint");
  const banner = document.getElementById("timerCompletionBanner");
  const bannerTitle = document.getElementById("timerCompletionTitle");
  const bannerDesc = document.getElementById("timerCompletionDesc");
  const breakActionBtn = document.getElementById("timerBreakActionBtn");

  if (mainCard) mainCard.classList.remove("is-running");
  if (playIcon) playIcon.style.display = "block";
  if (pauseIcon) pauseIcon.style.display = "none";
  if (toggleText) toggleText.textContent = "Start";
  if (statusHint) statusHint.textContent = "Interval finished!";

  if (timerMode === "focus") {
    // Completed a 25m Focus Block
    timerSessionCount++;
    timerCycleStep = (timerCycleStep % 4) + 1;

    // 1. Record completed focus session in LocalStorage
    const completedLog = {
      id: "focus-" + Date.now(),
      subjectId: timerSelectedSubjectId || null,
      durationMinutes: 25,
      timestamp: new Date().toISOString()
    };
    timerLogs.unshift(completedLog);
    if (typeof StudyFlowStorage !== "undefined") {
      StudyFlowStorage.saveTimerLogs(timerLogs);
    }

    // 2. Update total study time (+0.4 hrs / 25 mins)
    totalStudyHours = Math.round((totalStudyHours + 0.4) * 10) / 10;
    if (typeof StudyFlowStorage !== "undefined") {
      StudyFlowStorage.saveTotalStudyHours(totalStudyHours);
    }
    updateDashboardStudyHoursDisplay();

    // 3. Update selected subject's study hours if assigned
    if (timerSelectedSubjectId && subjects && subjects.length > 0) {
      const subject = subjects.find(s => s.id === timerSelectedSubjectId);
      if (subject) {
        subject.studyHours = Math.round(((parseFloat(subject.studyHours) || 0) + 0.4) * 10) / 10;
        if (typeof StudyFlowStorage !== "undefined") {
          StudyFlowStorage.saveSubjects(subjects);
        }
        if (typeof renderSubjects === "function") {
          renderSubjects();
        }
      }
    }

    // 4. Award +30 XP for completing a 25m focus session
    awardXP(30, "Completed Focus Session (25m)");

    // 5. Record study streak activity for completed focus session
    recordStudyActivity("focus_session", {
      durationMinutes: 25,
      subjectId: timerSelectedSubjectId || null
    });

    // 6. Update daily mission progress for completed focus session and 25 study minutes
    handleDailyMissionProgress("focus_session", 1);
    handleDailyMissionProgress("study_minutes", 25);

    if (typeof renderProgressAnalytics === "function") {
      renderProgressAnalytics();
    }

    // 7. Update banner
    const subjObj = subjects.find(s => s.id === timerSelectedSubjectId);
    const subjName = subjObj ? (subjObj.code || subjObj.name) : "General Study";

    if (banner) {
      banner.style.display = "flex";
      if (bannerTitle) bannerTitle.textContent = "Focus Session Complete!";
      if (bannerDesc) bannerDesc.textContent = `Excellent focus! 25 minutes logged to ${subjName} (+30 XP earned). Take a 5-minute break.`;
      if (breakActionBtn) breakActionBtn.textContent = "Start 5m Break";
    }

    // 6. Switch to Break Mode
    switchTimerMode(timerCycleStep === 1 ? "long-break" : "break");

  } else {
    // Completed a Break
    if (banner) {
      banner.style.display = "flex";
      if (bannerTitle) bannerTitle.textContent = "Break Time Concluded!";
      if (bannerDesc) bannerDesc.textContent = "Hope you're recharged! Ready to dive into your next focus block?";
      if (breakActionBtn) breakActionBtn.textContent = "Start 25m Focus";
    }

    switchTimerMode("focus");
  }

  updateTimerDisplay();
  renderTimerLogs();
  saveCurrentTimerState();
}

/**
 * Update the SVG circle progress stroke and digital digits display
 */
function updateTimerDisplay() {
  const display = document.getElementById("timerDisplay");
  const progressCircle = document.getElementById("timerDialProgress");
  const sessionBadge = document.getElementById("timerSessionBadge");
  const cycleDots = document.getElementById("timerCycleDots");
  const completedCount = document.getElementById("timerCompletedSessionsCount");
  const totalFocusTime = document.getElementById("timerTotalFocusTime");

  const formattedTime = formatTimerDisplay(timerRemaining);

  // Digital digits
  if (display) {
    display.textContent = formattedTime;
  }

  // Update SVG progress ring: 2 * PI * 120 = 753.98
  if (progressCircle) {
    const circumference = 753.98;
    const progress = (timerDuration > 0) ? (timerRemaining / timerDuration) : 0;
    const offset = circumference * (1 - progress);
    progressCircle.style.strokeDashoffset = String(offset);
  }

  // Browser window tab title
  if (timerIsRunning) {
    const modeName = (timerMode === "focus") ? "Focus" : "Break";
    document.title = `(${formattedTime}) ${modeName} • StudyFlow`;
  } else {
    document.title = "StudyFlow — Smart Student Dashboard";
  }

  // Interval badge
  if (sessionBadge) {
    sessionBadge.textContent = `Interval ${timerCycleStep} of 4`;
  }

  // Cycle dots
  if (cycleDots) {
    const dots = cycleDots.querySelectorAll(".cycle-dot");
    dots.forEach((dot, idx) => {
      const dotIndex = idx + 1;
      dot.classList.remove("completed", "active");
      if (dotIndex < timerCycleStep) {
        dot.classList.add("completed");
      } else if (dotIndex === timerCycleStep) {
        dot.classList.add("active");
      }
    });
  }

  // Completed sessions count
  if (completedCount) {
    completedCount.textContent = timerSessionCount;
  }

  // Total focus time
  if (totalFocusTime) {
    const totalMinutes = timerLogs.reduce((acc, l) => acc + (parseInt(l.durationMinutes, 10) || 0), 0);
    totalFocusTime.textContent = (totalMinutes >= 60)
      ? `${(totalMinutes / 60).toFixed(1)} hrs`
      : `${totalMinutes} mins`;
  }

  updateTimerSubjectIndicator();
}

/**
 * Update active subject text and dot inside dial
 */
function updateTimerSubjectIndicator() {
  const textEl = document.getElementById("timerSubjectIndicatorText");
  const assignedLabel = document.getElementById("timerAssignedSubjectLabel");
  const dotEl = document.querySelector("#timerSubjectIndicator .indicator-dot");

  let label = "General Study";
  let color = "cs";

  if (timerSelectedSubjectId && subjects && subjects.length > 0) {
    const subj = subjects.find(s => s.id === timerSelectedSubjectId);
    if (subj) {
      label = subj.code ? `${subj.code} — ${subj.name}` : subj.name;
      color = subj.color || "cs";
    }
  }

  if (textEl) textEl.textContent = label;
  if (assignedLabel) assignedLabel.textContent = label;

  if (dotEl) {
    const colorMap = {
      cs: "#6366f1",
      math: "#0284c7",
      psych: "#8b5cf6",
      physics: "#f59e0b"
    };
    dotEl.style.backgroundColor = colorMap[color] || "#6366f1";
  }
}

/**
 * Populate Subject dropdown in Focus Timer
 */
function populateTimerSubjectSelect() {
  const select = document.getElementById("timerSubjectSelect");
  if (!select) return;

  const currentVal = timerSelectedSubjectId;
  select.innerHTML = `<option value="">General Study (No Subject)</option>`;

  if (subjects && subjects.length > 0) {
    subjects.forEach((subj) => {
      const opt = document.createElement("option");
      opt.value = subj.id;
      opt.textContent = `${subj.code ? subj.code + " — " : ""}${subj.name}`;
      if (subj.id === currentVal) {
        opt.selected = true;
      }
      select.appendChild(opt);
    });
  }
}

/**
 * Render today's completed focus sessions log list
 */
function renderTimerLogs() {
  const logList = document.getElementById("timerLogList");
  const countBadge = document.getElementById("timerLogCountBadge");

  if (!logList) return;

  if (countBadge) {
    countBadge.textContent = `${timerLogs.length} logged`;
  }

  if (!timerLogs || timerLogs.length === 0) {
    logList.innerHTML = `
      <div class="timer-log-empty">
        <p>No focus sessions completed yet today.</p>
        <span style="font-size: 0.75rem; color: var(--text-muted);">Start your first 25-minute Pomodoro session above!</span>
      </div>
    `;
    return;
  }

  logList.innerHTML = timerLogs.slice(0, 10).map((log) => {
    const subj = subjects ? subjects.find(s => s.id === log.subjectId) : null;
    const subjName = subj ? (subj.code || subj.name) : "General Study";
    const dateObj = new Date(log.timestamp);
    const timeFormatted = isNaN(dateObj.getTime())
      ? "Today"
      : dateObj.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

    return `
      <div class="timer-log-item">
        <div class="log-item-left">
          <span class="log-item-subject">${escapeHtml(subjName)}</span>
          <span class="log-item-time">${escapeHtml(timeFormatted)}</span>
        </div>
        <div class="log-item-right">
          <span class="log-item-duration">${log.durationMinutes || 25}m</span>
        </div>
      </div>
    `;
  }).join("");
}

/**
 * Update Weekly Study Hours card on Dashboard to reflect accumulated time
 */
function updateDashboardStudyHoursDisplay() {
  const studyHoursCard = document.getElementById("cardStudyHours");
  if (!studyHoursCard) return;

  const numEl = studyHoursCard.querySelector(".metric-number");
  const progressFill = studyHoursCard.querySelector(".metric-progress-fill");

  if (numEl) {
    numEl.textContent = totalStudyHours.toFixed(1);
  }

  if (progressFill) {
    const pct = Math.min(100, Math.round((totalStudyHours / 25) * 100));
    progressFill.style.width = `${pct}%`;
  }
}

// ============================================================================
// 10. Gamification & XP System Engine
// ============================================================================

/**
 * Initialize gamification state from LocalStorage and sync with tasks
 */
function initGamificationFeature() {
  if (typeof StudyFlowStorage !== "undefined") {
    const saved = StudyFlowStorage.loadGamification({
      level: 3,
      currentXp: 820,
      totalXp: 2820,
      xpPerLevel: 1000,
      awardedTaskIds: ["task1", "task2", "task3"]
    });

    if (saved && typeof saved === "object") {
      userLevel = Math.max(1, parseInt(saved.level, 10) || 1);
      currentXp = Math.max(0, parseInt(saved.currentXp, 10) || 0);
      totalXp = Math.max(0, parseInt(saved.totalXp, 10) || 0);
      awardedTaskIds = Array.isArray(saved.awardedTaskIds) ? saved.awardedTaskIds : ["task1", "task2", "task3"];
    }
  }

  // Synchronize pre-completed tasks so clicking them cannot award duplicate XP
  if (tasks && Array.isArray(tasks)) {
    tasks.forEach((t) => {
      if (t.completed) {
        if (!awardedTaskIds.includes(t.id)) {
          awardedTaskIds.push(t.id);
        }
        t.xpAwarded = true;
      } else if (awardedTaskIds.includes(t.id)) {
        t.xpAwarded = true;
      }
    });
  }

  updateDashboardGamificationDisplay();
}

/**
 * Award XP to the user, handle automatic level progression, play feedback, and persist
 *
 * @param {number} amount - Amount of XP to award
 * @param {string} reason - Description of action (e.g. "Completed task: Lab 4")
 */
function awardXP(amount, reason = "Study Reward") {
  const parsedAmount = parseInt(amount, 10);
  if (isNaN(parsedAmount) || parsedAmount <= 0) return;

  currentXp += parsedAmount;
  totalXp += parsedAmount;

  let leveledUp = false;
  let newLevels = 0;

  // Level Progression: Automatically increase level when target is reached/exceeded
  // and reset progress toward the next level appropriately with remainder
  while (currentXp >= XP_PER_LEVEL) {
    currentXp -= XP_PER_LEVEL;
    userLevel++;
    leveledUp = true;
    newLevels++;
  }

  // Persist updated gamification state immediately
  if (typeof StudyFlowStorage !== "undefined") {
    StudyFlowStorage.saveGamification({
      level: userLevel,
      currentXp: currentXp,
      totalXp: totalXp,
      xpPerLevel: XP_PER_LEVEL,
      awardedTaskIds: awardedTaskIds
    });
  }

  // Update dashboard card and stats
  updateDashboardGamificationDisplay(leveledUp);
  if (typeof renderProgressAnalytics === "function") {
    renderProgressAnalytics();
  }

  // Audio feedback
  if (leveledUp) {
    playLevelUpChime();
  } else {
    playXpChime();
  }

  // Visual floating toast
  showXpToast(parsedAmount, reason, leveledUp, userLevel);
}

/**
 * Update Dashboard Card 2 (cardXp) with current level, XP, progress bar, and subtext
 *
 * @param {boolean} animateLevelUp - If true, adds celebratory glow animation to card
 */
function updateDashboardGamificationDisplay(animateLevelUp = false) {
  const levelBadge = document.getElementById("cardXpLevelBadge");
  const currentDisplay = document.getElementById("cardXpCurrent");
  const targetDisplay = document.getElementById("cardXpTarget");
  const progressFill = document.getElementById("cardXpProgressFill");
  const subtext = document.getElementById("cardXpSubtext");
  const cardXp = document.getElementById("cardXp");

  if (levelBadge) {
    levelBadge.textContent = `⚡ LEVEL ${userLevel}`;
  }

  if (currentDisplay) {
    currentDisplay.textContent = currentXp.toLocaleString();
  }

  if (targetDisplay) {
    targetDisplay.textContent = `/ ${XP_PER_LEVEL.toLocaleString()} XP`;
  }

  if (progressFill) {
    const pct = Math.min(100, Math.max(0, Math.round((currentXp / XP_PER_LEVEL) * 100)));
    progressFill.style.width = `${pct}%`;
  }

  if (subtext) {
    const needed = Math.max(0, XP_PER_LEVEL - currentXp);
    subtext.textContent = `${needed.toLocaleString()} XP needed for Level ${userLevel + 1}`;
  }

  if (animateLevelUp && cardXp) {
    cardXp.classList.remove("level-up-glow");
    void cardXp.offsetWidth; // force reflow
    cardXp.classList.add("level-up-glow");
    setTimeout(() => {
      if (cardXp) cardXp.classList.remove("level-up-glow");
    }, 1600);
  }
}

/**
 * Render a floating XP toast notification in the viewport
 */
function showXpToast(amount, reason, isLevelUp = false, newLevel = null) {
  const container = document.getElementById("xpToastContainer");
  if (!container) return;

  const toast = document.createElement("div");
  toast.className = `xp-toast${isLevelUp ? " level-up" : ""}`;

  if (isLevelUp) {
    toast.innerHTML = `
      <div class="toast-icon">👑</div>
      <div class="toast-body">
        <span class="toast-title">LEVEL UP! Reached Level ${newLevel}</span>
        <span class="toast-desc">+${amount} XP • ${escapeHtml(reason)}</span>
      </div>
    `;
  } else {
    toast.innerHTML = `
      <div class="toast-icon">⚡</div>
      <div class="toast-body">
        <span class="toast-title">+${amount} XP Earned!</span>
        <span class="toast-desc">${escapeHtml(reason)}</span>
      </div>
    `;
  }

  container.appendChild(toast);

  const duration = isLevelUp ? 4200 : 3100;
  setTimeout(() => {
    if (toast.parentNode) {
      toast.parentNode.removeChild(toast);
    }
  }, duration);
}

/**
 * Play a light synthesized chime when XP is awarded
 */
function playXpChime() {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(659.25, now);
    osc.frequency.exponentialRampToValueAtTime(987.77, now + 0.12);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.33);
  } catch (e) {
    // Autoplay or audio not allowed
  }
}

/**
 * Play a celebratory melodic fanfare when leveling up
 */
function playLevelUpChime() {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    const now = ctx.currentTime;

    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6 arpeggio
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now + idx * 0.1);

      gain.gain.setValueAtTime(0.12, now + idx * 0.1);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.1 + 0.4);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.1);
      osc.stop(now + idx * 0.1 + 0.42);
    });
  } catch (e) {
    // Autoplay or audio not allowed
  }
}

// ============================================================================
// 11. Study Streak System
// ============================================================================

/**
 * Initialize Study Streak System from LocalStorage and render dashboard card
 */
function initStreakFeature() {
  if (typeof StudyFlowStorage !== "undefined") {
    streakData = StudyFlowStorage.loadStreak();
  }
  updateDashboardStreakDisplay();
}

/**
 * Update Dashboard Streak Card (#cardStreak) with current streak, longest streak,
 * total study days, active status badge, and helpful subtext.
 */
function updateDashboardStreakDisplay() {
  const badgeEl = document.getElementById("cardStreakBadge");
  const currentEl = document.getElementById("cardStreakCurrent");
  const unitEl = document.getElementById("cardStreakUnit");
  const longestEl = document.getElementById("cardStreakLongest");
  const totalDaysEl = document.getElementById("cardStreakTotalDays");
  const subtextEl = document.getElementById("cardStreakSubtext");

  const current = Math.max(0, parseInt(streakData.currentStreak, 10) || 0);
  const longest = Math.max(current, parseInt(streakData.longestStreak, 10) || 0);
  const totalDays = Math.max(0, parseInt(streakData.totalStudyDays, 10) || 0);

  if (currentEl) {
    currentEl.textContent = current;
  }

  if (unitEl) {
    unitEl.textContent = current === 1 ? "Day" : "Days";
  }

  if (longestEl) {
    longestEl.textContent = longest;
  }

  if (totalDaysEl) {
    totalDaysEl.textContent = totalDays;
  }

  // Determine today's completion status
  const todayStr = (typeof StudyFlowStorage !== "undefined" && typeof StudyFlowStorage.formatISODate === "function")
    ? StudyFlowStorage.formatISODate(new Date())
    : (new Date()).toISOString().split("T")[0];

  const studiedToday = Array.isArray(streakData.studyDays) && streakData.studyDays.includes(todayStr);

  if (badgeEl) {
    badgeEl.classList.remove("positive", "neutral");
    if (studiedToday) {
      badgeEl.classList.add("positive");
      badgeEl.textContent = current > 1 ? `🔥 ${current} Days Streak` : `🔥 1 Day Streak`;
    } else if (current > 0) {
      badgeEl.classList.add("neutral");
      badgeEl.textContent = `⏳ Study Today`;
    } else {
      badgeEl.classList.add("neutral");
      badgeEl.textContent = `🌱 Ready to Start`;
    }
  }

  if (subtextEl) {
    if (studiedToday) {
      subtextEl.textContent = `Great job! Today's study activity recorded.`;
    } else if (current > 0) {
      subtextEl.textContent = `Complete a focus session today to keep your streak going!`;
    } else {
      subtextEl.textContent = `Complete a focus session today to start your streak!`;
    }
  }
}

/**
 * Record a valid study activity (completed focus session or coursework task),
 * update streak metrics, and persist to LocalStorage.
 *
 * @param {string} activityType - "focus_session" | "task_completed"
 * @param {Object} details - Additional details
 * @param {string|Date} customDate - Optional custom date
 * @returns {Object} Updated streak data
 */
function recordStudyActivity(activityType = "focus_session", details = {}, customDate = null) {
  if (typeof StudyFlowStorage !== "undefined") {
    streakData = StudyFlowStorage.recordStudyActivity(activityType, details, customDate);
  } else {
    // In-memory fallback
    const dateStr = customDate
      ? (typeof customDate === "string" ? customDate : customDate.toISOString().split("T")[0])
      : (new Date()).toISOString().split("T")[0];

    if (!Array.isArray(streakData.studyDays)) streakData.studyDays = [];
    if (!streakData.studyDays.includes(dateStr)) {
      streakData.studyDays.push(dateStr);
      streakData.studyDays.sort();
    }
    streakData.totalStudyDays = streakData.studyDays.length;
    streakData.lastStudyDate = dateStr;
    streakData.currentStreak = (streakData.currentStreak || 0) + 1;
    streakData.longestStreak = Math.max(streakData.longestStreak || 0, streakData.currentStreak);
  }

  updateDashboardStreakDisplay();
  if (typeof renderProgressAnalytics === "function") {
    renderProgressAnalytics();
  }
  return streakData;
}

// Expose globally for testing or console inspection
if (typeof window !== "undefined") {
  window.initStreakFeature = initStreakFeature;
  window.updateDashboardStreakDisplay = updateDashboardStreakDisplay;
  window.recordStudyActivity = recordStudyActivity;
}

// ============================================================================
// 12. Today's Mission Feature (Daily Study Mission System)
// ============================================================================

/**
 * Initialize Today's Mission state from LocalStorage and render
 */
function initDailyMissionFeature() {
  if (typeof StudyFlowStorage !== "undefined") {
    dailyMission = StudyFlowStorage.loadDailyMission();
  }
  renderDailyMissionCard();
}

/**
 * Render Today's Mission Featured Card (#dailyMissionCard)
 */
function renderDailyMissionCard() {
  if (!dailyMission) return;

  const card = document.getElementById("dailyMissionCard");
  const titleEl = document.getElementById("missionTitle");
  const descEl = document.getElementById("missionDescription");
  const progressFillEl = document.getElementById("missionProgressBarFill");
  const progressCountEl = document.getElementById("missionProgressCount");
  const statusPillEl = document.getElementById("missionStatusPill");
  const rewardValEl = document.getElementById("missionRewardVal");
  const rewardIconEl = document.getElementById("missionRewardIcon");

  if (titleEl) {
    titleEl.textContent = dailyMission.title || "Daily Mission";
  }

  if (descEl) {
    descEl.textContent = dailyMission.description || "";
  }

  const current = Math.max(0, parseInt(dailyMission.currentProgress, 10) || 0);
  const target = Math.max(1, parseInt(dailyMission.target, 10) || 1);
  const pct = Math.min(100, Math.round((current / target) * 100));

  if (progressFillEl) {
    progressFillEl.style.width = `${pct}%`;
  }

  if (progressCountEl) {
    let unitLabel = dailyMission.unit || "units";
    if (dailyMission.type === "study_minutes") {
      unitLabel = "mins";
    } else if (dailyMission.type === "focus_session") {
      unitLabel = target === 1 ? "session" : "sessions";
    } else if (dailyMission.type === "tasks" || dailyMission.type === "pending_assignment") {
      unitLabel = target === 1 ? "task" : "tasks";
    }
    progressCountEl.textContent = `${current} / ${target} ${unitLabel} (${pct}%)`;
  }

  const isDone = Boolean(dailyMission.completed);

  if (card) {
    if (isDone) {
      card.classList.add("completed");
    } else {
      card.classList.remove("completed");
    }
  }

  if (statusPillEl) {
    statusPillEl.classList.remove("in-progress", "completed");
    if (isDone) {
      statusPillEl.classList.add("completed");
      statusPillEl.textContent = "✅ Completed!";
    } else {
      statusPillEl.classList.add("in-progress");
      statusPillEl.textContent = "In Progress";
    }
  }

  if (rewardValEl) {
    rewardValEl.textContent = isDone ? "Earned!" : "+50 XP";
  }

  if (rewardIconEl) {
    rewardIconEl.textContent = isDone ? "👑" : "⚡";
  }
}

/**
 * Handle progress toward Today's Mission and award +50 XP bonus upon completion
 *
 * @param {string} activityType - "tasks" | "focus_session" | "study_minutes" | "pending_assignment"
 * @param {number} amount - Progress amount
 */
function handleDailyMissionProgress(activityType, amount = 1) {
  if (typeof StudyFlowStorage !== "undefined") {
    const res = StudyFlowStorage.updateDailyMissionProgress(activityType, amount);
    if (res && res.mission) {
      dailyMission = res.mission;
      if (res.newlyCompleted) {
        // Award +50 XP bonus for completing Today's Mission
        awardXP(50, `Completed Daily Mission: ${dailyMission.title}`);
        showXpToast(50, `🎯 Daily Mission Complete! +50 XP Bonus`, false);
      }
    }
  } else if (dailyMission) {
    // In-memory fallback
    dailyMission.currentProgress = (dailyMission.currentProgress || 0) + amount;
    if (dailyMission.currentProgress >= dailyMission.target && !dailyMission.completed) {
      dailyMission.completed = true;
      if (!dailyMission.xpAwarded) {
        dailyMission.xpAwarded = true;
        awardXP(50, `Completed Daily Mission: ${dailyMission.title}`);
      }
    }
  }

  renderDailyMissionCard();
}

// ============================================================================
// 12. Progress & Analytics Engine
// ============================================================================

/**
 * Initialize Progress & Analytics Feature
 */
function initProgressAnalyticsFeature() {
  renderProgressAnalytics();
}

/**
 * Calculates real daily study hours for the current week (Monday to Sunday)
 * Aggregates both scheduled study planner sessions and completed focus timer logs.
 *
 * @param {Array} weekDates - Array of day objects from getWeekDates()
 * @returns {Array} List of daily analytics data objects
 */
function calculateDailyStudyHoursForWeek(weekDates = []) {
  if (!Array.isArray(weekDates) || weekDates.length === 0) {
    weekDates = typeof getWeekDates === "function" ? getWeekDates(0) : [];
  }

  return weekDates.map((day) => {
    // 1. Study Planner sessions on this date
    const daySessions = (Array.isArray(sessions) ? sessions : []).filter(
      (s) => s && s.date === day.dateStr
    );
    const sessionMinutes = daySessions.reduce(
      (sum, s) => sum + (parseInt(s.duration, 10) || 0),
      0
    );

    // 2. Focus Timer logs on this date
    const dayLogs = (Array.isArray(timerLogs) ? timerLogs : []).filter((log) => {
      if (!log || !log.timestamp) return false;
      const logDate = log.timestamp.split("T")[0];
      return logDate === day.dateStr;
    });
    const timerMinutes = dayLogs.reduce(
      (sum, log) => sum + (parseInt(log.durationMinutes, 10) || 25),
      0
    );

    const totalMinutes = sessionMinutes + timerMinutes;
    const hours = Math.round((totalMinutes / 60) * 10) / 10;

    return {
      dateStr: day.dateStr,
      dayShort: day.dayShort,
      dayFull: day.dayFull,
      dayNum: day.dayNum,
      monthShort: day.monthShort,
      isToday: Boolean(day.isToday),
      sessionCount: daySessions.length + dayLogs.length,
      minutes: totalMinutes,
      hours: hours
    };
  });
}

/**
 * Main render function for Progress & Analytics page.
 * Synchronizes all metrics with real application state and updates charts and progress bars.
 */
function renderProgressAnalytics() {
  const progressView = document.getElementById("progressView");
  if (!progressView) return;

  // 1. Synchronize datasets from storage if available
  if (typeof StudyFlowStorage !== "undefined") {
    if (!streakData || !streakData.studyDays) {
      streakData = StudyFlowStorage.loadStreak(streakData);
    }
    const gamification = StudyFlowStorage.loadGamification();
    if (gamification) {
      userLevel = gamification.level || userLevel;
      currentXp = gamification.currentXp || currentXp;
      totalXp = gamification.totalXp || totalXp;
    }
  }

  const weekDates = typeof getWeekDates === "function" ? getWeekDates(0) : [];
  const dailyData = calculateDailyStudyHoursForWeek(weekDates);

  // --------------------------------------------------------------------------
  // Card 1: Weekly Study Hours
  // --------------------------------------------------------------------------
  const weeklyGoal = 25.0;
  const currentWeeklyHours = Math.max(0, parseFloat(totalStudyHours) || 0);
  const weeklyPct = Math.min(100, Math.round((currentWeeklyHours / weeklyGoal) * 100));

  const hoursValEl = document.getElementById("analyticsWeeklyHoursVal");
  const hoursGoalEl = document.getElementById("analyticsWeeklyHoursGoal");
  const hoursFillEl = document.getElementById("analyticsWeeklyHoursFill");
  const hoursBadgeEl = document.getElementById("analyticsHoursBadge");
  const hoursSubtextEl = document.getElementById("analyticsWeeklyHoursSubtext");

  if (hoursValEl) hoursValEl.textContent = currentWeeklyHours.toFixed(1);
  if (hoursGoalEl) hoursGoalEl.textContent = `/ ${weeklyGoal.toFixed(1)} hrs`;
  if (hoursFillEl) hoursFillEl.style.width = `${weeklyPct}%`;
  if (hoursBadgeEl) {
    hoursBadgeEl.textContent = `${weeklyPct}% Goal`;
    hoursBadgeEl.className = `metric-trend-badge ${weeklyPct >= 100 ? "positive" : "neutral"}`;
  }
  if (hoursSubtextEl) {
    if (currentWeeklyHours >= weeklyGoal) {
      hoursSubtextEl.textContent = "Weekly goal achieved! Outstanding academic dedication!";
    } else {
      const remaining = (weeklyGoal - currentWeeklyHours).toFixed(1);
      hoursSubtextEl.textContent = `${remaining} hrs needed to reach your weekly study goal`;
    }
  }

  // --------------------------------------------------------------------------
  // Card 2: Completed Tasks
  // --------------------------------------------------------------------------
  const taskList = Array.isArray(tasks) ? tasks : [];
  const totalTasks = taskList.length;
  const completedTasks = taskList.filter((t) => t && t.completed).length;
  const pendingTasks = totalTasks - completedTasks;
  const taskPct = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const tasksCompletedValEl = document.getElementById("analyticsTasksCompletedVal");
  const tasksTotalValEl = document.getElementById("analyticsTasksTotalVal");
  const tasksFillEl = document.getElementById("analyticsTasksFill");
  const tasksBadgeEl = document.getElementById("analyticsTasksBadge");
  const tasksSubtextEl = document.getElementById("analyticsTasksSubtext");

  if (tasksCompletedValEl) tasksCompletedValEl.textContent = String(completedTasks);
  if (tasksTotalValEl) tasksTotalValEl.textContent = `/ ${totalTasks} Tasks`;
  if (tasksFillEl) tasksFillEl.style.width = `${taskPct}%`;
  if (tasksBadgeEl) {
    tasksBadgeEl.textContent = `${completedTasks} of ${totalTasks} Done`;
    tasksBadgeEl.className = `metric-trend-badge ${taskPct >= 50 ? "positive" : "neutral"}`;
  }
  if (tasksSubtextEl) {
    tasksSubtextEl.textContent = `${pendingTasks} pending coursework ${pendingTasks === 1 ? "task" : "tasks"} across all courses`;
  }

  // --------------------------------------------------------------------------
  // Card 3: Focus Sessions
  // --------------------------------------------------------------------------
  const logsList = Array.isArray(timerLogs) ? timerLogs : [];
  const focusLogs = logsList.filter((log) => !log.mode || log.mode === "focus");
  const focusCount = focusLogs.length;
  const totalFocusMinutes = focusLogs.reduce(
    (sum, log) => sum + (parseInt(log.durationMinutes, 10) || 25),
    0
  );
  const avgSession = focusCount > 0 ? Math.round(totalFocusMinutes / focusCount) : 25;

  const focusCountValEl = document.getElementById("analyticsFocusCountVal");
  const focusTotalTimeValEl = document.getElementById("analyticsFocusTotalTimeVal");
  const focusAvgValEl = document.getElementById("analyticsFocusAvgVal");
  const focusBadgeEl = document.getElementById("analyticsFocusBadge");
  const focusSubtextEl = document.getElementById("analyticsFocusSubtext");

  if (focusCountValEl) focusCountValEl.textContent = String(focusCount);
  if (focusTotalTimeValEl) {
    if (totalFocusMinutes >= 60) {
      focusTotalTimeValEl.textContent = `${(totalFocusMinutes / 60).toFixed(1)} hrs`;
    } else {
      focusTotalTimeValEl.textContent = `${totalFocusMinutes} mins`;
    }
  }
  if (focusAvgValEl) focusAvgValEl.textContent = `${avgSession}m`;
  if (focusBadgeEl) {
    focusBadgeEl.textContent = focusCount > 0 ? `${focusCount} Logged` : "25m Blocks";
    focusBadgeEl.className = `metric-trend-badge ${focusCount > 0 ? "positive" : "neutral"}`;
  }
  if (focusSubtextEl) {
    if (focusCount > 0) {
      focusSubtextEl.textContent = `${totalFocusMinutes} minutes of deep, undistracted study logged`;
    } else {
      focusSubtextEl.textContent = "Start a Pomodoro block in Focus Timer to boost focus";
    }
  }

  // --------------------------------------------------------------------------
  // Card 4: Total XP Earned
  // --------------------------------------------------------------------------
  const totalXpValEl = document.getElementById("analyticsTotalXpVal");
  const xpLevelBadgeEl = document.getElementById("analyticsXpLevelBadge");
  const xpFillEl = document.getElementById("analyticsXpFill");
  const xpSubtextEl = document.getElementById("analyticsXpSubtext");

  const currentLevelXp = Math.max(0, currentXp || 0);
  const xpPct = Math.min(100, Math.round((currentLevelXp / XP_PER_LEVEL) * 100));
  const neededXp = Math.max(0, XP_PER_LEVEL - currentLevelXp);

  if (totalXpValEl) totalXpValEl.textContent = (totalXp || 0).toLocaleString();
  if (xpLevelBadgeEl) xpLevelBadgeEl.textContent = `⚡ LEVEL ${userLevel}`;
  if (xpFillEl) xpFillEl.style.width = `${xpPct}%`;
  if (xpSubtextEl) {
    xpSubtextEl.textContent = `${neededXp.toLocaleString()} XP to Level ${userLevel + 1} Scholar`;
  }

  // --------------------------------------------------------------------------
  // Habit Streak & Consistency Hero Section
  // --------------------------------------------------------------------------
  const currentStreak = Math.max(0, parseInt(streakData.currentStreak, 10) || 0);
  const longestStreak = Math.max(currentStreak, parseInt(streakData.longestStreak, 10) || 0);
  const totalStudyDays = Math.max(0, parseInt(streakData.totalStudyDays, 10) || 0);

  const currentStreakValEl = document.getElementById("analyticsCurrentStreakVal");
  const currentStreakUnitEl = document.getElementById("analyticsCurrentStreakUnit");
  const currentStreakHintEl = document.getElementById("analyticsCurrentStreakHint");
  const longestStreakValEl = document.getElementById("analyticsLongestStreakVal");
  const totalStudyDaysValEl = document.getElementById("analyticsTotalStudyDaysVal");
  const streakHeroStatusEl = document.getElementById("analyticsStreakHeroStatus");

  if (currentStreakValEl) currentStreakValEl.textContent = String(currentStreak);
  if (currentStreakUnitEl) currentStreakUnitEl.textContent = currentStreak === 1 ? "Day" : "Days";
  if (longestStreakValEl) longestStreakValEl.textContent = String(longestStreak);
  if (totalStudyDaysValEl) totalStudyDaysValEl.textContent = String(totalStudyDays);

  // Determine today's study state
  const todayStr =
    typeof StudyFlowStorage !== "undefined" &&
    typeof StudyFlowStorage.formatISODate === "function"
      ? StudyFlowStorage.formatISODate(new Date())
      : new Date().toISOString().split("T")[0];

  const studiedToday =
    Array.isArray(streakData.studyDays) && streakData.studyDays.includes(todayStr);

  if (streakHeroStatusEl) {
    if (studiedToday) {
      streakHeroStatusEl.className = "streak-hero-status-pill active";
      streakHeroStatusEl.innerHTML = "<span>🔥 Today's Activity Recorded</span>";
    } else if (currentStreak > 0) {
      streakHeroStatusEl.className = "streak-hero-status-pill";
      streakHeroStatusEl.innerHTML = "<span>⏳ Activity Pending Today</span>";
    } else {
      streakHeroStatusEl.className = "streak-hero-status-pill";
      streakHeroStatusEl.innerHTML = "<span>🌱 Ready to Begin</span>";
    }
  }

  if (currentStreakHintEl) {
    if (studiedToday) {
      currentStreakHintEl.textContent = "Studied Today ✅";
    } else if (currentStreak > 0) {
      currentStreakHintEl.textContent = "Study Today!";
    } else {
      currentStreakHintEl.textContent = "Start Streak!";
    }
  }

  // 7-Day Weekly Consistency Tracker
  renderWeeklyStreakTracker(weekDates, streakData.studyDays || []);

  // --------------------------------------------------------------------------
  // Chart 1: SVG Bar Chart for Weekly Study Hours
  // --------------------------------------------------------------------------
  renderWeeklyStudyHoursChart(dailyData);

  // --------------------------------------------------------------------------
  // Chart 2: Subject Progress & Mastery List
  // --------------------------------------------------------------------------
  renderSubjectProgressList();

  // --------------------------------------------------------------------------
  // Additional Breakdowns: Task Priority & Focus by Subject
  // --------------------------------------------------------------------------
  renderTaskPriorityBreakdown();
  renderFocusSubjectBreakdown();
}

/**
 * Render pure SVG bar chart of weekly study hours for Monday to Sunday
 */
function renderWeeklyStudyHoursChart(dailyData = []) {
  const svgEl = document.getElementById("analyticsHoursSvgChart");
  const bestDayEl = document.getElementById("analyticsBestDayVal");
  const dailyAvgEl = document.getElementById("analyticsDailyAvgVal");
  const totalLoggedEl = document.getElementById("analyticsTotalLoggedVal");
  const subtitleEl = document.getElementById("analyticsChartHoursSubtitle");

  if (!svgEl) return;

  const hoursArr = dailyData.map((d) => d.hours);
  const totalLogged = hoursArr.reduce((acc, h) => acc + h, 0);
  const dailyAvg = dailyData.length > 0 ? totalLogged / dailyData.length : 0;

  // Identify most active day
  let bestDay = null;
  let maxDayHours = -1;
  dailyData.forEach((d) => {
    if (d.hours > maxDayHours) {
      maxDayHours = d.hours;
      bestDay = d;
    }
  });

  if (bestDayEl) {
    bestDayEl.textContent =
      bestDay && maxDayHours > 0 ? `${bestDay.dayFull} (${maxDayHours.toFixed(1)}h)` : "—";
  }
  if (dailyAvgEl) {
    dailyAvgEl.textContent = `${dailyAvg.toFixed(1)} hrs/day`;
  }
  if (totalLoggedEl) {
    totalLoggedEl.textContent = `${totalLogged.toFixed(1)} hrs`;
  }
  if (subtitleEl && dailyData.length > 0) {
    subtitleEl.textContent = `${dailyData[0].monthShort} ${dailyData[0].dayNum} – ${dailyData[dailyData.length - 1].monthShort} ${dailyData[dailyData.length - 1].dayNum}`;
  }

  // Chart Geometry
  const chartTop = 30;
  const chartBottom = 205;
  const chartHeight = chartBottom - chartTop;
  const chartLeft = 55;
  const chartRight = 620;
  const chartWidth = chartRight - chartLeft;

  const targetHours = 3.6; // Daily target for 25h week
  const maxValRaw = Math.max(...hoursArr, targetHours);
  const maxVal = Math.ceil(maxValRaw * 1.15) || 5;

  // Y-axis gridlines & labels (0%, 25%, 50%, 75%, 100%)
  const gridLevels = [0, 0.25, 0.5, 0.75, 1.0];
  let gridHtml = "";
  gridLevels.forEach((pct) => {
    const val = (maxVal * pct).toFixed(1);
    const y = chartBottom - chartHeight * pct;
    gridHtml += `
      <line x1="${chartLeft}" y1="${y}" x2="${chartRight}" y2="${y}" class="chart-grid-line" />
      <text x="${chartLeft - 10}" y="${y + 4}" class="chart-axis-label" text-anchor="end">${parseFloat(val)}h</text>
    `;
  });

  // Daily target dashed reference line
  const targetY = chartBottom - chartHeight * (targetHours / maxVal);
  const targetLineHtml = `
    <line x1="${chartLeft}" y1="${targetY}" x2="${chartRight}" y2="${targetY}" class="chart-target-line" />
  `;

  // Daily Bars
  const colWidth = dailyData.length > 0 ? chartWidth / dailyData.length : chartWidth;
  const barWidth = 44;
  let barsHtml = "";

  dailyData.forEach((d, i) => {
    const colCenter = chartLeft + i * colWidth + colWidth / 2;
    const barX = colCenter - barWidth / 2;
    const barH = maxVal > 0 ? (d.hours / maxVal) * chartHeight : 0;
    const barY = chartBottom - barH;
    const isToday = d.isToday;

    const fillId = isToday ? "todayBarGrad" : "hoursBarGrad";

    barsHtml += `
      <g class="chart-bar-group" tabindex="0" role="graphics-symbol" aria-label="${d.dayFull}: ${d.hours} study hours">
        <title>${d.dayFull}, ${d.monthShort} ${d.dayNum}: ${d.hours} hrs (${d.sessionCount} sessions)</title>
        <!-- Background interaction hit target -->
        <rect x="${barX - 4}" y="${chartTop}" width="${barWidth + 8}" height="${chartHeight}" fill="transparent" />
        <!-- Rounded Data Bar -->
        <rect class="chart-bar-rect" x="${barX}" y="${barY}" width="${barWidth}" height="${Math.max(barH, 4)}" rx="6" ry="6" fill="url(#${fillId})" ${isToday ? 'stroke="#4f46e5" stroke-width="1.5"' : ""}/>
        <!-- Value callout text -->
        ${d.hours > 0 ? `<text x="${colCenter}" y="${Math.max(chartTop + 14, barY - 8)}" class="chart-bar-value">${d.hours}h</text>` : ""}
        <!-- Day label -->
        <text x="${colCenter}" y="${chartBottom + 20}" class="chart-axis-label" text-anchor="middle" font-weight="${isToday ? "800" : "600"}" fill="${isToday ? "var(--primary-600)" : "var(--text-muted)"}">${d.dayShort}</text>
        <text x="${colCenter}" y="${chartBottom + 35}" class="chart-axis-label" text-anchor="middle" font-size="9.5px" fill="var(--text-subtle)">${d.dayNum}</text>
      </g>
    `;
  });

  svgEl.innerHTML = `
    <defs>
      <linearGradient id="hoursBarGrad" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#818cf8" />
        <stop offset="100%" stop-color="#4f46e5" />
      </linearGradient>
      <linearGradient id="todayBarGrad" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#a5b4fc" />
        <stop offset="100%" stop-color="#4338ca" />
      </linearGradient>
    </defs>
    <!-- Grid -->
    ${gridHtml}
    <!-- Target Line -->
    ${targetLineHtml}
    <!-- Bars -->
    ${barsHtml}
  `;
}

/**
 * Render dynamic list of enrolled subjects with progress bars and task metrics
 */
function renderSubjectProgressList() {
  const container = document.getElementById("analyticsSubjectProgressList");
  const countBadge = document.getElementById("analyticsSubjectCountBadge");
  const avgCurriculumPctEl = document.getElementById("analyticsAvgCurriculumPct");
  const avgCurriculumFillEl = document.getElementById("analyticsAvgCurriculumFill");

  if (!container) return;

  const subjList = Array.isArray(subjects) ? subjects : [];

  if (countBadge) {
    countBadge.textContent = `${subjList.length} Enrolled ${subjList.length === 1 ? "Course" : "Courses"}`;
  }

  if (subjList.length === 0) {
    container.innerHTML = `
      <div class="analytics-empty-state">
        <div class="empty-icon">📚</div>
        <div class="empty-title">No Subjects Enrolled</div>
        <p class="empty-desc">Add your semester courses in Subjects to start tracking curriculum progress.</p>
      </div>
    `;
    if (avgCurriculumPctEl) avgCurriculumPctEl.textContent = "0%";
    if (avgCurriculumFillEl) avgCurriculumFillEl.style.width = "0%";
    return;
  }

  // Calculate average curriculum mastery
  const avgProgress = Math.round(
    subjList.reduce((acc, s) => acc + (parseFloat(s.progress) || 0), 0) / subjList.length
  );
  if (avgCurriculumPctEl) avgCurriculumPctEl.textContent = `${avgProgress}%`;
  if (avgCurriculumFillEl) avgCurriculumFillEl.style.width = `${avgProgress}%`;

  const colorGradients = {
    cs: "linear-gradient(135deg, #6366f1, #4f46e5)",
    math: "linear-gradient(135deg, #0ea5e9, #0284c7)",
    psych: "linear-gradient(135deg, #8b5cf6, #7c3aed)",
    physics: "linear-gradient(135deg, #f59e0b, #d97706)",
    emerald: "linear-gradient(135deg, #10b981, #059669)",
    rose: "linear-gradient(135deg, #f43f5e, #e11d48)"
  };

  container.innerHTML = subjList
    .map((s) => {
      const colorKey = s.color || "cs";
      const fillGrad = colorGradients[colorKey] || colorGradients.cs;
      const progress = Math.min(100, Math.max(0, parseInt(s.progress, 10) || 0));

      // Calculate real tasks for this subject from task list if available
      const subjTasks = (Array.isArray(tasks) ? tasks : []).filter((t) => t.subjectId === s.id);
      const completedCount =
        subjTasks.length > 0
          ? subjTasks.filter((t) => t.completed).length
          : parseInt(s.completedTasks, 10) || 0;
      const totalCount =
        subjTasks.length > 0
          ? subjTasks.length
          : (parseInt(s.completedTasks, 10) || 0) + (parseInt(s.pendingTasks, 10) || 0);

      const hours = (parseFloat(s.studyHours) || 0).toFixed(1);

      return `
      <div class="subject-progress-item">
        <div class="subject-item-header">
          <div class="subject-title-row">
            <span class="subject-badge ${colorKey}">${escapeHtml(s.code || "SUBJ")}</span>
            <span class="subject-name-text">${escapeHtml(s.name || "Course")}</span>
          </div>
          <div class="subject-meta-chips">
            <span class="subject-chip">⏱️ ${hours}h</span>
            <span class="subject-chip">✓ ${completedCount}/${totalCount}</span>
            <span class="subject-pct-text">${progress}%</span>
          </div>
        </div>

        <div class="subject-progress-track" aria-hidden="true">
          <div class="subject-progress-fill" style="width: ${progress}%; background: ${fillGrad};"></div>
        </div>

        <div class="subject-item-footer">
          <span>${progress >= 80 ? "🔥 Strong Mastery" : progress >= 60 ? "⚡ Good Progress" : "🌱 Active Study"}</span>
          <span>${Math.max(0, totalCount - completedCount)} tasks pending</span>
        </div>
      </div>
    `;
    })
    .join("");
}

/**
 * Render 7-day weekly habit consistency strip (Mon - Sun)
 */
function renderWeeklyStreakTracker(weekDates = [], studyDays = []) {
  const container = document.getElementById("analyticsWeeklyStreakDays");
  const countEl = document.getElementById("analyticsWeeklyDaysStudiedCount");
  if (!container) return;

  let activeCount = 0;

  const html = weekDates
    .map((day) => {
      // Check if this date has recorded activity in streakData.studyDays
      const hasStudyDay = studyDays.includes(day.dateStr);

      // Also check if any task completion or timer log occurred on this day
      const hasCompletedTask = (Array.isArray(tasks) ? tasks : []).some((t) => {
        if (!t || !t.completed) return false;
        const tDate = (t.dueDate || "").split("T")[0];
        return tDate === day.dateStr;
      });

      const hasTimerSession = (Array.isArray(timerLogs) ? timerLogs : []).some((log) => {
        if (!log || !log.timestamp) return false;
        return log.timestamp.startsWith(day.dateStr);
      });

      const isStudied = hasStudyDay || hasTimerSession || (day.isToday && hasCompletedTask);
      if (isStudied) activeCount++;

      return `
      <div class="streak-day-item ${isStudied ? "studied" : ""} ${day.isToday ? "today" : ""}" title="${day.dayFull}, ${day.monthShort} ${day.dayNum}: ${isStudied ? "Study activity recorded" : "No activity recorded"}">
        <span class="day-letter">${day.dayShort[0]}</span>
        <span class="day-num">${day.dayNum}</span>
        <div class="day-indicator" aria-label="${day.dayFull}: ${isStudied ? "Active" : "Inactive"}">
          ${isStudied ? "✓" : day.isToday ? "⏳" : "•"}
        </div>
      </div>
    `;
    })
    .join("");

  container.innerHTML = html;

  if (countEl) {
    countEl.textContent = `${activeCount} of 7 Days Active`;
  }
}

/**
 * Render task priority breakdown progress bars
 */
function renderTaskPriorityBreakdown() {
  const container = document.getElementById("analyticsPriorityBars");
  if (!container) return;

  const taskList = Array.isArray(tasks) ? tasks : [];
  if (taskList.length === 0) {
    container.innerHTML = `
      <div class="analytics-empty-state" style="padding: 1rem;">
        <p class="empty-desc">No tasks available to analyze.</p>
      </div>
    `;
    return;
  }

  const priorities = [
    { key: "high", label: "High Priority", color: "var(--rose-500)" },
    { key: "medium", label: "Medium Priority", color: "var(--amber-500)" },
    { key: "low", label: "Low Priority", color: "var(--sky-500)" }
  ];

  container.innerHTML = priorities
    .map((p) => {
      const filtered = taskList.filter((t) => (t.priority || "").toLowerCase() === p.key);
      const total = filtered.length;
      const completed = filtered.filter((t) => t.completed).length;
      const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

      return `
      <div class="breakdown-row">
        <div class="breakdown-row-meta">
          <div class="breakdown-label-wrap">
            <span class="priority-tag ${p.key}">${p.label}</span>
          </div>
          <div class="breakdown-stat-wrap">
            <span class="highlight">${completed}</span> / ${total} done (${pct}%)
          </div>
        </div>
        <div class="breakdown-bar-track">
          <div class="breakdown-bar-fill" style="width: ${pct}%; background: ${p.color};"></div>
        </div>
      </div>
    `;
    })
    .join("");
}

/**
 * Render focus time breakdown by subject
 */
function renderFocusSubjectBreakdown() {
  const container = document.getElementById("analyticsFocusSubjectBars");
  if (!container) return;

  const logsList = Array.isArray(timerLogs) ? timerLogs : [];
  const focusLogs = logsList.filter((log) => !log.mode || log.mode === "focus");

  if (focusLogs.length === 0) {
    container.innerHTML = `
      <div class="analytics-empty-state" style="padding: 1.25rem 1rem;">
        <div class="empty-icon" style="font-size: 1.75rem;">⏱️</div>
        <div class="empty-title" style="font-size: 0.9rem;">No Focus Sessions Logged</div>
        <p class="empty-desc">Complete a 25m session in Focus Timer to see your course study distribution.</p>
      </div>
    `;
    return;
  }

  const totalMinutes = focusLogs.reduce(
    (sum, log) => sum + (parseInt(log.durationMinutes, 10) || 25),
    0
  );

  // Group by subject
  const subjectMap = {};
  focusLogs.forEach((log) => {
    const sid = log.subjectId || "general";
    if (!subjectMap[sid]) {
      let sName = "General Study";
      let sColor = "var(--primary-500)";
      if (sid !== "general" && Array.isArray(subjects)) {
        const found = subjects.find((s) => s.id === sid);
        if (found) {
          sName = found.code || found.name;
          if (found.color === "cs") sColor = "var(--primary-600)";
          else if (found.color === "math") sColor = "var(--sky-500)";
          else if (found.color === "psych") sColor = "var(--purple-500)";
          else if (found.color === "physics") sColor = "var(--amber-500)";
        }
      }
      subjectMap[sid] = { name: sName, minutes: 0, sessions: 0, color: sColor };
    }
    subjectMap[sid].minutes += parseInt(log.durationMinutes, 10) || 25;
    subjectMap[sid].sessions++;
  });

  const subjectList = Object.values(subjectMap).sort((a, b) => b.minutes - a.minutes);

  container.innerHTML = subjectList
    .map((s) => {
      const pct = totalMinutes > 0 ? Math.round((s.minutes / totalMinutes) * 100) : 0;
      const hours = (s.minutes / 60).toFixed(1);
      return `
      <div class="breakdown-row">
        <div class="breakdown-row-meta">
          <div class="breakdown-label-wrap">
            <span>${escapeHtml(s.name)}</span>
          </div>
          <div class="breakdown-stat-wrap">
            <span class="highlight">${s.minutes} mins</span> (${hours}h • ${pct}%)
          </div>
        </div>
        <div class="breakdown-bar-track">
          <div class="breakdown-bar-fill" style="width: ${pct}%; background: ${s.color};"></div>
        </div>
      </div>
    `;
    })
    .join("");
}

// ============================================================================
// 13. Global Search & Smart Deadline Alerts System
// ============================================================================

/**
 * Initializes the Deadline Alerts system (Bell, Popover, and Dashboard Panel)
 */
function initDeadlineAlertsFeature() {
  renderDeadlineAlerts();

  const bellBtn = document.getElementById("deadlineAlertsBellBtn");
  const mobileAlertsBtn = document.getElementById("mobileAlertsBtn");
  const popover = document.getElementById("deadlineAlertsPopover");
  const popoverTabs = document.getElementById("alertsFilterTabs");
  const dashFilters = document.getElementById("dashboardDeadlinesFilters");
  const popoverList = document.getElementById("deadlineAlertsList");
  const dashList = document.getElementById("dashboardDeadlinesList");
  const viewAllLink = document.getElementById("alertsViewAllTasksLink");

  // Toggle popover on desktop bell click
  if (bellBtn && popover) {
    bellBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const isExpanded = bellBtn.getAttribute("aria-expanded") === "true";
      toggleDeadlinePopover(!isExpanded);
    });
  }

  // Toggle popover on mobile bell click
  if (mobileAlertsBtn && popover) {
    mobileAlertsBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const isExpanded = popover.style.display !== "none";
      toggleDeadlinePopover(!isExpanded);
    });
  }

  // Close button inside popover header
  const closeAlertsBtn = document.getElementById("closeAlertsPopoverBtn");
  const alertsBackdrop = document.getElementById("alertsBackdrop");
  if (closeAlertsBtn) closeAlertsBtn.addEventListener("click", () => toggleDeadlinePopover(false));
  if (alertsBackdrop) alertsBackdrop.addEventListener("click", () => toggleDeadlinePopover(false));

  // Popover filter tabs
  if (popoverTabs) {
    popoverTabs.addEventListener("click", (e) => {
      const tab = e.target.closest(".alerts-filter-tab");
      if (!tab) return;
      currentDeadlinePopoverFilter = tab.getAttribute("data-filter") || "all";
      popoverTabs.querySelectorAll(".alerts-filter-tab").forEach(t => t.classList.remove("active"));
      tab.classList.add("active");
      renderDeadlineAlerts(currentDeadlinePopoverFilter, currentDashboardDeadlinesFilter);
    });
  }

  // Dashboard filter tabs
  if (dashFilters) {
    dashFilters.addEventListener("click", (e) => {
      const pill = e.target.closest(".deadlines-filter-pill");
      if (!pill) return;
      currentDashboardDeadlinesFilter = pill.getAttribute("data-filter") || "all";
      dashFilters.querySelectorAll(".deadlines-filter-pill").forEach(p => p.classList.remove("active"));
      pill.classList.add("active");
      renderDeadlineAlerts(currentDeadlinePopoverFilter, currentDashboardDeadlinesFilter);
    });
  }

  // Delegate task clicks & checkboxes in popover
  if (popoverList) {
    popoverList.addEventListener("click", (e) => {
      const chk = e.target.closest(".alert-task-checkbox");
      if (chk) {
        const taskId = chk.getAttribute("data-id");
        if (taskId) {
          handleToggleTaskComplete(taskId);
        }
        return;
      }

      const navTitle = e.target.closest("[data-nav-task]");
      if (navTitle) {
        const taskId = navTitle.getAttribute("data-nav-task");
        toggleDeadlinePopover(false);
        navigateToTaskItem(taskId);
      }
    });
  }

  // Delegate task clicks & checkboxes in dashboard deadlines panel
  if (dashList) {
    dashList.addEventListener("click", (e) => {
      const chk = e.target.closest(".deadline-task-checkbox, .task-checkbox");
      if (chk) {
        const taskId = chk.getAttribute("data-id");
        if (taskId) {
          handleToggleTaskComplete(taskId);
        }
        return;
      }

      const navItem = e.target.closest("[data-nav-task]");
      if (navItem) {
        const taskId = navItem.getAttribute("data-nav-task");
        navigateToTaskItem(taskId);
      }
    });
  }

  // View all tasks link in popover footer
  if (viewAllLink) {
    viewAllLink.addEventListener("click", (e) => {
      e.preventDefault();
      toggleDeadlinePopover(false);
      switchView("tasks");
    });
  }

  // Close popover when clicking outside
  document.addEventListener("click", (e) => {
    if (popover && popover.style.display !== "none") {
      if (!popover.contains(e.target) && (!bellBtn || !bellBtn.contains(e.target)) && (!mobileAlertsBtn || !mobileAlertsBtn.contains(e.target))) {
        toggleDeadlinePopover(false);
      }
    }
  });

  // Escape key closes popover
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (popover && popover.style.display !== "none") {
        toggleDeadlinePopover(false);
      }
    }
  });
}

function toggleDeadlinePopover(show) {
  const popover = document.getElementById("deadlineAlertsPopover");
  const bellBtn = document.getElementById("deadlineAlertsBellBtn");
  const backdrop = document.getElementById("alertsBackdrop");
  if (!popover) return;

  if (show) {
    popover.style.display = "block";
    if (backdrop) {
      backdrop.style.display = window.innerWidth <= 992 ? "block" : "none";
    }
    if (bellBtn) bellBtn.setAttribute("aria-expanded", "true");
    renderDeadlineAlerts(currentDeadlinePopoverFilter, currentDashboardDeadlinesFilter);
  } else {
    popover.style.display = "none";
    if (backdrop) backdrop.style.display = "none";
    if (bellBtn) bellBtn.setAttribute("aria-expanded", "false");
  }
}

/**
 * Navigate to a specific task in Tasks view and highlight it
 */
function navigateToTaskItem(taskId) {
  if (!taskId) return;
  // Reset task manager filters so the target task is guaranteed to be rendered
  taskFilters.search = "";
  taskFilters.subject = "all";
  taskFilters.priority = "all";
  taskFilters.status = "all";
  const searchInput = document.getElementById("taskSearchInput");
  if (searchInput) searchInput.value = "";
  const filterSubj = document.getElementById("taskFilterSubject");
  if (filterSubj) filterSubj.value = "all";
  const filterPrio = document.getElementById("taskFilterPriority");
  if (filterPrio) filterPrio.value = "all";
  const filterStat = document.getElementById("taskFilterStatus");
  if (filterStat) filterStat.value = "all";

  switchView("tasks");
  renderTasks();
  setTimeout(() => {
    const item = document.querySelector(`.task-manager-item[data-id="${taskId}"]`);
    if (item) {
      item.scrollIntoView({ behavior: "smooth", block: "center" });
      item.classList.add("highlight-pulse");
      setTimeout(() => item.classList.remove("highlight-pulse"), 2500);
    }
  }, 100);
}

/**
 * Render Deadline Alerts in Topbar Bell, Popover, and Dashboard Panel
 */
function renderDeadlineAlerts(popoverFilter = currentDeadlinePopoverFilter, dashFilter = currentDashboardDeadlinesFilter) {
  currentDeadlinePopoverFilter = popoverFilter;
  currentDashboardDeadlinesFilter = dashFilter;

  const bellCountBadge = document.getElementById("deadlineAlertsCountBadge");
  const mobileCountBadge = document.getElementById("mobileAlertsCountBadge");
  const bellBtn = document.getElementById("deadlineAlertsBellBtn");
  const mobileBellBtn = document.getElementById("mobileAlertsBtn");
  const popoverSummaryBadge = document.getElementById("deadlineAlertsSummaryBadge");
  const popoverList = document.getElementById("deadlineAlertsList");

  // Tab count elements in Popover
  const tabCountOverdue = document.getElementById("tabCountOverdue");
  const tabCountToday = document.getElementById("tabCountToday");
  const tabCountTomorrow = document.getElementById("tabCountTomorrow");
  const tabCountUpcoming = document.getElementById("tabCountUpcoming");

  // Dashboard deadlines panel elements
  const dashBadge = document.getElementById("dashboardDeadlinesBadge");
  const dashCountOverdue = document.getElementById("dashCountOverdue");
  const dashCountToday = document.getElementById("dashCountToday");
  const dashCountTomorrow = document.getElementById("dashCountTomorrow");
  const dashCountUpcoming = document.getElementById("dashCountUpcoming");
  const dashList = document.getElementById("dashboardDeadlinesList");

  // Filter only uncompleted tasks
  const activeTasks = (tasks || []).filter(t => !t.completed);

  // Group and count
  const overdueTasks = [];
  const todayTasks = [];
  const tomorrowTasks = [];
  const upcomingTasks = [];

  activeTasks.forEach((task) => {
    const deadline = getTaskDeadlineCategory(task);
    if (deadline.status === "overdue") overdueTasks.push({ task, deadline });
    else if (deadline.status === "due_today") todayTasks.push({ task, deadline });
    else if (deadline.status === "due_tomorrow") tomorrowTasks.push({ task, deadline });
    else upcomingTasks.push({ task, deadline });
  });

  const totalActive = activeTasks.length;
  const overdueLen = overdueTasks.length;
  const todayLen = todayTasks.length;
  const tomorrowLen = tomorrowTasks.length;
  const upcomingLen = upcomingTasks.length;

  // 1. Update Bell Badges and visual urgency indicators
  if (bellCountBadge) bellCountBadge.textContent = totalActive;
  if (mobileCountBadge) mobileCountBadge.textContent = totalActive;

  if (bellBtn) {
    bellBtn.classList.remove("has-overdue", "has-due-today", "has-alerts");
    if (overdueLen > 0) {
      bellBtn.classList.add("has-overdue", "has-alerts");
    } else if (todayLen > 0) {
      bellBtn.classList.add("has-due-today", "has-alerts");
    } else if (totalActive > 0) {
      bellBtn.classList.add("has-alerts");
    }
  }

  if (mobileBellBtn) {
    mobileBellBtn.classList.remove("has-overdue", "has-due-today", "has-alerts");
    if (overdueLen > 0) mobileBellBtn.classList.add("has-overdue", "has-alerts");
    else if (todayLen > 0) mobileBellBtn.classList.add("has-due-today", "has-alerts");
  }

  if (bellCountBadge) {
    bellCountBadge.classList.toggle("has-overdue", overdueLen > 0);
    bellCountBadge.classList.toggle("has-due-today", overdueLen === 0 && todayLen > 0);
  }
  if (mobileCountBadge) {
    mobileCountBadge.classList.toggle("has-overdue", overdueLen > 0);
    mobileCountBadge.classList.toggle("has-due-today", overdueLen === 0 && todayLen > 0);
  }

  // 2. Update Popover counts
  if (popoverSummaryBadge) {
    popoverSummaryBadge.textContent = `${totalActive} Active`;
    if (overdueLen > 0) {
      popoverSummaryBadge.classList.add("urgent");
    } else {
      popoverSummaryBadge.classList.remove("urgent");
    }
  }

  if (tabCountOverdue) tabCountOverdue.textContent = overdueLen;
  if (tabCountToday) tabCountToday.textContent = todayLen;
  if (tabCountTomorrow) tabCountTomorrow.textContent = tomorrowLen;
  if (tabCountUpcoming) tabCountUpcoming.textContent = upcomingLen;

  // 3. Update Dashboard Deadlines Panel Counts
  if (dashBadge) dashBadge.textContent = `${totalActive} Deadlines`;
  if (dashCountOverdue) dashCountOverdue.textContent = overdueLen;
  if (dashCountToday) dashCountToday.textContent = todayLen;
  if (dashCountTomorrow) dashCountTomorrow.textContent = tomorrowLen;
  if (dashCountUpcoming) dashCountUpcoming.textContent = upcomingLen;

  // 4. Sorted task list for rendering (Urgency: Overdue -> Today -> Tomorrow -> Upcoming)
  const allCategorizedTasks = [
    ...overdueTasks,
    ...todayTasks,
    ...tomorrowTasks,
    ...upcomingTasks
  ];

  const filterList = (category) => {
    if (category === "overdue") return overdueTasks;
    if (category === "due_today") return todayTasks;
    if (category === "due_tomorrow") return tomorrowTasks;
    if (category === "upcoming") return upcomingTasks;
    return allCategorizedTasks;
  };

  // 5. Render Popover List
  if (popoverList) {
    const popoverTasksToRender = filterList(popoverFilter);
    if (popoverTasksToRender.length === 0) {
      popoverList.innerHTML = `
        <div class="search-empty-state">
          <div class="search-empty-icon">🎉</div>
          <div class="search-empty-title">All caught up!</div>
          <div class="search-empty-desc">No active deadlines matching this filter.</div>
        </div>
      `;
    } else {
      popoverList.innerHTML = popoverTasksToRender.map(({ task, deadline }) => {
        const subj = subjects.find(s => s.id === task.subjectId) || { code: "ACAD", color: "cs" };
        const safeId = escapeHtml(task.id);
        const safeTitle = escapeHtml(task.title);
        const priority = task.priority || "medium";
        const priorityLabel = priority.charAt(0).toUpperCase() + priority.slice(1);

        return `
          <div class="alert-task-item ${deadline.badgeClass}" data-task-id="${safeId}">
            <div class="alert-task-left">
              <input type="checkbox" 
                     class="alert-task-checkbox" 
                     data-id="${safeId}" 
                     aria-label="Mark task ${safeTitle} as completed">
              <div class="alert-task-info">
                <span class="alert-task-title" data-nav-task="${safeId}" title="${safeTitle}" role="button" tabindex="0">${safeTitle}</span>
                <div class="alert-task-meta">
                  <span class="subject-badge ${escapeHtml(subj.color)}">${escapeHtml(subj.code)}</span>
                  <span class="priority-badge ${escapeHtml(priority)}">${escapeHtml(priorityLabel)}</span>
                  <span>• Due ${formatDueDate(task.dueDate)}</span>
                </div>
              </div>
            </div>
            <div class="alert-task-right">
              <span class="status-badge ${deadline.badgeClass}">
                <span aria-hidden="true">${deadline.icon}</span> ${deadline.label}
              </span>
            </div>
          </div>
        `;
      }).join("");
    }
  }

  // 6. Render Dashboard Deadlines Panel List
  if (dashList) {
    const dashTasksToRender = filterList(dashFilter);
    if (dashTasksToRender.length === 0) {
      dashList.innerHTML = `
        <div class="search-empty-state" style="padding: 2.5rem 1rem;">
          <div class="search-empty-icon">🎉</div>
          <div class="search-empty-title">No deadlines found</div>
          <div class="search-empty-desc">Great job! There are no tasks matching your selected deadline filter.</div>
        </div>
      `;
    } else {
      dashList.innerHTML = dashTasksToRender.map(({ task, deadline }) => {
        const subj = subjects.find(s => s.id === task.subjectId) || { code: "ACAD", color: "cs" };
        const safeId = escapeHtml(task.id);
        const safeTitle = escapeHtml(task.title);
        const priority = task.priority || "medium";
        const priorityLabel = priority.charAt(0).toUpperCase() + priority.slice(1);

        return `
          <div class="deadline-item alert-task-item ${deadline.badgeClass}" data-task-id="${safeId}">
            <div class="alert-task-left">
              <input type="checkbox" 
                     class="task-checkbox deadline-task-checkbox" 
                     data-id="${safeId}" 
                     aria-label="Mark task ${safeTitle} as completed">
              <div class="alert-task-info">
                <span class="alert-task-title" data-nav-task="${safeId}" title="${safeTitle}" role="button" tabindex="0">${safeTitle}</span>
                <div class="alert-task-meta">
                  <span class="subject-badge ${escapeHtml(subj.color)}">${escapeHtml(subj.code)}</span>
                  <span class="priority-badge ${escapeHtml(priority)}">${escapeHtml(priorityLabel)}</span>
                  <span>• Due ${formatDueDate(task.dueDate)}</span>
                </div>
              </div>
            </div>
            <div class="alert-task-right">
              <span class="status-badge ${deadline.badgeClass}">
                <span aria-hidden="true">${deadline.icon}</span> ${deadline.label}
              </span>
            </div>
          </div>
        `;
      }).join("");
    }
  }
}

/**
 * Initializes the Global Search Engine and Command Palette Modal
 */
function initGlobalSearchFeature() {
  const openTriggerBtn = document.getElementById("openGlobalSearchBtn");
  const mobileSearchBtn = document.getElementById("mobileSearchBtn");
  const closeBtn = document.getElementById("closeGlobalSearchModalBtn");
  const backdrop = document.getElementById("globalSearchModalBackdrop");
  const input = document.getElementById("globalSearchInput");
  const clearBtn = document.getElementById("clearGlobalSearchBtn");
  const filtersBar = document.getElementById("globalSearchFilterPills");
  const resultsContainer = document.getElementById("globalSearchResults");

  // Open modal triggers
  if (openTriggerBtn) {
    openTriggerBtn.addEventListener("click", () => openGlobalSearchModal());
  }
  if (mobileSearchBtn) {
    mobileSearchBtn.addEventListener("click", () => openGlobalSearchModal());
  }

  // Close modal button & backdrop
  if (closeBtn) {
    closeBtn.addEventListener("click", () => closeGlobalSearchModal());
  }
  if (backdrop) {
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) {
        closeGlobalSearchModal();
      }
    });
  }

  // Clear search input button
  if (clearBtn && input) {
    clearBtn.addEventListener("click", () => {
      input.value = "";
      input.focus();
      triggerGlobalSearch();
    });
  }

  // Search input typing handler
  if (input) {
    input.addEventListener("input", () => {
      currentSelectedSearchResultIndex = -1;
      triggerGlobalSearch();
    });

    // Keyboard navigation inside input
    input.addEventListener("keydown", (e) => {
      const resultItems = resultsContainer ? resultsContainer.querySelectorAll(".search-result-item") : [];
      if (resultItems.length === 0) return;

      if (e.key === "ArrowDown") {
        e.preventDefault();
        currentSelectedSearchResultIndex = (currentSelectedSearchResultIndex + 1) % resultItems.length;
        updateSelectedSearchResult(resultItems);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        currentSelectedSearchResultIndex = (currentSelectedSearchResultIndex - 1 + resultItems.length) % resultItems.length;
        updateSelectedSearchResult(resultItems);
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (currentSelectedSearchResultIndex >= 0 && currentSelectedSearchResultIndex < resultItems.length) {
          resultItems[currentSelectedSearchResultIndex].click();
        } else if (resultItems.length > 0) {
          resultItems[0].click();
        }
      }
    });
  }

  // Category filter tabs
  if (filtersBar) {
    filtersBar.addEventListener("click", (e) => {
      const pill = e.target.closest(".search-filter-pill");
      if (!pill) return;
      currentGlobalSearchCategory = pill.getAttribute("data-category") || "all";
      filtersBar.querySelectorAll(".search-filter-pill").forEach(p => {
        p.classList.remove("active");
        p.setAttribute("aria-selected", "false");
      });
      pill.classList.add("active");
      pill.setAttribute("aria-selected", "true");
      triggerGlobalSearch();
    });
  }

  // Click on search result item
  if (resultsContainer) {
    resultsContainer.addEventListener("click", (e) => {
      const item = e.target.closest(".search-result-item");
      if (!item) return;

      const type = item.getAttribute("data-type");
      const id = item.getAttribute("data-id");

      closeGlobalSearchModal();

      if (type === "task") {
        navigateToTaskItem(id);
      } else if (type === "subject") {
        navigateToSubjectItem(id);
      } else if (type === "session") {
        navigateToSessionItem(id);
      }
    });
  }

  // Global Ctrl+K / Cmd+K and Escape shortcuts
  document.addEventListener("keydown", (e) => {
    // Ctrl+K or Cmd+K
    if ((e.ctrlKey || e.metaKey) && (e.key === "k" || e.key === "K")) {
      e.preventDefault();
      const backdropEl = document.getElementById("globalSearchModalBackdrop");
      if (backdropEl && backdropEl.classList.contains("active")) {
        closeGlobalSearchModal();
      } else {
        openGlobalSearchModal();
      }
    } else if (e.key === "Escape") {
      const backdropEl = document.getElementById("globalSearchModalBackdrop");
      if (backdropEl && backdropEl.classList.contains("active")) {
        closeGlobalSearchModal();
      }
    }
  });
}

function updateSelectedSearchResult(resultItems) {
  resultItems.forEach((item, idx) => {
    if (idx === currentSelectedSearchResultIndex) {
      item.classList.add("selected");
      item.scrollIntoView({ block: "nearest" });
    } else {
      item.classList.remove("selected");
    }
  });
}

function triggerGlobalSearch() {
  const input = document.getElementById("globalSearchInput");
  const query = input ? input.value : "";
  const results = performGlobalSearch(query, currentGlobalSearchCategory);
  renderGlobalSearchResults(results, query, currentGlobalSearchCategory);
}

function openGlobalSearchModal() {
  const backdrop = document.getElementById("globalSearchModalBackdrop");
  const input = document.getElementById("globalSearchInput");
  if (!backdrop) return;

  backdrop.classList.add("active");
  backdrop.setAttribute("aria-hidden", "false");

  currentGlobalSearchCategory = "all";
  currentSelectedSearchResultIndex = -1;

  const filtersBar = document.getElementById("globalSearchFilterPills");
  if (filtersBar) {
    filtersBar.querySelectorAll(".search-filter-pill").forEach(p => {
      const isAll = p.getAttribute("data-category") === "all";
      p.classList.toggle("active", isAll);
      p.setAttribute("aria-selected", isAll ? "true" : "false");
    });
  }

  if (input) {
    input.value = "";
    setTimeout(() => input.focus(), 60);
  }

  triggerGlobalSearch();
}

function closeGlobalSearchModal() {
  const backdrop = document.getElementById("globalSearchModalBackdrop");
  if (!backdrop) return;
  backdrop.classList.remove("active");
  backdrop.setAttribute("aria-hidden", "true");
}

function navigateToSubjectItem(subjectId) {
  if (!subjectId) return;
  switchView("subjects");
  setTimeout(() => {
    const card = document.querySelector(`.subject-card[data-id="${subjectId}"]`);
    if (card) {
      card.scrollIntoView({ behavior: "smooth", block: "center" });
      card.classList.add("highlight-pulse");
      setTimeout(() => card.classList.remove("highlight-pulse"), 2500);
    }
  }, 100);
}

function navigateToSessionItem(sessionId) {
  if (!sessionId) return;
  switchView("planner");
  const session = (sessions || []).find(s => s.id === sessionId);
  if (session && session.date) {
    const todayMonday = getMondayOfWeek(new Date(), 0);
    const todayMondayStr = formatISODate(todayMonday);
    const daysDiff = (typeof StudyFlowStorage !== "undefined" && typeof StudyFlowStorage.getDaysBetween === "function")
      ? StudyFlowStorage.getDaysBetween(todayMondayStr, session.date)
      : Math.round((new Date(session.date) - todayMonday) / (86400000));
    currentWeekOffset = Math.floor(daysDiff / 7);
    renderWeeklyPlanner();
  }
  setTimeout(() => {
    const sessEl = document.querySelector(`.planner-session-card[data-session-id="${sessionId}"], [data-session-id="${sessionId}"], [data-id="${sessionId}"]`);
    if (sessEl) {
      sessEl.scrollIntoView({ behavior: "smooth", block: "center" });
      sessEl.classList.add("highlight-pulse");
      setTimeout(() => sessEl.classList.remove("highlight-pulse"), 2500);
    }
  }, 120);
}

/**
 * Searches across Tasks, Subjects, and Study Planner Sessions dynamically.
 */
function performGlobalSearch(query = "", category = "all") {
  const cleanQuery = (query || "").trim().toLowerCase();

  if (!cleanQuery) {
    return {
      query: "",
      category,
      tasks: [],
      subjects: [],
      sessions: [],
      counts: {
        all: 0,
        tasks: 0,
        subjects: 0,
        sessions: 0
      }
    };
  }

  // 1. Search Tasks (title, notes, priority, dueDate, subject name & code)
  const matchedTasks = (tasks || []).filter((task) => {
    const titleMatch = (task.title || "").toLowerCase().includes(cleanQuery);
    const notesMatch = (task.notes || "").toLowerCase().includes(cleanQuery);
    const priorityMatch = (task.priority || "").toLowerCase().includes(cleanQuery);
    const dueDateMatch = (task.dueDate || "").toLowerCase().includes(cleanQuery);

    const subj = (subjects || []).find(s => s.id === task.subjectId);
    const subjNameMatch = subj ? (subj.name || "").toLowerCase().includes(cleanQuery) : false;
    const subjCodeMatch = subj ? (subj.code || "").toLowerCase().includes(cleanQuery) : false;

    return titleMatch || notesMatch || priorityMatch || dueDateMatch || subjNameMatch || subjCodeMatch;
  });

  // 2. Search Subjects (name, code, description)
  const matchedSubjects = (subjects || []).filter((subj) => {
    const nameMatch = (subj.name || "").toLowerCase().includes(cleanQuery);
    const codeMatch = (subj.code || "").toLowerCase().includes(cleanQuery);
    const descMatch = (subj.description || "").toLowerCase().includes(cleanQuery);
    return nameMatch || codeMatch || descMatch;
  });

  // 3. Search Planner Sessions (title, notes, date, startTime, subject name & code)
  const matchedSessions = (sessions || []).filter((sess) => {
    const titleMatch = (sess.title || "").toLowerCase().includes(cleanQuery);
    const notesMatch = (sess.notes || "").toLowerCase().includes(cleanQuery);
    const dateMatch = (sess.date || "").toLowerCase().includes(cleanQuery);
    const timeMatch = (sess.startTime || "").toLowerCase().includes(cleanQuery);

    const subj = (subjects || []).find(s => s.id === sess.subjectId);
    const subjNameMatch = subj ? (subj.name || "").toLowerCase().includes(cleanQuery) : false;
    const subjCodeMatch = subj ? (subj.code || "").toLowerCase().includes(cleanQuery) : false;

    return titleMatch || notesMatch || dateMatch || timeMatch || subjNameMatch || subjCodeMatch;
  });

  const counts = {
    all: matchedTasks.length + matchedSubjects.length + matchedSessions.length,
    tasks: matchedTasks.length,
    subjects: matchedSubjects.length,
    sessions: matchedSessions.length
  };

  return {
    query: cleanQuery,
    category,
    tasks: matchedTasks,
    subjects: matchedSubjects,
    sessions: matchedSessions,
    counts
  };
}

/**
 * Escapes regex special characters and highlights matching terms in a string
 */
function highlightSearchMatch(text, query) {
  if (!text) return "";
  const safeText = escapeHtml(String(text));
  if (!query) return safeText;

  const cleanQuery = query.trim();
  if (!cleanQuery) return safeText;

  const escapedQuery = cleanQuery.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`(${escapedQuery})`, "gi");
  return safeText.replace(regex, '<mark class="result-highlight">$1</mark>');
}

/**
 * Render dynamic search results to the DOM
 */
function renderGlobalSearchResults(results, query, category = "all") {
  const container = document.getElementById("globalSearchResults");
  const countAll = document.getElementById("searchFilterCountAll");
  const countTasks = document.getElementById("searchFilterCountTasks");
  const countSubjects = document.getElementById("searchFilterCountSubjects");
  const countSessions = document.getElementById("searchFilterCountSessions");
  const summaryNote = document.getElementById("searchResultsSummary");
  const clearBtn = document.getElementById("clearGlobalSearchBtn");

  if (clearBtn) {
    clearBtn.style.display = query ? "flex" : "none";
  }

  // Update counts
  if (countAll) countAll.textContent = results.counts.all;
  if (countTasks) countTasks.textContent = results.counts.tasks;
  if (countSubjects) countSubjects.textContent = results.counts.subjects;
  if (countSessions) countSessions.textContent = results.counts.sessions;

  if (!container) return;

  const trimmed = (query || "").trim();
  if (!trimmed) {
    if (summaryNote) summaryNote.textContent = "Type to search across StudyFlow";
    container.innerHTML = `
      <div class="search-empty-state">
        <div class="search-empty-icon">🔍</div>
        <div class="search-empty-title">Search StudyFlow</div>
        <div class="search-empty-desc">Quickly find coursework tasks, enrolled subjects, and study planner sessions.</div>
      </div>
    `;
    return;
  }

  const categoryCount = (category === "all") ? results.counts.all : (results.counts[category] || 0);

  if (summaryNote) {
    const scopeLabel = category === "all" ? "across all categories" : `in ${category}`;
    summaryNote.textContent = categoryCount === 1
      ? `Found 1 result ${scopeLabel}`
      : `Found ${categoryCount} results ${scopeLabel}`;
  }

  if (categoryCount === 0) {
    container.innerHTML = `
      <div class="search-empty-state">
        <div class="search-empty-icon">🔎</div>
        <div class="search-empty-title">No matching results</div>
        <div class="search-empty-desc">We couldn't find anything matching "${escapeHtml(trimmed)}" in ${category === "all" ? "StudyFlow" : category}. Try a different search term.</div>
      </div>
    `;
    return;
  }

  let html = "";

  // 1. Tasks Section
  if ((category === "all" || category === "tasks") && results.tasks.length > 0) {
    html += `<div class="search-group-header">Tasks (${results.tasks.length})</div>`;
    html += results.tasks.map((task) => {
      const subj = (subjects || []).find(s => s.id === task.subjectId) || { code: "ACAD", color: "cs" };
      const deadline = getTaskDeadlineCategory(task);
      const highlightedTitle = highlightSearchMatch(task.title, trimmed);
      const highlightedNotes = task.notes ? highlightSearchMatch(task.notes, trimmed) : "";
      const statusIcon = task.completed ? "✓" : deadline.icon;
      const statusLabel = task.completed ? "Completed" : deadline.label;
      const badgeCls = task.completed ? "completed" : deadline.badgeClass;
      const priorityLabel = (task.priority || "medium").toUpperCase();

      return `
        <div class="search-result-item" data-type="task" data-id="${escapeHtml(task.id)}" tabindex="0" role="option">
          <div class="result-item-left">
            <div class="result-icon-box tasks" aria-hidden="true">📝</div>
            <div class="result-content">
              <div class="result-title">${highlightedTitle}</div>
              <div class="result-sub">
                <span class="subject-badge ${escapeHtml(subj.color)}">${escapeHtml(subj.code)}</span>
                <span class="status-badge ${badgeCls}">
                  <span aria-hidden="true">${statusIcon}</span> ${statusLabel}
                </span>
                <span>• Due ${formatDueDate(task.dueDate)}</span>
                ${highlightedNotes ? `<span class="result-notes-snippet">• ${highlightedNotes}</span>` : ""}
              </div>
            </div>
          </div>
          <div class="result-item-right">
            <span class="priority-badge ${escapeHtml(task.priority || 'medium')}">${escapeHtml(priorityLabel)}</span>
          </div>
        </div>
      `;
    }).join("");
  }

  // 2. Subjects Section
  if ((category === "all" || category === "subjects") && results.subjects.length > 0) {
    html += `<div class="search-group-header">Subjects (${results.subjects.length})</div>`;
    html += results.subjects.map((subj) => {
      const highlightedName = highlightSearchMatch(subj.name, trimmed);
      const highlightedCode = highlightSearchMatch(subj.code, trimmed);
      const highlightedDesc = subj.description ? highlightSearchMatch(subj.description, trimmed) : "";

      return `
        <div class="search-result-item" data-type="subject" data-id="${escapeHtml(subj.id)}" tabindex="0" role="option">
          <div class="result-item-left">
            <div class="result-icon-box subjects" aria-hidden="true">📚</div>
            <div class="result-content">
              <div class="result-title">
                ${highlightedName} 
                <span class="subject-badge ${escapeHtml(subj.color)}">${highlightedCode}</span>
              </div>
              <div class="result-sub">${highlightedDesc || `${subj.completedTasks || 0} completed tasks`}</div>
            </div>
          </div>
          <div class="result-item-right">
            <span class="result-badge">${subj.progress || 0}% progress</span>
          </div>
        </div>
      `;
    }).join("");
  }

  // 3. Planner Sessions Section
  if ((category === "all" || category === "sessions") && results.sessions.length > 0) {
    html += `<div class="search-group-header">Study Planner Sessions (${results.sessions.length})</div>`;
    html += results.sessions.map((sess) => {
      const subj = (subjects || []).find(s => s.id === sess.subjectId) || { code: "ACAD", color: "cs" };
      const highlightedTitle = highlightSearchMatch(sess.title, trimmed);
      const highlightedNotes = sess.notes ? highlightSearchMatch(sess.notes, trimmed) : "";

      return `
        <div class="search-result-item" data-type="session" data-id="${escapeHtml(sess.id)}" tabindex="0" role="option">
          <div class="result-item-left">
            <div class="result-icon-box sessions" aria-hidden="true">📅</div>
            <div class="result-content">
              <div class="result-title">${highlightedTitle}</div>
              <div class="result-sub">
                <span class="subject-badge ${escapeHtml(subj.color)}">${escapeHtml(subj.code)}</span>
                <span>• ${sess.date} at ${formatTime12Hour(sess.startTime)} (${sess.duration}m)</span>
                ${highlightedNotes ? `<span class="result-notes-snippet">• ${highlightedNotes}</span>` : ""}
              </div>
            </div>
          </div>
          <div class="result-item-right">
            <span class="result-badge">${sess.duration} mins</span>
          </div>
        </div>
      `;
    }).join("");
  }

  container.innerHTML = html;
}

// ============================================================================
// 14. Settings & Preferences Feature (Profile, Theme, App Info, Data Reset)
// ============================================================================

/**
 * Returns initials from a full name (e.g. "Alex Morgan" -> "AM")
 */
function getUserInitials(name) {
  if (!name || typeof name !== "string") return "AM";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "AM";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/**
 * Returns first name for friendly greeting (e.g. "Alex Morgan" -> "Alex")
 */
function getFirstName(fullName) {
  if (!fullName || typeof fullName !== "string") return "Alex";
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  return parts[0] || "Alex";
}

/**
 * Synchronizes user name, role, and avatar initials across the entire UI
 */
function updateUserIdentityUI(name, role) {
  const safeName = (name && name.trim()) ? name.trim() : "Alex Morgan";
  const safeRole = (role && role.trim()) ? role.trim() : "Computer Science • Year 2";
  const initials = getUserInitials(safeName);
  const firstName = getFirstName(safeName);

  // 1. Sidebar Profile Footer
  const sidebarUserName = document.getElementById("sidebarUserName");
  if (sidebarUserName) sidebarUserName.textContent = safeName;

  const sidebarUserRole = document.getElementById("sidebarUserRole");
  if (sidebarUserRole) sidebarUserRole.textContent = safeRole;

  const sidebarUserAvatar = document.getElementById("sidebarUserAvatar");
  if (sidebarUserAvatar) sidebarUserAvatar.textContent = initials;

  // 2. Mobile Topbar
  const mobileUserAvatar = document.getElementById("mobileUserAvatar");
  if (mobileUserAvatar) mobileUserAvatar.textContent = initials;

  // 3. Dashboard Welcome Header Greeting
  const studentGreeting = document.getElementById("studentGreeting");
  if (studentGreeting) {
    studentGreeting.textContent = `Welcome back, ${firstName}! 👋`;
  }

  // 4. Settings Card Preview Box
  const settingsPreviewName = document.getElementById("settingsPreviewName");
  if (settingsPreviewName) settingsPreviewName.textContent = safeName;

  const settingsPreviewRole = document.getElementById("settingsPreviewRole");
  if (settingsPreviewRole) settingsPreviewRole.textContent = safeRole;

  const settingsAvatarPreview = document.getElementById("settingsAvatarPreview");
  if (settingsAvatarPreview) settingsAvatarPreview.textContent = initials;
}

/**
 * Applies a theme mode ("light" | "dark" | "system") to the application
 */
function applyTheme(theme) {
  currentTheme = ["light", "dark", "system"].includes(theme) ? theme : "light";

  if (typeof StudyFlowStorage !== "undefined") {
    StudyFlowStorage.saveTheme(currentTheme);
  } else {
    try {
      localStorage.setItem("studyflow_theme", currentTheme);
    } catch (e) {}
  }

  let effectiveTheme = currentTheme;
  if (currentTheme === "system") {
    const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    effectiveTheme = prefersDark ? "dark" : "light";
  }

  document.documentElement.setAttribute("data-theme", effectiveTheme);
  document.documentElement.setAttribute("data-theme-setting", currentTheme);

  updateThemeSelectionUI(currentTheme);
}

/**
 * Applies an accent color palette to the application
 */
function applyThemeAccent(accent) {
  const validAccents = ["cs", "math", "emerald", "psych", "rose", "physics"];
  currentThemeAccent = validAccents.includes(accent) ? accent : "cs";

  if (typeof StudyFlowStorage !== "undefined") {
    StudyFlowStorage.saveThemeAccent(currentThemeAccent);
  } else {
    try {
      localStorage.setItem("studyflow_theme_accent", currentThemeAccent);
    } catch (e) {}
  }

  document.documentElement.setAttribute("data-accent", currentThemeAccent);
  updateThemeAccentUI(currentThemeAccent);
}

/**
 * Updates the theme radio cards UI selection states
 */
function updateThemeSelectionUI(selectedTheme) {
  const radioInputs = document.querySelectorAll('input[name="themeMode"]');
  radioInputs.forEach((input) => {
    input.checked = (input.value === selectedTheme);
  });

  const cards = document.querySelectorAll(".theme-option-card");
  cards.forEach((card) => {
    const radio = card.querySelector('input[name="themeMode"]');
    if (radio && radio.value === selectedTheme) {
      card.classList.add("active");
    } else {
      card.classList.remove("active");
    }
  });
}

/**
 * Updates the accent chips UI selection states
 */
function updateThemeAccentUI(selectedAccent) {
  const chips = document.querySelectorAll(".accent-chip-option");
  chips.forEach((chip) => {
    const radio = chip.querySelector('input[name="themeAccent"]');
    const span = chip.querySelector(".accent-chip");
    if (radio && radio.value === selectedAccent) {
      radio.checked = true;
      if (span) span.classList.add("active");
    } else {
      if (span) span.classList.remove("active");
    }
  });
}

/**
 * Helper to show an informational toast notification
 */
function showNotificationToast(title, message, icon = "⚙️") {
  const container = document.getElementById("xpToastContainer");
  if (!container) return;

  const toast = document.createElement("div");
  toast.className = "xp-toast";
  toast.setAttribute("role", "status");
  toast.innerHTML = `
    <div class="toast-icon">${icon}</div>
    <div class="toast-body">
      <span class="toast-title">${escapeHtml(title)}</span>
      <span class="toast-desc">${escapeHtml(message)}</span>
    </div>
  `;
  container.appendChild(toast);

  setTimeout(() => {
    if (toast.parentNode) {
      toast.parentNode.removeChild(toast);
    }
  }, 3200);
}

/**
 * Renders the Settings workspace view and synchronizes all data fields
 */
function renderSettingsPage() {
  // 1. Synchronize Profile input fields
  const userNameInput = document.getElementById("settingsUserNameInput");
  if (userNameInput) userNameInput.value = currentUserName;

  const userRoleInput = document.getElementById("settingsUserRoleInput");
  if (userRoleInput) userRoleInput.value = currentUserRole;

  const errorEl = document.getElementById("settingsUserNameError");
  if (errorEl) errorEl.textContent = "";

  // 2. Synchronize Profile Preview Box
  updateUserIdentityUI(currentUserName, currentUserRole);

  // 3. Synchronize Theme & Accent selectors
  updateThemeSelectionUI(currentTheme);
  updateThemeAccentUI(currentThemeAccent);

  // 4. Update Workspace Diagnostics Stats
  const diagSubjects = document.getElementById("diagSubjectsCount");
  if (diagSubjects) diagSubjects.textContent = subjects.length;

  const diagTasks = document.getElementById("diagTasksCount");
  if (diagTasks) diagTasks.textContent = tasks.length;

  const diagSessions = document.getElementById("diagSessionsCount");
  if (diagSessions) diagSessions.textContent = sessions.length;

  const diagStudyHours = document.getElementById("diagStudyHours");
  if (diagStudyHours) diagStudyHours.textContent = (Number(totalStudyHours) || 0).toFixed(1);

  const diagStreak = document.getElementById("diagStreakCount");
  if (diagStreak) diagStreak.textContent = (streakData && streakData.currentStreak) ? streakData.currentStreak : 0;

  const diagXp = document.getElementById("diagXpCount");
  if (diagXp) diagXp.textContent = totalXp || 0;

  const diagStorageSize = document.getElementById("diagStorageSize");
  if (diagStorageSize && typeof StudyFlowStorage !== "undefined") {
    const diag = StudyFlowStorage.getStorageDiagnostics();
    diagStorageSize.textContent = `~${diag.formattedSize}`;
  }

  // 5. Update Status Pill
  const statusText = document.getElementById("settingsStatusText");
  if (statusText) statusText.textContent = "Local Storage Active";
}

/**
 * Opens the Clear All Data Confirmation Modal
 */
function openClearDataModal() {
  const backdrop = document.getElementById("clearDataModalBackdrop");
  const checkbox = document.getElementById("confirmClearDataCheckbox");
  const confirmBtn = document.getElementById("confirmClearDataBtn");

  if (checkbox) checkbox.checked = false;
  if (confirmBtn) confirmBtn.disabled = true;

  if (backdrop) {
    backdrop.classList.add("active");
    backdrop.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }
}

/**
 * Closes the Clear All Data Confirmation Modal
 */
function closeClearDataModal() {
  const backdrop = document.getElementById("clearDataModalBackdrop");
  if (backdrop) {
    backdrop.classList.remove("active");
    backdrop.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }
}

/**
 * Opens the Reset Application Confirmation Modal
 */
function openResetAppModal() {
  const backdrop = document.getElementById("resetAppModalBackdrop");
  if (backdrop) {
    backdrop.classList.add("active");
    backdrop.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }
}

/**
 * Closes the Reset Application Confirmation Modal
 */
function closeResetAppModal() {
  const backdrop = document.getElementById("resetAppModalBackdrop");
  if (backdrop) {
    backdrop.classList.remove("active");
    backdrop.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }
}

/**
 * Permanently erases all user data across all workspaces after user confirmation
 */
function executeClearAllData() {
  // 1. Stop timer if currently ticking
  if (typeof timerInterval !== "undefined" && timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
  timerIsRunning = false;
  timerRemaining = TIMER_DURATIONS.focus;
  timerMode = "focus";

  // 2. Empty all in-memory datasets
  subjects = [];
  tasks = [];
  sessions = [];
  timerLogs = [];
  totalStudyHours = 0;
  userLevel = 1;
  currentXp = 0;
  totalXp = 0;
  awardedTaskIds = [];
  streakData = {
    currentStreak: 0,
    longestStreak: 0,
    totalStudyDays: 0,
    lastStudyDate: null,
    studyDays: [],
    history: []
  };

  // 3. Clear data from LocalStorage via Storage module
  if (typeof StudyFlowStorage !== "undefined") {
    StudyFlowStorage.clearAllUserData();
  }

  // 4. Close the modal
  closeClearDataModal();

  // 5. Re-render all views and cached lists
  renderSubjects();
  renderTasks();
  renderWeeklyPlanner();
  renderTimerLogs();
  updateTimerDisplay();
  updateDashboardGamificationDisplay();
  updateDashboardStreakDisplay();
  renderDailyMissionCard();
  if (typeof renderDashboardTodayTasks === "function") {
    renderDashboardTodayTasks();
  }
  if (typeof updateDashboardOverallProgress === "function") {
    updateDashboardOverallProgress();
  }

  if (typeof renderDeadlineAlerts === "function") {
    renderDeadlineAlerts();
  }
  if (typeof renderProgressAnalytics === "function") {
    renderProgressAnalytics();
  }

  renderSettingsPage();

  // 6. Notify user
  showNotificationToast("All Data Cleared", "Your StudyFlow records have been wiped clean.", "🗑️");
}

/**
 * Restores the application to factory default sample data after user confirmation
 */
function executeResetApplication() {
  // 1. Stop timer if ticking
  if (typeof timerInterval !== "undefined" && timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
  timerIsRunning = false;
  timerRemaining = TIMER_DURATIONS.focus;
  timerMode = "focus";

  // 2. Restore default datasets
  subjects = JSON.parse(JSON.stringify(DEFAULT_SUBJECTS));
  tasks = JSON.parse(JSON.stringify(DEFAULT_TASKS));
  sessions = (typeof getDefaultSessions === "function") ? getDefaultSessions() : [];
  timerLogs = [];
  totalStudyHours = 18.5;
  userLevel = 3;
  currentXp = 820;
  totalXp = 2820;
  awardedTaskIds = ["task-1", "task-2", "task-3", "task1", "task2", "task3"];
  streakData = {
    currentStreak: 3,
    longestStreak: 5,
    totalStudyDays: 3,
    lastStudyDate: formatISODate(new Date()),
    studyDays: [getRelativeDate(-2), getRelativeDate(-1), getRelativeDate(0)],
    history: []
  };

  currentUserName = "Alex Morgan";
  currentUserRole = "Computer Science • Year 2";

  // 3. Persist restored defaults to storage
  if (typeof StudyFlowStorage !== "undefined") {
    StudyFlowStorage.saveSubjects(subjects);
    StudyFlowStorage.saveTasks(tasks);
    StudyFlowStorage.saveSessions(sessions);
    StudyFlowStorage.saveTimerLogs(timerLogs);
    StudyFlowStorage.saveTotalStudyHours(totalStudyHours);
    StudyFlowStorage.saveGamification({
      level: userLevel,
      currentXp: currentXp,
      totalXp: totalXp,
      xpPerLevel: 1000,
      awardedTaskIds: awardedTaskIds
    });
    StudyFlowStorage.saveStreak(streakData);
    StudyFlowStorage.saveUserName(currentUserName);
    StudyFlowStorage.saveUserRole(currentUserRole);
    StudyFlowStorage.generateDailyMission(formatISODate(new Date()));
  }

  // 4. Update Identity UI
  updateUserIdentityUI(currentUserName, currentUserRole);

  // 5. Close the modal
  closeResetAppModal();

  // 6. Re-render all views
  renderSubjects();
  renderTasks();
  renderWeeklyPlanner();
  renderTimerLogs();
  updateTimerDisplay();
  updateDashboardGamificationDisplay();
  updateDashboardStreakDisplay();
  renderDailyMissionCard();
  if (typeof renderDashboardTodayTasks === "function") {
    renderDashboardTodayTasks();
  }
  if (typeof updateDashboardOverallProgress === "function") {
    updateDashboardOverallProgress();
  }

  if (typeof renderDeadlineAlerts === "function") {
    renderDeadlineAlerts();
  }
  if (typeof renderProgressAnalytics === "function") {
    renderProgressAnalytics();
  }

  renderSettingsPage();

  // 7. Notify user
  showNotificationToast("Application Reset", "Factory demo courses, tasks, and XP restored.", "🔄");
}

/**
 * Initializes all event listeners for the Settings workspace and confirmation modals
 */
function initSettingsFeature() {
  // 1. Initial Identity and Theme Setup
  updateUserIdentityUI(currentUserName, currentUserRole);
  applyTheme(currentTheme);
  applyThemeAccent(currentThemeAccent);

  // 2. Profile Form & Live Preview
  const profileForm = document.getElementById("settingsProfileForm");
  const userNameInput = document.getElementById("settingsUserNameInput");
  const userRoleInput = document.getElementById("settingsUserRoleInput");
  const nameError = document.getElementById("settingsUserNameError");
  const resetProfileBtn = document.getElementById("resetProfileBtn");

  if (userNameInput) {
    userNameInput.addEventListener("input", () => {
      const val = userNameInput.value.trim();
      const previewName = document.getElementById("settingsPreviewName");
      const previewAvatar = document.getElementById("settingsAvatarPreview");
      if (previewName) previewName.textContent = val || "Student Name";
      if (previewAvatar) previewAvatar.textContent = getUserInitials(val || "AM");
      if (nameError) nameError.textContent = "";
    });
  }

  if (userRoleInput) {
    userRoleInput.addEventListener("input", () => {
      const val = userRoleInput.value.trim();
      const previewRole = document.getElementById("settingsPreviewRole");
      if (previewRole) previewRole.textContent = val || "Student";
    });
  }

  if (profileForm) {
    profileForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const newName = userNameInput ? userNameInput.value.trim() : "";
      const newRole = userRoleInput ? userRoleInput.value.trim() : "";

      if (!newName) {
        if (nameError) nameError.textContent = "Please enter your name.";
        if (userNameInput) userNameInput.focus();
        return;
      }

      currentUserName = newName;
      currentUserRole = newRole || "Computer Science • Year 2";

      if (typeof StudyFlowStorage !== "undefined") {
        StudyFlowStorage.saveUserName(currentUserName);
        StudyFlowStorage.saveUserRole(currentUserRole);
      }

      updateUserIdentityUI(currentUserName, currentUserRole);
      showNotificationToast("Profile Saved", `Name updated to "${currentUserName}"`, "👤");
    });
  }

  if (resetProfileBtn) {
    resetProfileBtn.addEventListener("click", () => {
      currentUserName = "Alex Morgan";
      currentUserRole = "Computer Science • Year 2";

      if (typeof StudyFlowStorage !== "undefined") {
        StudyFlowStorage.saveUserName(currentUserName);
        StudyFlowStorage.saveUserRole(currentUserRole);
      }

      if (userNameInput) userNameInput.value = currentUserName;
      if (userRoleInput) userRoleInput.value = currentUserRole;
      if (nameError) nameError.textContent = "";

      updateUserIdentityUI(currentUserName, currentUserRole);
      showNotificationToast("Profile Reset", "Name restored to default (Alex Morgan).", "👤");
    });
  }

  // 3. Theme Mode Radio Change
  const themeRadios = document.querySelectorAll('input[name="themeMode"]');
  themeRadios.forEach((radio) => {
    radio.addEventListener("change", (e) => {
      if (e.target.checked) {
        applyTheme(e.target.value);
        showNotificationToast("Theme Updated", `Switched to ${e.target.value.charAt(0).toUpperCase() + e.target.value.slice(1)} mode.`, "🎨");
      }
    });
  });

  // 4. Accent Palette Radio Change
  const accentRadios = document.querySelectorAll('input[name="themeAccent"]');
  accentRadios.forEach((radio) => {
    radio.addEventListener("change", (e) => {
      if (e.target.checked) {
        applyThemeAccent(e.target.value);
      }
    });
  });

  // 5. System Theme Listener for automatic OS changes
  if (window.matchMedia) {
    try {
      window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
        if (currentTheme === "system") {
          applyTheme("system");
        }
      });
    } catch (e) {}
  }

  // 6. Clear All Data Modal Triggers & Controls
  const openClearDataBtn = document.getElementById("openClearDataModalBtn");
  const cancelClearDataBtn = document.getElementById("cancelClearDataBtn");
  const closeClearDataBtn = document.getElementById("closeClearDataModalBtn");
  const confirmClearDataCheckbox = document.getElementById("confirmClearDataCheckbox");
  const confirmClearDataBtn = document.getElementById("confirmClearDataBtn");
  const clearDataBackdrop = document.getElementById("clearDataModalBackdrop");

  if (openClearDataBtn) {
    openClearDataBtn.addEventListener("click", openClearDataModal);
  }
  if (cancelClearDataBtn) {
    cancelClearDataBtn.addEventListener("click", closeClearDataModal);
  }
  if (closeClearDataBtn) {
    closeClearDataBtn.addEventListener("click", closeClearDataModal);
  }
  if (confirmClearDataCheckbox && confirmClearDataBtn) {
    confirmClearDataCheckbox.addEventListener("change", (e) => {
      confirmClearDataBtn.disabled = !e.target.checked;
    });
  }
  if (confirmClearDataBtn) {
    confirmClearDataBtn.addEventListener("click", () => {
      if (confirmClearDataCheckbox && confirmClearDataCheckbox.checked) {
        executeClearAllData();
      }
    });
  }
  if (clearDataBackdrop) {
    clearDataBackdrop.addEventListener("click", (e) => {
      if (e.target === clearDataBackdrop) {
        closeClearDataModal();
      }
    });
  }

  // 7. Reset Application Modal Triggers & Controls
  const openResetAppBtn = document.getElementById("openResetAppModalBtn");
  const cancelResetAppBtn = document.getElementById("cancelResetAppBtn");
  const closeResetAppBtn = document.getElementById("closeResetAppModalBtn");
  const confirmResetAppBtn = document.getElementById("confirmResetAppBtn");
  const resetAppBackdrop = document.getElementById("resetAppModalBackdrop");

  if (openResetAppBtn) {
    openResetAppBtn.addEventListener("click", openResetAppModal);
  }
  if (cancelResetAppBtn) {
    cancelResetAppBtn.addEventListener("click", closeResetAppModal);
  }
  if (closeResetAppBtn) {
    closeResetAppBtn.addEventListener("click", closeResetAppModal);
  }
  if (confirmResetAppBtn) {
    confirmResetAppBtn.addEventListener("click", executeResetApplication);
  }
  if (resetAppBackdrop) {
    resetAppBackdrop.addEventListener("click", (e) => {
      if (e.target === resetAppBackdrop) {
        closeResetAppModal();
      }
    });
  }

  // 8. Global Escape Key Listener for Modals
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (clearDataBackdrop && clearDataBackdrop.classList.contains("active")) {
        closeClearDataModal();
      }
      if (resetAppBackdrop && resetAppBackdrop.classList.contains("active")) {
        closeResetAppModal();
      }
    }
  });
}

// Expose globally for testing or console inspection
if (typeof window !== "undefined") {
  window.initDailyMissionFeature = initDailyMissionFeature;
  window.renderDailyMissionCard = renderDailyMissionCard;
  window.handleDailyMissionProgress = handleDailyMissionProgress;
  window.initProgressAnalyticsFeature = initProgressAnalyticsFeature;
  window.renderProgressAnalytics = renderProgressAnalytics;
  window.calculateDailyStudyHoursForWeek = calculateDailyStudyHoursForWeek;
  window.renderWeeklyStudyHoursChart = renderWeeklyStudyHoursChart;
  window.renderSubjectProgressList = renderSubjectProgressList;
  window.renderWeeklyStreakTracker = renderWeeklyStreakTracker;
  // Global Search & Deadline Alerts:
  window.getTaskDeadlineCategory = getTaskDeadlineCategory;
  window.renderDeadlineAlerts = renderDeadlineAlerts;
  window.initDeadlineAlertsFeature = initDeadlineAlertsFeature;
  window.toggleDeadlinePopover = toggleDeadlinePopover;
  window.initGlobalSearchFeature = initGlobalSearchFeature;
  window.triggerGlobalSearch = triggerGlobalSearch;
  window.performGlobalSearch = performGlobalSearch;
  window.renderGlobalSearchResults = renderGlobalSearchResults;
  window.highlightSearchMatch = highlightSearchMatch;
  window.openGlobalSearchModal = openGlobalSearchModal;
  window.closeGlobalSearchModal = closeGlobalSearchModal;
  // Settings & Preferences:
  window.initSettingsFeature = initSettingsFeature;
  window.renderSettingsPage = renderSettingsPage;
  window.updateUserIdentityUI = updateUserIdentityUI;
  window.getUserInitials = getUserInitials;
  window.getFirstName = getFirstName;
  window.applyTheme = applyTheme;
  window.applyThemeAccent = applyThemeAccent;
  window.openClearDataModal = openClearDataModal;
  window.closeClearDataModal = closeClearDataModal;
  window.openResetAppModal = openResetAppModal;
  window.closeResetAppModal = closeResetAppModal;
  window.executeClearAllData = executeClearAllData;
  window.executeResetApplication = executeResetApplication;
  window.getSubjects = () => subjects;
  window.getTasks = () => tasks;
  window.getSessions = () => sessions;
  window.getTimerLogs = () => timerLogs;
  window.getTotalStudyHours = () => totalStudyHours;
  window.getCurrentUserName = () => currentUserName;
  window.getCurrentUserRole = () => currentUserRole;
  window.getCurrentTheme = () => currentTheme;
}

// Export for Node/CommonJS test environments if available
if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    initStreakFeature,
    updateDashboardStreakDisplay,
    recordStudyActivity,
    getStreakData: () => streakData,
    setStreakData: (d) => { streakData = d; },
    initDailyMissionFeature,
    renderDailyMissionCard,
    handleDailyMissionProgress,
    getDailyMission: () => dailyMission,
    setDailyMission: (m) => { dailyMission = m; },
    initProgressAnalyticsFeature,
    renderProgressAnalytics,
    calculateDailyStudyHoursForWeek,
    renderWeeklyStudyHoursChart,
    renderSubjectProgressList,
    renderWeeklyStreakTracker,
    getSubjects: () => subjects,
    setSubjects: (s) => { subjects = s; },
    getTasks: () => tasks,
    setTasks: (t) => { tasks = t; },
    getSessions: () => sessions,
    setSessions: (sess) => { sessions = sess; },
    getTimerLogs: () => timerLogs,
    setTimerLogs: (logs) => { timerLogs = logs; },
    getTotalStudyHours: () => totalStudyHours,
    setTotalStudyHours: (h) => { totalStudyHours = h; },
    // Global Search & Deadline Alerts:
    getTaskDeadlineCategory,
    renderDeadlineAlerts,
    initDeadlineAlertsFeature,
    toggleDeadlinePopover,
    initGlobalSearchFeature,
    triggerGlobalSearch,
    performGlobalSearch,
    renderGlobalSearchResults,
    highlightSearchMatch,
    openGlobalSearchModal,
    closeGlobalSearchModal,
    formatDueDate,
    // Settings & Preferences:
    initSettingsFeature,
    renderSettingsPage,
    updateUserIdentityUI,
    getUserInitials,
    getFirstName,
    applyTheme,
    applyThemeAccent,
    openClearDataModal,
    closeClearDataModal,
    openResetAppModal,
    closeResetAppModal,
    executeClearAllData,
    executeResetApplication,
    getRelativeDate,
    getCurrentUserName: () => currentUserName,
    getCurrentTheme: () => currentTheme
  };
}



