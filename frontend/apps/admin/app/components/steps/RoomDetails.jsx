"use client";
import { occupancy_type, property_availability, Loader } from "ui";
import { apiService } from "auth/services/apiService";
import { useEffect, useState } from "react";
export default function RoomDetails({ formData, updateFormData }) {
  const [newRoom, setNewRoom] = useState({
    occupancyType: "",
    name: "",
    rent: 0,
    numberOfBeds: 0,
    numberOfRooms: 0,
    numberOfAvailableRooms: 0,
    roomDimension: "Not Specified",
    roomAmenities: [],
  });
  const [commonAmenities, setCommonAmenities] = useState([]);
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
        setLoading(false);
      } catch (error) {
        console.error("Error fetching properties:", error);
      }
    };

    fetchAmenitiesAndRules();
  }, []);

  const handleAddAmenity = (amenityId) => {
    setNewRoom((prev) => ({
      ...prev,
      roomAmenities: prev.roomAmenities.includes(amenityId)
        ? prev.roomAmenities.filter((a) => a !== amenityId) // Remove if already selected
        : [...prev.roomAmenities, amenityId], // Add if not selected
    }));
  };

  const handleNewRoomChange = (e) => {
    const { name, value } = e.target;
    if (name === "occupancyType" && value !== occupancy_type.OTHERS) {
      setNewRoom((prev) => ({
        ...prev,
        numberOfBeds: 0,
        occupancyType: value,
      }));
    } else {
      setNewRoom((prev) => ({
        ...prev,
        [name]:
          name == "numberOfBeds" ||
          name == "numberOfRooms" ||
          name == "numberOfAvailableRooms" ||
          name == "rent"
            ? parseInt(value)
            : value,
      }));
    }
  };

  const handleAddRoom = () => {
    if (newRoom.occupancyType && newRoom.rent) {
      updateFormData({
        rooms: [...formData.rooms, { ...newRoom }],
      });
      setNewRoom({
        occupancyType: "",
        name: "",
        rent: 0,
        numberOfBeds: 0,
        numberOfRooms: 0,
        numberOfAvailableRooms: 0,
        roomDimension: "Not Specified",
        roomAmenities: [],
      });
    }
  };
  console.log(newRoom);
  const handleRemoveRoom = (indexToRemove) => {
    updateFormData({
      rooms: formData.rooms.filter((_, index) => index !== indexToRemove),
    });
  };

  return (
    <>
      {loading ? (
        <Loader />
      ) : (
        <div className="space-y-6">
          <h2 className="text-xl font-semibold text-gray-900">Room Details</h2>

          {/* Room List */}
          <div className="space-y-4">
            {formData.rooms.length > 0 && (
              <h3 className="text-lg font-medium text-gray-900">Added Rooms</h3>
            )}
            {formData.rooms.map((room, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-4 bg-white border rounded-lg shadow-sm"
              >
                <div className="space-y-1">
                  <p className="text-sm font-medium text-gray-900">
                    {room.occupancyType === occupancy_type.OTHERS
                      ? room.numberOfBeds + " Beds"
                      : room.occupancyType.charAt(0).toUpperCase() +
                        room.occupancyType.slice(1).toLowerCase()}{" "}
                    Occupancy
                  </p>
                  <p className="text-sm text-gray-500">
                    Name: {room.name}
                  </p>
                  <p className="text-sm text-gray-500">
                  Rent: ₹{room.rent}/month{" "}
                  </p>
                  {/* <p className="text-sm text-gray-500">
                    Room Dimensions: {room.roomDimension || "Not Specified"}
                  </p> */}
                  <p className="text-sm text-gray-500">
                    {room.numberOfAvailableRooms &&
                      `${room.numberOfAvailableRooms} out of ${room.numberOfRooms} rooms are available`}
                  </p>
                  <p className="text-sm text-gray-500">
                    Amenities:{" "}
                    {commonAmenities
                      .filter((amenity) =>
                        room.roomAmenities?.includes(amenity.id)
                      )
                      .map((amenity) => amenity.name)
                      .join(", ")}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveRoom(index)}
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
          {/* Add New Room Form */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Add New Room Configuration
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="occupancyType"
                  className="block text-sm font-medium text-gray-700"
                >
                  Occupancy Type *
                </label>
                <select
                  id="occupancyType"
                  name="occupancyType"
                  value={newRoom.occupancyType}
                  onChange={handleNewRoomChange}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 text-gray-700"
                >
                  <option value="">Select type</option>
                  <option value={occupancy_type.SINGLE_SHARING}>
                    {occupancy_type.SINGLE_SHARING}
                  </option>
                  <option value={occupancy_type.DOUBLE_SHARING}>
                    {occupancy_type.DOUBLE_SHARING}
                  </option>
                  <option value={occupancy_type.TRIPLE_SHARING}>
                    {occupancy_type.TRIPLE_SHARING}
                  </option>
                  <option value={occupancy_type.FOUR_SHARING}>
                    {occupancy_type.FOUR_SHARING}
                  </option>
                  <option value={occupancy_type.OTHERS}>
                    {occupancy_type.OTHERS}
                  </option>
                </select>
              </div>
              {newRoom.occupancyType === occupancy_type.OTHERS && (
                <div>
                  <label
                    htmlFor="numberOfBeds"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Number of Beds *
                  </label>
                  <input
                    type="number"
                    id="numberOfBeds"
                    name="numberOfBeds"
                    value={newRoom.numberOfBeds || 0}
                    onChange={handleNewRoomChange}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                  />
                </div>
              )}
              <div>
                <label
                  htmlFor="name"
                  className="block text-sm font-medium text-gray-700"
                >
                  Room Name
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={newRoom.name}
                  onChange={handleNewRoomChange}
                  placeholder="e.g., Single Sharing AC Room"
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                />
              </div>
              <div>
                <label
                  htmlFor="rent"
                  className="block text-sm font-medium text-gray-700"
                >
                  Monthly Rent *
                </label>
                <div className="mt-1 relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <span className="text-gray-500">₹</span>
                  </div>
                  <input
                    type="number"
                    id="rent"
                    name="rent"
                    value={newRoom.rent || 0}
                    onChange={handleNewRoomChange}
                    className="pl-7 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                  />
                </div>
              </div>

              {/* <div>
                <label
                  htmlFor="roomDimension"
                  className="block text-sm font-medium text-gray-700"
                >
                  Room Dimension
                </label>
                <input
                  type="text"
                  id="roomDimension"
                  name="roomDimension"
                  value={newRoom.roomDimension}
                  onChange={handleNewRoomChange}
                  placeholder="e.g., 12x10 ft"
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                />
              </div> */}
              <div>
                <label
                  htmlFor="numberOfRooms"
                  className="block text-sm font-medium text-gray-700"
                >
                  Total Number of Beds *
                </label>
                <input
                  type="number"
                  id="numberOfRooms"
                  name="numberOfRooms"
                  value={newRoom.numberOfRooms || 0}
                  onChange={handleNewRoomChange}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                />
              </div>
              <div>
                <label
                  htmlFor="numberOfAvailableRooms"
                  className="block text-sm font-medium text-gray-700"
                >
                  Number of Available Beds *
                </label>
                <input
                  type="number"
                  id="numberOfAvailableRooms"
                  name="numberOfAvailableRooms"
                  value={newRoom.numberOfAvailableRooms || 0}
                  onChange={handleNewRoomChange}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                />
              </div>
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900 my-4">
                Amenities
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
                        newRoom.roomAmenities.includes(amenity.id)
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

            <button
              type="button"
              onClick={handleAddRoom}
              className="mt-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-[#5F259F] hover:bg-[#4a1d7a] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
            >
              Add Room
            </button>
          </div>
        </div>
      )}
    </>
  );
}
