"use client";

import { Users, Loader, user_role } from "ui";
import { useProtectedRoute } from "auth/hooks/useProtectedRoute";

export default function UsersPage() {
  const { user, isLoading } = useProtectedRoute([user_role.ADMIN]);

  if (isLoading) {
    return <Loader />;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Users role={user_role.ADMIN} id={user.profile.id} />
    </div>
  );
}
