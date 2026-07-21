// ============================================
// TypeVerse — API Client (Replaces localStorage)
// Communicates with Java Servlet backend via fetch()
// Falls back to localStorage for guest users
// ============================================

var TypeVerseAPI = (function() {
  var currentUser = null;
  var STORAGE_PREFIX = 'typeverse_';

  // --- Helper: localStorage fallback ---
  function localGet(key) {
    try {
      var raw = localStorage.getItem(STORAGE_PREFIX + key);
      return raw ? JSON.parse(raw) : null;
    } catch(e) { return null; }
  }

  function localSet(key, value) {
    try {
      localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
    } catch(e) {}
  }

  function localRemove(key) {
    localStorage.removeItem(STORAGE_PREFIX + key);
  }

  // --- Helper: POST form data ---
  function postForm(url, params) {
    var body = Object.keys(params).map(function(k) {
      return encodeURIComponent(k) + '=' + encodeURIComponent(params[k]);
    }).join('&');

    return fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body
    }).then(function(r) { return r.json(); });
  }

  // --- Helper: GET JSON ---
  function getJSON(url) {
    return fetch(url).then(function(r) { return r.json(); });
  }

  return {
    // ==================
    // Auth Methods
    // ==================
    login: function(username, password) {
      return postForm('api/auth?action=login', { username: username, password: password })
        .then(function(data) {
          if (data.success) {
            currentUser = data.user;
            localSet('current_user', data.user);
          }
          return data;
        })
        .catch(function(err) {
          // Fallback to localStorage auth
          return TypeVerseAPI._localLogin(username, password);
        });
    },

    register: function(username, password) {
      return postForm('api/auth?action=register', { username: username, password: password })
        .then(function(data) {
          if (data.success) {
            currentUser = data.user;
            localSet('current_user', data.user);
          }
          return data;
        })
        .catch(function(err) {
          return TypeVerseAPI._localRegister(username, password);
        });
    },

    logout: function() {
      currentUser = null;
      localRemove('current_user');
      return postForm('api/auth?action=logout', {}).catch(function() {});
    },

    getCurrentUser: function() {
      if (currentUser) return currentUser;
      currentUser = localGet('current_user');
      return currentUser;
    },

    checkSession: function() {
      return getJSON('api/auth?action=me')
        .then(function(data) {
          if (data.success) {
            currentUser = data.user;
            localSet('current_user', data.user);
          }
          return data;
        })
        .catch(function() {
          return { success: false };
        });
    },

    // ==================
    // Session Methods
    // ==================
    saveSession: function(result, mode) {
      var session = {
        wpm: result.wpm,
        accuracy: result.accuracy,
        errors: result.errors,
        totalChars: result.totalChars,
        correctChars: result.correctChars,
        duration: result.duration,
        mode: mode,
        errorMap: JSON.stringify(result.errorMap),
        timestamp: result.timestamp
      };

      // Always save locally for immediate access
      var sessions = localGet('guest_sessions') || [];
      sessions.unshift(session);
      if (sessions.length > 200) sessions.length = 200;
      localSet('guest_sessions', sessions);

      // Update local stats
      TypeVerseAPI._updateLocalStats(session);

      // If logged in, also save to server
      if (currentUser) {
        return postForm('api/sessions', session).catch(function() {});
      }
      return Promise.resolve({ success: true });
    },

    getSessions: function(limit) {
      limit = limit || 20;
      if (currentUser) {
        return getJSON('api/sessions?limit=' + limit)
          .then(function(data) {
            return data.success ? data.sessions : [];
          })
          .catch(function() {
            return localGet('guest_sessions') || [];
          });
      }
      return Promise.resolve((localGet('guest_sessions') || []).slice(0, limit));
    },

    // ==================
    // Stats Methods
    // ==================
    getStats: function() {
      if (currentUser) {
        return getJSON('api/stats')
          .then(function(data) {
            if (data.success) {
              return {
                totalTests: data.totalTests,
                totalTime: data.totalTime,
                totalChars: data.totalChars,
                bestWPM: data.bestWPM,
                bestAccuracy: data.bestAccuracy
              };
            }
            return TypeVerseAPI._getLocalStats();
          })
          .catch(function() {
            return TypeVerseAPI._getLocalStats();
          });
      }
      return Promise.resolve(TypeVerseAPI._getLocalStats());
    },

    getWeeklyData: function() {
      if (currentUser) {
        return getJSON('api/stats?weekly=1')
          .then(function(data) {
            return data.success ? data.weekly : [];
          })
          .catch(function() {
            return TypeVerseAPI._getLocalWeeklyData();
          });
      }
      return Promise.resolve(TypeVerseAPI._getLocalWeeklyData());
    },

    // ==================
    // Leaderboard
    // ==================
    getLeaderboard: function() {
      return getJSON('api/leaderboard')
        .then(function(data) {
          return data.success ? data.leaderboard : localGet('leaderboard') || [];
        })
        .catch(function() {
          return localGet('leaderboard') || [];
        });
    },

    // ==================
    // Badges
    // ==================
    getBadges: function() {
      if (currentUser) {
        return getJSON('api/badges')
          .then(function(data) {
            return data.success ? data.badges : localGet('guest_badges') || [];
          })
          .catch(function() {
            return localGet('guest_badges') || [];
          });
      }
      return Promise.resolve(localGet('guest_badges') || []);
    },

    // ==================
    // Streak
    // ==================
    getStreak: function() {
      if (currentUser) {
        return getJSON('api/streak')
          .then(function(data) {
            return data.success ? { count: data.count, lastDate: data.lastDate } : { count: 0, lastDate: '' };
          })
          .catch(function() {
            return localGet('guest_streak') || { count: 0, lastDate: '' };
          });
      }
      return Promise.resolve(localGet('guest_streak') || { count: 0, lastDate: '' });
    },

    // ==================
    // Daily Challenge
    // ==================
    getChallengeStatus: function() {
      if (currentUser) {
        return getJSON('api/challenge')
          .then(function(data) {
            return data.success ? data.status : null;
          })
          .catch(function() { return null; });
      }
      var today = new Date().toISOString().split('T')[0];
      return Promise.resolve(localGet('challenge_' + today));
    },

    completeChallenge: function(wpm, accuracy) {
      var today = new Date().toISOString().split('T')[0];
      localSet('challenge_' + today, { wpm: wpm, accuracy: accuracy });

      if (currentUser) {
        return postForm('api/challenge', { wpm: wpm, accuracy: accuracy }).catch(function() {});
      }
      return Promise.resolve({ success: true });
    },

    // ==================
    // Settings
    // ==================
    getSettings: function() {
      var local = localGet('settings');
      if (local) return local;
      return { theme: 'dark', soundEnabled: false, difficulty: 'medium' };
    },

    saveSettings: function(settings) {
      localSet('settings', settings);
      if (currentUser) {
        postForm('api/settings', {
          theme: settings.theme,
          soundEnabled: settings.soundEnabled,
          difficulty: settings.difficulty
        }).catch(function() {});
      }
    },

    // ==================
    // Local Fallbacks (Private)
    // ==================
    _localLogin: function(username, password) {
      var users = localGet('users') || {};
      var user = null;
      Object.keys(users).forEach(function(id) {
        if (users[id].username === username) user = users[id];
      });
      if (!user) return { success: false, error: 'User not found' };
      if (user.password !== TypeVerseAPI._hash(password)) return { success: false, error: 'Incorrect password' };
      currentUser = { id: user.id, username: user.username };
      localSet('current_user', currentUser);
      return { success: true, user: currentUser };
    },

    _localRegister: function(username, password) {
      if (!username || username.length < 3) return { success: false, error: 'Username must be at least 3 characters' };
      if (!password || password.length < 4) return { success: false, error: 'Password must be at least 4 characters' };

      var users = localGet('users') || {};
      var exists = Object.keys(users).some(function(id) { return users[id].username === username; });
      if (exists) return { success: false, error: 'Username already taken' };

      var user = {
        id: 'u_' + Date.now().toString(36) + Math.random().toString(36).substr(2, 4),
        username: username,
        password: TypeVerseAPI._hash(password),
        createdAt: new Date().toISOString()
      };
      users[user.id] = user;
      localSet('users', users);
      currentUser = { id: user.id, username: user.username };
      localSet('current_user', currentUser);
      return { success: true, user: currentUser };
    },

    _hash: function(str) {
      var hash = 0;
      for (var i = 0; i < str.length; i++) {
        var chr = str.charCodeAt(i);
        hash = ((hash << 5) - hash) + chr;
        hash |= 0;
      }
      return hash.toString(36);
    },

    _getLocalStats: function() {
      return localGet('guest_stats') || {
        totalTests: 0, totalTime: 0, totalChars: 0, bestWPM: 0, bestAccuracy: 0
      };
    },

    _updateLocalStats: function(session) {
      var stats = TypeVerseAPI._getLocalStats();
      stats.totalTests++;
      stats.totalTime += session.duration;
      stats.totalChars += session.totalChars;
      stats.bestWPM = Math.max(stats.bestWPM, session.wpm);
      stats.bestAccuracy = Math.max(stats.bestAccuracy, session.accuracy);
      localSet('guest_stats', stats);

      // Update local streak
      var streak = localGet('guest_streak') || { count: 0, lastDate: '' };
      var today = new Date().toISOString().split('T')[0];
      if (streak.lastDate !== today) {
        var yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        var yesterdayStr = yesterday.toISOString().split('T')[0];
        streak.count = (streak.lastDate === yesterdayStr) ? streak.count + 1 : 1;
        streak.lastDate = today;
        localSet('guest_streak', streak);
      }

      // Update local leaderboard
      var user = TypeVerseAPI.getCurrentUser();
      var board = localGet('leaderboard') || [];
      board.push({
        username: user ? user.username : 'Guest',
        wpm: session.wpm,
        accuracy: session.accuracy,
        mode: session.mode,
        date: new Date().toISOString()
      });
      board.sort(function(a, b) { return b.wpm - a.wpm; });
      if (board.length > 50) board.length = 50;
      localSet('leaderboard', board);

      // Check local badges
      TypeVerseAPI._checkLocalBadges(stats, session, streak);
    },

    _checkLocalBadges: function(stats, session, streak) {
      var badges = localGet('guest_badges') || [];
      var defs = [
        { id: 'first_test', name: 'First Steps', icon: '🎯', desc: 'Complete your first test', check: function() { return stats.totalTests >= 1; } },
        { id: 'speed_30', name: 'Getting Fast', icon: '⚡', desc: 'Reach 30 WPM', check: function() { return session.wpm >= 30; } },
        { id: 'speed_50', name: 'Speed Racer', icon: '🏎️', desc: 'Reach 50 WPM', check: function() { return session.wpm >= 50; } },
        { id: 'speed_80', name: 'Speed Demon', icon: '🔥', desc: 'Reach 80 WPM', check: function() { return session.wpm >= 80; } },
        { id: 'speed_100', name: 'Lightning', icon: '⚡', desc: 'Reach 100 WPM', check: function() { return session.wpm >= 100; } },
        { id: 'accuracy_95', name: 'Sharp Shooter', icon: '🎯', desc: '95%+ accuracy', check: function() { return session.accuracy >= 95; } },
        { id: 'accuracy_99', name: 'Perfectionist', icon: '💎', desc: '99%+ accuracy', check: function() { return session.accuracy >= 99; } },
        { id: 'accuracy_100', name: 'Flawless', icon: '👑', desc: '100% accuracy', check: function() { return session.accuracy >= 100; } },
        { id: 'tests_10', name: 'Dedicated', icon: '📝', desc: 'Complete 10 tests', check: function() { return stats.totalTests >= 10; } },
        { id: 'tests_50', name: 'Committed', icon: '🏆', desc: 'Complete 50 tests', check: function() { return stats.totalTests >= 50; } },
        { id: 'tests_100', name: 'Centurion', icon: '💯', desc: 'Complete 100 tests', check: function() { return stats.totalTests >= 100; } },
        { id: 'streak_3', name: 'On a Roll', icon: '🔥', desc: '3-day streak', check: function() { return streak.count >= 3; } },
        { id: 'streak_7', name: 'Week Warrior', icon: '⭐', desc: '7-day streak', check: function() { return streak.count >= 7; } },
        { id: 'streak_30', name: 'Monthly Master', icon: '🏅', desc: '30-day streak', check: function() { return streak.count >= 30; } }
      ];

      defs.forEach(function(def) {
        if (def.check()) {
          var exists = badges.some(function(b) { return b.id === def.id; });
          if (!exists) {
            badges.push({ id: def.id, name: def.name, icon: def.icon, desc: def.desc, earnedAt: new Date().toISOString() });
          }
        }
      });
      localSet('guest_badges', badges);
    },

    _getLocalWeeklyData: function() {
      var sessions = localGet('guest_sessions') || [];
      var days = [];
      for (var i = 6; i >= 0; i--) {
        var d = new Date();
        d.setDate(d.getDate() - i);
        var dateStr = d.toISOString().split('T')[0];
        var daySessions = sessions.filter(function(s) {
          return s.timestamp && s.timestamp.startsWith(dateStr);
        });
        var dayLabel = d.toLocaleDateString('en', { weekday: 'short' });
        if (daySessions.length > 0) {
          var avgWPM = Math.round(daySessions.reduce(function(s, x) { return s + x.wpm; }, 0) / daySessions.length);
          var avgAcc = Math.round(daySessions.reduce(function(s, x) { return s + x.accuracy; }, 0) / daySessions.length * 10) / 10;
          days.push({ label: dayLabel, date: dateStr, wpm: avgWPM, accuracy: avgAcc, tests: daySessions.length });
        } else {
          days.push({ label: dayLabel, date: dateStr, wpm: 0, accuracy: 0, tests: 0 });
        }
      }
      return days;
    }
  };
})();
