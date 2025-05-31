"use client";

import { Profile, Loader, user_role } from "ui";
import { useProtectedRoute } from "auth/hooks/useProtectedRoute";

export default function MyProfilePage() {
  const callbackUrl = window.location.pathname;
  const { user, isLoading } = useProtectedRoute([user_role.USER], callbackUrl);

  if (isLoading) {
    return <Loader />;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Profile />
    </div>
  );
}
