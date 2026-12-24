import { useEffect, useRef, useState } from "react";
import { Eye, EyeOff, UserPlus, X } from "lucide-react";
import Modal from "./Modal.jsx";

const fieldClass =
  "mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

export default function EmployeeFormModal({
  mode,
  employee,
  departmentOptions,
  existingUsers,
  fieldErrors = {},
  onClose,
  onSubmit,
}) {
  const isEdit = mode === "edit";
  const [values, setValues] = useState({
    name: employee?.name ?? "",
    email: employee?.email ?? "",
    employeeId: employee?.employeeId ?? "",
    department: employee?.department ?? "",
    designation: employee?.designation ?? "",
    role: employee?.role ?? "EMPLOYEE",
    active: employee?.active ?? true,
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const submittedRef = useRef(false);

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  function update(field, value) {
    setValues((current) => ({ ...current, [field]: value }));
    setError("");
    if (field === "password") setPasswordError("");
  }

  async function submit(event) {
    event.preventDefault();
    if (submittedRef.current || submitting) return;
    const name = values.name.trim();
    const email = values.email.trim();
    const employeeId = values.employeeId.trim();
    const department = values.department.trim();
    const designation = values.designation.trim();

    if (!name || !email || !employeeId || !department || !designation) {
      setError("Complete every required employee field.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Enter a valid email address.");
      return;
    }
    if (existingUsers.some((user) =>
      user.id !== employee?.id &&
      user.email.toLowerCase() === email.toLowerCase()
    )) {
      setError("409 — An account already uses this email address.");
      return;
    }
    if (existingUsers.some((user) =>
      user.id !== employee?.id &&
      user.employeeId?.toLowerCase() === employeeId.toLowerCase()
    )) {
      setError("409 — An account already uses this employee ID.");
      return;
    }
    const strongPassword =
      values.password.length >= 8 &&
      /[a-z]/.test(values.password) &&
      /[A-Z]/.test(values.password) &&
      /\d/.test(values.password) &&
      /[^A-Za-z0-9]/.test(values.password);
    if (!isEdit && !strongPassword) {
      setPasswordError(
        "Use at least 8 characters with uppercase, lowercase, a number, and a symbol.",
      );
      return;
    }

    submittedRef.current = true;
    setSubmitting(true);
    try {
      await onSubmit({
        name,
        email,
        employeeId,
        department,
        designation,
        role: "EMPLOYEE",
        active: true,
        password: values.password,
      });
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Unable to save employee.",
      );
    } finally {
      submittedRef.current = false;
      setSubmitting(false);
    }
  }

  return (
    <Modal labelledBy="employee-form-title" onClose={onClose} panelClassName="p-5 sm:p-6">
      <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <h2 id="employee-form-title" className="text-lg font-semibold text-slate-900">
            {isEdit ? "Edit Employee" : "Add Employee"}
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            {isEdit ? "Update directory details and workspace status." : "Create a new employee directory record."}
          </p>
        </div>
        <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700" aria-label="Close">
          <X size={18} aria-hidden="true" />
        </button>
      </div>

      <form onSubmit={submit} className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium text-slate-700 sm:col-span-2">
          Full Name *
          <input value={values.name} onChange={(event) => update("name", event.target.value)} className={fieldClass} autoComplete="name" />
          {fieldErrors.name && <span className="mt-1 block text-xs text-rose-600" role="alert">{fieldErrors.name}</span>}
        </label>
        <label className="text-sm font-medium text-slate-700">
          Email *
          <input type="email" value={values.email} onChange={(event) => update("email", event.target.value)} className={fieldClass} autoComplete="email" />
          {fieldErrors.email && <span className="mt-1 block text-xs text-rose-600" role="alert">{fieldErrors.email}</span>}
        </label>
        <label className="text-sm font-medium text-slate-700">
          Employee ID *
          <input value={values.employeeId} onChange={(event) => update("employeeId", event.target.value)} className={fieldClass} />
          {fieldErrors.employeeId && <span className="mt-1 block text-xs text-rose-600" role="alert">{fieldErrors.employeeId}</span>}
        </label>
        <label className="text-sm font-medium text-slate-700">
          Department *
          <input
            list="department-options"
            value={values.department}
            onChange={(event) => update("department", event.target.value)}
            className={fieldClass}
          />
          {fieldErrors.department && <span className="mt-1 block text-xs text-rose-600" role="alert">{fieldErrors.department}</span>}
          <datalist id="department-options">
            {departmentOptions.map((department) => <option key={department} value={department} />)}
          </datalist>
        </label>
        <label className="text-sm font-medium text-slate-700">
          Designation *
          <input value={values.designation} onChange={(event) => update("designation", event.target.value)} className={fieldClass} />
          {fieldErrors.designation && <span className="mt-1 block text-xs text-rose-600" role="alert">{fieldErrors.designation}</span>}
        </label>
        {!isEdit && (
          <label className="text-sm font-medium text-slate-700 sm:col-span-2">
            Initial Password *
            <span className="relative mt-1.5 block">
              <input
                type={showPassword ? "text" : "password"}
                value={values.password}
                onChange={(event) => update("password", event.target.value)}
                className={`${fieldClass} mt-0 pr-11`}
                autoComplete="new-password"
                aria-invalid={Boolean(passwordError)}
                aria-describedby={passwordError ? "employee-password-error" : undefined}
              />
              <button type="button" onClick={() => setShowPassword((visible) => !visible)} className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-500" aria-label={showPassword ? "Hide password" : "Show password"}>
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </span>
            {passwordError || fieldErrors.password ? (
              <span id="employee-password-error" className="mt-1 block text-xs text-rose-600" role="alert">
                {passwordError || fieldErrors.password}
              </span>
            ) : (
              <span className="mt-1 block text-xs text-slate-400">
                Use 8+ characters with uppercase, lowercase, a number, and a symbol.
              </span>
            )}
          </label>
        )}
        {error && <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 sm:col-span-2" role="alert">{error}</p>}
        <div className="flex justify-end gap-2 sm:col-span-2">
          <button type="button" onClick={onClose} className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">Cancel</button>
          <button type="submit" disabled={submitting} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50">
            <UserPlus size={16} aria-hidden="true" />
            {submitting ? "Saving..." : isEdit ? "Save Changes" : "Add Employee"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
