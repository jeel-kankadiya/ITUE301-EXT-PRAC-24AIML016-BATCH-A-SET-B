import mongoose from "mongoose";
import { Appointment } from "../models/Appointment.js";
import { Doctor } from "../models/Doctor.js";
import { calculateFee, NEXT_STATUS } from "../constants.js";

async function generateAppointmentNo() {
  const count = await Appointment.countDocuments();
  let seq = 1001 + count;
  while (await Appointment.exists({ appointmentNo: `APT-${seq}` })) {
    seq += 1;
  }
  return `APT-${seq}`;
}

/**
 * POST /api/v1/appointments
 * Patient-only: books an appointment after validateAppointment passes.
 */
export async function createAppointment(req, res, next) {
  try {
    const { doctorId, date, timeSlot, visitType } = req.body;

    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found",
      });
    }

    if (!doctor.isAvailable) {
      return res.status(400).json({
        success: false,
        message: "Selected doctor is currently unavailable",
      });
    }

    const clash = await Appointment.findOne({
      doctorId,
      date,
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
    const fee = calculateFee(doctor.consultationFee, visitType);

    const appointment = await Appointment.create({
      appointmentNo,
      patientId: req.user.id,
      doctorId,
      date,
      timeSlot,
      visitType,
      fee,
      status: "booked",
    });

    await appointment.populate("doctorId", "name specialization consultationFee");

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
 * Patient-only: lists appointments belonging to the authenticated patient.
 */
export async function getMyAppointments(req, res, next) {
  try {
    const appointments = await Appointment.find({ patientId: req.user.id })
      .populate("doctorId", "name specialization consultationFee")
      .sort({ createdAt: -1 });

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
 * Owner-only: cancels own appointment; returns 403 if not the owner.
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

    if (appointment.status === "cancelled") {
      return res.status(400).json({
        success: false,
        message: "Appointment is already cancelled",
      });
    }

    if (appointment.status !== "booked") {
      return res.status(400).json({
        success: false,
        message: "Only booked appointments can be cancelled",
      });
    }

    appointment.status = "cancelled";
    await appointment.save();
    await appointment.populate("doctorId", "name specialization consultationFee");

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
 * Doctor-only: advances appointment to the next workflow status.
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

    const nextStatus = NEXT_STATUS[appointment.status];
    if (!nextStatus) {
      return res.status(400).json({
        success: false,
        message: `Cannot advance appointment from status '${appointment.status}'`,
      });
    }

    appointment.status = nextStatus;
    await appointment.save();
    await appointment.populate("doctorId", "name specialization consultationFee");
    await appointment.populate("patientId", "name email role");

    return res.status(200).json({
      success: true,
      appointment,
    });
  } catch (err) {
    next(err);
  }
}
