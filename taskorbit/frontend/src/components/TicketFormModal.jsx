import { useRef, useState } from "react";
import { AlertCircle, X } from "lucide-react";
import { PRIORITIES, TYPES } from "../data/mockData.js";

const inputClass =
  "mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-3 focus:ring-blue-100";

export default function TicketFormModal({
  mode,
  ticket,
  users,
  onClose,
  onSubmit,
}) {
  const [values, setValues] = useState({
    title: ticket?.title ?? "",
    description: ticket?.description ?? "",
    type: ticket?.type ?? "STORY",
    priority: ticket?.priority ?? "MEDIUM",
    assignedToId: ticket?.assignedToId ?? "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const submittedRef = useRef(false);
  const employees = users.filter((user) => user.role === "EMPLOYEE" && user.active);
  const assignedUser = users.find((user) => user.id === ticket?.assignedToId);
  const hasInactiveAssignee = assignedUser && !assignedUser.active;

  function updateField(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setError("");
  }

  function submit(event) {
    event.preventDefault();
    if (submittedRef.current || submitting) return;
    if (!values.title.trim()) {
      setError("Enter a ticket title before saving.");
      return;
    }
    submittedRef.current = true;
    setSubmitting(true);
    onSubmit({
      ...values,
      title: values.title.trim(),
      description: values.description.trim(),
      assignedToId:
        values.assignedToId === "" ? null : Number(values.assignedToId),
    });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="ticket-form-title"
        className="animate-in my-auto max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl sm:p-6"
      >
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
          {error && (
            <div id="ticket-form-error" className="flex gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700" role="alert">
              <AlertCircle size={17} className="mt-0.5 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}
          <label className="block text-sm font-medium text-slate-700">
            Title <span className="text-rose-600">*</span>
            <input
              autoFocus
              name="title"
              value={values.title}
              onChange={updateField}
              className={inputClass}
              placeholder="What needs to be done?"
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "ticket-form-error" : undefined}
              aria-required="true"
            />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Description
            <textarea
              name="description"
              value={values.description}
              onChange={updateField}
              className={`${inputClass} min-h-24 resize-y`}
              placeholder="Add helpful context (optional)"
              rows={3}
            />
          </label>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium text-slate-700">
              Type
              <select name="type" value={values.type} onChange={updateField} className={inputClass}>
                {TYPES.map((type) => <option key={type} value={type}>{type}</option>)}
              </select>
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Priority
              <select name="priority" value={values.priority} onChange={updateField} className={inputClass}>
                {PRIORITIES.map((priority) => <option key={priority} value={priority}>{priority}</option>)}
              </select>
            </label>
          </div>
          <label className="block text-sm font-medium text-slate-700">
            Assignee
            <select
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
              disabled={submitting}
              className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Saving..." : mode === "edit" ? "Save changes" : "Create ticket"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
