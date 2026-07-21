package com.typeverse.dao;

import com.typeverse.model.User;
import com.typeverse.util.DBConnection;

import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.sql.*;

/**
 * UserDAO — Data Access Object for user accounts.
 * Handles registration, login validation, and user lookup.
 */
public class UserDAO {

    /**
     * Hash a password using SHA-256.
     */
    public static String hashPassword(String password) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            byte[] hash = md.digest(password.getBytes());
            StringBuilder sb = new StringBuilder();
            for (byte b : hash) {
                sb.append(String.format("%02x", b));
            }
            return sb.toString();
        } catch (NoSuchAlgorithmException e) {
            throw new RuntimeException("SHA-256 not available", e);
        }
    }

    /**
     * Register a new user. Returns the created User or null if username exists.
     */
    public User register(String username, String password) {
        String sql = "INSERT INTO users (username, password_hash) VALUES (?, ?)";
        Connection conn = null;
        try {
            conn = DBConnection.getConnection();
            PreparedStatement ps = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS);
            ps.setString(1, username);
            ps.setString(2, hashPassword(password));
            ps.executeUpdate();

            ResultSet rs = ps.getGeneratedKeys();
            if (rs.next()) {
                User user = new User();
                user.setUserId(rs.getInt(1));
                user.setUsername(username);

                // Initialize related records
                initUserRecords(conn, user.getUserId());

                return user;
            }
        } catch (SQLException e) {
            // Duplicate username will throw SQL exception
            e.printStackTrace();
        } finally {
            DBConnection.closeConnection(conn);
        }
        return null;
    }

    /**
     * Initialize default records for a new user (stats, streak, settings).
     */
    private void initUserRecords(Connection conn, int userId) throws SQLException {
        // Create default stats
        PreparedStatement ps1 = conn.prepareStatement(
            "INSERT INTO user_stats (user_id) VALUES (?)");
        ps1.setInt(1, userId);
        ps1.executeUpdate();
        ps1.close();

        // Create default streak
        PreparedStatement ps2 = conn.prepareStatement(
            "INSERT INTO streaks (user_id) VALUES (?)");
        ps2.setInt(1, userId);
        ps2.executeUpdate();
        ps2.close();

        // Create default settings
        PreparedStatement ps3 = conn.prepareStatement(
            "INSERT INTO user_settings (user_id) VALUES (?)");
        ps3.setInt(1, userId);
        ps3.executeUpdate();
        ps3.close();
    }

    /**
     * Validate login credentials. Returns User if valid, null otherwise.
     */
    public User validateLogin(String username, String password) {
        String sql = "SELECT user_id, username, created_at FROM users WHERE username = ? AND password_hash = ?";
        Connection conn = null;
        try {
            conn = DBConnection.getConnection();
            PreparedStatement ps = conn.prepareStatement(sql);
            ps.setString(1, username);
            ps.setString(2, hashPassword(password));
            ResultSet rs = ps.executeQuery();

            if (rs.next()) {
                User user = new User();
                user.setUserId(rs.getInt("user_id"));
                user.setUsername(rs.getString("username"));
                user.setCreatedAt(rs.getTimestamp("created_at"));
                return user;
            }
        } catch (SQLException e) {
            e.printStackTrace();
        } finally {
            DBConnection.closeConnection(conn);
        }
        return null;
    }

    /**
     * Find a user by ID.
     */
    public User findById(int userId) {
        String sql = "SELECT user_id, username, created_at FROM users WHERE user_id = ?";
        Connection conn = null;
        try {
            conn = DBConnection.getConnection();
            PreparedStatement ps = conn.prepareStatement(sql);
            ps.setInt(1, userId);
            ResultSet rs = ps.executeQuery();

            if (rs.next()) {
                User user = new User();
                user.setUserId(rs.getInt("user_id"));
                user.setUsername(rs.getString("username"));
                user.setCreatedAt(rs.getTimestamp("created_at"));
                return user;
            }
        } catch (SQLException e) {
            e.printStackTrace();
        } finally {
            DBConnection.closeConnection(conn);
        }
        return null;
    }

    /**
     * Check if a username already exists.
     */
    public boolean usernameExists(String username) {
        String sql = "SELECT 1 FROM users WHERE username = ?";
        Connection conn = null;
        try {
            conn = DBConnection.getConnection();
            PreparedStatement ps = conn.prepareStatement(sql);
            ps.setString(1, username);
            ResultSet rs = ps.executeQuery();
            return rs.next();
        } catch (SQLException e) {
            e.printStackTrace();
        } finally {
            DBConnection.closeConnection(conn);
        }
        return false;
    }
}
