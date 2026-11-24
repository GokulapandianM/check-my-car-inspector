import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { authApi } from "@/lib/api/auth.api";
import type { AuthUser, LoginRequest } from "@/types/auth.types";
import type { ApiError } from "@/types/api.types";

export interface Inspector {
  id: string;
  name: string;
  email: string;
  role: AuthUser["role"];
}

function toInspector(user: AuthUser): Inspector {
  return { id: user.id, name: user.fullName, email: user.email, role: user.role };
}

interface InspectorAuthData {
  inspector: Inspector | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  hasHydrated: boolean;
}

interface InspectorAuthActions {
  login: (credentials: LoginRequest) => Promise<void>;
  logout: () => Promise<void>;
  // Runs once after the persisted store rehydrates on app load: if a token
  // exists, verifies it's still valid — and still an inspector account —
  // via GET /auth/me, so a stale/expired/role-changed session doesn't sit
  // around looking "authenticated" until the first real API call fails.
  initializeAuth: () => Promise<void>;
  setHasHydrated: (value: boolean) => void;
  setAccessToken: (token: string) => void;
  clearAuth: () => void;
}

export type InspectorAuthState = InspectorAuthData & InspectorAuthActions;

const initialData: InspectorAuthData = {
  inspector: null,
  accessToken: null,
  refreshToken: null,
  isAuthenticated: false,
  isLoading: false,
  hasHydrated: false,
};

const noopStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
};

export const useAuthStore = create<InspectorAuthState>()(
  persist(
    (set, get) => ({
      ...initialData,

      login: async (credentials) => {
        set({ isLoading: true });
        try {
          const { user, tokens } = await authApi.login(credentials);
          // The backend's /auth/login accepts any valid credentials
          // regardless of role — there's no separate inspector login route —
          // so the role gate has to happen here, before anything persists.
          if (user.role !== "inspector") {
            throw new Error("This account is not an inspector account");
          }
          set({
            inspector: toInspector(user),
            accessToken: tokens.accessToken,
            refreshToken: tokens.refreshToken,
            isAuthenticated: true,
          });
        } finally {
          set({ isLoading: false });
        }
      },

      logout: async () => {
        try {
          await authApi.logout();
        } catch {
          // Already logging out regardless — a failed revoke call
          // server-side shouldn't trap the inspector in a stuck session.
        }
        get().clearAuth();
      },

      initializeAuth: async () => {
        if (!get().accessToken) return;
        try {
          const { user } = await authApi.me();
          if (user.role !== "inspector") {
            get().clearAuth();
            return;
          }
          set({ inspector: toInspector(user), isAuthenticated: true });
        } catch (err) {
          // Only a real 401 (surviving the client's own refresh-and-retry)
          // means the session is actually invalid. A network blip or 5xx
          // means the backend is unreachable right now — keep the session,
          // since a field inspector losing signal shouldn't be logged out.
          const statusCode = (err as unknown as ApiError)?.statusCode;
          if (statusCode === 401) {
            get().clearAuth();
          }
        }
      },

      setHasHydrated: (value) => set({ hasHydrated: value }),
      setAccessToken: (token) => set({ accessToken: token }),

      clearAuth: () =>
        set({ inspector: null, accessToken: null, refreshToken: null, isAuthenticated: false }),
    }),
    {
      name: "inspector-auth-storage",
      storage: createJSONStorage(() =>
        typeof window !== "undefined" ? window.localStorage : noopStorage
      ),
      partialize: (state) => ({
        inspector: state.inspector,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        isAuthenticated: state.isAuthenticated,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
        void state?.initializeAuth();
      },
    }
  )
);
