import express, {Request, Response, NextFunction } from "express";
import { errorHandler } from "./middleware/error";
import { AppError } from "./utils/AppError";
 

const app = express();

app.use(express.json());

app.use((req: Request, res: Response, next:NextFunction) => {
    next(new AppError(404, "Route not found"));
});

app.use(errorHandler);

export default app;