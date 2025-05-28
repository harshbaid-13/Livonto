"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import{ useAuthStore }from "auth/store/authStore";
import { toast } from "react-hot-toast";

export default function CallbackPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const googleLogin = useAuthStore((state) => state.googleLogin);

  useEffect(() => {
    const handleCallback = async () => {
      try {
        const token = searchParams.get("token");
        const callbackUrl = searchParams.get("callbackUrl") || "/";

        if (!token) {
          throw new Error("No authentication token received");
        }

        const { success, error } = await googleLogin(token);
        if (!success) {
          throw new Error(error);
        }

        // Ensure the callback URL is safe and valid
        const decodedCallbackUrl = decodeURIComponent(callbackUrl);
        const safeCallbackUrl = decodedCallbackUrl.startsWith("/")
          ? decodedCallbackUrl
          : "/";

        router.push(safeCallbackUrl);
        toast.success("Authentication successful");
      } catch (error) {
        toast.error(error.message || "Authentication failed");
        router.push("/");
      }
    };

    handleCallback();
  }, [googleLogin, router, searchParams]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <p className="text-lg">Authenticating...</p>
    </div>
  );
}
