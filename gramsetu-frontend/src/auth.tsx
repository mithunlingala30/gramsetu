import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { api, setUnauthorizedHandler, tokenStore, type Role, type User } from "./api";
import { Loading } from "./ui";

type AuthState = {
  user: User | null;
  ready: boolean; // false while we restore the session on first load
  login: (identifier: string, password: string, role: Role) => Promise<User>;
  register: (name: string, identifier: string, password: string, village: string) => Promise<User>;
  logout: () => void;
};

const Ctx = createContext<AuthState | null>(null);

export const homeFor = (role: Role) => (role === "admin" ? "/admin" : role === "officer" ? "/officer" : "/queries");

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  const logout = useCallback(() => {
    tokenStore.clear();
    setUser(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(logout);
    if (!tokenStore.get()) {
      setReady(true);
      return;
    }
    api
      .me()
      .then((r) => setUser(r.user))
      .catch(() => tokenStore.clear())
      .finally(() => setReady(true));
  }, [logout]);

  const value = useMemo<AuthState>(
    () => ({
      user,
      ready,
      logout,
      login: async (identifier, password, role) => {
        const r = await api.login({ identifier, password, role });
        tokenStore.set(r.token);
        setUser(r.user);
        return r.user;
      },
      register: async (name, identifier, password, village) => {
        const r = await api.register({ name, identifier, password, village });
        tokenStore.set(r.token);
        setUser(r.user);
        return r.user;
      },
    }),
    [user, ready, logout],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useAuth must be used inside <AuthProvider>");
  return v;
}

/** Only lets the listed roles in. Guests go to /login (and come back after); wrong roles go to their own home. */
export function RequireRole({ roles, children }: { roles: Role[]; children: ReactNode }) {
  const { user, ready } = useAuth();
  const location = useLocation();
  if (!ready) return <Loading text="Checking your session…" />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (!roles.includes(user.role)) return <Navigate to={homeFor(user.role)} replace />;
  return <>{children}</>;
}
