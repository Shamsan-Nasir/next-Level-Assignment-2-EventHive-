import { NextFunction, Request, Response } from "express";
import * as eventService from "./event.service";
import { response } from "../../utils/response";
import { CreateEventInput, UpdateEventInput } from "./event.validation";
import { getAllEvent } from './event.service';
import { AppError } from "../../utils/AppError";

export const createEvent = async (req: Request,res: Response,next:NextFunction): Promise<void> => {
    
    try{
        const data: CreateEventInput = res.locals.body;
        const event = await eventService.createEvent(data,req.user!.id);

        response(res, 201, "Event created successfully", event);
    } catch (error){
        next(error)
    }
};

export const getAllEvents = async (req: Request,res: Response,next:NextFunction): Promise<void> => {
    
    try{
        const { search } = res.locals.query;
        const events = await eventService.getAllEvent(search)
        response(res, 200, "Events retrieved successfully", events);
    } catch (error){
        next(error)
    }
};
export const getEventById = async (req: Request,res: Response,next:NextFunction): Promise<void> => {
    
    try{
        const { id } = res.locals.params;
        const events = await eventService.getEventById(id)

        response(res, 200, "Events retrieved successfully", events);
    } catch (error){
        next(error)
    }
};
export const updateEvent = async (req: Request,res: Response,next:NextFunction): Promise<void> => {
    
    try{
    const { id } = res.locals.params;

    const data: UpdateEventInput = res.locals.body;

    const event = await eventService.updateEvent(id,req.user!.id,req.user!.role,data);

    response(res, 200, "Event updated successfully", event);
    } catch (error){
        next(error)
    }
};

export const deleteEvent = async (req: Request,res: Response,next:NextFunction): Promise<void> => {
    
    try{
    const { id } = res.locals.params;

    await eventService.deleteEvent(id,req.user!.id,req.user!.role);

    response(res, 200, "Event deleted successfully", null);
    } catch (error){
        next(error)
    }
};