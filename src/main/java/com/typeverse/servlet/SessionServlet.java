package com.typeverse.servlet;

import com.typeverse.dao.*;
import com.typeverse.model.*;

import javax.servlet.ServletException;
import javax.servlet.http.*;
import java.io.IOException;
import java.io.PrintWriter;
import java.util.List;

/**
 * SessionServlet — Handles typing session save and retrieval.
 *
 * Endpoints:
 * POST /api/sessions — Save a new typing session
 * GET /api/sessions — Get recent sessions for current user
 */
public class SessionServlet extends HttpServlet {

    private SessionDAO sessionDAO = new SessionDAO();
    private StatsDAO statsDAO = new StatsDAO();
    private StreakDAO streakDAO = new StreakDAO();
    private LeaderboardDAO leaderboardDAO = new LeaderboardDAO();
    private BadgeDAO badgeDAO = new BadgeDAO();

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        PrintWriter out = response.getWriter();

        HttpSession session = request.getSession(false);
        if (session == null || session.getAttribute("userId") == null) {
            out.print("{\"success\":false,\"error\":\"Not logged in\"}");
            return;
        }

        int userId = (int) session.getAttribute("userId");
        int limit = 20;
        try {
            limit = Integer.parseInt(request.getParameter("limit"));
        } catch (Exception e) {
        }

        List<TypingSession> sessions = sessionDAO.getSessionsByUser(userId, limit);
        StringBuilder json = new StringBuilder("[");
        for (int i = 0; i < sessions.size(); i++) {
            if (i > 0)
                json.append(",");
            json.append(sessionToJson(sessions.get(i)));
        }
        json.append("]");
        out.print("{\"success\":true,\"sessions\":" + json.toString() + "}");
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        PrintWriter out = response.getWriter();

        HttpSession httpSession = request.getSession(false);
        if (httpSession == null || httpSession.getAttribute("userId") == null) {
            out.print("{\"success\":false,\"error\":\"Not logged in\"}");
            return;
        }

        int userId = (int) httpSession.getAttribute("userId");
        String username = (String) httpSession.getAttribute("username");

        try {
            TypingSession ts = new TypingSession();
            ts.setUserId(userId);
            ts.setWpm(Integer.parseInt(request.getParameter("wpm")));
            ts.setAccuracy(Double.parseDouble(request.getParameter("accuracy")));
            ts.setErrors(Integer.parseInt(request.getParameter("errors")));
            ts.setTotalChars(Integer.parseInt(request.getParameter("totalChars")));
            ts.setCorrectChars(Integer.parseInt(request.getParameter("correctChars")));
            ts.setDuration(Integer.parseInt(request.getParameter("duration")));
            ts.setMode(request.getParameter("mode"));
            ts.setErrorMap(request.getParameter("errorMap"));

            // Save session
            sessionDAO.saveSession(ts);

            // Update aggregate stats
            statsDAO.updateStats(userId, ts);

            // Update streak
            int streakCount = streakDAO.updateStreak(userId);

            // Add to leaderboard
            LeaderboardEntry entry = new LeaderboardEntry();
            entry.setUserId(userId);
            entry.setUsername(username);
            entry.setWpm(ts.getWpm());
            entry.setAccuracy(ts.getAccuracy());
            entry.setMode(ts.getMode());
            leaderboardDAO.addEntry(entry);

            // Check and award badges
            UserStats stats = statsDAO.getStats(userId);
            checkBadges(userId, ts, stats, streakCount);

            out.print("{\"success\":true,\"streakCount\":" + streakCount + "}");
        } catch (Exception e) {
            e.printStackTrace();
            out.print("{\"success\":false,\"error\":\"Invalid session data\"}");
        }
    }

    /**
     * Check and award badges based on current stats and session results.
     */
    private void checkBadges(int userId, TypingSession session, UserStats stats, int streakCount) {
        // Test count badges
        if (stats.getTotalTests() >= 1)
            badgeDAO.addBadge(userId, "first_test", "First Steps", "\uD83C\uDFAF", "Complete your first test");
        if (stats.getTotalTests() >= 10)
            badgeDAO.addBadge(userId, "tests_10", "Dedicated", "\uD83D\uDCDD", "Complete 10 tests");
        if (stats.getTotalTests() >= 50)
            badgeDAO.addBadge(userId, "tests_50", "Committed", "\uD83C\uDFC6", "Complete 50 tests");
        if (stats.getTotalTests() >= 100)
            badgeDAO.addBadge(userId, "tests_100", "Centurion", "\uD83D\uDCAF", "Complete 100 tests");

        // Speed badges
        if (session.getWpm() >= 30)
            badgeDAO.addBadge(userId, "speed_30", "Getting Fast", "⚡", "Reach 30 WPM");
        if (session.getWpm() >= 50)
            badgeDAO.addBadge(userId, "speed_50", "Speed Racer", "\uD83C\uDFCE️", "Reach 50 WPM");
        if (session.getWpm() >= 80)
            badgeDAO.addBadge(userId, "speed_80", "Speed Demon", "\uD83D\uDD25", "Reach 80 WPM");
        if (session.getWpm() >= 100)
            badgeDAO.addBadge(userId, "speed_100", "Lightning", "⚡", "Reach 100 WPM");

        // Accuracy badges
        if (session.getAccuracy() >= 95)
            badgeDAO.addBadge(userId, "accuracy_95", "Sharp Shooter", "\uD83C\uDFAF", "95%+ accuracy");
        if (session.getAccuracy() >= 99)
            badgeDAO.addBadge(userId, "accuracy_99", "Perfectionist", "\uD83D\uDC8E", "99%+ accuracy");
        if (session.getAccuracy() >= 100)
            badgeDAO.addBadge(userId, "accuracy_100", "Flawless", "\uD83D\uDC51", "100% accuracy");

        // Streak badges
        if (streakCount >= 3)
            badgeDAO.addBadge(userId, "streak_3", "On a Roll", "\uD83D\uDD25", "3-day streak");
        if (streakCount >= 7)
            badgeDAO.addBadge(userId, "streak_7", "Week Warrior", "⭐", "7-day streak");
        if (streakCount >= 30)
            badgeDAO.addBadge(userId, "streak_30", "Monthly Master", "\uD83C\uDFC5", "30-day streak");
    }

    private String sessionToJson(TypingSession s) {
        return "{\"sessionId\":" + s.getSessionId() +
                ",\"wpm\":" + s.getWpm() +
                ",\"accuracy\":" + s.getAccuracy() +
                ",\"errors\":" + s.getErrors() +
                ",\"totalChars\":" + s.getTotalChars() +
                ",\"correctChars\":" + s.getCorrectChars() +
                ",\"duration\":" + s.getDuration() +
                ",\"mode\":\"" + s.getMode() + "\"" +
                ",\"timestamp\":\"" + s.getCreatedAt() + "\"}";
    }
}
