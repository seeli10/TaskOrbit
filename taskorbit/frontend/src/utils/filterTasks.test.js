import assert from "node:assert/strict";
import test from "node:test";
import { filterTasks } from "./filterTasks.js";

const tasks = [
  {
    id: "TASK-1",
    title: "Keyboard focus",
    type: "Bug",
    priority: "Critical",
    status: "To Do",
  },
  {
    id: "TASK-2",
    title: "Sprint summary",
    type: "Feature",
    priority: "Medium",
    status: "In Progress",
  },
];

const noFilters = { search: "", status: "", priority: "", type: "" };

test("returns all tasks when no filters are selected", () => {
  assert.deepEqual(
    filterTasks(tasks, noFilters).map((task) => task.id),
    ["TASK-1", "TASK-2"],
  );
});

test("searches task IDs and titles without case sensitivity", () => {
  assert.deepEqual(
    filterTasks(tasks, { ...noFilters, search: "keyboard" }).map((task) => task.id),
    ["TASK-1"],
  );
  assert.deepEqual(
    filterTasks(tasks, { ...noFilters, search: "task-2" }).map((task) => task.id),
    ["TASK-2"],
  );
});

test("combines status, priority, and type filters", () => {
  assert.deepEqual(
    filterTasks(tasks, {
      ...noFilters,
      status: "To Do",
      priority: "Critical",
      type: "Bug",
    }).map((task) => task.id),
    ["TASK-1"],
  );
  assert.deepEqual(
    filterTasks(tasks, {
      ...noFilters,
      status: "Done",
      type: "Bug",
    }),
    [],
  );
});
