import { createContext, useContext, useEffect, useMemo, useState } from "react";
import apiClient from "../api/client";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("ims_token");

  const login = async (email, password) => {
    const response = await apiClient.post("/auth/login", { email, password });
    const { token: authToken, user: loggedInUser } = response.data.data;
    localStorage.setItem("ims_token", authToken);
    setUser(loggedInUser);
  };

  const register = async (payload) => {
    const response = await apiClient.post("/auth/register", payload);
    const { token: authToken, user: registeredUser } = response.data.data;
    localStorage.setItem("ims_token", authToken);
    setUser(registeredUser);
  };

  const logout = () => {
    localStorage.removeItem("ims_token");
    setUser(null);
  };

  const fetchCurrentUser = async () => {
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const response = await apiClient.get("/auth/me");
      setUser(response.data.data.user);
    } catch (error) {
      logout();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCurrentUser();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const value = useMemo(
    () => ({ user, token, loading, login, register, logout }),
    [user, token, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
};
