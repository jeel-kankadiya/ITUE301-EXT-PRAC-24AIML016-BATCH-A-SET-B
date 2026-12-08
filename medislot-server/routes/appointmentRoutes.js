import { Router } from "express";
import {
  advanceAppointmentStatus,
  cancelAppointment,
  createAppointment,
  getMyAppointments,
} from "../controllers/appointmentController.js";
import { authGuard } from "../middleware/authGuard.js";
import { authorize } from "../middleware/authorize.js";
import { validateAppointment } from "../middleware/validateAppointment.js";

const router = Router();

router.post("/", authGuard, authorize("patient"), validateAppointment, createAppointment);
router.get("/my", authGuard, authorize("patient"), getMyAppointments);
router.patch("/:id/cancel", authGuard, cancelAppointment);
router.patch("/:id/status", authGuard, authorize("doctor"), advanceAppointmentStatus);

export default router;
