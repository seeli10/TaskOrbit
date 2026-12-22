import { Info, X } from "lucide-react";

export default function BackendNotice({
  username = "your username",
  dismissible = false,
  onDismiss,
}) {
  return (
    <section
      className="backend-notice"
      aria-label="Demo data notice"
      role="status"
    >
      <Info className="notice-indicator" size={17} aria-hidden="true" />
      <div className="notice-copy">
        <h2 id="backend-notice-title">Demo workspace data</h2>
        <p>
          Tasks, sprints, notifications, and profile fields beyond{" "}
          <strong>{username}</strong> are local frontend examples until backend
          persistence is connected.
        </p>
      </div>
      {dismissible && (
        <button
          className="notice-dismiss"
          onClick={onDismiss}
          type="button"
          aria-label="Dismiss demo data notice"
        >
          <X size={15} aria-hidden="true" />
        </button>
      )}
    </section>
  );
}
