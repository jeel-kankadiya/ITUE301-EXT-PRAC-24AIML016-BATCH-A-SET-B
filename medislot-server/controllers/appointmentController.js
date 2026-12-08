import mongoose from "mongoose";
import { Appointment } from "../models/Appointment.js";
import { Doctor } from "../models/Doctor.js";
import { calculateFee, NEXT_STATUS } from "../constants.js";
import { appointmentEvents } from "../events/appointmentEvents.js";

function toUtcMidnight(dateStr) {
  const iso = String(dateStr).slice(0, 10);
  return new Date(`${iso}T00:00:00.000Z`);
}

async function generateAppointmentNo() {
  for (let i = 0; i < 5; i += 1) {
    const rand = Math.floor(100 + Math.random() * 900);
    const candidate = `MS${Date.now()}${rand}`;
    if (!(await Appointment.exists({ appointmentNo: candidate }))) {
      return candidate;
    }
  }
  return `MS${Date.now()}${Math.floor(1000 + Math.random() * 9000)}`;
}

/**
 * POST /api/v1/appointments
 * Patient-only: validates doctor availability, slot uniqueness, computes fee on server,
 * generates unique MS... appointmentNo, and returns 201.
 */
export async function createAppointment(req, res, next) {
  try {
    const { doctorId, date, timeSlot, visitType } = req.body;
    const effectiveVisitType = visitType ?? "in-person";
    const appointmentDate = toUtcMidnight(date);

    const doctor = await Doctor.findById(doctorId);
    if (!doctor || !doctor.isAvailable) {
      return res.status(400).json({
        success: false,
        message: !doctor
          ? "Doctor does not exist"
          : "Selected doctor is currently unavailable",
      });
    }

    const clash = await Appointment.findOne({
      doctorId,
      date: appointmentDate,
      timeSlot,
      status: { $ne: "cancelled" },
    });
    if (clash) {
      return res.status(409).json({
        success: false,
        message: "That slot is already booked for this doctor",
      });
    }

    const appointmentNo = await generateAppointmentNo();
    const fee = calculateFee(doctor.consultationFee, effectiveVisitType);

    const appointment = await Appointment.create({
      appointmentNo,
      patientId: req.user.id,
      doctorId,
      date: appointmentDate,
      timeSlot,
      visitType: effectiveVisitType,
      fee,
      status: "booked",
    });

    await appointment.populate("doctorId", "name specialization");

    appointmentEvents.emit("appointment-booked", {
      appointmentNo: appointment.appointmentNo,
      doctorName: doctor.name,
      date: appointment.date,
      timeSlot: appointment.timeSlot,
    });

    return res.status(201).json({
      success: true,
      appointment,
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "That slot is already booked for this doctor",
      });
    }
    next(err);
  }
}

/**
 * GET /api/v1/appointments/my
 * Patient-only: lists appointments for req.user.id sorted by date (newest first).
 */
export async function getMyAppointments(req, res, next) {
  try {
    const appointments = await Appointment.find({ patientId: req.user.id })
      .sort({ date: -1, createdAt: -1 })
      .populate("doctorId", "name specialization");

    return res.status(200).json({
      success: true,
      appointments,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/v1/appointments/:id/cancel
 * Owner-only: allowed only when status is "booked" (else 400); 403 if not owner.
 */
export async function cancelAppointment(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment ID",
      });
    }

    const appointment = await Appointment.findById(id);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found",
      });
    }

    if (String(appointment.patientId) !== String(req.user.id)) {
      return res.status(403).json({
        success: false,
        message: "Forbidden: you can only cancel your own appointments",
      });
    }

    if (appointment.status !== "booked") {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel appointment with status '${appointment.status}'. Only booked appointments can be cancelled`,
      });
    }

    appointment.status = "cancelled";
    await appointment.save();
    await appointment.populate("doctorId", "name specialization");

    return res.status(200).json({
      success: true,
      appointment,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/v1/appointments/:id/status
 * Doctor-only: moves forward only in order booked -> checked-in -> in-consultation -> completed.
 */
export async function advanceAppointmentStatus(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment ID",
      });
    }

    const appointment = await Appointment.findById(id);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found",
      });
    }

    const expectedNext = NEXT_STATUS[appointment.status];
    if (!expectedNext) {
      return res.status(400).json({
        success: false,
        message: `Cannot advance appointment from status '${appointment.status}'`,
      });
    }

    const requestedStatus = req.body?.status;
    if (requestedStatus !== undefined && requestedStatus !== expectedNext) {
      return res.status(400).json({
        success: false,
        message: `Invalid status transition from '${appointment.status}' to '${requestedStatus}'. Next allowed status is '${expectedNext}'`,
      });
    }

    appointment.status = expectedNext;
    await appointment.save();
    await appointment.populate("doctorId", "name specialization");
    await appointment.populate("patientId", "name email role");

    return res.status(200).json({
      success: true,
      appointment,
    });
  } catch (err) {
    next(err);
  }
}
