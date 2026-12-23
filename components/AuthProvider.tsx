"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { ApiEnvelope, api, AuthUser, TOKEN_KEY } from "@/lib/api";

type AuthContextValue = {
  user: AuthUser | null;
  isLoading: boolean;
  setAuthenticatedUser: (token: string, user: AuthUser) => void;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = window.localStorage.getItem(TOKEN_KEY);
    if (!token) {
      void Promise.resolve().then(() => setIsLoading(false));
      return;
    }

    api
      .get<ApiEnvelope<AuthUser>>("/api/auth/me", {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then(({ data }) => setUser(data.data))
      .catch(() => {
        window.localStorage.removeItem(TOKEN_KEY);
        setUser(null);
      })
      .finally(() => setIsLoading(false));
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading,
      setAuthenticatedUser: (token, nextUser) => {
        window.localStorage.setItem(TOKEN_KEY, token);
        setUser(nextUser);
      },
      logout: () => {
        window.localStorage.removeItem(TOKEN_KEY);
        setUser(null);
      },
    }),
    [user, isLoading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
