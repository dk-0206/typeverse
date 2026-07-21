package com.typeverse.model;

import java.sql.Timestamp;

/**
 * LeaderboardEntry — POJO representing a leaderboard record.
 */
public class LeaderboardEntry {
    private int entryId;
    private int userId;
    private String username;
    private int wpm;
    private double accuracy;
    private String mode;
    private Timestamp createdAt;

    public LeaderboardEntry() {}

    // Getters and Setters
    public int getEntryId() { return entryId; }
    public void setEntryId(int entryId) { this.entryId = entryId; }

    public int getUserId() { return userId; }
    public void setUserId(int userId) { this.userId = userId; }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public int getWpm() { return wpm; }
    public void setWpm(int wpm) { this.wpm = wpm; }

    public double getAccuracy() { return accuracy; }
    public void setAccuracy(double accuracy) { this.accuracy = accuracy; }

    public String getMode() { return mode; }
    public void setMode(String mode) { this.mode = mode; }

    public Timestamp getCreatedAt() { return createdAt; }
    public void setCreatedAt(Timestamp createdAt) { this.createdAt = createdAt; }
}
