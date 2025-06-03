"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "auth/store/authStore";
import DashboardHome from "./components/DashboardHome";


export default function DashboardPage() {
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
      <DashboardHome
        username={user?.profile?.username}
        name={user?.profile?.name}
        role={user?.profile?.role}
      />
    </div>
  );
}
