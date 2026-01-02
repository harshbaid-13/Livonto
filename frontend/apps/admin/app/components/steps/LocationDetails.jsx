"use client";
import { useState } from "react";

export default function LocationDetails({ formData, updateFormData }) {
  const [newLandmark, setNewLandmark] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    updateFormData({
      [name]:
        name == "latitude" || name == "longitude"
          ? value == ""
            ? value
            : parseFloat(value)
          : value,
    });
  };

  const handleAddLandmark = () => {
    if (newLandmark.trim()) {
      updateFormData({
        landmarks: [...formData.landmarks, newLandmark.trim()],
      });
      setNewLandmark("");
    }
  };

  const handleRemoveLandmark = (indexToRemove) => {
    updateFormData({
      landmarks: formData.landmarks.filter(
        (_, index) => index !== indexToRemove
      ),
    });
  };

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-gray-900">Location Details</h2>

      {/* Address */}
      <div>
        <label
          htmlFor="address"
          className="block text-sm font-medium text-gray-700"
        >
          Complete Address *
        </label>
        <textarea
          id="address"
          name="address"
          value={formData.address || ""}
          onChange={handleChange}
          rows={3}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
          required
        />
      </div>
      {/* City */}
      <div>
        <label
          htmlFor="city"
          className="block text-sm font-medium text-gray-700"
        >
          City
        </label>
        <div className="mt-1">
          <input
            type="text"
            name="city"
            id="city"
            value={formData.city || ""}
            onChange={handleChange}
            className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
          />
        </div>
      </div>
      {/* Pin Code */}
      <div>
        <label
          htmlFor="pinCode"
          className="block text-sm font-medium text-gray-700"
        >
          Pin Code
        </label>
        <div className="mt-1">
          <input
            type="text"
            name="pinCode"
            id="pinCode"
            value={formData.pinCode || ""}
            onChange={handleChange}
            className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
          />
        </div>
      </div>
      {/* Google Maps Link */}
      <div>
        <label
          htmlFor="googleMapLocation"
          className="block text-sm font-medium text-gray-700"
        >
          Google Maps Link
        </label>
        <div className="mt-1">
          <input
            type="url"
            name="googleMapLocation"
            id="googleMapLocation"
            value={formData.googleMapLocation || ""}
            onChange={handleChange}
            className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
            placeholder="https://goo.gl/maps/..."
          />
        </div>
        <p className="mt-1 text-sm text-gray-500">
          Share your property's Google Maps link for easy navigation
        </p>
      </div>
      {/* Latitude and Longitude */}
      <div>
        <label
          htmlFor="latitude"
          className="block text-sm font-medium text-gray-700"
        >
          Latitude
        </label>
        <div className="mt-1">
          <input
            type="number"
            name="latitude"
            id="latitude"
            value={formData.latitude || ""}
            onChange={handleChange}
            className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
          />
        </div>
      </div>
      <div>
        <label
          htmlFor="longitude"
          className="block text-sm font-medium text-gray-700"
        >
          Longitude
        </label>
        <div className="mt-1">
          <input
            type="number"
            name="longitude"
            id="longitude"
            value={formData.longitude || ""}
            onChange={handleChange}
            className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
          />
        </div>
      </div>
      {/* Landmarks */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Nearby Landmarks
        </label>
        <div className="mt-1 flex">
          <input
            type="text"
            value={newLandmark}
            onChange={(e) => setNewLandmark(e.target.value)}
            className="block w-full rounded-l-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
            placeholder="Add a nearby landmark"
          />
          <button
            type="button"
            onClick={handleAddLandmark}
            className="border-gray-300 shadow-sm border border-l-0 focus:border-primary-500 focus:ring-primary-500 inline-flex items-center px-4 py-2 rounded-r-md focus:border-primary-500 focus:ring-primary-500 text-sm font-medium text-gray-700 bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
          >
            Add
          </button>
        </div>

        {/* Landmarks List */}
        <div className="mt-2 space-y-2">
          {formData.landmarks.map((landmark, index) => (
            <div
              key={index}
              className="flex items-center justify-between p-2 bg-gray-50 rounded-md"
            >
              <span className="text-sm text-gray-700">{landmark}</span>
              <button
                type="button"
                onClick={() => handleRemoveLandmark(index)}
                className="text-red-600 hover:text-red-800"
              >
                <svg
                  className="h-5 w-5"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path d="M6 18L18 6M6 6l12 12"></path>
                </svg>
              </button>
            </div>
          ))}
        </div>
        <p className="mt-1 text-sm text-gray-500">
          Add notable landmarks near your property to help tenants locate it
          easily
        </p>
      </div>
    </div>
  );
}
