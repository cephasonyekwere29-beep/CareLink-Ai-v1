import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import helmet from "helmet";
import { env } from "./config/env.js";
import { authRouter } from "./routes/auth.routes.js";
import { errorHandler } from './middleware/errorHandler.js';
import 'dotenv/config'; 


export const app =express();


app.use(helmet());
app.use(cors({ origin: env.CLIENT_ORIGIN, credentials: true}));
app.use(express.json());
app.use(cookieParser());

app.get ("/api/health", (req,res) => {
    res.status(200).json ({status: "ok"});
});


app.use("/api/auth", authRouter); 


app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('ERROR:', err.message, err.stack);
  res.status(500).json({ message: err.message });
});

export default app;