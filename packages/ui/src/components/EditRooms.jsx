"use client";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { occupancy_type, user_role } from "ui/lib/enums";
import toast from "react-hot-toast";
import { apiService } from "auth/services/apiService";
import { Loader } from "./Loader";

function EditRooms({ propertyId, role=user_role.ADMIN }) {
  const router = useRouter();
  const editRoomRef = useRef(null);
  const [rooms, setRooms] = useState(null);
  const [loading, setLoading] = useState(false);
  const [editRoom, setEditRoom] = useState(null);
  const [commonAmenities, setCommonAmenities] = useState([]);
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
  const [showAddRoom, setShowAddRoom] = useState(false);
  // Fetch property data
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
      const roomsData = data.data.rooms;
      setRooms(roomsData);
    }
    setLoading(false);
  };
  useEffect(() => {
    fetchProperty();
  }, [propertyId]);

  // Fetch amenities
  useEffect(() => {
    setLoading(true);
    const fetchAmenitiesAndRules = async () => {
      try {
        const responseAmenities = await apiService({
          url: "/amenity-house-rule/amenities",
          method: "GET",
        });

        if (responseAmenities.error) {
          toast.error("Error fetching amenities");
          console.error("Error fetching amenities:", responseAmenities.error);
        } else {
          setCommonAmenities(responseAmenities?.data?.data || []);
        }
      } catch (error) {
        toast.error("Error fetching amenities");
        console.error("Error fetching amenities:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAmenitiesAndRules();
  }, []);

  const handleAddAmenity = (amenityId) => {
    setEditRoom((prev) => ({
      ...prev,
      roomAmenities: prev.roomAmenities.includes(amenityId)
        ? prev.roomAmenities.filter((a) => a !== amenityId) // Remove if already selected
        : [...prev.roomAmenities, amenityId], // Add if not selected
    }));
  };
  const handleUpdateRoom = async (roomId) => {
    // Basic validation
    if (
      !editRoom.occupancyType ||
      !editRoom.name ||
      !editRoom.rent ||
      !editRoom.numberOfRooms ||
      !editRoom.numberOfAvailableRooms
    ) {
      toast.error("Please fill in all required fields");
      return;
    }

    if (editRoom.numberOfAvailableRooms > editRoom.numberOfRooms) {
      toast.error("Available rooms cannot exceed total rooms");
      return;
    }

    // Get the original room data
    const originalRoom = rooms.find((room) => room.id === roomId);

    // Create an object with only the changed fields
    const changes = {};
    Object.keys(editRoom).forEach((key) => {
      if (editRoom[key] !== originalRoom[key]) {
        changes[key] = editRoom[key];
      }
    });

    try {
      console.log(changes);
      setLoading(true);
      const { data, error } = await apiService({
        url: `/property/rooms/${roomId}`,
        method: "PUT",
        data: changes, // Send only the changed fields
      });
      if (error) {
        toast.error(error.message || "Something went wrong");
        console.error("Error updating room:", error);
        return;
      }
      toast.success("Room updated successfully");
      setEditRoom(null);
      fetchProperty();
    } catch (error) {
      toast.error("Error updating room");
      console.error("Error updating room:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleEditRoomChange = (e) => {
    const { name, value } = e.target;
    setEditRoom((prev) => ({ ...prev, [name]: value }));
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
          name === "numberOfBeds" ||
          name === "numberOfRooms" ||
          name === "numberOfAvailableRooms" ||
          name === "rent"
            ? parseInt(value)
            : value,
      }));
    }
  };

  const handleAddNewRoom = async () => {
    // Basic validation
    if (
      !newRoom.occupancyType ||
      !newRoom.name ||
      !newRoom.rent ||
      !newRoom.numberOfRooms ||
      !newRoom.numberOfAvailableRooms
    ) {
      toast.error("Please fill in all required fields");
      return;
    }

    if (newRoom.numberOfAvailableRooms > newRoom.numberOfRooms) {
      toast.error("Available rooms cannot exceed total rooms");
      return;
    }

    try {
      setLoading(true);
      const { data, error } = await apiService({
        url: `/property/${propertyId}/rooms`,
        method: "POST",
        data: {
          rooms: [newRoom],
        },
      });

      if (error) {
        toast.error(error.message || "Something went wrong");
        console.error("Error adding room:", error);
        return;
      }

      toast.success("Room added successfully");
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
      setShowAddRoom(false);
      fetchProperty();
    } catch (error) {
      toast.error("Error adding room");
      console.error("Error adding room:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddAmenityToNewRoom = (amenityId) => {
    setNewRoom((prev) => ({
      ...prev,
      roomAmenities: prev.roomAmenities.includes(amenityId)
        ? prev.roomAmenities.filter((a) => a !== amenityId) // Remove if already selected
        : [...prev.roomAmenities, amenityId], // Add if not selected
    }));
  };

  console.log(rooms);

  // Add this useEffect after your other hooks
  useEffect(() => {
    if (editRoom && editRoomRef.current) {
      editRoomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [editRoom]);

  return (
    <>
      {loading || !rooms ? (
        <Loader />
      ) : (
        <div className="min-h-screen bg-gray-50 p-6">
          <div className="max-w-7xl mx-auto">
            <h1 className="text-3xl font-bold text-accent-foreground mb-8">
              Rooms
            </h1>
            {/* Form Content */}
            <div className="bg-card rounded-lg shadow-lg p-6">
              <div className="space-y-6">
                {rooms.length > 0 && (
                  <h2 className="text-xl font-semibold text-gray-900">
                    Current Rooms
                  </h2>
                )}

                {/* Room List */}
                <div className="space-y-4">
                  {rooms.map((room, index) => (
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
                          Room Dimensions:{" "}
                          {room.roomDimension || "Not Specified"}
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

                        <div className="flex gap-2">
                          <button
                            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-[#5F259F] hover:bg-[#4a1d7a] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                            onClick={() => setEditRoom(room)}
                          >
                            Edit
                          </button>
                          {/* <button
                            className="bg-indigo-600 hover:bg-indigo-900 text-white px-2 py-1 rounded-md"
                            onClick={() =>
                              router.push(`/all-property/${property.id}/media`)
                            }
                          >
                            Delete
                          </button> */}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Add New Room Button */}
                
                {role === user_role.ADMIN && (<div className="flex justify-end">
                  <button
                    className="bg-[#5F259F] hover:bg-[#4a1d7a] text-white px-4 py-2 rounded-md"
                    onClick={() => setShowAddRoom(!showAddRoom)}
                  >
                    {showAddRoom ? "Cancel" : "Add New Room"}
                  </button>
                </div>)}

                {/* Add New Room Form */}
                {showAddRoom && role === user_role.ADMIN && (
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

                      <div className="mb-4">
                        <div className="flex flex-wrap gap-2">
                          {commonAmenities.map((amenity) => (
                            <button
                              key={amenity.id}
                              type="button"
                              onClick={() =>
                                handleAddAmenityToNewRoom(amenity.id)
                              }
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
                      onClick={handleAddNewRoom}
                      className="mt-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-[#5F259F] hover:bg-[#4a1d7a] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                    >
                      Add Room
                    </button>
                  </div>
                )}

                {/* Edit Room Form */}
                {editRoom && (
                  <div className="bg-gray-50 p-4 rounded-lg" ref={editRoomRef}>
                    <h3 className="text-lg font-medium text-gray-900 mb-4">
                      Update Room Configuration
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {role === user_role.ADMIN && (<div>
                        <label
                          htmlFor="occupancyType"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Occupancy Type *
                        </label>
                        <select
                          id="occupancyType"
                          name="occupancyType"
                          value={editRoom.occupancyType}
                          onChange={handleEditRoomChange}
                          disabled={role !== user_role.ADMIN}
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
                      </div>)}
                      {editRoom.occupancyType === occupancy_type.OTHERS && role === user_role.ADMIN && (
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
                            value={editRoom.numberOfBeds || 0}
                            onChange={handleEditRoomChange}
                          disabled={role !== user_role.ADMIN}
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                          />
                        </div>
                      )}
                      {role === user_role.ADMIN && (<div>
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
                          value={editRoom.name}
                          disabled={role !== user_role.ADMIN}
                          onChange={handleEditRoomChange}
                          placeholder="e.g., Single Sharing AC Room"
                          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                        />
                      </div>)}
                      {role === user_role.ADMIN && (<div>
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
                            value={editRoom.rent || 0}
                          disabled={role !== user_role.ADMIN}
                          onChange={handleEditRoomChange}
                            className="pl-7 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                          />
                        </div>
                      </div>)}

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
                          value={editRoom.roomDimension}
                          onChange={handleEditRoomChange}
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
                          value={editRoom.numberOfRooms || 0}
                          onChange={handleEditRoomChange}
                          className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 ${role !== user_role.ADMIN ? "border-[#5F259F]" : ""}`}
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
                          value={editRoom.numberOfAvailableRooms || 0}
                          onChange={handleEditRoomChange}
                          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                        />
                      </div>
                    </div>
                    {role === user_role.ADMIN && (
                    <div>
                      <h2 className="text-xl font-semibold text-gray-900 my-4">
                        Amenities
                      </h2>

                      <div className="mb-4">
                        <div className="flex flex-wrap gap-2">
                          {commonAmenities.map((amenity) => (
                            <button
                              key={amenity.id}
                              type="button"
                              disabled={role !== user_role.ADMIN}
                              onClick={() => handleAddAmenity(amenity.id)}
                              className={`px-3 py-1 rounded-full text-sm font-medium border ${
                                editRoom.roomAmenities.includes(amenity.id)
                                  ? "bg-[#5F259F] text-white"
                                  : "border-gray-300 text-gray-700 hover:bg-gray-200"
                              }`}
                            >
                              {amenity.name}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>)}

                    <button
                      type="button"
                      onClick={() => handleUpdateRoom(editRoom.id)}
                      className="mt-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-[#5F259F] hover:bg-[#4a1d7a] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                    >
                      Update
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export { EditRooms };
