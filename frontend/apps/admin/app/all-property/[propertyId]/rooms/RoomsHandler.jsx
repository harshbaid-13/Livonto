"use client";
import { EditRooms, user_role, Loader } from "ui";
import { useProtectedRoute } from "auth/hooks/useProtectedRoute";
import { useParams } from "next/navigation";

export default function EditRoomsPage() {
  const { user, isLoading } = useProtectedRoute([user_role.ADMIN]);
  const { propertyId } = useParams();
  if (isLoading) return <Loader />;
  return <EditRooms propertyId={propertyId} />;
}
