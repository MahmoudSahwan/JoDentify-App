// المسار: E:\JoDentify-App\src\app\core\services\patient.service.ts
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
// (جديد) استدعاء الموديلات الجديدة
import { PatientDto, CreateUpdatePatientDto, PatientDetailsDto } from '../models/patient.model';

@Injectable({
  providedIn: 'root'
})
export class PatientService {
  private baseUrl = 'http://localhost:5000/api/patients';

  constructor(private http: HttpClient) { }

  getAllPatients(): Observable<PatientDto[]> {
    return this.http.get<PatientDto[]>(this.baseUrl);
  }

  getPatientDetails(id: string): Observable<PatientDetailsDto> {
    return this.http.get<PatientDetailsDto>(`${this.baseUrl}/${id}/details`);
  }

  getPatientForEdit(id: string): Observable<CreateUpdatePatientDto> {
    return this.http.get<CreateUpdatePatientDto>(`${this.baseUrl}/${id}`);
  }

  createPatient(patient: CreateUpdatePatientDto): Observable<PatientDto> {
    return this.http.post<PatientDto>(this.baseUrl, patient);
  }

  updatePatient(id: string, patient: CreateUpdatePatientDto): Observable<PatientDto> {
    return this.http.put<PatientDto>(`${this.baseUrl}/${id}`, patient);
  }

  deletePatient(id: string): Observable<any> {
    return this.http.delete(`${this.baseUrl}/${id}`);
  }
}