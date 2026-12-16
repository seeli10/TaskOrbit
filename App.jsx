
import React, { useState } from "react";
import "./App.css";

function App() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");

  const handleLogin = (e) => {
    e.preventDefault();

    if (!username.trim() || !password.trim()) {
      setMessage("Please enter both username and password.");
      return;
    }

    setMessage(`Welcome to TaskOrbit, ${username}!`);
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
              }}
            />

            <span onClick={() => setShowPassword(!showPassword)}>
              {showPassword ? "Hide" : "Show"}
            </span>
          </div>

          <button type="submit">
            Login <span>→</span>
          </button>

          {message && (
            <div className="message">{message}</div>
          )}

        </form>

        <div className="bottom-text">
          © 2026 TaskOrbit | All Rights Reserved
        </div>

      </div>

    </div>
  );
}

export default App;
