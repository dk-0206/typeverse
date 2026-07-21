package com.typeverse.servlet;

import javax.servlet.ServletException;
import javax.servlet.http.*;
import java.io.IOException;
import java.io.PrintWriter;

import com.typeverse.util.DBConnection;
import java.sql.*;

/**
 * SettingsServlet — Handles user settings (theme, sound, difficulty).
 *
 * Endpoints:
 * GET /api/settings — Get current user settings
 * POST /api/settings — Update user settings
 */
public class SettingsServlet extends HttpServlet {

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        PrintWriter out = response.getWriter();

        HttpSession session = request.getSession(false);
        if (session == null || session.getAttribute("userId") == null) {
            out.print("{\"success\":true,\"theme\":\"dark\",\"soundEnabled\":false,\"difficulty\":\"medium\"}");
            return;
        }

        int userId = (int) session.getAttribute("userId");
        Connection conn = null;
        try {
            conn = DBConnection.getConnection();
            PreparedStatement ps = conn.prepareStatement(
                    "SELECT theme, sound_enabled, difficulty FROM user_settings WHERE user_id = ?");
            ps.setInt(1, userId);
            ResultSet rs = ps.executeQuery();

            if (rs.next()) {
                out.print("{\"success\":true," +
                        "\"theme\":\"" + rs.getString("theme") + "\"," +
                        "\"soundEnabled\":" + (rs.getInt("sound_enabled") == 1) + "," +
                        "\"difficulty\":\"" + rs.getString("difficulty") + "\"}");
            } else {
                out.print("{\"success\":true,\"theme\":\"dark\",\"soundEnabled\":false,\"difficulty\":\"medium\"}");
            }
        } catch (SQLException e) {
            e.printStackTrace();
            out.print("{\"success\":false,\"error\":\"Database error\"}");
        } finally {
            DBConnection.closeConnection(conn);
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
        String theme = request.getParameter("theme");
        String soundEnabled = request.getParameter("soundEnabled");
        String difficulty = request.getParameter("difficulty");

        Connection conn = null;
        try {
            conn = DBConnection.getConnection();
            PreparedStatement ps = conn.prepareStatement(
                    "UPDATE user_settings SET theme = ?, sound_enabled = ?, difficulty = ? WHERE user_id = ?");
            ps.setString(1, theme != null ? theme : "dark");
            ps.setInt(2, "true".equals(soundEnabled) ? 1 : 0);
            ps.setString(3, difficulty != null ? difficulty : "medium");
            ps.setInt(4, userId);
            ps.executeUpdate();

            out.print("{\"success\":true}");
        } catch (SQLException e) {
            e.printStackTrace();
            out.print("{\"success\":false,\"error\":\"Database error\"}");
        } finally {
            DBConnection.closeConnection(conn);
        }
    }
}
