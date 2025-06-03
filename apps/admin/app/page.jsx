"use client";
import { HomePage } from "ui";
import { useEffect } from "react";
import{ useAuthStore } from "auth/store/authStore";
import { useRouter } from "next/navigation";

export default function Home() {
  const { token, user } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!token || !user) {
      router.push("/login");
    }
  }, [token, user, router]);

  if (!token || !user) return null;

  return (
    <div>
      <HomePage />
    </div>
  );
}
