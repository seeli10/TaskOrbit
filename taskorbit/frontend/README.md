# TaskOrbit Frontend and Backend

This project has a React/Vite frontend and a Spring Boot backend. Run them in
separate terminals.

## Prerequisites

- Node.js and npm
- Java 17 or later
- Maven
- PostgreSQL

## Frontend setup and data

The sign-in screen uses `POST /api/auth/login`. Copy `.env.example` to `.env`
and set `VITE_API_BASE_URL` to the backend URL (the example uses
`http://localhost:8080`). The backend must be running to sign in.

Dashboard, Trackers, Iterations, Kanban, and ticket detail data use local
camelCase seed DTOs. Ticket mutations are handled through
`src/services/ticketService.js`; sprint folder mutations use
`src/services/iterationService.js`. Changes remain in React state for the
current browser session.

## Configure PostgreSQL

The backend expects PostgreSQL at `localhost:5432` and a database named
`taskorbit_database`. Create that database if needed. If your local PostgreSQL
username, password, host, or port differ from the backend configuration, update
`backend/src/main/resources/application.properties` locally. Do not commit
database passwords or other secrets.

## Install and run

Run the frontend from its directory:

```powershell
npm install
npm run dev
```

Open the Vite URL printed in the terminal, usually `http://localhost:5173`.

Start the Spring Boot backend separately if you need to sign in.

Open pgAdmin, select taskorbit_database, and open Query Tool.
Run:
CREATE TABLE public.users (
    username VARCHAR(100) PRIMARY KEY,
    password_hash TEXT NOT NULL
);

For a local login test, add a throwaway account:

INSERT INTO public.users (username, password_hash)
VALUES ('demo', 'temporary-test-password');

The ticket workspace uses React state and the seed DTOs in
`src/data/mockData.js`. It includes Dashboard, Trackers, Iterations & Backlog,
Kanban, ticket details, and shared create/edit modals. The existing sign-in
page authenticates through the backend. Employee management remains outside
this frontend scope.