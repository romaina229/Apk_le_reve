import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { PropsWithChildren } from "react";
import { isUnauthorizedError } from "@/services/api/client";
import { authService } from "@/services/auth/auth-service";
import type { AuthUser } from "@/services/auth/auth-service";
import { subscribeToUnauthorized } from "@/services/auth/session-events";
import { tokenStorage } from "@/services/auth/token-storage";

interface SignUpPayload { username: string; email: string; full_name: string | null; password: string; password_confirmation: string }

interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  /** Renseigné si la session n'a pas pu être vérifiée à cause du réseau (le jeton est conservé). */
  sessionError: string | null;
  signIn: (identifier: string, password: string) => Promise<void>;
  signUp: (payload: SignUpPayload) => Promise<void>;
  signOut: () => Promise<void>;
  retrySession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [sessionError, setSessionError] = useState<string | null>(null);

  useEffect(() => subscribeToUnauthorized(() => setUser(null)), []);

  const restoreSession = useCallback(async () => {
    setSessionError(null);
    try {
      const token = await tokenStorage.get();
      if (!token) return;
      const currentUser = await authService.me();
      setUser(currentUser);
    } catch (error) {
      if (isUnauthorizedError(error)) {
        // Le serveur a refusé le jeton : la session est réellement expirée.
        await tokenStorage.clear();
        setUser(null);
      } else {
        // Réseau coupé, timeout ou serveur en démarrage : on GARDE le jeton.
        setSessionError("Connexion au serveur impossible. Vérifiez votre réseau puis réessayez.");
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    const restore = async () => {
      try {
        const token = await tokenStorage.get();
        if (!token) return;

        const currentUser = await authService.me();
        if (!cancelled) setUser(currentUser);
      } catch (error) {
        if (cancelled) return;

        if (isUnauthorizedError(error)) {
          await tokenStorage.clear();
          setUser(null);
        } else {
          setSessionError("Connexion au serveur impossible. Vérifiez votre réseau puis réessayez.");
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    void restore();

    return () => {
      cancelled = true;
    };
  }, []);

  const retrySession = useCallback(async () => {
    setIsLoading(true);
    await restoreSession();
  }, [restoreSession]);

  const signIn = useCallback(async (identifier: string, password: string) => {
    const currentUser = await authService.login(identifier, password);
    setSessionError(null);
    setUser(currentUser);
  }, []);

  const signUp = useCallback(async (payload: SignUpPayload) => {
    const currentUser = await authService.register(payload);
    setSessionError(null);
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
    user, isLoading, isAuthenticated: Boolean(user), sessionError, signIn, signUp, signOut, retrySession,
  }), [user, isLoading, sessionError, signIn, signUp, signOut, retrySession]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth doit être utilisé dans AuthProvider.");
  return context;
}
