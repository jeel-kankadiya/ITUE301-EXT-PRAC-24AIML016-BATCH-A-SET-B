import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDB } from "./config/db.js";
import { Appointment } from "./models/Appointment.js";
import { Doctor } from "./models/Doctor.js";
import { User } from "./models/User.js";

const DOCTORS = [
  { name: "Dr. Anita Sharma", specialization: "Cardiology", consultationFee: 800, isAvailable: true },
  { name: "Dr. Rahul Mehta", specialization: "Dermatology", consultationFee: 500, isAvailable: true },
  { name: "Dr. Kavya Iyer", specialization: "Paediatrics", consultationFee: 600, isAvailable: true },
  { name: "Dr. Sameer Khan", specialization: "Orthopaedics", consultationFee: 750, isAvailable: false },
];

async function seed() {
  await connectDB();

  for (const doc of DOCTORS) {
    await Doctor.findOneAndUpdate(
      { name: doc.name },
      { $setOnInsert: doc },
      { upsert: true, new: true }
    );
  }

  // Create doctor account directly in MongoDB (register always assigns role: "patient").
  const doctorEmail = "doctor@medislot.com";
  const existingDoctor = await User.findOne({ email: doctorEmail });
  if (!existingDoctor) {
    const password = await bcrypt.hash("Doctor@123", 10);
    await User.create({
      name: "Dr. Anita Sharma",
      email: doctorEmail,
      password,
      phone: "9876543210",
      role: "doctor",
    });
  }

  const patientEmail = "patient@medislot.com";
  const existingPatient = await User.findOne({ email: patientEmail });
  if (!existingPatient) {
    const password = await bcrypt.hash("Patient@123", 10);
    await User.create({
      name: "Demo Patient",
      email: patientEmail,
      password,
      phone: "9123456789",
      role: "patient",
    });
  }

  await Appointment.syncIndexes();

  console.log("Seed complete: 4 doctors, doctor@medislot.com / Doctor@123, patient@medislot.com / Patient@123");
}

seed()
  .catch((err) => {
    console.error("Seed failed:", err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
