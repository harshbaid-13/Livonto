"use client";
import { AllProperties, Loader, user_role } from "ui";
import { useProtectedRoute } from "auth/hooks/useProtectedRoute";

export default function AllPropertyPage() {
  const { user, isLoading } = useProtectedRoute([user_role.PROPERTY_OWNER, user_role.MANAGER, user_role.EMPLOYEE]);
  if (isLoading) return <Loader />;
  return <AllProperties role={user?.profile?.role} limit={100} />;
}
