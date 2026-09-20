# StudyFlow — Smart Student Dashboard

**StudyFlow** is a modern, student-focused productivity dashboard designed to help learners manage their academic workload, track daily study missions, monitor habit streaks, and keep ahead of assignment deadlines.

---

## 📌 Project Overview

Many students struggle with fragmented tools for syllabi, homework checklists, timers, and schedules. **StudyFlow** centralizes student productivity into an elegant, distraction-free dashboard.

### Stage 2: Main Dashboard UI
In this stage, the full desktop and responsive mobile dashboard interface has been built with realistic sample student content and clean visual styling:

- **Left Sidebar Navigation**:
  - Brand header with StudyFlow logo and PRO badge
  - Navigation links: **Dashboard**, **Subjects**, **Tasks**, **Study Planner**, **Focus Timer**, **Progress**, and **Settings**
  - Student profile widget: *Alex Morgan (Computer Science • Year 2)*
  - Mobile collapsible drawer with backdrop overlay
- **Main Dashboard Header**:
  - Time-aware greeting (*Good Morning / Afternoon / Evening*)
  - Dynamic formatted date badge
  - Academic term indicator (*Fall Semester • Week 8*)
- **Featured “Today's Mission” Card**:
  - High-priority daily focus objective with progress indicator (60% Complete)
- **Academic Metrics Grid**:
  - 🔥 **Current Streak**: 12 Days (Top 5% consistency)
  - ⚡ **Total Earned XP**: 2,450 XP (Level 6 Scholar)
  - ⏱️ **Weekly Study Hours**: 18.5 / 25 hrs (with visual progress bar)
  - 🎯 **Overall Progress**: 78% Completion (with visual progress bar)
- **Detailed Content Panels**:
  - **Today's Tasks**: Interactive checklist with subject badges (*MATH 215*, *CS 201*, *PSYC 101*, *PHYS 150*) and priority tags.
  - **Upcoming Deadlines**: Chronological exam and project deadlines with date callout badges and urgency tags (*In 3 Days*, *In 5 Days*, *In 8 Days*).

---

### Stage 3: Course & Subject Management
In this stage, the full Subjects management system has been implemented with in-memory JavaScript data:
- **View Navigation**: Seamless switching between the **Dashboard** and **Subjects** workspaces via sidebar and quick links.
- **Subject Cards**: Course code badges, titles, descriptions, visual progress bars, study hours, completed tasks, and pending tasks.
- **Summary Metrics**: Quick counters for Total Subjects, Average Progress, Total Study Hours, and Active Pending Tasks.
- **Add & Edit Modal**: Dedicated form with validation for name, code, description, progress range (0-100%), hours, and task counts.
- **Delete Confirmation Dialog**: Accessible confirmation dialog to prevent accidental subject removal.
### Stage 4: Task Manager
In this stage, the full coursework Task Manager has been implemented with in-memory JavaScript data:
- **View Navigation**: Fast switching between the **Dashboard**, **Subjects**, and **Tasks** workspaces via the sidebar.
- **Task Visual States**: Clear visual differentiation for **Pending**, **Completed** (strikethrough styling + green badge), **Due Today** (amber clock pill), **Overdue** (red alert badge), and **Upcoming** (sky calendar badge).
- **Search & Filter Controls**:
  - Live text search across task titles, notes, and course names.
  - Priority filter: `All`, `High`, `Medium`, `Low`.
  - Status filter: `All`, `Pending`, `Completed`, `Due Today`, `Overdue`, `Upcoming`.
  - Subject filter: `All`, plus dynamic subjects populated from enrolled courses.
- **Interactive Checkboxes**: Instant toggle of task completion state with immediate visual update and summary stat recalculation.
- **Add & Edit Modal**: Dedicated form with validation for task title, subject selection, priority, and due date.
- **Delete Confirmation Dialog**: Custom modal preventing accidental task deletion.
- **Dynamic Sidebar Badge**: Shows active pending tasks count in real time.

---

## 🛠️ Tech Stack

- **HTML5**: Semantic document hierarchy (`<aside>`, `<main>`, `<section>`, `<article>`, `<footer>`, `<dialog>`).
- **CSS3**: Custom design system using CSS Custom Properties (deep violet/indigo theme), CSS Grid, Flexbox, modals, custom badges, and media queries.
- **Vanilla JavaScript**: In-memory state management, date classification, CRUD handlers, form validation, dynamic search/filtering, and mobile drawer.

---

## 📁 Project Structure

```text
StudyFlow/
├── index.html          # Main HTML5 entry point with dashboard, subjects & tasks workspaces
├── css/
│   └── style.css       # Design system, cards, subject grid, task manager, modals & responsive styles
├── js/
│   └── app.js          # Client-side UI interactivity, view routing, subjects & tasks CRUD operations
├── assets/
│   └── logo.svg        # Vector logo asset
└── README.md           # Project documentation and guide
```

---

## 🚀 How to Run

1. Open the project folder `StudyFlow`.
2. Double-click `index.html` to view it in any modern browser (Chrome, Edge, Firefox, Safari).
3. Click **Tasks** in the sidebar to view, add, edit, filter, or delete assignments.
4. Click **Subjects** to manage courses, or **Dashboard** to view the daily study overview.
5. Resize the window or use Developer Tools (F12) to test responsive layouts on tablet and mobile viewports.

---

## 🗺️ Roadmap & Next Stages

- [x] **Stage 1**: Initial Project Setup & Directory Scaffolding.
- [x] **Stage 2**: Main Dashboard UI & Responsive Layout.
- [x] **Stage 3**: Course & Subject Management (In-Memory CRUD).
- [x] **Stage 4**: Task Management (In-Memory CRUD, Visual States, Filters & Search).
- [ ] **Stage 5**: Interactive Pomodoro Focus Timer.
- [ ] **Stage 6**: Gamification (XP, Badges & Streaks).
- [ ] **Stage 7**: LocalStorage Persistence.
