"use client";
import { user_role, Visits, Loader } from "ui";
import { useProtectedRoute } from "auth/hooks/useProtectedRoute";

export default function VisitsPage() {
  const callbackUrl = "/my-visits";
  const { user, isLoading } = useProtectedRoute([user_role.USER], callbackUrl, user_role.USER);

  if (isLoading) {
    return <Loader />;
  }
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Visits role={user_role.USER} />
    </div>
  );
}
