// src/store/Shared/Store.js
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

// Normalize any API payload -> session object we persist
function defaultExtractor(input) {
  const d = input && input.data ? input.data : input || {};
  const accessToken = d.accessToken ?? d.token ?? null;

  const roles = Array.isArray(d.roles)
    ? d.roles
    : typeof d.roles === "string"
    ? d.roles
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean)
    : [];

  const departments = Array.isArray(d.departments)
    ? d.departments.map(String)
    : typeof d.departments === "string"
    ? d.departments
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean)
    : [];

  return {
    accessToken,
    accessExpires: d.accessExpires ?? null,
    roles,
    departments,
    user: d.user ?? null,
  };
}

export const useAuthStore = create(
  persist(
    (set, get) => ({
      // ---- persisted session ----
      accessToken: null,
      accessExpires: null,
      roles: [],
      departments: [],
      user: null,

      // ---- volatile ----
      error: null,

      // ---- derived ----
      isAuthenticated: () => {
        const { accessToken, accessExpires } = get();
        if (!accessToken) return false;
        if (!accessExpires) return true;
        return new Date(accessExpires).getTime() > Date.now();
      },

      // ---- helpers ----
      setSession: (session = {}) => {
        set((s) => ({
          accessToken: session.accessToken ?? s.accessToken,
          accessExpires: session.accessExpires ?? s.accessExpires,
          roles: session.roles ?? s.roles,
          departments: session.departments ?? s.departments,
          user: session.user ?? s.user,
          error: null,
        }));
      },

      clearSession: () =>
        set({
          accessToken: null,
          accessExpires: null,
          roles: [],
          departments: [],
          user: null,
          error: null,
        }),

      logout: () => get().clearSession(),

      setError: (msg) => set({ error: msg ?? null }),
      clearError: () => set({ error: null }),

      applyFromApi: (payload, extractor) => {
        const sess = (extractor || defaultExtractor)(payload);
        get().setSession(sess);
      },

      // selectors
      hasRole: (role) => (get().roles || []).includes(role),
      hasAnyRole: (list = []) =>
        list.some((r) => (get().roles || []).includes(r)),
      hasDepartment: (dept) => (get().departments || []).includes(String(dept)),
      hasAnyDepartment: (depts = []) =>
        depts.some((d) => (get().departments || []).includes(String(d))),
    }),
    {
      name: "auth-storage",
      storage: createJSONStorage(() => localStorage),
      version: 2,
      partialize: (s) => ({
        accessToken: s.accessToken,
        accessExpires: s.accessExpires,
        roles: s.roles,
        departments: s.departments,
        user: s.user,
      }),
    }
  )
);
