import { EventEmitter } from "node:events";

class AppointmentEvents extends EventEmitter {}

// Single shared EventEmitter instance for appointment lifecycle events.
export const appointmentEvents = new AppointmentEvents();
export default appointmentEvents;
