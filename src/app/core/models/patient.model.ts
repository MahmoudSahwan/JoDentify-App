// المسار: E:\JoDentify-App\src\app\core\models\patient.model.ts
import { Gender } from "./gender.model";
// (إحنا "مش" محتاجين الموديلات دي هنا دلوقتي)
// import { AppointmentDto } from "./appointment.model"; 
// import { InvoiceDto } from "./invoice.model"; 

// (موديل الجدول الخفيف - بيطابق الباك إند 100%)
export interface PatientDto {
  id: string;
  fullName: string;
  phoneNumber: string;
  gender: string; // (الباك إند هيبعتها "Male" أو "Female")
  joinDate: string;
}

// (موديل الفورم - بيطابق الباك إند 100%)
export interface CreateUpdatePatientDto {
  fullName: string;
  email: string;
  phoneNumber: string;
  secondaryPhone?: string | null;
  dateOfBirth?: string | null;
  gender: Gender; // (الفرونت إند هيبعت "رقم" 0 أو 1)
  address: string;
  nationalId: string;
  occupation: string;
  maritalStatus: string;
  bloodType: string;
  allergies: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  medicalHistory: string;
  chronicDiseases: string;
  currentMedications: string;
  dentalHistory: string;
  isSmoker: boolean;
  hasBraces: boolean;
  oralCareRoutine: string;
  lastVisitReason: string;
  lastVisitDate?: string | null;
  preferredDoctor: string;
  dentistNotes: string;
  heartRate?: number | null;
  bloodPressure?: string | null;
  bloodSugar?: number | null;
  temperature?: number | null;
  oxygenLevel?: number | null;
  weight?: number | null;
  height?: number | null;
  dentalInsuranceType: string;
  lastXRayDate?: string | null;
  treatmentPlan: string;
  insuranceProvider: string;
  insuranceNumber: string;
  insuranceExpiryDate?: string | null;
  paymentType: string;
  membershipStatus: string;
  notesFromDoctor: string;
  patientFeedback: string;
  isReferredByFriend: boolean;
  referralSource: string;
}

// (موديل البروفايل - بيطابق الباك إند 100%)
export interface PatientDetailsDto {
  id: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  gender: string;
  dateOfBirth?: string | null;
  address: string;
  medicalHistory: string;
  joinDate: string;
  currentMedications?: string | null;
  treatmentPlan?: string | null;
  dentalHistory?: string | null;
  dentistNotes?: string | null;
  allergies: string;  
  heartRate?: number | null;
  bloodPressure?: string | null;
  bloodSugar?: number | null;
  temperature?: number | null;
    lastVisitDate?: string | null;
  chronicDiseases: string;
  bloodType: string;
    isSmoker: boolean;
  hasBraces: boolean;


  // appointments: AppointmentDto[]; 
  // invoices: InvoiceDto[]; 
}