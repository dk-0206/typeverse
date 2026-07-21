package com.typeverse.servlet;

import com.typeverse.dao.ChallengeDAO;

import javax.servlet.ServletException;
import javax.servlet.http.*;
import java.io.IOException;
import java.io.PrintWriter;
import java.time.LocalDate;

/**
 * ChallengeServlet — Handles daily challenge status and completion.
 *
 * Endpoints:
 * GET /api/challenge — Get today's challenge status
 * POST /api/challenge — Complete today's challenge
 */

public class ChallengeServlet extends HttpServlet {

    private ChallengeDAO challengeDAO = new ChallengeDAO();

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        PrintWriter out = response.getWriter();

        HttpSession session = request.getSession(false);
        if (session == null || session.getAttribute("userId") == null) {
            out.print("{\"success\":true,\"status\":null}");
            return;
        }

        int userId = (int) session.getAttribute("userId");
        String today = LocalDate.now().toString();
        String status = challengeDAO.getChallengeStatus(userId, today);

        if (status != null) {
            out.print("{\"success\":true,\"status\":" + status + "}");
        } else {
            out.print("{\"success\":true,\"status\":null}");
        }
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response)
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
        String today = LocalDate.now().toString();

        try {
            int wpm = Integer.parseInt(request.getParameter("wpm"));
            double accuracy = Double.parseDouble(request.getParameter("accuracy"));

            boolean saved = challengeDAO.completeChallenge(userId, today, wpm, accuracy);
            out.print("{\"success\":" + saved + "}");
        } catch (Exception e) {
            out.print("{\"success\":false,\"error\":\"Invalid data\"}");
        }
    }
}
