import LoginForm from "../components/login/LoginForm.jsx";
import Logo from "../components/Logo.jsx";

export default function LoginPage({ onLogin }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-md">
        <section className="w-full rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <a className="mb-8 flex items-center gap-3" href="/" aria-label="TaskOrbit home">
            <Logo className="h-8 w-8" />
            <span>
              <span className="block text-base font-bold text-slate-900">TaskOrbit</span>
            </span>
          </a>
          <div className="mb-7">
            <p className="mb-2 text-[10px] font-semibold tracking-[0.14em] text-blue-600">TASKORBIT WORKSPACE</p>
            <h2 id="login-title" className="text-2xl font-bold tracking-tight text-slate-900">Welcome back</h2>
            <p className="mt-2 text-sm text-slate-500">Sign in to continue to your team workspace.</p>
          </div>
          <LoginForm onLogin={onLogin} />
        </section>
        <p className="mt-4 text-center text-xs text-slate-500">
          © 2026 TaskOrbit
        </p>
      </div>
    </main>
  );
}
