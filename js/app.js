/**
 * StudyFlow — Smart Student Dashboard
 * JavaScript File (js/app.js)
 *
 * Stage 5: Persistent LocalStorage Integration
 * - Persistent Subjects and Tasks storage via StudyFlowStorage
 * - Real-time state preservation on Add, Edit, Delete, and Completion Toggle
 * - Safe fallback to defaults when LocalStorage is empty or corrupted
 * - Task Manager with visual states: Pending, Completed, Overdue, Due Today, Upcoming
 * - Multi-criteria filters: Search, Priority, Status, Subject
 * - View routing: Dashboard <-> Subjects <-> Tasks
 * - Strict client-side validation
 * - Dynamic date & greeting
 */

// ============================================================================
// Helper: Relative Date Generator (for consistent seed date initialization)
// ============================================================================
function getRelativeDate(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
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

// Active filters for Task Manager
let taskFilters = {
  search: "",
  subject: "all",
  priority: "all",
  status: "all"
};

// ============================================================================
// Initialization on DOM Load
// ============================================================================
document.addEventListener("DOMContentLoaded", () => {
  console.log("StudyFlow initialized with persistent LocalStorage support.");

  initCurrentDate();
  initTimeGreeting();
  initMobileSidebar();
  initNavigationSwitcher();
  initTaskCheckboxes();
  initSubjectsFeature();
  initTasksFeature();
});

// ============================================================================
// 1. View Routing & Navigation Switcher
// ============================================================================
function switchView(viewName) {
  const dashboardView = document.getElementById("dashboardView");
  const subjectsView = document.getElementById("subjectsView");
  const tasksView = document.getElementById("tasksView");
  const navDashboard = document.getElementById("navDashboard");
  const navSubjects = document.getElementById("navSubjects");
  const navTasks = document.getElementById("navTasks");

  if (!dashboardView || !subjectsView || !tasksView) return;

  // Hide all views first
  dashboardView.hidden = true;
  dashboardView.classList.remove("active");
  subjectsView.hidden = true;
  subjectsView.classList.remove("active");
  tasksView.hidden = true;
  tasksView.classList.remove("active");

  // Deactivate all sidebar items
  if (navDashboard) navDashboard.classList.remove("active");
  if (navSubjects) navSubjects.classList.remove("active");
  if (navTasks) navTasks.classList.remove("active");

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
  } else {
    // Default to Dashboard
    dashboardView.hidden = false;
    dashboardView.classList.add("active");
    if (navDashboard) navDashboard.classList.add("active");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

function initNavigationSwitcher() {
  const navDashboard = document.getElementById("navDashboard");
  const navSubjects = document.getElementById("navSubjects");
  const navTasks = document.getElementById("navTasks");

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

  // Other inactive sidebar items
  const otherNavItems = document.querySelectorAll(
    ".sidebar-nav .nav-item:not(#navDashboard):not(#navSubjects):not(#navTasks)"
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
 * Classifies a task into one of the visual date states:
 * - Completed: completed === true
 * - Overdue: completed === false && dueDate < today
 * - Due Today: completed === false && dueDate === today
 * - Upcoming: completed === false && dueDate > today
 */
function getTaskDateClassification(task) {
  if (task.completed) {
    return {
      status: "completed",
      label: "Completed",
      badgeClass: "completed",
      icon: "✓"
    };
  }

  const todayStr = getRelativeDate(0);
  if (task.dueDate < todayStr) {
    return {
      status: "overdue",
      label: "Overdue",
      badgeClass: "overdue",
      icon: "⚠️"
    };
  } else if (task.dueDate === todayStr) {
    return {
      status: "due_today",
      label: "Due Today",
      badgeClass: "due-today",
      icon: "⏱️"
    };
  } else {
    return {
      status: "upcoming",
      label: "Upcoming",
      badgeClass: "upcoming",
      icon: "📅"
    };
  }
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
    if (taskFilters.status === "upcoming" && classification.status !== "upcoming") return false;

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
}

/**
 * Toggle Task Completion State, persist to LocalStorage, and update visual styling
 */
function handleToggleTaskComplete(taskId) {
  const task = tasks.find(t => t.id === taskId);
  if (!task) return;

  task.completed = !task.completed;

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
      tasks[existingIndex] = {
        ...tasks[existingIndex],
        title,
        subjectId,
        priority,
        dueDate,
        completed,
        notes
      };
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
      createdAt: new Date().toISOString()
    };
    tasks.unshift(newTask);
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
    studentGreeting.textContent = `Welcome back, Alex! 👋`;
  }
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
// 7. Interactive Visual Checkboxes for Dashboard Sample Tasks
// ============================================================================
function initTaskCheckboxes() {
  const checkboxes = document.querySelectorAll(".tasks-list .task-checkbox");

  checkboxes.forEach((checkbox) => {
    checkbox.addEventListener("change", (e) => {
      const taskItem = e.target.closest(".task-item");
      if (!taskItem) return;

      if (e.target.checked) {
        taskItem.classList.add("completed");
      } else {
        taskItem.classList.remove("completed");
      }
    });
  });
}
