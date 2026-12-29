CREATE TABLE IF NOT EXISTS users (
    id BIGSERIAL PRIMARY KEY,
    username VARCHAR(255) NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    name VARCHAR(255),
    email VARCHAR(255),
    employee_id VARCHAR(100),
    department VARCHAR(255),
    designation VARCHAR(255),
    role VARCHAR(20) NOT NULL DEFAULT 'EMPLOYEE',
    active BOOLEAN NOT NULL DEFAULT TRUE,
    can_create_ticket BOOLEAN NOT NULL DEFAULT TRUE,
    can_edit_ticket BOOLEAN NOT NULL DEFAULT TRUE,
    can_create_edit_sprint BOOLEAN NOT NULL DEFAULT TRUE,
    can_move_sprint BOOLEAN NOT NULL DEFAULT TRUE,
    can_manage_kanban_statuses BOOLEAN NOT NULL DEFAULT TRUE,
    password_hash_version INTEGER NOT NULL DEFAULT 0,
    password_migrated_at TIMESTAMPTZ
);

ALTER TABLE users ADD COLUMN IF NOT EXISTS id BIGSERIAL;
ALTER TABLE users ADD COLUMN IF NOT EXISTS name VARCHAR(255);
ALTER TABLE users ADD COLUMN IF NOT EXISTS email VARCHAR(255);
ALTER TABLE users ADD COLUMN IF NOT EXISTS employee_id VARCHAR(100);
ALTER TABLE users ADD COLUMN IF NOT EXISTS department VARCHAR(255);
ALTER TABLE users ADD COLUMN IF NOT EXISTS designation VARCHAR(255);
ALTER TABLE users ADD COLUMN IF NOT EXISTS role VARCHAR(20) NOT NULL DEFAULT 'EMPLOYEE';
ALTER TABLE users ADD COLUMN IF NOT EXISTS active BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS can_create_ticket BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS can_edit_ticket BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS can_create_edit_sprint BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS can_move_sprint BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS can_manage_kanban_statuses BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS password_hash_version INTEGER NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN IF NOT EXISTS password_migrated_at TIMESTAMPTZ;

UPDATE users
SET name = COALESCE(name, username),
    email = COALESCE(email, username),
    employee_id = COALESCE(employee_id, 'EMP-' || LPAD(id::text, 3, '0')),
    department = COALESCE(department, 'Unassigned'),
    designation = COALESCE(designation, 'Team Member'),
    role = COALESCE(role, 'EMPLOYEE'),
    active = COALESCE(active, TRUE);

CREATE UNIQUE INDEX IF NOT EXISTS users_id_uq ON users(id);
CREATE UNIQUE INDEX IF NOT EXISTS users_username_uq ON users(username);
CREATE UNIQUE INDEX IF NOT EXISTS users_email_uq ON users(email);
CREATE UNIQUE INDEX IF NOT EXISTS users_employee_id_uq ON users(employee_id);

CREATE TABLE IF NOT EXISTS iterations (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    description TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS tickets (
    id BIGSERIAL PRIMARY KEY,
    code VARCHAR(20) NOT NULL UNIQUE,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    type VARCHAR(30) NOT NULL,
    priority VARCHAR(30) NOT NULL,
    status VARCHAR(100) NOT NULL,
    assigned_to_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
    iteration_id BIGINT REFERENCES iterations(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS kanban_statuses (
    id VARCHAR(100) PRIMARY KEY,
    label VARCHAR(255) NOT NULL,
    color VARCHAR(30) NOT NULL,
    locked BOOLEAN NOT NULL DEFAULT FALSE,
    sort_order INTEGER NOT NULL
);

INSERT INTO kanban_statuses (id, label, color, locked, sort_order)
VALUES
    ('TODO', 'To Do', 'slate', TRUE, 0),
    ('IN_PROGRESS', 'In Progress', 'blue', TRUE, 1),
    ('TESTING', 'Testing', 'amber', TRUE, 2),
    ('DONE', 'Done', 'emerald', TRUE, 3)
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS ticket_counters (
    year INTEGER PRIMARY KEY,
    last_number INTEGER NOT NULL
);
