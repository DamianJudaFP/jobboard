"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
import { api } from "@/lib/api";
import type { IUser, IAuthResponse, IRegister, ILogin } from "@jobboard/shared-types";

interface AuthContextType {
  user: IUser | null;
  loading: boolean;
  login: (data: ILogin) => Promise<void>;
  register: (data: IRegister) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<IUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      api
        .get<IUser>("/auth/me")
        .then(setUser)
        .catch(() => {
          localStorage.removeItem("token");
          document.cookie = "token=; path=/; max-age=0";
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = useCallback(async (data: ILogin) => {
    const res = await api.post<IAuthResponse>("/auth/login", data);
    localStorage.setItem("token", res.accessToken);
    document.cookie = `token=${res.accessToken}; path=/; max-age=${7 * 24 * 60 * 60}`;
    setUser(res.user);
  }, []);

  const register = useCallback(async (data: IRegister) => {
    const res = await api.post<IAuthResponse>("/auth/register", data);
    localStorage.setItem("token", res.accessToken);
    document.cookie = `token=${res.accessToken}; path=/; max-age=${7 * 24 * 60 * 60}`;
    setUser(res.user);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    document.cookie = "token=; path=/; max-age=0";
    setUser(null);
    window.location.href = "/";
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
