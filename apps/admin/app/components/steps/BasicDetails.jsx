"use client";
import { preferred_tenants, property_availability } from "ui";
export default function BasicDetails({ formData, updateFormData }) {
  const handleChange = (e) => {
    const { name, value } = e.target;
    updateFormData({
      [name]: name == "noticePeriod" ? parseInt(value) : value,
    });
  };

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-gray-900">
        Basic Property Details
      </h2>

      {/* Property Name */}
      <div>
        <label
          htmlFor="name"
          className="block text-sm font-medium text-gray-700"
        >
          Property Name *
        </label>
        <input
          type="text"
          id="name"
          name="name"
          value={formData.name}
          onChange={handleChange}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
          required
        />
      </div>

      {/* Description */}
      <div>
        <label
          htmlFor="description"
          className="block text-sm font-medium text-gray-700"
        >
          Description
        </label>
        <textarea
          id="description"
          name="description"
          value={formData.description}
          onChange={handleChange}
          rows={4}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
        />
      </div>

      {/* Available For */}
      <div>
        <label
          htmlFor="availableFor"
          className="block text-sm font-medium text-gray-700"
        >
          Available For
        </label>
        <select
          id="availableFor"
          name="availableFor"
          value={formData.availableFor}
          onChange={handleChange}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
          required
        >
          {Object.values(property_availability).map((availability) => (
            <option key={availability} value={availability}>
              {availability}
            </option>
          ))}
        </select>
      </div>

      {/* Preferred Tenants */}
      <div>
        <label
          htmlFor="preferredTenants"
          className="block text-sm font-medium text-gray-700"
        >
          Preferred Tenants
        </label>
        <select
          id="preferredTenants"
          name="preferredTenants"
          value={formData.preferredTenants}
          onChange={handleChange}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
        >
          {Object.values(preferred_tenants).map((tenant) => (
            <option key={tenant} value={tenant}>
              {tenant}
            </option>
          ))}
        </select>
      </div>

      {/* Operating Since */}
      <div>
        <label
          htmlFor="operatingSince"
          className="block text-sm font-medium text-gray-700"
        >
          Operating Since
        </label>
        <input
          type="text"
          id="operatingSince"
          name="operatingSince"
          value={formData.operatingSince || new Date().getFullYear()}
          onChange={handleChange}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
        />
      </div>

      {/* Deposit Amount */}
      <div>
        <label
          htmlFor="depositAmount"
          className="block text-sm font-medium text-gray-700"
        >
          Security Deposit Amount
        </label>
        <div className="mt-1 relative rounded-md shadow-sm">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <span className="text-gray-500">₹</span>
          </div>
          <input
            type="number"
            id="depositAmount"
            name="depositAmount"
            value={formData.depositAmount || 0}
            onChange={handleChange}
            className="pl-7 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
            required
          />
        </div>
      </div>

      {/* Notice Period */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="noticePeriod"
            className="block text-sm font-medium text-gray-700"
          >
            Notice Period
          </label>
          <input
            type="number"
            id="noticePeriod"
            name="noticePeriod"
            value={formData.noticePeriod || 0}
            onChange={handleChange}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
          />
        </div>
        <div>
          <label
            htmlFor="noticePeriodUnit"
            className="block text-sm font-medium text-gray-700"
          >
            Unit
          </label>
          <select
            id="noticePeriodUnit"
            name="noticePeriodUnit"
            value={formData.noticePeriodUnit}
            onChange={handleChange}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
          >
            <option value="days">Days</option>
            <option value="months">Months</option>
          </select>
        </div>
      </div>
    </div>
  );
}
