import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import helmet from "helmet";
import "dotenv/config";

import { env } from "./config/env.js";

import { notificationRouter } from './routes/notification.routes.js';
import { dashboardRouter } from './routes/dashboard.routes.js';
import { authRouter } from "./routes/auth.routes.js";
import { patientRouter } from "./routes/patient.routes.js";
import { doctorRouter } from "./routes/doctor.routes.js";
import { adminRouter } from "./routes/admin.routes.js";
import { bookingRouter } from "./routes/booking.routes.js";

export const app = express();

// Middleware FIRST
app.use(helmet());
app.use(cors({
  origin: env.CLIENT_ORIGIN,
  credentials: true,
}));
app.use(express.json());
app.use(cookieParser());

// Health
app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

// Routes
app.use('/api/notifications', notificationRouter);
app.use('/api/dashboard', dashboardRouter);
app.use("/api/auth", authRouter);
app.use("/api/bookings", bookingRouter);
app.use("/api/patient", patientRouter);
app.use("/api/doctor", doctorRouter);
app.use("/api/admin", adminRouter);

// Error handler LAST
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err);
  res.status(500).json({ message: err.message });
});

export default app;