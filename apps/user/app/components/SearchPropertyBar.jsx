"use client";
import {
  property_availability,
  occupancy_type,
  preferred_tenants,
  food_availability,
} from "ui/lib/enums";
import { truncateString } from "ui/lib/utils";
import { apiService } from "auth/services/apiService";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import { Checkbox } from "ui/src/checkbox";
import AddressSearch from "./AddressSearch";

const SearchPropertyBar = ({
  showAmenities = false,
  showFoodPreferences = false,
  showAvailability = false,
  onSearch,
  defaultCity = "",
  defaultAddress = "",
  defaultLocality = "",
  defaultAvailableFor = "",
  defaultPreferredTenants = "",
  defaultOccupancyType = "",
  defaultMinRent = undefined,
  defaultMaxRent = undefined,
  defaultFoodPreferences = "",
  defaultAmenities = [],
  defaultAvailability = "",
}) => {
  const [commonAmenities, setCommonAmenities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [cities, setCities] = useState([]);
  const [city, setCity] = useState(defaultCity);
  const [locality, setLocality] = useState(defaultLocality);
  const [availableFor, setAvailableFor] = useState(defaultAvailableFor);
  const [preferredTenants, setPreferredTenants] = useState(
    defaultPreferredTenants
  );
  const [occupancyType, setOccupancyType] = useState(defaultOccupancyType);
  const [minRent, setMinRent] = useState(defaultMinRent);
  const [maxRent, setMaxRent] = useState(defaultMaxRent);
  const [foodPreferences, setFoodPreferences] = useState(
    defaultFoodPreferences
  );
  const [amenities, setAmenities] = useState(defaultAmenities);
  const [availability, setAvailability] = useState(defaultAvailability);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [address, setAddress] = useState(defaultAddress);
  const router = useRouter();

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
      } catch (error) {
        console.error("Error fetching properties:", error);
      }
    };
    const fetchCities = async () => {
      const responseCities = await apiService({
        url: "/property/cities",
        method: "GET",
      });
      if (responseCities.error) {
        console.error("Error fetching cities:", responseCities.error);
        return;
      }
      setCities(responseCities?.data?.data || []);
      if (responseCities?.data?.data.length > 0 && defaultCity == "")
        setCity(responseCities?.data?.data[0]);
      setLoading(false);
    };
    fetchAmenitiesAndRules();
    fetchCities();
  }, []);

  const toggleAmenity = (amenity) => {
    setAmenities((prev) =>
      prev.includes(amenity)
        ? prev.filter((a) => a !== amenity)
        : [...prev, amenity]
    );
  };

  const toggleAvailability = (availability) => {
    setAvailability(availability);
  };

  const toggleDropdown = () => {
    setIsDropdownOpen((prev) => !prev);
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen((prev) => !prev);
  };

  const handleAddressSelect = (property) => {
    setSelectedAddress(property);
    setAddress(property.address);
    if (property && property.id) {
      router.push(`/search-results/${property.id}`);
    }
  };

  const handleAddressChange = (text) => {
    setAddress(text);
    setSelectedAddress(null);
  };

  const handleSearch = () => {
    const query = new URLSearchParams();

    if (city) query.set("city", city);
    else query.set("city", cities[0]);
    if (address) query.set("address", address);
    if (locality) query.set("locality", locality);
    if (availableFor) query.set("availableFor", availableFor);
    if (preferredTenants) query.set("preferredTenants", preferredTenants);
    if (occupancyType) query.set("occupancyType", occupancyType);
    if (minRent) query.set("minRent", minRent);
    if (maxRent) query.set("maxRent", maxRent);
    if (foodPreferences) query.set("foodPreferences", foodPreferences);
    if (amenities && amenities.length > 0) {
      amenities.forEach((amenity) => {
        query.append("amenityIds", amenity);
      });
    }
    if (availability) query.set("availability", availability);
    if (selectedAddress && selectedAddress.id) {
      query.set("propertyId", selectedAddress.id);
    }
    console.log(query);

    if (onSearch) {
      onSearch(query);
    }
  };

  return (
    <div id="stats-section" className="max-w-7xl mx-auto">
      <div
        id="search-section"
        className="bg-white dark:bg-gray-800 rounded-lg p-12 shadow-lg"
      >
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="relative">
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full px-4 py-2.5 border rounded-md focus:outline-none focus:ring-2 focus:ring-[#5F259F] appearance-none bg-white dark:bg-gray-700 dark:text-white dark:border-gray-600"
            >
              {cities.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
          </div>
          <div className="relative col-span-2">
            <AddressSearch
              onSelect={handleAddressSelect}
              onInputChange={handleAddressChange}
              placeholder="Search by address..."
              initialValue={address}
              currentFilters={{
                city,
                availableFor,
                preferredTenants,
                occupancyType,
                minRent,
                maxRent,
                foodPreferences,
                amenityIds: amenities,
                availability,
              }}
            />
          </div>
          <button
            onClick={handleSearch}
            className="bg-[#5F259F] text-white px-6 py-2.5 rounded-md hover:bg-[#4a1d7a] transition-colors duration-300 font-medium"
          >
            Search
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-8 mt-4">
          <div className="relative">
            <select
              value={availableFor}
              onChange={(e) => setAvailableFor(e.target.value)}
              className="w-full px-4 py-2.5 border rounded-md focus:outline-none focus:ring-2 focus:ring-[#5F259F] appearance-none bg-white dark:bg-gray-700 dark:text-white dark:border-gray-600"
            >
              <option value={""}>Available For</option>
              <option value={property_availability.BOYS}>Boys</option>
              <option value={property_availability.GIRLS}>Girls</option>
              <option value={property_availability.BOTH}>Both</option>
            </select>
          </div>
          <div className="relative">
            <select
              value={occupancyType}
              onChange={(e) => setOccupancyType(e.target.value)}
              className="w-full px-4 py-2.5 border rounded-md focus:outline-none focus:ring-2 focus:ring-[#5F259F] appearance-none bg-white dark:bg-gray-700 dark:text-white dark:border-gray-600"
            >
              <option value={""}>Occupancy Type</option>
              <option value={occupancy_type.SINGLE}>Single Sharing</option>
              <option value={occupancy_type.DOUBLE}>Double Sharing</option>
              <option value={occupancy_type.TRIPLE}>Triple Sharing</option>
              <option value={occupancy_type.OTHERS}>Others</option>
            </select>
          </div>
          <div className="relative">
            <select
              value={preferredTenants}
              onChange={(e) => setPreferredTenants(e.target.value)}
              className="w-full px-4 py-2.5 border rounded-md focus:outline-none focus:ring-2 focus:ring-[#5F259F] appearance-none bg-white dark:bg-gray-700 dark:text-white dark:border-gray-600"
            >
              <option value={""}>Preferred Tenants</option>
              <option value={preferred_tenants.STUDENTS}>Students</option>
              <option value={preferred_tenants.ANYONE}>Anyone</option>
              <option value={preferred_tenants.WORKING_PROFESSIONALS}>
                {truncateString("Working Professionals", 15)}
              </option>
            </select>
          </div>
          <div className="relative">
            <input
              type="number"
              value={minRent}
              onChange={(e) => setMinRent(e.target.value)}
              placeholder="Min Rent"
              className="w-full px-4 py-2.5 border rounded-md focus:outline-none focus:ring-2 focus:ring-[#5F259F] bg-white dark:bg-gray-700 dark:text-white dark:border-gray-600"
            />
          </div>
          <div className="relative">
            <input
              type="number"
              value={maxRent}
              onChange={(e) => setMaxRent(e.target.value)}
              placeholder="Max Rent"
              className="w-full px-4 py-2.5 border rounded-md focus:outline-none focus:ring-2 focus:ring-[#5F259F] bg-white dark:bg-gray-700 dark:text-white dark:border-gray-600"
            />
          </div>
        </div>
        {showFoodPreferences && (
          <p className="hidden md:block text-gray-600 dark:text-gray-300 font-medium mt-6">
            Quick Filters
          </p>
        )}
        <button
          className="md:hidden block text-gray-600 dark:text-gray-300 font-medium mt-4"
          onClick={toggleMobileMenu}
        >
          {isMobileMenuOpen ? "- Hide Filters" : "+ Show Filters"}
        </button>
        <div
          className={`flex flex-wrap gap-4 mt-2 items-center ${
            isMobileMenuOpen ? "block" : "hidden"
          } md:flex`}
        >
          {showFoodPreferences && (
            <div className="relative">
              <select
                value={foodPreferences}
                onChange={(e) => setFoodPreferences(e.target.value)}
                className="w-full px-4 py-2.5 pr-10 border rounded-md focus:outline-none focus:ring-2 focus:ring-[#5F259F] appearance-none bg-white dark:bg-gray-700 dark:text-white dark:border-gray-600"
              >
                <option value={""}>Food Preferences</option>
                <option value={food_availability.NONE}>None</option>
                <option value={food_availability.VEGETARIAN}>Vegetarian</option>
                <option value={food_availability.NON_VEGETARIAN}>
                  Non Vegetarian
                </option>
                <option value={food_availability.BOTH}>Both</option>
              </select>
            </div>
          )}
          {showAmenities && (
            <div className="relative">
              <button
                className="w-full px-4 py-2.5 border border-gray-500 rounded-md focus:outline-none focus:ring-2 focus:ring-[#5F259F] appearance-none bg-white dark:bg-gray-700 dark:text-white dark:border-gray-600 flex items-center justify-between gap-3"
                onClick={toggleDropdown}
              >
                <p>Amenities</p>
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="#6b7280"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2.5}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>
              {isDropdownOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={toggleDropdown}
                  ></div>
                  <div className="absolute mt-2 w-64 bg-white dark:bg-gray-700 border rounded-md shadow-lg max-h-48 overflow-y-auto z-20 [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-thumb]:bg-gray-300 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-track]:bg-gray-100">
                    <div className="flex flex-wrap gap-2 p-4">
                      {console.log(amenities)}
                      {commonAmenities.map((amenity) => {
                        const isSelected = amenities.includes(amenity.id);
                        return (
                          <button
                            key={amenity.id}
                            onClick={() => toggleAmenity(amenity.id)}
                            className={`px-2 py-1 rounded-full border ${
                              isSelected
                                ? "border-[#5F259F] bg-[#5F259F]/10 text-[#5F259F]"
                                : "border-gray-200 dark:border-gray-600 hover:border-[#5F259F] text-gray-600 dark:text-gray-300 hover:text-[#5F259F]"
                            } transition-colors duration-200 flex items-center gap-2 text-xs`}
                          >
                            {amenity.name}
                            {isSelected && (
                              <svg
                                className="w-4 h-4"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M6 18L18 6M6 6l12 12"
                                />
                              </svg>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
          {showAvailability && (
            <div className="relative">
              <div className="ml-5 flex items-center space-x-2">
                <Checkbox
                  id="terms"
                  checked={availability === "AVAILABLEOCCUPIED"}
                  onCheckedChange={(checked) => {
                    toggleAvailability(
                      checked ? "AVAILABLEOCCUPIED" : "AVAILABLE"
                    );
                  }}
                />
                <label
                  htmlFor="terms"
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  Show Occupied Properties
                </label>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SearchPropertyBar;
