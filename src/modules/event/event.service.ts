import { pool } from "../../config/db";
import { AppError } from "../../utils/AppError";
import { CreateEventInput, UpdateEventInput } from "./event.validation";

export const createEvent = async (data: CreateEventInput,organizerId: number) => {
    
    const {title,description,category,date,location,total_seats,price} = data;

    const result = await pool.query(`
        INSERT INTO events 
        (title,description,category,date,location,total_seats,available_seats,price,organizer_id)
        VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
        RETURNING *`,
        [title,description,category,date,location,total_seats,price,organizerId,]
    );

    return result.rows[0];
};
export const getAllEvent = async (search?:string) => {
    
    if (search) {
        const result = await pool.query(
            `SELECT * FROM events
             WHERE title ILIKE $1
             OR description ILIKE $1
             ORDER BY created_at DESC, id DESC`,
            [`%${search}%`]
        );

        return result.rows;
    }

    const result = await pool.query(`
        SELECT * FROM events
        ORDER BY created_at DESC, id DESC`
    );
 
    return result.rows;
};




export const getEventById = async (id: number) => {
    const result = await pool.query(
        `SELECT events.*,
                json_build_object('id', users.id,'name', users.name,'email', users.email) AS organizer
         FROM events
         JOIN users ON events.organizer_id = users.id
         WHERE events.id = $1`,
        [id]
    );

    if (!result.rows[0]) {
        throw new AppError(404, "Event not found");
    }

    return result.rows[0];
};


export const updateEvent = async (id: number,userId: number,role: string,data: UpdateEventInput) => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        const eventResult = await client.query(
            `SELECT * FROM events
             WHERE id = $1
             FOR UPDATE`,
            [id]
        );

        const event = eventResult.rows[0];

        if (!event) {
            throw new AppError(404, "Event not found");
        }

        if (
            role !== "organizer" ||
            event.organizer_id !== userId
        ) {
            throw new AppError(403, "You do not own this event");
        }

        const fields = ["title","description","category","date","location","total_seats","price"] as const;

        const updates: string[] = [];
        const values: (string | number)[] = [];

        for (const field of fields) {
            const value = data[field];

            if (value !== undefined) {
                values.push(value);
                updates.push(`${field} = $${values.length}`);
            }
        }

        if (data.total_seats !== undefined) {
            const bookingResult = await client.query(
                `SELECT COALESCE(SUM(tickets_booked), 0) AS sold
                 FROM bookings
                 WHERE event_id = $1
                 AND status = $2`,
                [id, "confirmed"]
            );

            const sold = Number(bookingResult.rows[0].sold);

            if (data.total_seats < sold) {
                throw new AppError(400,"Total seats cannot be lower than tickets already sold");
            }

            const availableSeats = data.total_seats - sold;

            values.push(availableSeats);

            updates.push(
                `available_seats = $${values.length}`
            );
        }

        updates.push("updated_at = NOW()");

        values.push(id);

        const result = await client.query(
            `UPDATE events
             SET ${updates.join(", ")}
             WHERE id = $${values.length}
             RETURNING *`,
            values
        );

        await client.query("COMMIT");

        return result.rows[0];
    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
};


export const deleteEvent = async (id: number,userId: number,role: string): Promise<void> => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        const event = await client.query(
            `SELECT * FROM events
             WHERE id = $1
             FOR UPDATE`,
            [id]
        );

        const eventExists = event.rows[0];

        if (!eventExists) {
            throw new AppError(404, "Event not found");
        }

        if (
            role !== "organizer" ||
            eventExists.organizer_id !== userId
        ) {
            throw new AppError(403, "You do not own this event");
        }

        const bookingResult = await client.query(
            `SELECT id FROM bookings
             WHERE event_id = $1
             AND status = $2
             LIMIT 1`,
            [id, "confirmed"]
        );

        if (bookingResult.rows.length > 0) {
            throw new AppError(400, "Cannot delete an event with confirmed bookings");
        }

        await client.query(
            `DELETE FROM events WHERE id = $1`,
            [id]
        );

        await client.query("COMMIT");
    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
};