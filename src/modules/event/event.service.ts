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