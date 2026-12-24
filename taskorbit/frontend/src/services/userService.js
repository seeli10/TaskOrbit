import { apiRequest } from "./apiClient.js";

export function listUsers() {
  return apiRequest("/api/users");
}

export function createUser(values) {
  return apiRequest("/api/users", {
    method: "POST",
    body: JSON.stringify({
      username: values.email,
      password: values.password,
      name: values.name,
      email: values.email,
      employeeId: values.employeeId,
      department: values.department,
      designation: values.designation,
      role: "EMPLOYEE",
      active: true,
    }),
  });
}

export function updateUser(id, values) {
  return apiRequest(`/api/users/${id}`, {
    method: "PUT",
    body: JSON.stringify({
      name: values.name,
      email: values.email,
      employeeId: values.employeeId,
      department: values.department,
      designation: values.designation,
      role: "EMPLOYEE",
      active: values.active,
    }),
  });
}

export function updateUserActive(id, active) {
  return apiRequest(`/api/users/${id}/active`, {
    method: "PATCH",
    body: JSON.stringify({ active }),
  });
}

export function updateUserPermissions(id, permissions) {
  return apiRequest(`/api/users/${id}/permissions`, {
    method: "PATCH",
    body: JSON.stringify({ permissions }),
  });
}

export function deleteUser(id) {
  return apiRequest(`/api/users/${id}`, {
    method: "DELETE",
  });
}
