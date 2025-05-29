"use client";
import { useState, useEffect } from "react";
import BasicDetails from "@/components/steps/BasicDetails";
import LocationDetails from "@/components/steps/LocationDetails";
import RoomDetails from "@/components/steps/RoomDetails";
import AmenitiesRules from "@/components/steps/AmenitiesRules";
import MediaUpload from "@/components/steps/MediaUpload";
import ReviewSubmit from "@/components/steps/ReviewSubmit";
import AdditionalInfo from "@/components/steps/AdditionalInfo";
import { Stepper, Step, StepLabel } from "@mui/material";
import { useRouter, useParams } from "next/navigation";
import { ModeToggle, Loader, preferred_tenants, property_availability, Button } from "ui";
import toast from "react-hot-toast";
import { apiService } from "auth/services/apiService";

const steps = [
  { id: 1, name: "Basic Details" },
  { id: 2, name: "Location" },
  { id: 3, name: "Amenities & Rules" },
  { id: 4, name: "Additional Info" },
  { id: 5, name: "Review & Submit" },
];

export default function EditProperty({ propertyId }) {
  const router = useRouter();
  // Initialize step from localStorage, fallback to 1
  const [currentStep, setCurrentStep] = useState(() => {
    const savedStep = localStorage.getItem(`propertyEditStep-${propertyId}`);
    return savedStep ? parseInt(savedStep) : 1;
  });
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    availableFor: property_availability.BOTH,
    preferredTenants: preferred_tenants.ANYONE,
    operatingSince: String(new Date().getFullYear()),
    depositAmount: 0,
    noticePeriod: 0,
    noticePeriodUnit: "days",
    address: "",
    city: "",
    pinCode: "",
    googleMapLocation: "",
    landmarks: [],
    latitude: "",
    longitude: "",
    rooms: [],
    electricityCharges: "As per Usage",
    foodAvailability: "NONE",
    gateClosingTime: "No Gate Closing time",
    propertyAmenities: [],
    propertyHouseRules: [],
    images: [],
  });

  // Save step to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem(
      `propertyEditStep-${propertyId}`,
      currentStep.toString()
    );
  }, [currentStep, propertyId]);

  // Fetch property data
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
        setFormData({
          name: propertyData.name || "",
          description: propertyData.description || "",
          availableFor: propertyData.availableFor || property_availability.BOTH,
          preferredTenants:
            propertyData.preferredTenants || preferred_tenants.ANYONE,
          operatingSince:
            propertyData.operatingSince || String(new Date().getFullYear()),
          depositAmount: propertyData.depositAmount || 0,
          noticePeriod: propertyData.noticePeriod || 0,
          noticePeriodUnit: propertyData.noticePeriodUnit || "days",
          address: propertyData.address || "",
          city: propertyData.city || "",
          pinCode: propertyData.pinCode || "",
          googleMapLocation: propertyData.googleMapLocation || "",
          landmarks: propertyData.landmarks || [],
          latitude: propertyData.latitude || "",
          longitude: propertyData.longitude || "",
          rooms: propertyData.rooms || [],
          electricityCharges: propertyData.electricityCharges || "As per Usage",
          foodAvailability: propertyData.foodAvailability || "NONE",
          gateClosingTime:
            propertyData.gateClosingTime || "No Gate Closing time",
          propertyAmenities: propertyData.propertyAmenities || [],
          propertyHouseRules: propertyData.propertyHouseRules || [],
          images: propertyData.images || [],
        });
      }
      setLoading(false);
    };
    fetchProperty();
  }, [propertyId]);

  const handleSubmit = async () => {
    // Create an object with only the modified fields
    const changedData = {};
    for (const key in formData) {
      // Skip rooms and images as they're handled separately
      if (key === "rooms" || key === "images") continue;

      // Only include fields that have changed from the original property data
      if (JSON.stringify(formData[key]) !== JSON.stringify(property[key])) {
        changedData[key] = formData[key];
      }
    }

    setLoading(true);
    console.log(changedData);
    const { error } = await apiService({
      url: `/property/update/${propertyId}`,
      method: "PUT",
      data: changedData, // Send only changed data
    });

    if (error) {
      toast.error(error.message || "Something went wrong");
      console.log("Error:", error);
      setLoading(false);
      return;
    }

    localStorage.removeItem(`propertyEditStep-${propertyId}`);
    setLoading(false);
    router.push("/all-property");
    toast.success("Property updated successfully");
  };

  const updateFormData = (data) => {
    setFormData((prev) => ({ ...prev, ...data }));
  };
  console.log(formData);
  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <BasicDetails formData={formData} updateFormData={updateFormData} />
        );
      case 2:
        return (
          <LocationDetails
            formData={formData}
            updateFormData={updateFormData}
          />
        );
      case 3:
        return (
          <AmenitiesRules formData={formData} updateFormData={updateFormData} />
        );
      case 4:
        return (
          <AdditionalInfo formData={formData} updateFormData={updateFormData} />
        );
      case 5:
        return <ReviewSubmit formData={formData} />;
      default:
        return null;
    }
  };

  const canProceed = () => {
    switch (currentStep) {
      case 1:
        return formData.name.trim() !== "";
      // Add validation for other steps as needed
      default:
        return true;
    }
  };

  return (
    <>
      {loading ? (
        <Loader />
      ) : (
        <div className="min-h-screen bg-gray-50 p-6">
          <div className="max-w-7xl mx-auto">
            <h1 className="text-3xl font-bold text-accent-foreground mb-8">
              Add New Property
            </h1>
            {/* Progress Steps */}
            <div className="mb-8">
              <Stepper activeStep={currentStep - 1} alternativeLabel>
                {steps.map((step) => (
                  <Step key={step.id} onClick={() => setCurrentStep(step.id)}>
                    <StepLabel
                      sx={{
                        "& .MuiStepLabel-label": {
                          color: "#5F259F !important",
                          fontSize: { xs: "0.875rem", sm: "1rem" }, // Responsive font size
                        },
                        "& .Mui-active .MuiStepLabel-label": {
                          color: "#5F259F !important",
                        },
                        "& .Mui-completed .MuiStepLabel-label": {
                          color: "#5F259F !important",
                        },
                        "& .Mui-active .MuiStepIcon-root": {
                          color: "#5F259F !important",
                        },
                        "& .Mui-completed .MuiStepIcon-root": {
                          color: "#5F259F !important",
                        },
                      }}
                    >
                      {step.name}
                    </StepLabel>
                  </Step>
                ))}
              </Stepper>
            </div>

            {/* Form Content */}
            <div className="bg-card rounded-lg shadow-lg p-6">
              {renderStep()}
            </div>

            {/* Navigation Buttons */}
            <div className="mt-6 flex justify-between">
              <Button
                onClick={() => setCurrentStep((prev) => Math.max(prev - 1, 1))}
                disabled={currentStep === 1}
              >
                Previous
              </Button>
              <Button
                onClick={() => setCurrentStep(steps.length)}
                className={`${
                  currentStep === steps.length - 1 ||
                  currentStep === steps.length
                    ? "hidden"
                    : "block"
                }`}
              >
                Review
              </Button>
              <Button
                onClick={() => handleSubmit()}
                className={`${
                  currentStep === steps.length ? "hidden" : "block"
                }`}
              >
                Update Property
              </Button>
              <Button
                onClick={() =>
                  currentStep === steps.length
                    ? handleSubmit()
                    : setCurrentStep((prev) => Math.min(prev + 1, steps.length))
                }
                disabled={!canProceed()}
              >
                {currentStep === steps.length - 1
                  ? "Review"
                  : currentStep === steps.length
                    ? "Update Property"
                    : "Next"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
