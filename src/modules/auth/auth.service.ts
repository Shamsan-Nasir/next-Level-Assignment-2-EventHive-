import bcrypt from "bcrypt";
import { pool } from "../../config/db";
import { AppError } from "../../utils/AppError";
import { SignupInput } from "./auth.validation";
import jwt, { SignOptions } from "jsonwebtoken";
import { env } from "../../config/env";
import { LoginInput } from "./auth.validation";

export const signup = async (data: SignupInput) => {
    const { name, email, password, role } = data;

    const hashed = await bcrypt.hash(password, 10);

    try {
        const result = await pool.query(
            `INSERT INTO users (name, email, password, role)
             VALUES ($1, $2, $3, $4)
             RETURNING id, name, email, role, created_at, updated_at`,
            [name, email, hashed, role]
        );

        return result.rows[0];
    } catch (error) {
        if (
            typeof error === "object" &&
            error !== null &&
            "code" in error &&
            error.code === "23505"
        ) {
            throw new AppError(409, "Email already registered");
        }

        throw error;
    }
};


export const Login = async (data: LoginInput ) => {

    const{email, password} = data;

    try {
        const result = await pool.query(
        `SELECT id, name, email, password, role
         FROM users
         WHERE email = $1`,
        [email]
    );


    if (result.rows.length === 0){
        throw new AppError(401, "Invalid email or password")
    }
    let user = result.rows[0]
    let hashed = result.rows[0].password  

    let passwordCheck = await bcrypt.compare(password,hashed)

    if (!passwordCheck){
        throw new AppError(401,"Invalid email or password")
    }

        const token = jwt.sign(
            {id: user.id,role: user.role,},
            env.JWT_SECRET,
            {expiresIn: env.JWT_EXPIRES_IN as SignOptions["expiresIn"]}
    
        );

    return {
        token,
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
        },
    };

    } catch (error) {
        throw error
    }

}