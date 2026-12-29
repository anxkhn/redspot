import { useCallback, useMemo, useState } from "react";
import { AuthContext } from "./AuthContext";
import { API_BASE } from "../api";

function readAuth() {
  const saved = localStorage.getItem("redspot_auth");
  if (!saved) return null;
  try {
    return JSON.parse(saved);
  } catch {
    localStorage.removeItem("redspot_auth");
    return null;
  }
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(readAuth);

  const login = useCallback(async (email, password) => {
    const res = await fetch(`${API_BASE}/api/v1/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || "Login failed");
    }

    const data = await res.json();
    setAuth(data);
    localStorage.setItem("redspot_auth", JSON.stringify(data));
    return data;
  }, []);

  const register = useCallback(async (name, email, password) => {
    const res = await fetch(`${API_BASE}/api/v1/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || "Registration failed");
    }

    const data = await res.json();
    setAuth(data);
    localStorage.setItem("redspot_auth", JSON.stringify(data));
    return data;
  }, []);

  const logout = useCallback(() => {
    setAuth(null);
    localStorage.removeItem("redspot_auth");
  }, []);

  const value = useMemo(
    () => ({
      user: auth?.user ?? null,
      token: auth?.access_token ?? null,
      login,
      register,
      logout,
    }),
    [auth, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
