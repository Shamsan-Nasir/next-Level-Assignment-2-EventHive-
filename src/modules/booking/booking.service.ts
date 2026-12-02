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
             SET available_seats = available_seats - $1,updated_at = NOW()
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


export const getUserBookings = async (userId: number) => {
    const result = await pool.query(
        `SELECT bookings.id, events.id AS event_id, events.title, events.date, events.location, bookings.tickets_booked, bookings.total_price, bookings.status, bookings.created_at
         FROM bookings
         JOIN events ON bookings.event_id = events.id
         WHERE bookings.attendee_id = $1
         ORDER BY bookings.created_at DESC`,
        [userId]
    );

    return result.rows.map((row) => ({
        id: row.id,
        event: {id: row.event_id,title: row.title,date: row.date,location: row.location},
        tickets_booked: row.tickets_booked,
        total_price: row.total_price,
        status: row.status,
        created_at: row.created_at,
    }));
};



export const cancelBooking = async (id: number,userId: number) => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        const initialResult = await client.query(
            `SELECT event_id, attendee_id
             FROM bookings
             WHERE id = $1`,
            [id]
        );

        const initialBooking = initialResult.rows[0];

        if (!initialBooking) {
            throw new AppError(404, "Booking not found");
        }

        if (initialBooking.attendee_id !== userId) {
            throw new AppError(403,"You do not own this booking");
        
        }

        const eventResult = await client.query(
            `SELECT * FROM events
             WHERE id = $1
             FOR UPDATE`,
            [initialBooking.event_id]
        );

        const event = eventResult.rows[0];

        if (!event) {
            throw new AppError(404, "Booking not found");
        }

        const bookingResult = await client.query(
            `SELECT * FROM bookings
             WHERE id = $1
             FOR UPDATE`,
            [id]
        );

        const booking = bookingResult.rows[0];

        if (!booking) {
            throw new AppError(404, "Booking not found");
        }

        if (booking.attendee_id !== userId) {
            throw new AppError(403,"You do not own this booking");
        }

        if (booking.status === "cancelled") {
            throw new AppError(409,"Booking is already cancelled");
        }

        if (new Date(event.date).getTime() <= Date.now()) {
            throw new AppError(400,"Cannot cancel a booking after the event has started");
        }

        const updatedBooking = await client.query(
            `UPDATE bookings
             SET status = $1, updated_at = NOW()
             WHERE id = $2
             RETURNING *`,
            ["cancelled", id]
        );

        await client.query(
            `UPDATE events
             SET available_seats = available_seats + $1, updated_at = NOW()
             WHERE id = $2`,
            [booking.tickets_booked, booking.event_id]
        );

        await client.query("COMMIT");

        return updatedBooking.rows[0];

    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
};