-- ============================================
-- TypeVerse — MySQL Database Schema
-- Compatible with MySQL 5.7+ / MySQL Workbench
-- ============================================

-- Create the database
CREATE DATABASE IF NOT EXISTS typeverse_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE typeverse_db;

-- ============================================
-- 1. Users Table
-- ============================================
CREATE TABLE IF NOT EXISTS users (
    user_id       INT AUTO_INCREMENT PRIMARY KEY,
    username      VARCHAR(50)  NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at    TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ============================================
-- 2. User Settings Table
-- ============================================
CREATE TABLE IF NOT EXISTS user_settings (
    setting_id    INT AUTO_INCREMENT PRIMARY KEY,
    user_id       INT NOT NULL UNIQUE,
    theme         VARCHAR(10)  DEFAULT 'dark',
    sound_enabled TINYINT(1)   DEFAULT 0,
    difficulty    VARCHAR(10)  DEFAULT 'medium',
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ============================================
-- 3. Typing Sessions Table
-- ============================================
CREATE TABLE IF NOT EXISTS typing_sessions (
    session_id    INT AUTO_INCREMENT PRIMARY KEY,
    user_id       INT NOT NULL,
    wpm           INT NOT NULL DEFAULT 0,
    accuracy      DECIMAL(5,1) NOT NULL DEFAULT 0.0,
    errors        INT NOT NULL DEFAULT 0,
    total_chars   INT NOT NULL DEFAULT 0,
    correct_chars INT NOT NULL DEFAULT 0,
    duration      INT NOT NULL DEFAULT 0,
    mode          VARCHAR(20) NOT NULL DEFAULT 'practice',
    error_map     TEXT,
    created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE INDEX idx_sessions_user ON typing_sessions(user_id);
CREATE INDEX idx_sessions_date ON typing_sessions(created_at);

-- ============================================
-- 4. User Stats Table (Aggregate)
-- ============================================
CREATE TABLE IF NOT EXISTS user_stats (
    stat_id        INT AUTO_INCREMENT PRIMARY KEY,
    user_id        INT NOT NULL UNIQUE,
    total_tests    INT NOT NULL DEFAULT 0,
    total_time     INT NOT NULL DEFAULT 0,
    total_chars    INT NOT NULL DEFAULT 0,
    best_wpm       INT NOT NULL DEFAULT 0,
    best_accuracy  DECIMAL(5,1) NOT NULL DEFAULT 0.0,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ============================================
-- 5. Streaks Table
-- ============================================
CREATE TABLE IF NOT EXISTS streaks (
    streak_id     INT AUTO_INCREMENT PRIMARY KEY,
    user_id       INT NOT NULL UNIQUE,
    streak_count  INT NOT NULL DEFAULT 0,
    last_date     DATE DEFAULT NULL,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ============================================
-- 6. Badges Table
-- ============================================
CREATE TABLE IF NOT EXISTS badges (
    badge_id      INT AUTO_INCREMENT PRIMARY KEY,
    user_id       INT NOT NULL,
    badge_code    VARCHAR(30) NOT NULL,
    badge_name    VARCHAR(50) NOT NULL,
    badge_icon    VARCHAR(10) NOT NULL,
    badge_desc    VARCHAR(100) NOT NULL,
    earned_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_badge (user_id, badge_code)
) ENGINE=InnoDB;

-- ============================================
-- 7. Leaderboard Table
-- ============================================
CREATE TABLE IF NOT EXISTS leaderboard (
    entry_id      INT AUTO_INCREMENT PRIMARY KEY,
    user_id       INT NOT NULL,
    username      VARCHAR(50) NOT NULL,
    wpm           INT NOT NULL DEFAULT 0,
    accuracy      DECIMAL(5,1) NOT NULL DEFAULT 0.0,
    mode          VARCHAR(20) NOT NULL DEFAULT 'practice',
    created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE INDEX idx_leaderboard_wpm ON leaderboard(wpm DESC);

-- ============================================
-- 8. Daily Challenges Table
-- ============================================
CREATE TABLE IF NOT EXISTS daily_challenges (
    challenge_id  INT AUTO_INCREMENT PRIMARY KEY,
    user_id       INT NOT NULL,
    challenge_date DATE NOT NULL,
    wpm           INT NOT NULL DEFAULT 0,
    accuracy      DECIMAL(5,1) NOT NULL DEFAULT 0.0,
    completed_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_challenge (user_id, challenge_date)
) ENGINE=InnoDB;

-- ============================================
-- Insert a default guest user for testing
-- ============================================
INSERT INTO users (username, password_hash) 
VALUES ('guest', 'no_login_required')
ON DUPLICATE KEY UPDATE username = username;
