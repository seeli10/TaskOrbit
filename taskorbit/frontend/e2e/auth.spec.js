import { expect, test } from "@playwright/test";

const backendUrl = "http://127.0.0.1:8080";
const adminUsername = "plain-test";
const adminPassword = "PlainTest123!";
const employeeEmail = "e2e.employee@example.test";

async function cleanupEmployee(page) {
  const usersResponse = await page.request.get(`${backendUrl}/api/users`);
  const users = await usersResponse.json();
  const employee = users.find((user) => user.email === employeeEmail);
  if (!employee) return;

  const csrfResponse = await page.request.get(`${backendUrl}/api/auth/csrf`);
  const csrf = await csrfResponse.json();
  await page.request.delete(`${backendUrl}/api/users/${employee.id}`, {
    headers: { "X-XSRF-TOKEN": csrf.token },
  });
}

async function loginAsAdmin(page) {
  await page.goto("/");
  await page.getByRole("button", { name: "Admin" }).click();
  await page.getByLabel("Email").fill(adminUsername);
  await page.getByRole("textbox", { name: "Password", exact: true }).fill(
    adminPassword,
  );
  await page.getByRole("button", { name: "Sign in as Admin" }).click();
  await expect(page.getByRole("heading", { name: "Employees" })).toBeVisible();
}

test("authentication persists across refresh and logout invalidates the session", async ({
  page,
}) => {
  await loginAsAdmin(page);
  await page.reload();
  await expect(page.getByRole("heading", { name: "Employees" })).toBeVisible();

  await page.getByRole("button", { name: "Logout" }).first().click();
  await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible();

  const protectedResponse = await page.request.get(
    `${backendUrl}/api/users/me`,
  );
  expect(protectedResponse.status()).toBe(401);
});

test("invalid login and invalid CSRF requests are rejected", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Admin" }).click();
  await page.getByLabel("Email").fill(adminUsername);
  await page.getByRole("textbox", { name: "Password", exact: true }).fill(
    "WrongPassword123!",
  );
  await page.getByRole("button", { name: "Sign in as Admin" }).click();
  await expect(
    page.getByText("Invalid username or password.").first(),
  ).toBeVisible();

  const csrfResponse = await page.request.post(
    `${backendUrl}/api/auth/login`,
    {
      data: {
        username: adminUsername,
        password: adminPassword,
      },
    },
  );
  expect(csrfResponse.status()).toBe(403);
});

test("session inactivity expires and redirects to login", async ({ page }) => {
  await loginAsAdmin(page);
  await page.waitForTimeout(6_000);
  await page.reload();
  await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible();
});

test("administrator employee CRUD persists through the browser UI", async ({
  page,
}) => {
  await loginAsAdmin(page);
  await cleanupEmployee(page);

  await page.getByRole("button", { name: "Add Employee" }).click();
  let dialog = page.getByRole("dialog");
  await dialog.getByLabel("Full Name *").fill("E2E Employee");
  await dialog.getByLabel("Email *").fill(employeeEmail);
  await dialog.getByLabel("Employee ID *").fill("EMP-E2E");
  await dialog.getByLabel("Department *").fill("QA");
  await dialog.getByLabel("Designation *").fill("Tester");
  await dialog.getByLabel("Initial Password *").fill("E2EPassword123!");
  await dialog.getByRole("button", { name: "Add Employee" }).click();
  await expect(page.getByText("E2E Employee")).toBeVisible();

  let row = page.getByText("E2E Employee").locator("xpath=ancestor::tr");
  await row.getByRole("button", { name: "Edit" }).click();
  dialog = page.getByRole("dialog");
  await dialog.getByLabel("Full Name *").fill("E2E Updated");
  await dialog.getByRole("button", { name: "Save Changes" }).click();
  await expect(page.getByText("E2E Updated")).toBeVisible();

  row = page.getByText("E2E Updated").locator("xpath=ancestor::tr");
  await row.getByRole("button", { name: "Deactivate" }).click();
  dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Deactivate" }).click();
  await expect(row).toContainText("Inactive");

  await row.getByRole("button", { name: "Access" }).click();
  dialog = page.getByRole("dialog");
  await dialog.getByRole("switch", { name: "Create Tickets" }).click();
  await dialog.getByRole("button", { name: "Save Authority" }).click();
  await expect(row).toContainText("4/5 enabled");

  await row.getByRole("button", { name: "Delete" }).click();
  dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Delete Employee" }).click();
  await expect(
    page.getByText("E2E Updated", { exact: true }),
  ).not.toBeVisible();

  await cleanupEmployee(page);
});
