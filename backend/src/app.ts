import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import helmet from "helmet";
import { env } from "./config/env.js";


export const app =express();

app.use(helmet());
app.use(cors({ origin: env.CLIENT_ORIGIN, credentials: true}));
app.use(express.json());
app.use(cookieParser());

app.get ("/api/health", (req,res) => {
    res.status(200).json ({status: "ok"});
});

export default app;