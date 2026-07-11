import { create } from "zustand";
import { api } from "@/lib/api";

export interface AuthUser {
  id: string;
  email: string;
  role: string;
}

interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: { email: string; password: string }) => Promise<void>;
  logout: () => Promise<void>;
  refreshToken: () => Promise<void>;
  updateUser: (partial: Partial<AuthUser>) => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  accessToken: null,
  isAuthenticated: false,
  isLoading: false,

  login: async ({ email, password }) => {
    set({ isLoading: true });
    try {
      const res = await api.post("/auth/login", { email, password });
      const payload = res.data as {
        success: boolean;
        data?: { accessToken?: string; user?: AuthUser };
      };
      const token = payload.data?.accessToken;
      const user = payload.data?.user;
      if (!token || !user?.id) {
        throw new Error("Login failed");
      }
      if (typeof window !== "undefined") {
        window.localStorage.setItem("rv_access_token", token);
      }
      set({
        accessToken: token,
        user,
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (err) {
      set({ isLoading: false });
      throw err;
    }
  },

  logout: async () => {
    try {
      await api.post("/auth/logout");
    } catch {
      /* network errors ignored */
    }
    if (typeof window !== "undefined") {
      window.localStorage.removeItem("rv_access_token");
    }
    set({ user: null, accessToken: null, isAuthenticated: false });
  },

  refreshToken: async () => {
    const res = await api.post("/auth/refresh");
    const payload = res.data as { success: boolean; data?: { accessToken?: string } };
    const token = payload.data?.accessToken;
    if (!token) {
      throw new Error("Refresh failed");
    }
    if (typeof window !== "undefined") {
      window.localStorage.setItem("rv_access_token", token);
    }
    set({ accessToken: token, isAuthenticated: true });
  },

  updateUser: (partial) => {
    const current = get().user;
    if (!current) return;
    set({ user: { ...current, ...partial } });
  },
}));
