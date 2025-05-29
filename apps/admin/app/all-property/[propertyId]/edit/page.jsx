"use client";
import EditProperty from "@/components/EditProperty";
import { useParams } from "next/navigation";
import { useProtectedRoute } from "auth/hooks/useProtectedRoute";
import { user_role, Loader } from "ui";

export default function EditPropertyPage() {
  const { user, isLoading } = useProtectedRoute([user_role.ADMIN]);
  const { propertyId } = useParams();
  if (isLoading) return <Loader />;
  return <EditProperty propertyId={propertyId} />;
}
