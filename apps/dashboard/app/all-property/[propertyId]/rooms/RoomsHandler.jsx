"use client";
import { EditRooms, user_role, Loader } from "ui";
import { useProtectedRoute } from "auth/hooks/useProtectedRoute";
import { useParams } from "next/navigation";

export default function EditRoomsPage() {
  const { user, isLoading } = useProtectedRoute([user_role.PROPERTY_OWNER]);
  const { propertyId } = useParams();
  if (isLoading) return <Loader />;
  return <EditRooms propertyId={propertyId} role={user?.profile?.role} />;
}
 