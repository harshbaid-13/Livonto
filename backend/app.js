import express from "express";
import cors from "cors";
import "./src/services/cronService.js";
import passport from "./src/config/passport.js";
import authRoutes from "./src/routes/authRoutes.js";
import profileRoutes from "./src/routes/profileRoutes.js";
import propertyRoutes from "./src/routes/propertyRoutes.js";
import visitRoutes from "./src/routes/visitRoutes.js";
import bookingRoutes from "./src/routes/bookingRoutes.js";
import reviewRoutes from "./src/routes/reviewRoutes.js";
import amenityHouseRuleRoutes from "./src/routes/amenityHouseRuleRoutes.js";
const app = express();
app.use(cors());
app.set("trust proxy", true);

app.use(
  cors({
    origin: process.env.NODE_ENV === "development" ? true : process.env.CORS_ORIGIN?.split(",") || [
      "http://localhost:3000",
      "http://admin.localhost:3000",
      "http://dashboard.localhost:3000",
      "http://localhost:3001",
      "http://localhost:3002",
      "http://localhost:3003",
    ],
    credentials: true,
  })
);

app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(passport.initialize());

app.get("/", function (req, res) {
  res.send("I am working fine! Don't worry.");
});

// Routes
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/profile", profileRoutes);
app.use("/api/v1/property", propertyRoutes);
app.use("/api/v1/visit", visitRoutes);
app.use("/api/v1/booking", bookingRoutes);
app.use("/api/v1/review", reviewRoutes);
app.use("/api/v1/amenity-house-rule", amenityHouseRuleRoutes);

export { app };
