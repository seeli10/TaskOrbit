# TaskOrbit – Frontend & Backend

TaskOrbit is a project management application built using **React, Vite, and Spring Boot**.

## Requirements

- Node.js and npm
- Java 17 or later
- Maven
- PostgreSQL

## 1. Database Setup

1. Open pgAdmin.
2. Create a database named `taskorbit_database`.
3. The backend initializes the required tables from `backend/src/main/resources/schema.sql`.
   Do not insert plaintext passwords directly.

Database credentials are supplied through environment variables:

```text
DB_URL
DB_USERNAME
DB_PASSWORD
```

The backend automatically imports `backend/.env` through
`spring.config.import=optional:file:.env[.properties]`. You can also set the
variables in PowerShell before starting the backend:

```powershell
$env:DB_URL = "jdbc:postgresql://localhost:5432/taskorbit_database"
$env:DB_USERNAME = "your_database_username"
$env:DB_PASSWORD = "your_database_password"
```

## 2. Run the Backend

Open a terminal:

```powershell
cd backend
mvn spring-boot:run
```

Backend URL: `http://localhost:8080`

## 3. Run the Frontend

Open another terminal:

```powershell
cd frontend
npm install
npm run dev
```

Frontend URL: `http://localhost:5173`

## 4. Environment Configuration

Copy `.env.example` to `.env` inside the frontend folder.

Set the backend URL:

```env
VITE_API_BASE_URL=http://localhost:8080
```

## 5. Login and sessions

The login page uses the backend API:

```text
POST /api/auth/login
```

The backend must be running to sign in. Authentication uses server-managed
HTTP sessions with HttpOnly cookies. The frontend restores authentication
from `/api/users/me` after a browser refresh and calls `/api/auth/logout` to
invalidate the server session.

For local HTTP development:

```powershell
$env:SESSION_COOKIE_SECURE = "false"
$env:SESSION_COOKIE_SAME_SITE = "Lax"
$env:SESSION_TIMEOUT_SECONDS = "1800"
$env:CORS_ALLOWED_ORIGINS = "http://localhost:5173,http://127.0.0.1:5173"
```

Production HTTPS deployments must set `SESSION_COOKIE_SECURE=true`.

## 6. Features

- Dashboard
- Trackers
- Iterations & Backlog
- Horizontal Kanban Board with database-persisted statuses (up to 10)
- Ticket Details
- Create and Edit Tickets
- Sprint Folder Management
- Employee and Admin role selector
- Admin Dashboard and role-gated Employee Directory
- Department grouping, search/filter controls, add/edit/delete
- Database-persisted employee authority controls

Run the frontend checks with:

```powershell
npm test
npm run build
```

Run browser authentication tests with a dedicated test database:

```powershell
cd frontend
$env:DB_PASSWORD = "your_test_database_password"
npm run test:e2e
```

## Note

- Login authentication is handled by the Spring Boot backend.
- Production application flows load tickets, users, iterations, and status
  configuration through backend APIs.
- Password migration is disabled by default. Enable it only after backing up
  the database and using a dedicated database for verification:

```powershell
$env:PASSWORD_MIGRATION_ENABLED = "true"
```

---

**TaskOrbit – Project Management Made Simple.**