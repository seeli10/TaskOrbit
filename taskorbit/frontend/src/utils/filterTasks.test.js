import { expect, test } from "vitest";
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
  expect(filterTasks(tasks, noFilters).map((task) => task.id)).toEqual([
    "TASK-1",
    "TASK-2",
  ]);
});

test("searches task IDs and titles without case sensitivity", () => {
  expect(filterTasks(tasks, { ...noFilters, search: "keyboard" }).map((task) => task.id)).toEqual([
    "TASK-1",
  ]);
  expect(filterTasks(tasks, { ...noFilters, search: "task-2" }).map((task) => task.id)).toEqual([
    "TASK-2",
  ]);
});

test("combines status, priority, and type filters", () => {
  expect(filterTasks(tasks, {
      ...noFilters,
      status: "To Do",
      priority: "Critical",
      type: "Bug",
    }).map((task) => task.id)).toEqual(["TASK-1"]);
  expect(filterTasks(tasks, {
      ...noFilters,
      status: "Done",
      type: "Bug",
    })).toEqual([]);
});
