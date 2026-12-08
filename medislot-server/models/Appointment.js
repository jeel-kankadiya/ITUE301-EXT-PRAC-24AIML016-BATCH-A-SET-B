import mongoose from "mongoose";
import { APPOINTMENT_STATUSES, TIME_SLOTS, VISIT_TYPES } from "../constants.js";

const appointmentSchema = new mongoose.Schema(
  {
    appointmentNo: {
      type: String,
      required: [true, "Appointment number is required"],
      unique: true,
    },
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Patient ID is required"],
    },
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor",
      required: [true, "Doctor ID is required"],
    },
    date: {
      type: Date,
      required: [true, "Appointment date is required"],
    },
    timeSlot: {
      type: String,
      enum: TIME_SLOTS,
      required: [true, "Time slot is required"],
    },
    visitType: {
      type: String,
      enum: VISIT_TYPES,
      default: "in-person",
    },
    fee: {
      type: Number,
      required: true,
      min: [0, "Fee cannot be negative"],
    },
    status: {
      type: String,
      enum: APPOINTMENT_STATUSES,
      default: "booked",
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Enforce unique active slot per doctor/date/timeSlot while allowing rebooking after cancellation.
appointmentSchema.index(
  { doctorId: 1, date: 1, timeSlot: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: { $in: ["booked", "checked-in", "in-consultation", "completed"] },
    },
  }
);

// Optimize patient appointment listing sorted newest-date first.
appointmentSchema.index({ patientId: 1, date: -1 });

export const Appointment = mongoose.model("Appointment", appointmentSchema);
