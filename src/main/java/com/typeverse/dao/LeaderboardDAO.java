package com.typeverse.dao;

import com.typeverse.model.LeaderboardEntry;
import com.typeverse.util.DBConnection;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;

/**
 * LeaderboardDAO — Data Access Object for global leaderboard entries.
 */
public class LeaderboardDAO {

    /**
     * Add a new entry to the leaderboard.
     */
    public boolean addEntry(LeaderboardEntry entry) {
        String sql = "INSERT INTO leaderboard (user_id, username, wpm, accuracy, mode) VALUES (?, ?, ?, ?, ?)";
        Connection conn = null;
        try {
            conn = DBConnection.getConnection();
            PreparedStatement ps = conn.prepareStatement(sql);
            ps.setInt(1, entry.getUserId());
            ps.setString(2, entry.getUsername());
            ps.setInt(3, entry.getWpm());
            ps.setDouble(4, entry.getAccuracy());
            ps.setString(5, entry.getMode());
            return ps.executeUpdate() > 0;
        } catch (SQLException e) {
            e.printStackTrace();
        } finally {
            DBConnection.closeConnection(conn);
        }
        return false;
    }

    /**
     * Get top leaderboard entries ordered by WPM descending.
     */
    public List<LeaderboardEntry> getTopEntries(int limit) {
        String sql = "SELECT * FROM leaderboard ORDER BY wpm DESC LIMIT ?";
        List<LeaderboardEntry> entries = new ArrayList<>();
        Connection conn = null;
        try {
            conn = DBConnection.getConnection();
            PreparedStatement ps = conn.prepareStatement(sql);
            ps.setInt(1, limit);
            ResultSet rs = ps.executeQuery();

            while (rs.next()) {
                LeaderboardEntry e = new LeaderboardEntry();
                e.setEntryId(rs.getInt("entry_id"));
                e.setUserId(rs.getInt("user_id"));
                e.setUsername(rs.getString("username"));
                e.setWpm(rs.getInt("wpm"));
                e.setAccuracy(rs.getDouble("accuracy"));
                e.setMode(rs.getString("mode"));
                e.setCreatedAt(rs.getTimestamp("created_at"));
                entries.add(e);
            }
        } catch (SQLException e) {
            e.printStackTrace();
        } finally {
            DBConnection.closeConnection(conn);
        }
        return entries;
    }
}
