"use client";
import {
  food_availability,
  preferred_tenants,
  property_availability,
} from "ui";
export default function AdditionalInfo({ formData, updateFormData }) {
  const handleChange = (e) => {
    const { name, value } = e.target;
    updateFormData({ [name]: value });
  };

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-gray-900">
        Additional Information
      </h2>

      {/* Electricity Charges */}
      <div>
        <label
          htmlFor="electricityCharges"
          className="block text-sm font-medium text-gray-700"
        >
          Electricity Charges
        </label>
        <input
          type="text"
          id="electricityCharges"
          name="electricityCharges"
          value={formData.electricityCharges || "As per Usage"}
          onChange={handleChange}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
          required
        />
      </div>
      {/* Food Availability */}
      <div>
        <label
          htmlFor="foodAvailability"
          className="block text-sm font-medium text-gray-700"
        >
          Food Availability
        </label>
        <select
          id="foodAvailability"
          name="foodAvailability"
          value={formData.foodAvailability}
          onChange={handleChange}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 text-gray-700"
        >
          <option value={food_availability.NONE}>
            {food_availability.NONE}
          </option>
          <option value={food_availability.VEGETARIAN}>
            {food_availability.VEGETARIAN}
          </option>
          <option value={food_availability.NON_VEGETARIAN}>
            {food_availability.NON_VEGETARIAN}
          </option>
          <option value={food_availability.BOTH}>
            {food_availability.BOTH}
          </option>
        </select>
      </div>
      {/* Gate Closing Time */}
      <div>
        <label
          htmlFor="gateClosingTime"
          className="block text-sm font-medium text-gray-700"
        >
          Gate Closing Time
        </label>
        <input
          type="text"
          id="gateClosingTime"
          name="gateClosingTime"
          value={formData.gateClosingTime || "No Gate Closing time"}
          onChange={handleChange}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
          required
        />
      </div>
    </div>
  );
}
