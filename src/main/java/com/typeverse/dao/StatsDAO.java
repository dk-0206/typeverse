package com.typeverse.dao;

import com.typeverse.model.UserStats;
import com.typeverse.model.TypingSession;
import com.typeverse.util.DBConnection;

import java.sql.*;

/**
 * StatsDAO — Data Access Object for aggregate user statistics.
 */
public class StatsDAO {

    /**
     * Get aggregate stats for a user.
     */
    public UserStats getStats(int userId) {
        String sql = "SELECT * FROM user_stats WHERE user_id = ?";
        Connection conn = null;
        try {
            conn = DBConnection.getConnection();
            PreparedStatement ps = conn.prepareStatement(sql);
            ps.setInt(1, userId);
            ResultSet rs = ps.executeQuery();

            if (rs.next()) {
                UserStats stats = new UserStats();
                stats.setStatId(rs.getInt("stat_id"));
                stats.setUserId(rs.getInt("user_id"));
                stats.setTotalTests(rs.getInt("total_tests"));
                stats.setTotalTime(rs.getInt("total_time"));
                stats.setTotalChars(rs.getInt("total_chars"));
                stats.setBestWpm(rs.getInt("best_wpm"));
                stats.setBestAccuracy(rs.getDouble("best_accuracy"));
                return stats;
            }
        } catch (SQLException e) {
            e.printStackTrace();
        } finally {
            DBConnection.closeConnection(conn);
        }

        // Return empty stats if not found
        UserStats empty = new UserStats();
        empty.setUserId(userId);
        return empty;
    }

    /**
     * Update aggregate stats after a new session.
     */
    public void updateStats(int userId, TypingSession session) {
        String sql = "UPDATE user_stats SET " +
                     "total_tests = total_tests + 1, " +
                     "total_time = total_time + ?, " +
                     "total_chars = total_chars + ?, " +
                     "best_wpm = GREATEST(best_wpm, ?), " +
                     "best_accuracy = GREATEST(best_accuracy, ?) " +
                     "WHERE user_id = ?";
        Connection conn = null;
        try {
            conn = DBConnection.getConnection();
            PreparedStatement ps = conn.prepareStatement(sql);
            ps.setInt(1, session.getDuration());
            ps.setInt(2, session.getTotalChars());
            ps.setInt(3, session.getWpm());
            ps.setDouble(4, session.getAccuracy());
            ps.setInt(5, userId);
            ps.executeUpdate();
        } catch (SQLException e) {
            e.printStackTrace();
        } finally {
            DBConnection.closeConnection(conn);
        }
    }
}
