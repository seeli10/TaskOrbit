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
    <form className="login-form" onSubmit={handleSubmit} aria-busy={loading}>
      <div className="form-field">
        <label htmlFor="username">Username</label>
        <input
          autoComplete="username"
          autoCapitalize="none"
          id="username"
          name="username"
          onChange={(event) => {
            setUsername(event.target.value);
            setErrorMessage("");
          }}
          placeholder="Enter your username"
          required
          value={username}
        />
      </div>

      <div className="form-field">
        <label htmlFor="password">Password</label>
        <div className="password-field">
          <input
            autoComplete="current-password"
            id="password"
            name="password"
            onChange={(event) => {
              setPassword(event.target.value);
              setErrorMessage("");
            }}
            placeholder="Enter your password"
            required
            type={showPassword ? "text" : "password"}
            value={password}
          />
          <button
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
            className="password-toggle"
            onClick={() => setShowPassword((visible) => !visible)}
            type="button"
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>
      </div>

      <button className="primary-button login-submit" disabled={loading} type="submit">
        {loading ? (
          <>
            <span className="button-spinner" aria-hidden="true" />
            Signing in
          </>
        ) : (
          "Sign in"
        )}
      </button>

      {errorMessage && (
        <p className="form-error" role="alert">
          {errorMessage}
        </p>
      )}
    </form>
  );
}
