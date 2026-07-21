package com.typeverse.dao;

import com.typeverse.model.TypingSession;
import com.typeverse.util.DBConnection;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;

/**
 * SessionDAO — Data Access Object for typing test sessions.
 */
public class SessionDAO {

    /**
     * Save a new typing session to the database.
     */
    public boolean saveSession(TypingSession session) {
        String sql = "INSERT INTO typing_sessions (user_id, wpm, accuracy, errors, total_chars, correct_chars, duration, mode, error_map) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)";
        Connection conn = null;
        try {
            conn = DBConnection.getConnection();
            PreparedStatement ps = conn.prepareStatement(sql);
            ps.setInt(1, session.getUserId());
            ps.setInt(2, session.getWpm());
            ps.setDouble(3, session.getAccuracy());
            ps.setInt(4, session.getErrors());
            ps.setInt(5, session.getTotalChars());
            ps.setInt(6, session.getCorrectChars());
            ps.setInt(7, session.getDuration());
            ps.setString(8, session.getMode());
            ps.setString(9, session.getErrorMap());
            return ps.executeUpdate() > 0;
        } catch (SQLException e) {
            e.printStackTrace();
        } finally {
            DBConnection.closeConnection(conn);
        }
        return false;
    }

    /**
     * Get recent sessions for a user (newest first).
     */
    public List<TypingSession> getSessionsByUser(int userId, int limit) {
        String sql = "SELECT * FROM typing_sessions WHERE user_id = ? ORDER BY created_at DESC LIMIT ?";
        List<TypingSession> sessions = new ArrayList<>();
        Connection conn = null;
        try {
            conn = DBConnection.getConnection();
            PreparedStatement ps = conn.prepareStatement(sql);
            ps.setInt(1, userId);
            ps.setInt(2, limit);
            ResultSet rs = ps.executeQuery();

            while (rs.next()) {
                sessions.add(mapSession(rs));
            }
        } catch (SQLException e) {
            e.printStackTrace();
        } finally {
            DBConnection.closeConnection(conn);
        }
        return sessions;
    }

    /**
     * Get weekly aggregated data for charts (last 7 days).
     */
    public List<TypingSession> getWeeklyData(int userId) {
        String sql = "SELECT DATE(created_at) as session_date, " +
                     "ROUND(AVG(wpm)) as wpm, ROUND(AVG(accuracy), 1) as accuracy, COUNT(*) as total_chars " +
                     "FROM typing_sessions WHERE user_id = ? AND created_at >= DATE_SUB(CURDATE(), INTERVAL 7 DAY) " +
                     "GROUP BY DATE(created_at) ORDER BY session_date ASC";
        List<TypingSession> data = new ArrayList<>();
        Connection conn = null;
        try {
            conn = DBConnection.getConnection();
            PreparedStatement ps = conn.prepareStatement(sql);
            ps.setInt(1, userId);
            ResultSet rs = ps.executeQuery();

            while (rs.next()) {
                TypingSession s = new TypingSession();
                s.setWpm(rs.getInt("wpm"));
                s.setAccuracy(rs.getDouble("accuracy"));
                s.setTotalChars(rs.getInt("total_chars")); // reusing as test count
                s.setCreatedAt(Timestamp.valueOf(rs.getDate("session_date").toLocalDate().atStartOfDay()));
                data.add(s);
            }
        } catch (SQLException e) {
            e.printStackTrace();
        } finally {
            DBConnection.closeConnection(conn);
        }
        return data;
    }

    /**
     * Map a ResultSet row to a TypingSession object.
     */
    private TypingSession mapSession(ResultSet rs) throws SQLException {
        TypingSession s = new TypingSession();
        s.setSessionId(rs.getInt("session_id"));
        s.setUserId(rs.getInt("user_id"));
        s.setWpm(rs.getInt("wpm"));
        s.setAccuracy(rs.getDouble("accuracy"));
        s.setErrors(rs.getInt("errors"));
        s.setTotalChars(rs.getInt("total_chars"));
        s.setCorrectChars(rs.getInt("correct_chars"));
        s.setDuration(rs.getInt("duration"));
        s.setMode(rs.getString("mode"));
        s.setErrorMap(rs.getString("error_map"));
        s.setCreatedAt(rs.getTimestamp("created_at"));
        return s;
    }
}
