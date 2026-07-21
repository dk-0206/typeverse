# TypeVerse — Modern Typing Practice & Analytics Platform

A high-performance Java Web Application designed for typing speed development, exam-level accuracy assessment, and interactive analytics.

---

## 🚀 Live Demo

https://typeversedemo.vercel.app

The live demo runs entirely in Guest Mode using browser localStorage.

The complete Java Servlet + MySQL backend implementation is available in this repository.

---

## Table of Contents

- [Project Overview](#project-overview)
- [Live Demo](#live-demo)
- [Why TypeVerse?](#why-typeverse)
- [Key Features](#key-features)
- [Tech Stack](#tech-stack)
- [Architecture Overview](#architecture-overview)
- [Project Structure](#project-structure)
- [Screenshots](#screenshots)
- [Installation](#installation)
  - [Prerequisites](#prerequisites)
  - [Database Setup](#database-setup)
  - [Running on Apache Tomcat](#running-on-apache-tomcat)
  - [Configuration](#configuration)
- [Project Modules](#project-modules)
- [Database Schema](#database-schema)
- [API / Servlet Overview](#api--servlet-overview)
- [Guest Mode](#guest-mode)
- [Authentication](#authentication)
- [Analytics & Heatmaps](#analytics--heatmaps)
- [Achievements & Badges](#achievements--badges)
- [Leaderboards](#leaderboards)
- [Typing Test Modes](#typing-test-modes)
- [Future Improvements](#future-improvements)
- [Known Limitations](#known-limitations)
- [Contributing](#contributing)
- [License](#license)
- [Author](#author)
- [Acknowledgements](#acknowledgements)

---

## Project Overview

TypeVerse is an open-source typing platform crafted for both casual typists and candidates preparing for competitive examinations (such as SSC CGL/CHSL, RRB NTPC, and Banking exams). Built with a Java Servlet & JDBC backend and a lightweight Vanilla JavaScript single-page application (SPA) frontend, TypeVerse provides low-latency typing evaluation, detailed error analytics, real-time heatmaps, and streak-based gamification.

The system features dual persistence capabilities: it operates seamlessly as an offline-first client application using HTML5 Web Storage, or as an authenticated cloud application connected to a relational MySQL database.

---

## Why TypeVerse?

Most web-based typing applications focus solely on superficial speed metrics (Gross WPM) without giving actionable diagnostic feedback on specific keyboard mechanical weaknesses. Typists often plateau because standard tools do not identify which exact character transitions or key combinations cause hesitation and accuracy drops.

TypeVerse bridges this gap by combining real-time typing evaluation with character-level error matrix tracking. Every keystroke error is analyzed to generate an interactive QWERTY heatmap, pinpointing problem keys so users can practice intentionally rather than blindly repeating passages.

Furthermore, TypeVerse offers structured, exam-oriented evaluation options alongside an offline-first Guest Mode. Whether running disconnected locally or synced with a MySQL backend server, user progress, achievements, and statistics remain fully functional and persistent.

---

## Key Features

- **Real-Time Typing Engine**: Calculates Net WPM, Gross WPM, Accuracy percentage, and character-level error metrics instantaneously.
- **Exam & Practice Simulation**: Supports multiple typing modes including timed practice, customizable tests, and exam-oriented practice.
- **Virtual Keyboard Heatmap**: Visually highlights problem keys based on historical error frequencies across sessions.
- **Gamification & Achievements**: Dynamic streak counter, level progress, and automated unlocking of 14+ distinct achievements/badges.
- **Interactive Analytics**: Historical speed and accuracy charts powered by Chart.js.
- **Flexible Test Customization**: Customizable duration (15s to 300s), text categories (Words, Sentences, Code, Punctuation, Numbers), and Backspace rules.
- **Seamless Guest Fallback**: Full client-side functionality enabled via `localStorage` when running without a database connection.
- **Responsive Dark/Light UI**: Built with custom CSS design tokens, smooth micro-interactions, and accessible typography.

---

## Tech Stack

### Backend
- **Language**: Java (JDK 8 / JDK 17)
- **Web Specification**: Java Servlets (Java EE 8 / Jakarta EE - Servlet API 4.0)
- **Database Connectivity**: JDBC (Java Database Connectivity)
- **Database Driver**: MySQL Connector/J `8.0.33`
- **Application Server**: Apache Tomcat 9.0+

### Frontend
- **Core**: HTML5, Vanilla JavaScript (ES6 Module/IIFE Pattern)
- **Styling**: Vanilla CSS3 (Custom Design Tokens, Flexbox, CSS Grid)
- **Visualization**: Chart.js 4.4.0

### Database
- **DBMS**: MySQL 5.7+ / 8.0+

---

## Architecture Overview

TypeVerse implements a classic Model-View-Controller (MVC) and Data Access Object (DAO) architecture.

```text
+-----------------------------------------------------------------------+
|                            Client (Browser)                           |
|  Single-Page Application (index.html, app.js, typingEngine.js, etc.)  |
+------------------------------------+----------------------------------+
                                     |
                                 HTTP / JSON
                                     |
+------------------------------------v----------------------------------+
|                        Servlet Controller Layer                       |
|   (AuthServlet, SessionServlet, StatsServlet, LeaderboardServlet...)  |
+------------------------------------+----------------------------------+
                                     |
                                   Java
                                     |
+------------------------------------v----------------------------------+
|                        Data Access Object (DAO)                        |
|     (UserDAO, SessionDAO, StatsDAO, BadgeDAO, LeaderboardDAO...)       |
+------------------------------------+----------------------------------+
                                     |
                                   JDBC
                                     |
+------------------------------------v----------------------------------+
|                            Database Layer                             |
|                        MySQL (typeverse_db)                           |
+-----------------------------------------------------------------------+
```

---

## Project Structure

```text
TypeVerse/
├── screenshots/                   # Application preview screenshots
├── sql/                           # Database DDL schemas
├── src/
│   └── main/
│       ├── java/com/typeverse/
│       │   ├── dao/               # Data Access Objects (JDBC Operations)
│       │   ├── model/             # POJO Data Transfer Objects
│       │   ├── servlet/           # HTTP Servlet Controllers
│       │   └── util/              # Database connection factory & CORS filters
│       └── webapp/                # Web application root (HTML, CSS, JS, WEB-INF)
└── README.md
```

---

## Screenshots

| Homepage & Typing Interface | Typing Results Summary |
| :---: | :---: |
| ![Homepage](screenshots/Homepage.jpeg) | ![Typing Score](screenshots/TypingScore_page.jpeg) |

| Analytics Dashboard & Keyboard Heatmap | User Profile & Badges |
| :---: | :---: |
| ![Analytics Dashboard](screenshots/dashboard_page.jpeg) | ![User Profile](screenshots/profile_page.jpeg) |

| User Login | Account Sign Up |
| :---: | :---: |
| ![Login Page](screenshots/login_page.jpeg) | ![Sign Up Page](screenshots/SignUp_page.jpeg) |

| Database Schema & Verification (MySQL) |
| :---: |
| ![SQL Users Table](screenshots/SQL_users_table.png) |

---

## Installation

### Prerequisites

Ensure the following components are installed on your environment:
- **Java Development Kit (JDK)**: Version 8 or 17
- **Database Engine**: MySQL Server 5.7 or 8.0+
- **Web Server**: Apache Tomcat 9.0+

### Database Setup

1. Log into your MySQL database server:
   ```bash
   mysql -u root -p
   ```
2. Execute the schema initialization script:
   ```sql
   SOURCE /path/to/TypeVerse/sql/schema.sql;
   ```
   This creates the database `typeverse_db`, along with all necessary tables and indexes.

### Running on Apache Tomcat

1. Copy or deploy the application folder into Apache Tomcat's `webapps/` directory:
   ```bash
   cp -r TypeVerse /path/to/apache-tomcat/webapps/TypeVerse
   ```
2. Start Apache Tomcat:
   - **Linux/macOS**: `./bin/startup.sh`
   - **Windows**: `.\bin\startup.bat`
3. Access the web application in your browser:
   `http://localhost:8080/TypeVerse/`

### Configuration

Database connection settings are configured inside `src/main/java/com/typeverse/util/DBConnection.java`:

```java
private static final String DB_URL = "jdbc:mysql://localhost:3306/typeverse_db?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC";
private static final String DB_USER = "<your_mysql_username>";
private static final String DB_PASSWORD = "<your_mysql_password>";
```

Update `DB_USER` and `DB_PASSWORD` to match your local MySQL credentials before compiling.

---

## Project Modules

| Module Path | Primary Responsibility |
| :--- | :--- |
| `com.typeverse.model` | POJO representations of entities (`User`, `TypingSession`, `UserStats`, `Badge`, `LeaderboardEntry`). |
| `com.typeverse.dao` | Encapsulates all SQL statement execution and database querying via JDBC. |
| `com.typeverse.servlet` | HTTP request controllers mapping client actions to database/business responses. |
| `com.typeverse.util` | Connection factory (`DBConnection`) and CORS/Content-Type filter (`CorsFilter`). |
| `webapp/js/` | Modular client application (`typingEngine`, `tracker`, `insights`, `api`, `app`). |

---

## Database Schema

```text
                   +------------------+
                   |      users       |
                   +------------------+
                   | user_id (PK)     |
                   | username         |
                   | password_hash    |
                   | created_at       |
                   +--------+---------+
                            | 1:1 / 1:N
   +------------------------+-----------------------+-----------------------+
   |                        |                       |                       |
   v                        v                       v                       v
+--+---------------+ +------+--------------+ +------+--------------+ +------+--------------+
| user_settings    | | typing_sessions     | | user_stats         | | streaks              |
+------------------+ +---------------------+ +--------------------+ +----------------------+
| setting_id (PK)  | | session_id (PK)     | | stat_id (PK)       | | streak_id (PK)       |
| user_id (FK)     | | user_id (FK)        | | user_id (FK)       | | user_id (FK)        |
| theme            | | wpm                 | | total_tests        | | streak_count        |
| sound_enabled    | | accuracy            | | total_time         | | last_date            |
| difficulty       | | errors              | | total_chars        | +----------------------+
+------------------+ | total_chars         | | best_wpm           |
                     | correct_chars       | | best_accuracy      |
                     | duration            | +--------------------+
                     | mode                |
                     | error_map           |
                     | created_at          |
                     +---------------------+
```

---

## API / Servlet Overview

| Method | Endpoint | Query / Body Parameters | Functionality |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth?action=login` | `username`, `password` | Authenticates user credentials and starts an `HttpSession`. |
| `POST` | `/api/auth?action=register` | `username`, `password` | Registers a new account and initializes default stats. |
| `POST` | `/api/auth?action=logout` | None | Terminates current `HttpSession`. |
| `GET` | `/api/auth?action=me` | None | Returns metadata for current logged-in user. |
| `GET` | `/api/sessions` | `limit` | Retrieves historical session records for authenticated user. |
| `POST` | `/api/sessions` | Session JSON properties | Persists a completed typing test session. |
| `GET` | `/api/stats` | `weekly=1` (optional) | Fetches total user statistics or 7-day performance breakdown. |
| `GET` | `/api/leaderboard` | None | Retrieves top 50 global typing records ordered by WPM. |
| `GET` | `/api/badges` | None | Returns list of badges earned by authenticated user. |
| `GET` | `/api/streak` | None | Returns current active streak count and last active date. |

---

## Guest Mode

TypeVerse provides full feature access for unauthenticated users. When no active session exists or when the server backend is unreachable, the client API layer (`js/api.js`) automatically shifts to an **offline-first local fallback mode**. Test results, statistics, streak counters, and earned badges are stored locally in the browser's `localStorage` namespace (`typeverse_*`).

---

## Authentication

User registration and login are handled by `AuthServlet`.
- **Password Hashing**: Direct SHA-256 hex encoding via Java `MessageDigest`.
- **Session Timeout**: Inactive user HTTP sessions automatically expire after 30 minutes (configured via `web.xml`).

---

## Analytics & Heatmaps

TypeVerse tracks character key error rates during every session. Mistaken character key presses are compiled into an `errorMap` JSON payload.
- **Key Heatmap**: Renders an interactive QWERTY layout in the dashboard where keys are color-coded based on mistake counts.
- **Progress Tracking**: Historical WPM and accuracy metrics are rendered into line graphs using `Chart.js`.

---

## Achievements & Badges

The system automatically grants achievements based on specific milestones:

- **Speed Milestones**: Getting Fast (30 WPM), Speed Racer (50 WPM), Speed Demon (80 WPM), Lightning (100 WPM).
- **Accuracy Milestones**: Sharp Shooter (95%), Perfectionist (99%), Flawless (100%).
- **Volume Milestones**: First Steps (1 Test), Dedicated (10 Tests), Committed (50 Tests), Centurion (100 Tests).
- **Streak Milestones**: On a Roll (3 Days), Week Warrior (7 Days), Monthly Master (30 Days).

---

## Leaderboards

The global leaderboard lists top scores calculated from completed typing sessions. Ranking is prioritized by Words Per Minute (WPM) followed by Accuracy percentage.

---

## Typing Test Modes

1. **Timed Practice**: 15s, 30s, 60s, 120s, 300s, or Custom Duration.
2. **Category Selection**: Words, Sentences, Code Snippets, Numbers, Punctuation.
3. **Structured Timed Practice**: Exam-oriented passage evaluation mode.
4. **Blind Mode**: Hides current WPM and accuracy counters during typing.
5. **Sudden Death Mode**: Ends the test immediately upon making a single character mistake.

---

## Future Improvements

- Replace SHA-256 password hashing with BCrypt or Argon2 using per-user salts.
- Migration to standard Maven (`pom.xml`) or Gradle build configurations.
- Dynamic web socket support for real-time multiplayer typing races.
- Expanded text bank entries for diverse technical and exam domains.

---

## Known Limitations

- Database connection parameters are currently set in source code (`DBConnection.java`).
- Web server deployment requires manual compilation or pre-compiled `.class` placement in `WEB-INF/classes/`.

---

## Contributing

Contributions are welcome! Please follow these steps:
1. Fork the repository.
2. Create a feature branch (`git checkout -b feature/NewFeature`).
3. Commit your changes (`git commit -m 'Add NewFeature'`).
4. Push to the branch (`git push origin feature/NewFeature`).
5. Open a Pull Request.

---

## License

Distributed under the MIT License. See `LICENSE` for details.

---

## Author

**Deepanshu Kumar**  
GitHub: [https://github.com/dk-0206](https://github.com/dk-0206)

---

## Acknowledgements

- Google Fonts (Inter & JetBrains Mono)
- Chart.js Library
- Open-source typing community
