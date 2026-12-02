import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { AppError } from "../utils/AppError";

export const authenticate = (req: Request,res: Response,next: NextFunction): void => {
    
    const authorization = req.headers.authorization;

    if (!authorization) {
        throw new AppError(401, "Authorization token is required");
    }

    const token = authorization.replace(/^Bearer\s+/i, "").trim();

    try {
        const decoded = jwt.verify(token, env.JWT_SECRET);

        if (
            typeof decoded === "string" ||
            !Number.isInteger(decoded.id) ||
            decoded.id <= 0 ||
            (decoded.role !== "attendee" &&
             decoded.role !== "organizer")
        ) {
            throw new AppError(401, "Invalid token");
        }

        req.user = decoded;
    } catch (error) {
        throw new AppError(401, "Invalid or expired token");
    }

    next();
};


export const authorize = (
    ...roles: ("attendee" | "organizer")[]
) => {
    return (req: Request, res: Response,next: NextFunction): void => {
        
        if (!req.user) {
            throw new AppError(401, "Authentication required");
        }

        if (!roles.includes(req.user.role)) {
            throw new AppError(403, "Access forbidden");
        }

        next();
    };
};