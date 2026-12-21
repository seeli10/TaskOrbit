import { Info, LogOut, ShieldCheck } from "lucide-react";

export default function AccountSecurityCard({ onLogout }) {
  return (
    <section
      className="panel profile-security-card"
      aria-labelledby="account-info-title"
    >
      <div className="profile-security-heading">
        <div>
          <p className="section-kicker">SECURITY</p>
          <h2 id="account-info-title">Account information</h2>
        </div>
        <span className="profile-session-badge">
          <Info size={14} aria-hidden="true" />
          Tab-scoped session
        </span>
      </div>

      <dl className="profile-security-list">
        <div className="account-info-row">
          <dt>
            <ShieldCheck size={16} aria-hidden="true" />
            Authentication
          </dt>
          <dd>Verified by the existing sign-in service</dd>
        </div>
        <div className="account-info-row">
          <dt>Session persistence</dt>
          <dd>Current tab only; refreshing signs you out</dd>
        </div>
      </dl>

      {onLogout && (
        <div className="profile-security-footer">
          <button
            className="logout-button profile-signout-button focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
            onClick={onLogout}
            type="button"
          >
            <LogOut size={15} aria-hidden="true" />
            Sign out
          </button>
        </div>
      )}
    </section>
  );
}
