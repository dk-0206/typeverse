// ============================================
// TypeVerse — Insights Engine (No ES6 Modules)
// Rule-based personalized feedback
// ============================================

function getInsights(stats, sessions, weakKeys, streak) {
  var insights = [];

  if (!sessions || sessions.length === 0) {
    insights.push({ icon: '👋', text: 'Welcome! Complete your first test to start getting <strong>personalized insights</strong>.' });
    return insights;
  }

  // Recent performance trend
  var recentSessions = sessions.slice(0, 10);
  var olderSessions = sessions.slice(10, 20);

  if (recentSessions.length >= 5 && olderSessions.length >= 5) {
    var recentAvgWPM = Math.round(recentSessions.reduce(function(s, x) { return s + x.wpm; }, 0) / recentSessions.length);
    var olderAvgWPM = Math.round(olderSessions.reduce(function(s, x) { return s + x.wpm; }, 0) / olderSessions.length);
    var diff = recentAvgWPM - olderAvgWPM;

    if (diff > 5) {
      insights.push({ icon: '📈', text: 'Great progress! Your average WPM increased by <strong>+' + diff + ' WPM</strong> in your last 10 tests.' });
    } else if (diff < -5) {
      insights.push({ icon: '📉', text: 'Your speed dropped by <strong>' + Math.abs(diff) + ' WPM</strong> recently. Take a short break and come back refreshed!' });
    } else {
      insights.push({ icon: '📊', text: 'Your speed is <strong>consistent at ~' + recentAvgWPM + ' WPM</strong>. Try challenging yourself with harder texts to level up.' });
    }
  }

  // Weak keys
  if (weakKeys && weakKeys.length > 0) {
    var top3 = weakKeys.slice(0, 3).map(function(k) { return k.key; }).join(', ');
    insights.push({ icon: '🎯', text: 'Your weakest keys are <strong>' + top3 + '</strong>. Focus on these for targeted improvement.' });
  }

  // Accuracy insight
  var avgAccuracy = recentSessions.length > 0
    ? Math.round(recentSessions.reduce(function(s, x) { return s + x.accuracy; }, 0) / recentSessions.length * 10) / 10
    : 0;

  if (avgAccuracy >= 98) {
    insights.push({ icon: '💎', text: 'Excellent accuracy at <strong>' + avgAccuracy + '%</strong>! You can push for higher speed now.' });
  } else if (avgAccuracy >= 90) {
    insights.push({ icon: '✅', text: 'Good accuracy at <strong>' + avgAccuracy + '%</strong>. Slow down slightly to aim for 95%+.' });
  } else if (avgAccuracy > 0) {
    insights.push({ icon: '⚠️', text: 'Your accuracy is <strong>' + avgAccuracy + '%</strong>. Focus on accuracy first — speed will follow naturally.' });
  }

  // Streak
  if (streak && streak.count >= 7) {
    insights.push({ icon: '🔥', text: 'Amazing <strong>' + streak.count + '-day streak</strong>! Consistency is the key to mastery.' });
  } else if (streak && streak.count >= 3) {
    insights.push({ icon: '⭐', text: 'Nice <strong>' + streak.count + '-day streak</strong>! Keep it going!' });
  } else if ((!streak || streak.count === 0) && sessions.length > 5) {
    insights.push({ icon: '💡', text: 'Start a practice streak! Consistent daily practice is the fastest path to improvement.' });
  }

  // Best WPM
  if (stats && stats.bestWPM > 0) {
    insights.push({ icon: '🏆', text: 'Your personal best is <strong>' + stats.bestWPM + ' WPM</strong>. Keep pushing!' });
  }

  // Tests milestone
  if (stats && stats.totalTests >= 100) {
    insights.push({ icon: '💯', text: "You've completed <strong>" + stats.totalTests + " tests</strong>. You're a true typing veteran!" });
  } else if (stats && stats.totalTests >= 50) {
    insights.push({ icon: '📝', text: '<strong>' + stats.totalTests + '</strong> tests done! ' + (100 - stats.totalTests) + ' more to hit the century mark.' });
  }

  return insights.slice(0, 5);
}
