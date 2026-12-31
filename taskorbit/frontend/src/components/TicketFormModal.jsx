import { useRef, useState } from "react";
import { AlertCircle, X } from "lucide-react";
import { TICKET_PRIORITIES as PRIORITIES, TICKET_TYPES as TYPES } from "../constants/ui.js";
import Modal from "./Modal.jsx";

const inputClass =
  "mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-3 focus:ring-blue-100";

export default function TicketFormModal({
  mode,
  ticket,
  users,
  initialValues,
  canEdit,
  canMoveSprint = true,
  columns = [],
  iterations = [],
  fieldErrors = {},
  onClose,
  onSubmit,
}) {
  const [values, setValues] = useState({
    title: ticket?.title ?? "",
    description: ticket?.description ?? "",
    type: ticket?.type ?? "STORY",
    priority: ticket?.priority ?? "MEDIUM",
    assignedToId: ticket?.assignedToId ?? "",
    status: ticket?.status ?? initialValues?.status ?? "TODO",
    iterationId: ticket?.iterationId ?? initialValues?.iterationId ?? null,
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const submittedRef = useRef(false);
  const isReadOnly = mode === "edit" && !canEdit;
  const employees = users.filter((user) => user.role === "EMPLOYEE" && user.active);
  const assignedUser = users.find((user) => user.id === ticket?.assignedToId);
  const hasInactiveAssignee = assignedUser && !assignedUser.active;

  function updateField(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setError("");
  }

  async function submit(event) {
    event.preventDefault();
    if (isReadOnly) return;
    if (submittedRef.current || submitting) return;
    if (!values.title.trim()) {
      setError("Enter a ticket title before saving.");
      return;
    }
    if (
      values.assignedToId !== "" &&
      !employees.some((user) => String(user.id) === String(values.assignedToId))
    ) {
      setError("Choose an active employee as the assignee or leave the ticket unassigned.");
      return;
    }
    submittedRef.current = true;
    setSubmitting(true);
    try {
      await onSubmit({
        ...values,
        title: values.title.trim(),
        description: values.description.trim(),
        assignedToId:
          values.assignedToId === "" ? null : Number(values.assignedToId),
      });
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Unable to save ticket.",
      );
      submittedRef.current = false;
      setSubmitting(false);
    }
  }

  return (
    <Modal labelledBy="ticket-form-title" onClose={onClose} panelClassName="p-5 sm:p-6">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2 id="ticket-form-title" className="text-lg font-semibold tracking-tight text-slate-900">
              {mode === "edit" ? "Edit Ticket" : "Create Ticket"}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {mode === "edit"
                ? `Update the details for ${ticket.code}.`
                : "Add a new ticket to the shared tracker."}
            </p>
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

        <form onSubmit={submit} className="space-y-4">
          {isReadOnly && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-sm font-medium text-amber-800" role="status">
              Read-only: Edit authority disabled by Admin
            </div>
          )}
          {error && (
            <div id="ticket-form-error" className="flex gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700" role="alert">
              <AlertCircle size={17} className="mt-0.5 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}
          <label className="block text-sm font-medium text-slate-700">
            Title <span className="text-rose-600">*</span>
            <input
              autoFocus={!isReadOnly}
              disabled={isReadOnly}
              name="title"
              value={values.title}
              onChange={updateField}
              className={inputClass}
              placeholder="What needs to be done?"
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "ticket-form-error" : undefined}
              aria-required="true"
            />
            {fieldErrors.title && (
              <span className="mt-1 block text-xs text-rose-600" role="alert">{fieldErrors.title}</span>
            )}
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Description
            <textarea
              disabled={isReadOnly}
              name="description"
              value={values.description}
              onChange={updateField}
              className={`${inputClass} min-h-24 resize-y`}
              placeholder="Add helpful context (optional)"
              rows={3}
            />
            {fieldErrors.description && (
              <span className="mt-1 block text-xs text-rose-600" role="alert">{fieldErrors.description}</span>
            )}
          </label>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium text-slate-700">
              Type
              <select disabled={isReadOnly} name="type" value={values.type} onChange={updateField} className={inputClass}>
                {TYPES.map((type) => <option key={type} value={type}>{type}</option>)}
              </select>
              {fieldErrors.type && (
                <span className="mt-1 block text-xs text-rose-600" role="alert">{fieldErrors.type}</span>
              )}
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Priority
              <select disabled={isReadOnly} name="priority" value={values.priority} onChange={updateField} className={inputClass}>
                {PRIORITIES.map((priority) => <option key={priority} value={priority}>{priority}</option>)}
              </select>
              {fieldErrors.priority && (
                <span className="mt-1 block text-xs text-rose-600" role="alert">{fieldErrors.priority}</span>
              )}
            </label>
          </div>
          {mode === "edit" && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block text-sm font-medium text-slate-700">
                Status
                <select disabled={isReadOnly} name="status" value={values.status} onChange={updateField} className={inputClass}>
                  {columns.map((column) => (
                    <option key={column.id} value={column.id}>{column.label}</option>
                  ))}
                </select>
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Sprint Folder
                <select
                  disabled={isReadOnly || !canMoveSprint}
                  name="iterationId"
                  value={values.iterationId ?? ""}
                  onChange={(event) => setValues((current) => ({
                    ...current,
                    iterationId: event.target.value === "" ? null : Number(event.target.value),
                  }))}
                  className={`${inputClass} disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500`}
                >
                  <option value="">Backlog</option>
                  {iterations.map((iteration) => (
                    <option key={iteration.id} value={iteration.id}>{iteration.name}</option>
                  ))}
                </select>
              </label>
            </div>
          )}
          <label className="block text-sm font-medium text-slate-700">
            Assignee
            <select
              disabled={isReadOnly}
              name="assignedToId"
              value={values.assignedToId}
              onChange={updateField}
              className={inputClass}
            >
              <option value="">Unassigned</option>
              {hasInactiveAssignee && (
                <option value={assignedUser.id}>{assignedUser.name} (inactive)</option>
              )}
              {employees.map((user) => (
                <option key={user.id} value={user.id}>{user.name}</option>
              ))}
            </select>
            {fieldErrors.assignedToId && (
              <span className="mt-1 block text-xs text-rose-600" role="alert">{fieldErrors.assignedToId}</span>
            )}
            {hasInactiveAssignee && (
              <span className="mt-2 block rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
                This ticket is assigned to an inactive user. Reassign it to an active employee if needed.
              </span>
            )}
          </label>
          <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || isReadOnly}
              className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Saving..." : mode === "edit" ? "Save changes" : "Create ticket"}
            </button>
          </div>
        </form>
    </Modal>
  );
}
