import { DEFAULT_EMPLOYEE_PERMISSIONS } from "../constants/ui.js";

export const USER_PERMISSIONS_STORAGE_KEY = "taskorbit_user_permissions_v1";
export const PERMISSION_KEYS = Object.keys(DEFAULT_EMPLOYEE_PERMISSIONS);

export function normalizePermissions(permissions) {
  return Object.fromEntries(
    PERMISSION_KEYS.map((key) => [
      key,
      typeof permissions?.[key] === "boolean"
        ? permissions[key]
        : DEFAULT_EMPLOYEE_PERMISSIONS[key],
    ]),
  );
}

export function hasPermission(user, key) {
  if (user?.role === "ADMIN") return true;
  return PERMISSION_KEYS.includes(key) && Boolean(user?.permissions?.[key]);
}

export function countEnabledPermissions(permissions) {
  return Object.values(normalizePermissions(permissions)).filter(Boolean).length;
}

export function loadPermissionOverrides() {
  try {
    const stored = window.localStorage.getItem(USER_PERMISSIONS_STORAGE_KEY);
    if (!stored) return {};
    const parsed = JSON.parse(stored);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};

    return Object.fromEntries(
      Object.entries(parsed)
        .filter(([id, permissions]) => /^\d+$/.test(id) && permissions && typeof permissions === "object")
        .map(([id, permissions]) => [id, normalizePermissions(permissions)]),
    );
  } catch (error) {
    console.warn("Unable to load employee permissions.", error);
    return {};
  }
}

export function savePermissionOverrides(overrides) {
  try {
    window.localStorage.setItem(USER_PERMISSIONS_STORAGE_KEY, JSON.stringify(overrides));
    return true;
  } catch (error) {
    console.error("Unable to save employee permissions.", error);
    return false;
  }
}

export function applyPermissionOverrides(employeeList, overrides) {
  return employeeList.map((user) => {
    if (user.role !== "EMPLOYEE") return user;
    return {
      ...user,
      permissions: normalizePermissions(overrides[user.id]),
    };
  });
}
