import mongoose from "mongoose";
import { Doctor } from "../models/Doctor.js";
import { doctorsCache, DOCTORS_CACHE_KEY } from "../cache/doctorsCache.js";

/**
 * GET /api/v1/doctors
 * Serves cached doctor list (X-Cache: HIT) or queries MongoDB and caches for 60s (X-Cache: MISS).
 */
export async function listDoctors(_req, res, next) {
  try {
    const cached = doctorsCache.get(DOCTORS_CACHE_KEY);
    if (cached) {
      res.set("X-Cache", "HIT");
      return res.status(200).json({ success: true, doctors: cached });
    }

    const doctors = await Doctor.find().sort({ name: 1 }).select("-__v").lean();
    doctorsCache.set(DOCTORS_CACHE_KEY, doctors);

    res.set("X-Cache", "MISS");
    return res.status(200).json({ success: true, doctors });
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/v1/doctors/:id
 * Doctor-only: toggles isAvailable and invalidates the doctors cache key.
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
    doctorsCache.del(DOCTORS_CACHE_KEY);

    return res.status(200).json({ success: true, doctor });
  } catch (err) {
    next(err);
  }
}
