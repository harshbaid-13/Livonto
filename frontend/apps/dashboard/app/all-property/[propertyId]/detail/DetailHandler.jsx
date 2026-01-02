"use client";
import { useState, useEffect } from "react";
import ReviewSubmit from "@/components/steps/ReviewSubmit";
import { useParams } from "next/navigation";
import toast from "react-hot-toast";
import { apiService } from "auth/services/apiService";
import { useProtectedRoute } from "auth/hooks/useProtectedRoute";
import { Loader, user_role } from "ui";

export default function PropertyDetail() {
  const { user, isLoading } = useProtectedRoute([user_role.PROPERTY_OWNER, user_role.MANAGER, user_role.EMPLOYEE]);
  const { propertyId } = useParams();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchProperty = async () => {
      setLoading(true);
      const { data, error } = await apiService({
        url: `/property/detail/${propertyId}`,
        method: "GET",
      });
      if (error) {
        console.log(error);
        toast.error(error.message || "Something went wrong");
        setLoading(false);
        return;
      }
      if (data?.data) {
        const propertyData = data.data;
        setProperty(propertyData);
      }
      setLoading(false);
    };

    fetchProperty();
  }, [propertyId]);

  if (isLoading || loading) {
    return <Loader />;
  }

  if (!property) {
    return <div>Property not found</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-accent-foreground mb-8">
          Property Details
        </h1>
        <div className="bg-card rounded-lg shadow-lg p-6">
          <ReviewSubmit formData={property} />
        </div>
      </div>
    </div>
  );
}
