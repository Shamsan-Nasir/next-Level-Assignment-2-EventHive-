import express, {Request, Response, NextFunction } from "express";
import { errorHandler } from "./middleware/error";
import { AppError } from "./utils/AppError";
import authRoutes from "./modules/auth/auth.route";
import eventRoutes from "./modules/event/event.route";
 

const app = express();

app.use(express.json());

app.use('/api/v1/auth',authRoutes)
// app.use('/api/v1/bookings',authRoutes)
app.use('/api/v1/events',eventRoutes)

app.use((req: Request, res: Response, next:NextFunction) => {
    next(new AppError(404, "Route not found"));
});

app.use(errorHandler);

export default app;