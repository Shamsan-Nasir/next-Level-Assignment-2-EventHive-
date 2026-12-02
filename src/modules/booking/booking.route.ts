import { Router } from "express";
import * as bookingController from "./booking.controller";
import { authenticate } from "../../middleware/auth";
import { validate } from "../../middleware/validate";
import {createBookingSchema,bookingIdSchema} from "./booking.validation";

const router = Router();

router.post("/",authenticate,validate(createBookingSchema),bookingController.createBooking);
router.get("/",authenticate,bookingController.getUserBookings);
router.patch("/:id/cancel",authenticate,validate(bookingIdSchema, "params"),bookingController.cancelBooking);


export default router;