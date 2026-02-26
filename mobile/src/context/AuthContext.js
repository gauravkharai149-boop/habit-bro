import { createContext, useContext, useEffect, useMemo, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import api from "../lib/api";

const STORAGE_KEY = "habit_buddy_mobile_auth";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState({ user: null, token: null });
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const applyToken = (token) => {
    if (token) {
      api.defaults.headers.common.Authorization = `Bearer ${token}`;
    } else {
      delete api.defaults.headers.common.Authorization;
    }
  };

  const persist = async (next) => {
    setAuth(next);
    applyToken(next.token);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  const login = async ({ email, password }) => {
    setBusy(true);
    try {
      const { data } = await api.post("/auth/login", { email, password });
      await persist({ token: data.token, user: data.user });
      return data.user;
    } finally {
      setBusy(false);
    }
  };

  const register = async ({ name, email, password }) => {
    setBusy(true);
    try {
      const { data } = await api.post("/auth/register", { name, email, password });
      await persist({ token: data.token, user: data.user });
      return data.user;
    } finally {
      setBusy(false);
    }
  };

  const logout = async () => {
    setAuth({ user: null, token: null });
    applyToken(null);
    await AsyncStorage.removeItem(STORAGE_KEY);
  };

  useEffect(() => {
    const bootstrap = async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : { user: null, token: null };
        setAuth(parsed);
        applyToken(parsed.token);

        if (parsed.token) {
          const { data } = await api.get("/auth/me");
          const next = { token: parsed.token, user: data.user };
          setAuth(next);
          await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        }
      } catch {
        setAuth({ user: null, token: null });
        applyToken(null);
        await AsyncStorage.removeItem(STORAGE_KEY);
      } finally {
        setLoading(false);
      }
    };

    bootstrap();
  }, []);

  const value = useMemo(
    () => ({
      user: auth.user,
      token: auth.token,
      isAuthenticated: Boolean(auth.token),
      loading,
      busy,
      login,
      register,
      logout
    }),
    [auth, loading, busy]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
