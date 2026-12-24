import { create } from "zustand";
import { authClient } from "@/lib/auth-client";
import type { Usuario } from "@/types/database";

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  image?: string | null;
  role?: string;
}

interface AuthState {
  user: AuthUser | null;
  profile: Usuario | null;
  loading: boolean;
  initialize: () => Promise<void>;
  signOut: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  profile: null,
  loading: true,

  initialize: async () => {
    try {
      const session = await authClient.getSession();
      const u = session.data?.user;
      if (!u) {
        set({ user: null, profile: null, loading: false });
        return;
      }

      const now = new Date().toISOString();
      set({
        user: u,
        profile: {
          id: u.id,
          email: u.email,
          nombre: u.name,
          foto_perfil: u.image ?? null,
          rol: u.role === "admin" ? "admin" : "usuario",
          creado_en: now,
          actualizado_en: now,
        },
        loading: false,
      });
    } catch {
      set({ user: null, profile: null, loading: false });
    }
  },

  signOut: async () => {
    await authClient.signOut();
    set({ user: null, profile: null });
  },
}));
