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
router.get('/',validate(eventSearchSchema, "query"),eventController.getAllEvents);
router.get("/:id",validate(eventIdSchema, "params"),eventController.getEventById);
router.patch("/:id",authenticate,validate(eventIdSchema, "params"),validate(updateEventSchema),eventController.updateEvent);
router.delete("/:id",authenticate,validate(eventIdSchema, "params"),eventController.deleteEvent)


export default router;