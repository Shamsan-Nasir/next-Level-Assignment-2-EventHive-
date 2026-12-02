import { Request, Response, NextFunction } from "express";
import * as authService from "./auth.service";
import { response } from '../../utils/response';
import { SignupInput } from "./auth.validation";
import { LoginInput } from "./auth.validation";

export const signup = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    
    try {
        const data: SignupInput = res.locals.body;
        const userData = await authService.signup(data);

        response(res, 201, "User registered successfully", userData);
    } catch (error){
        next(error)
    }}


export const login = async (req: Request,res: Response,  next: NextFunction): Promise<void> => {
    const data: LoginInput = res.locals.body;


    try{
        const result = await authService.Login(data);
        response(res, 200, "Login successful", result);
    } catch (error){
        next(error)
    }

};   

