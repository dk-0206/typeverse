package com.typeverse.dao;

import com.typeverse.util.DBConnection;

import java.sql.*;
import java.time.LocalDate;

/**
 * StreakDAO — Data Access Object for daily practice streaks.
 */
public class StreakDAO {

    /**
     * Get the current streak for a user.
     * Returns an array: [streakCount, lastDateString]
     */
    public int[] getStreak(int userId) {
        String sql = "SELECT streak_count, last_date FROM streaks WHERE user_id = ?";
        Connection conn = null;
        try {
            conn = DBConnection.getConnection();
            PreparedStatement ps = conn.prepareStatement(sql);
            ps.setInt(1, userId);
            ResultSet rs = ps.executeQuery();

            if (rs.next()) {
                int count = rs.getInt("streak_count");
                return new int[]{count};
            }
        } catch (SQLException e) {
            e.printStackTrace();
        } finally {
            DBConnection.closeConnection(conn);
        }
        return new int[]{0};
    }

    /**
     * Get streak count for a user.
     */
    public int getStreakCount(int userId) {
        String sql = "SELECT streak_count, last_date FROM streaks WHERE user_id = ?";
        Connection conn = null;
        try {
            conn = DBConnection.getConnection();
            PreparedStatement ps = conn.prepareStatement(sql);
            ps.setInt(1, userId);
            ResultSet rs = ps.executeQuery();

            if (rs.next()) {
                return rs.getInt("streak_count");
            }
        } catch (SQLException e) {
            e.printStackTrace();
        } finally {
            DBConnection.closeConnection(conn);
        }
        return 0;
    }

    /**
     * Get the last practice date.
     */
    public String getLastDate(int userId) {
        String sql = "SELECT last_date FROM streaks WHERE user_id = ?";
        Connection conn = null;
        try {
            conn = DBConnection.getConnection();
            PreparedStatement ps = conn.prepareStatement(sql);
            ps.setInt(1, userId);
            ResultSet rs = ps.executeQuery();

            if (rs.next()) {
                Date d = rs.getDate("last_date");
                return d != null ? d.toString() : "";
            }
        } catch (SQLException e) {
            e.printStackTrace();
        } finally {
            DBConnection.closeConnection(conn);
        }
        return "";
    }

    /**
     * Update the streak after a new session.
     * Increments if last date was yesterday, resets to 1 otherwise.
     */
    public int updateStreak(int userId) {
        String today = LocalDate.now().toString();
        String yesterday = LocalDate.now().minusDays(1).toString();

        Connection conn = null;
        try {
            conn = DBConnection.getConnection();

            // Get current streak data
            PreparedStatement getPs = conn.prepareStatement(
                "SELECT streak_count, last_date FROM streaks WHERE user_id = ?");
            getPs.setInt(1, userId);
            ResultSet rs = getPs.executeQuery();

            int currentCount = 0;
            String lastDate = "";

            if (rs.next()) {
                currentCount = rs.getInt("streak_count");
                Date d = rs.getDate("last_date");
                lastDate = d != null ? d.toString() : "";
            }

            // Already counted today
            if (today.equals(lastDate)) {
                return currentCount;
            }

            int newCount;
            if (yesterday.equals(lastDate)) {
                newCount = currentCount + 1;
            } else {
                newCount = 1;
            }

            PreparedStatement updatePs = conn.prepareStatement(
                "UPDATE streaks SET streak_count = ?, last_date = ? WHERE user_id = ?");
            updatePs.setInt(1, newCount);
            updatePs.setDate(2, Date.valueOf(today));
            updatePs.setInt(3, userId);
            updatePs.executeUpdate();

            return newCount;
        } catch (SQLException e) {
            e.printStackTrace();
        } finally {
            DBConnection.closeConnection(conn);
        }
        return 0;
    }
}
