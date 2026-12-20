import { createContext, useContext, useEffect, useState } from "react";
import { api } from "./api.js";

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api("/auth/me").then(setUser).catch(() => setUser(null)).finally(() => setLoading(false));
  }, []);

  const login = async (email, password) => setUser(await api("/auth/login", { method: "POST", body: { email, password } }));
  const register = async (data) => setUser(await api("/auth/register", { method: "POST", body: data }));
  const logout = async () => { await api("/auth/logout", { method: "POST" }).catch(() => {}); setUser(null); };

  return <Ctx.Provider value={{ user, setUser, loading, login, register, logout }}>{children}</Ctx.Provider>;
}

export const homeFor = (role) =>
  role === "admin" ? "/admin" : role === "recruiter" ? "/recruiter/jobs" : "/seeker/profile";
