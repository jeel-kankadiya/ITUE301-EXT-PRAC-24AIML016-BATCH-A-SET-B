import { appointmentEvents } from "../events/appointmentEvents.js";

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Registers the appointment-booked listener once when imported at server startup.
 * Simulates a 2-second SMS reminder without blocking HTTP responses.
 */
appointmentEvents.on("appointment-booked", async (payload) => {
  try {
    const { appointmentNo, doctorName, date, timeSlot } = payload ?? {};
    const formattedDate = date ? new Date(date).toISOString().slice(0, 10) : "";
    console.log(
      `[REMINDER] start ${new Date().toISOString()} | ${appointmentNo} | ${doctorName} | ${formattedDate} ${timeSlot}`
    );

    await delay(2000);

    console.log(
      `[REMINDER] done  ${new Date().toISOString()} | ${appointmentNo} | SMS reminder sent`
    );
  } catch (err) {
    console.error(`[REMINDER] error ${new Date().toISOString()} |`, err.message);
  }
});
