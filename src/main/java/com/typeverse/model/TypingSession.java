package com.typeverse.model;

import java.sql.Timestamp;

/**
 * TypingSession — POJO representing a single typing test result.
 */
public class TypingSession {
    private int sessionId;
    private int userId;
    private int wpm;
    private double accuracy;
    private int errors;
    private int totalChars;
    private int correctChars;
    private int duration;
    private String mode;
    private String errorMap; // JSON string of error map
    private Timestamp createdAt;

    public TypingSession() {}

    // Getters and Setters
    public int getSessionId() { return sessionId; }
    public void setSessionId(int sessionId) { this.sessionId = sessionId; }

    public int getUserId() { return userId; }
    public void setUserId(int userId) { this.userId = userId; }

    public int getWpm() { return wpm; }
    public void setWpm(int wpm) { this.wpm = wpm; }

    public double getAccuracy() { return accuracy; }
    public void setAccuracy(double accuracy) { this.accuracy = accuracy; }

    public int getErrors() { return errors; }
    public void setErrors(int errors) { this.errors = errors; }

    public int getTotalChars() { return totalChars; }
    public void setTotalChars(int totalChars) { this.totalChars = totalChars; }

    public int getCorrectChars() { return correctChars; }
    public void setCorrectChars(int correctChars) { this.correctChars = correctChars; }

    public int getDuration() { return duration; }
    public void setDuration(int duration) { this.duration = duration; }

    public String getMode() { return mode; }
    public void setMode(String mode) { this.mode = mode; }

    public String getErrorMap() { return errorMap; }
    public void setErrorMap(String errorMap) { this.errorMap = errorMap; }

    public Timestamp getCreatedAt() { return createdAt; }
    public void setCreatedAt(Timestamp createdAt) { this.createdAt = createdAt; }
}
