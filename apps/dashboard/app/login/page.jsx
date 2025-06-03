"use client";

import { useRouter } from "next/navigation";
import { useAuthStore }from "auth/store/authStore";
import { LoginForm } from "ui";
import { useEffect } from "react";

export default function AdminLoginPage() {
  const router = useRouter();
  const { token, isHydrated } = useAuthStore();
  useEffect(() => {
    if (!isHydrated) return;

    if (token) {
      router.push("/");
      return;
    }
  }, [token, isHydrated, router]);
  return <LoginForm />;
}
