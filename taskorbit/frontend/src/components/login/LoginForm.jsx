import { useEffect, useRef, useState } from "react";
import { AlertCircle, Eye, EyeOff, ShieldCheck, User, X } from "lucide-react";
import { login } from "../../services/authService.js";

const LOCAL_ADMIN_DEMO = {
  username: "admin-demo",
  password: "admin-demo1234",
};

export default function LoginForm({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [selectedRole, setSelectedRole] = useState("EMPLOYEE");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [invalidLoginToast, setInvalidLoginToast] = useState(false);
  const invalidToastTimer = useRef(null);

  useEffect(() => () => {
    if (invalidToastTimer.current) {
      window.clearTimeout(invalidToastTimer.current);
    }
  }, []);

  function dismissInvalidLoginToast() {
    if (invalidToastTimer.current) {
      window.clearTimeout(invalidToastTimer.current);
      invalidToastTimer.current = null;
    }
    setInvalidLoginToast(false);
  }

  function showInvalidLoginToast() {
    if (invalidToastTimer.current) {
      window.clearTimeout(invalidToastTimer.current);
    }
    setInvalidLoginToast(true);
    invalidToastTimer.current = window.setTimeout(() => {
      setInvalidLoginToast(false);
      invalidToastTimer.current = null;
    }, 4000);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (loading) return;

    const trimmedUsername = username.trim();
    if (!trimmedUsername || !password.trim()) {
      setErrorMessage("Please enter both username and password.");
      return;
    }

    setErrorMessage("");
    setLoading(true);
    try {
      if (
        import.meta.env.DEV &&
        selectedRole === "ADMIN" &&
        trimmedUsername === LOCAL_ADMIN_DEMO.username &&
        password === LOCAL_ADMIN_DEMO.password
      ) {
        onLogin({
          id: 1,
          username: LOCAL_ADMIN_DEMO.username,
          email: "admin-demo@local.test",
          role: "ADMIN",
          demoMode: true,
        });
        return;
      }

      const result = await login(trimmedUsername, password);
      const actualRole = result.role === "ADMIN" ? "ADMIN" : "EMPLOYEE";
      if (actualRole !== selectedRole) {
        setErrorMessage(
          `This account does not have ${selectedRole === "ADMIN" ? "Admin" : "Employee"} access.`,
        );
        return;
      }
      onLogin({
        id: Number.isInteger(result.id) ? result.id : undefined,
        username: result.username,
        email: typeof result.email === "string" ? result.email : result.username,
        role: actualRole,
      });
    } catch (error) {
      showInvalidLoginToast();
      console.error("Unable to sign in.", error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit} aria-busy={loading}>
      <fieldset>
        <legend className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
          Sign in as
        </legend>
        <div className="relative grid grid-cols-2 rounded-xl bg-slate-100 p-1">
          {[
            {
              role: "EMPLOYEE",
              label: "Employee",
              Icon: User,
            },
            {
              role: "ADMIN",
              label: "Admin",
              Icon: ShieldCheck,
            },
          ].map(({ role, label, Icon }) => {
            const active = selectedRole === role;
            return (
              <button
                key={role}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setSelectedRole(role);
                  setErrorMessage("");
                  dismissInvalidLoginToast();
                }}
                className={`relative z-10 inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm transition focus:outline-none focus:ring-0 ${
                  active
                    ? "bg-white text-slate-900 shadow-sm font-semibold"
                    : "text-slate-500 hover:text-slate-700 font-medium"
                }`}
              >
                <Icon size={16} aria-hidden="true" />
                {label}
              </button>
            );
          })}
        </div>
      </fieldset>
      <div>
        <label htmlFor="username" className="block text-sm font-medium text-slate-700">Email</label>
        <input
          autoComplete="username"
          autoCapitalize="none"
          id="username"
          name="username"
          onChange={(event) => {
            setUsername(event.target.value);
            setErrorMessage("");
            dismissInvalidLoginToast();
          }}
          className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm text-slate-900 shadow-sm focus:outline-none focus:ring-0 focus:border-blue-600 placeholder:text-slate-400"
          placeholder={selectedRole === "ADMIN" ? "admin@boosteredu.in" : "demo@example.com"}
          required
          value={username}
        />
      </div>

      <div>
        <label htmlFor="password" className="block text-sm font-medium text-slate-700">Password</label>
        <div className="relative mt-1.5">
          <input
            autoComplete="current-password"
            id="password"
            name="password"
            onChange={(event) => {
              setPassword(event.target.value);
              setErrorMessage("");
              dismissInvalidLoginToast();
            }}
            className="w-full rounded-xl border border-slate-300 px-3 py-2.5 pr-12 text-sm text-slate-900 shadow-sm focus:outline-none focus:ring-0 focus:border-blue-600 placeholder:text-slate-400"
            placeholder="Enter your password"
            required
            type={showPassword ? "text" : "password"}
            value={password}
          />
          <button
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
            className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-500 transition hover:text-blue-700"
            onClick={() => setShowPassword((visible) => !visible)}
            type="button"
          >
            {showPassword ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}
          </button>
        </div>
      </div>

      {selectedRole === "EMPLOYEE" && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => {
              setUsername("demo");
              setPassword("demo1234");
              setErrorMessage("");
            }}
            className="text-xs font-medium text-blue-700 hover:text-blue-800"
          >
            Fill employee demo credentials
          </button>
        </div>
      )}

      {import.meta.env.DEV && selectedRole === "ADMIN" && (
        <div className="space-y-1">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                setUsername(LOCAL_ADMIN_DEMO.username);
                setPassword(LOCAL_ADMIN_DEMO.password);
                setErrorMessage("");
              }}
              className="text-xs font-medium text-blue-700 hover:text-blue-800"
            >
              Fill local Admin demo credentials
            </button>
          </div>
          <p className="text-right text-xs text-amber-700">
            Local demo only; this sign-in does not authenticate with the backend.
          </p>
        </div>
      )}

      <button
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        disabled={loading}
        type="submit"
      >
        {loading ? (
          <>
            <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden="true" />
            Signing in
          </>
        ) : (
          selectedRole === "ADMIN" ? "Sign in as Admin" : "Sign in as Employee"
        )}
      </button>

      {errorMessage && (
        <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm text-rose-700" role="alert">
          {errorMessage}
        </p>
      )}

      {invalidLoginToast && (
        <div className="fixed left-1/2 top-5 z-50 -translate-x-1/2">
          <div
            role="alert"
            className="animate-in flex items-center gap-2.5 rounded-xl border border-red-200 bg-white px-4 py-3 text-red-700 shadow-lg"
          >
            <AlertCircle size={18} className="shrink-0" aria-hidden="true" />
            <span className="text-sm font-medium">Invalid username or password.</span>
            <button
              type="button"
              onClick={dismissInvalidLoginToast}
              className="ml-1 rounded-md p-1 text-red-500 transition hover:bg-red-50 hover:text-red-700"
              aria-label="Dismiss error"
            >
              <X size={15} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </form>
  );
}
