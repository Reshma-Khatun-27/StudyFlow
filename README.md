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

### Stage 5: Persistent LocalStorage Support
In this stage, a resilient browser storage layer has been introduced:
- **Clean Storage Utility (`js/storage.js`)**: Encapsulates `StudyFlowStorage` API for all LocalStorage transactions with error safety and private-browsing fallbacks.
- **Full State Persistence**:
  - **Subjects**: Add, edit, and delete operations automatically persist to `studyflow_subjects`.
  - **Tasks**: Add, edit, delete, and completion toggle states automatically persist to `studyflow_tasks`.
  - **Sessions**: Weekly study sessions persist to `studyflow_sessions`.
- **Fault-Tolerant Loading**:
  - Safe seeding: Automatically seeds realistic starter data when storage is empty.
  - Corrupted data protection: Safely catches malformed JSON or non-array data without crashing the UI.
- **Refresh Tested**: Page reloads preserve all changes, newly added entities, and completion states.

---

### Stage 6: Weekly Study Planner
In this stage, the interactive Monday-to-Sunday Weekly Study Planner has been implemented:
- **Monday–Sunday Calendar Grid**:
  - 7 organized daily columns displaying scheduled study sessions.
  - Automatic identification and highlighting of today's column (`.is-today` with visual primary badge).
  - Quick summary stats bar displaying Total Sessions, Total Scheduled Study Hours, Top Focus Subject, and Today's Session Count.
- **Week Navigation**:
  - `Prev Week`, `Today`, and `Next Week` controls with dynamic week date range display (e.g. *Sep 14 – Sep 20, 2026*).
- **Study Session Management (Full CRUD)**:
  - **Add Session**: Schedule topic/title, select enrolled subject, select date, set 24-hour start time, choose duration (30m to 180m), and add optional goals/notes.
  - **Pre-filled Quick Add**: Clicking `+ Add Session` in an empty day slot or column footer pre-populates that day's date automatically.
  - **Edit Session**: Update study block details, subject, timing, and notes.
  - **Delete Session**: Confirmation dialog to prevent accidental deletion of study commitments.
- **Subject Association**: Integrates directly with enrolled courses from the Subjects feature, applying course color indicators and course codes.
- **Full Persistence**: Automatically saves and synchronizes study sessions with `StudyFlowStorage` (`studyflow_sessions`).
- **Responsive Mobile Day Selector**: On mobile screens (≤768px), an adaptive horizontal day-tab bar enables seamless one-tap switching between days.

### Stage 7: Focus Timer
In this stage, the full Pomodoro Focus Timer system has been implemented:
- **Pomodoro Time Cycles**:
  - **Focus Mode**: Default 25-minute deep work intervals.
  - **Short Break Mode**: 5-minute restorative intervals.
  - **Long Break Mode**: 15-minute extended recovery intervals after 4 completed focus blocks.
- **Controls & Interaction**:
  - **Start / Pause / Resume**: Fluid playback controls with immediate SVG dial and digit feedback.
  - **Reset**: Resets current interval to default duration.
  - **Skip**: Seamless transition between focus and break sessions.
  - **Browser Tab Sync**: Real-time timer countdown reflected in window tab title (e.g. `(24:15) Focus • StudyFlow`).
- **Subject Course Linking**:
  - Select active course from enrolled subjects dropdown or keep as General Study.
  - Shows dynamic subject color indicator dot directly inside the dial.
- **Completion Handling**:
  - Synthesized Web Audio API completion chime (two-tone chime with zero asset file dependencies).
  - Automatically records completed study session with duration, subject, and completion timestamp.
  - Increments **Total Study Hours** (+0.4 hrs / 25 mins) and synchronizes both `#cardStudyHours` and the selected subject's accumulated study hours.
  - Displays celebratory completion banner with quick 1-click action to begin break.
- **Full State Persistence & Refresh Recovery**:
  - Stores active timer status, remaining seconds, interval mode, cycle step, and session history in `studyflow_timer_state` and `studyflow_timer_logs`.
  - Calculates background elapsed time upon browser refresh, seamlessly resuming the active countdown or triggering completion if the timer finished while away.

### Stage 8: Gamification & XP System
In this stage, the student gamification and leveling system has been implemented:
- **XP Rewards**:
  - **Task Completion**: **+20 XP** awarded whenever an active coursework task is checked as done.
  - **Focus Session Completion**: **+30 XP** awarded upon finishing a 25-minute Pomodoro study block.
- **Level Progression Engine**:
  - Clear level milestones (1,000 XP per level, e.g. `LEVEL 3: 820 / 1,000 XP`).
  - **Automatic Level-Up**: When earned XP reaches or exceeds 1,000 XP, the learner's level automatically increases (e.g. to `LEVEL 4`).
  - **Remainder Reset**: Progress toward the next level appropriately retains the overflow remainder (e.g., 1,020 XP resets cleanly to `20 / 1,000 XP`).
- **Duplicate Prevention**:
  - Prevents duplicate XP from repeatedly clicking, unchecking, or re-checking the same completed task.
  - Maintains an awarded tasks registry (`awardedTaskIds`) and task-level metadata (`xpAwarded: true`).
- **Dashboard Synchronization**:
  - Live Dashboard Card 2 (`#cardXp`) dynamically updates:
    - Level Badge: `⚡ LEVEL 3`
    - Current & Target XP: `820 / 1,000 XP`
    - Smooth animated progress fill bar (e.g. `82%`)
    - Subtext counter: `180 XP needed for Level 4`
- **Audio & Visual Feedback**:
  - Non-intrusive glassmorphic floating XP toasts (`+20 XP Task Completed`, `+30 XP Focus Session`).
  - Celebratory gold level-up toast (`👑 LEVEL UP! Reached Level 4`).
  - Web Audio API synthesized chimes: bright ping for XP awards and a 4-note ascending chord arpeggio for level-up.
- **Full LocalStorage Persistence**:
  - Persists XP, level, total lifetime XP, and awarded task registry in `studyflow_gamification`.
  - Seamlessly reloads and maintains level progress across page refreshes.

---

### Stage 9: Study Streak System
In this stage, the habit streak tracking system has been implemented:
- **Activity-Based Tracking**:
  - Automatically records study activity upon completion of Pomodoro focus sessions (25-minute deep focus interval) or completed coursework tasks.
  - A study day counts only when valid study activity is completed.
  - Multiple sessions or tasks on the same calendar day are deduplicated and do not create multiple streak days.
- **Consecutive Days & Broken Streak Rules**:
  - Consecutive calendar days increment the active streak (`+1 Day`).
  - Missing an entire calendar day breaks the streak (resets to `0` if unbroken activity ceases, or restarts at `1` upon completing the next study session).
  - Preserves yesterday's streak during the current day so the student has the entire day to continue their streak.
- **Permanent Longest Streak**:
  - Automatically records and permanently maintains the student's all-time longest streak in LocalStorage.
  - Never decrements, even when an active streak is broken.
- **Clean Dashboard Metric Card**:
  - Refactored `#cardStreak` to display:
    - **Current Streak**: Main bold day counter (`#cardStreakCurrent`).
    - **Longest Streak**: Secondary stat pill (`#cardStreakLongest`).
    - **Total Study Days**: All-time unique study days count (`#cardStreakTotalDays`).
    - **Status Badge & Guidance Subtext**: Contextual message indicating whether today's activity is complete or pending.
  - Clean, distraction-free aesthetic with zero unnecessary gamification clutter.
- **Full Persistence**:
  - Persists streak metrics, study days set, and activity history to `studyflow_streak` in LocalStorage.
  - Safely handles page refreshes and multi-day browser return visits.

---

### Stage 10: Today's Mission & Daily Quests
In this stage, the dynamic daily mission system has been implemented:
- **Four Core Daily Mission Types**:
  - **Complete 2 Tasks** (`complete_2_tasks`): Complete 2 coursework study tasks.
  - **Complete One Focus Session** (`complete_focus_session`): Complete 1 Pomodoro focus interval (25 mins).
  - **Study for 30 Minutes** (`study_30_minutes`): Accumulate at least 30 minutes of focused study time.
  - **Complete a Pending Assignment** (`complete_pending_assignment`): Complete 1 pending assignment.
- **Dynamic Dashboard Mission Card**:
  - Highlights the day's assigned mission with icon, category tag, title, detailed description, and a `+50 XP Bonus` badge.
  - Interactive visual progress bar (0% to 100%) and counter (e.g. `1 / 2 Tasks (50%)`).
  - Contextual status pill (`In Progress` vs `✅ Completed!`).
  - Glassmorphic daily reward widget that transitions to celebratory styling upon completion.
- **+50 XP Bonus Award & Duplicate Protection**:
  - Completing the day's mission immediately awards a **+50 XP bonus** and triggers an animated floating XP toast.
  - Strict duplicate prevention ensures the mission bonus is awarded only once per calendar day, even if tasks or focus sessions are repeatedly triggered.
- **Calendar Day Rollover**:
  - Each calendar day automatically generates a new mission tailored for that day with progress reset to 0 and fresh +50 XP bonus eligibility.
- **Full LocalStorage Persistence**:
  - Persists active mission, progress, completion status, and award flags to `studyflow_daily_mission`.

---

## 🛠️ Tech Stack

- **HTML5**: Semantic document hierarchy (`<aside>`, `<main>`, `<section>`, `<article>`, `<footer>`, `<dialog>`, SVG circular dial).
- **CSS3**: Custom design system using CSS Custom Properties (deep violet/indigo theme), CSS Grid, Flexbox, modals, custom badges, animated SVG dials, floating toasts, mission card, and media queries.
- **Vanilla JavaScript**: Modular `StudyFlowStorage` utility, in-memory state synchronization, Web Audio API synthesis, gamification leveling engine, calendar week math, timer state recovery, streak tracking engine, daily mission system, and CRUD handlers.

---

## 📁 Project Structure

```text
StudyFlow/
├── index.html          # Main HTML5 entry point with dashboard, today's mission card, subjects, tasks, planner, focus timer & streak card
├── css/
│   └── style.css       # Design system, cards, mission card, subject grid, task manager, weekly planner, focus timer, streak card & styles
├── js/
│   ├── storage.js      # LocalStorage persistence utility module (StudyFlowStorage with streak & daily mission engines)
│   └── app.js          # UI interactivity, view routing, subjects, tasks, planner, focus timer, gamification, streak & mission system
├── assets/
│   └── logo.svg        # Vector logo asset
└── README.md           # Project documentation and guide
```

---

## 🚀 How to Run

1. Open the project folder `StudyFlow`.
2. Double-click `index.html` to view it in any modern browser (Chrome, Edge, Firefox, Safari).
3. Check off tasks or run the Focus Timer to progress toward **Today's Mission** and earn the +50 XP bonus!
4. Watch the Study Streak card advance and track your current streak, longest streak, and total study days!
5. Refresh the browser at any time — all tasks, planner sessions, timer stats, XP, levels, streak records, and daily mission state remain saved!
6. Click **Progress** in the sidebar to view full academic analytics, weekly hours bar chart, subject mastery, and habit consistency!

---

### Stage 11: Progress & Analytics Dashboard
In this stage, the full Progress Analytics workspace has been implemented:
- **Real-Time Academic Performance Metrics**:
  - **Weekly Study Hours**: Total accumulated study time with progress toward the 25.0 hr weekly goal and remaining hours needed.
  - **Coursework Tasks**: Real-time counter of completed vs total tasks, completion percentage, and active pending count.
  - **Focus Sessions**: Total Pomodoro blocks logged, total deep focus minutes/hours, and average session duration.
  - **Total Earned XP**: Lifetime XP counter, current Level tier, and animated progress bar toward next level.
- **Habit Streak & Consistency Showcase**:
  - **Current Streak**, **Longest Streak**, and **Total Study Days** metric cards.
  - **7-Day Consistency Strip (Mon–Sun)**: Real-time visual tracking with studied status badges, active indicators, and today's status pulse.
- **Visual Analytics Charts**:
  - **Weekly Study Hours SVG Bar Chart**: Scalable, high-DPI bar chart showing study hours by day of the week (Monday through Sunday) with rounded gradient bars, daily target reference line, and interactive session tooltips.
  - **Subject Progress & Mastery List**: Dynamic course progress bars with subject color badges, study hours per course, and completed vs pending task badges.
  - **Task Priority Breakdown**: High, Medium, and Low urgency completion distribution with color-coded progress bars.
  - **Focus Time by Subject**: Pomodoro distribution across enrolled courses and General Study.
- **Zero Fake Statistics & 100% Reactivity**:
  - Automatically updates when tasks are completed or toggled.
  - Automatically updates when focus sessions finish in Focus Timer.
  - Automatically updates when courses are added, edited, or removed.
- **Responsive Layout**:
  - Seamless desktop multi-column analytics grid, tablet 2-column flow, and touch-optimized mobile layout.

---

### Stage 12: Global Search & Deadline Alerts
In this stage, comprehensive Global Search and smart Deadline Alerts have been implemented:
- **Global Search Command Palette Modal (`Ctrl+K` / `⌘K`)**:
  - **Omni-Search Engine**: Real-time querying across **Tasks**, **Subjects**, and **Study Planner Sessions**.
  - **Multi-Field Matching**: Matches task titles, notes, priority levels, due dates, course codes, subject names, and planner notes.
  - **Category Tabs**: Instant switching between `All`, `📝 Tasks`, `📚 Subjects`, and `📅 Sessions` with live count badges.
  - **Search Highlighting**: Automatic `<mark class="result-highlight">` matching with case-insensitivity, regex safety, and XSS sanitization.
  - **Keyboard Navigation**: Full arrow key traversal (`↑`/`↓`), `Enter` to select, and `Escape` to dismiss.
  - **Instant Deep-Linking**: Selecting any search result switches to the appropriate view and smoothly scrolls/pulses the target element.
- **Smart Deadline Alerts Hub & Visual Urgency**:
  - **4 Distinct Deadline States**:
    - ⚠️ **Overdue**: Tasks past their due date (`diff < 0`) with red border indicators and pulsating badges.
    - ⏱️ **Due Today**: Tasks due on the user's current local calendar date (`diff === 0`) with amber badges.
    - ⚡ **Due Tomorrow**: Tasks due the next calendar day (`diff === 1`) with sky-blue badges.
    - 📅 **Upcoming**: Tasks due further in the future (`diff > 1`) with emerald badges.
  - **Zero Push Notification Requests**: 100% visual indicator badges and notification alert hub — never prompts browser push permissions.
  - **Local Date Accuracy**: Uses UTC midnight delta calculation to prevent timezone or daylight savings errors across month and year boundaries.
  - **Interactive Popover & Dashboard Panel**:
    - Topbar notification bell with animated badge and popover dropdown.
    - Urgency filter tabs (`All`, `Overdue`, `Today`, `Tomorrow`, `Upcoming`).
    - Direct task completion toggle checkboxes that instantly award XP, progress missions, and update badge counts in real time.

---

## 🗺️ Roadmap & Next Stages

- [x] **Stage 1**: Initial Project Setup & Scaffolding.
- [x] **Stage 2**: Main Dashboard UI & Responsive Layout.
- [x] **Stage 3**: Course & Subject Management.
- [x] **Stage 4**: Task Management (Visual States, Filters & Search).
- [x] **Stage 5**: Persistent LocalStorage Support (`js/storage.js`).
- [x] **Stage 6**: Weekly Study Planner (Monday–Sunday, Sessions CRUD, Persistence).
- [x] **Stage 7**: Interactive Pomodoro Focus Timer.
- [x] **Stage 8**: Gamification & XP System.
- [x] **Stage 9**: Study Streak System.
- [x] **Stage 10**: Today's Mission & Daily Quests.
- [x] **Stage 11**: Progress Analytics Page & Real-Time Visualization.
- [x] **Stage 12**: Global Search & Deadline Alerts.

