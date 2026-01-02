"use client";
import { AllProperties, Loader, user_role } from "ui";
import { useProtectedRoute } from "auth/hooks/useProtectedRoute";

export default function AllPropertyPage() {
  const { user, isLoading } = useProtectedRoute([user_role.ADMIN]);
  if (isLoading) return <Loader />;
  return <AllProperties role={user_role.ADMIN} limit={100} />;
}
