/**
 * StudyFlow — Smart Student Dashboard
 * Storage Utility Module (js/storage.js)
 *
 * Provides a clean, resilient, and fault-tolerant abstraction
 * over browser LocalStorage for persisting Subjects, Tasks, and
 * completed states across page refreshes.
 */

const StudyFlowStorage = (() => {
  const KEYS = {
    SUBJECTS: "studyflow_subjects",
    TASKS: "studyflow_tasks",
    SESSIONS: "studyflow_sessions",
    TIMER_LOGS: "studyflow_timer_logs",
    TIMER_STATE: "studyflow_timer_state",
    TOTAL_STUDY_HOURS: "studyflow_total_study_hours",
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
      window.localStorage.removeItem(KEYS.INITIALIZED);
    } catch (err) {
      console.error("StudyFlow: Error clearing LocalStorage.", err);
    }
  }

  // Public API
  return {
    KEYS,
    isAvailable,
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
    clearAll
  };
})();

// Export for Node/CommonJS test environments if available
if (typeof module !== "undefined" && module.exports) {
  module.exports = StudyFlowStorage;
}

