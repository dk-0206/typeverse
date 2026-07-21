package com.typeverse.dao;

import com.typeverse.util.DBConnection;

import java.sql.*;

/**
 * ChallengeDAO — Data Access Object for daily challenge records.
 */
public class ChallengeDAO {

    /**
     * Get challenge status for a user on a specific date.
     * Returns a JSON-like result: {"wpm": X, "accuracy": Y} or null if not completed.
     */
    public String getChallengeStatus(int userId, String date) {
        String sql = "SELECT wpm, accuracy FROM daily_challenges WHERE user_id = ? AND challenge_date = ?";
        Connection conn = null;
        try {
            conn = DBConnection.getConnection();
            PreparedStatement ps = conn.prepareStatement(sql);
            ps.setInt(1, userId);
            ps.setDate(2, Date.valueOf(date));
            ResultSet rs = ps.executeQuery();

            if (rs.next()) {
                int wpm = rs.getInt("wpm");
                double accuracy = rs.getDouble("accuracy");
                return "{\"wpm\":" + wpm + ",\"accuracy\":" + accuracy + "}";
            }
        } catch (SQLException e) {
            e.printStackTrace();
        } finally {
            DBConnection.closeConnection(conn);
        }
        return null;
    }

    /**
     * Complete a daily challenge.
     */
    public boolean completeChallenge(int userId, String date, int wpm, double accuracy) {
        String sql = "INSERT INTO daily_challenges (user_id, challenge_date, wpm, accuracy) VALUES (?, ?, ?, ?) " +
                     "ON DUPLICATE KEY UPDATE wpm = GREATEST(wpm, ?), accuracy = GREATEST(accuracy, ?)";
        Connection conn = null;
        try {
            conn = DBConnection.getConnection();
            PreparedStatement ps = conn.prepareStatement(sql);
            ps.setInt(1, userId);
            ps.setDate(2, Date.valueOf(date));
            ps.setInt(3, wpm);
            ps.setDouble(4, accuracy);
            ps.setInt(5, wpm);
            ps.setDouble(6, accuracy);
            return ps.executeUpdate() > 0;
        } catch (SQLException e) {
            e.printStackTrace();
        } finally {
            DBConnection.closeConnection(conn);
        }
        return false;
    }
}
