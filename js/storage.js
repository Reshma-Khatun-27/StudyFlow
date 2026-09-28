/**
 * StudyFlow — Smart Student Dashboard
 * Persistent Storage Engine (js/storage.js)
 *
 * Provides a resilient, type-safe abstraction over browser LocalStorage.
 * Manages client-side persistence for Subjects, Coursework Tasks, Weekly Study Planner Sessions,
 * Pomodoro Focus Timer State & Logs, Gamification & XP Progression, Habit Streaks,
 * Daily Missions, Student Profile Identity, and Theme Preferences.
 */

const StudyFlowStorage = (() => {
  const KEYS = {
    SUBJECTS: "studyflow_subjects",
    TASKS: "studyflow_tasks",
    SESSIONS: "studyflow_sessions",
    TIMER_LOGS: "studyflow_timer_logs",
    TIMER_STATE: "studyflow_timer_state",
    TOTAL_STUDY_HOURS: "studyflow_total_study_hours",
    GAMIFICATION: "studyflow_gamification",
    STREAK: "studyflow_streak",
    DAILY_MISSION: "studyflow_daily_mission",
    USER_NAME: "studyflow_user_name",
    USER_ROLE: "studyflow_user_role",
    THEME: "studyflow_theme",
    THEME_ACCENT: "studyflow_theme_accent",
    INITIALIZED: "studyflow_initialized"
  };

  /**
   * Check whether LocalStorage is available and accessible in the current environment
   * (e.g., protects against disabled storage or strict private browsing modes)
   */
  function isAvailable() {
    try {
      const testKey = "__sf_storage_test__";
      window.localStorage.setItem(testKey, testKey);
      window.localStorage.removeItem(testKey);
      return true;
    } catch (e) {
      console.warn("StudyFlow: LocalStorage is not accessible. State will be kept in memory.", e);
      return false;
    }
  }

  /**
   * Deep clone helper to prevent accidental mutation of defaults
   */
  function cloneData(data) {
    try {
      return JSON.parse(JSON.stringify(data));
    } catch (e) {
      return Array.isArray(data) ? [...data] : data;
    }
  }

  /**
   * Load enrolled subjects from LocalStorage.
   * Gracefully falls back to default seed subjects if storage is empty or corrupted.
   *
   * @param {Array} defaultSubjects - Default subjects array to seed if storage is empty
   * @returns {Array} List of subject objects
   */
  function loadSubjects(defaultSubjects = []) {
    if (!isAvailable()) {
      return cloneData(defaultSubjects);
    }

    try {
      const raw = window.localStorage.getItem(KEYS.SUBJECTS);
      if (!raw) {
        // First-time visit: seed default subjects and save
        const seeded = cloneData(defaultSubjects);
        saveSubjects(seeded);
        return seeded;
      }

      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed;
      } else {
        console.warn("StudyFlow: Stored subjects data is not an array. Restoring defaults.");
        return cloneData(defaultSubjects);
      }
    } catch (err) {
      console.error("StudyFlow: Failed to parse stored subjects. Restoring defaults.", err);
      return cloneData(defaultSubjects);
    }
  }

  /**
   * Save subjects to LocalStorage.
   *
   * @param {Array} subjects - List of subjects to save
   * @returns {boolean} True if saved successfully, false otherwise
   */
  function saveSubjects(subjects) {
    if (!isAvailable()) return false;

    try {
      if (!Array.isArray(subjects)) {
        console.error("StudyFlow: Cannot save non-array subjects to storage.");
        return false;
      }
      window.localStorage.setItem(KEYS.SUBJECTS, JSON.stringify(subjects));
      return true;
    } catch (err) {
      console.error("StudyFlow: Error saving subjects to LocalStorage (quota exceeded?).", err);
      return false;
    }
  }

  /**
   * Load tasks from LocalStorage.
   * Gracefully falls back to default seed tasks if storage is empty or corrupted.
   *
   * @param {Array} defaultTasks - Default tasks array to seed if storage is empty
   * @returns {Array} List of task objects with preserved completion states
   */
  function loadTasks(defaultTasks = []) {
    if (!isAvailable()) {
      return cloneData(defaultTasks);
    }

    try {
      const raw = window.localStorage.getItem(KEYS.TASKS);
      if (!raw) {
        // First-time visit: seed default tasks and save
        const seeded = cloneData(defaultTasks);
        saveTasks(seeded);
        return seeded;
      }

      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed;
      } else {
        console.warn("StudyFlow: Stored tasks data is not an array. Restoring defaults.");
        return cloneData(defaultTasks);
      }
    } catch (err) {
      console.error("StudyFlow: Failed to parse stored tasks. Restoring defaults.", err);
      return cloneData(defaultTasks);
    }
  }

  /**
   * Save tasks to LocalStorage.
   *
   * @param {Array} tasks - List of tasks to save
   * @returns {boolean} True if saved successfully, false otherwise
   */
  function saveTasks(tasks) {
    if (!isAvailable()) return false;

    try {
      if (!Array.isArray(tasks)) {
        console.error("StudyFlow: Cannot save non-array tasks to storage.");
        return false;
      }
      window.localStorage.setItem(KEYS.TASKS, JSON.stringify(tasks));
      return true;
    } catch (err) {
      console.error("StudyFlow: Error saving tasks to LocalStorage (quota exceeded?).", err);
      return false;
    }
  }

  /**
   * Load weekly study planner sessions from LocalStorage.
   * Gracefully falls back to default seed sessions if storage is empty or corrupted.
   *
   * @param {Array} defaultSessions - Default sessions array to seed if storage is empty
   * @returns {Array} List of session objects
   */
  function loadSessions(defaultSessions = []) {
    if (!isAvailable()) {
      return cloneData(defaultSessions);
    }

    try {
      const raw = window.localStorage.getItem(KEYS.SESSIONS);
      if (!raw) {
        // First-time visit: seed default sessions and save
        const seeded = cloneData(defaultSessions);
        saveSessions(seeded);
        return seeded;
      }

      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed;
      } else {
        console.warn("StudyFlow: Stored sessions data is not an array. Restoring defaults.");
        return cloneData(defaultSessions);
      }
    } catch (err) {
      console.error("StudyFlow: Failed to parse stored sessions. Restoring defaults.", err);
      return cloneData(defaultSessions);
    }
  }

  /**
   * Save study sessions to LocalStorage.
   *
   * @param {Array} sessions - List of sessions to save
   * @returns {boolean} True if saved successfully, false otherwise
   */
  function saveSessions(sessions) {
    if (!isAvailable()) return false;

    try {
      if (!Array.isArray(sessions)) {
        console.error("StudyFlow: Cannot save non-array sessions to storage.");
        return false;
      }
      window.localStorage.setItem(KEYS.SESSIONS, JSON.stringify(sessions));
      return true;
    } catch (err) {
      console.error("StudyFlow: Error saving sessions to LocalStorage (quota exceeded?).", err);
      return false;
    }
  }

  /**
   * Load completed focus timer session logs from LocalStorage.
   *
   * @param {Array} defaultLogs - Default logs if empty
   * @returns {Array} List of completed focus session log objects
   */
  function loadTimerLogs(defaultLogs = []) {
    if (!isAvailable()) return cloneData(defaultLogs);

    try {
      const raw = window.localStorage.getItem(KEYS.TIMER_LOGS);
      if (!raw) return cloneData(defaultLogs);

      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed;
      }
      return cloneData(defaultLogs);
    } catch (err) {
      console.error("StudyFlow: Error parsing timer logs.", err);
      return cloneData(defaultLogs);
    }
  }

  /**
   * Save completed focus timer session logs to LocalStorage.
   *
   * @param {Array} logs - List of completed session log records
   * @returns {boolean} True if saved
   */
  function saveTimerLogs(logs) {
    if (!isAvailable()) return false;
    try {
      if (!Array.isArray(logs)) return false;
      window.localStorage.setItem(KEYS.TIMER_LOGS, JSON.stringify(logs));
      return true;
    } catch (err) {
      console.error("StudyFlow: Error saving timer logs.", err);
      return false;
    }
  }

  /**
   * Load active timer state (for safe page refresh recovery).
   *
   * @param {Object|null} defaultState - Fallback state
   * @returns {Object|null} Persisted timer state
   */
  function loadTimerState(defaultState = null) {
    if (!isAvailable()) return defaultState;
    try {
      const raw = window.localStorage.getItem(KEYS.TIMER_STATE);
      if (!raw) return defaultState;
      const parsed = JSON.parse(raw);
      return (parsed && typeof parsed === "object") ? parsed : defaultState;
    } catch (err) {
      console.error("StudyFlow: Error loading timer state.", err);
      return defaultState;
    }
  }

  /**
   * Save active timer state to LocalStorage.
   *
   * @param {Object} state - Timer state object
   * @returns {boolean} True if saved
   */
  function saveTimerState(state) {
    if (!isAvailable()) return false;
    try {
      if (!state || typeof state !== "object") return false;
      window.localStorage.setItem(KEYS.TIMER_STATE, JSON.stringify(state));
      return true;
    } catch (err) {
      console.error("StudyFlow: Error saving timer state.", err);
      return false;
    }
  }

  /**
   * Load overall accumulated study hours from LocalStorage.
   *
   * @param {number} defaultHours - Baseline study hours (e.g. 18.5)
   * @returns {number} Study hours
   */
  function loadTotalStudyHours(defaultHours = 18.5) {
    if (!isAvailable()) return defaultHours;
    try {
      const raw = window.localStorage.getItem(KEYS.TOTAL_STUDY_HOURS);
      if (raw === null) return defaultHours;
      const parsed = parseFloat(raw);
      return isNaN(parsed) ? defaultHours : parsed;
    } catch (err) {
      console.error("StudyFlow: Error loading total study hours.", err);
      return defaultHours;
    }
  }

  /**
   * Save overall accumulated study hours to LocalStorage.
   *
   * @param {number} hours - Study hours
   * @returns {boolean} True if saved
   */
  function saveTotalStudyHours(hours) {
    if (!isAvailable()) return false;
    try {
      const val = parseFloat(hours);
      if (isNaN(val)) return false;
      window.localStorage.setItem(KEYS.TOTAL_STUDY_HOURS, String(val));
      return true;
    } catch (err) {
      console.error("StudyFlow: Error saving total study hours.", err);
      return false;
    }
  }

  /**
   * Load gamification data (Level, XP, progress, awarded tasks) from LocalStorage.
   * Gracefully falls back to defaults if storage is empty or corrupted.
   *
   * @param {Object} defaultData - Optional defaults object
   * @returns {Object} Gamification state object
   */
  function loadGamification(defaultData = null) {
    const fallback = defaultData || {
      level: 3,
      currentXp: 820,
      totalXp: 2820,
      xpPerLevel: 1000,
      awardedTaskIds: ["task-1", "task-2", "task-3", "task1", "task2", "task3"]
    };

    if (!isAvailable()) {
      return cloneData(fallback);
    }

    try {
      const raw = window.localStorage.getItem(KEYS.GAMIFICATION);
      if (!raw) {
        saveGamification(fallback);
        return cloneData(fallback);
      }

      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        return {
          level: Math.max(1, parseInt(parsed.level, 10) || 1),
          currentXp: Math.max(0, parseInt(parsed.currentXp, 10) || 0),
          totalXp: Math.max(0, parseInt(parsed.totalXp, 10) || 0),
          xpPerLevel: Math.max(100, parseInt(parsed.xpPerLevel, 10) || 1000),
          awardedTaskIds: Array.isArray(parsed.awardedTaskIds) ? parsed.awardedTaskIds : []
        };
      } else {
        console.warn("StudyFlow: Stored gamification data is invalid. Restoring defaults.");
        return cloneData(fallback);
      }
    } catch (err) {
      console.error("StudyFlow: Failed to parse gamification data. Restoring defaults.", err);
      return cloneData(fallback);
    }
  }

  /**
   * Save gamification state to LocalStorage.
   *
   * @param {Object} data - Gamification state object
   * @returns {boolean} True if saved successfully
   */
  function saveGamification(data) {
    if (!isAvailable()) return false;
    try {
      if (!data || typeof data !== "object") return false;
      window.localStorage.setItem(KEYS.GAMIFICATION, JSON.stringify(data));
      return true;
    } catch (err) {
      console.error("StudyFlow: Error saving gamification state.", err);
      return false;
    }
  }

  /**
   * Convenience: load current XP
   */
  function loadXP() {
    const g = loadGamification();
    return g.currentXp;
  }

  /**
   * Convenience: save current XP
   */
  function saveXP(xp) {
    const g = loadGamification();
    g.currentXp = Math.max(0, parseInt(xp, 10) || 0);
    return saveGamification(g);
  }

  /**
   * Convenience: load current level
   */
  function loadLevel() {
    const g = loadGamification();
    return g.level;
  }

  /**
   * Convenience: save current level
   */
  function saveLevel(lvl) {
    const g = loadGamification();
    g.level = Math.max(1, parseInt(lvl, 10) || 1);
    return saveGamification(g);
  }

  /**
   * Helper: Calculate difference in whole calendar days between two YYYY-MM-DD date strings.
   * Uses UTC midnight calculations to eliminate daylight saving time (DST) shifts.
   *
   * @param {string} dateStrA - Start date (YYYY-MM-DD)
   * @param {string} dateStrB - End date (YYYY-MM-DD)
   * @returns {number} Days difference (dateStrB - dateStrA)
   */
  function getDaysBetween(dateStrA, dateStrB) {
    if (!dateStrA || !dateStrB) return 0;
    const [y1, m1, d1] = dateStrA.split("-").map(Number);
    const [y2, m2, d2] = dateStrB.split("-").map(Number);
    const utc1 = Date.UTC(y1, m1 - 1, d1);
    const utc2 = Date.UTC(y2, m2 - 1, d2);
    return Math.round((utc2 - utc1) / 86400000);
  }

  /**
   * Helper: Format Date object to YYYY-MM-DD string in local time.
   *
   * @param {Date} d - Date object
   * @returns {string} YYYY-MM-DD
   */
  function formatISODate(d = new Date()) {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  /**
   * Pure streak calculator based on an array of study dates and an evaluation reference date.
   *
   * Rules:
   * 1. A study day counts only when valid study activity is completed.
   * 2. Multiple sessions on the same day do not create multiple streak days (deduplicated).
   * 3. Consecutive calendar days increase the streak.
   * 4. Missing a day breaks the current streak (resets to 0; or 1 on new session).
   * 5. Keep the longest streak permanently.
   *
   * @param {Array<string>} studyDays - Array of date strings (YYYY-MM-DD)
   * @param {string|Date} referenceDate - Evaluation reference date (defaults to today)
   * @param {number} storedLongest - Existing longest streak record to preserve
   * @returns {Object} { currentStreak, longestStreak, totalStudyDays, hasStudiedToday, lastStudyDate, daysSinceLastStudy }
   */
  function calculateStreak(studyDays = [], referenceDate = new Date(), storedLongest = 0) {
    const refDateStr = (typeof referenceDate === "string")
      ? referenceDate
      : formatISODate(referenceDate);

    // Filter, deduplicate, and sort chronologically
    const uniqueDays = Array.from(
      new Set((Array.isArray(studyDays) ? studyDays : []).filter(Boolean))
    ).sort();

    const totalStudyDays = uniqueDays.length;

    if (totalStudyDays === 0) {
      return {
        currentStreak: 0,
        longestStreak: Math.max(0, parseInt(storedLongest, 10) || 0),
        totalStudyDays: 0,
        hasStudiedToday: false,
        lastStudyDate: null,
        daysSinceLastStudy: null,
        isStreakActive: false
      };
    }

    // 1. Calculate all-time longest streak from historical study days
    let maxHistoricalStreak = 0;
    let tempStreak = 0;
    let prevDay = null;

    for (const day of uniqueDays) {
      if (!prevDay) {
        tempStreak = 1;
      } else {
        const diff = getDaysBetween(prevDay, day);
        if (diff === 1) {
          tempStreak++;
        } else if (diff > 1) {
          tempStreak = 1;
        }
      }
      if (tempStreak > maxHistoricalStreak) {
        maxHistoricalStreak = tempStreak;
      }
      prevDay = day;
    }

    // Longest streak is permanently kept and can never decrease
    const longestStreak = Math.max(
      parseInt(storedLongest, 10) || 0,
      maxHistoricalStreak
    );

    // 2. Evaluate current streak relative to the reference date
    // Consider dates up to reference date
    const relevantDays = uniqueDays.filter(d => d <= refDateStr);
    if (relevantDays.length === 0) {
      return {
        currentStreak: 0,
        longestStreak,
        totalStudyDays,
        hasStudiedToday: false,
        lastStudyDate: uniqueDays[uniqueDays.length - 1],
        daysSinceLastStudy: null,
        isStreakActive: false
      };
    }

    const lastStudyDate = relevantDays[relevantDays.length - 1];
    const daysSinceLastStudy = getDaysBetween(lastStudyDate, refDateStr);
    const hasStudiedToday = (daysSinceLastStudy === 0);

    let currentStreak = 0;

    if (daysSinceLastStudy === 0) {
      // Studied today: count consecutive days ending today
      currentStreak = 1;
      let curr = lastStudyDate;
      for (let i = relevantDays.length - 2; i >= 0; i--) {
        if (getDaysBetween(relevantDays[i], curr) === 1) {
          currentStreak++;
          curr = relevantDays[i];
        } else {
          break;
        }
      }
    } else if (daysSinceLastStudy === 1) {
      // Studied yesterday, but has not yet completed study today.
      // Streak from yesterday is active and preserved for today.
      currentStreak = 1;
      let curr = lastStudyDate;
      for (let i = relevantDays.length - 2; i >= 0; i--) {
        if (getDaysBetween(relevantDays[i], curr) === 1) {
          currentStreak++;
          curr = relevantDays[i];
        } else {
          break;
        }
      }
    } else {
      // daysSinceLastStudy >= 2: A whole calendar day was missed! Streak is broken.
      currentStreak = 0;
    }

    return {
      currentStreak,
      longestStreak: Math.max(longestStreak, currentStreak),
      totalStudyDays,
      hasStudiedToday,
      lastStudyDate: uniqueDays[uniqueDays.length - 1],
      daysSinceLastStudy,
      isStreakActive: currentStreak > 0
    };
  }

  /**
   * Load streak state from LocalStorage.
   * Recalculates current streak status relative to today's date so any missed days are properly detected.
   *
   * @param {Object} defaultStreak - Default streak state if storage is empty
   * @returns {Object} Stored streak state object
   */
  function loadStreak(defaultStreak = null) {
    const todayStr = formatISODate(new Date());

    if (!isAvailable()) {
      const fallback = defaultStreak || {
        currentStreak: 0,
        longestStreak: 0,
        totalStudyDays: 0,
        lastStudyDate: null,
        studyDays: [],
        history: []
      };
      const calculated = calculateStreak(fallback.studyDays, todayStr, fallback.longestStreak);
      fallback.currentStreak = calculated.currentStreak;
      fallback.longestStreak = calculated.longestStreak;
      fallback.totalStudyDays = calculated.totalStudyDays;
      return fallback;
    }

    try {
      const raw = window.localStorage.getItem(KEYS.STREAK);
      if (!raw) {
        // Check if existing timer logs have completed focus sessions to seed initial study days
        let initialDays = [];
        try {
          const rawLogs = window.localStorage.getItem(KEYS.TIMER_LOGS);
          if (rawLogs) {
            const parsedLogs = JSON.parse(rawLogs);
            if (Array.isArray(parsedLogs)) {
              initialDays = parsedLogs
                .filter(l => l && l.timestamp)
                .map(l => formatISODate(new Date(l.timestamp)));
            }
          }
        } catch (e) {
          // ignore error reading timer logs
        }

        const initial = defaultStreak || {
          currentStreak: 0,
          longestStreak: 0,
          totalStudyDays: 0,
          lastStudyDate: null,
          studyDays: initialDays,
          history: []
        };

        const calculated = calculateStreak(initial.studyDays, todayStr, initial.longestStreak);
        initial.currentStreak = calculated.currentStreak;
        initial.longestStreak = calculated.longestStreak;
        initial.totalStudyDays = calculated.totalStudyDays;
        initial.lastStudyDate = calculated.lastStudyDate;

        saveStreak(initial);
        return initial;
      }

      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        const studyDays = Array.isArray(parsed.studyDays) ? parsed.studyDays : [];
        const storedLongest = parseInt(parsed.longestStreak, 10) || 0;
        const calculated = calculateStreak(studyDays, todayStr, storedLongest);

        parsed.studyDays = Array.from(new Set(studyDays)).sort();
        parsed.currentStreak = calculated.currentStreak;
        parsed.longestStreak = calculated.longestStreak;
        parsed.totalStudyDays = calculated.totalStudyDays;
        parsed.lastStudyDate = calculated.lastStudyDate;
        parsed.history = Array.isArray(parsed.history) ? parsed.history : [];

        // Re-save with updated calculations
        saveStreak(parsed);
        return parsed;
      }
    } catch (err) {
      console.error("StudyFlow: Error loading streak from storage. Initializing clean streak.", err);
    }

    const fallback = defaultStreak || {
      currentStreak: 0,
      longestStreak: 0,
      totalStudyDays: 0,
      lastStudyDate: null,
      studyDays: [],
      history: []
    };
    saveStreak(fallback);
    return fallback;
  }

  /**
   * Save streak state to LocalStorage.
   *
   * @param {Object} streakData - Streak state object
   * @returns {boolean} True if saved successfully
   */
  function saveStreak(streakData) {
    if (!isAvailable()) return false;
    try {
      if (!streakData || typeof streakData !== "object") return false;
      window.localStorage.setItem(KEYS.STREAK, JSON.stringify(streakData));
      return true;
    } catch (err) {
      console.error("StudyFlow: Error saving streak state.", err);
      return false;
    }
  }

  /**
   * Record a valid study activity (completed focus session or coursework task).
   * Automatically adds the calendar day to studyDays (deduplicating),
   * updates current streak, updates and permanently keeps longest streak,
   * updates total study days, and persists to LocalStorage.
   *
   * @param {string} activityType - "focus_session" | "task_completed"
   * @param {Object} details - Additional metadata (e.g. durationMinutes, subjectId, taskId)
   * @param {string|Date} customDate - Optional custom date (for testing or backfills)
   * @returns {Object} Updated streak state
   */
  function recordStudyActivity(activityType = "focus_session", details = {}, customDate = null) {
    const dateStr = customDate
      ? (typeof customDate === "string" ? customDate : formatISODate(customDate))
      : formatISODate(new Date());

    const streakData = loadStreak();
    const existingDays = Array.isArray(streakData.studyDays) ? streakData.studyDays : [];

    // Add date if not already present
    if (!existingDays.includes(dateStr)) {
      existingDays.push(dateStr);
    }
    const uniqueDays = Array.from(new Set(existingDays)).sort();

    // Recalculate streak metrics with dateStr as the evaluation reference
    const calc = calculateStreak(uniqueDays, dateStr, streakData.longestStreak || 0);

    streakData.studyDays = uniqueDays;
    streakData.currentStreak = calc.currentStreak;
    streakData.longestStreak = Math.max(streakData.longestStreak || 0, calc.longestStreak);
    streakData.totalStudyDays = calc.totalStudyDays;
    streakData.lastStudyDate = dateStr;

    if (!Array.isArray(streakData.history)) {
      streakData.history = [];
    }
    streakData.history.unshift({
      id: "act-" + Date.now() + "-" + Math.random().toString(36).substr(2, 4),
      type: activityType,
      date: dateStr,
      timestamp: new Date().toISOString(),
      details
    });

    // Keep history bounded to last 100 activities
    if (streakData.history.length > 100) {
      streakData.history = streakData.history.slice(0, 100);
    }

    saveStreak(streakData);
    return streakData;
  }

  /**
   * Clear streak storage
   */
  function clearStreak() {
    if (!isAvailable()) return;
    try {
      window.localStorage.removeItem(KEYS.STREAK);
    } catch (err) {
      console.error("StudyFlow: Error clearing streak storage.", err);
    }
  }

  // ==========================================================================
  // Today's Mission (Daily Study Mission System)
  // ==========================================================================

  const MISSION_TEMPLATES = [
    {
      id: "complete_2_tasks",
      type: "tasks",
      title: "Complete 2 Coursework Tasks",
      description: "Check off 2 coursework study tasks from your study list today.",
      target: 2,
      unit: "tasks",
      icon: "📝"
    },
    {
      id: "complete_focus_session",
      type: "focus_session",
      title: "Complete One Focus Session",
      description: "Finish 1 focused Pomodoro study block (25 mins) in the Focus Timer.",
      target: 1,
      unit: "sessions",
      icon: "⏱️"
    },
    {
      id: "study_30_minutes",
      type: "study_minutes",
      title: "Study for 30 Minutes",
      description: "Accumulate at least 30 minutes of deep focus study time today.",
      target: 30,
      unit: "minutes",
      icon: "⏳"
    },
    {
      id: "complete_pending_assignment",
      type: "pending_assignment",
      title: "Complete a Coursework Assignment",
      description: "Complete and check off 1 pending coursework assignment today.",
      target: 1,
      unit: "tasks",
      icon: "🎯"
    }
  ];

  /**
   * Deterministically select a mission template for a given calendar date string.
   *
   * @param {string} dateStr - YYYY-MM-DD string
   * @returns {Object} Mission template
   */
  function getMissionTemplateForDate(dateStr) {
    const d = dateStr || formatISODate(new Date());
    let hash = 0;
    for (let i = 0; i < d.length; i++) {
      hash = ((hash << 5) - hash + d.charCodeAt(i)) | 0;
    }
    const index = Math.abs(hash) % MISSION_TEMPLATES.length;
    return cloneData(MISSION_TEMPLATES[index]);
  }

  /**
   * Generate a fresh daily mission object for a date.
   *
   * @param {string} dateStr - YYYY-MM-DD
   * @param {string|number|Object} templateOverride - Optional template ID, index, or template object
   * @returns {Object} Mission object
   */
  function generateDailyMission(dateStr = null, templateOverride = null) {
    const d = dateStr || formatISODate(new Date());
    let template;
    if (templateOverride && typeof templateOverride === "object") {
      template = templateOverride;
    } else if (typeof templateOverride === "string") {
      template = MISSION_TEMPLATES.find(t => t.id === templateOverride) || getMissionTemplateForDate(d);
    } else if (typeof templateOverride === "number") {
      template = MISSION_TEMPLATES[Math.abs(templateOverride) % MISSION_TEMPLATES.length];
    } else {
      template = getMissionTemplateForDate(d);
    }

    return {
      date: d,
      missionId: template.id,
      type: template.type,
      title: template.title,
      description: template.description,
      target: template.target,
      currentProgress: 0,
      unit: template.unit,
      icon: template.icon || "🎯",
      xpReward: 50,
      completed: false,
      xpAwarded: false,
      completedAt: null
    };
  }

  /**
   * Load the active daily mission from LocalStorage.
   * If the stored mission is from an earlier date (or none exists), generates
   * and saves a new mission for the given date.
   *
   * @param {string} dateStr - YYYY-MM-DD
   * @returns {Object} Mission object
   */
  function loadDailyMission(dateStr = null) {
    const todayStr = dateStr || formatISODate(new Date());

    if (!isAvailable()) {
      return generateDailyMission(todayStr);
    }

    try {
      const raw = window.localStorage.getItem(KEYS.DAILY_MISSION);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object" && parsed.date === todayStr) {
          return parsed;
        }
      }
    } catch (err) {
      console.error("StudyFlow: Error loading daily mission. Generating fresh mission.", err);
    }

    // New calendar day or empty: generate fresh mission
    const freshMission = generateDailyMission(todayStr);
    saveDailyMission(freshMission);
    return freshMission;
  }

  /**
   * Save daily mission state to LocalStorage.
   *
   * @param {Object} missionData - Mission state object
   * @returns {boolean} True if successfully saved
   */
  function saveDailyMission(missionData) {
    if (!isAvailable()) return false;
    try {
      if (!missionData || typeof missionData !== "object") return false;
      window.localStorage.setItem(KEYS.DAILY_MISSION, JSON.stringify(missionData));
      return true;
    } catch (err) {
      console.error("StudyFlow: Error saving daily mission.", err);
      return false;
    }
  }

  /**
   * Update progress for today's mission.
   *
   * @param {string} activityType - "tasks" | "task_completed" | "focus_session" | "study_minutes" | "pending_assignment"
   * @param {number} amount - Amount to add to progress
   * @param {string} dateStr - Optional date string
   * @returns {Object} { mission, newlyCompleted }
   */
  function updateDailyMissionProgress(activityType, amount = 1, dateStr = null) {
    const todayStr = dateStr || formatISODate(new Date());
    const mission = loadDailyMission(todayStr);

    let progressIncrement = 0;

    if (mission.type === "tasks" && (activityType === "tasks" || activityType === "task_completed")) {
      progressIncrement = amount;
    } else if (mission.type === "pending_assignment" && (activityType === "pending_assignment" || activityType === "task_completed" || activityType === "tasks")) {
      progressIncrement = amount;
    } else if (mission.type === "focus_session" && (activityType === "focus_session" || activityType === "focus_completed")) {
      progressIncrement = amount;
    } else if (mission.type === "study_minutes") {
      if (activityType === "study_minutes") {
        progressIncrement = amount;
      } else if (activityType === "focus_session" || activityType === "focus_completed") {
        progressIncrement = (typeof amount === "number" && amount > 1) ? amount : 25;
      }
    }

    if (progressIncrement > 0) {
      mission.currentProgress = Math.min(
        mission.target * 2,
        (mission.currentProgress || 0) + progressIncrement
      );
    }

    let newlyCompleted = false;

    // Check completion state
    if (mission.currentProgress >= mission.target) {
      mission.completed = true;
      if (!mission.xpAwarded) {
        mission.xpAwarded = true;
        mission.completedAt = new Date().toISOString();
        newlyCompleted = true;
      }
    }

    saveDailyMission(mission);
    return { mission, newlyCompleted };
  }

  /**
   * Clear daily mission storage
   */
  function clearDailyMission() {
    if (!isAvailable()) return;
    try {
      window.localStorage.removeItem(KEYS.DAILY_MISSION);
    } catch (err) {
      console.error("StudyFlow: Error clearing daily mission storage.", err);
    }
  }

  /**
   * Load user name from LocalStorage.
   *
   * @param {string} defaultName - Fallback name (e.g. "Alex Morgan")
   * @returns {string} User name
   */
  function loadUserName(defaultName = "Alex Morgan") {
    if (!isAvailable()) return defaultName;
    try {
      const stored = window.localStorage.getItem(KEYS.USER_NAME);
      return (stored && stored.trim()) ? stored.trim() : defaultName;
    } catch (e) {
      return defaultName;
    }
  }

  /**
   * Save user name to LocalStorage.
   *
   * @param {string} name - User's name
   * @returns {boolean} True if saved
   */
  function saveUserName(name) {
    if (!isAvailable()) return false;
    try {
      const val = (typeof name === "string" && name.trim()) ? name.trim() : "Alex Morgan";
      window.localStorage.setItem(KEYS.USER_NAME, val);
      return true;
    } catch (e) {
      console.error("StudyFlow: Error saving user name.", e);
      return false;
    }
  }

  /**
   * Load user academic role / title from LocalStorage.
   */
  function loadUserRole(defaultRole = "Computer Science • Year 2") {
    if (!isAvailable()) return defaultRole;
    try {
      const stored = window.localStorage.getItem(KEYS.USER_ROLE);
      return (stored && stored.trim()) ? stored.trim() : defaultRole;
    } catch (e) {
      return defaultRole;
    }
  }

  /**
   * Save user academic role to LocalStorage.
   */
  function saveUserRole(role) {
    if (!isAvailable()) return false;
    try {
      const val = (typeof role === "string" && role.trim()) ? role.trim() : "Computer Science • Year 2";
      window.localStorage.setItem(KEYS.USER_ROLE, val);
      return true;
    } catch (e) {
      console.error("StudyFlow: Error saving user role.", e);
      return false;
    }
  }

  /**
   * Load theme preference from LocalStorage ("light" | "dark" | "system").
   */
  function loadTheme(defaultTheme = "light") {
    if (!isAvailable()) return defaultTheme;
    try {
      const stored = window.localStorage.getItem(KEYS.THEME);
      return (stored && ["light", "dark", "system"].includes(stored)) ? stored : defaultTheme;
    } catch (e) {
      return defaultTheme;
    }
  }

  /**
   * Save theme preference to LocalStorage.
   */
  function saveTheme(theme) {
    if (!isAvailable()) return false;
    try {
      const val = ["light", "dark", "system"].includes(theme) ? theme : "light";
      window.localStorage.setItem(KEYS.THEME, val);
      return true;
    } catch (e) {
      console.error("StudyFlow: Error saving theme preference.", e);
      return false;
    }
  }

  /**
   * Load theme accent color.
   */
  function loadThemeAccent(defaultAccent = "cs") {
    if (!isAvailable()) return defaultAccent;
    try {
      const stored = window.localStorage.getItem(KEYS.THEME_ACCENT);
      return (stored && stored.trim()) ? stored.trim() : defaultAccent;
    } catch (e) {
      return defaultAccent;
    }
  }

  /**
   * Save theme accent color.
   */
  function saveThemeAccent(accent) {
    if (!isAvailable()) return false;
    try {
      window.localStorage.setItem(KEYS.THEME_ACCENT, String(accent).trim());
      return true;
    } catch (e) {
      return false;
    }
  }

  /**
   * Calculate approximate storage footprint and statistics.
   */
  function getStorageDiagnostics() {
    if (!isAvailable()) {
      return { totalBytes: 0, formattedSize: "0.0 KB", keyCount: 0 };
    }
    try {
      let totalBytes = 0;
      let keyCount = 0;
      for (let i = 0; i < window.localStorage.length; i++) {
        const key = window.localStorage.key(i);
        if (key && key.startsWith("studyflow_")) {
          const val = window.localStorage.getItem(key) || "";
          totalBytes += (key.length + val.length) * 2;
          keyCount++;
        }
      }
      const kb = (totalBytes / 1024).toFixed(1);
      return {
        totalBytes,
        formattedSize: `${kb} KB`,
        keyCount
      };
    } catch (e) {
      return { totalBytes: 0, formattedSize: "Unknown", keyCount: 0 };
    }
  }

  /**
   * Clear all user content data, leaving clean empty records.
   * Stores empty arrays so loadSubjects/loadTasks won't auto-reseed defaults.
   */
  function clearAllUserData() {
    if (!isAvailable()) return;
    try {
      window.localStorage.setItem(KEYS.SUBJECTS, JSON.stringify([]));
      window.localStorage.setItem(KEYS.TASKS, JSON.stringify([]));
      window.localStorage.setItem(KEYS.SESSIONS, JSON.stringify([]));
      window.localStorage.setItem(KEYS.TIMER_LOGS, JSON.stringify([]));
      window.localStorage.removeItem(KEYS.TIMER_STATE);
      window.localStorage.setItem(KEYS.TOTAL_STUDY_HOURS, "0");
      window.localStorage.setItem(KEYS.GAMIFICATION, JSON.stringify({
        level: 1,
        currentXp: 0,
        totalXp: 0,
        xpPerLevel: 1000,
        awardedTaskIds: []
      }));
      window.localStorage.setItem(KEYS.STREAK, JSON.stringify({
        currentStreak: 0,
        longestStreak: 0,
        studyDays: [],
        totalStudyDays: 0,
        lastStudyDate: null
      }));
      window.localStorage.removeItem(KEYS.DAILY_MISSION);
      // Mark initialized as true so defaults aren't auto-reseeded
      window.localStorage.setItem(KEYS.INITIALIZED, "true");
    } catch (err) {
      console.error("StudyFlow: Error clearing user data.", err);
    }
  }

  /**
   * Clear all StudyFlow persistent storage (useful for testing or resetting defaults)
   */
  function clearAll() {
    if (!isAvailable()) return;
    try {
      window.localStorage.removeItem(KEYS.SUBJECTS);
      window.localStorage.removeItem(KEYS.TASKS);
      window.localStorage.removeItem(KEYS.SESSIONS);
      window.localStorage.removeItem(KEYS.TIMER_LOGS);
      window.localStorage.removeItem(KEYS.TIMER_STATE);
      window.localStorage.removeItem(KEYS.TOTAL_STUDY_HOURS);
      window.localStorage.removeItem(KEYS.GAMIFICATION);
      window.localStorage.removeItem(KEYS.STREAK);
      window.localStorage.removeItem(KEYS.DAILY_MISSION);
      window.localStorage.removeItem(KEYS.USER_NAME);
      window.localStorage.removeItem(KEYS.USER_ROLE);
      window.localStorage.removeItem(KEYS.THEME);
      window.localStorage.removeItem(KEYS.THEME_ACCENT);
      window.localStorage.removeItem(KEYS.INITIALIZED);
    } catch (err) {
      console.error("StudyFlow: Error clearing LocalStorage.", err);
    }
  }

  // Public API
  return {
    KEYS,
    isAvailable,
    getDaysBetween,
    formatISODate,
    calculateStreak,
    loadStreak,
    saveStreak,
    recordStudyActivity,
    clearStreak,
    MISSION_TEMPLATES,
    getMissionTemplateForDate,
    generateDailyMission,
    loadDailyMission,
    saveDailyMission,
    updateDailyMissionProgress,
    clearDailyMission,
    loadSubjects,
    saveSubjects,
    loadTasks,
    saveTasks,
    loadSessions,
    saveSessions,
    loadTimerLogs,
    saveTimerLogs,
    loadTimerState,
    saveTimerState,
    loadTotalStudyHours,
    saveTotalStudyHours,
    loadGamification,
    saveGamification,
    loadXP,
    saveXP,
    loadLevel,
    saveLevel,
    loadUserName,
    saveUserName,
    loadUserRole,
    saveUserRole,
    loadTheme,
    saveTheme,
    loadThemeAccent,
    saveThemeAccent,
    getStorageDiagnostics,
    clearAllUserData,
    clearAll
  };
})();

// Export for Node/CommonJS test environments if available
if (typeof module !== "undefined" && module.exports) {
  module.exports = StudyFlowStorage;
}

