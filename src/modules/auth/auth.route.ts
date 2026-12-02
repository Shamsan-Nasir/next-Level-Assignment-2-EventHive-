import { Router } from "express";
import * as authController from "./auth.controller";
import { validate } from "../../middleware/validate";
import { signupSchema } from "./auth.validation";

const router = Router();

router.post( "/signup", validate(signupSchema), authController.signup);

export default router;