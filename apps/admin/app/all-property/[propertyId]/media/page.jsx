"use client";
import EditMedia from "@/components/EditMedia";
import { useProtectedRoute } from "auth/hooks/useProtectedRoute";
import { user_role, Loader } from "ui";
import { useParams } from "next/navigation";
export default function EditMediaPage() {
  const { user, isLoading } = useProtectedRoute([user_role.ADMIN]);
  const { propertyId } = useParams();
  if (isLoading) return <Loader />;
  return <EditMedia propertyId={propertyId} />;
}
