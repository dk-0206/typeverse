package com.typeverse.servlet;

import com.typeverse.dao.StatsDAO;
import com.typeverse.dao.SessionDAO;
import com.typeverse.model.UserStats;
import com.typeverse.model.TypingSession;

import javax.servlet.ServletException;
import javax.servlet.http.*;
import java.io.IOException;
import java.io.PrintWriter;
import java.util.List;

/**
 * StatsServlet — Provides aggregate statistics and weekly chart data.
 *
 * Endpoints:
 * GET /api/stats — Get aggregate stats
 * GET /api/stats?weekly=1 — Get weekly chart data
 */
public class StatsServlet extends HttpServlet {

    private StatsDAO statsDAO = new StatsDAO();
    private SessionDAO sessionDAO = new SessionDAO();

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

        if ("1".equals(request.getParameter("weekly"))) {
            // Return weekly data for charts
            List<TypingSession> weeklyData = sessionDAO.getWeeklyData(userId);
            StringBuilder json = new StringBuilder("[");
            for (int i = 0; i < weeklyData.size(); i++) {
                if (i > 0)
                    json.append(",");
                TypingSession d = weeklyData.get(i);
                json.append("{\"date\":\"").append(d.getCreatedAt().toLocalDateTime().toLocalDate()).append("\"")
                        .append(",\"wpm\":").append(d.getWpm())
                        .append(",\"accuracy\":").append(d.getAccuracy())
                        .append(",\"tests\":").append(d.getTotalChars())
                        .append("}");
            }
            json.append("]");
            out.print("{\"success\":true,\"weekly\":" + json.toString() + "}");
        } else {
            // Return aggregate stats
            UserStats stats = statsDAO.getStats(userId);
            out.print("{\"success\":true," +
                    "\"totalTests\":" + stats.getTotalTests() + "," +
                    "\"totalTime\":" + stats.getTotalTime() + "," +
                    "\"totalChars\":" + stats.getTotalChars() + "," +
                    "\"bestWPM\":" + stats.getBestWpm() + "," +
                    "\"bestAccuracy\":" + stats.getBestAccuracy() + "}");
        }
    }
}
