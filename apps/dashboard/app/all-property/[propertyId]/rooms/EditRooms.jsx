"use client";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { occupancy_type, user_role, Loader } from "ui";
import toast from "react-hot-toast";
import { apiService } from "auth/services/apiService";

function EditRooms({ propertyId, role=user_role.ADMIN }) {
  const router = useRouter();
  const editRoomRef = useRef(null);
  const [rooms, setRooms] = useState(null);
  const [loading, setLoading] = useState(false);
  const [editRoom, setEditRoom] = useState(null);
  const [commonAmenities, setCommonAmenities] = useState([]);
  const [updatingRooms, setUpdatingRooms] = useState(new Set());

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

  const updateAvailableRooms = async (roomId, newAvailableRooms) => {
    // Find the room to get previous value for rollback
    const room = rooms.find(r => r.id === roomId);
    const prevAvailableRooms = room.numberOfAvailableRooms;

    // Optimistically update the UI
    setRooms(prevRooms => 
      prevRooms.map(r => 
        r.id === roomId 
          ? { ...r, numberOfAvailableRooms: newAvailableRooms }
          : r
      )
    );

    // Add to updating set
    setUpdatingRooms(prev => new Set(prev).add(roomId));

    try {
      const { data, error } = await apiService({
        url: `/property/rooms/${roomId}`,
        method: "PUT",
        data: { numberOfAvailableRooms: newAvailableRooms },
      });

      if (error) {
        // Revert on error
        setRooms(prevRooms => 
          prevRooms.map(r => 
            r.id === roomId 
              ? { ...r, numberOfAvailableRooms: prevAvailableRooms }
              : r
          )
        );
        toast.error(error.message || "Failed to update available rooms");
        return;
      }

      toast.success("Available rooms updated successfully");
    } catch (error) {
      // Revert on error
      setRooms(prevRooms => 
        prevRooms.map(r => 
          r.id === roomId 
            ? { ...r, numberOfAvailableRooms: prevAvailableRooms }
            : r
        )
      );
      toast.error("Failed to update available rooms");
      console.error("Error updating available rooms:", error);
    } finally {
      // Remove from updating set
      setUpdatingRooms(prev => {
        const newSet = new Set(prev);
        newSet.delete(roomId);
        return newSet;
      });
    }
  };

  const handleCounterChange = (roomId, change, directValue = null) => {
    const room = rooms.find(r => r.id === roomId);
    if (!room) return;

    let newValue;
    if (directValue !== null) {
      newValue = Number(directValue);
    } else {
      newValue = room.numberOfAvailableRooms + change;
    }

    // Ensure bounds
    newValue = Math.max(0, Math.min(room.numberOfRooms, newValue));

    // Only update if value actually changed
    if (newValue !== room.numberOfAvailableRooms) {
      updateAvailableRooms(roomId, newValue);
    }
  };

  const handleDirectInput = (roomId, value) => {
    const numValue = parseInt(value) || 0;
    handleCounterChange(roomId, 0, numValue);
  };

//   const handleUpdateRoom = async (roomId) => {
//     if (
//       !editRoom.numberOfRooms ||
//       !editRoom.numberOfAvailableRooms
//     ) {
//       toast.error("Please fill in all required fields");
//       return;
//     }

//     if (editRoom.numberOfAvailableRooms > editRoom.numberOfRooms) {
//       toast.error("Available rooms cannot exceed total rooms");
//       return;
//     }

//     // Get the original room data
//     const originalRoom = rooms.find((room) => room.id === roomId);

//     // Create an object with only the changed fields
//     const changes = {};
//     Object.keys(editRoom).forEach((key) => {
//       if (editRoom[key] !== originalRoom[key]) {
//         changes[key] = editRoom[key];
//       }
//     });

//     try {
//       console.log(changes);
//       setLoading(true);
//       const { data, error } = await apiService({
//         url: `/property/rooms/${roomId}`,
//         method: "PUT",
//         data: changes, // Send only the changed fields
//       });
//       if (error) {
//         toast.error(error.message || "Something went wrong");
//         console.error("Error updating room:", error);
//         return;
//       }
//       toast.success("Room updated successfully");
//       setEditRoom(null);
//       fetchProperty();
//     } catch (error) {
//       toast.error("Error updating room");
//       console.error("Error updating room:", error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleEditRoomChange = (e) => {
//     const { name, value } = e.target;
//     setEditRoom((prev) => ({ ...prev, [name]: value }));
//   };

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
                      className="flex flex-col md:flex-row gap-4 items-center justify-between p-4 bg-white border rounded-lg shadow-sm"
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
                          Rent: ₹{room.rent}/month{" "}
                        </p>
                        <p className="text-sm text-gray-500">
                          {room.numberOfAvailableRooms > 0 &&
                            `${room.numberOfAvailableRooms} out of ${room.numberOfRooms} beds are available`}
                        {room.numberOfAvailableRooms === 0 &&
                            "No rooms available"}
                        </p>

                        {/* <div className="flex gap-2">
                          <button
                            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-[#5F259F] hover:bg-[#4a1d7a] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                            onClick={() => setEditRoom(room)}
                          >
                            Edit
                          </button>
                        </div> */}
                      </div>
                      
                      {/* Counter Component */}
                      <div className="flex flex-col md:flex-row items-center gap-2">
                        <span className="text-sm text-gray-600 mr-2">Available Beds:</span>
                        <div className="flex items-center gap-1 border rounded-lg p-1">
                          <button
                            onClick={() => handleCounterChange(room.id, -1)}
                            disabled={room.numberOfAvailableRooms <= 0 || updatingRooms.has(room.id)}
                            className="w-8 h-8 rounded flex items-center justify-center bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed text-gray-600 hover:text-gray-800"
                          >
                            −
                          </button>
                          <input
                            type="number"
                            value={room.numberOfAvailableRooms || 0}
                            onChange={(e) => handleDirectInput(room.id, e.target.value)}
                            disabled={updatingRooms.has(room.id)}
                            min={0}
                            max={room.numberOfRooms}
                            className="w-16 h-8 text-center border-0 outline-none bg-transparent disabled:opacity-50"
                          />
                          <button
                            onClick={() => handleCounterChange(room.id, 1)}
                            disabled={room.numberOfAvailableRooms >= room.numberOfRooms || updatingRooms.has(room.id)}
                            className="w-8 h-8 rounded flex items-center justify-center bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed text-gray-600 hover:text-gray-800"
                          >
                            +
                          </button>
                        </div>
                        {updatingRooms.has(room.id) && (
                          <div className="w-4 h-4 border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin"></div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export { EditRooms };
