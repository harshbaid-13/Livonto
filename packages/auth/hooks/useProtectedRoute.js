import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "auth/store/authStore";
import { user_role } from "ui/lib/enums";

function useProtectedRoute(requiredRoles = [], callbackUrl = "/", from="") {
  const router = useRouter();
  const { user, token, isHydrated } = useAuthStore();

  useEffect(() => {
    if (!isHydrated) return; // ✅ Wait until hydration completes

    if (!token) {
      if (from == user_role.USER) {
        window.location.href = `${process.env.NEXT_PUBLIC_API_URL}/auth/google?callbackUrl=${encodeURIComponent(callbackUrl)}`;
      } else {
        router.push("/login");
      }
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
  }, [token, user, isHydrated, requiredRoles, router, callbackUrl, from]);

  return { user, isLoading: !isHydrated || !token || !user };
}

export { useProtectedRoute };
