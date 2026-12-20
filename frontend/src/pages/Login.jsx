import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { homeFor, useAuth } from "../auth.jsx";
import { Alert } from "../components/ui.jsx";
import { api } from "../api.js";

export default function Login() {
  const { setUser } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    try {
      const u = await api("/auth/login", { method: "POST", body: { email, password } });
      setUser(u);
      nav(homeFor(u.role));
    } catch (e2) { setErr(e2.message); }
  };

  return (
    <div className="auth">
      <form className="card" onSubmit={submit}>
        <h1>RoleSync</h1>
        <p className="muted">Sign in to continue</p>
        <Alert>{err}</Alert>
        <label>Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
        <label>Password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required /></label>
        <button type="submit">Sign in</button>
        <p className="muted">No account? <Link to="/register">Create one</Link></p>
      </form>
    </div>
  );
}
