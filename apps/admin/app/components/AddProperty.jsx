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
import { useRouter } from "next/navigation";
import { preferred_tenants, property_availability, Button, Loader } from "ui";
import toast from "react-hot-toast";
import{ apiService }from "auth/services/apiService";

const steps = [
  { id: 1, name: "Basic Details" },
  { id: 2, name: "Location" },
  { id: 3, name: "Amenities & Rules" },
  { id: 4, name: "Rooms" },
  { id: 5, name: "Additional Info" },
  { id: 6, name: "Media Upload" },
  { id: 7, name: "Review & Submit" },
];

export default function AddProperty() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(() => {
    return parseInt(localStorage.getItem("propertyFormStep")) || 1;
  });
  const [formData, setFormData] = useState(() => {
    const savedData = localStorage.getItem("propertyFormData");
    return savedData
      ? JSON.parse(savedData)
      : {
          name: "",
          description: "",
          availableFor: property_availability.BOTH,
          preferredTenants: preferred_tenants.ANYONE,
          operatingSince: String(new Date().getFullYear()),
          depositAmount: "No Deposit",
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
        };
  });
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    localStorage.setItem("propertyFormData", JSON.stringify(formData));
    localStorage.setItem("propertyFormStep", currentStep.toString());
  }, [formData, currentStep]);
  const handleSubmit = async () => {
    console.log(formData);
    setLoading(true);
    const { error } = await apiService({
      url: "/property/create",
      method: "POST",
      data: formData,
    });
    if (error) {
      toast.error(error.message || "Something went wrong");
      console.log("Error:", error);
      setLoading(false);
      return;
    }
    localStorage.removeItem("propertyFormData");
    localStorage.removeItem("propertyFormStep");
    setLoading(false);
    router.push("/all-property");
    toast.success("Property added successfully");
  };

  const updateFormData = (data) => {
    setFormData((prev) => ({ ...prev, ...data }));
  };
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
          <RoomDetails formData={formData} updateFormData={updateFormData} />
        );
      case 5:
        return (
          <AdditionalInfo formData={formData} updateFormData={updateFormData} />
        );
      case 6:
        return (
          <MediaUpload formData={formData} updateFormData={updateFormData} />
        );
      case 7:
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
        <Loader fullScreen />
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
                  <Step key={step.id}>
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
                    ? "Submit Property"
                    : "Next"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
