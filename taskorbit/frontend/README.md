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

Do not insert plaintext passwords into `password_hash` or assume this minimal
table supports role-based login. Create backend users through the backend's
configured seed/setup flow, using its password encoder and actual role schema.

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
- Horizontal Kanban Board with custom browser-persisted statuses (up to 10)
- Ticket Details
- Create and Edit Tickets
- Sprint Folder Management
- Employee and Admin role selector
- Admin Dashboard and role-gated Employee Directory demo UI
- Department grouping, search/filter controls, add/edit/delete, and CSV bulk import
- Frontend-only employee authority controls persisted in `localStorage`

Run the frontend checks with:

```powershell
npm test
npm run build
```

## Note

- Login authentication is handled by the Spring Boot backend.
- Dashboard, ticket, sprint, and employee data currently use mock data and remain in React state for the current browser session.
- Employee directory changes, including department metadata and CSV imports, are demo-only and reset when the page reloads.
- Custom Kanban statuses are stored in browser `localStorage`.
- The current backend implements only `POST /api/auth/login`; employee, ticket, and iteration APIs are not available in this checkout. Employee create/activation and ticket/sprint edits are therefore demo-only.
- API-authenticated login checks the backend response's `role`. A development-only local Admin demo (`admin-demo` / `admin-demo1234`) is also available from the Admin login selector; it bypasses API authentication, is marked in the workspace, and is excluded from production builds.
- Employee authority overrides are stored under `taskorbit_user_permissions_v1`. These UI controls are demo-only and are not a security boundary; any production authorization must also be enforced by the backend.

---

**TaskOrbit – Project Management Made Simple.**