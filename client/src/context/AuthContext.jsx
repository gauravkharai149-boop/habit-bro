import { createContext, useContext, useEffect, useMemo, useState } from "react";
import api from "../lib/api";
import getApiErrorMessage from "../lib/getApiErrorMessage";

const AuthContext = createContext(null);

const STORAGE_KEY = "habit_buddy_auth";

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : { user: null, token: null };
    } catch {
      return { user: null, token: null };
    }
  });
  const [loading, setLoading] = useState(false);
  const [initializing, setInitializing] = useState(true);

  const persist = (next) => {
    setAuth(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  const login = async ({ email, password }) => {
    setLoading(true);
    try {
      const { data } = await api.post("/auth/login", { email, password });
      const next = {
        token: data.token,
        user: data.user
      };
      persist(next);
      return next.user;
    } catch (error) {
      throw new Error(getApiErrorMessage(error, "Login failed."));
    } finally {
      setLoading(false);
    }
  };

  const register = async ({ name, email, password }) => {
    setLoading(true);
    try {
      const { data } = await api.post("/auth/register", { name, email, password });
      const next = {
        token: data.token,
        user: data.user
      };
      persist(next);
      return next.user;
    } catch (error) {
      throw new Error(getApiErrorMessage(error, "Registration failed."));
    } finally {
      setLoading(false);
    }
  };

  const googleLogin = async (credential) => {
    setLoading(true);
    try {
      const { data } = await api.post("/auth/google", { credential });
      const next = {
        token: data.token,
        user: data.user
      };
      persist(next);
      return next.user;
    } catch (error) {
      throw new Error(getApiErrorMessage(error, "Google login failed."));
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    const next = { user: null, token: null };
    setAuth(next);
    localStorage.removeItem(STORAGE_KEY);
  };

  const setUser = (user) => {
    if (!auth.token) return;
    persist({
      token: auth.token,
      user
    });
  };

  const uploadProfileImage = async (file) => {
    if (!auth.token) {
      throw new Error("You must be logged in.");
    }

    const formData = new FormData();
    formData.append("profileImage", file);

    try {
      const { data } = await api.put("/user/upload-avatar", formData, {
        headers: {
          "Content-Type": "multipart/form-data"
        }
      });
      setUser(data.user);
      return data.user;
    } catch (error) {
      throw new Error(getApiErrorMessage(error, "Could not upload profile image."));
    }
  };

  const removeProfileImage = async () => {
    if (!auth.token) {
      throw new Error("You must be logged in.");
    }

    try {
      const { data } = await api.delete("/user/upload-avatar");
      setUser(data.user);
      return data.user;
    } catch (error) {
      throw new Error(getApiErrorMessage(error, "Could not remove profile image."));
    }
  };

  const updateProfileName = async (name) => {
    if (!auth.token) {
      throw new Error("You must be logged in.");
    }

    try {
      const { data } = await api.put("/user/update", { name });
      setUser(data.user);
      return data.user;
    } catch (error) {
      throw new Error(getApiErrorMessage(error, "Could not update name."));
    }
  };

  useEffect(() => {
    const bootstrapUser = async () => {
      if (!auth.token) {
        setInitializing(false);
        return;
      }
      try {
        const { data } = await api.get("/auth/me");
        const next = {
          token: auth.token,
          user: data.user
        };
        persist(next);
      } catch {
        logout();
      } finally {
        setInitializing(false);
      }
    };
    bootstrapUser();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const value = useMemo(
    () => ({
      user: auth.user,
      token: auth.token,
      isAuthenticated: Boolean(auth.token),
      loading,
      initializing,
      login,
      register,
      googleLogin,
      updateProfileName,
      uploadProfileImage,
      removeProfileImage,
      setUser,
      logout
    }),
    [auth, loading, initializing]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
}
