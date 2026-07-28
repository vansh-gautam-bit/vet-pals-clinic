import { useNavigate } from "@tanstack/react-router";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { clearToken, getToken, onUnauthorized, setToken } from "./api/client";
import { authService } from "./api/services";

interface AuthContextValue {
  token: string | null;
  ready: boolean;
  isAuthenticated: boolean;
  user: Record<string, unknown> | null;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setTokenState] = useState<string | null>(null);
  const [user, setUser] = useState<Record<string, unknown> | null>(null);
  const [ready, setReady] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    setTokenState(getToken());
    setReady(true);
  }, []);

  const logout = useCallback(() => {
    clearToken();
    setTokenState(null);
    setUser(null);
    navigate({ to: "/login", replace: true });
  }, [navigate]);

  useEffect(() => {
    onUnauthorized.handler = () => {
      setTokenState(null);
      setUser(null);
    };
    return () => {
      onUnauthorized.handler = null;
    };
  }, []);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    authService
      .userContext()
      .then((data) => {
        if (!cancelled) setUser(data);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [token]);

  const login = useCallback(async (username: string, password: string) => {
    const data = await authService.login(username, password);
    const accessToken =
      (typeof data.access_token === "string" && data.access_token) ||
      (typeof data.token === "string" && data.token) ||
      null;
    if (!accessToken) {
      throw new Error("Login succeeded but no access token was returned by the server.");
    }
    setToken(accessToken);
    setTokenState(accessToken);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ token, ready, isAuthenticated: Boolean(token), user, login, logout }),
    [token, ready, user, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
