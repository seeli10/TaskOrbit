import { useState } from "react";
import { X } from "lucide-react";
import { Avatar } from "./Badges.jsx";
import Modal from "./Modal.jsx";
import { DEFAULT_EMPLOYEE_PERMISSIONS } from "../constants/ui.js";
import { normalizePermissions } from "../utils/permissions.js";

const permissionOptions = [
  {
    key: "canCreateTicket",
    label: "Create Tickets",
    description: "Allow creating new tickets in Trackers, Dashboard, and Kanban",
  },
  {
    key: "canEditTicket",
    label: "Edit Tickets",
    description: "Allow modifying ticket title, description, type, priority, and assignee",
  },
  {
    key: "canCreateEditSprint",
    label: "Create & Edit Sprints",
    description: "Allow creating new sprint folders and editing sprint dates",
  },
  {
    key: "canMoveSprint",
    label: "Move Between Sprints",
    description: "Allow moving tickets between sprint folders and Backlog",
  },
  {
    key: "canManageKanbanStatuses",
    label: "Manage Kanban Statuses",
    description: "Allow using Add Status and removing custom statuses on the board",
  },
];

export default function EmployeePermissionsModal({
  employee,
  onClose,
  onSave,
}) {
  const [permissions, setPermissions] = useState(() =>
    normalizePermissions(employee.permissions),
  );

  function setPermission(key, value) {
    setPermissions((current) => ({ ...current, [key]: value }));
  }

  function submit(event) {
    event.preventDefault();
    onSave(normalizePermissions(permissions));
  }

  return (
    <Modal labelledBy="employee-authority-title" onClose={onClose} panelClassName="max-w-xl p-5 sm:p-6">
      <div className="mb-5 flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <div className="flex items-center gap-3">
            <Avatar user={employee} className="size-10 bg-blue-50 text-sm text-blue-700" />
            <div className="min-w-0">
              <h2 id="employee-authority-title" className="truncate text-lg font-semibold text-slate-900">
                Employee Authority
              </h2>
              <p className="truncate text-sm text-slate-500">{employee.name} · {employee.email}</p>
            </div>
          </div>
          <span className={`mt-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
            employee.active ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"
          }`}>
            <span className={`size-1.5 rounded-full ${employee.active ? "bg-emerald-500" : "bg-slate-400"}`} />
            {employee.active ? "Active" : "Inactive"}
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          aria-label="Close dialog"
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>

      <form onSubmit={submit}>
        <div className="divide-y divide-slate-100">
          {permissionOptions.map(({ key, label, description }) => {
            const enabled = permissions[key];
            return (
              <div key={key} className="flex items-center justify-between gap-4 py-4 first:pt-0">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-800">{label}</p>
                  <p className="mt-1 text-xs leading-5 text-slate-500">{description}</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={enabled}
                  aria-label={label}
                  onClick={() => setPermission(key, !enabled)}
                  className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                    enabled ? "bg-blue-600" : "bg-slate-200"
                  }`}
                >
                  <span className={`inline-block size-5 rounded-full bg-white shadow-sm transition-transform ${
                    enabled ? "translate-x-5" : "translate-x-0.5"
                  }`} />
                </button>
              </div>
            );
          })}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={() => setPermissions({ ...DEFAULT_EMPLOYEE_PERMISSIONS })}
            className="text-sm font-medium text-blue-700 hover:text-blue-800"
          >
            Grant All
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
            >
              Save Authority
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
