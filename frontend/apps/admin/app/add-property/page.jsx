"use client";
import { user_role, Loader } from "ui";
import { useProtectedRoute } from "auth/hooks/useProtectedRoute";
import AddProperty from "@/components/AddProperty";

export default function AddPropertyPage() {
  const { user, isLoading } = useProtectedRoute([user_role.ADMIN]);

  if (isLoading) {
    return <Loader />;
  }

  return <AddProperty />;
}
