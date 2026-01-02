import express from "express";
import { isAuthenticated, requireRole } from "../middlewares/authMiddleware.js";
import propertyController from "../controllers/propertyController.js";
import { user_role } from "@prisma/client";

const router = express.Router();

router.post(
  "/create",
  isAuthenticated,
  requireRole([user_role.ADMIN, user_role.PROPERTY_OWNER]),
  propertyController.createProperty
);

router.get("/all", propertyController.getAllProperties);

router.get("/detail/:id", propertyController.getPropertyById);
router.get("/detail/user/:id", propertyController.getPropertyByIdUser);
router.get("/detail/booking/:id", propertyController.getPropertyByIdBooking);

router.put(
  "/update/:id",
  isAuthenticated,
  requireRole([user_role.ADMIN]),
  propertyController.updateProperty
);

router.delete(
  "/delete/:id",
  isAuthenticated,
  requireRole([user_role.ADMIN]),
  propertyController.deleteProperty
);

router.put(
  "/status/:id",
  isAuthenticated,
  requireRole([user_role.ADMIN]),
  propertyController.updatePropertyStatus
);

router.put(
  "/rooms/:roomId",
  isAuthenticated,
  requireRole([user_role.ADMIN, user_role.PROPERTY_OWNER]),
  propertyController.updateRoomDetails
);

router.delete(
  "/rooms/:roomId",
  isAuthenticated,
  requireRole([user_role.ADMIN]),
  propertyController.deleteRoom
);

router.put(
  "/images/:imageId",
  isAuthenticated,
  requireRole([user_role.ADMIN]),
  propertyController.updatePropertyImage
);

router.delete(
  "/images/:imageId/:publicId",
  isAuthenticated,
  requireRole([user_role.ADMIN]),
  propertyController.deletePropertyImage
);

router.delete(
  "/images/:publicId",
  isAuthenticated,
  requireRole([user_role.ADMIN]),
  propertyController.deletePropertyImageFromCloudinary
);

router.post(
  "/:propertyId/images",
  isAuthenticated,
  requireRole([user_role.ADMIN]),
  propertyController.addPropertyImages
);

router.post(
  "/:propertyId/rooms",
  isAuthenticated,
  requireRole([user_role.ADMIN]),
  propertyController.addPropertyRooms
);

router.get(
  "/role-based",
  isAuthenticated,
  requireRole([user_role.ADMIN, user_role.PROPERTY_OWNER, user_role.MANAGER]),
  propertyController.getAllPropertiesByRole
);

router.get(
  "/dashboard-info",
  isAuthenticated,
  requireRole([user_role.ADMIN, user_role.PROPERTY_OWNER, user_role.MANAGER]),
  propertyController.dashboardInfo
);

router.get("/cities", propertyController.getAllCities);

router.get("/address-search", propertyController.getPropertiesByAddressSearch);

export default router;
