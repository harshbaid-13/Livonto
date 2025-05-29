"use client";
import { apiService }from "auth/services/apiService";
import { useState, useEffect } from "react";
import { Loader } from "ui";

export default function AmenitiesRules({ formData, updateFormData }) {
  const [commonAmenities, setCommonAmenities] = useState([]);
  const [commonRules, setCommonRules] = useState([]);
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    setLoading(true);
    const fetchAmenitiesAndRules = async () => {
      try {
        const responseAmenities = await apiService({
          url: "/amenity-house-rule/amenities",
          method: "GET",
        });

        if (responseAmenities.error) {
          console.error("Error fetching properties:", responseAmenities.error);
          return;
        }

        setCommonAmenities(responseAmenities?.data?.data || []);

        const responseRules = await apiService({
          url: "/amenity-house-rule/house-rules",
          method: "GET",
        });

        if (responseRules.error) {
          console.error("Error fetching rules:", responseRules.error);
          return;
        }
        setCommonRules(responseRules?.data?.data || []);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching properties:", error);
      }
    };

    fetchAmenitiesAndRules();
  }, []);

  const handleAddAmenity = (amenity) => {
    if (formData.propertyAmenities.includes(amenity)) {
      // Remove if already selected
      updateFormData({
        propertyAmenities: formData.propertyAmenities.filter(
          (a) => a !== amenity
        ),
      });
    } else {
      // Add if not selected
      updateFormData({
        propertyAmenities: [...formData.propertyAmenities, amenity],
      });
    }
  };

  const handleAddRule = (ruleId, isAllowed) => {
    if (isAllowed) {
      if (!formData.propertyHouseRules.includes(ruleId)) {
        updateFormData({
          propertyHouseRules: [...formData.propertyHouseRules, ruleId],
        });
      }
    } else {
      updateFormData({
        propertyHouseRules: formData.propertyHouseRules.filter(
          (rule) => rule !== ruleId
        ),
      });
    }
  };

  return (
    <>
      {loading ? (
        <Loader />
      ) : (
        <div className="space-y-8">
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Property Amenities
            </h2>

            {/* Common Amenities */}
            <div className="mb-4">
              <div className="flex flex-wrap gap-2">
                {commonAmenities.map((amenity) => (
                  <button
                    key={amenity.id}
                    type="button"
                    onClick={() => handleAddAmenity(amenity.id)}
                    className={`px-3 py-1 rounded-full text-sm font-medium border ${
                      formData.propertyAmenities.includes(amenity.id)
                        ? "bg-[#5F259F] text-white"
                        : "border-gray-300 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    {amenity.name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              House Rules
            </h2>

            {/* House Rules Selection */}
            <div className="space-y-4">
              {commonRules.map((rule) => (
                <div
                  key={rule.id}
                  className="flex items-center justify-between"
                >
                  <span className="text-sm text-gray-700">{rule.rule}</span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleAddRule(rule.id, true)}
                      className={`px-4 py-1 rounded text-sm font-medium border 
                        ${
                          formData.propertyHouseRules.includes(rule.id)
                            ? "bg-green-600 text-white border-green-600"
                            : "border-gray-300 text-gray-700 hover:bg-gray-100"
                        }`}
                    >
                      Allowed
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAddRule(rule.id, false)}
                      className={`px-4 py-1 rounded text-sm font-medium border 
                        ${
                          !formData.propertyHouseRules.includes(rule.id)
                            ? "bg-red-600 text-white border-red-600"
                            : "border-gray-300 text-gray-700 hover:bg-gray-100"
                        }`}
                    >
                      Not Allowed
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
