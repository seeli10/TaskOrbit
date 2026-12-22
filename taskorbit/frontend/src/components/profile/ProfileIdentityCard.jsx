import { useState } from "react";
import { Check, Copy, RefreshCw, ShieldCheck } from "lucide-react";
import ErrorState from "../common/ErrorState.jsx";
import LoadingState from "../common/LoadingState.jsx";

function hasValue(value) {
  return value !== undefined && value !== null && String(value).trim() !== "";
}

export default function ProfileIdentityCard({
  username,
  profile,
  loading = false,
  error,
  onRetry,
}) {
  const [copyState, setCopyState] = useState("idle");
  const initial = username.slice(0, 1).toUpperCase();
  const fields = [
    { label: "Username", value: username },
    { label: "Employee ID", value: profile?.employeeId },
    { label: "Email address", value: profile?.email },
    { label: "Department", value: profile?.department },
    { label: "Designation", value: profile?.designation },
  ];

  async function copyUsername() {
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error("Clipboard access is unavailable.");
      }

      await navigator.clipboard.writeText(username);
      setCopyState("copied");
    } catch {
      setCopyState("unavailable");
    }
  }

  return (
    <section
      className="panel profile-identity-card"
      aria-labelledby="profile-identity-title"
    >
      <div className="profile-identity-header">
        <div className="profile-identity-main">
          <span className="profile-avatar" role="img" aria-label={`${username} avatar`}>
            {initial}
            <span className="profile-avatar-status" aria-hidden="true" />
          </span>
          <div className="profile-identity-copy">
            <p className="section-kicker">SIGNED-IN ACCOUNT</p>
            <div className="profile-name-row">
              <h2 id="profile-identity-title">{username}</h2>
              <span className="profile-auth-pill">
                <ShieldCheck size={14} aria-hidden="true" />
                Authenticated
              </span>
            </div>
            <p className="profile-auth-method">
              <span className="online-indicator" aria-hidden="true" />
              Authenticated by TaskOrbit backend
            </p>
          </div>
        </div>
      </div>

      <div className="profile-action-row">
        <div className="profile-actions">
          <button
            className="profile-action-button focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
            onClick={copyUsername}
            type="button"
          >
            {copyState === "copied" ? (
              <Check size={15} aria-hidden="true" />
            ) : (
              <Copy size={15} aria-hidden="true" />
            )}
            {copyState === "copied" ? "Copied" : "Copy username"}
          </button>
          <span
            className="profile-sync-control"
            title="Profile sync is unavailable until an employee profile API is provided."
          >
            <button
              className="profile-action-button profile-sync-button focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
              type="button"
              disabled
              aria-describedby="profile-sync-description"
            >
              <RefreshCw size={14} aria-hidden="true" />
              Request profile sync
            </button>
          </span>
          <span id="profile-sync-description" className="visually-hidden">
            Profile sync is unavailable until an employee profile API is provided.
          </span>
        </div>
        <p className="profile-copy-feedback" aria-live="polite">
          {copyState === "copied" && "Username copied to clipboard."}
          {copyState === "unavailable" &&
            "Clipboard access is unavailable. Select the username to copy it."}
        </p>
      </div>

      <div
        className="profile-details-region"
        role="region"
        aria-label="Employee profile details"
        aria-busy={loading}
      >
        {loading ? (
          <LoadingState label="Loading employee profile details" />
        ) : error ? (
          <ErrorState
            message={
              typeof error === "string"
                ? error
                : error.message || "Employee profile details could not be loaded."
            }
            onRetry={onRetry}
          />
        ) : (
          <dl className="profile-fields">
            {fields.map((field) => (
              <div className="profile-field" key={field.label}>
                <dt>{field.label}</dt>
                <dd>
                  {hasValue(field.value) ? (
                    <span className="profile-field-value">{field.value}</span>
                  ) : (
                    <span className="profile-placeholder" title="Not synced">
                      <span aria-hidden="true">—</span>
                      <span className="profile-placeholder-chip">Not synced</span>
                    </span>
                  )}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>

      <p className="profile-helper-note">
        Employee ID, email, department, and designation are not included in the
        current sign-in response.
      </p>
    </section>
  );
}
