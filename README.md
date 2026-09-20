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

## 🛠️ Tech Stack

- **HTML5**: Semantic document hierarchy (`<aside>`, `<main>`, `<section>`, `<article>`, `<footer>`).
- **CSS3**: Custom design system using CSS Custom Properties (deep violet/indigo theme), CSS Grid, Flexbox, and media queries.
- **Vanilla JavaScript**: Lightweight client logic for dynamic date, greeting, mobile drawer toggle, and task checkbox interaction.

---

## 📁 Project Structure

```text
StudyFlow/
├── index.html          # Main HTML5 entry point with dashboard layout & sidebar
├── css/
│   └── style.css       # Complete design system, cards, panels & responsive styles
├── js/
│   └── app.js          # Client-side UI interactivity (date, greeting, drawer toggle)
├── assets/
│   └── logo.svg        # Vector logo asset
└── README.md           # Project documentation and guide
```

---

## 🚀 How to Run

1. Open the project folder `StudyFlow`.
2. Double-click `index.html` to view it in any modern browser (Chrome, Edge, Firefox, Safari).
3. Resize the window or use Developer Tools (F12) to test responsive layouts on tablet and mobile viewports.

---

## 🗺️ Roadmap & Next Stages

- [x] **Stage 1**: Initial Project Setup & Directory Scaffolding.
- [x] **Stage 2**: Main Dashboard UI & Responsive Layout.
- [ ] **Stage 3**: Course & Subject Management.
- [ ] **Stage 4**: Task Management & LocalStorage Persistence.
- [ ] **Stage 5**: Interactive Pomodoro Focus Timer.
- [ ] **Stage 6**: Gamification (XP, Badges & Streaks).
