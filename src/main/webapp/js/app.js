// ============================================
// TypeVerse — Main Application (No ES6 Modules)
// Vanilla JS SPA with Servlet API backend
// ============================================

// ============================================
// App State
// ============================================
var state = {
  currentPage: 'typing',
  currentMode: 'practice',
  timedDuration: 60,
  settings: TypeVerseAPI.getSettings(),
  showDropdown: false,
  mobileMenuOpen: false,
  // Async data cache
  cachedStats: null,
  cachedSessions: null,
  cachedStreak: null,
  cachedBadges: null,
  cachedLeaderboard: null,
  cachedChallengeStatus: null,
};

var engine = new TypingEngine();
var timerInterval = null;
var timerRemaining = 0;
var soundCtx = null;

// ============================================
// Sound Engine (Web Audio API)
// ============================================
function playKeySound() {
  if (!state.settings.soundEnabled) return;
  try {
    if (!soundCtx) soundCtx = new (window.AudioContext || window.webkitAudioContext)();
    var osc = soundCtx.createOscillator();
    var gain = soundCtx.createGain();
    osc.connect(gain);
    gain.connect(soundCtx.destination);
    osc.frequency.value = 600 + Math.random() * 200;
    osc.type = 'sine';
    gain.gain.value = 0.03;
    gain.gain.exponentialRampToValueAtTime(0.001, soundCtx.currentTime + 0.08);
    osc.start();
    osc.stop(soundCtx.currentTime + 0.08);
  } catch (e) { /* silent fail */ }
}

function playErrorSound() {
  if (!state.settings.soundEnabled) return;
  try {
    if (!soundCtx) soundCtx = new (window.AudioContext || window.webkitAudioContext)();
    var osc = soundCtx.createOscillator();
    var gain = soundCtx.createGain();
    osc.connect(gain);
    gain.connect(soundCtx.destination);
    osc.frequency.value = 200;
    osc.type = 'square';
    gain.gain.value = 0.04;
    gain.gain.exponentialRampToValueAtTime(0.001, soundCtx.currentTime + 0.12);
    osc.start();
    osc.stop(soundCtx.currentTime + 0.12);
  } catch (e) { /* silent fail */ }
}

// ============================================
// Theme Management
// ============================================
function initTheme() {
  document.documentElement.setAttribute('data-theme', state.settings.theme);
}

function toggleTheme() {
  state.settings.theme = state.settings.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', state.settings.theme);
  TypeVerseAPI.saveSettings(state.settings);
  render();
}

function toggleSound() {
  state.settings.soundEnabled = !state.settings.soundEnabled;
  TypeVerseAPI.saveSettings(state.settings);
  render();
}

// ============================================
// Toast Notifications
// ============================================
function showToast(message, type) {
  type = type || 'info';
  var container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  var toast = document.createElement('div');
  toast.className = 'toast ' + type;
  toast.innerHTML = message;
  container.appendChild(toast);

  setTimeout(function() {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(20px)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(function() { toast.remove(); }, 300);
  }, 3000);
}

// ============================================
// Navigation
// ============================================
function navigate(page) {
  state.currentPage = page;
  state.showDropdown = false;
  state.mobileMenuOpen = false;
  stopTimer();

  if (page === 'dashboard' || page === 'profile') {
    loadAsyncData().then(function() { render(); });
  } else {
    render();
  }
}

// ============================================
// Async Data Loading
// ============================================
function loadAsyncData() {
  return Promise.all([
    TypeVerseAPI.getStats().then(function(s) { state.cachedStats = s; }),
    TypeVerseAPI.getSessions(20).then(function(s) { state.cachedSessions = s; }),
    TypeVerseAPI.getStreak().then(function(s) { state.cachedStreak = s; }),
    TypeVerseAPI.getBadges().then(function(b) { state.cachedBadges = b; }),
    TypeVerseAPI.getLeaderboard().then(function(l) { state.cachedLeaderboard = l; }),
    TypeVerseAPI.getChallengeStatus().then(function(c) { state.cachedChallengeStatus = c; })
  ]);
}

// ============================================
// Header Component
// ============================================
function renderHeader() {
  var user = TypeVerseAPI.getCurrentUser();
  var themeIcon = state.settings.theme === 'dark' ? '☀️' : '🌙';
  var soundIcon = state.settings.soundEnabled ? '🔊' : '🔇';

  return '<header class="app-header">' +
    '<div class="container header-inner">' +
      '<div class="logo" id="logo">' +
        '<span class="logo-icon">⌨️</span>' +
        '<span class="logo-text">TypeVerse</span>' +
      '</div>' +
      '<nav class="nav-links ' + (state.mobileMenuOpen ? 'open' : '') + '" id="nav-links">' +
        '<button class="nav-link ' + (state.currentPage === 'typing' ? 'active' : '') + '" data-nav="typing">⌨️ Typing</button>' +
        '<button class="nav-link ' + (state.currentPage === 'dashboard' ? 'active' : '') + '" data-nav="dashboard">📊 Dashboard</button>' +
        '<button class="nav-link ' + (state.currentPage === 'profile' ? 'active' : '') + '" data-nav="profile">👤 Profile</button>' +
      '</nav>' +
      '<div class="header-actions">' +
        '<button class="sound-toggle ' + (state.settings.soundEnabled ? 'active' : '') + '" id="sound-toggle" title="Toggle Sound">' + soundIcon + '</button>' +
        '<button class="theme-toggle" id="theme-toggle" title="Toggle Theme">' + themeIcon + '</button>' +
        (user ?
          '<div class="user-menu">' +
            '<div class="user-avatar" id="user-avatar">' + user.username[0].toUpperCase() + '</div>' +
            (state.showDropdown ?
              '<div class="user-dropdown" id="user-dropdown">' +
                '<div class="dropdown-item" style="color: var(--text-primary); font-weight: 600; cursor: default;">' + user.username + '</div>' +
                '<div class="dropdown-divider"></div>' +
                '<button class="dropdown-item" data-nav="profile">👤 Profile</button>' +
                '<button class="dropdown-item" data-nav="dashboard">📊 Dashboard</button>' +
                '<div class="dropdown-divider"></div>' +
                '<button class="dropdown-item" id="logout-btn">🚪 Logout</button>' +
              '</div>'
            : '') +
          '</div>'
        :
          '<button class="btn btn-primary btn-sm" id="login-btn">Sign In</button>'
        ) +
        '<button class="mobile-menu-btn" id="mobile-menu-btn">☰</button>' +
      '</div>' +
    '</div>' +
  '</header>';
}

// ============================================
// Typing Page — Mode Selector
// ============================================
function renderModeSelector() {
  var modes = [
    { id: 'practice', icon: '✏️', label: 'Practice' },
    { id: 'timed', icon: '⏱️', label: 'Timed' },
    { id: 'exam', icon: '📋', label: 'Exam' },
    { id: 'custom', icon: '📝', label: 'Custom' }
  ];

  var timeOptions = [
    { value: 30, label: '30s' },
    { value: 60, label: '1m' },
    { value: 300, label: '5m' }
  ];

  var html = '<div class="mode-selector">';
  modes.forEach(function(m) {
    html += '<button class="mode-tab ' + (state.currentMode === m.id ? 'active' : '') + '" data-mode="' + m.id + '">' +
      '<span>' + m.icon + '</span> ' + m.label +
    '</button>';
  });
  html += '</div>';

  if (state.currentMode === 'timed') {
    html += '<div class="time-selector">';
    timeOptions.forEach(function(t) {
      html += '<button class="time-btn ' + (state.timedDuration === t.value ? 'active' : '') + '" data-time="' + t.value + '">' + t.label + '</button>';
    });
    html += '</div>';
  }

  return html;
}

// ============================================
// Typing Display Renderer
// ============================================
function renderTypingDisplay() {
  var s = engine.getState();

  if (state.currentMode === 'exam') {
    return renderExamMode();
  }

  if (state.currentMode === 'custom' && !engine.text) {
    return renderCustomInput();
  }

  var charsHTML = s.chars.map(function(c, i) {
    var cls = c.status;
    if (i === s.currentIndex) cls += ' current';
    var display = c.char;
    if (display === '<') display = '&lt;';
    if (display === '>') display = '&gt;';
    if (display === '&') display = '&amp;';
    return '<span class="char ' + cls + '">' + display + '</span>';
  }).join('');

  var showOverlay = !s.isRunning && !s.isComplete && s.currentIndex === 0;

  var html = '<div class="stats-bar">' +
    '<div class="stat-item"><span class="stat-value highlight" id="live-wpm">' + s.wpm + '</span><span class="stat-label">WPM</span></div>' +
    '<div class="stat-item"><span class="stat-value ' + (s.accuracy >= 95 ? 'success' : (s.accuracy < 80 ? 'danger' : '')) + '" id="live-acc">' + s.accuracy + '%</span><span class="stat-label">Accuracy</span></div>' +
    '<div class="stat-item"><span class="stat-value" id="live-errors">' + s.errors + '</span><span class="stat-label">Errors</span></div>' +
    '<div class="stat-item hide-mobile"><span class="stat-value" id="live-progress">' + s.progress + '%</span><span class="stat-label">Progress</span></div>';

  if (state.currentMode === 'timed') {
    html += '<div class="stat-item"><span class="stat-value ' + (timerRemaining <= 5 ? 'danger' : (timerRemaining <= 15 ? 'highlight' : '')) + '" id="live-timer">' + timerRemaining + 's</span><span class="stat-label">Time</span></div>';
  }
  html += '</div>';

  if (state.currentMode === 'timed') {
    html += '<div class="timer-bar-container"><div class="timer-bar ' + (timerRemaining <= 5 ? 'danger' : (timerRemaining <= 15 ? 'warning' : '')) + '" style="width: ' + ((timerRemaining / state.timedDuration) * 100) + '%"></div></div>';
  }

  html += '<div class="typing-area-wrapper">' +
    '<div class="typing-display ' + (s.isRunning ? 'focused' : '') + '" id="typing-display">' + charsHTML + '</div>' +
    (showOverlay ? '<div class="typing-overlay" id="typing-overlay"><span class="typing-overlay-text"><span class="icon">👆</span> Click here or start typing to begin</span></div>' : '') +
    '<input type="text" class="typing-input" id="typing-input" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false">' +
  '</div>' +
  '<div class="action-bar">' +
    '<button class="btn btn-secondary" id="restart-btn">🔄 Restart</button>' +
    '<button class="btn btn-ghost" id="new-text-btn">📝 New Text</button>' +
  '</div>' +
  '<div class="shortcut-hint"><kbd>Tab</kbd> to restart · <kbd>Esc</kbd> to go back</div>';

  return html;
}

function renderCustomInput() {
  return '<div style="max-width: 700px; margin: 0 auto; text-align: center;">' +
    '<h3 style="margin-bottom: var(--space-lg); color: var(--text-secondary);">Paste or type your own text</h3>' +
    '<textarea class="custom-text-area" id="custom-text-input" placeholder="Enter your practice text here... (minimum 20 characters)" rows="6"></textarea>' +
    '<div style="margin-top: var(--space-lg);"><button class="btn btn-primary" id="start-custom-btn">Start Typing</button></div>' +
  '</div>';
}

function renderExamMode() {
  var s = engine.getState();
  var showOverlay = !s.isRunning && !s.isComplete && s.currentIndex === 0;

  return '<div class="stats-bar">' +
    '<div class="stat-item"><span class="stat-value highlight" id="live-wpm">' + s.wpm + '</span><span class="stat-label">WPM</span></div>' +
    '<div class="stat-item"><span class="stat-value ' + (s.accuracy >= 95 ? 'success' : '') + '" id="live-acc">' + s.accuracy + '%</span><span class="stat-label">Accuracy</span></div>' +
    '<div class="stat-item"><span class="stat-value ' + (timerRemaining <= 60 ? 'danger' : '') + '" id="live-timer">' + Math.floor(timerRemaining / 60) + ':' + (timerRemaining % 60).toString().padStart(2, '0') + '</span><span class="stat-label">Time Left</span></div>' +
    '<div class="stat-item hide-mobile"><span class="stat-value" id="live-progress">' + s.progress + '%</span><span class="stat-label">Progress</span></div>' +
  '</div>' +
  '<div class="timer-bar-container"><div class="timer-bar ' + (timerRemaining <= 60 ? 'danger' : (timerRemaining <= 120 ? 'warning' : '')) + '" style="width: ' + ((timerRemaining / 600) * 100) + '%"></div></div>' +
  '<div class="exam-layout">' +
    '<div><div class="exam-reference-label">📋 Reference Text — Type this passage below</div><div class="exam-reference" id="exam-reference">' + engine.text + '</div></div>' +
    '<div class="typing-area-wrapper"><textarea class="exam-typing-area" id="exam-typing-area" placeholder="' + (showOverlay ? 'Start typing here...' : '') + '" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false"></textarea></div>' +
  '</div>' +
  '<div class="action-bar" style="margin-top: var(--space-lg);"><button class="btn btn-secondary" id="restart-btn">🔄 Restart</button><button class="btn btn-primary" id="submit-exam-btn">📤 Submit</button></div>';
}

// ============================================
// Results Screen
// ============================================
function renderResults(results) {
  var grade = results.accuracy >= 95 ? '🏆 Excellent!' :
              results.accuracy >= 85 ? '👏 Great Job!' :
              results.accuracy >= 70 ? '👍 Good Effort!' : '💪 Keep Practicing!';

  var topErrors = [];
  var keys = Object.keys(results.errorMap);
  keys.forEach(function(key) { topErrors.push([key, results.errorMap[key]]); });
  topErrors.sort(function(a, b) { return b[1] - a[1]; });
  topErrors = topErrors.slice(0, 5);

  var html = '<div class="results-screen">' +
    '<h2 class="results-title">' + grade + '</h2>' +
    '<p class="results-subtitle">Here\'s how you performed</p>' +
    '<div class="results-grid">' +
      '<div class="result-card card"><div class="result-value" style="color: var(--accent-primary);">' + results.wpm + '</div><div class="result-label">Words/min</div></div>' +
      '<div class="result-card card"><div class="result-value" style="color: ' + (results.accuracy >= 95 ? 'var(--correct)' : 'var(--accent-tertiary)') + ';">' + results.accuracy + '%</div><div class="result-label">Accuracy</div></div>' +
      '<div class="result-card card"><div class="result-value" style="color: var(--accent-secondary);">' + results.duration + 's</div><div class="result-label">Duration</div></div>' +
    '</div>' +
    '<div class="results-grid" style="grid-template-columns: 1fr 1fr;">' +
      '<div class="result-card card"><div class="result-value" style="font-size: 1.6rem; color: var(--correct);">' + results.correctChars + '</div><div class="result-label">Correct Chars</div></div>' +
      '<div class="result-card card"><div class="result-value" style="font-size: 1.6rem; color: var(--error);">' + results.errors + '</div><div class="result-label">Errors</div></div>' +
    '</div>';

  if (topErrors.length > 0) {
    html += '<div class="card" style="margin-top: var(--space-lg); text-align: left;">' +
      '<h3 style="font-size: 0.9rem; color: var(--text-secondary); margin-bottom: var(--space-md);">Most Missed Keys</h3>' +
      '<div class="key-grid" style="justify-content: center;">';
    topErrors.forEach(function(e) {
      html += '<div class="key-item weak"><span class="key-letter">' + e[0].toUpperCase() + '</span><span class="key-error-rate">' + e[1] + ' miss' + (e[1] > 1 ? 'es' : '') + '</span></div>';
    });
    html += '</div></div>';
  }

  html += '<div class="results-actions">' +
    '<button class="btn btn-primary" id="restart-btn">🔄 Try Again</button>' +
    '<button class="btn btn-secondary" id="new-text-btn">📝 New Text</button>' +
    '<button class="btn btn-ghost" data-nav="dashboard">📊 Dashboard</button>' +
  '</div></div>';

  return html;
}

// ============================================
// Dashboard Page
// ============================================
function renderDashboard() {
  var stats = state.cachedStats || { bestWPM: 0, bestAccuracy: 0, totalTests: 0, totalTime: 0 };
  var streak = state.cachedStreak || { count: 0 };
  var sessions = state.cachedSessions || [];
  var leaderboard = state.cachedLeaderboard || [];
  var challengeStatus = state.cachedChallengeStatus;
  var weakKeys = tracker.getWeakKeys(sessions);
  var insights = getInsights(stats, sessions, weakKeys, streak);
  var challenge = getDailyChallenge();

  var html = '<div class="dashboard container">' +
    '<div class="dashboard-header"><h1 class="dashboard-title">Dashboard</h1></div>';

  if (streak.count > 0) {
    html += '<div class="streak-banner card"><span class="streak-fire">🔥</span><span class="streak-count">' + streak.count + '</span><span class="streak-label">day streak</span></div>';
  }

  // Daily Challenge
  html += '<div class="challenge-card card">' +
    '<div class="challenge-header"><div class="challenge-title">🎯 Daily Challenge</div><span class="challenge-target">Target: ' + challenge.targetWPM + ' WPM</span></div>' +
    '<p class="challenge-desc">' + challenge.text.substring(0, 80) + '...</p>';
  if (challengeStatus) {
    html += '<div style="display: flex; align-items: center; gap: var(--space-md);"><span class="badge ' + (challengeStatus.wpm >= challenge.targetWPM ? 'badge-success' : 'badge-warning') + '">' + (challengeStatus.wpm >= challenge.targetWPM ? '✅ Completed' : '❌ Missed') + ' — ' + challengeStatus.wpm + ' WPM</span></div>';
  } else {
    html += '<button class="btn btn-primary btn-sm" id="start-challenge-btn">Start Challenge</button>';
  }
  html += '</div>';

  // Stats Overview
  html += '<div class="stats-overview">' +
    '<div class="overview-card card animate-fade-in delay-1"><div class="big-stat purple">' + stats.bestWPM + '</div><div class="stat-desc">Best WPM</div></div>' +
    '<div class="overview-card card animate-fade-in delay-2"><div class="big-stat cyan">' + (stats.bestAccuracy || 0) + '%</div><div class="stat-desc">Best Accuracy</div></div>' +
    '<div class="overview-card card animate-fade-in delay-3"><div class="big-stat green">' + stats.totalTests + '</div><div class="stat-desc">Tests Taken</div></div>' +
    '<div class="overview-card card animate-fade-in delay-4"><div class="big-stat amber">' + Math.round(stats.totalTime / 60) + '</div><div class="stat-desc">Minutes Typed</div></div>' +
  '</div>';

  // Insights
  if (insights.length > 0) {
    html += '<div class="insights-panel"><h3 style="margin-bottom: var(--space-md);">💡 Insights</h3>';
    insights.forEach(function(i) {
      html += '<div class="insight-item"><span class="insight-icon">' + i.icon + '</span><span class="insight-text">' + i.text + '</span></div>';
    });
    html += '</div>';
  }

  // Charts
  html += '<div class="charts-grid">' +
    '<div class="chart-card card"><h3>📈 WPM Over Time</h3><div class="chart-wrapper"><canvas id="wpm-chart"></canvas></div></div>' +
    '<div class="chart-card card"><h3>🎯 Accuracy Trend</h3><div class="chart-wrapper"><canvas id="accuracy-chart"></canvas></div></div>' +
  '</div>';

  // Weak Keys
  if (weakKeys.length > 0) {
    html += '<div class="weak-keys-section"><h3>🎯 Weak Keys</h3><div class="key-grid">';
    weakKeys.forEach(function(k) {
      html += '<div class="key-item ' + (k.rate > 15 ? 'weak' : (k.rate > 8 ? 'moderate' : '')) + '"><span class="key-letter">' + k.key + '</span><span class="key-error-rate">' + k.count + ' errors</span></div>';
    });
    html += '</div></div>';
  }

  // Leaderboard
  if (leaderboard.length > 0) {
    html += '<div class="leaderboard"><h3>🏆 Leaderboard</h3><table class="leaderboard-table"><thead><tr><th>Rank</th><th>User</th><th>WPM</th><th>Accuracy</th><th>Mode</th></tr></thead><tbody>';
    leaderboard.slice(0, 10).forEach(function(entry, i) {
      html += '<tr><td><span class="rank-badge ' + (i < 3 ? 'rank-' + (i + 1) : '') + '">' + (i + 1) + '</span></td>' +
        '<td>' + entry.username + '</td>' +
        '<td style="font-family: var(--font-mono); font-weight: 600;">' + entry.wpm + '</td>' +
        '<td>' + entry.accuracy + '%</td>' +
        '<td><span class="badge badge-accent">' + entry.mode + '</span></td></tr>';
    });
    html += '</tbody></table></div>';
  }

  // Recent Sessions
  html += '<div><h3 style="margin-bottom: var(--space-md);">📝 Recent Sessions</h3>';
  if (sessions.length > 0) {
    html += '<div class="session-list">';
    sessions.slice(0, 10).forEach(function(s) {
      var dateStr = s.timestamp ? new Date(s.timestamp).toLocaleDateString('en', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';
      html += '<div class="session-item"><span class="session-meta">' + dateStr + '</span><div class="session-stats">' +
        '<span style="color: var(--accent-primary);">' + s.wpm + ' WPM</span>' +
        '<span style="color: ' + (s.accuracy >= 95 ? 'var(--correct)' : 'var(--text-secondary)') + ';">' + s.accuracy + '%</span>' +
        '<span class="badge badge-accent">' + s.mode + '</span></div></div>';
    });
    html += '</div>';
  } else {
    html += '<div class="empty-state"><div class="empty-icon">📊</div><p>No sessions yet. Complete a test to see your data!</p></div>';
  }
  html += '</div></div>';

  return html;
}

// ============================================
// Profile Page
// ============================================
function renderProfile() {
  var user = TypeVerseAPI.getCurrentUser();
  var stats = state.cachedStats || { bestWPM: 0, bestAccuracy: 0, totalTests: 0, totalTime: 0 };
  var badges = state.cachedBadges || [];
  var streak = state.cachedStreak || { count: 0 };

  var allBadges = [
    { id: 'first_test', name: 'First Steps', icon: '🎯', desc: 'Complete your first test' },
    { id: 'speed_30', name: 'Getting Fast', icon: '⚡', desc: 'Reach 30 WPM' },
    { id: 'speed_50', name: 'Speed Racer', icon: '🏎️', desc: 'Reach 50 WPM' },
    { id: 'speed_80', name: 'Speed Demon', icon: '🔥', desc: 'Reach 80 WPM' },
    { id: 'speed_100', name: 'Lightning', icon: '⚡', desc: 'Reach 100 WPM' },
    { id: 'accuracy_95', name: 'Sharp Shooter', icon: '🎯', desc: '95%+ accuracy' },
    { id: 'accuracy_99', name: 'Perfectionist', icon: '💎', desc: '99%+ accuracy' },
    { id: 'accuracy_100', name: 'Flawless', icon: '👑', desc: '100% accuracy' },
    { id: 'tests_10', name: 'Dedicated', icon: '📝', desc: 'Complete 10 tests' },
    { id: 'tests_50', name: 'Committed', icon: '🏆', desc: 'Complete 50 tests' },
    { id: 'tests_100', name: 'Centurion', icon: '💯', desc: 'Complete 100 tests' },
    { id: 'streak_3', name: 'On a Roll', icon: '🔥', desc: '3-day streak' },
    { id: 'streak_7', name: 'Week Warrior', icon: '⭐', desc: '7-day streak' },
    { id: 'streak_30', name: 'Monthly Master', icon: '🏅', desc: '30-day streak' }
  ];

  var html = '<div class="profile-page container">' +
    '<div class="profile-header">' +
      '<div class="profile-avatar-lg">' + (user ? user.username[0].toUpperCase() : '?') + '</div>' +
      '<div class="profile-info"><h2>' + (user ? user.username : 'Guest User') + '</h2>' +
      '<p class="profile-joined">' + (user ? 'Signed in' : 'Playing as guest') + ' · ' + stats.totalTests + ' tests · ' + streak.count + ' day streak 🔥</p></div>' +
    '</div>' +
    '<div class="stats-overview" style="margin-bottom: var(--space-2xl);">' +
      '<div class="overview-card card"><div class="big-stat purple">' + stats.bestWPM + '</div><div class="stat-desc">Best WPM</div></div>' +
      '<div class="overview-card card"><div class="big-stat cyan">' + (stats.bestAccuracy || 0) + '%</div><div class="stat-desc">Best Accuracy</div></div>' +
      '<div class="overview-card card"><div class="big-stat green">' + stats.totalTests + '</div><div class="stat-desc">Total Tests</div></div>' +
      '<div class="overview-card card"><div class="big-stat amber">' + Math.round(stats.totalTime / 60) + '</div><div class="stat-desc">Min Typed</div></div>' +
    '</div>' +
    '<h3 style="margin-bottom: var(--space-lg);">🏅 Badges (' + badges.length + '/' + allBadges.length + ')</h3>' +
    '<div class="badges-grid" style="margin-bottom: var(--space-2xl);">';

  allBadges.forEach(function(b) {
    var earned = badges.some(function(e) { return e.id === b.id; });
    html += '<div class="badge-card card ' + (earned ? '' : 'locked') + '">' +
      '<span class="badge-icon">' + b.icon + '</span>' +
      '<span class="badge-name">' + b.name + '</span>' +
      '<span class="badge-desc">' + b.desc + '</span>' +
      (earned ? '<span class="badge badge-success" style="margin-top: 4px;">Earned</span>' : '') +
    '</div>';
  });
  html += '</div>';

  if (!user) {
    html += '<div class="card" style="text-align: center; padding: var(--space-2xl);">' +
      '<h3 style="margin-bottom: var(--space-sm);">🔒 Sign in to save your progress</h3>' +
      '<p style="color: var(--text-secondary); font-size: 0.9rem; margin-bottom: var(--space-lg);">Your data is currently stored as a guest. Create an account to save and track your history.</p>' +
      '<button class="btn btn-primary" id="login-btn">Sign In / Sign Up</button>' +
    '</div>';
  }
  html += '</div>';

  return html;
}

// ============================================
// Auth Modal
// ============================================
function showAuthModal(mode) {
  mode = mode || 'login';
  var existing = document.querySelector('.modal-backdrop');
  if (existing) existing.remove();

  var backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  backdrop.innerHTML =
    '<div class="modal">' +
      '<button class="modal-close" id="modal-close">✕</button>' +
      '<h2>' + (mode === 'login' ? '👋 Welcome Back' : '🚀 Create Account') + '</h2>' +
      '<form class="modal-form" id="auth-form">' +
        '<label>Username</label>' +
        '<input class="input" type="text" id="auth-username" placeholder="Enter username" required minlength="3">' +
        '<label>Password</label>' +
        '<input class="input" type="password" id="auth-password" placeholder="Enter password" required minlength="4">' +
        '<div id="auth-error" style="color: var(--error); font-size: 0.8rem; display: none;"></div>' +
        '<button type="submit" class="btn btn-primary">' + (mode === 'login' ? 'Sign In' : 'Create Account') + '</button>' +
      '</form>' +
      '<div class="modal-footer">' +
        (mode === 'login'
          ? 'Don\'t have an account? <a id="switch-auth">Sign Up</a>'
          : 'Already have an account? <a id="switch-auth">Sign In</a>') +
      '</div>' +
    '</div>';

  document.body.appendChild(backdrop);

  backdrop.querySelector('#modal-close').addEventListener('click', function() { backdrop.remove(); });
  backdrop.addEventListener('click', function(e) { if (e.target === backdrop) backdrop.remove(); });

  backdrop.querySelector('#switch-auth').addEventListener('click', function() {
    backdrop.remove();
    showAuthModal(mode === 'login' ? 'signup' : 'login');
  });

  backdrop.querySelector('#auth-form').addEventListener('submit', function(e) {
    e.preventDefault();
    var username = backdrop.querySelector('#auth-username').value.trim();
    var password = backdrop.querySelector('#auth-password').value;
    var errorEl = backdrop.querySelector('#auth-error');

    var promise = mode === 'login'
      ? TypeVerseAPI.login(username, password)
      : TypeVerseAPI.register(username, password);

    Promise.resolve(promise).then(function(result) {
      if (result.success) {
        backdrop.remove();
        showToast('Welcome, ' + result.user.username + '! 🎉', 'success');
        render();
      } else {
        errorEl.textContent = result.error;
        errorEl.style.display = 'block';
      }
    });
  });

  backdrop.querySelector('#auth-username').focus();
}

// ============================================
// Typing Mode Setup
// ============================================
function startTypingMode(mode, text) {
  state.currentMode = mode;
  stopTimer();

  if (mode === 'exam') {
    var sscText = text || getSSCText();
    engine.setText(sscText);
    timerRemaining = 600;
  } else if (mode === 'timed') {
    engine.setText(text || getRandomText(state.settings.difficulty));
    timerRemaining = state.timedDuration;
  } else if (mode === 'custom') {
    if (text) {
      engine.setText(text);
    } else {
      engine.reset();
    }
  } else {
    engine.setText(text || getRandomText(state.settings.difficulty));
  }

  render();
}

function startTimer() {
  if (timerInterval) return;
  timerInterval = setInterval(function() {
    timerRemaining--;

    var timerEl = document.getElementById('live-timer');
    if (timerEl) {
      if (state.currentMode === 'exam') {
        timerEl.textContent = Math.floor(timerRemaining / 60) + ':' + (timerRemaining % 60).toString().padStart(2, '0');
      } else {
        timerEl.textContent = timerRemaining + 's';
      }
      timerEl.className = 'stat-value ' + (timerRemaining <= 5 ? 'danger' : (timerRemaining <= 15 ? 'highlight' : ''));
    }

    var barEl = document.querySelector('.timer-bar');
    if (barEl) {
      var total = state.currentMode === 'exam' ? 600 : state.timedDuration;
      barEl.style.width = ((timerRemaining / total) * 100) + '%';
      barEl.className = 'timer-bar ' + (timerRemaining <= 5 ? 'danger' : (timerRemaining <= 15 ? 'warning' : ''));
    }

    if (timerRemaining <= 0) {
      stopTimer();
      engine.forceComplete();
    }
  }, 1000);
}

function stopTimer() {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
}

// ============================================
// Charts (Chart.js)
// ============================================
function renderCharts() {
  if (state.currentPage !== 'dashboard') return;
  if (typeof Chart === 'undefined') return;

  var textColor = getComputedStyle(document.documentElement).getPropertyValue('--text-secondary').trim();
  var gridColor = getComputedStyle(document.documentElement).getPropertyValue('--border-color').trim();

  tracker.getWeeklyData().then(function(weeklyData) {
    var wpmCanvas = document.getElementById('wpm-chart');
    if (wpmCanvas) {
      new Chart(wpmCanvas, {
        type: 'line',
        data: {
          labels: weeklyData.map(function(d) { return d.label || d.date; }),
          datasets: [{
            label: 'WPM',
            data: weeklyData.map(function(d) { return d.wpm; }),
            borderColor: '#8b5cf6',
            backgroundColor: 'rgba(139, 92, 246, 0.1)',
            fill: true,
            tension: 0.4,
            pointBackgroundColor: '#8b5cf6',
            pointRadius: 4,
            pointHoverRadius: 6
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            y: { beginAtZero: true, ticks: { color: textColor }, grid: { color: gridColor } },
            x: { ticks: { color: textColor }, grid: { display: false } }
          }
        }
      });
    }

    var accCanvas = document.getElementById('accuracy-chart');
    if (accCanvas) {
      new Chart(accCanvas, {
        type: 'line',
        data: {
          labels: weeklyData.map(function(d) { return d.label || d.date; }),
          datasets: [{
            label: 'Accuracy',
            data: weeklyData.map(function(d) { return d.accuracy; }),
            borderColor: '#06b6d4',
            backgroundColor: 'rgba(6, 182, 212, 0.1)',
            fill: true,
            tension: 0.4,
            pointBackgroundColor: '#06b6d4',
            pointRadius: 4,
            pointHoverRadius: 6
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            y: { beginAtZero: true, max: 100, ticks: { color: textColor, callback: function(v) { return v + '%'; } }, grid: { color: gridColor } },
            x: { ticks: { color: textColor }, grid: { display: false } }
          }
        }
      });
    }
  });
}

// ============================================
// Main Render
// ============================================
function render() {
  var app = document.getElementById('app');
  var s = engine.getState();

  var content = '';

  if (s.isComplete && state.currentPage === 'typing') {
    var results = engine.getResults();
    if (!engine._resultsSaved) {
      tracker.saveSession(results, state.currentMode);
      engine._resultsSaved = true;
    }
    content = renderHeader() +
      '<main class="container page-enter">' + renderResults(results) + '</main>';
  } else if (state.currentPage === 'dashboard') {
    content = renderHeader() +
      '<main class="page-enter">' + renderDashboard() + '</main>';
  } else if (state.currentPage === 'profile') {
    content = renderHeader() +
      '<main class="page-enter">' + renderProfile() + '</main>';
  } else {
    if (!engine.text && state.currentMode !== 'custom') {
      startTypingMode(state.currentMode);
      return;
    }
    content = renderHeader() +
      '<main class="container page-enter"><div class="typing-container">' +
        renderModeSelector() + renderTypingDisplay() +
      '</div></main>';
  }

  content += '<footer class="app-footer"><div class="container">TypeVerse — Master your typing · Built with ❤️</div></footer>';
  app.innerHTML = content;

  bindEvents();
  if (state.currentPage === 'dashboard') {
    setTimeout(renderCharts, 100);
  }
  if (state.currentPage === 'typing' && !s.isComplete) {
    focusInput();
  }
}

// ============================================
// Live Update (without full re-render)
// ============================================
function liveUpdate() {
  var s = engine.getState();

  var wpmEl = document.getElementById('live-wpm');
  var accEl = document.getElementById('live-acc');
  var errEl = document.getElementById('live-errors');
  var progEl = document.getElementById('live-progress');

  if (wpmEl) wpmEl.textContent = s.wpm;
  if (accEl) {
    accEl.textContent = s.accuracy + '%';
    accEl.className = 'stat-value ' + (s.accuracy >= 95 ? 'success' : (s.accuracy < 80 ? 'danger' : ''));
  }
  if (errEl) errEl.textContent = s.errors;
  if (progEl) progEl.textContent = s.progress + '%';

  var display = document.getElementById('typing-display');
  if (display) {
    var spans = display.querySelectorAll('.char');
    s.chars.forEach(function(c, i) {
      if (spans[i]) {
        var cls = 'char ' + c.status;
        if (i === s.currentIndex) cls += ' current';
        spans[i].className = cls;
      }
    });
  }
}

// ============================================
// Event Binding
// ============================================
function focusInput() {
  var input = document.getElementById('typing-input');
  if (input) {
    input.focus();
    input.value = '';
  }
}

function bindEvents() {
  document.querySelectorAll('[data-nav]').forEach(function(el) {
    el.addEventListener('click', function() { navigate(el.dataset.nav); });
  });

  var logo = document.getElementById('logo');
  if (logo) logo.addEventListener('click', function() { navigate('typing'); });

  var themeBtn = document.getElementById('theme-toggle');
  if (themeBtn) themeBtn.addEventListener('click', toggleTheme);

  var soundBtn = document.getElementById('sound-toggle');
  if (soundBtn) soundBtn.addEventListener('click', toggleSound);

  var mobileBtn = document.getElementById('mobile-menu-btn');
  if (mobileBtn) mobileBtn.addEventListener('click', function() {
    state.mobileMenuOpen = !state.mobileMenuOpen;
    var nav = document.getElementById('nav-links');
    if (nav) nav.classList.toggle('open', state.mobileMenuOpen);
  });

  var avatar = document.getElementById('user-avatar');
  if (avatar) avatar.addEventListener('click', function() {
    state.showDropdown = !state.showDropdown;
    render();
  });

  var logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) logoutBtn.addEventListener('click', function() {
    TypeVerseAPI.logout();
    showToast('Logged out successfully', 'info');
    navigate('typing');
  });

  document.querySelectorAll('#login-btn').forEach(function(btn) {
    btn.addEventListener('click', function() { showAuthModal('login'); });
  });

  document.querySelectorAll('[data-mode]').forEach(function(el) {
    el.addEventListener('click', function() {
      startTypingMode(el.dataset.mode);
    });
  });

  document.querySelectorAll('[data-time]').forEach(function(el) {
    el.addEventListener('click', function() {
      state.timedDuration = parseInt(el.dataset.time);
      startTypingMode('timed');
    });
  });

  var overlay = document.getElementById('typing-overlay');
  if (overlay) overlay.addEventListener('click', focusInput);

  var typingDisplay = document.getElementById('typing-display');
  if (typingDisplay) typingDisplay.addEventListener('click', focusInput);

  var typingInput = document.getElementById('typing-input');
  if (typingInput) {
    typingInput.addEventListener('input', function(e) {
      var data = e.data;
      if (data) {
        if (!engine.isRunning && (state.currentMode === 'timed' || state.currentMode === 'exam')) {
          startTimer();
        }

        for (var ci = 0; ci < data.length; ci++) {
          var prevErrors = engine.errors;
          engine.handleInput(data[ci]);
          if (engine.errors > prevErrors) {
            playErrorSound();
          } else {
            playKeySound();
          }
        }
        liveUpdate();

        var ov = document.getElementById('typing-overlay');
        if (ov) ov.style.display = 'none';

        if (engine.isComplete) {
          stopTimer();
          render();
        }
      }
      typingInput.value = '';
    });

    typingInput.addEventListener('keydown', function(e) {
      if (e.key === 'Backspace') {
        e.preventDefault();
        engine.handleBackspace();
        liveUpdate();
      }
    });

    typingInput.focus();
  }

  var examArea = document.getElementById('exam-typing-area');
  if (examArea) {
    var examIndex = 0;
    examArea.addEventListener('input', function() {
      if (!engine.isRunning) {
        startTimer();
      }

      var typed = examArea.value;
      while (examIndex < typed.length && examIndex < engine.chars.length) {
        var prevErrors = engine.errors;
        engine.handleInput(typed[examIndex]);
        if (engine.errors > prevErrors) {
          playErrorSound();
        } else {
          playKeySound();
        }
        examIndex++;
      }

      liveUpdate();

      if (engine.isComplete) {
        stopTimer();
        render();
      }
    });

    examArea.addEventListener('keydown', function(e) {
      if (e.key === 'Backspace' && examIndex > 0) {
        examIndex--;
        engine.handleBackspace();
        liveUpdate();
      }
    });
  }

  var restartBtn = document.getElementById('restart-btn');
  if (restartBtn) restartBtn.addEventListener('click', function() {
    startTypingMode(state.currentMode);
  });

  var newTextBtn = document.getElementById('new-text-btn');
  if (newTextBtn) newTextBtn.addEventListener('click', function() {
    startTypingMode(state.currentMode);
  });

  var startCustomBtn = document.getElementById('start-custom-btn');
  if (startCustomBtn) startCustomBtn.addEventListener('click', function() {
    var textarea = document.getElementById('custom-text-input');
    if (textarea && textarea.value.trim().length >= 20) {
      startTypingMode('custom', textarea.value.trim());
    } else {
      showToast('Please enter at least 20 characters', 'error');
    }
  });

  var submitExamBtn = document.getElementById('submit-exam-btn');
  if (submitExamBtn) submitExamBtn.addEventListener('click', function() {
    stopTimer();
    engine.forceComplete();
    render();
  });

  var challengeBtn = document.getElementById('start-challenge-btn');
  if (challengeBtn) challengeBtn.addEventListener('click', function() {
    var challenge = getDailyChallenge();
    state.currentPage = 'typing';
    startTypingMode('timed', challenge.text);
    state.timedDuration = 120;
    timerRemaining = 120;

    engine.on('complete', function(results) {
      TypeVerseAPI.completeChallenge(results.wpm, results.accuracy);
      if (results.wpm >= challenge.targetWPM) {
        showToast('🎉 Daily Challenge Completed!', 'success');
      }
    });
  });

  document.addEventListener('click', function(e) {
    if (state.showDropdown && !e.target.closest('.user-menu')) {
      state.showDropdown = false;
      var dd = document.getElementById('user-dropdown');
      if (dd) dd.remove();
    }
  });
}

// ============================================
// Global Keyboard Shortcuts
// ============================================
document.addEventListener('keydown', function(e) {
  if (e.key === 'Tab' && state.currentPage === 'typing') {
    e.preventDefault();
    startTypingMode(state.currentMode);
  }

  if (e.key === 'Escape') {
    var modal = document.querySelector('.modal-backdrop');
    if (modal) {
      modal.remove();
    } else if (state.currentPage !== 'typing') {
      navigate('typing');
    }
  }
});

// ============================================
// Initialize
// ============================================
function init() {
  initTheme();

  // Check for existing server session
  TypeVerseAPI.checkSession().then(function() {
    render();
  });
}

init();
