export default function LoginButton({ loading }) {
  return (
    <button className="login-submit" type="submit" disabled={loading}>
      {loading ? "Signing in..." : "Sign in"}
    </button>
  );
}
