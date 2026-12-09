import { createContext, PropsWithChildren, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { authService, AuthUser } from "@/services/auth/auth-service";
import { tokenStorage } from "@/services/auth/token-storage";

interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  signIn: (identifier: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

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
    // Le service login retourne l'utilisateur après que le jeton a été stocké.
    setUser(currentUser);
  }, []);

  const signOut = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      await tokenStorage.clear();
      setUser(null);
    }
  }, []);

  const value = useMemo<AuthContextValue>(() => ({
    user, isLoading, isAuthenticated: Boolean(user), signIn, signOut,
  }), [user, isLoading, signIn, signOut]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth doit être utilisé dans AuthProvider.");
  return context;
}
