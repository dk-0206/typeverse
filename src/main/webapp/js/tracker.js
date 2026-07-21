// ============================================
// TypeVerse — Analytics Tracker (No ES6 Modules)
// Wraps API calls for session recording & analytics
// ============================================

var tracker = {
  /**
   * Save a typing session and trigger all side effects.
   */
  saveSession: function(result, mode) {
    TypeVerseAPI.saveSession(result, mode);
  },

  /**
   * Get weekly chart data (async, returns Promise).
   */
  getWeeklyData: function() {
    return TypeVerseAPI.getWeeklyData();
  },

  /**
   * Compute weak keys from local sessions.
   */
  getWeakKeys: function(sessions) {
    var errorMap = {};
    if (sessions && sessions.length > 0) {
      sessions.forEach(function(s) {
        if (s.errorMap) {
          var map = (typeof s.errorMap === 'string') ? JSON.parse(s.errorMap) : s.errorMap;
          Object.keys(map).forEach(function(key) {
            errorMap[key] = (errorMap[key] || 0) + map[key];
          });
        }
      });
    }

    var totalErrors = Object.values(errorMap).reduce(function(s, v) { return s + v; }, 0);
    if (totalErrors === 0) return [];

    return Object.keys(errorMap).map(function(key) {
      return {
        key: key.toUpperCase(),
        count: errorMap[key],
        rate: Math.round((errorMap[key] / totalErrors) * 100)
      };
    }).sort(function(a, b) { return b.count - a.count; }).slice(0, 15);
  }
};
