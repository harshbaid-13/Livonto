"use client";

import { occupancy_type, property_image_type, Loader, Button, property_status } from "ui";
import { apiService } from "auth/services/apiService";
import { useEffect, useState } from "react";
import Link from "next/link";
export default function ReviewSubmit({ formData }) {
  const formatDate = (dateString) => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleDateString();
  };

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
  const totalBeds =
    formData?.rooms?.reduce(
      (sum, room) => sum + Number(room.numberOfRooms),
      0
    ) || 0;
  const totalAvailableBeds =
    formData?.rooms?.reduce(
      (sum, room) => sum + Number(room.numberOfAvailableRooms),
      0
    ) || 0;
  return (
    <>
      {loading ? (
        <Loader />
      ) : (
        <div className="space-y-8">
          {formData.status === property_status.PENDING_APPROVAL && (
            <div className="bg-gray-50 rounded-lg mb-4">
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Pending Approval
              </h3>
              <p className="text-sm text-gray-900">
                Your property is currently pending approval. Please wait for it to be verified. <br /> Contact the <Link href="mailto:livontopg@gmail.com" className="text-blue-500 hover:underline" target="_blank">administrator</Link> for more information.
              </p>
            </div>
          )}
          {formData.status === property_status.REJECTED && (
            <div className="bg-gray-50 rounded-lg p-6 mb-4">
              <h3 className="text-lg font-medium text-gray-900">
                Rejected
              </h3>
              <p className="text-sm text-gray-900">
                Your property has been rejected. Please contact the <Link href="mailto:livontopg@gmail.com" className="text-blue-500 hover:underline" target="_blank">administrator</Link> for more information.
              </p>
            </div>
          )}
          {(formData.status === property_status.REJECTED || formData.status === property_status.PENDING_APPROVAL) && (<div className="bg-gray-50 rounded-lg mb-4">
            <p className="text-md font-semibold text-gray-900 mb-2">
              Property Details
            </p>
            <div className="mb-1 text-sm text-gray-700">
              <span className="font-semibold">Name:</span>{" "}
              {formData.name || "N/A"}
            </div>
            <div className="mb-1 text-sm text-gray-700">
              <span className="font-semibold">City:</span>{" "}
              {formData.city || "N/A"}
            </div>
            <div className="mb-1 text-sm text-gray-700">
              <span className="font-semibold">Address:</span>{" "}
              {formData.address || "N/A"}
            </div>
            {formData.description && (
              <div className="mb-1 text-sm text-gray-700">
                <span className="font-semibold">Description:</span>{" "}
                {formData.description}
              </div>
            )}
          </div>)}

          {/* Basic Details Section */}
          {(formData.status !== property_status.PENDING_APPROVAL && formData.status !== property_status.REJECTED) && (<div className="bg-gray-50 rounded-lg p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Basic Details
            </h3>
            <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <dt className="text-sm font-medium text-gray-500">
                  Property Name
                </dt>
                <dd className="mt-1 text-sm text-gray-900">{formData.name}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">
                  Available For
                </dt>
                <dd className="mt-1 text-sm text-gray-900 capitalize">
                  {formData.availableFor}
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">
                  Preferred Tenants
                </dt>
                <dd className="mt-1 text-sm text-gray-900 capitalize">
                  {formData.preferredTenants.replace(/_/g, " ")}
                </dd>
              </div>
              {/* <div>
                <dt className="text-sm font-medium text-gray-500">
                  Operating Since
                </dt>
                <dd className="mt-1 text-sm text-gray-900">
                  {formData.operatingSince}
                </dd>
              </div> */}
              <div>
                <dt className="text-sm font-medium text-gray-500">
                  Security Deposit
                </dt>
                <dd className="mt-1 text-sm text-gray-900">
                  {formData.depositAmount}
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">
                  Notice Period
                </dt>
                <dd className="mt-1 text-sm text-gray-900">
                  {formData.noticePeriod} {formData.noticePeriodUnit}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-sm font-medium text-gray-500">
                  Description
                </dt>
                <dd className="mt-1 text-sm text-gray-900">
                  {formData.description}
                </dd>
              </div>
            </dl>
          </div>)}

          {/* Location Details */}
          {(formData.status !== property_status.PENDING_APPROVAL && formData.status !== property_status.REJECTED) && (<div className="bg-gray-50 rounded-lg p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Location</h3>
            <dl className="grid grid-cols-1 gap-4">
              <div>
                <dt className="text-sm font-medium text-gray-500">Address</dt>
                <dd className="mt-1 text-sm text-gray-900">
                  {formData.address}
                </dd>
              </div>
              {/* City and Pin Code */}
              <div>
                <dt className="text-sm font-medium text-gray-500">City</dt>
                <dd className="mt-1 text-sm text-gray-900">{formData.city}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Pin Code</dt>
                <dd className="mt-1 text-sm text-gray-900">
                  {formData.pinCode}
                </dd>
              </div>
              <div>
                <dl className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Google Maps Link
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      <a
                        href={formData.googleMapLocation}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline text-blue-600"
                      >
                        View on Google Maps
                      </a>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Latitude
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {formData.latitude}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Longitude
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {formData.longitude}
                    </dd>
                  </div>
                </dl>
              </div>

              {formData.landmarks.length > 0 && (
                <div>
                  <dt className="text-sm font-medium text-gray-500">
                    Nearby Landmarks
                  </dt>
                  <dd className="mt-1 text-sm text-gray-900">
                    <ul className="list-disc pl-5">
                      {formData.landmarks.map((landmark, index) => (
                        <li key={index}>{landmark}</li>
                      ))}
                    </ul>
                  </dd>
                </div>
              )}
            </dl>
          </div>)}
          {/* Additional Info */}
          {(formData.status !== property_status.PENDING_APPROVAL && formData.status !== property_status.REJECTED) && (<div className="bg-gray-50 rounded-lg p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Additional Info
            </h3>
            <dl className="grid grid-cols-1 gap-4">
              <div>
                <dt className="text-sm font-medium text-gray-500">
                  Electricity Charges
                </dt>
                <dd className="mt-1 text-sm text-gray-900">
                  {formData.electricityCharges}
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">
                  Food Availability
                </dt>
                <dd className="mt-1 text-sm text-gray-900">
                  {formData.foodAvailability}
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">
                  Gate Closing Time
                </dt>
                <dd className="mt-1 text-sm text-gray-900">
                  {formData.gateClosingTime}
                </dd>
              </div>
            </dl>
          </div>)}
          {/* Room Details */}
          {(formData.status !== property_status.PENDING_APPROVAL && formData.status !== property_status.REJECTED) && (<div className="bg-gray-50 rounded-lg p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Rooms</h3>
            <dl className="grid grid-cols-1 gap-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <dt className="text-sm font-medium text-gray-500">
                    Total Beds
                  </dt>
                  <dd className="mt-1 text-sm text-gray-900">{totalBeds}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">
                    Total Available Beds
                  </dt>
                  <dd className="mt-1 text-sm text-gray-900">
                    {totalAvailableBeds}
                  </dd>
                </div>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">
                  Room Configurations
                </dt>
                <dd className="mt-1">
                  <ul className="divide-y divide-gray-200">
                    {formData.rooms.map((room, index) => (
                      <li key={index} className="py-2">
                        <div className="text-sm text-gray-900">
                          {room.occupancyType === occupancy_type.OTHERS
                            ? room.numberOfBeds + " Beds"
                            : room.occupancyType.charAt(0).toUpperCase() +
                              room.occupancyType.slice(1).toLowerCase()}{" "}
                          Occupancy - ₹{room.rent}/month
                          {/* {room.roomDimension && ` • ${room.roomDimension}`} */}
                        </div>
                        <div className="text-sm text-gray-900">
                          {room.numberOfAvailableRooms &&
                            `${room.numberOfAvailableRooms} out of ${room.numberOfRooms} rooms are available`}
                        </div>
                        <div className="text-sm text-gray-900">
                          {room.roomAmenities.length > 0 &&
                            `Amenities: ${commonAmenities
                              .filter((amenity) =>
                                room.roomAmenities?.includes(amenity.id)
                              )
                              .map((amenity) => amenity.name)
                              .join(", ")}`}
                        </div>
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            </dl>
          </div>)}

          {/* Amenities & Rules */}
          {(formData.status !== property_status.PENDING_APPROVAL && formData.status !== property_status.REJECTED) && (<div className="bg-gray-50 rounded-lg p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Amenities & Rules
            </h3>
            <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <dt className="text-sm font-medium text-gray-500">Amenities</dt>
                <dd className="mt-1">
                  <ul className="list-disc pl-5 text-sm text-gray-900">
                    {formData.propertyAmenities.map((amenity) => (
                      <li key={amenity}>
                        {commonAmenities.find((a) => a.id === amenity)?.name ||
                          "Unknown"}
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">
                  House Rules
                </dt>
                <dd className="mt-1">
                  <ul className="list-disc pl-5 text-sm text-gray-900">
                    {formData.propertyHouseRules.map((rule, index) => (
                      <li key={index}>
                        {commonRules.find((r) => r.id === rule)?.rule +
                          " Allowed" || "Unknown"}
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            </dl>
          </div>)}

          {/* Images */}
          {(formData.status !== property_status.PENDING_APPROVAL && formData.status !== property_status.REJECTED) && (<div className="bg-gray-50 rounded-lg p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Property Images
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {formData.images.map((image, index) => (
                <div key={index} className="relative">
                  {image.type === property_image_type.IMAGE && (
                    <img
                      src={image.url}
                      alt={image.title || `Property image ${index + 1}`}
                      className="rounded-lg object-cover h-32 w-full"
                    />
                  )}
                  {image.type === property_image_type.VIDEO && (
                    <video
                      src={image.url}
                      alt={image.title || `Property video ${index + 1}`}
                      className="rounded-lg object-cover h-32 w-full"
                      controls
                    />
                  )}
                  {image.title && (
                    <div className="mt-1 text-sm text-gray-900">
                      {image.title}
                    </div>
                  )}
                  {image.description && (
                    <div className="mt-1 text-sm text-gray-900">
                      {image.description}
                    </div>
                  )}
                  <div className="mt-1 text-sm text-gray-900">
                    Order: {image.order}
                  </div>
                </div>
              ))}
            </div>
          </div>)}
        </div>
      )}
    </>
  );
}
