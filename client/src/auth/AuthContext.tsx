import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { api, type Stage, type User } from "../api";

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (token: string, password: string) => Promise<void>;
  chooseStage: (stage: Stage) => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .me()
      .then((data) => setUser(data.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  async function login(email: string, password: string) {
    const data = await api.login({ email, password });
    setUser(data.user);
  }

  async function register(name: string, email: string, password: string) {
    const data = await api.register({ name, email, password });
    setUser(data.user);
  }

  async function resetPassword(token: string, password: string) {
    const data = await api.resetPassword(token, password);
    setUser(data.user);
  }

  async function chooseStage(stage: Stage) {
    const data = await api.updateMe({ startStage: stage });
    setUser(data.user);
  }

  async function logout() {
    await api.logout();
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, resetPassword, chooseStage }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}