import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api.js";
import { homeFor, useAuth } from "../auth.jsx";
import { Alert } from "../components/ui.jsx";

export default function Register() {
  const { setUser } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ name: "", email: "", password: "", role: "job_seeker" });
  const [err, setErr] = useState("");
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    try {
      const u = await api("/auth/register", { method: "POST", body: f });
      setUser(u);
      nav(homeFor(u.role));
    } catch (e2) { setErr(e2.message); }
  };

  return (
    <div className="auth">
      <form className="card" onSubmit={submit}>
        <h1>Create account</h1>
        <Alert>{err}</Alert>
        <label>Full name<input value={f.name} onChange={set("name")} required minLength={2} /></label>
        <label>Email<input type="email" value={f.email} onChange={set("email")} required /></label>
        <label>Password (min 8 characters)<input type="password" value={f.password} onChange={set("password")} required minLength={8} /></label>
        <label>I am a
          <select value={f.role} onChange={set("role")}>
            <option value="job_seeker">Job seeker</option>
            <option value="recruiter">Recruiter</option>
          </select>
        </label>
        <button type="submit">Create account</button>
        <p className="muted">Already registered? <Link to="/login">Sign in</Link></p>
      </form>
    </div>
  );
}
