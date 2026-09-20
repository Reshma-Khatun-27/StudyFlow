/**
 * StudyFlow — Smart Student Dashboard
 * JavaScript File (js/app.js)
 *
 * Stage 2: Main Dashboard UI Interactivity
 * - Dynamic date formatting
 * - Time-based greeting
 * - Mobile sidebar drawer toggle
 * - Visual checkbox toggle for sample tasks
 * - Active navigation item switcher
 */

document.addEventListener("DOMContentLoaded", () => {
  console.log("StudyFlow Dashboard UI initialized successfully.");

  initCurrentDate();
  initTimeGreeting();
  initMobileSidebar();
  initNavigationSwitcher();
  initTaskCheckboxes();
});

/**
 * 1. Current Date Display
 * Formats and displays the current date (e.g., "Thursday, Oct 24, 2024")
 */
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

/**
 * 2. Time-Based Greeting
 * Updates the greeting badge and welcome message based on the hour of the day
 */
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

/**
 * 3. Mobile Sidebar Drawer Toggle
 * Controls opening and closing of the navigation drawer on smaller viewports
 */
function initMobileSidebar() {
  const sidebar = document.getElementById("appSidebar");
  const menuBtn = document.getElementById("mobileMenuBtn");
  const closeBtn = document.getElementById("sidebarCloseBtn");
  const backdrop = document.getElementById("sidebarBackdrop");

  if (!sidebar) return;

  function openSidebar() {
    sidebar.classList.add("open");
    if (backdrop) backdrop.classList.add("active");
    document.body.style.overflow = "hidden"; // Prevent background scroll on mobile
  }

  function closeSidebar() {
    sidebar.classList.remove("open");
    if (backdrop) backdrop.classList.remove("active");
    document.body.style.overflow = "";
  }

  if (menuBtn) {
    menuBtn.addEventListener("click", openSidebar);
  }

  if (closeBtn) {
    closeBtn.addEventListener("click", closeSidebar);
  }

  if (backdrop) {
    backdrop.addEventListener("click", closeSidebar);
  }

  // Close drawer if user presses Escape key
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && sidebar.classList.contains("open")) {
      closeSidebar();
    }
  });

  // Automatically close mobile sidebar if window is resized above 992px
  window.addEventListener("resize", () => {
    if (window.innerWidth > 992 && sidebar.classList.contains("open")) {
      closeSidebar();
    }
  });
}

/**
 * 4. Active Navigation Item Switcher
 * Allows smooth visual switching between sidebar items without hard navigation
 */
function initNavigationSwitcher() {
  const navItems = document.querySelectorAll(".sidebar-nav .nav-item");
  const sidebar = document.getElementById("appSidebar");

  navItems.forEach((item) => {
    item.addEventListener("click", (e) => {
      // Prevent anchor jump if href is a hash
      e.preventDefault();

      // Remove active class from all items and add to clicked item
      navItems.forEach((nav) => nav.classList.remove("active"));
      item.classList.add("active");

      // On mobile, close drawer after selection
      if (window.innerWidth <= 992 && sidebar && sidebar.classList.contains("open")) {
        sidebar.classList.remove("open");
        const backdrop = document.getElementById("sidebarBackdrop");
        if (backdrop) backdrop.classList.remove("active");
        document.body.style.overflow = "";
      }
    });
  });
}

/**
 * 5. Interactive Visual Checkboxes for Sample Tasks
 * Toggles line-through styling and completed state on tasks
 */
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
