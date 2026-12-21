# TaskOrbit Frontend and Backend

This project has a React/Vite frontend and a Spring Boot backend. Run them in
separate terminals.

## Prerequisites

- Node.js and npm
- Java 17 or later
- Maven
- PostgreSQL

## Configure the frontend API URL

The frontend reads `VITE_API_BASE_URL` from an environment file in this
directory. Create `frontend/.env` from the example:

```powershell
cd frontend
Copy-Item .env.example .env
```

The `.env` file should contain:

```env
VITE_API_BASE_URL=http://localhost:8080
```

The example URL assumes the backend is running on the same computer at port
8080. The `.env` file is local and should not be committed. Restart Vite after
changing it.

## Configure PostgreSQL

The backend expects PostgreSQL at `localhost:5432` and a database named
`taskorbit_database`. Create that database if needed. If your local PostgreSQL
username, password, host, or port differ from the backend configuration, update
`backend/src/main/resources/application.properties` locally. Do not commit
database passwords or other secrets.

## Install and run

Run these commands from the repository root (`TaskOrbit`). Keep both processes
running in separate terminals.

**Terminal 1 — backend:**

```powershell
cd backend
mvn spring-boot:run
```

The backend should start at `http://localhost:8080`.

**Terminal 2 — frontend:**

```powershell
cd frontend
npm install
npm run dev
```

Open the Vite URL printed in the terminal, usually `http://localhost:5173`.

## If the frontend cannot reach the backend

- Confirm the backend started successfully and PostgreSQL is running.
- Confirm `frontend/.env` contains the correct `VITE_API_BASE_URL`.
- Restart `npm run dev` after creating or changing `.env`.
- If the frontend and backend run on different computers, replace `localhost`
  with the backend computer's reachable IP address or hostname. The backend
  must also allow requests from the frontend's origin.


Open pgAdmin, select taskorbit_database, and open Query Tool.
Run:
CREATE TABLE public.users (
    username VARCHAR(100) PRIMARY KEY,
    password_hash TEXT NOT NULL
);

For a local login test, add a throwaway account:

INSERT INTO public.users (username, password_hash)
VALUES ('demo', 'temporary-test-password');

## Current backend integration

The frontend uses the existing `POST /api/auth/login` endpoint and the
`VITE_API_BASE_URL` environment variable. The backend currently provides no
employee-profile, task, sprint, or notification endpoints. The dashboard,
task list, sprint views, and notification dropdown use clearly labelled local
demo data; they are not backend records and task changes are not persisted.
The profile displays only the username returned by sign-in, with placeholders
for employee details the API does not provide.

The employee Overview uses Tailwind CSS utilities and Lucide icons.
Critical appears only in local example data; the shared backend priority
contract supports HIGH, MEDIUM, and LOW.