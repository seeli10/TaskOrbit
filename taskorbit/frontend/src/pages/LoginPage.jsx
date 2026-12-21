import LoginForm from "../components/login/LoginForm.jsx";

export default function LoginPage({ onLogin }) {
  return (
    <main className="login-page">
      <section className="login-card" aria-labelledby="login-title">
        <a className="login-brand" href="/" aria-label="TaskOrbit home">
          <span className="brand-symbol" aria-hidden="true">
            T
          </span>
          <span>TaskOrbit</span>
        </a>

        <div className="login-heading">
          <p className="section-kicker">EMPLOYEE WORKSPACE</p>
          <h1 id="login-title">Welcome back</h1>
          <p>Sign in with your TaskOrbit account to continue.</p>
        </div>

        <LoginForm onLogin={onLogin} />

        <p className="login-security-note">
          Your sign-in is verified by the TaskOrbit backend.
        </p>
      </section>
      <p className="login-page-caption">TaskOrbit employee workspace</p>
    </main>
  );
}
