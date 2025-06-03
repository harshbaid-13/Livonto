"use client";

import { UserProfile, Loader, user_role } from "ui";
import { useProtectedRoute } from "auth/hooks/useProtectedRoute";
import { useParams } from "next/navigation";

export default function MyProfilePage() {
  const { user, isLoading } = useProtectedRoute([user_role.ADMIN]);
  const params = useParams();
  const userId = params.username;

  if (isLoading) {
    return <Loader />;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <UserProfile userId={userId} />
    </div>
  );
}
