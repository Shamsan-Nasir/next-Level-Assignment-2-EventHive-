import { z } from "zod";

export const createBookingSchema = z.object({
    event_id: z.number().int().positive().max(2147483647),
    tickets_booked: z.number().int().positive().max(2147483647),
});

export const bookingIdSchema = z.object({
    id: z.string()
        .regex(/^\d+$/, "Invalid booking id")
        .transform(Number)
        .pipe(z.number().int().positive().max(2147483647)),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;