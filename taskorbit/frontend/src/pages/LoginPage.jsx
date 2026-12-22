import LoginForm from "../components/login/LoginForm.jsx";

export default function LoginPage({ onLogin }) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-5 py-12">
      <section
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white px-6 py-8 shadow-xl shadow-slate-900/5 sm:px-9"
        aria-labelledby="login-title"
      >
        <a className="mb-8 flex items-center justify-center gap-2.5" href="/" aria-label="TaskOrbit home">
          <span className="grid size-9 place-items-center rounded-xl bg-blue-600 text-sm font-bold text-white">
            T
          </span>
          <span className="text-lg font-bold tracking-tight text-slate-900">TaskOrbit</span>
        </a>

        <div className="mb-7 text-center">
          <p className="mb-2 text-[10px] font-semibold tracking-[0.14em] text-blue-600">EMPLOYEE WORKSPACE</p>
          <h1 id="login-title" className="text-2xl font-bold tracking-tight text-slate-900">Welcome back</h1>
          <p className="mt-2 text-sm text-slate-500">Sign in with your TaskOrbit account to continue.</p>
        </div>

        <LoginForm onLogin={onLogin} />

        <p className="mt-6 border-t border-slate-100 pt-4 text-center text-xs text-slate-400">
          Your sign-in is verified by the TaskOrbit backend.
        </p>
      </section>
      <p className="mt-6 text-xs text-slate-400">TaskOrbit employee workspace</p>
    </main>
  );
}
