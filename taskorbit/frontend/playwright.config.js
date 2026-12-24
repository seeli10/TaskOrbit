import { defineConfig } from "@playwright/test";

const backendUrl = "http://127.0.0.1:8080";
const frontendUrl = "http://127.0.0.1:5173";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  retries: 0,
  reporter: "line",
  use: {
    baseURL: frontendUrl,
    browserName: "chromium",
    headless: true,
    trace: "retain-on-failure",
  },
  webServer: [
    {
      command: "mvn spring-boot:run",
      cwd: "../backend",
      url: `${backendUrl}/api/auth/csrf`,
      reuseExistingServer: false,
      timeout: 120_000,
      env: {
        DB_URL: "jdbc:postgresql://localhost:5432/taskorbit_security_test",
        DB_USERNAME: "postgres",
        DB_PASSWORD: process.env.DB_PASSWORD,
        PASSWORD_MIGRATION_ENABLED: "false",
        SESSION_COOKIE_SECURE: "false",
        SESSION_TIMEOUT: "2s",
        SESSION_TIMEOUT_SECONDS: "5",
        CORS_ALLOWED_ORIGINS: frontendUrl,
      },
    },
    {
      command: "npm run dev -- --host 127.0.0.1",
      cwd: ".",
      url: frontendUrl,
      reuseExistingServer: false,
      timeout: 120_000,
      env: {
        VITE_API_BASE_URL: backendUrl,
      },
    },
  ],
});
