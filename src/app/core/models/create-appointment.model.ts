import { AppointmentStatus } from "./AppointmentStatus";

export interface CreateAppointment {
    startTime: Date;
    endTime: Date;
    title: string;
    notes: string;
    status: AppointmentStatus;
    patientId: string;
    doctorId: string;
}