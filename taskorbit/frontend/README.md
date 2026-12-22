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
3. Open Query Tool and run:

```sql
CREATE TABLE public.users (
    username VARCHAR(100) PRIMARY KEY,
    password_hash TEXT NOT NULL
);
```

For testing, create a demo account:

```sql
INSERT INTO public.users (username, password_hash)
VALUES ('demo', 'demo1234');
```

Make sure your PostgreSQL credentials are correctly configured in:

`backend/src/main/resources/application.properties`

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

## 5. Login

The login page uses the backend API:

```text
POST /api/auth/login
```

The backend must be running to sign in.

## 6. Features

- Dashboard
- Trackers
- Iterations & Backlog
- Kanban Board
- Ticket Details
- Create and Edit Tickets
- Sprint Folder Management

## Note

- Login authentication is handled by the Spring Boot backend.
- Dashboard and ticket data currently use mock data.
- Changes remain in React state during the current browser session.
- Employee management is outside the current frontend scope.

---

**TaskOrbit – Project Management Made Simple.**