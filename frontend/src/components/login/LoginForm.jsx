import { useState } from "react";
import { login } from "../../services/authService.js";
import LoginButton from "./LoginButton.jsx";
import LoginInput from "./LoginInput.jsx";

export default function LoginForm() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);

  async function handleSubmit(event) {
    event.preventDefault();
    if (loading) return;
    setFeedback(null);

    if (!username.trim() || !password.trim()) {
      setFeedback({
        type: "error",
        message: "Please enter both username and password.",
      });
      return;
    }

    setLoading(true);
    try {
      const result = await login(username.trim(), password);
      setFeedback({
        type: "success",
        message: `${result.message}. Welcome, ${result.username || username.trim()}!`,
      });
    } catch (error) {
      setFeedback({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "Unable to sign in. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      className="login-form"
      onSubmit={handleSubmit}
      noValidate
      aria-busy={loading}
    >
      <LoginInput
        id="username"
        label="Username"
        value={username}
        onChange={(event) => {
          setUsername(event.target.value);
          setFeedback(null);
        }}
        placeholder="Enter your username"
        autoComplete="username"
      />

      <LoginInput
        id="password"
        label="Password"
        type={showPassword ? "text" : "password"}
        value={password}
        onChange={(event) => {
          setPassword(event.target.value);
          setFeedback(null);
        }}
        placeholder="Enter your password"
        autoComplete="current-password"
        inputClassName="password-input"
      >
        <button
          className="password-toggle"
          type="button"
          onClick={() => setShowPassword((visible) => !visible)}
          aria-label={showPassword ? "Hide password" : "Show password"}
          aria-pressed={showPassword}
        >
          {showPassword ? "Hide" : "Show"}
        </button>
      </LoginInput>

      <LoginButton loading={loading} />

      {feedback && (
        <p
          className={`login-feedback ${feedback.type}`}
          role={feedback.type === "error" ? "alert" : "status"}
        >
          {feedback.message}
        </p>
      )}
    </form>
  );
}
