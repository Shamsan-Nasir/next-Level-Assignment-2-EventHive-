import { z } from "zod";

export const createEventSchema = z.object({
    title: z.string().trim().min(1, "Title is required"),
    description: z.string().trim().min(1, "Description is required"),
    category: z.string().trim().min(1, "Category is required"),
    date: z.iso.datetime({ offset: true }),
    location: z.string().trim().min(1, "Location is required"),
    total_seats: z.number().int().positive().max(2147483647),
    price: z.number().nonnegative().multipleOf(0.01),
});

export const updateEventSchema = createEventSchema
    .partial()
    .refine(
        (data) => Object.keys(data).length > 0,
        "At least one field is required"
    );

export const eventIdSchema = z.object({
    id: z.string()
        .regex(/^\d+$/, "Invalid event id")
        .transform(Number)
        .pipe(z.number().int().positive().max(2147483647)),
});

export const eventSearchSchema = z.object({
    search: z.string().optional(),
});

export type CreateEventInput = z.infer<typeof createEventSchema>;

export type UpdateEventInput = z.infer<typeof updateEventSchema>;