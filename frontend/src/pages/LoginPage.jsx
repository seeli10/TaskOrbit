import LoginForm from "../components/login/LoginForm.jsx";
import "../styles/login.css";

export default function LoginPage() {
  return (
    <main className="login-page">
      <section className="login-card" aria-labelledby="login-title">
        <div className="brand-mark" aria-hidden="true">
          T
        </div>
        <p className="eyebrow">TASKORBIT WORKSPACE</p>
        <h1 id="login-title">Welcome back</h1>
        <p className="login-intro">Sign in with your account to continue.</p>
        <LoginForm />
        <p className="login-footer">Secure access to your TaskOrbit workspace</p>
      </section>
    </main>
  );
}
