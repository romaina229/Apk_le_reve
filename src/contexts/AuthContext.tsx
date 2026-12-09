import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { PropsWithChildren } from "react";
import { authService } from "@/services/auth/auth-service";
import type { AuthUser } from "@/services/auth/auth-service";
import { subscribeToUnauthorized } from "@/services/auth/session-events";
import { tokenStorage } from "@/services/auth/token-storage";

interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  signIn: (identifier: string, password: string) => Promise<void>;
  signUp: (payload: { username: string; email: string; full_name: string | null; password: string; password_confirmation: string }) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => subscribeToUnauthorized(() => setUser(null)), []);

  useEffect(() => {
    let active = true;
    async function restoreSession() {
      try {
        const token = await tokenStorage.get();
        if (!token) return;
        const currentUser = await authService.me();
        if (active) setUser(currentUser);
      } catch {
        await tokenStorage.clear();
        if (active) setUser(null);
      } finally {
        if (active) setIsLoading(false);
      }
    }
    void restoreSession();
    return () => { active = false; };
  }, []);

  const signIn = useCallback(async (identifier: string, password: string) => {
    const currentUser = await authService.login(identifier, password);
    setUser(currentUser);
  }, []);

  const signUp = useCallback(async (payload: { username: string; email: string; full_name: string | null; password: string; password_confirmation: string }) => {
    const currentUser = await authService.register(payload);
    setUser(currentUser);
  }, []);

  const signOut = useCallback(async () => {
    try {
      await authService.logout();
    } catch {
      // La fermeture locale doit rester possible même sans réseau.
    } finally {
      await tokenStorage.clear();
      setUser(null);
    }
  }, []);

  const value = useMemo<AuthContextValue>(() => ({
    user, isLoading, isAuthenticated: Boolean(user), signIn, signUp, signOut,
  }), [user, isLoading, signIn, signUp, signOut]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth doit être utilisé dans AuthProvider.");
  return context;
}
