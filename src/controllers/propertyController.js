import {
  PrismaClient,
  occupancy_type,
  property_status,
  user_role,
  visit_status,
} from "@prisma/client";
import cloudinary from "cloudinary";
const prisma = new PrismaClient();

cloudinary.v2.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

/**
 * @desc Create a new property with rooms and images
 * @route POST /create
 * @access Private (ADMIN/PROPERTY_OWNER only)
 */
const createProperty = async (req, res) => {
  try {
    const {
      name,
      description,
      address,
      city,
      pinCode,
      googleMapLocation,
      landmarks,
      latitude,
      longitude,
      depositAmount,
      noticePeriod,
      noticePeriodUnit,
      availableFor,
      preferredTenants,
      operatingSince,
      electricityCharges,
      foodAvailability,
      gateClosingTime,
      propertyAmenities,
      propertyHouseRules,
      rooms,
      images,
    } = req.body;
    console.log("rooms", rooms);
    if (!name || !address || !city) {
      return res.status(400).json({
        status: "error",
        message: "Name, address and city are required",
      });
    }
    const totalBeds =
      rooms?.reduce((sum, room) => sum + Number(room.numberOfRooms), 0) || 0;
    const totalAvailableBeds =
      rooms?.reduce(
        (sum, room) => sum + Number(room.numberOfAvailableRooms),
        0
      ) || 0;
    console.log("totalBeds", totalBeds);
    console.log("totalAvailableBeds", totalAvailableBeds);
    let hasAvailableRoomsGreaterThanRooms = false;
    rooms?.forEach((room) => {
      if (Number(room.numberOfAvailableRooms) > Number(room.numberOfRooms)) {
        hasAvailableRoomsGreaterThanRooms = true;
      }
    });
    if (hasAvailableRoomsGreaterThanRooms) {
      console.log(
        "Number of available rooms cannot be greater than total number of rooms"
      );
      return res.status(400).json({
        status: "error",
        message:
          "Number of available rooms cannot be greater than total number of rooms",
      });
    }
    const newProperty = await prisma.$transaction(async (prisma) => {
      const property = await prisma.property.create({
        data: {
          name,
          description,
          address,
          city,
          pinCode,
          googleMapLocation,
          landmarks,
          latitude,
          longitude,
          depositAmount,
          noticePeriod: Number(noticePeriod),
          noticePeriodUnit,
          availableFor,
          preferredTenants,
          operatingSince,
          electricityCharges,
          foodAvailability,
          gateClosingTime,
          ownerId: req.user.id,
          managerId: req.user.role === user_role.ADMIN ? req.user.id : null,
          totalBeds,
          totalAvailableBeds,
          status:
            req.user.role === user_role.ADMIN
              ? property_status.UNLISTED
              : property_status.PENDING_APPROVAL,
          propertyAmenities,
          propertyHouseRules,
          rooms: {
            create:
              rooms?.map((room) => ({
                occupancyType: room.occupancyType,
                name: room.name,
                numberOfBeds:
                  room.occupancyType === occupancy_type.SINGLE_SHARING
                    ? 1
                    : room.occupancyType === occupancy_type.DOUBLE_SHARING
                      ? 2
                      : room.occupancyType === occupancy_type.TRIPLE_SHARING
                        ? 3
                        : room.occupancyType === occupancy_type.FOUR_SHARING
                          ? 4
                          : Number(room.numberOfBeds),
                rent: Number(room.rent),
                roomDimension: room.roomDimension,
                numberOfRooms: Number(room.numberOfRooms),
                numberOfAvailableRooms: Number(room.numberOfAvailableRooms),
                roomAmenities: room.roomAmenities || [],
              })) || [],
          },
          images: {
            create:
              images?.map((image) => ({
                url: image.url,
                title: image.title,
                tag: image.tag,
                order: image.order,
                type: image.type,
                description: image.description,
              })) || [],
          },
        },
        include: {
          rooms: true,
          images: true,
          owner: {
            select: {
              id: true,
              name: true,
              phone: true,
              email: true,
            },
          },
          manager: {
            select: {
              id: true,
              name: true,
              phone: true,
              email: true,
            },
          },
        },
      });

      return property;
    });

    return res.status(201).json({
      status: "success",
      message: "Property created successfully",
      data: newProperty,
    });
  } catch (error) {
    console.error("Error in createProperty:", error);
    return res.status(500).json({
      status: "error",
      message: "Error creating property",
    });
  }
};

/**
 * @desc Get all properties with filters and pagination
 * @route GET /all
 * @access Public
 */
const getAllProperties = async (req, res) => {
  try {
    const {
      // Pagination
      page = 1,
      limit = 10,

      // Filters
      search, // Search in name/description/address
      address, // Specific address search
      city,
      availableFor, // BOYS/GIRLS/BOTH
      preferredTenants, // STUDENTS/WORKING_PROFESSIONALS/ANYONE
      foodAvailability, // VEGETARIAN/NON_VEGETARIAN/BOTH/NONE
      minRent,
      maxRent,
      amenityIds, // Array of amenity IDs
      occupancyType, // SINGLE/DOUBLE/TRIPLE/OTHERS
      status = property_status.AVAILABLE, // Default to show only available properties
    } = req.query;

    // Build filter conditions
    const where = {
      status: status === "ALL" ? undefined : status,
      AND: [],
    };
    if (status === "AVAILABLEOCCUPIED") {
      where.status = {
        in: [property_status.AVAILABLE, property_status.OCCUPIED],
      };
    }
    // Search filter (general search across multiple fields)
    if (address) {
      where.OR = [
        { name: { contains: address, mode: "insensitive" } },
        { description: { contains: address, mode: "insensitive" } },
        { address: { contains: address, mode: "insensitive" } },
        { pinCode: { contains: address, mode: "insensitive" } },
      ];
    }

    // Specific address search (if provided directly)
    // if (address) {
    //   where.address = { contains: address, mode: "insensitive" };
    // }

    if (city) {
      where.city = { contains: city, mode: "insensitive" };
    }

    // Property type filters
    if (availableFor) where.availableFor = availableFor;
    if (preferredTenants) where.preferredTenants = preferredTenants;
    if (foodAvailability) where.foodAvailability = foodAvailability;

    // Rent range filter
    if (minRent || maxRent) {
      where.rooms = {
        some: {
          AND: [
            minRent ? { rent: { gte: parseFloat(minRent) } } : {},
            maxRent ? { rent: { lte: parseFloat(maxRent) } } : {},
          ],
        },
      };
    }

    // Amenities filter
    if (amenityIds) {
      let amenityIdsArray = [];
      if (!Array.isArray(amenityIds)) {
        amenityIdsArray = [amenityIds]; // Convert single string into an array
      } else {
        amenityIdsArray = amenityIds;
      }
      where.AND = [
        {
          propertyAmenities: {
            // hasSome: {
            //   amenityId: {
            //     in: Array.isArray(amenityIds) ? amenityIds : [amenityIds],
            //   },
            // },
            hasSome: amenityIdsArray,
          },
        },
        {
          rooms: {
            some: {
              roomAmenities: {
                // some: {
                //   amenityId: {
                //     in: Array.isArray(amenityIds) ? amenityIds : [amenityIds],
                //   },
                // },
                hasSome: amenityIdsArray,
              },
            },
          },
        },
      ];
    }

    // Occupancy type filter
    if (occupancyType) {
      where.rooms = {
        some: {
          occupancyType: occupancyType,
          ...(where.rooms?.some || {}), // Merge with existing room filters if any
        },
      };
    }

    // Get total count for pagination
    const total = await prisma.property.count({ where });

    // Get properties with pagination
    const properties = await prisma.property.findMany({
      where,
      include: {
        rooms: true,
        images: {
          orderBy: {
            order: "asc",
          },
        },
        owner: {
          select: {
            id: true,
            name: true,
            username: true,
            phone: true,
            email: true,
            profileImage: true,
            city: true,
            gender: true,
          },
        },
        manager: {
          select: {
            id: true,
            name: true,
            username: true,
            phone: true,
            email: true,
            profileImage: true,
            city: true,
            gender: true,
          },
        },
      },
      skip: (parseInt(page) - 1) * parseInt(limit),
      take: parseInt(limit),
      orderBy: {
        createdAt: "desc",
      },
    });
    return res.status(200).json({
      status: "success",
      message: "Properties fetched successfully",
      data: {
        properties,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(total / parseInt(limit)),
        },
      },
    });
  } catch (error) {
    console.error("Error in getAllProperties:", error);
    return res.status(500).json({
      status: "error",
      message: "Error fetching properties",
    });
  }
};

/**
 * @desc Get property by ID with all details for admin
 * @route GET /api/properties/:id
 * @access Public
 */
const getPropertyById = async (req, res) => {
  try {
    const { id } = req.params;

    const property = await prisma.property.findUnique({
      where: { id },
      include: {
        rooms: true,
        images: {
          orderBy: {
            order: "asc",
          },
        },
        visits: true,
        bookings: true,
        owner: {
          select: {
            id: true,
            name: true,
            phone: true,
            email: true,
          },
        },
        manager: {
          select: {
            id: true,
            name: true,
            phone: true,
            email: true,
          },
        },
      },
    });

    if (!property) {
      return res.status(404).json({
        status: "error",
        message: "Property not found",
      });
    }

    return res.status(200).json({
      status: "success",
      message: "Property fetched successfully",
      data: property,
    });
  } catch (error) {
    console.error("Error in getPropertyById:", error);
    return res.status(500).json({
      status: "error",
      message: "Error fetching property",
    });
  }
};
/**
 * @desc Get property by ID with relevant details for user
 * @route GET /api/properties/:id
 * @access Public
 */
const getPropertyByIdUser = async (req, res) => {
  try {
    const { id } = req.params;

    const property = await prisma.property.findUnique({
      where: { id },
      include: {
        rooms: true,
        images: {
          orderBy: {
            order: "asc",
          },
        },
        manager: {
          select: {
            id: true,
            name: true,
            phone: true,
            email: true,
          },
        },
      },
    });

    if (!property) {
      return res.status(404).json({
        status: "error",
        message: "Property not found",
      });
    }

    return res.status(200).json({
      status: "success",
      message: "Property fetched successfully",
      data: property,
    });
  } catch (error) {
    console.error("Error in getPropertyById:", error);
    return res.status(500).json({
      status: "error",
      message: "Error fetching property",
    });
  }
};
/**
 * @desc Get property by ID with limited details for booking
 * @route GET /api/properties/:id
 * @access Public
 */
const getPropertyByIdBooking = async (req, res) => {
  try {
    const { id } = req.params;

    const property = await prisma.property.findUnique({
      where: { id },
      include: {
        rooms: true,
        manager: {
          select: {
            id: true,
            name: true,
            phone: true,
            email: true,
          },
        },
      },
    });

    if (!property) {
      return res.status(404).json({
        status: "error",
        message: "Property not found",
      });
    }

    return res.status(200).json({
      status: "success",
      message: "Property fetched successfully",
      data: property,
    });
  } catch (error) {
    console.error("Error in getPropertyById:", error);
    return res.status(500).json({
      status: "error",
      message: "Error fetching property",
    });
  }
};
/**
 * @desc Update property details
 * @route PUT /api/properties/:id
 * @access Private (ADMIN only)
 */
const updateProperty = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      name,
      description,
      address,
      city,
      pinCode,
      googleMapLocation,
      landmarks,
      latitude,
      longitude,
      depositAmount,
      noticePeriod,
      noticePeriodUnit,
      availableFor,
      preferredTenants,
      operatingSince,
      electricityCharges,
      foodAvailability,
      gateClosingTime,
      status,
      propertyAmenities,
      propertyHouseRules,
      rooms,
      images,
      ownerId,
      managerId,
    } = req.body;

    // Check if property exists
    const existingProperty = await prisma.property.findUnique({
      where: { id },
    });

    if (!existingProperty) {
      console.log("Property not found");
      return res.status(404).json({
        status: "error",
        message: "Property not found",
      });
    }
    if (managerId) {
      // change managerId in visits table
      await prisma.visit.updateMany({
        where: { propertyId: id },
        data: { managerId },
      });
      // change managerId in property table
      await prisma.property.update({
        where: { id },
        data: { managerId },
      });
    }
    // Calculate total beds if rooms are being updated
    const totalBeds =
      rooms?.reduce((sum, room) => sum + room.numberOfRooms, 0) ||
      existingProperty.totalBeds;
    const totalAvailableBeds =
      rooms?.reduce((sum, room) => sum + room.numberOfAvailableRooms, 0) ||
      existingProperty.totalAvailableBeds;

    // check if any room in rooms array has numberOfAvailableRooms greater than numberOfRooms
    const hasAvailableRoomsGreaterThanRooms = rooms?.some(
      (room) => room.numberOfAvailableRooms > room.numberOfRooms
    );
    if (hasAvailableRoomsGreaterThanRooms) {
      console.log(
        "Number of available rooms cannot be greater than total number of rooms"
      );
      return res.status(400).json({
        status: "error",
        message:
          "Number of available rooms cannot be greater than total number of rooms",
      });
    }
    // Update property with transaction
    const updatedProperty = await prisma.$transaction(async (prisma) => {
      // Delete existing relationships if new data is provided
      if (rooms) {
        await prisma.room.deleteMany({
          where: { propertyId: id },
        });
      }

      if (images) {
        await prisma.propertyImage.deleteMany({
          where: { propertyId: id },
        });
      }

      // Update property with new data
      return await prisma.property.update({
        where: { id },
        data: {
          name,
          description,
          address,
          city,
          pinCode,
          googleMapLocation,
          landmarks,
          latitude,
          longitude,
          depositAmount,
          noticePeriod,
          noticePeriodUnit,
          availableFor,
          preferredTenants,
          operatingSince,
          electricityCharges,
          foodAvailability,
          gateClosingTime,
          status,
          totalBeds,
          totalAvailableBeds,
          ownerId,
          managerId,
          propertyAmenities,
          propertyHouseRules,
          rooms: rooms
            ? {
                create: rooms.map((room) => ({
                  occupancyType: room.occupancyType,
                  name: room.name,
                  numberOfBeds:
                    room.occupancyType === occupancy_type.SINGLE_SHARING
                      ? 1
                      : room.occupancyType === occupancy_type.DOUBLE_SHARING
                        ? 2
                        : room.occupancyType === occupancy_type.TRIPLE_SHARING
                          ? 3
                          : room.occupancyType === occupancy_type.FOUR_SHARING
                            ? 4
                            : Number(room.numberOfBeds),
                  rent: Number(room.rent),
                  roomDimension: room.roomDimension,
                  numberOfRooms: Number(room.numberOfRooms),
                  numberOfAvailableRooms: Number(room.numberOfAvailableRooms),
                  roomAmenities: room.roomAmenities || [],
                })),
              }
            : undefined,
          images: images
            ? {
                create: images.map((image) => ({
                  url: image.url,
                  title: image.title,
                  tag: image.tag,
                  order: image.order,
                  type: image.type,
                  description: image.description,
                })),
              }
            : undefined,
          propertyAmenities: propertyAmenities,
          propertyHouseRules: propertyHouseRules,
        },
        include: {
          owner: true,
          manager: true,
          rooms: true,
          images: true,
        },
      });
    });

    return res.status(200).json({
      status: "success",
      message: "Property updated successfully",
      data: updatedProperty,
    });
  } catch (error) {
    console.error("Error in updateProperty:", error);
    return res.status(500).json({
      status: "error",
      message: "Error updating property",
    });
  }
};

/**
 * @desc Delete property
 * @route DELETE /api/properties/:id
 * @access Private (ADMIN only)
 */
const deleteProperty = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if property exists
    const property = await prisma.property.findUnique({
      where: { id },
    });

    if (!property) {
      console.log("Property not found");
      return res.status(404).json({
        status: "error",
        message: "Property not found",
      });
    }

    // Delete property and all related data in a transaction
    await prisma.$transaction(async (prisma) => {
      // Delete all related data first
      await prisma.room.deleteMany({
        where: { propertyId: id },
      });
      await prisma.visit.deleteMany({
        where: { propertyId: id },
      });
      await prisma.booking.deleteMany({
        where: { propertyId: id },
      });
      await prisma.review.deleteMany({
        where: { propertyId: id },
      });
      await prisma.propertyImage.deleteMany({
        where: { propertyId: id },
      });
      // Finally delete the property
      await prisma.property.delete({
        where: { id },
      });
    });

    return res.status(200).json({
      status: "success",
      message: "Property deleted successfully",
    });
  } catch (error) {
    console.error("Error in deleteProperty:", error);
    return res.status(500).json({
      status: "error",
      message: "Error deleting property",
    });
  }
};

/**
 * @desc Update room details
 * @route PATCH /api/properties/rooms/:roomId
 * @access Private (ADMIN and PROPERTY_OWNER)
 */
const updateRoomDetails = async (req, res) => {
  try {
    const { roomId } = req.params;
    const {
      numberOfRooms,
      name,
      numberOfAvailableRooms,
      // Additional fields only for admin
      occupancyType,
      numberOfBeds,
      rent,
      roomDimension,
      roomAmenities,
    } = req.body;

    console.log(req.body);

    // Check if room exists
    const existingRoom = await prisma.room.findUnique({
      where: { id: roomId },
      include: {
        property: true,
      },
    });

    if (!existingRoom) {
      return res.status(404).json({
        status: "error",
        message: "Room not found",
      });
    }

    // For property owners, only allow updating room numbers
    let updateData = {};
    if (req.user.role === user_role.ADMIN) {
      // Admin can update all fields
      updateData = {
        numberOfRooms: numberOfRooms ? Number(numberOfRooms) : undefined,
        name,
        numberOfAvailableRooms: numberOfAvailableRooms
          ? Number(numberOfAvailableRooms)
          : undefined,
        occupancyType,
        numberOfBeds: numberOfBeds
          ? occupancyType === occupancy_type.SINGLE_SHARING
            ? 1
            : occupancyType === occupancy_type.DOUBLE_SHARING
              ? 2
              : occupancyType === occupancy_type.TRIPLE_SHARING
                ? 3
                : room.occupancyType === occupancy_type.FOUR_SHARING
                  ? 4
                  : Number(numberOfBeds)
          : undefined,
        rent: rent ? Number(rent) : undefined,
        roomDimension,
        roomAmenities,
      };
    } else {
      // Property owners can only update room numbers
      updateData = {
        numberOfRooms: numberOfRooms ? Number(numberOfRooms) : undefined,
        numberOfAvailableRooms: numberOfAvailableRooms >= 0
          ? Number(numberOfAvailableRooms)
          : undefined,
      };
    }

    // Validate input values
    if (numberOfRooms < 0 || numberOfAvailableRooms < 0) {
      return res.status(400).json({
        status: "error",
        message: "Room numbers cannot be negative",
      });
    }

    if (numberOfAvailableRooms > numberOfRooms) {
      return res.status(400).json({
        status: "error",
        message:
          "Number of available rooms cannot exceed total number of rooms",
      });
    }

    // Update room details in a transaction
    const updatedRoom = await prisma.$transaction(async (prisma) => {
      console.log(updateData);

      const room = await prisma.room.update({
        where: { id: roomId },
        data: updateData,
      });

      // Recalculate property's total beds and available beds
      const allPropertyRooms = await prisma.room.findMany({
        where: { propertyId: existingRoom.property.id },
      });

      const totalBeds = allPropertyRooms.reduce(
        (sum, room) => sum + (room.numberOfRooms || 0),
        0
      );
      const totalAvailableBeds = allPropertyRooms.reduce(
        (sum, room) => sum + (room.numberOfAvailableRooms || 0),
        0
      );
      // If property was OCCUPIED but now has available rooms, set status to UNLISTED
      const property = await prisma.property.findUnique({
        where: { id: existingRoom.property.id },
        select: { status: true }
      });

      if (
        property.status === property_status.OCCUPIED &&
        totalAvailableBeds > 0
      ) {
        await prisma.property.update({
          where: { id: existingRoom.property.id },
          data: {
            status: property_status.UNLISTED,
          },
        });
      }
      if (totalAvailableBeds === 0) {
        await prisma.property.update({
          where: { id: existingRoom.property.id },
          data: {
            status: property_status.OCCUPIED,
          },
        });
      }
      // Update property with new totals
      await prisma.property.update({
        where: { id: existingRoom.property.id },
        data: {
          totalAvailableBeds,
        },
      });

      return room;
    });

    return res.status(200).json({
      status: "success",
      message: "Room details updated successfully",
      data: updatedRoom,
    });
  } catch (error) {
    console.error("Error in updateRoomDetails:", error);
    return res.status(500).json({
      status: "error",
      message: "Error updating room details",
    });
  }
};

/**
 * @desc Update property status
 * @route PATCH /api/properties/:id/status
 * @access Private (ADMIN only)
 */
const updatePropertyStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    // Validate status
    if (!Object.values(property_status).includes(status)) {
      return res.status(400).json({
        status: "error",
        message: "Invalid property status",
      });
    }

    // Check if property exists
    const property = await prisma.property.findUnique({
      where: { id },
    });

    if (!property) {
      return res.status(404).json({
        status: "error",
        message: "Property not found",
      });
    }

    // Update property status
    const updatedProperty = await prisma.property.update({
      where: { id },
      data: { status },
      include: {
        owner: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    return res.status(200).json({
      status: "success",
      message: "Property status updated successfully",
      data: updatedProperty,
    });
  } catch (error) {
    console.error("Error in updatePropertyStatus:", error);
    return res.status(500).json({
      status: "error",
      message: "Error updating property status",
    });
  }
};

/**
 * @desc Delete a room
 * @route DELETE /api/properties/rooms/:roomId
 * @access Private (ADMIN only)
 */
const deleteRoom = async (req, res) => {
  try {
    const { roomId } = req.params;

    // Check if room exists
    const existingRoom = await prisma.room.findUnique({
      where: { id: roomId },
      include: {
        property: true,
      },
    });

    if (!existingRoom) {
      return res.status(404).json({
        status: "error",
        message: "Room not found",
      });
    }

    // Delete room and update property totals in a transaction
    await prisma.$transaction(async (prisma) => {
      // Delete room
      await prisma.room.delete({
        where: { id: roomId },
      });

      // Recalculate property's total beds and available beds
      const allPropertyRooms = await prisma.room.findMany({
        where: { propertyId: existingRoom.property.id },
      });

      const totalBeds = allPropertyRooms.reduce(
        (sum, room) => sum + (room.numberOfRooms || 0),
        0
      );
      const totalAvailableBeds = allPropertyRooms.reduce(
        (sum, room) => sum + (room.numberOfAvailableRooms || 0),
        0
      );

      // Update property with new totals
      await prisma.property.update({
        where: { id: existingRoom.property.id },
        data: {
          totalBeds,
          totalAvailableBeds,
        },
      });
    });

    return res.status(200).json({
      status: "success",
      message: "Room deleted successfully",
    });
  } catch (error) {
    console.error("Error in deleteRoom:", error);
    return res.status(500).json({
      status: "error",
      message: "Error deleting room",
    });
  }
};

/**
 * @desc Update property image details
 * @route PATCH /api/properties/images/:imageId
 * @access Private (ADMIN)
 */
const updatePropertyImage = async (req, res) => {
  try {
    const { imageId } = req.params;
    const { title, tag, description, order, type } = req.body;

    // Check if image exists
    const existingImage = await prisma.propertyImage.findUnique({
      where: { id: imageId },
      include: {
        property: true,
      },
    });

    if (!existingImage) {
      const propertyImage = await prisma.propertyImage.create({
        data: {
          id: imageId,
          title: title || "",
          tag: tag || "",
          description: description || "",
          order,
          type,
        },
      });

      if (!propertyImage) {
        return res.status(500).json({
          status: "error",
          message: "Failed to create property image",
        });
      }
    }

    // Update image details
    const updatedImage = await prisma.propertyImage.update({
      where: { id: imageId },
      data: {
        title,
        tag,
        description,
        order,
        type,
      },
    });

    return res.status(200).json({
      status: "success",
      message: "Property image details updated successfully",
      data: updatedImage,
    });
  } catch (error) {
    console.error("Error in updatePropertyImage:", error);
    return res.status(500).json({
      status: "error",
      message: "Error updating property image details",
    });
  }
};

/**
 * @desc Delete property image
 * @route DELETE /api/properties/images/:imageId
 * @access Private (ADMIN)
 */
const deletePropertyImage = async (req, res) => {
  try {
    const { imageId, publicId } = req.params;
    if (!publicId) {
      return res.status(400).json({
        status: "error",
        message: "Public ID is required",
      });
    }
    // Check if image exists
    const existingImage = await prisma.propertyImage.findUnique({
      where: { id: imageId },
      include: {
        property: true,
      },
    });

    if (!existingImage) {
      return res.status(404).json({
        status: "error",
        message: "Property image not found",
      });
    }

    await cloudinary.v2.uploader.destroy(publicId);

    // Delete from database
    await prisma.propertyImage.delete({
      where: { id: imageId },
    });

    return res.status(200).json({
      status: "success",
      message: "Property image deleted successfully",
    });
  } catch (error) {
    console.error("Error in deletePropertyImage:", error);
    return res.status(500).json({
      status: "error",
      message: "Error deleting property image",
    });
  }
};

/**
 * @desc Delete property image from cloudinary using publicId only
 * @route DELETE /api/properties/images/:publicId
 * @access Private (ADMIN)
 */
const deletePropertyImageFromCloudinary = async (req, res) => {
  try {
    const { publicId } = req.params;
    await cloudinary.v2.uploader.destroy(publicId);
    return res.status(200).json({
      status: "success",
      message: "Property image deleted successfully",
    });
  } catch (error) {
    console.error("Error in deletePropertyImageFromCloudinary:", error);
    return res.status(500).json({
      status: "error",
      message: "Error deleting property image from cloudinary",
    });
  }
};

/*
 * @desc Get all the cities from all the properties
 * @route GET /api/properties/cities
 * @access Public
 */
const getAllCities = async (req, res) => {
  const cities = await prisma.property.findMany({
    where: {
      status: {
        in: [property_status.AVAILABLE, property_status.OCCUPIED],
      },
    },
    select: {
      city: true,
    },
  });
  const uniqueCities = [...new Set(cities.map((city) => city.city))];
  return res.status(200).json({
    status: "success",
    data: uniqueCities,
  });
};

/**
 * @desc Add images to an existing property
 * @route POST /api/properties/:propertyId/images
 * @access Private (ADMIN only)
 */
const addPropertyImages = async (req, res) => {
  try {
    const { propertyId } = req.params;
    const { images } = req.body;
    console.log(images);
    if (!images || !Array.isArray(images) || images.length === 0) {
      return res.status(400).json({
        status: "error",
        message: "Images array is required and cannot be empty",
      });
    }

    // Check if property exists
    const property = await prisma.property.findUnique({
      where: { id: propertyId },
    });

    if (!property) {
      return res.status(404).json({
        status: "error",
        message: "Property not found",
      });
    }

    // Add images to the property
    const createdImages = await prisma.propertyImage.createMany({
      data: images.map((image) => ({
        propertyId,
        url: image.url,
        title: image.title || "",
        tag: image.tag || "",
        order: image.order,
        type: image.type,
        description: image.description || "",
      })),
    });

    // Get the newly created images
    const newImages = await prisma.propertyImage.findMany({
      where: { propertyId },
      orderBy: { order: "asc" },
    });

    return res.status(201).json({
      status: "success",
      message: "Images added successfully",
      data: {
        count: createdImages.count,
        images: newImages,
      },
    });
  } catch (error) {
    console.error("Error in addPropertyImages:", error);
    return res.status(500).json({
      status: "error",
      message: "Error adding images to property",
    });
  }
};

/**
 * @desc Add rooms to an existing property
 * @route POST /api/properties/:propertyId/rooms
 * @access Private (ADMIN/PROPERTY_OWNER only)
 */
const addPropertyRooms = async (req, res) => {
  try {
    const { propertyId } = req.params;
    const { rooms } = req.body;

    if (!rooms || !Array.isArray(rooms) || rooms.length === 0) {
      return res.status(400).json({
        status: "error",
        message: "Rooms array is required and cannot be empty",
      });
    }

    // Check if property exists
    const property = await prisma.property.findUnique({
      where: { id: propertyId },
    });

    if (!property) {
      return res.status(404).json({
        status: "error",
        message: "Property not found",
      });
    }

    // Validate room data - check if available rooms exceed total rooms
    let hasAvailableRoomsGreaterThanRooms = false;
    rooms.forEach((room) => {
      if (Number(room.numberOfAvailableRooms) > Number(room.numberOfRooms)) {
        hasAvailableRoomsGreaterThanRooms = true;
      }
    });

    if (hasAvailableRoomsGreaterThanRooms) {
      return res.status(400).json({
        status: "error",
        message:
          "Number of available rooms cannot be greater than total number of rooms",
      });
    }

    // Calculate additional beds
    const additionalTotalBeds = rooms.reduce(
      (sum, room) => sum + Number(room.numberOfRooms),
      0
    );

    const additionalAvailableBeds = rooms.reduce(
      (sum, room) => sum + Number(room.numberOfAvailableRooms),
      0
    );

    // Add rooms and update property in a transaction
    const result = await prisma.$transaction(async (prisma) => {
      // Create the rooms
      const createdRooms = await Promise.all(
        rooms.map((room) =>
          prisma.room.create({
            data: {
              propertyId,
              occupancyType: room.occupancyType,
              name: room.name,
              numberOfBeds:
                room.occupancyType === occupancy_type.SINGLE_SHARING
                  ? 1
                  : room.occupancyType === occupancy_type.DOUBLE_SHARING
                    ? 2
                    : room.occupancyType === occupancy_type.TRIPLE_SHARING
                      ? 3
                      : room.occupancyType === occupancy_type.FOUR_SHARING
                        ? 4
                        : Number(room.numberOfBeds),
              rent: Number(room.rent),
              roomDimension: room.roomDimension,
              numberOfRooms: Number(room.numberOfRooms),
              numberOfAvailableRooms: Number(room.numberOfAvailableRooms),
              roomAmenities: room.roomAmenities || [],
            },
          })
        )
      );

      // Update property totals
      const updatedProperty = await prisma.property.update({
        where: { id: propertyId },
        data: {
          totalBeds: (property.totalBeds || 0) + additionalTotalBeds,
          totalAvailableBeds:
            (property.totalAvailableBeds || 0) + additionalAvailableBeds,
        },
      });

      return {
        rooms: createdRooms,
        property: {
          id: updatedProperty.id,
          totalBeds: updatedProperty.totalBeds,
          totalAvailableBeds: updatedProperty.totalAvailableBeds,
        },
      };
    });

    return res.status(201).json({
      status: "success",
      message: "Rooms added successfully",
      data: result,
    });
  } catch (error) {
    console.error("Error in addPropertyRooms:", error);
    return res.status(500).json({
      status: "error",
      message: "Error adding rooms to property",
    });
  }
};

/**
 * @desc Get properties with addresses matching search term and filters
 * @route GET /api/properties/address-search
 * @access Public
 */
const getPropertiesByAddressSearch = async (req, res) => {
  try {
    const {
      searchTerm, // Search term to match in address
      city, // City filter
      availableFor, // BOYS/GIRLS/BOTH
      preferredTenants, // STUDENTS/WORKING_PROFESSIONALS/ANYONE
      foodAvailability, // VEGETARIAN/NON_VEGETARIAN/BOTH/NONE
      minRent,
      maxRent,
      occupancyType, // SINGLE/DOUBLE/TRIPLE/OTHERS
    } = req.query;

    // Build filter conditions (similar to getAllProperties)
    // const where = {
    //   status: "AVAILABLE", // Only show available properties
    // };
    const where = {
      status: {
        in: [property_status.AVAILABLE, property_status.OCCUPIED],
      },
    };

    // Apply filters (reuse filter logic from getAllProperties)
    if (city) where.city = city;
    if (availableFor) where.availableFor = availableFor;
    if (preferredTenants) where.preferredTenants = preferredTenants;
    if (foodAvailability) where.foodAvailability = foodAvailability;

    // Rent range filter
    if (minRent || maxRent) {
      where.rooms = {
        some: {
          AND: [
            minRent ? { rent: { gte: parseFloat(minRent) } } : {},
            maxRent ? { rent: { lte: parseFloat(maxRent) } } : {},
          ],
        },
      };
    }

    // Occupancy type filter
    if (occupancyType) {
      where.rooms = {
        some: {
          occupancyType: occupancyType,
          ...(where.rooms?.some || {}), // Merge with existing room filters if any
        },
      };
    }

    // Address search
    if (searchTerm) {
      where.address = { contains: searchTerm, mode: "insensitive" };
    }

    // Get properties matching the criteria
    const properties = await prisma.property.findMany({
      where,
      select: {
        id: true,
        name: true,
        address: true,
      },
      take: 10, // Limit to 10 results for type-ahead
    });

    // Format the results: Trim the addresses to a reasonable length
    const formattedProperties = properties.map((property) => ({
      id: property.id,
      name: property.name,
      address:
        property.address?.length > 50
          ? property.address.substring(0, 50) + "..."
          : property.address,
    }));

    return res.status(200).json({
      status: "success",
      data: formattedProperties,
    });
  } catch (error) {
    console.error("Error in getPropertiesByAddressSearch:", error);
    return res.status(500).json({
      status: "error",
      message: "Error fetching properties by address search",
    });
  }
};

/**
 * @desc Get all properties according to user role (ADMIN: all, PROPERTY_OWNER: owned, MANAGER: managed)
 * @route GET /api/properties/role-based
 * @access Private (ADMIN, PROPERTY_OWNER, MANAGER)
 */
const getAllPropertiesByRole = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search,
      city,
      status = "ALL",
    } = req.query;

    let where = {};

    // Role-based filtering
    if (req.user.role === user_role.ADMIN) {
      // Admin can see all properties
      if (status === "ALL") {
        where = {};
      } else {
        where = { status };
      }
    } else if (req.user.role === user_role.PROPERTY_OWNER) {
      // Property owner sees only their properties
      if (status === "ALL") {
        where = { ownerId: req.user.id };
      } else {
        where = { ownerId: req.user.id, status };
      }
    } else if (req.user.role === user_role.MANAGER) {
      // Manager sees only properties they manage
      if (status === "ALL") {
        where = { managerId: req.user.id };
      } else {
        where = { managerId: req.user.id, status };
      }
    } else {
      return res.status(403).json({
        status: "error",
        message: "Unauthorized: Only admin, property owners, or managers can access this resource",
      });
    }

    // Search filter (name, description, address)
    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
        { address: { contains: search, mode: "insensitive" } },
      ];
    }

    if (city) {
      where.city = { contains: city, mode: "insensitive" };
    }

    // Get total count for pagination
    const total = await prisma.property.count({ where });

    // Get properties with pagination
    const properties = await prisma.property.findMany({
      where,
      include: {
        rooms: true,
        images: {
          orderBy: {
            order: "asc",
          },
        },
        owner: {
          select: {
            id: true,
            name: true,
            username: true,
            phone: true,
            email: true,
            profileImage: true,
            city: true,
            gender: true,
          },
        },
        manager: {
          select: {
            id: true,
            name: true,
            username: true,
            phone: true,
            email: true,
            profileImage: true,
            city: true,
            gender: true,
          },
        },
      },
      skip: (parseInt(page) - 1) * parseInt(limit),
      take: parseInt(limit),
      orderBy: {
        createdAt: "desc",
      },
    });

    // For each property, fetch today's expected visits and total completed visits
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    // Prepare all property IDs
    const propertyIds = properties.map((p) => p.id);

    // Fetch today's expected visits for all properties
    const todaysVisitsRaw = await prisma.visit.groupBy({
      by: ['propertyId'],
      where: {
        propertyId: { in: propertyIds },
        scheduledAt: {
          gte: today,
          lt: tomorrow,
        },
      },
      _count: true,
    });

    // Fetch total completed visits for all properties
    const completedVisitsRaw = await prisma.visit.groupBy({
      by: ['propertyId'],
      where: {
        propertyId: { in: propertyIds },
        status: visit_status.COMPLETED,
      },
      _count: true,
    });

    // Map propertyId to counts
    const todaysVisitsMap = {};
    todaysVisitsRaw.forEach((item) => {
      todaysVisitsMap[item.propertyId] = item._count;
    });

    const completedVisitsMap = {};
    completedVisitsRaw.forEach((item) => {
      completedVisitsMap[item.propertyId] = item._count;
    });

    // Attach the counts to each property
    const propertiesWithVisitStats = properties.map((property) => ({
      ...property,
      todaysExpectedVisits: todaysVisitsMap[property.id] || 0,
      totalCompletedVisits: completedVisitsMap[property.id] || 0,
    }));

    return res.status(200).json({
      status: "success",
      message: "Properties fetched successfully",
      data: {
        properties: propertiesWithVisitStats,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(total / parseInt(limit)),
        },
      },
    });
  } catch (error) {
    console.error("Error in getAllPropertiesByRole:", error);
    return res.status(500).json({
      status: "error",
      message: "Error fetching properties by role",
    });
  }
};

/**
 * @desc Get dashboard info according to user role
 * @route GET /api/properties/dashboard-info
 * @access Private (ADMIN, MANAGER, PROPERTY_OWNER, EMPLOYEE)
 */
const dashboardInfo = async (req, res) => {
  try {
    const { role, id } = req.user;
    let data = {};

    if (role === user_role.PROPERTY_OWNER) {
      // Total available properties
      const totalAvailableProperties = await prisma.property.count({
        where: {
          ownerId: id,
          status: property_status.AVAILABLE,
        },
      });
      // Total pending approval properties
      const totalPendingApprovalProperties = await prisma.property.count({
        where: {
          ownerId: id,
          status: property_status.PENDING_APPROVAL,
        },
      });
      // Total visits for owner's properties
      const totalVisits = await prisma.visit.count({
        where: {
          property: {
            ownerId: id,
            status: visit_status.COMPLETED,
          },
        },
      });
      // Today's expected visits
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(today.getDate() + 1);
      const todaysVisits = await prisma.visit.count({
        where: {
          property: {
            ownerId: id,
          },
          scheduledAt: {
            gte: today,
            lt: tomorrow,
          },
        },
      });
      data = {
        totalAvailableProperties,
        totalPendingApprovalProperties,
        totalVisits,
        todaysVisits,
      };
    } else if (role === user_role.MANAGER) {
      // Total properties managed
      const totalProperties = await prisma.property.count({
        where: {
          managerId: id,
        },
      });
      // Total employees managed
      const totalEmployees = await prisma.user.count({
        where: {
          managerId: id,
          role: user_role.EMPLOYEE,
        },
      });
      // Total visits managed
      const totalVisits = await prisma.visit.count({
        where: {
          managerId: id,
        },
      });
      // Total pending approval visits managed
      const totalPendingApprovalVisits = await prisma.visit.count({
        where: {
          managerId: id,
          status: "PENDING_APPROVAL",
        },
      });
      data = {
        totalProperties,
        totalEmployees,
        totalVisits,
        totalPendingApprovalVisits,
      };
    } else if (role === user_role.ADMIN) {
      // Total properties
      const totalProperties = await prisma.property.count();
      // Total users (only users)
      const totalUsers = await prisma.user.count({
        where: {
          role: user_role.USER,
        },
      });
      // Total visits
      const totalVisits = await prisma.visit.count();
      // Total pending approval visits
      const totalPendingApprovalVisits = await prisma.visit.count({
        where: {
          status: "PENDING_APPROVAL",
        },
      });
      data = {
        totalProperties,
        totalUsers,
        totalVisits,
        totalPendingApprovalVisits,
      };
    } else if (role === user_role.EMPLOYEE) {
      return res.status(403).json({
        status: "error",
        message: "Dashboard info for employees will be added soon.",
      });
    } else {
      return res.status(403).json({
        status: "error",
        message: "Unauthorized role for dashboard info.",
      });
    }

    return res.status(200).json({
      status: "success",
      message: "Dashboard info fetched successfully",
      data,
    });
  } catch (error) {
    console.error("Error in dashboardInfo:", error);
    return res.status(500).json({
      status: "error",
      message: "Error fetching dashboard info",
    });
  }
};

export default {
  createProperty,
  getAllProperties,
  getPropertyById,
  getPropertyByIdUser,
  getPropertyByIdBooking,
  updateProperty,
  deleteProperty,
  updateRoomDetails,
  updatePropertyStatus,
  deleteRoom,
  updatePropertyImage,
  deletePropertyImage,
  deletePropertyImageFromCloudinary,
  getAllCities,
  addPropertyImages,
  addPropertyRooms,
  getPropertiesByAddressSearch,
  getAllPropertiesByRole,
  dashboardInfo,
};
