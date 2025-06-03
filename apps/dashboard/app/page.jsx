"use client";
import { useProtectedRoute } from "auth/hooks/useProtectedRoute";
import { user_role, Loader } from "ui";
import DashboardHome from "./components/DashboardHome";

export default function DashboardPage() {
  const { user, isLoading } = useProtectedRoute([
    user_role.EMPLOYEE,
    user_role.PROPERTY_OWNER,
    user_role.MANAGER,
  ]);

  if (isLoading) {
    return <Loader/>
  }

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
