import BackendNotice from "../components/common/BackendNotice.jsx";
import AccountSecurityCard from "../components/profile/AccountSecurityCard.jsx";
import ProfileIdentityCard from "../components/profile/ProfileIdentityCard.jsx";

export default function ProfilePage({
  username,
  profile,
  profileLoading = false,
  profileError,
  onProfileRetry,
  onLogout,
}) {
  return (
    <div className="profile-page flex flex-col gap-5">
      <header className="page-heading profile-page-heading">
        <div>
          <p className="section-kicker">ACCOUNT</p>
          <h1>My profile</h1>
          <p className="page-subtitle">
            Your account information and employee details.
          </p>
        </div>
      </header>

      <BackendNotice username={username} />

      <ProfileIdentityCard
        username={username}
        profile={profile}
        loading={profileLoading}
        error={profileError}
        onRetry={onProfileRetry}
      />

      <AccountSecurityCard onLogout={onLogout} />
    </div>
  );
}
