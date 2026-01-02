"use client";

import { useEffect } from "react";
import { useAuthStore } from "auth/store/authStore";


function AuthProvider({ children }) {
  const hydrate = useAuthStore((state) => state.hydrate);

  useEffect(() => {
    const init = async () => {
      try {
        await hydrate();
      } catch (error) {
        console.error("Hydration error:", error);
      }
    };
    init();
  }, [hydrate]);

  return children;
}

export { AuthProvider };