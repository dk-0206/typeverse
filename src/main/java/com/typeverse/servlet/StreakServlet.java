package com.typeverse.servlet;

import com.typeverse.dao.StreakDAO;

import javax.servlet.ServletException;
import javax.servlet.http.*;
import java.io.IOException;
import java.io.PrintWriter;

/**
 * StreakServlet — Provides streak data for a user.
 *
 * Endpoints:
 * GET /api/streak — Get current streak for logged-in user
 */
public class StreakServlet extends HttpServlet {

    private StreakDAO streakDAO = new StreakDAO();

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        PrintWriter out = response.getWriter();

        HttpSession session = request.getSession(false);
        if (session == null || session.getAttribute("userId") == null) {
            out.print("{\"success\":true,\"count\":0,\"lastDate\":\"\"}");
            return;
        }

        int userId = (int) session.getAttribute("userId");
        int count = streakDAO.getStreakCount(userId);
        String lastDate = streakDAO.getLastDate(userId);

        out.print("{\"success\":true,\"count\":" + count + ",\"lastDate\":\"" + lastDate + "\"}");
    }
}
