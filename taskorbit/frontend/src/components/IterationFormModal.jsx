import { useRef, useState } from "react";
import { AlertCircle, X } from "lucide-react";

const fieldClass =
  "mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition focus:border-blue-500 focus:ring-3 focus:ring-blue-100";

export default function IterationFormModal({
  mode,
  iteration,
  onClose,
  onSubmit,
}) {
  const [values, setValues] = useState({
    name: iteration?.name ?? "",
    startDate: iteration?.startDate ?? "",
    endDate: iteration?.endDate ?? "",
    description: iteration?.description ?? "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const submittedRef = useRef(false);

  function updateField(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setError("");
  }

  function submit(event) {
    event.preventDefault();
    if (submittedRef.current || submitting) return;
    if (!values.name.trim()) {
      setError("Enter a sprint folder name.");
      return;
    }
    if (!values.startDate || !values.endDate) {
      setError("Choose both a start date and an end date.");
      return;
    }
    if (values.endDate < values.startDate) {
      setError("End date must be on or after the start date.");
      return;
    }
    submittedRef.current = true;
    setSubmitting(true);
    onSubmit({
      name: values.name.trim(),
      startDate: values.startDate,
      endDate: values.endDate,
      description: values.description.trim(),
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
        aria-labelledby="iteration-form-title"
        className="animate-in my-auto max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl sm:p-6"
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2 id="iteration-form-title" className="text-lg font-semibold tracking-tight text-slate-900">
              {mode === "edit" ? "Edit Sprint Folder" : "New Sprint Folder"}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Set the folder name and sprint window.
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
            <div className="flex gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700" role="alert">
              <AlertCircle size={17} className="mt-0.5 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}
          <label className="block text-sm font-medium text-slate-700">
            Sprint Name <span className="text-rose-600">*</span>
            <input
              autoFocus
              name="name"
              value={values.name}
              onChange={updateField}
              className={fieldClass}
              placeholder="e.g. Sprint 03"
              aria-invalid={Boolean(error)}
              aria-required="true"
            />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium text-slate-700">
              Start Date <span className="text-rose-600">*</span>
              <input
                type="date"
                name="startDate"
                value={values.startDate}
                onChange={updateField}
                className={fieldClass}
                aria-required="true"
              />
            </label>
            <label className="block text-sm font-medium text-slate-700">
              End Date <span className="text-rose-600">*</span>
              <input
                type="date"
                name="endDate"
                value={values.endDate}
                onChange={updateField}
                className={fieldClass}
                aria-required="true"
              />
            </label>
          </div>
          <label className="block text-sm font-medium text-slate-700">
            Description
            <textarea
              name="description"
              value={values.description}
              onChange={updateField}
              className={`${fieldClass} min-h-24 resize-y`}
              placeholder="Add a short sprint summary (optional)"
              rows={3}
            />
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
              {submitting ? "Saving..." : mode === "edit" ? "Save changes" : "Create sprint folder"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
