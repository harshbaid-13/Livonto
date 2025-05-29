import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "auth/store/authStore";

function useProtectedRoute(requiredRoles = []) {
  const router = useRouter();
  const { user, token, isHydrated } = useAuthStore();

  useEffect(() => {
    if (!isHydrated) return; // ✅ Wait until hydration completes

    if (!token) {
      router.push("/login");
      return;
    }

    if (!user) return;

    if (
      requiredRoles.length > 0 &&
      !requiredRoles.includes(user?.profile?.role)
    ) {
      console.log("Role check failed:", {
        required: requiredRoles,
        userRole: user?.profile?.role,
      });
      useAuthStore.getState().logout();
      router.push("/login");
    }
  }, [token, user, isHydrated, requiredRoles, router]);

  return { user, isLoading: !isHydrated || !token || !user };
}

export { useProtectedRoute };
