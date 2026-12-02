import { Router } from "express";
import * as eventController from "./event.controller";
import { authenticate, authorize } from "../../middleware/auth";
import { validate } from "../../middleware/validate";
import {
    createEventSchema,
    updateEventSchema,
    eventIdSchema,
    eventSearchSchema,
} from "./event.validation";

const router = Router();

router.post(
    "/",authenticate,authorize("organizer"),validate(createEventSchema),eventController.createEvent
);

export default router;