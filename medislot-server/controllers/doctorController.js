import mongoose from "mongoose";
import { Doctor } from "../models/Doctor.js";

/**
 * GET /api/v1/doctors
 */
export async function listDoctors(_req, res, next) {
  try {
    const doctors = await Doctor.find().sort({ name: 1 });
    return res.status(200).json({ success: true, doctors });
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/v1/doctors/:id
 * Doctor-only: toggles isAvailable for the specified doctor.
 */
export async function toggleDoctorAvailability(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid doctor ID",
      });
    }

    const doctor = await Doctor.findById(id);
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found",
      });
    }

    doctor.isAvailable = !doctor.isAvailable;
    await doctor.save();

    return res.status(200).json({ success: true, doctor });
  } catch (err) {
    next(err);
  }
}
