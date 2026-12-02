import { NextFunction, Request, Response } from "express";
import * as bookingService from "./booking.service";
import { response } from "../../utils/response";
import { CreateBookingInput } from "./booking.validation";

export const createBooking = async (req: Request,res: Response, next:NextFunction): Promise<void> => {
    try {
    const data: CreateBookingInput = res.locals.body;
    const booking = await bookingService.createBooking(data,req.user!.id);

    response(res, 201, "Tickets booked successfully", booking); 
    } catch (error) {
        next(error)
        
    }

};

export const getUserBookings = async (req: Request,res: Response,next:NextFunction): Promise<void> => {
    try {
        const bookings = await bookingService.getUserBookings(req.user!.id);

        response(res,200,"Bookings retrieved successfully",bookings);
    } catch (error) {
        next(error)
    }
    

};




export const cancelBooking = async (req: Request,res: Response, next:NextFunction): Promise<void> => {

    try {
        const { id } = res.locals.params;
        const booking = await bookingService.bookingCancel(id,req.user!.id  );


        response(res,200,"Booking cancelled successfully",booking);
    } catch (error) {
        next(error)
    }

};