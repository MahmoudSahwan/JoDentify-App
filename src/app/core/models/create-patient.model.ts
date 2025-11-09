import { Gender } from "./gender.model";
// import { BloodType, TriageLevel } from "./patient.model";

export interface CreatePatient {
  fullName: string;
  email: string;
  phoneNumber: string;
  dateOfBirth: Date | null;
  gender: Gender;
  address: string;
  medicalHistory: string;
  // Additional fields that can be set during creation
  avatar?: string;
  // bloodType?: BloodType;
  diagnosis?: string;
  // triageLevel?: TriageLevel;
  allergies?: string[];
  medications?: string[];
  notes?: string;
  insuranceInfo?: string;
}
