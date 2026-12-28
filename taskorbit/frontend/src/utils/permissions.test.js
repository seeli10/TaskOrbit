import { afterEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_EMPLOYEE_PERMISSIONS } from "../constants/ui.js";
import {
  applyPermissionOverrides,
  hasPermission,
  loadPermissionOverrides,
  savePermissionOverrides,
  USER_PERMISSIONS_STORAGE_KEY,
} from "./permissions.js";

function createStorage(initialValue = null) {
  let value = initialValue;
  return {
    getItem: vi.fn(() => value),
    setItem: vi.fn((_key, nextValue) => {
      value = nextValue;
    }),
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("employee permissions", () => {
  it("always grants Admin access and checks employee permissions", () => {
    expect(hasPermission({ role: "ADMIN" }, "canManageKanbanStatuses")).toBe(true);
    expect(hasPermission({
      role: "EMPLOYEE",
      permissions: { canCreateTicket: false },
    }, "canCreateTicket")).toBe(false);
    expect(hasPermission({
      role: "EMPLOYEE",
      permissions: { canCreateTicket: true },
    }, "canCreateTicket")).toBe(true);
  });

  it("loads and persists per-user overrides with defaults for omitted keys", () => {
    const storage = createStorage(JSON.stringify({ "7": { canCreateTicket: false } }));
    vi.stubGlobal("window", { localStorage: storage });

    const overrides = loadPermissionOverrides();
    const [employee] = applyPermissionOverrides(
      [{ id: 7, role: "EMPLOYEE" }],
      overrides,
    );

    expect(employee.permissions).toEqual({
      ...DEFAULT_EMPLOYEE_PERMISSIONS,
      canCreateTicket: false,
    });
    expect(savePermissionOverrides({ "7": employee.permissions })).toBe(true);
    expect(storage.setItem).toHaveBeenCalledWith(
      USER_PERMISSIONS_STORAGE_KEY,
      JSON.stringify({ "7": employee.permissions }),
    );
  });
});
