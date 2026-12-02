import { pool } from "../../config/db";
import { AppError } from "../../utils/AppError";
import { CreateBookingInput } from "./booking.validation";

export const createBooking = async (data: CreateBookingInput,userId: number) => {
    const { event_id, tickets_booked } = data;
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        const eventResult = await client.query(
            `SELECT * FROM events
             WHERE id = $1
             FOR UPDATE`,
            [event_id]
        );

        const event = eventResult.rows[0];

        if (!event) {
            throw new AppError(404, "Event not found");
        }

        if (event.organizer_id === userId) {
            throw new AppError(403,"Organizers cannot book their own events");
        }

        if (new Date(event.date).getTime() <= Date.now()) {
            throw new AppError(400,"Event has already passed");
        }

        if (event.available_seats < tickets_booked) {
            throw new AppError(400,"Insufficient available seats for this event");
        }

        await client.query(
            `UPDATE events
             SET available_seats = available_seats - $1,
                 updated_at = NOW()
             WHERE id = $2`,
            [tickets_booked, event_id]
        );

        const bookingResult = await client.query(
            `INSERT INTO bookings (event_id,attendee_id,tickets_booked,total_price,status)
            VALUES ($1, $2, $3,$3::integer * $4::numeric,$5)
            RETURNING *`,
            [event_id,userId,tickets_booked,event.price,"confirmed"]
        );

        await client.query("COMMIT");

        return bookingResult.rows[0];

    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
};