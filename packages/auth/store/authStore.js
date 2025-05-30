import { create } from "zustand";
import Cookies from "js-cookie";
import { apiService } from "auth/services/apiService";

const useAuthStore = create((set, get) => ({
  user: null,
  token: null,
  isHydrated: false,
  count: 0,
  increment: () => set((state) => ({ count: state.count + 1 })),
  hydrate: async () => {
    try {
      const token = Cookies.get("token");
      if (!token) return;

      set({ token });

      const { data: userData, error: profileError } = await apiService({
        url: "/profile",
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (profileError) throw new Error(profileError.message);

      set({ user: userData.data });
    } catch (error) {
      console.error("Hydration error:", error);
      get().logout();
    } finally {
      set({ isHydrated: true }); // ✅ Mark hydration complete
    }
  },

  login: async (credentials) => {
    try {
      const { data, error } = await apiService({
        url: "/auth/admin/login",
        method: "POST",
        data: credentials,
      });

      if (error) throw new Error(error.message);

      Cookies.set("token", data.token, {
          secure: process.env.NODE_ENV === "production",
          sameSite: process.env.NODE_ENV === "production" ? "None" : "lax",
          domain: process.env.NODE_ENV === "production" ? ".livonto.in" : undefined,
          path: "/",
        });

      set({ token: data.token });

      const { data: userData, error: profileError } = await apiService({
        url: "/profile",
        method: "GET",
        headers: { Authorization: `Bearer ${data.token}` },
      });

      if (profileError) throw new Error(profileError.message);

      set({ user: userData.data });

      return { success: true };
    } catch (error) {
      get().logout();
      return { success: false, error: error.message };
    }
  },

  logout: () => {
    Cookies.remove("token", { path: "/" });
    set({ user: null, token: null, isHydrated: false });
  },

  googleLogin: async (token) => {
    try {
      // Set the token directly (it comes from the OAuth callback)
      Cookies.set("token", token, {
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        domain:
          process.env.NODE_ENV === "production"
            ? "harshs-projects-d2120a3f.vercel.app"
            : undefined,
      });

      set({ token });

      // Fetch user profile with the token
      const { data: userData, error: profileError } = await apiService({
        url: "/profile",
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (profileError) throw new Error(profileError.message);

      set({ user: userData.data });
      return { success: true };
    } catch (error) {
      get().logout();
      return { success: false, error: error.message };
    }
  },
}));

export { useAuthStore };
