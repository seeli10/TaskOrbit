import { useState } from "react";
import { login } from "../../services/authService.js";

export default function LoginForm({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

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
      const result = await login(trimmedUsername, password);
      onLogin({ username: result.username });
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to sign in. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit} aria-busy={loading}>
      <div>
        <label htmlFor="username" className="block text-sm font-medium text-slate-700">Username</label>
        <input
          autoComplete="username"
          autoCapitalize="none"
          id="username"
          name="username"
          onChange={(event) => {
            setUsername(event.target.value);
            setErrorMessage("");
          }}
          className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 shadow-sm outline-none placeholder:text-slate-400 focus:border-blue-500 focus:ring-3 focus:ring-blue-100"
          placeholder="Enter your username"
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
            }}
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 pr-14 text-sm text-slate-900 shadow-sm outline-none placeholder:text-slate-400 focus:border-blue-500 focus:ring-3 focus:ring-blue-100"
            placeholder="Enter your password"
            required
            type={showPassword ? "text" : "password"}
            value={password}
          />
          <button
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
            className="absolute inset-y-0 right-0 px-3 text-xs font-medium text-slate-500 hover:text-blue-700"
            onClick={() => setShowPassword((visible) => !visible)}
            type="button"
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>
      </div>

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
          "Sign in"
        )}
      </button>

      {errorMessage && (
        <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm text-rose-700" role="alert">
          {errorMessage}
        </p>
      )}
    </form>
  );
}
