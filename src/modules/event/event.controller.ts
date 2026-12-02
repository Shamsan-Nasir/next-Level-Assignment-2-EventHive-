import { NextFunction, Request, Response } from "express";
import * as eventService from "./event.service";
import { response } from "../../utils/response";
import { CreateEventInput, UpdateEventInput } from "./event.validation";

export const createEvent = async (req: Request,res: Response,next:NextFunction): Promise<void> => {
    
    try{
        const data: CreateEventInput = res.locals.body;
        const event = await eventService.createEvent(data,req.user!.id);

        response(res, 201, "Event created successfully", event);
    } catch (error){
        next(error)
    }
};