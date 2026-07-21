package com.typeverse.model;

/**
 * UserStats — POJO representing aggregate statistics for a user.
 */
public class UserStats {
    private int statId;
    private int userId;
    private int totalTests;
    private int totalTime;
    private int totalChars;
    private int bestWpm;
    private double bestAccuracy;

    public UserStats() {}

    // Getters and Setters
    public int getStatId() { return statId; }
    public void setStatId(int statId) { this.statId = statId; }

    public int getUserId() { return userId; }
    public void setUserId(int userId) { this.userId = userId; }

    public int getTotalTests() { return totalTests; }
    public void setTotalTests(int totalTests) { this.totalTests = totalTests; }

    public int getTotalTime() { return totalTime; }
    public void setTotalTime(int totalTime) { this.totalTime = totalTime; }

    public int getTotalChars() { return totalChars; }
    public void setTotalChars(int totalChars) { this.totalChars = totalChars; }

    public int getBestWpm() { return bestWpm; }
    public void setBestWpm(int bestWpm) { this.bestWpm = bestWpm; }

    public double getBestAccuracy() { return bestAccuracy; }
    public void setBestAccuracy(double bestAccuracy) { this.bestAccuracy = bestAccuracy; }
}
