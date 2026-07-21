package com.typeverse.servlet;

import com.typeverse.dao.BadgeDAO;
import com.typeverse.model.Badge;

import javax.servlet.ServletException;
import javax.servlet.http.*;
import java.io.IOException;
import java.io.PrintWriter;
import java.util.List;

/**
 * BadgeServlet — Provides badge/achievement data for a user.
 *
 * Endpoints:
 * GET /api/badges — Get all earned badges for current user
 */

public class BadgeServlet extends HttpServlet {

    private BadgeDAO badgeDAO = new BadgeDAO();

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        PrintWriter out = response.getWriter();

        HttpSession session = request.getSession(false);
        if (session == null || session.getAttribute("userId") == null) {
            out.print("{\"success\":true,\"badges\":[]}");
            return;
        }

        int userId = (int) session.getAttribute("userId");
        List<Badge> badges = badgeDAO.getBadges(userId);

        StringBuilder json = new StringBuilder("[");
        for (int i = 0; i < badges.size(); i++) {
            if (i > 0)
                json.append(",");
            Badge b = badges.get(i);
            json.append("{\"id\":\"").append(escapeJson(b.getBadgeCode())).append("\"")
                    .append(",\"name\":\"").append(escapeJson(b.getBadgeName())).append("\"")
                    .append(",\"icon\":\"").append(escapeJson(b.getBadgeIcon())).append("\"")
                    .append(",\"desc\":\"").append(escapeJson(b.getBadgeDesc())).append("\"")
                    .append(",\"earnedAt\":\"").append(b.getEarnedAt()).append("\"")
                    .append("}");
        }
        json.append("]");
        out.print("{\"success\":true,\"badges\":" + json.toString() + "}");
    }

    private String escapeJson(String s) {
        if (s == null)
            return "";
        return s.replace("\\", "\\\\").replace("\"", "\\\"");
    }
}
