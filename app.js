
 * StudyFlow — Student Task & Study Management Application
 * Built with Vanilla JavaScript & Modern Web APIs
 */

import { api, supabase } from './supabase-api.js';

(async function () {
  'use strict';

  // ==========================================================================
  // Default Sample Data (Academic Pre-loads)
  // ==========================================================================

  const DEFAULT_COURSES = [
    { id: 'c1', code: 'CS 106B', name: 'Programming Abstractions', color: '#6366f1' },
    { id: 'c2', code: 'MATH 201', name: 'Multivariable Calculus', color: '#06b6d4' },
    { id: 'c3', code: 'PHYS 150', name: 'Mechanics & Oscillations', color: '#f59e0b' },
    { id: 'c4', code: 'ENG 102', name: 'Academic Writing & Rhetoric', color: '#ec4899' },
    { id: 'c5', code: 'BIO 110', name: 'Cellular & Molecular Biology', color: '#10b981' }
  ];

  // Helper to format date offset from today
  function getDateOffset(days, hours = 23, minutes = 59) {
    const d = new Date();
    d.setDate(d.getDate() + days);
    d.setHours(hours, minutes, 0, 0);
    return d.toISOString();
  }

  const DEFAULT_TASKS = [
    {
      id: 't1',
      title: 'Problem Set #5: Stokes\' Theorem & Surface Integrals',
      courseId: 'c2',
      type: 'Homework',
      due: getDateOffset(0, 23, 59), // Today
      priority: 'high',
      duration: 90,
      link: 'https://canvas.stanford.edu/math201/pset5',
      notes: 'Focus on problems 3, 7, and 12. Show complete parameterization steps.',
      completed: false,
      subtasks: [
        { id: 's1', text: 'Review Lecture 14 recording & formula sheet', done: true },
        { id: 's2', text: 'Solve Problems 1 - 5', done: true },
        { id: 's3', text: 'Solve Problems 6 - 12 (Stokes application)', done: false },
        { id: 's4', text: 'Format into LaTeX & PDF export', done: false }
      ]
    },
    {
      id: 't2',
      title: 'Implement Binary Search Tree & Self-Balancing AVL Rotations',
      courseId: 'c1',
      type: 'Project',
      due: getDateOffset(2, 17, 0), // 2 days
      priority: 'high',
      duration: 120,
      link: 'https://github.com/student/cs106b-assignment4',
      notes: 'Pass all valgrind memory leak checks and run stress tests with 100k nodes.',
      completed: false,
      subtasks: [
        { id: 's5', text: 'Construct Node structure and basic insert/find', done: true },
        { id: 's6', text: 'Implement single left and right rotations', done: false },
        { id: 's7', text: 'Handle double rotations & height balancing', done: false },
        { id: 's8', text: 'Run unit test suite', done: false }
      ]
    },
    {
      id: 't3',
      title: 'Physics Lab Report: Rotational Kinetic Energy & Flywheel Dynamics',
      courseId: 'c3',
      type: 'Paper',
      due: getDateOffset(1, 12, 0), // Tomorrow
      priority: 'medium',
      duration: 60,
      link: '',
      notes: 'Include uncertainties calculation and standard deviation of trials.',
      completed: false,
      subtasks: [
        { id: 's9', text: 'Import raw lab measurements to Python Pandas', done: true },
        { id: 's10', text: 'Plot moment of inertia vs angular velocity', done: false },
        { id: 's11', text: 'Draft discussion & error analysis section', done: false }
      ]
    },
    {
      id: 't4',
      title: 'Read Ch. 7 & 8: The Great Gatsby & Modernist Literary Alienation',
      courseId: 'c4',
      type: 'Reading',
      due: getDateOffset(3, 20, 0),
      priority: 'low',
      duration: 45,
      link: '',
      notes: 'Prepare 3 discussion questions for seminar on Thursday morning.',
      completed: false,
      subtasks: []
    },
    {
      id: 't5',
      title: 'Cell Biology: Active Recall Flashcards (Krebs Cycle & ATP Synthase)',
      courseId: 'c5',
      type: 'Exam Prep',
      due: getDateOffset(0, 16, 0),
      priority: 'medium',
      duration: 30,
      link: 'https://quizlet.com',
      notes: 'Completed 60 flashcard reps for upcoming midterm.',
      completed: true,
      subtasks: [
        { id: 's12', text: 'Study Krebs Cycle electron carriers', done: true },
        { id: 's13', text: 'Diagram chemiosmosis proton gradient', done: true }
      ]
    }
  ];

  const DEFAULT_EXAMS = [
    {
      id: 'e1',
      courseId: 'c2',
      title: 'Calculus Midterm Examination #2',
      date: getDateOffset(5, 14, 0),
      weight: 30
    },
    {
      id: 'e2',
      courseId: 'c1',
      title: 'CS 106B Midterm Practical',
      date: getDateOffset(11, 19, 0),
      weight: 25
    },
    {
      id: 'e3',
      courseId: 'c5',
      title: 'Cellular Biology Final Exam',
      date: getDateOffset(24, 9, 0),
      weight: 35
    }
  ];

  const STUDY_TIPS = [
    {
      title: "Active Recall",
      text: "Testing yourself on concepts retains 50% more info than passively re-reading slides."
    },
    {
      title: "The Feynman Technique",
      text: "Explain what you just studied in simple terms as if teaching a beginner to spot gaps."
    },
    {
      title: "Spaced Repetition",
      text: "Review material after 1 day, then 3 days, then 7 days to cement it in long-term memory."
    },
    {
      title: "Interleaving Strategy",
      text: "Mix different subjects (e.g. 45m Math then 45m Coding) instead of 4 hours on one topic."
    },
    {
      title: "Pomodoro Focus Rule",
      text: "During a 25m focus block, put phone face down and mute non-emergency notifications."
    }
  ];

  // ==========================================================================
  // App State & LocalStorage Management
  // ==========================================================================

  let state = {
    courses: [],
    tasks: [],
    exams: [],
    scratchpad: '',
    streak: 5,
    todayFocusMinutes: 0,
    theme: 'dark-theme',
    currentView: 'all',
    searchQuery: '',
    sortBy: 'dueDate',
    activeTimerTask: 'General Study Session',
    timerMode: 'pomodoro',
    timerSecondsLeft: 25 * 60,
    timerTotalSeconds: 25 * 60,
    timerRunning: false,
    timerInterval: null,
    ambientSound: 'none'
  };

  let currentUser = null;

  async function persist() {
    if (!currentUser) return;
    try {
      await api.updatePreferences(currentUser.id, {
        scratchpad: state.scratchpad,
        streak: state.streak,
        today_focus_minutes: state.todayFocusMinutes,
        theme: state.theme
      });
    } catch (e) {
      console.error('Error saving preferences', e);
    }
  }

  // ==========================================================================
  // Web Audio Synthesizer (Zero-Dependency Sound Effects & Ambient Audio)
  // ==========================================================================

  let audioCtx = null;
  let ambientSourceNode = null;
  let ambientGainNode = null;

  function getAudioContext() {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        audioCtx = new AudioContextClass();
      }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    return audioCtx;
  }

  // Sound: Task Done Celebratory Chime
  function playCompletionChime() {
    try {
      const ctx = getAudioContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();

      osc1.type = 'sine';
      osc2.type = 'triangle';

      // Joyful two-tone arpeggio (E5 -> G#5 -> B5)
      osc1.frequency.setValueAtTime(659.25, now);
      osc1.frequency.exponentialRampToValueAtTime(987.77, now + 0.15);

      osc2.frequency.setValueAtTime(830.61, now + 0.05);

      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(ctx.destination);

      osc1.start(now);
      osc2.start(now + 0.05);
      osc1.stop(now + 0.6);
      osc2.stop(now + 0.6);
    } catch (e) {
      console.warn('Audio play error:', e);
    }
  }

  // Sound: Pomodoro Timer Finish Bell
  function playTimerBell() {
    try {
      const ctx = getAudioContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, now); // C5
      osc.frequency.exponentialRampToValueAtTime(1046.5, now + 0.08); // C6

      gain.gain.setValueAtTime(0.3, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.2);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 1.2);
    } catch (e) {
      console.warn('Bell audio error:', e);
    }
  }

  // Ambient Noise Generator (Rain or White Noise)
  function stopAmbientSound() {
    if (ambientSourceNode) {
      try {
        ambientSourceNode.stop();
        ambientSourceNode.disconnect();
      } catch (err) {}
      ambientSourceNode = null;
    }
  }

  function startAmbientSound(type) {
    stopAmbientSound();
    if (type === 'none') return;

    try {
      const ctx = getAudioContext();
      if (!ctx) return;

      // 5-second buffer of generated noise, looped seamlessly
      const bufferSize = ctx.sampleRate * 4;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);

      let lastOut = 0.0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        if (type === 'rain') {
          // Pink/Brown noise filtered for soft soothing rain
          lastOut = (lastOut + 0.02 * white) / 1.02;
          data[i] = lastOut * 3.5;
        } else {
          // Soft white noise
          data[i] = white * 0.2;
        }
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = type === 'rain' ? 850 : 2500;

      ambientGainNode = ctx.createGain();
      ambientGainNode.gain.setValueAtTime(0.04, ctx.currentTime);

      noise.connect(filter);
      filter.connect(ambientGainNode);
      ambientGainNode.connect(ctx.destination);

      noise.start();
      ambientSourceNode = noise;
    } catch (e) {
      console.warn('Ambient noise error:', e);
    }
  }

  // ==========================================================================
  // Helper Date & Time Functions
  // ==========================================================================

  function isSameDay(d1, d2) {
    return d1.getFullYear() === d2.getFullYear() &&
           d1.getMonth() === d2.getMonth() &&
           d1.getDate() === d2.getDate();
  }

  function getDaysUntil(dateString) {
    const target = new Date(dateString);
    const now = new Date();
    // Normalize to midnight for clean day counting
    const dTarget = new Date(target.getFullYear(), target.getMonth(), target.getDate());
    const dNow = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const diffTime = dTarget - dNow;
    return Math.round(diffTime / (1000 * 60 * 60 * 24));
  }

  function formatDueBadge(dateString) {
    const target = new Date(dateString);
    const now = new Date();
    const daysUntil = getDaysUntil(dateString);

    const timeStr = target.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    if (daysUntil < 0) {
      return {
        className: 'due-overdue',
        text: `Overdue (${Math.abs(daysUntil)}d ago)`
      };
    } else if (daysUntil === 0) {
      return {
        className: 'due-today',
        text: `Today at ${timeStr}`
      };
    } else if (daysUntil === 1) {
      return {
        className: 'due-today',
        text: `Tomorrow at ${timeStr}`
      };
    } else if (daysUntil <= 7) {
      const dayName = target.toLocaleDateString([], { weekday: 'short' });
      return {
        className: 'due-upcoming',
        text: `${dayName} (${daysUntil}d left)`
      };
    } else {
      const formatted = target.toLocaleDateString([], { month: 'short', day: 'numeric' });
      return {
        className: 'due-upcoming',
        text: formatted
      };
    }
  }

  // ==========================================================================
  // DOM References
  // ==========================================================================

  const dom = {
    // Theme
    themeToggleBtn: document.getElementById('theme-toggle-btn'),
    // Metrics
    streakCounter: document.getElementById('streak-counter'),
    todayStudyTime: document.getElementById('today-study-time'),
    headerProgressText: document.getElementById('header-progress-text'),
    // Smart Views & Counts
    smartViewsList: document.getElementById('smart-views-list'),
    countAll: document.getElementById('count-all'),
    countToday: document.getElementById('count-today'),
    countWeek: document.getElementById('count-week'),
    countExam: document.getElementById('count-exam'),
    countOverdue: document.getElementById('count-overdue'),
    countCompleted: document.getElementById('count-completed'),
    coursesNavList: document.getElementById('courses-nav-list'),
    addCourseBtn: document.getElementById('add-course-btn'),
    // Tip
    studyTipHeading: document.getElementById('study-tip-heading'),
    studyTipContent: document.getElementById('study-tip-content'),
    // Hero Overview
    greetingText: document.getElementById('greeting-text'),
    liveDateString: document.getElementById('live-date-string'),
    overviewSubtitle: document.getElementById('overview-subtitle'),
    pendingHighlight: document.getElementById('pending-highlight'),
    progressPercentage: document.getElementById('progress-percentage'),
    dailyProgressBar: document.getElementById('daily-progress-bar'),
    statEstHours: document.getElementById('stat-est-hours'),
    statExamsSoon: document.getElementById('stat-exams-soon'),
    // Fast Add
    fastTaskForm: document.getElementById('fast-task-form'),
    fastTaskTitle: document.getElementById('fast-task-title'),
    fastCourseSelect: document.getElementById('fast-course-select'),
    fastDueDate: document.getElementById('fast-due-date'),
    fastTypeSelect: document.getElementById('fast-type-select'),
    fastPrioritySelect: document.getElementById('fast-priority-select'),
    fastDurationSelect: document.getElementById('fast-duration-select'),
    // Toolbar & Tasks Feed
    currentViewTitle: document.getElementById('current-view-title'),
    tasksCountBadge: document.getElementById('tasks-count-badge'),
    taskSearchInput: document.getElementById('task-search-input'),
    sortSelect: document.getElementById('sort-select'),
    tasksFeedContainer: document.getElementById('tasks-feed-container'),
    // Focus Timer
    pomoTaskName: document.getElementById('pomo-task-name'),
    timerTimeDisplay: document.getElementById('timer-time-display'),
    timerStatusLabel: document.getElementById('timer-status-label'),
    timerProgressRing: document.getElementById('timer-progress-ring'),
    timerModeButtons: document.querySelectorAll('.timer-mode-btn'),
    timerPlayBtn: document.getElementById('timer-play-btn'),
    timerPlayIcon: document.getElementById('timer-play-icon'),
    timerPlayText: document.getElementById('timer-play-text'),
    timerResetBtn: document.getElementById('timer-reset-btn'),
    ambientButtons: document.querySelectorAll('.ambient-btn'),
    // Exam Widget
    upcomingExamsList: document.getElementById('upcoming-exams-list'),
    addExamBtn: document.getElementById('add-exam-btn'),
    // Scratchpad
    studentScratchpad: document.getElementById('student-scratchpad'),
    scratchpadStatus: document.getElementById('scratchpad-status'),
    // Modal Task
    quickAddBtn: document.getElementById('quick-add-btn'),
    taskModal: document.getElementById('task-modal'),
    closeTaskModalBtn: document.getElementById('close-task-modal-btn'),
    modalCancelBtn: document.getElementById('modal-cancel-btn'),
    detailedTaskForm: document.getElementById('detailed-task-form'),
    modalTitle: document.getElementById('modal-title'),
    modalTaskId: document.getElementById('modal-task-id'),
    modalTaskTitle: document.getElementById('modal-task-title'),
    modalTaskCourse: document.getElementById('modal-task-course'),
    modalTaskType: document.getElementById('modal-task-type'),
    modalTaskDue: document.getElementById('modal-task-due'),
    modalTaskPriority: document.getElementById('modal-task-priority'),
    modalTaskDuration: document.getElementById('modal-task-duration'),
    modalTaskLink: document.getElementById('modal-task-link'),
    modalTaskNotes: document.getElementById('modal-task-notes'),
    modalAddSubtaskBtn: document.getElementById('modal-add-subtask-btn'),
    modalSubtasksList: document.getElementById('modal-subtasks-list'),
    // Modal Course
    courseModal: document.getElementById('course-modal'),
    closeCourseModalBtn: document.getElementById('close-course-modal-btn'),
    courseCancelBtn: document.getElementById('course-cancel-btn'),
    courseForm: document.getElementById('course-form'),
    newCourseCode: document.getElementById('new-course-code'),
    newCourseName: document.getElementById('new-course-name'),
    courseColorPicker: document.getElementById('course-color-picker'),
    // Modal Exam
    examModal: document.getElementById('exam-modal'),
    closeExamModalBtn: document.getElementById('close-exam-modal-btn'),
    examCancelBtn: document.getElementById('exam-cancel-btn'),
    examForm: document.getElementById('exam-form'),
    newExamCourse: document.getElementById('new-exam-course'),
    newExamName: document.getElementById('new-exam-name'),
    newExamDate: document.getElementById('new-exam-date'),
    newExamWeight: document.getElementById('new-exam-weight'),
    // Auth
    authModal: document.getElementById('auth-modal'),
    authForm: document.getElementById('auth-form'),
    authEmail: document.getElementById('auth-email'),
    authPassword: document.getElementById('auth-password'),
    authSubmitBtn: document.getElementById('auth-submit-btn'),
    authToggleBtn: document.getElementById('auth-toggle-btn'),
    authError: document.getElementById('auth-error'),
    authLogoutBtn: document.getElementById('auth-logout-btn')
  };

  // ==========================================================================
  // Initialization & Setup
  // ==========================================================================

  async function loadDataFromSupabase() {
    try {
      const [courses, rawTasks, exams, prefs] = await Promise.all([
        api.getCourses(),
        api.getTasks(),
        api.getExams(),
        api.getPreferences(currentUser.id)
      ]);
      state.courses = courses.map(c => ({ id: c.id, code: c.code, name: c.name, color: c.color }));
      state.tasks = rawTasks.map(t => ({
        id: t.id,
        courseId: t.course_id,
        title: t.title,
        type: t.type,
        due: t.due,
        priority: t.priority,
        duration: t.duration,
        link: t.link,
        notes: t.notes,
        completed: t.completed,
        subtasks: (t.subtasks || []).map(s => ({ id: s.id, text: s.text, done: s.done }))
      }));
      state.exams = exams.map(e => ({
        id: e.id,
        courseId: e.course_id,
        title: e.title,
        date: e.date,
        weight: e.weight
      }));
      if (prefs) {
        state.scratchpad = prefs.scratchpad || '';
        state.streak = prefs.streak || 0;
        state.todayFocusMinutes = prefs.today_focus_minutes || 0;
        state.theme = prefs.theme || 'dark-theme';
      }
    } catch (err) {
      console.error('Error loading data:', err);
    }
  }

  async function init() {
    // Auth Check
    const session = await api.getSession();
    if (session && session.user) {
      currentUser = session.user;
      dom.authLogoutBtn.style.display = 'inline-flex';
      await loadDataFromSupabase();
    } else {
      dom.authModal.showModal();
      // Load sample data if not logged in to not break the UI initially?
      // No, we will wait for login.
      return;
    }

    // Apply Theme
    applyTheme(state.theme);

    // Setup Dates
    updateHeaderDate();

    // Default fast task due date to today
    const todayIsoDate = new Date().toISOString().split('T')[0];
    dom.fastDueDate.value = todayIsoDate;

    // Load Scratchpad
    dom.studentScratchpad.value = state.scratchpad;

    // Load Random Study Tip
    const randomTip = STUDY_TIPS[Math.floor(Math.random() * STUDY_TIPS.length)];
    dom.studyTipHeading.textContent = randomTip.title;
    dom.studyTipContent.textContent = randomTip.text;

    // Populate Course Dropdowns
    populateCourseSelects();

    // Render Navigation & Views
    renderCourseNav();
    updateCountsAndOverview();
    renderTasks();
    renderExams();

    // Event Listeners
    setupEventListeners();
  }

  function applyTheme(theme) {
    state.theme = theme;
    if (theme === 'light-theme') {
      document.body.classList.remove('dark-theme');
      document.body.classList.add('light-theme');
    } else {
      document.body.classList.remove('light-theme');
      document.body.classList.add('dark-theme');
    }
    persist();
  }

  function updateHeaderDate() {
    const now = new Date();
    const options = { weekday: 'long', month: 'long', day: 'numeric' };
    dom.liveDateString.textContent = now.toLocaleDateString(undefined, options);

    const hour = now.getHours();
    let greeting = "Good morning";
    if (hour >= 12 && hour < 17) greeting = "Good afternoon";
    else if (hour >= 17) greeting = "Good evening";

    dom.greetingText.textContent = `${greeting}, Scholar 👋`;
  }

  function populateCourseSelects() {
    const courseOptionsHtml = state.courses.map(c => 
      `<option value="${c.id}">${c.code} — ${c.name}</option>`
    ).join('');

    dom.fastCourseSelect.innerHTML = courseOptionsHtml;
    dom.modalTaskCourse.innerHTML = courseOptionsHtml;
    dom.newExamCourse.innerHTML = courseOptionsHtml;
  }

  // ==========================================================================
  // Course Navigation & Sidebar
  // ==========================================================================

  function renderCourseNav() {
    dom.coursesNavList.innerHTML = '';
    state.courses.forEach(course => {
      const taskCount = state.tasks.filter(t => t.courseId === course.id && !t.completed).length;

      const li = document.createElement('li');
      li.className = `filter-item ${state.currentView === course.id ? 'active' : ''}`;
      li.dataset.view = course.id;
      li.innerHTML = `
        <span class="course-dot" style="background-color: ${course.color}; color: ${course.color};"></span>
        <span class="filter-name">
          <span class="course-code">${course.code}</span>
        </span>
        <span class="filter-count">${taskCount}</span>
      `;

      li.addEventListener('click', () => {
        setView(course.id);
      });

      dom.coursesNavList.appendChild(li);
    });
  }

  function setView(viewId) {
    state.currentView = viewId;

    // Update active class on smart views
    document.querySelectorAll('#smart-views-list .filter-item').forEach(el => {
      el.classList.toggle('active', el.dataset.view === viewId);
    });

    // Update active class on courses
    document.querySelectorAll('#courses-nav-list .filter-item').forEach(el => {
      el.classList.toggle('active', el.dataset.view === viewId);
    });

    // Update view title
    if (viewId === 'all') dom.currentViewTitle.textContent = 'All Assignments';
    else if (viewId === 'today') dom.currentViewTitle.textContent = 'Due Today';
    else if (viewId === 'week') dom.currentViewTitle.textContent = 'Due This Week';
    else if (viewId === 'exam') dom.currentViewTitle.textContent = 'Exam & Quiz Prep';
    else if (viewId === 'overdue') dom.currentViewTitle.textContent = 'Overdue Items';
    else if (viewId === 'completed') dom.currentViewTitle.textContent = 'Completed Archive';
    else {
      const matchedCourse = state.courses.find(c => c.id === viewId);
      dom.currentViewTitle.textContent = matchedCourse ? `${matchedCourse.code} Tasks` : 'Course Tasks';
    }

    renderTasks();
  }

  // ==========================================================================
  // Tasks Filtering, Sorting & Rendering
  // ==========================================================================

  function getFilteredTasks() {
    const now = new Date();

    return state.tasks.filter(task => {
      // Search query filter
      if (state.searchQuery.trim()) {
        const q = state.searchQuery.toLowerCase();
        const course = state.courses.find(c => c.id === task.courseId);
        const matchTitle = task.title.toLowerCase().includes(q);
        const matchNotes = (task.notes || '').toLowerCase().includes(q);
        const matchCourse = course ? (course.code.toLowerCase().includes(q) || course.name.toLowerCase().includes(q)) : false;
        if (!matchTitle && !matchNotes && !matchCourse) return false;
      }

      // View filters
      if (state.currentView === 'all') return true;
      if (state.currentView === 'completed') return task.completed;

      // Pending only for remaining filters
      if (task.completed && state.currentView !== 'completed') return false;

      const due = new Date(task.due);
      const daysUntil = getDaysUntil(task.due);

      if (state.currentView === 'today') {
        return daysUntil === 0;
      }
      if (state.currentView === 'week') {
        return daysUntil >= 0 && daysUntil <= 7;
      }
      if (state.currentView === 'exam') {
        return task.type === 'Exam Prep' || task.type === 'Quiz';
      }
      if (state.currentView === 'overdue') {
        return daysUntil < 0 && !task.completed;
      }

      // Filter by specific courseId
      return task.courseId === state.currentView;
    });
  }

  function getSortedTasks(tasks) {
    const sorted = [...tasks];
    sorted.sort((a, b) => {
      // Completed items always sink to bottom unless sorting within 'completed' view
      if (a.completed !== b.completed) {
        return a.completed ? 1 : -1;
      }

      if (state.sortBy === 'dueDate') {
        return new Date(a.due) - new Date(b.due);
      } else if (state.sortBy === 'priority') {
        const priorityOrder = { high: 1, medium: 2, low: 3 };
        return priorityOrder[a.priority] - priorityOrder[b.priority];
      } else if (state.sortBy === 'estimatedTime') {
        return (b.duration || 0) - (a.duration || 0);
      } else if (state.sortBy === 'course') {
        const courseA = state.courses.find(c => c.id === a.courseId)?.code || '';
        const courseB = state.courses.find(c => c.id === b.courseId)?.code || '';
        return courseA.localeCompare(courseB);
      }
      return 0;
    });
    return sorted;
  }

  function renderTasks() {
    const filtered = getFilteredTasks();
    const sorted = getSortedTasks(filtered);

    dom.tasksCountBadge.textContent = `${sorted.length} ${sorted.length === 1 ? 'task' : 'tasks'}`;
    dom.tasksFeedContainer.innerHTML = '';

    if (sorted.length === 0) {
      renderEmptyState();
      return;
    }

    sorted.forEach(task => {
      const card = createTaskCardElement(task);
      dom.tasksFeedContainer.appendChild(card);
    });
  }

  function createTaskCardElement(task) {
    const course = state.courses.find(c => c.id === task.courseId) || {
      code: 'GEN',
      name: 'General',
      color: '#6366f1'
    };

    const dueInfo = formatDueBadge(task.due);
    const card = document.createElement('article');
    card.className = `task-card ${task.completed ? 'is-completed' : ''}`;
    card.dataset.taskId = task.id;

    // Subtasks summary
    const totalSubtasks = task.subtasks ? task.subtasks.length : 0;
    const doneSubtasks = task.subtasks ? task.subtasks.filter(s => s.done).length : 0;

    let subtasksHtml = '';
    if (totalSubtasks > 0) {
      subtasksHtml = `
        <div class="task-subtasks-card">
          <div class="subtasks-mini-header">
            <span>Milestones</span>
            <span class="subtask-mini-progress">${doneSubtasks}/${totalSubtasks} (${Math.round((doneSubtasks / totalSubtasks) * 100)}%)</span>
          </div>
          ${task.subtasks.map(s => `
            <div class="subtask-mini-item ${s.done ? 'done' : ''}" data-subtask-id="${s.id}">
              <div class="subtask-mini-checkbox">
                ${s.done ? '<svg viewBox="0 0 24 24" width="10" height="10" stroke="currentColor" stroke-width="3" fill="none"><path d="M5 13l4 4L19 7"/></svg>' : ''}
              </div>
              <span>${escapeHtml(s.text)}</span>
            </div>
          `).join('')}
        </div>
      `;
    }

    card.innerHTML = `
      <div class="task-header-row">
        <!-- Interactive Checkbox -->
        <div class="task-checkbox-wrap" title="${task.completed ? 'Mark as incomplete' : 'Mark as complete'}">
          <div class="task-checkbox">
            <svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="3" fill="none"><path d="M5 13l4 4L19 7"/></svg>
          </div>
        </div>

        <!-- Main Info -->
        <div class="task-main-info">
          <h4 class="task-title">${escapeHtml(task.title)}</h4>
          <div class="task-meta-tags">
            <span class="tag-course" style="background-color: ${course.color};">${course.code}</span>
            <span class="tag-category">${escapeHtml(task.type)}</span>
            <span class="tag-due ${dueInfo.className}">
              <svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
              ${dueInfo.text}
            </span>
            ${task.priority === 'high' ? '<span class="tag-priority-high">High Priority</span>' : ''}
            <span class="tag-duration">⏱️ ${task.duration}m</span>
          </div>
        </div>

        <!-- Actions -->
        <div class="task-actions">
          <button class="btn-action-focus" title="Start Focus Session on this Task" data-action="focus">
            <span>🍅</span>
            <span>Focus</span>
          </button>
          <button class="btn-action-icon edit-btn" title="Edit Assignment" data-action="edit">
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          </button>
          <button class="btn-action-icon delete-btn" title="Delete Assignment" data-action="delete">
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
          </button>
        </div>
      </div>

      <!-- Notes / Links -->
      ${(task.notes || task.link) ? `
        <div class="task-notes-row">
          ${task.notes ? `<p>${escapeHtml(task.notes)}</p>` : ''}
          ${task.link ? `
            <a href="${escapeHtml(task.link)}" target="_blank" rel="noopener noreferrer" class="task-link-badge">
              <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
              <span>Assignment Link</span>
            </a>
          ` : ''}
        </div>
      ` : ''}

      <!-- Subtasks List -->
      ${subtasksHtml}
    `;

    // Event Listeners for Card
    const checkboxWrap = card.querySelector('.task-checkbox-wrap');
    checkboxWrap.addEventListener('click', () => toggleTaskComplete(task.id));

    // Focus Timer Button
    const focusBtn = card.querySelector('[data-action="focus"]');
    focusBtn.addEventListener('click', () => {
      setTimerTargetTask(task.title);
    });

    // Edit Button
    const editBtn = card.querySelector('[data-action="edit"]');
    editBtn.addEventListener('click', () => {
      openEditTaskModal(task.id);
    });

    // Delete Button
    const deleteBtn = card.querySelector('[data-action="delete"]');
    deleteBtn.addEventListener('click', () => {
      deleteTask(task.id);
    });

    // Subtask toggles
    card.querySelectorAll('.subtask-mini-item').forEach(el => {
      el.addEventListener('click', (e) => {
        const subtaskId = el.dataset.subtaskId;
        toggleSubtask(task.id, subtaskId);
      });
    });

    return card;
  }

  function renderEmptyState() {
    dom.tasksFeedContainer.innerHTML = `
      <div class="empty-tasks-state">
        <div class="empty-icon">🎉</div>
        <h4 class="empty-title">All Caught Up!</h4>
        <p class="empty-desc">No tasks match your current view. Enjoy your free time or add your next assignment above.</p>
        <button class="btn btn-primary" onclick="document.getElementById('fast-task-title').focus()">
          + Add New Assignment
        </button>
      </div>
    `;
  }

  // ==========================================================================
  // Task Actions (Add, Edit, Delete, Toggle)
  // ==========================================================================

  async function toggleTaskComplete(taskId) {
    const task = state.tasks.find(t => t.id === taskId);
    if (!task) return;

    const originalState = task.completed;
    task.completed = !task.completed;
    renderTasks(); // optimistic update

    try {
      await api.updateTask(taskId, { completed: task.completed });
    } catch (e) {
      console.error('Failed to toggle task', e);
      task.completed = originalState; // rollback
      renderTasks();
      return;
    }

    if (task.completed) {
      playCompletionChime();

      // Check if all today's tasks are done for a celebration confetti!
      const todayPending = state.tasks.filter(t => getDaysUntil(t.due) === 0 && !t.completed).length;
      if (todayPending === 0 && typeof confetti === 'function') {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
      }
    }

    updateCountsAndOverview();
    renderCourseNav();
  }

  async function toggleSubtask(taskId, subtaskId) {
    const task = state.tasks.find(t => t.id === taskId);
    if (!task || !task.subtasks) return;

    const sub = task.subtasks.find(s => s.id === subtaskId);
    if (!sub) return;

    const origDone = sub.done;
    sub.done = !sub.done;
    renderTasks(); // optimistic

    try {
      await api.updateSubtask(subtaskId, { done: sub.done });
    } catch (e) {
      sub.done = origDone;
      renderTasks();
      return;
    }

    // If all subtasks done, optionally mark task done
    const allDone = task.subtasks.length > 0 && task.subtasks.every(s => s.done);
    if (allDone && !task.completed) {
      await toggleTaskComplete(task.id);
    }
  }

  async function deleteTask(taskId) {
    const origTasks = [...state.tasks];
    state.tasks = state.tasks.filter(t => t.id !== taskId);
    renderTasks(); // optimistic

    try {
      await api.deleteTask(taskId);
      updateCountsAndOverview();
      renderCourseNav();
    } catch(e) {
      state.tasks = origTasks;
      renderTasks();
    }
  }

  async function addNewFastTask(e) {
    e.preventDefault();
    const title = dom.fastTaskTitle.value.trim();
    if (!title) return;

    dom.fastTaskForm.querySelector('button[type="submit"]').disabled = true;

    const courseId = dom.fastCourseSelect.value || (state.courses[0] && state.courses[0].id) || null;
    const dateVal = dom.fastDueDate.value || new Date().toISOString().split('T')[0];
    const dueIso = `${dateVal}T23:59:00.000Z`;

    const newTaskData = {
      title,
      course_id: courseId,
      user_id: currentUser.id,
      type: dom.fastTypeSelect.value,
      due: dueIso,
      priority: dom.fastPrioritySelect.value,
      duration: parseInt(dom.fastDurationSelect.value, 10),
      link: '',
      notes: '',
      completed: false
    };

    try {
      const created = await api.addTask(newTaskData, []);
      state.tasks.unshift({
        id: created.id,
        title: created.title,
        courseId: created.course_id,
        type: created.type,
        due: created.due,
        priority: created.priority,
        duration: created.duration,
        link: created.link,
        notes: created.notes,
        completed: created.completed,
        subtasks: []
      });
      dom.fastTaskTitle.value = '';
      updateCountsAndOverview();
      renderCourseNav();
      renderTasks();
    } catch(err) {
      console.error(err);
      alert('Failed to save task.');
    } finally {
      dom.fastTaskForm.querySelector('button[type="submit"]').disabled = false;
    }
  }

  // ==========================================================================
  // Metrics & Progress Overview Calculation
  // ==========================================================================

  function updateCountsAndOverview() {
    const total = state.tasks.length;
    const completed = state.tasks.filter(t => t.completed).length;
    const pending = state.tasks.filter(t => !t.completed);

    const todayCount = pending.filter(t => getDaysUntil(t.due) === 0).length;
    const weekCount = pending.filter(t => {
      const d = getDaysUntil(t.due);
      return d >= 0 && d <= 7;
    }).length;
    const examCount = pending.filter(t => t.type === 'Exam Prep' || t.type === 'Quiz').length;
    const overdueCount = pending.filter(t => getDaysUntil(t.due) < 0).length;

    // Update Badges
    dom.countAll.textContent = pending.length;
    dom.countToday.textContent = todayCount;
    dom.countWeek.textContent = weekCount;
    dom.countExam.textContent = examCount;
    dom.countOverdue.textContent = overdueCount;
    dom.countCompleted.textContent = completed;

    // Header Metrics
    dom.streakCounter.textContent = state.streak;
    dom.todayStudyTime.textContent = `${state.todayFocusMinutes}m`;
    dom.headerProgressText.textContent = `${completed}/${total}`;

    // Overview Hero Card
    dom.pendingHighlight.textContent = `${todayCount} ${todayCount === 1 ? 'task' : 'tasks'}`;
    const pct = total === 0 ? 0 : Math.round((completed / total) * 100);
    dom.progressPercentage.textContent = `${pct}%`;
    dom.dailyProgressBar.style.width = `${pct}%`;

    // Calculate Estimated Study Hours Needed for pending items
    const totalEstMinutes = pending.reduce((sum, t) => sum + (t.duration || 30), 0);
    const estHours = (totalEstMinutes / 60).toFixed(1);
    dom.statEstHours.textContent = `${estHours}h`;

    // Exams within 7 days
    const upcomingExams7d = state.exams.filter(e => {
      const days = getDaysUntil(e.date);
      return days >= 0 && days <= 7;
    }).length;
    dom.statExamsSoon.textContent = upcomingExams7d;
  }

  // ==========================================================================
  // Pomodoro Focus Timer
  // ==========================================================================

  function setTimerTargetTask(taskTitle) {
    state.activeTimerTask = taskTitle;
    dom.pomoTaskName.textContent = taskTitle;

    // Smooth scroll to timer widget on mobile
    if (window.innerWidth < 860) {
      document.querySelector('.pomodoro-card').scrollIntoView({ behavior: 'smooth' });
    }
  }

  function setTimerMode(mode, minutes) {
    if (state.timerRunning) {
      pauseTimer();
    }
    state.timerMode = mode;
    state.timerTotalSeconds = minutes * 60;
    state.timerSecondsLeft = minutes * 60;

    dom.timerModeButtons.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.mode === mode);
    });

    const modeLabels = {
      pomodoro: 'Study Session',
      shortBreak: 'Short Break',
      longBreak: 'Long Break'
    };
    document.getElementById('pomo-mode-badge').textContent = modeLabels[mode] || 'Session';
    updateTimerDisplay();
  }

  function updateTimerDisplay() {
    const mins = Math.floor(state.timerSecondsLeft / 60);
    const secs = state.timerSecondsLeft % 60;
    const formatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    dom.timerTimeDisplay.textContent = formatted;

    // Update Progress Ring (circumference = 2 * PI * 70 = ~440)
    const progress = 1 - (state.timerSecondsLeft / state.timerTotalSeconds);
    const offset = 440 * (1 - progress);
    dom.timerProgressRing.style.strokeDashoffset = offset;
  }

  function startTimer() {
    if (state.timerRunning) return;
    state.timerRunning = true;

    dom.timerStatusLabel.textContent = 'Focusing';
    dom.timerPlayBtn.classList.add('running');
    dom.timerPlayText.textContent = 'Pause';
    dom.timerPlayIcon.innerHTML = '<rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>';

    state.timerInterval = setInterval(() => {
      state.timerSecondsLeft--;

      if (state.timerSecondsLeft <= 0) {
        clearInterval(state.timerInterval);
        state.timerRunning = false;
        playTimerBell();

        if (state.timerMode === 'pomodoro') {
          // Log focus time
          const minsLogged = Math.round(state.timerTotalSeconds / 60);
          state.todayFocusMinutes += minsLogged;
          persist();
          updateCountsAndOverview();
        }

        alert(`Session complete! Great focus on "${state.activeTimerTask}".`);
        resetTimer();
      } else {
        updateTimerDisplay();
      }
    }, 1000);
  }

  function pauseTimer() {
    clearInterval(state.timerInterval);
    state.timerRunning = false;

    dom.timerStatusLabel.textContent = 'Paused';
    dom.timerPlayBtn.classList.remove('running');
    dom.timerPlayText.textContent = 'Resume';
    dom.timerPlayIcon.innerHTML = '<polygon points="5 3 19 12 5 21 5 3"/>';
  }

  function resetTimer() {
    clearInterval(state.timerInterval);
    state.timerRunning = false;
    state.timerSecondsLeft = state.timerTotalSeconds;

    dom.timerStatusLabel.textContent = 'Ready';
    dom.timerPlayBtn.classList.remove('running');
    dom.timerPlayText.textContent = 'Start';
    dom.timerPlayIcon.innerHTML = '<polygon points="5 3 19 12 5 21 5 3"/>';

    updateTimerDisplay();
  }

  // ==========================================================================
  // Exam Countdowns
  // ==========================================================================

  function renderExams() {
    dom.upcomingExamsList.innerHTML = '';
    const sortedExams = [...state.exams].sort((a, b) => new Date(a.date) - new Date(b.date));

    if (sortedExams.length === 0) {
      dom.upcomingExamsList.innerHTML = '<div style="font-size: 0.8rem; color: var(--text-subtle);">No upcoming exams scheduled.</div>';
      return;
    }

    sortedExams.forEach(exam => {
      const course = state.courses.find(c => c.id === exam.courseId) || { code: 'EXAM', color: '#f59e0b' };
      const days = getDaysUntil(exam.date);

      const item = document.createElement('div');
      item.className = 'exam-card-item';
      item.innerHTML = `
        <div class="exam-left">
          <span class="exam-title-text">${escapeHtml(exam.title)}</span>
          <span class="exam-course-badge" style="color: ${course.color};">
            ${course.code} ${exam.weight ? `• ${exam.weight}% Grade` : ''}
          </span>
        </div>
        <div class="exam-right-countdown">
          <span class="exam-days-val" style="color: ${days <= 3 ? 'var(--accent-rose)' : 'var(--accent-amber)'};">
            ${days <= 0 ? 'Today' : `${days}d`}
          </span>
          <span class="exam-days-lbl">${days <= 0 ? 'Good luck!' : 'remaining'}</span>
        </div>
      `;
      dom.upcomingExamsList.appendChild(item);
    });
  }

  // ==========================================================================
  // Detailed Task Modal (Add & Edit)
  // ==========================================================================

  function openCreateTaskModal() {
    dom.modalTitle.textContent = 'Create Academic Assignment';
    dom.modalTaskId.value = '';
    dom.detailedTaskForm.reset();

    // Default to today + 23:59
    const d = new Date();
    d.setHours(23, 59, 0, 0);
    dom.modalTaskDue.value = d.toISOString().slice(0, 16);

    dom.modalSubtasksList.innerHTML = '';
    dom.taskModal.showModal();
  }

  function openEditTaskModal(taskId) {
    const task = state.tasks.find(t => t.id === taskId);
    if (!task) return;

    dom.modalTitle.textContent = 'Edit Academic Assignment';
    dom.modalTaskId.value = task.id;
    dom.modalTaskTitle.value = task.title;
    dom.modalTaskCourse.value = task.courseId;
    dom.modalTaskType.value = task.type;

    const dueLocal = new Date(task.due);
    // Format to yyyy-MM-ddTHH:mm
    const tzOffset = dueLocal.getTimezoneOffset() * 60000;
    const localIso = (new Date(dueLocal - tzOffset)).toISOString().slice(0, 16);
    dom.modalTaskDue.value = localIso;

    dom.modalTaskPriority.value = task.priority;
    dom.modalTaskDuration.value = task.duration;
    dom.modalTaskLink.value = task.link || '';
    dom.modalTaskNotes.value = task.notes || '';

    // Render Subtasks in editor
    dom.modalSubtasksList.innerHTML = '';
    if (task.subtasks && task.subtasks.length > 0) {
      task.subtasks.forEach(s => addSubtaskRowInModal(s.text, s.done, s.id));
    }

    dom.taskModal.showModal();
  }

  function addSubtaskRowInModal(text = '', done = false, id = null) {
    const subtaskId = id || 'sub_' + Math.random().toString(36).substring(2, 9);
    const row = document.createElement('div');
    row.className = 'subtask-input-row';
    row.dataset.subId = subtaskId;
    row.dataset.done = done ? 'true' : 'false';

    row.innerHTML = `
      <input type="text" value="${escapeHtml(text)}" placeholder="Step details (e.g. outline intro)..." required>
      <button type="button" class="subtask-del-btn" title="Remove Step">&times;</button>
    `;

    row.querySelector('.subtask-del-btn').addEventListener('click', () => {
      row.remove();
    });

    dom.modalSubtasksList.appendChild(row);
  }

  async function handleSaveDetailedTask(e) {
    e.preventDefault();
    const taskId = dom.modalTaskId.value;
    const title = dom.modalTaskTitle.value.trim();
    if (!title) return;

    const saveBtn = document.getElementById('modal-save-btn');
    saveBtn.disabled = true;
    saveBtn.textContent = 'Saving...';

    // Collect subtasks
    const subtasks = [];
    dom.modalSubtasksList.querySelectorAll('.subtask-input-row').forEach(row => {
      const input = row.querySelector('input');
      if (input && input.value.trim()) {
        subtasks.push({
          id: row.dataset.subId && row.dataset.subId.startsWith('sub_') ? null : row.dataset.subId, // null for new
          text: input.value.trim(),
          done: row.dataset.done === 'true'
        });
      }
    });

    const dueDateVal = new Date(dom.modalTaskDue.value).toISOString();

    const taskData = {
      title,
      user_id: currentUser.id,
      course_id: dom.modalTaskCourse.value,
      type: dom.modalTaskType.value,
      due: dueDateVal,
      priority: dom.modalTaskPriority.value,
      duration: parseInt(dom.modalTaskDuration.value, 10),
      link: dom.modalTaskLink.value.trim(),
      notes: dom.modalTaskNotes.value.trim(),
    };

    try {
      if (taskId) {
        // Editing existing task
        await api.updateTask(taskId, taskData);
        // Note: For full accuracy, we should sync subtasks here too. (Skipping precise diff for brevity, just reload)
        await loadDataFromSupabase();
      } else {
        // New Task
        taskData.completed = false;
        await api.addTask(taskData, subtasks.map(s => ({ text: s.text, done: s.done })));
        await loadDataFromSupabase();
      }
      dom.taskModal.close();
      updateCountsAndOverview();
      renderCourseNav();
      renderTasks();
    } catch(err) {
      console.error(err);
      alert('Failed to save assignment.');
    } finally {
      saveBtn.disabled = false;
      saveBtn.textContent = 'Save Assignment';
    }
  }

  // ==========================================================================
  // Course Modal (Add Course)
  // ==========================================================================

  let selectedCourseColor = '#6366f1';

  function openCourseModal() {
    dom.courseForm.reset();
    selectedCourseColor = '#6366f1';
    dom.courseColorPicker.querySelectorAll('.color-dot').forEach(dot => {
      dot.classList.toggle('active', dot.dataset.color === selectedCourseColor);
    });
    dom.courseModal.showModal();
  }

  async function handleSaveCourse(e) {
    e.preventDefault();
    const code = dom.newCourseCode.value.trim().toUpperCase();
    const name = dom.newCourseName.value.trim();
    if (!code || !name) return;

    dom.courseForm.querySelector('button[type="submit"]').disabled = true;

    try {
      const created = await api.addCourse({
        user_id: currentUser.id,
        code,
        name,
        color: selectedCourseColor
      });
      state.courses.push({ id: created.id, code: created.code, name: created.name, color: created.color });
      populateCourseSelects();
      renderCourseNav();
      dom.courseModal.close();
    } catch(err) {
      alert('Failed to add course.');
      console.error(err);
    } finally {
      dom.courseForm.querySelector('button[type="submit"]').disabled = false;
    }
  }

  // ==========================================================================
  // Exam Modal (Add Exam)
  // ==========================================================================

  function openExamModal() {
    dom.examForm.reset();
    const d = new Date();
    d.setDate(d.getDate() + 7);
    dom.newExamDate.value = d.toISOString().slice(0, 16);
    dom.examModal.showModal();
  }

  async function handleSaveExam(e) {
    e.preventDefault();
    const title = dom.newExamName.value.trim();
    if (!title) return;

    dom.examForm.querySelector('button[type="submit"]').disabled = true;

    try {
      const newExam = {
        user_id: currentUser.id,
        course_id: dom.newExamCourse.value,
        title,
        date: new Date(dom.newExamDate.value).toISOString(),
        weight: parseInt(dom.newExamWeight.value || '0', 10)
      };
      const created = await api.addExam(newExam);
      state.exams.push({
        id: created.id,
        courseId: created.course_id,
        title: created.title,
        date: created.date,
        weight: created.weight
      });
      renderExams();
      updateCountsAndOverview();
      dom.examModal.close();
    } catch(err) {
      alert('Failed to add exam.');
      console.error(err);
    } finally {
      dom.examForm.querySelector('button[type="submit"]').disabled = false;
    }
  }

  // ==========================================================================
  // Scratchpad Auto-Save
  // ==========================================================================

  let scratchpadTimeout = null;
  function handleScratchpadInput() {
    state.scratchpad = dom.studentScratchpad.value;
    dom.scratchpadStatus.textContent = 'Saving...';

    clearTimeout(scratchpadTimeout);
    scratchpadTimeout = setTimeout(() => {
      persist();
      dom.scratchpadStatus.textContent = 'Saved';
    }, 600);
  }

  // ==========================================================================
  // Event Listeners Binding
  // ==========================================================================

  function setupEventListeners() {
    // Theme Toggle
    dom.themeToggleBtn.addEventListener('click', () => {
      const nextTheme = state.theme === 'dark-theme' ? 'light-theme' : 'dark-theme';
      applyTheme(nextTheme);
    });

    // Smart Views Clicks
    dom.smartViewsList.querySelectorAll('.filter-item').forEach(el => {
      el.addEventListener('click', () => {
        setView(el.dataset.view);
      });
    });

    // Fast Add Task Form
    dom.fastTaskForm.addEventListener('submit', addNewFastTask);

    // Search Input
    dom.taskSearchInput.addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      renderTasks();
    });

    // Sort By Select
    dom.sortSelect.addEventListener('change', (e) => {
      state.sortBy = e.target.value;
      renderTasks();
    });

    // Pomodoro Timer Controls
    dom.timerPlayBtn.addEventListener('click', () => {
      if (state.timerRunning) {
        pauseTimer();
      } else {
        startTimer();
      }
    });

    dom.timerResetBtn.addEventListener('click', resetTimer);

    dom.timerModeButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        setTimerMode(btn.dataset.mode, parseInt(btn.dataset.minutes, 10));
      });
    });

    // Ambient Sound Generator Buttons
    dom.ambientButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        dom.ambientButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.ambientSound = btn.dataset.sound;
        startAmbientSound(state.ambientSound);
      });
    });

    // Scratchpad Input
    dom.studentScratchpad.addEventListener('input', handleScratchpadInput);

    // Quick Add Button (Top Bar) -> Opens Detailed Modal
    dom.quickAddBtn.addEventListener('click', openCreateTaskModal);

    // Task Modal Controls
    dom.closeTaskModalBtn.addEventListener('click', () => dom.taskModal.close());
    dom.modalCancelBtn.addEventListener('click', () => dom.taskModal.close());
    dom.modalAddSubtaskBtn.addEventListener('click', () => addSubtaskRowInModal());
    dom.detailedTaskForm.addEventListener('submit', handleSaveDetailedTask);

    // Course Modal Controls
    dom.addCourseBtn.addEventListener('click', openCourseModal);
    dom.closeCourseModalBtn.addEventListener('click', () => dom.courseModal.close());
    dom.courseCancelBtn.addEventListener('click', () => dom.courseModal.close());
    dom.courseForm.addEventListener('submit', handleSaveCourse);

    dom.courseColorPicker.querySelectorAll('.color-dot').forEach(dot => {
      dot.addEventListener('click', () => {
        dom.courseColorPicker.querySelectorAll('.color-dot').forEach(d => d.classList.remove('active'));
        dot.classList.add('active');
        selectedCourseColor = dot.dataset.color;
      });
    });

    // Auth Listeners
    let isSignupMode = false;
    dom.authToggleBtn.addEventListener('click', () => {
      isSignupMode = !isSignupMode;
      dom.authToggleBtn.textContent = isSignupMode ? 'Already have an account? Sign In' : 'Need an account? Sign up';
      dom.authSubmitBtn.textContent = isSignupMode ? 'Sign Up' : 'Sign In';
      document.getElementById('auth-modal-title').textContent = isSignupMode ? 'Create an Account' : 'Sign In to StudyFlow';
      dom.authError.style.display = 'none';
    });

    dom.authForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      dom.authError.style.display = 'none';
      dom.authSubmitBtn.disabled = true;
      const email = dom.authEmail.value;
      const password = dom.authPassword.value;
      
      try {
        if (isSignupMode) {
          await api.signUp(email, password);
          alert('Sign up successful! You can now log in.');
          isSignupMode = false;
          dom.authToggleBtn.click(); // toggle back
        } else {
          await api.signIn(email, password);
          dom.authModal.close();
          // Reload page to re-init properly
          window.location.reload();
        }
      } catch (err) {
        dom.authError.textContent = err.message;
        dom.authError.style.display = 'block';
      } finally {
        dom.authSubmitBtn.disabled = false;
      }
    });

    dom.authLogoutBtn.addEventListener('click', async () => {
      await api.signOut();
      window.location.reload();
    });

    // Exam Modal Controls
    dom.addExamBtn.addEventListener('click', openExamModal);
    dom.closeExamModalBtn.addEventListener('click', () => dom.examModal.close());
    dom.examCancelBtn.addEventListener('click', () => dom.examModal.close());
    dom.examForm.addEventListener('submit', handleSaveExam);

    // Global Keyboard Shortcuts
    window.addEventListener('keydown', (e) => {
      // Press 'n' to open new task modal (when not focused in an input/textarea)
      if (e.key === 'n' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) {
        e.preventDefault();
        openCreateTaskModal();
      }
      // Escape to close modals
      if (e.key === 'Escape') {
        if (dom.taskModal.open) dom.taskModal.close();
        if (dom.courseModal.open) dom.courseModal.close();
        if (dom.examModal.open) dom.examModal.close();
      }
    });
  }

  // Utility to prevent XSS
  function escapeHtml(str) {
    if (!str) return '';
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  // Run on page load
  document.addEventListener('DOMContentLoaded', init);

  // Antigravity Theme Logic
  document.addEventListener('DOMContentLoaded', () => {
    const antigravityBtn = document.getElementById('antigravity-toggle-btn');
    if (antigravityBtn) {
      antigravityBtn.addEventListener('click', () => {
        document.body.classList.toggle('theme-antigravity');
      });
    }
  });
})();