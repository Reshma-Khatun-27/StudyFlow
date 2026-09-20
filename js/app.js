/**
 * StudyFlow — Smart Student Dashboard
 * JavaScript File (js/app.js)
 *
 * Stage 3: Subjects Feature & Main Dashboard
 * - In-memory Subjects CRUD operations (Create, Read, Update, Delete with Confirmation)
 * - View routing switcher (Dashboard View <-> Subjects View)
 * - Input validation for subject forms
 * - Progress indicators and summary metrics calculation
 * - Dynamic date and time-based greeting
 * - Mobile navigation drawer handling
 * - Task checkbox toggle interaction
 */

// ============================================================================
// In-Memory Data Store (Subjects)
// ============================================================================
let subjects = [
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

// Active subject tracking for deletion confirmation
let subjectIdToDelete = null;

// ============================================================================
// Initialization on DOM Load
// ============================================================================
document.addEventListener("DOMContentLoaded", () => {
  console.log("StudyFlow initialized with Subjects feature.");

  initCurrentDate();
  initTimeGreeting();
  initMobileSidebar();
  initNavigationSwitcher();
  initTaskCheckboxes();
  initSubjectsFeature();
});

// ============================================================================
// 1. View Routing & Navigation Switcher
// ============================================================================
function switchView(viewName) {
  const dashboardView = document.getElementById("dashboardView");
  const subjectsView = document.getElementById("subjectsView");
  const navDashboard = document.getElementById("navDashboard");
  const navSubjects = document.getElementById("navSubjects");

  if (!dashboardView || !subjectsView) return;

  if (viewName === "subjects") {
    dashboardView.hidden = true;
    dashboardView.classList.remove("active");

    subjectsView.hidden = false;
    subjectsView.classList.add("active");

    if (navDashboard) navDashboard.classList.remove("active");
    if (navSubjects) navSubjects.classList.add("active");

    renderSubjects();
    window.scrollTo({ top: 0, behavior: "smooth" });
  } else {
    // Default to Dashboard
    subjectsView.hidden = true;
    subjectsView.classList.remove("active");

    dashboardView.hidden = false;
    dashboardView.classList.add("active");

    if (navSubjects) navSubjects.classList.remove("active");
    if (navDashboard) navDashboard.classList.add("active");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

function initNavigationSwitcher() {
  const sidebar = document.getElementById("appSidebar");
  const navDashboard = document.getElementById("navDashboard");
  const navSubjects = document.getElementById("navSubjects");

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

  // Also catch other sidebar items to set active indicator
  const otherNavItems = document.querySelectorAll(".sidebar-nav .nav-item:not(#navDashboard):not(#navSubjects)");
  otherNavItems.forEach((item) => {
    item.addEventListener("click", (e) => {
      e.preventDefault();
      document.querySelectorAll(".sidebar-nav .nav-item").forEach(n => n.classList.remove("active"));
      item.classList.add("active");
      closeMobileSidebar();
    });
  });

  // Support any view triggers in page (e.g. "View all subjects" links)
  document.querySelectorAll('a[href="#subjects"]').forEach(link => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      switchView("subjects");
      closeMobileSidebar();
    });
  });

  document.querySelectorAll('a[href="#dashboard"]').forEach(link => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      switchView("dashboard");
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
// 2. Subjects Feature Management (CRUD & UI)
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

    // Check color radio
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

/**
 * Close Subject Add/Edit Modal
 */
function closeSubjectModal() {
  const modalBackdrop = document.getElementById("subjectModalBackdrop");
  if (modalBackdrop) modalBackdrop.classList.remove("active");
  clearFormErrors();
}

/**
 * Handle Form Submit with Strict Validation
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

  // 1. Name Validation
  if (!name) {
    setFieldError("nameError", nameInput, "Subject name is required.");
    hasError = true;
  } else if (name.length < 2) {
    setFieldError("nameError", nameInput, "Name must be at least 2 characters.");
    hasError = true;
  }

  // 2. Code Validation
  if (!code) {
    setFieldError("codeError", codeInput, "Course code is required (e.g., CS 201).");
    hasError = true;
  } else if (code.length < 2) {
    setFieldError("codeError", codeInput, "Course code must be at least 2 characters.");
    hasError = true;
  }

  // 3. Description Validation
  if (!description) {
    setFieldError("descError", descInput, "Short description is required.");
    hasError = true;
  } else if (description.length < 3) {
    setFieldError("descError", descInput, "Description must be at least 3 characters.");
    hasError = true;
  }

  // 4. Progress Validation (0 - 100)
  const progressNum = Number(progressVal);
  if (progressVal === "" || isNaN(progressNum)) {
    setFieldError("progressError", progressInput, "Please enter a valid progress number.");
    hasError = true;
  } else if (progressNum < 0 || progressNum > 100) {
    setFieldError("progressError", progressInput, "Progress must be between 0% and 100%.");
    hasError = true;
  }

  // 5. Hours Validation (>= 0)
  const hoursNum = Number(hoursVal);
  if (hoursVal === "" || isNaN(hoursNum)) {
    setFieldError("hoursError", hoursInput, "Please enter a valid number of study hours.");
    hasError = true;
  } else if (hoursNum < 0) {
    setFieldError("hoursError", hoursInput, "Study hours cannot be negative.");
    hasError = true;
  }

  // 6. Completed Tasks Validation (Integer >= 0)
  const completedNum = Number(completedVal);
  if (completedVal === "" || isNaN(completedNum) || !Number.isInteger(completedNum)) {
    setFieldError("completedTasksError", completedInput, "Please enter a valid whole number.");
    hasError = true;
  } else if (completedNum < 0) {
    setFieldError("completedTasksError", completedInput, "Task count cannot be negative.");
    hasError = true;
  }

  // 7. Pending Tasks Validation (Integer >= 0)
  const pendingNum = Number(pendingVal);
  if (pendingVal === "" || isNaN(pendingNum) || !Number.isInteger(pendingNum)) {
    setFieldError("pendingTasksError", pendingInput, "Please enter a valid whole number.");
    hasError = true;
  } else if (pendingNum < 0) {
    setFieldError("pendingTasksError", pendingInput, "Task count cannot be negative.");
    hasError = true;
  }

  if (hasError) return;

  // Save / Update logic in memory
  if (id) {
    // Edit existing subject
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
    // Add new subject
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

  closeSubjectModal();
  renderSubjects();
}

function setFieldError(errorElementId, inputElement, message) {
  const errEl = document.getElementById(errorElementId);
  if (errEl) errEl.textContent = message;
  if (inputElement) inputElement.classList.add("input-error");
}

function clearFormErrors() {
  document.querySelectorAll(".form-error").forEach(el => el.textContent = "");
  document.querySelectorAll(".form-input, .form-textarea").forEach(el => el.classList.remove("input-error"));
}

/**
 * Delete Confirmation Dialog
 */
function promptDeleteSubject(subjectId) {
  const subject = subjects.find(s => s.id === subjectId);
  if (!subject) return;

  subjectIdToDelete = subjectId;

  const confirmText = document.getElementById("deleteSubjectConfirmText");
  if (confirmText) {
    confirmText.textContent = `Are you sure you want to delete "${subject.name} (${subject.code})"? All associated tasks, hours, and statistics will be removed from memory.`;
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
  closeDeleteModal();
  renderSubjects();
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
// 3. Current Date Display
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
// 4. Time-Based Greeting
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
// 5. Mobile Sidebar Drawer Toggle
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
// 6. Interactive Visual Checkboxes for Sample Tasks
// ============================================================================
function initTaskCheckboxes() {
  const checkboxes = document.querySelectorAll(".task-checkbox");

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
