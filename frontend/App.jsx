const { useState } = React;

function App() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!username.trim() || !password.trim()) {
      setIsError(true);
      setMessage("Please enter both username and password.");
      return;
    }

    setLoading(true);
    setMessage("");
    setIsError(false);

    try {
      const response = await fetch("http://localhost:8080/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: username.trim(),
          password,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setIsError(true);
        setMessage(data.message || "Invalid username or password.");
        return;
      }

      setIsError(false);
      setMessage(`Welcome to TaskOrbit, ${data.username || username.trim()}!`);
    } catch {
      setIsError(true);
      setMessage("Unable to reach the server. Please make sure the backend is running.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="particle-field">
        {Array.from({ length: 24 }).map((_, i) => (
          <span
            key={i}
            className={`particle particle-${i % 6}`}
          />
        ))}
      </div>

      <div className="login-card">
        <div className="logo-icon">✦</div>

        <h1>TaskOrbit</h1>

        <p className="subtitle">
          Your workspace. Your productivity.
        </p>

        <form onSubmit={handleLogin}>
          <label>Username</label>

          <input
            type="text"
            placeholder="Enter your username"
            value={username}
            onChange={(e) => {
              setUsername(e.target.value);
              setMessage("");
              setIsError(false);
            }}
          />

          <label>Password</label>

          <div className="password-box">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setMessage("");
                setIsError(false);
              }}
            />

            <span onClick={() => setShowPassword(!showPassword)}>
              {showPassword ? "Hide" : "Show"}
            </span>
          </div>

          <button type="submit" disabled={loading}>
            {loading ? "Logging in..." : "Login"} <span>→</span>
          </button>

          {message && (
            <div className={`message${isError ? " error" : ""}`}>{message}</div>
          )}
        </form>

        <div className="bottom-text">
          © 2026 TaskOrbit | All Rights Reserved
        </div>
      </div>
    </div>
  );
}

