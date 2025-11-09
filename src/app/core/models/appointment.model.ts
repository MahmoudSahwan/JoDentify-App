export interface Appointment {
    id: string;
    startTime: Date;
    endTime: Date;
    title: string;
    notes: string;
    status: string;

    patientId: string;
    patientName: string;

    doctorId: string;
    doctorName: string;
}