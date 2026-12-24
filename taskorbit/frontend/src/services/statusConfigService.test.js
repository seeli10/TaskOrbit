import { describe, expect, it } from "vitest";
import {
  addStatus,
  normalizeStatusId,
  removeStatus,
} from "./statusConfigService.js";

const defaultColumns = [
  { id: "TODO", label: "To Do", color: "slate", locked: true },
  { id: "IN_PROGRESS", label: "In Progress", color: "blue", locked: true },
  { id: "TESTING", label: "Testing", color: "amber", locked: true },
  { id: "DONE", label: "Done", color: "emerald", locked: true },
];

describe("status configuration", () => {
  it("normalizes names to unique uppercase snake_case IDs", () => {
    expect(normalizeStatusId(" Code Review ")).toBe("CODE_REVIEW");
    expect(() => addStatus(defaultColumns, "In Progress", "blue"))
      .toThrow("name");
    expect(() => addStatus(defaultColumns, "In-Progress", "blue"))
      .toThrow("ID");
  });

  it("blocks an eleventh status and protects default statuses", () => {
    let columns = defaultColumns;
    for (let index = 1; index <= 6; index += 1) {
      columns = addStatus(columns, `Custom ${index}`, "violet");
    }
    expect(columns).toHaveLength(10);
    expect(() => addStatus(columns, "Custom 7", "violet"))
      .toThrow("Maximum");
    expect(() => removeStatus(columns, "TODO")).toThrow("Default");
  });
});
