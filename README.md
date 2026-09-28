# StudyFlow — Smart Student Dashboard

[![Release](https://img.shields.io/badge/Release-v1.4.0%20%28Stable%29-4f46e5?style=flat-square)](https://github.com/)
[![License](https://img.shields.io/badge/License-MIT-10b981?style=flat-square)](LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-Vanilla%20JS%20%280%29-f59e0b?style=flat-square)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![Storage](https://img.shields.io/badge/Storage-Offline--First%20%28LocalStorage%29-6366f1?style=flat-square)](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage)
[![Privacy](https://img.shields.io/badge/Privacy-100%25%20Client--Side-0ea5e9?style=flat-square)](#-how-localstorage-is-used)

> **StudyFlow** is an all-in-one, distraction-free academic dashboard crafted for students. Built with pure **HTML5, Vanilla CSS3, and modern JavaScript**, StudyFlow consolidates assignment tracking, weekly study planning, Pomodoro focus sessions, habit streaks, gamification XP, and real-time academic analytics into a fast, private, offline-first personal command center.

---

![StudyFlow Main Dashboard Banner](assets/screenshots/dashboard.png)

---

## 📑 Table of Contents

- [📌 Project Overview](#project-overview)
- [💡 Why StudyFlow Was Created](#why-studyflow-was-created)
- [✨ Key Features](#key-features)
- [📸 Screenshots Showcase](#screenshots-showcase)
- [🛠️ Tech Stack](#tech-stack)
- [📁 Project Structure](#project-structure)
- [🚀 How to Run Locally](#how-to-run-locally)
- [📖 Example Usage Walkthrough](#example-usage-walkthrough)
- [🔍 Deep Dive: Feature Overview](#deep-dive-feature-overview)
  - [1. Intelligent Dashboard & Daily Mission](#1-intelligent-dashboard-daily-mission)
  - [2. Enrolled Subjects & Course Management](#2-enrolled-subjects-course-management)
  - [3. Coursework Task Manager](#3-coursework-task-manager)
  - [4. Weekly Study Planner](#4-weekly-study-planner)
  - [5. Pomodoro Focus Timer](#5-pomodoro-focus-timer)
  - [6. Gamification & XP Progression Engine](#6-gamification-xp-progression-engine)
  - [7. Study Streak & Habit Consistency](#7-study-streak-habit-consistency)
  - [8. Academic Analytics & SVG Progress Charts](#8-academic-analytics-svg-progress-charts)
  - [9. Global Search (`Ctrl+K`) & Deadline Alerts Hub](#9-global-search-ctrlk-deadline-alerts-hub)
  - [10. Settings, Profile Identity & Appearance](#10-settings-profile-identity-appearance)
- [💾 How LocalStorage Is Used](#how-localstorage-is-used)
- [🔮 Future Improvements & Roadmap](#future-improvements-roadmap)
- [🤝 Contributing](#contributing)
- [📄 License](#license)
- [👤 Author](#author)

---

## 📌 Project Overview

**StudyFlow** brings calm and focus back to student life. University and high school students routinely manage 4 to 6 demanding subjects simultaneously, juggling problem sets, lab reports, readings, exams, and project milestones.

Instead of forcing learners to switch between fragmented to-do apps, calendar spreadsheets, Pomodoro phone apps, and LMS portals, StudyFlow brings the entire workflow into a **single, unified, client-side web application**.

### Highlights at a Glance
- ⚡ **Zero Setup & Zero Build Tools**: No `npm install`, no Node.js compilation, and no bundlers required. Double-click `index.html` to run immediately.
- 🔒 **100% Private & Offline-First**: All course data, tasks, study logs, streak records, and profile settings are stored exclusively in your browser's `LocalStorage`. No external cloud servers, no account logins, and zero user telemetry.
- 🎨 **Modern, High-Contrast Visual Design**: Clean glassmorphism cards, responsive layouts across desktop, tablet, and mobile, customizable light/dark themes, and 6 vibrant accent color options.
- 🔔 **Subtle Audio & Feedback**: Native Web Audio API synthesis for celebratory level-ups and Pomodoro completion bells—completely zero external audio asset files.

---

## 💡 Why StudyFlow Was Created

Most students face chronic academic friction due to **digital tool fragmentation**:

1. **The Tab Overload Dilemma**: Deadlines sit in Canvas/Blackboard, schedules live in Google Calendar, tasks live in Apple Reminders or Todoist, and focus timers run on a phone across the room.
2. **Subscription Fatigue**: Simple student productivity tools frequently demand paid monthly subscriptions or lock basic features behind paywalls.
3. **Distraction & Cloud Overkill**: Apps with social feeds, excessive push notifications, and mandatory cloud logins pull student attention away from actual deep work.
4. **Lack of Positive Reinforcement**: Traditional checklists feel like an endless chore. Without visual progress feedback, study streaks, or leveling milestones, students burn out easily.

**StudyFlow** was engineered to solve these problems by providing an open, lightweight, visually captivating workspace that motivates continuous daily learning through gamified daily quests, habit tracking, and clean academic analytics.

---

## ✨ Key Features

| Feature | Description |
| :--- | :--- |
| **🎯 Daily Study Mission** | Dynamic daily objectives (e.g. *Complete 2 Tasks*, *Run Focus Session*) awarding a **+50 XP bonus** once per calendar day. |
| **📚 Course & Subject Hub** | Comprehensive course progress cards showing syllabus completion percentages, accumulated study hours, and active pending tasks. |
| **📝 Smart Task Manager** | Urgency classification (**Overdue**, **Due Today**, **Due Tomorrow**, **Upcoming**), live search, multi-criteria filtering, and instant completion toggles. |
| **📅 Weekly Study Planner** | Interactive Monday-to-Sunday visual timetable with week navigation, time block scheduling, duration badges, and course color indicators. |
| **⏱️ Pomodoro Focus Timer** | 25m Focus / 5m Short Break / 15m Long Break intervals, animated circular SVG countdown dial, course linking, and background elapsed time recovery. |
| **⚡ Gamification Engine** | Earn XP on task completion (+20 XP), focus sessions (+30 XP), and daily quests (+50 XP). Automatic level-up milestones (1,000 XP per tier) with audio fanfare. |
| **🔥 Habit Streak System** | Daily study activity deduplication, unbroken consecutive-day streak calculation, and permanent all-time longest streak tracking. |
| **📊 Academic Analytics** | High-DPI scalable SVG weekly study hours bar chart, 7-day consistency strip, priority distribution bars, and subject mastery breakdown. |
| **🔍 Global Search (`Ctrl+K`)** | Omni-search command palette modal querying tasks, subjects, and study sessions in real-time with instant view deep-linking. |
| **🔔 Deadline Alerts Hub** | Notification bell popover and dashboard alert panel grouping urgent coursework by due date with in-place completion checkboxes. |
| **🎨 Settings & Appearance** | Profile customizer (name, academic major, role initials), light/dark mode switcher, 6 accent color palettes, and storage reset utilities. |

---

## 📸 Screenshots Showcase

### 1. Main Dashboard & Daily Mission
*The centralized student command center featuring dynamic time greetings, daily study quest, key academic metrics, and active task lists.*
![StudyFlow Dashboard](assets/screenshots/dashboard.png)

---

### 2. Weekly Study Planner (Monday – Sunday)
*Interactive 7-day schedule grid with week navigation, current-day highlighting, session durations, and quick add buttons.*
![Weekly Study Planner](assets/screenshots/study-planner.png)

---

### 3. Pomodoro Focus Timer
*Clean circular countdown dial with 25/5/15 minute modes, cycle progress dots, course association, and Web Audio chimes.*
![Focus Timer](assets/screenshots/focus-timer.png)

---

### 4. Academic Progress & Analytics Dashboard
*Comprehensive performance tracking with scalable SVG weekly hours chart, 7-day consistency strip, and subject mastery cards.*
![Progress and Analytics](assets/screenshots/progress-analytics.png)

---

### 5. Coursework Task Manager
*Full CRUD task board with status classification badges (Due Today, Overdue, Upcoming), live search, and priority filters.*
![Task Manager](assets/screenshots/tasks.png)

---

### 6. Enrolled Subjects & Curriculum Management
*Course tracking cards showing real-time syllabus completion progress, study hours, and pending assignments.*
![Enrolled Subjects](assets/screenshots/subjects.png)

---

### 7. Global Search & Deadline Alerts Hub
*Smart notification popover with urgency tabs and Ctrl+K search command palette for instant navigation.*
![Deadline Alerts Hub](assets/screenshots/deadline-alerts.png)

---

### 8. Settings & Sleek Midnight Dark Mode
*Personal student profile customizer, theme selector (Light, Dark, System), 6 accent themes, and live storage diagnostics.*
![Settings Dark Mode](assets/screenshots/settings-dark.png)

---

### 9. Fully Responsive Mobile Experience
*Adaptive mobile navigation drawer, swipe-friendly day selectors, and compact metric cards for studying on the go.*
![Responsive Mobile View](assets/screenshots/mobile-view.png)

---

## 🛠️ Tech Stack

StudyFlow is built using pure web standards without bloated dependencies or build systems:

```text
┌─────────────────────────────────────────────────────────────┐
│                       StudyFlow UI                          │
├──────────────────────────────┬──────────────────────────────┤
│ HTML5                        │ Semantic Document Hierarchy  │
│                              │ <aside>, <main>, <dialog>    │
├──────────────────────────────┼──────────────────────────────┤
│ CSS3                         │ Custom Properties (Tokens)   │
│                              │ CSS Grid, Flexbox, Themes    │
├──────────────────────────────┼──────────────────────────────┤
│ Vanilla JavaScript (ES6+)    │ View Router, State Sync,     │
│                              │ Web Audio API, Pomodoro Math │
├──────────────────────────────┼──────────────────────────────┤
│ Browser LocalStorage         │ Offline-First Data Engine    │
│                              │ 14 Persistent Key Stores     │
└──────────────────────────────┴──────────────────────────────┘
```

- **Semantic HTML5**: Native dialog elements (`<dialog>`, modals), accessible ARIA roles (`role="tablist"`, `aria-label`), SVG vector graphics, and semantic layout structure.
- **Vanilla CSS3**:
  - **Design Tokens**: Standardized CSS custom properties for spacing, typography, transitions, border radiuses, and shadows.
  - **Theming Engine**: Dynamic CSS variable switching for Light Mode, Midnight Dark Mode, and 6 accent themes (`indigo`, `sky`, `emerald`, `purple`, `rose`, `amber`).
  - **Modern Layouts**: Fluid CSS Grid and Flexbox with responsive breakpoints (`1280px`, `1024px`, `768px`, `480px`).
- **Vanilla JavaScript (ES6+)**:
  - Event-driven controller pattern separating UI presentation (`js/app.js`) from data persistence (`js/storage.js`).
  - **Web Audio API**: Real-time programmatic sound synthesis generating pure oscillator frequencies for XP chimes and 4-note ascending chord fanfare upon leveling up.
  - Date math engine computing UTC midnight delta calculations to prevent timezone and daylight saving boundary errors.
- **Browser LocalStorage**: Robust offline storage engine featuring safe parsing, deep data cloning, corruption guards, and default seed fallbacks.
- **Google Fonts**: Plus Jakarta Sans typography for a contemporary, readable aesthetic.

---

## 📁 Project Structure

```text
StudyFlow/
├── assets/
│   ├── logo.svg                     # Official StudyFlow vector brand logo
│   └── screenshots/                 # Application screenshots for GitHub presentation
│       ├── dashboard.png            # Main dashboard overview
│       ├── deadline-alerts.png      # Deadline alerts hub & popover
│       ├── focus-timer.png          # Pomodoro focus timer with circular dial
│       ├── mobile-view.png          # Mobile responsive layout preview
│       ├── progress-analytics.png   # Analytics & SVG study hours chart
│       ├── settings-dark.png        # Settings view in Midnight Dark Mode
│       ├── study-planner.png        # Monday–Sunday weekly study schedule
│       ├── subjects.png             # Course and curriculum cards
│       └── tasks.png                # Coursework task manager with filters
├── css/
│   └── style.css                    # Complete design system, themes, cards & responsive rules
├── js/
│   ├── app.js                       # Main application controller, view routing & interactive UI
│   └── storage.js                   # Resilient LocalStorage persistence layer & data models
├── .gitignore                       # Git ignore configuration for OS, editor & scratch files
├── index.html                       # Semantic HTML5 single-page application & modals
└── README.md                        # Project documentation, architecture & guide
```

---

## 🚀 How to Run Locally

Because StudyFlow has **zero external package dependencies and zero build steps**, getting started takes seconds:

### Method 1: Direct File Launch (Quickest)
1. Download or clone this repository:
   ```bash
   git clone https://github.com/your-username/StudyFlow.git
   ```
2. Navigate to the project directory:
   ```bash
   cd StudyFlow
   ```
3. Double-click `index.html` (or right-click and choose **Open With** → Google Chrome, Microsoft Edge, Mozilla Firefox, or Safari).

### Method 2: Local HTTP Server (Recommended)
Running through a local web server enables optimal Web Audio API performance and matches production browser environments:

- **Using Python 3**:
  ```bash
  python -m http.server 8000
  ```
  Then open [http://localhost:8000](http://localhost:8000) in your browser.

- **Using Node.js (`npx serve`)**:
  ```bash
  npx serve .
  ```

- **Using VS Code Live Server**:
  Right-click `index.html` in VS Code and select **Open with Live Server**.

---

## 📖 Example Usage Walkthrough

Follow this quick walkthrough to experience StudyFlow's complete productivity loop:

```text
  1. Review Daily Mission ──> 2. Pick a Coursework Task ──> 3. Launch Pomodoro Timer
            │                                                      │
            ▼                                                      ▼
  4. Collect +50 XP Bonus <── 5. Advance Habit Streak <── 6. Log Study Hours to Chart
```

### 1. Check Today's Mission
- When you open the Dashboard, notice the **Today's Mission** card at the top.
- Example: *"Complete 2 Coursework Tasks (0/2 tasks - 0%)"*.
- Missions rotate automatically every day at midnight and award a **+50 XP bonus** upon completion.

### 2. Check Off Coursework Tasks
- Navigate to **Tasks** in the sidebar.
- Filter tasks by subject, priority, or status (e.g. *Due Today*).
- Check the box next to a task:
  - The task transitions to completed with strikethrough styling and a green badge.
  - A glassmorphic toast pops up: **`+20 XP Task Completed`** accompanied by a subtle audio chime.
  - Your Daily Mission progress bar advances automatically!

### 3. Start a Deep Focus Session
- Click **Focus Timer** in the sidebar.
- Select your course from the **Study Focus** dropdown (e.g. *CS 201*).
- Click **Start Focus** to begin a 25-minute Pomodoro block.
- Notice the browser tab title automatically synchronizes countdown time: `(24:59) Focus • StudyFlow`.
- When the timer reaches 00:00:
  - A soothing synthesized two-tone audio chime alerts you.
  - You earn **+30 XP**.
  - **+0.4 hours** is automatically logged to your weekly study total and to the selected course.
  - If your timer was running and you refreshed the browser, the elapsed time recovery automatically catches up without losing progress!

### 4. Maintain Your Study Streak
- Every day you complete at least one task or focus session, your **Current Streak** increments by `+1 Day`.
- Your streak card on the Dashboard and Progress page tracks your **Current Streak**, **All-Time Longest Streak**, and **Total Study Days**.

### 5. Inspect Academic Analytics
- Click **Progress** in the sidebar.
- View the scalable **Weekly Study Hours SVG Bar Chart** showing Monday through Sunday hours with daily target comparison.
- Check the **7-Day Consistency Strip** to see which days you were active.
- Review your **Course Progress & Mastery** to see where you've spent the most study time.

### 6. Quick Navigation with Global Search
- Press `Ctrl + K` (or `⌘ + K` on macOS) anywhere in the application.
- Type any keyword (e.g. *"Linear"*, *"CS 201"*, or *"Quiz"*).
- The omni-search modal lists matching tasks, subjects, and study sessions with highlighted text. Press `Enter` or click a result to jump directly to that item!

---

## 🔍 Deep Dive: Feature Overview

### 1. Intelligent Dashboard & Daily Mission
The StudyFlow Dashboard acts as your central command deck:
- **Dynamic Time Greeting**: Automatically displays *Good Morning*, *Good Afternoon*, or *Good Evening* alongside your personalized name and current academic date.
- **Daily Quests Engine**: Generates one of four structured daily missions each day:
  1. `complete_2_tasks`: Complete 2 coursework study tasks.
  2. `complete_focus_session`: Complete 1 Pomodoro focus interval (25 mins).
  3. `study_30_minutes`: Accumulate at least 30 minutes of focused study.
  4. `complete_pending_assignment`: Check off an active assignment.
- **Metric Cards Grid**: Instant visibility into Current Streak, Level & XP, Weekly Study Hours (against a 25-hour target), and Overall Course Progress.

### 2. Enrolled Subjects & Course Management
Full syllabus and course management workspace:
- **Course Progress Tracking**: View syllabus completion bars (0–100%), logged study hours, and completed vs. pending tasks.
- **Course Management (CRUD)**: Add new courses with custom course codes (e.g. *MATH 215*), titles, descriptions, study hour baselines, and custom color tags. Edit or remove courses anytime with safe confirmation dialogs.
- **Summary Metrics Bar**: High-level counters for Total Enrolled Subjects, Average Progress, Total Study Time, and Pending Tasks.

### 3. Coursework Task Manager
A high-efficiency task organizer tailored for academic coursework:
- **Urgency Classification**: Tasks are automatically evaluated against today's local date:
  - ⚠️ **Overdue**: Red highlight and alert badge (`dueDate < today`).
  - ⏱️ **Due Today**: Amber clock badge (`dueDate === today`).
  - ⚡ **Due Tomorrow**: Sky blue calendar badge (`dueDate === tomorrow`).
  - 📅 **Upcoming**: Emerald date badge (`dueDate > tomorrow`).
  - ✅ **Completed**: Green check badge with muted strikethrough typography.
- **Live Search & Multi-Filters**: Instant text search across title and notes, combined with Priority filters (*All, High, Medium, Low*), Status filters, and dynamic Subject dropdowns.
- **Interactive Checkbox Toggles**: Instant status changes with immediate metric recalculation and gamification reward triggers.

### 4. Weekly Study Planner
A Monday-to-Sunday interactive academic calendar:
- **7-Day Grid View**: Clear daily columns displaying scheduled study sessions.
- **Today Highlighting**: Automatically identifies and highlights today's column (`.is-today`) with primary accent badges.
- **Week Navigation**: Seamlessly navigate between past, current, and future weeks (`Prev Week`, `Today`, `Next Week`) with dynamic date range headers (e.g. *Sep 21 – Sep 27, 2026*).
- **Session Scheduling**: Add, edit, or delete scheduled study blocks specifying subject, start time (24h format), duration (30m to 180m), and session objectives/notes.
- **Mobile Day Switcher**: On screens ≤ 768px, an adaptive horizontal tab bar allows one-tap switching between days.

### 5. Pomodoro Focus Timer
A study timer designed according to the Pomodoro Technique:
- **Interval Modes**: 25-minute deep focus, 5-minute restorative short break, and 15-minute long break after 4 completed focus intervals.
- **Animated SVG Dial**: High-resolution circular SVG progress ring updating every second.
- **Audio Completion Alert**: Two-tone synthesized audio chime using native Web Audio API oscillators—no external MP3/WAV audio assets required.
- **Tab Title Sync**: Live countdown displayed in the browser tab title for background visibility.
- **State Recovery**: Saves active countdown state in LocalStorage. If the page is refreshed or accidentally closed, StudyFlow calculates elapsed time and resumes accurately.

### 6. Gamification & XP Progression Engine
A positive reinforcement system that rewards consistent study habits:
- **Earn XP**:
  - **+20 XP** for each coursework task completed.
  - **+30 XP** for each 25-minute Pomodoro focus block completed.
  - **+50 XP** for completing the Daily Study Mission.
- **Exploit Prevention**: Completed tasks are recorded in a permanent `awardedTaskIds` registry so unchecking and rechecking tasks cannot be exploited for duplicate XP.
- **Level Progression**: 1,000 XP per level milestone. Reaching target XP triggers a celebratory golden level-up toast and a synthesized 4-note ascending chord arpeggio. Remainder XP rolls cleanly into the next level.

### 7. Study Streak & Habit Consistency
Encourages daily academic engagement:
- **Activity-Based Recording**: A calendar day is recorded as studied when you finish a focus session or complete an academic task.
- **Deduplication**: Multiple activities on the same calendar day are deduplicated to ensure exactly one streak credit per day.
- **Streak Continuity Rules**: Consecutive calendar days increment your streak. If a day is missed, the active streak resets while preserving yesterday's progress throughout today so you have until midnight to maintain it.
- **All-Time Longest Streak**: Permanently tracks and showcases your personal best streak record.

### 8. Academic Analytics & SVG Progress Charts
A comprehensive analytics dashboard for tracking long-term academic growth:
- **Scalable Weekly Study Hours Chart**: Pure SVG bar chart displaying study hours from Monday to Sunday with rounded gradient bars, daily 3.5h target dashed reference line, and interactive session tooltips.
- **7-Day Consistency Strip**: Visual Mon–Sun indicator row showing studied status badges and today's active pulsing ring.
- **Subject Progress & Mastery**: Course progress breakdown with custom subject colors, logged hours, and task ratios.
- **Task Priority Breakdown**: Visual completion distribution across High, Medium, and Low priority assignments.

### 9. Global Search (`Ctrl+K`) & Deadline Alerts Hub
Quick access to all your academic data:
- **Global Search Command Palette**: Press `Ctrl+K` (or `⌘K`) to open an omni-search modal. Search across tasks, subjects, and planner sessions with category tabs (`All`, `Tasks`, `Subjects`, `Sessions`) and safe `<mark>` search query highlighting.
- **Deep Linking**: Selecting any search result instantly routes to the respective view and smoothly scrolls the target item into view with a visual highlight pulse.
- **Deadline Alerts Bell & Popover**: Topbar notification bell showing an active badge count for urgent tasks. Clicking the bell opens a filtered popover with urgency tabs (*Overdue, Today, Tomorrow, Upcoming*) and direct completion checkboxes.

### 10. Settings, Profile Identity & Appearance
Personalize your StudyFlow workspace:
- **Student Profile**: Customize your full name and academic major/role (e.g. *Alex Morgan • Computer Science Year 2*). Automatically generates avatar initials across the sidebar and header.
- **Theme Modes**: Switch between **Light Mode** (crisp slate surfaces), **Midnight Dark Mode** (sleek, high-contrast dark palette), and **System Mode** (automatically syncs with OS theme preferences).
- **Accent Theme Tones**: Choose from 6 curated color palettes: `Indigo` (Default), `Sky Blue`, `Emerald`, `Purple`, `Rose`, and `Amber`.
- **Live Diagnostics**: Inspect the exact byte size and item count stored in LocalStorage.
- **Data Management Modals**:
  - **Clear User Data**: Cleans custom courses, tasks, sessions, and timer logs to start with a fresh blank canvas.
  - **Reset Application**: Factory resets StudyFlow back to the default demo state with sample courses (CS 201, MATH 215, PSYC 101, PHYS 150) and starter tasks.

---

## 💾 How LocalStorage Is Used

StudyFlow follows an **offline-first, zero-backend architecture**. All data persistence is encapsulated within the `StudyFlowStorage` module (`js/storage.js`), which provides a clean abstraction over `window.localStorage`.

### LocalStorage Schema & Storage Keys

| Key | Type | Description |
| :--- | :--- | :--- |
| `studyflow_subjects` | `Array<Object>` | Enrolled courses with IDs, codes, titles, descriptions, progress %, hours, and task counters. |
| `studyflow_tasks` | `Array<Object>` | Coursework tasks with title, course ID, priority (`high`/`medium`/`low`), due date, notes, completed status, and XP award flag. |
| `studyflow_sessions` | `Array<Object>` | Scheduled planner sessions with title, subject ID, date (`YYYY-MM-DD`), start time (`HH:MM`), duration minutes, and notes. |
| `studyflow_timer_logs` | `Array<Object>` | Logged Pomodoro focus sessions with subject ID, duration in minutes, and ISO completion timestamps. |
| `studyflow_timer_state` | `Object` | Active countdown snapshot (`mode`, `remainingSeconds`, `isRunning`, `lastActiveTimestamp`, `cycleStep`, `activeSubjectId`) for browser refresh recovery. |
| `studyflow_total_study_hours` | `Number` | Cumulative total of all study hours logged across the application. |
| `studyflow_gamification` | `Object` | Gamification data: current `xp`, current `level`, `totalLifetimeXp`, `xpPerLevel` (1000), and `awardedTaskIds` array. |
| `studyflow_streak` | `Object` | Streak metrics: `currentStreak`, `longestStreak`, `studyDays` array (`YYYY-MM-DD`), `totalStudyDays`, and `lastStudyDate`. |
| `studyflow_daily_mission` | `Object` | Active daily quest: `date`, `templateId`, `title`, `description`, `target`, `currentProgress`, `completed`, and `bonusClaimed` flag. |
| `studyflow_user_name` | `String` | Personalized student name (defaults to *"Alex Morgan"*). |
| `studyflow_user_role` | `String` | Academic major, program, or term (defaults to *"Computer Science • Year 2"*). |
| `studyflow_theme` | `String` | Display theme preference: `"light"`, `"dark"`, or `"system"`. |
| `studyflow_theme_accent` | `String` | Accent color tone: `"indigo"`, `"sky"`, `"emerald"`, `"purple"`, `"rose"`, or `"amber"`. |
| `studyflow_initialized` | `String` | Flag (`"true"`) indicating that the initial starter dataset has been seeded. |

### Fault Tolerance & Error Safety
- **Storage Availability Probe**: `StudyFlowStorage.isAvailable()` writes and removes a temporary probe key (`__sf_storage_test__`) upon startup. If LocalStorage is disabled or restricted by strict browser privacy policies, StudyFlow gracefully falls back to in-memory state without crashing.
- **Corruption Resilience**: Every read operation is wrapped in safe `try/catch` JSON parsing blocks. If stored data is corrupted, malformed, or altered, StudyFlow automatically restores clean default structures.
- **Immutability & Deep Cloning**: Helper functions deep-clone default objects before returning them to prevent unintended mutations of baseline seed data.

---

## 🔮 Future Improvements & Roadmap

The following enhancements represent potential future directions for StudyFlow:

- [ ] **Calendar Export (`.ics`)**: Export scheduled study planner blocks to Apple Calendar, Google Calendar, or Outlook via downloadable `.ics` files.
- [ ] **JSON Data Backup & Restore**: One-click export and import of all StudyFlow data as a single `.json` file for transferring data across browsers or computers.
- [ ] **Customizable Pomodoro Durations**: Configurable focus and break durations in Settings (e.g. 50-minute focus / 10-minute break for longer study blocks).
- [ ] **Flashcards & Spaced Repetition**: Built-in flashcard deck system utilizing the Leitner spaced repetition algorithm for active recall study.
- [ ] **Progressive Web App (PWA)**: Web app manifest and service worker configuration allowing StudyFlow to be installed as a standalone desktop or mobile app.
- [ ] **LMS Calendar Feed Integration**: Optional iCal feed subscription to automatically pull assignment due dates from Canvas, Blackboard, or Moodle.

---

## 🤝 Contributing

Contributions, feedback, and suggestions are warmly welcome!

1. Fork the repository.
2. Create a feature branch:
   ```bash
   git checkout -b feature/amazing-feature
   ```
3. Commit your changes with clear, descriptive commit messages:
   ```bash
   git commit -m "Add amazing new feature"
   ```
4. Push to your branch:
   ```bash
   git push origin feature/amazing-feature
   ```
5. Open a Pull Request.

---

## 📄 License

This project is open-source and licensed under the **MIT License**. Feel free to use, modify, and distribute it for personal or academic purposes.

---

## 👤 Author

**StudyFlow** was conceptualized and developed with ❤️ for students worldwide.

- **GitHub**: [@Reshma-Khatun-27](https://github.com/Reshma-Khatun-27)
- **Project Repository**: [StudyFlow on GitHub](https://github.com/Reshma-Khatun-27/StudyFlow)

*If StudyFlow helps you stay organized and ace your courses, please consider giving the repository a ⭐️ on GitHub!*
