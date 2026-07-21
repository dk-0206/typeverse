package com.typeverse.servlet;

import com.typeverse.dao.LeaderboardDAO;
import com.typeverse.model.LeaderboardEntry;

import javax.servlet.ServletException;
import javax.servlet.http.*;
import java.io.IOException;
import java.io.PrintWriter;
import java.util.List;

/**
 * LeaderboardServlet — Provides global leaderboard data.
 *
 * Endpoints:
 * GET /api/leaderboard — Get top leaderboard entries
 */
public class LeaderboardServlet extends HttpServlet {

    private LeaderboardDAO leaderboardDAO = new LeaderboardDAO();

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        PrintWriter out = response.getWriter();

        int limit = 50;
        try {
            limit = Integer.parseInt(request.getParameter("limit"));
        } catch (Exception e) {
        }

        List<LeaderboardEntry> entries = leaderboardDAO.getTopEntries(limit);
        StringBuilder json = new StringBuilder("[");
        for (int i = 0; i < entries.size(); i++) {
            if (i > 0)
                json.append(",");
            LeaderboardEntry e = entries.get(i);
            json.append("{\"username\":\"").append(escapeJson(e.getUsername())).append("\"")
                    .append(",\"wpm\":").append(e.getWpm())
                    .append(",\"accuracy\":").append(e.getAccuracy())
                    .append(",\"mode\":\"").append(e.getMode()).append("\"")
                    .append(",\"date\":\"").append(e.getCreatedAt()).append("\"")
                    .append("}");
        }
        json.append("]");
        out.print("{\"success\":true,\"leaderboard\":" + json.toString() + "}");
    }

    private String escapeJson(String s) {
        if (s == null)
            return "";
        return s.replace("\\", "\\\\").replace("\"", "\\\"");
    }
}
