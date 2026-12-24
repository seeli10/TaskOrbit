import { DEFAULT_COLUMNS, MAX_KANBAN_COLUMNS } from "../constants/ui.js";
import { apiRequest } from "./apiClient.js";

export const STATUS_CONFIG_STORAGE_KEY = "taskorbit_kanban_columns_v1";

export function normalizeStatusId(label) {
  return label
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

function validateStoredColumns(columns) {
  if (!Array.isArray(columns) || columns.length < 4 || columns.length > MAX_KANBAN_COLUMNS) {
    return false;
  }
  const defaultIds = DEFAULT_COLUMNS.map((column) => column.id);
  const savedIds = columns.map((column) => column?.id);
  if (!defaultIds.every((id, index) => savedIds[index] === id)) return false;
  return columns.every((column) =>
    column &&
    typeof column.id === "string" &&
    typeof column.label === "string" &&
    column.label.trim() &&
    typeof column.color === "string" &&
    typeof column.locked === "boolean",
  );
}

export function loadStatusConfig() {
  try {
    const saved = window.localStorage.getItem(STATUS_CONFIG_STORAGE_KEY);
    if (!saved) return DEFAULT_COLUMNS;
    const parsed = JSON.parse(saved);
    return validateStoredColumns(parsed) ? parsed : DEFAULT_COLUMNS;
  } catch (error) {
    console.warn("Unable to load saved Kanban statuses.", error);
    return DEFAULT_COLUMNS;
  }
}

export function saveStatusConfig(columns) {
  try {
    window.localStorage.setItem(STATUS_CONFIG_STORAGE_KEY, JSON.stringify(columns));
    return true;
  } catch (error) {
    console.warn("Unable to save Kanban statuses.", error);
    return false;
  }
}

export function addStatus(columns, label, color) {
  const normalizedLabel = label.trim();
  const id = normalizeStatusId(normalizedLabel);
  if (!normalizedLabel) throw new Error("Enter a status name.");
  if (!id) throw new Error("Status name must contain letters or numbers.");
  if (columns.length >= MAX_KANBAN_COLUMNS) {
    throw new Error("Maximum of 10 statuses reached.");
  }
  if (columns.some((column) => column.label.toLowerCase() === normalizedLabel.toLowerCase())) {
    throw new Error("A status with this name already exists.");
  }
  if (columns.some((column) => column.id === id)) {
    throw new Error("A status with this ID already exists.");
  }
  return [...columns, { id, label: normalizedLabel, color, locked: false }];
}

export function removeStatus(columns, id) {
  const column = columns.find((item) => item.id === id);
  if (!column) throw new Error("Status not found.");
  if (column.locked) throw new Error("Default statuses cannot be removed.");
  return columns.filter((item) => item.id !== id);
}

export function loadStatusConfigApi() {
  return apiRequest("/api/status-config");
}

export function saveStatusConfigApi(columns) {
  return apiRequest("/api/status-config", {
    method: "PUT",
    body: JSON.stringify(columns),
  });
}
