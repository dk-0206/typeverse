package com.typeverse.servlet;

import com.typeverse.dao.UserDAO;
import com.typeverse.model.User;

import javax.servlet.ServletException;
import javax.servlet.http.*;
import java.io.IOException;
import java.io.PrintWriter;

/**
 * AuthServlet — Handles user authentication (login, register, logout, session
 * check).
 *
 * Endpoints:
 * POST /api/auth?action=login — Login
 * POST /api/auth?action=register — Register
 * POST /api/auth?action=logout — Logout
 * GET /api/auth?action=me — Get current user
 */

public class AuthServlet extends HttpServlet {

    private UserDAO userDAO = new UserDAO();

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        PrintWriter out = response.getWriter();

        String action = request.getParameter("action");

        if ("me".equals(action)) {
            HttpSession session = request.getSession(false);
            if (session != null && session.getAttribute("userId") != null) {
                int userId = (int) session.getAttribute("userId");
                String username = (String) session.getAttribute("username");
                out.print("{\"success\":true,\"user\":{\"id\":" + userId + ",\"username\":\"" + escapeJson(username)
                        + "\"}}");
            } else {
                out.print("{\"success\":false,\"error\":\"Not logged in\"}");
            }
        } else {
            out.print("{\"success\":false,\"error\":\"Invalid action\"}");
        }
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        PrintWriter out = response.getWriter();

        String action = request.getParameter("action");
        String username = request.getParameter("username");
        String password = request.getParameter("password");

        if ("login".equals(action)) {
            handleLogin(request, response, out, username, password);
        } else if ("register".equals(action)) {
            handleRegister(request, response, out, username, password);
        } else if ("logout".equals(action)) {
            handleLogout(request, response, out);
        } else {
            out.print("{\"success\":false,\"error\":\"Invalid action\"}");
        }
    }

    private void handleLogin(HttpServletRequest request, HttpServletResponse response,
            PrintWriter out, String username, String password) {
        if (username == null || username.trim().isEmpty() || password == null) {
            out.print("{\"success\":false,\"error\":\"Username and password required\"}");
            return;
        }

        User user = userDAO.validateLogin(username.trim(), password);
        if (user != null) {
            HttpSession session = request.getSession(true);
            session.setAttribute("userId", user.getUserId());
            session.setAttribute("username", user.getUsername());
            session.setMaxInactiveInterval(30 * 60); // 30 minutes

            out.print("{\"success\":true,\"user\":{\"id\":" + user.getUserId() +
                    ",\"username\":\"" + escapeJson(user.getUsername()) + "\"}}");
        } else {
            out.print("{\"success\":false,\"error\":\"Invalid username or password\"}");
        }
    }

    private void handleRegister(HttpServletRequest request, HttpServletResponse response,
            PrintWriter out, String username, String password) {
        if (username == null || username.trim().length() < 3) {
            out.print("{\"success\":false,\"error\":\"Username must be at least 3 characters\"}");
            return;
        }
        if (password == null || password.length() < 4) {
            out.print("{\"success\":false,\"error\":\"Password must be at least 4 characters\"}");
            return;
        }

        if (userDAO.usernameExists(username.trim())) {
            out.print("{\"success\":false,\"error\":\"Username already taken\"}");
            return;
        }

        User user = userDAO.register(username.trim(), password);
        if (user != null) {
            HttpSession session = request.getSession(true);
            session.setAttribute("userId", user.getUserId());
            session.setAttribute("username", user.getUsername());
            session.setMaxInactiveInterval(30 * 60);

            out.print("{\"success\":true,\"user\":{\"id\":" + user.getUserId() +
                    ",\"username\":\"" + escapeJson(user.getUsername()) + "\"}}");
        } else {
            out.print("{\"success\":false,\"error\":\"Registration failed\"}");
        }
    }

    private void handleLogout(HttpServletRequest request, HttpServletResponse response,
            PrintWriter out) {
        HttpSession session = request.getSession(false);
        if (session != null) {
            session.invalidate();
        }
        out.print("{\"success\":true}");
    }

    /**
     * Escape special characters for JSON string values.
     */
    private String escapeJson(String s) {
        if (s == null)
            return "";
        return s.replace("\\", "\\\\")
                .replace("\"", "\\\"")
                .replace("\n", "\\n")
                .replace("\r", "\\r")
                .replace("\t", "\\t");
    }
}
