package com.typeverse.dao;

import com.typeverse.model.Badge;
import com.typeverse.util.DBConnection;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;

/**
 * BadgeDAO — Data Access Object for user badges/achievements.
 */
public class BadgeDAO {

    /**
     * Get all badges earned by a user.
     */
    public List<Badge> getBadges(int userId) {
        String sql = "SELECT * FROM badges WHERE user_id = ? ORDER BY earned_at ASC";
        List<Badge> badges = new ArrayList<>();
        Connection conn = null;
        try {
            conn = DBConnection.getConnection();
            PreparedStatement ps = conn.prepareStatement(sql);
            ps.setInt(1, userId);
            ResultSet rs = ps.executeQuery();

            while (rs.next()) {
                Badge b = new Badge();
                b.setBadgeId(rs.getInt("badge_id"));
                b.setUserId(rs.getInt("user_id"));
                b.setBadgeCode(rs.getString("badge_code"));
                b.setBadgeName(rs.getString("badge_name"));
                b.setBadgeIcon(rs.getString("badge_icon"));
                b.setBadgeDesc(rs.getString("badge_desc"));
                b.setEarnedAt(rs.getTimestamp("earned_at"));
                badges.add(b);
            }
        } catch (SQLException e) {
            e.printStackTrace();
        } finally {
            DBConnection.closeConnection(conn);
        }
        return badges;
    }

    /**
     * Add a badge for a user. Returns true if newly added, false if already exists.
     */
    public boolean addBadge(int userId, String badgeCode, String badgeName, String badgeIcon, String badgeDesc) {
        String sql = "INSERT IGNORE INTO badges (user_id, badge_code, badge_name, badge_icon, badge_desc) VALUES (?, ?, ?, ?, ?)";
        Connection conn = null;
        try {
            conn = DBConnection.getConnection();
            PreparedStatement ps = conn.prepareStatement(sql);
            ps.setInt(1, userId);
            ps.setString(2, badgeCode);
            ps.setString(3, badgeName);
            ps.setString(4, badgeIcon);
            ps.setString(5, badgeDesc);
            return ps.executeUpdate() > 0;
        } catch (SQLException e) {
            e.printStackTrace();
        } finally {
            DBConnection.closeConnection(conn);
        }
        return false;
    }
}
