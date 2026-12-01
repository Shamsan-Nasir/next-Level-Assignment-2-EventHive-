import { RequestHandler } from "express";
import { ZodType } from "zod";
import { AppError } from "../utils/AppError";

type ValidationTarget = "body" | "params" | "query";

export const validate = (
    schema: ZodType,
    target: ValidationTarget = "body"
): RequestHandler => {
    return (req, res, next): void => {
        const result = schema.safeParse(req[target]);

        if (!result.success) {
            const errors = result.error.issues.map((issue) => ({
                field: issue.path.map(String).join(".") || target,
                message: issue.message,
            }));

            next(new AppError(400, "Validation Error", errors));
            return;
        }

        res.locals[target] = result.data;

        next();
    };
};