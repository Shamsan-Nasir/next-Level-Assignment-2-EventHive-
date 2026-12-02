import { ErrorRequestHandler, Request,Response,NextFunction } from "express";
import { AppError } from "../utils/AppError";

export const errorHandler: ErrorRequestHandler = (error: unknown,req:Request, res:Response, next:NextFunction
): void => {
    if (res.headersSent) {
        next(error);
        return;
    }
    if (error instanceof AppError) {
        res.status(error.statusCode).json({
            success: false,
            message: error.message,
            ...(error.errors && { errors: error.errors }),
        });

        return;
    }

    if (
        error instanceof SyntaxError &&
        "type" in error &&
        error.type === "entity.parse.failed"
    ) {
        res.status(400).json({
            success: false,
            message: "Invalid JSON request body",
        });

        return;
    }

    // console.error(error);

    res.status(500).json({
        success: false,
        message: "Internal Server Error",
    });
};