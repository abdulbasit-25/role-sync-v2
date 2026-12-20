import { useEffect, useState } from "react";
import { api } from "../../api.js";
import { Alert, StatusBadge } from "../../components/ui.jsx";

export default function Users() {
  const [users, setUsers] = useState([]);
  const [role, setRole] = useState("");
  const [err, setErr] = useState("");

  const load = () => api(`/admin/users?role=${role}`).then(setUsers).catch((e) => setErr(e.message));
  useEffect(() => { load(); }, [role]);

  const setStatus = async (id, status) => {
    setErr("");
    try { await api(`/admin/users/${id}/status`, { method: "PATCH", body: { status } }); load(); }
    catch (e) { setErr(e.message); }
  };

  return (
    <div className="stack">
      <div className="row between">
        <h2>Users</h2>
        <select className="liquid-glass" value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="">All roles</option><option value="job_seeker">Job seekers</option>
          <option value="recruiter">Recruiters</option><option value="admin">Admins</option>
        </select>
      </div>
      <Alert>{err}</Alert>
      <div className="card scroll">
        <table>
          <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Change status</th></tr></thead>
          <tbody>{users.map((u) => (
            <tr key={u.id}>
              <td>{u.name}</td><td>{u.email}</td><td>{u.role.replace("_", " ")}</td>
              <td><StatusBadge status={u.status} /></td>
              <td>{u.role === "admin" ? <span className="muted">—</span> : (
                <select className="liquid-glass" value={u.status} onChange={(e) => setStatus(u.id, e.target.value)}>
                  <option>active</option><option>suspended</option><option>banned</option>
                </select>)}
              </td>
            </tr>))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
