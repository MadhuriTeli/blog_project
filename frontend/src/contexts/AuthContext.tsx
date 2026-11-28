import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { api, tokenStore, type User } from "../services/api";

type AuthContextValue = { user: User | null; ready: boolean; refresh: () => Promise<void>; logout: () => void };
const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const refresh = async () => {
    if (!tokenStore.get()) { setUser(null); return; }
    try { setUser(await api<User>("/users/me")); }
    catch { tokenStore.clear(); setUser(null); }
  };
  useEffect(() => { void refresh().finally(() => setReady(true)); }, []);
  const logout = () => { tokenStore.clear(); setUser(null); };
  return <AuthContext.Provider value={{ user, ready, refresh, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used within AuthProvider");
  return value;
}
