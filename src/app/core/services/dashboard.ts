import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

// (موديلات تطابق الباك إند)
export interface ChartData {
  name: string;
  value: number;
}

export interface RecentAppointment {
  patientName: string;
  appointmentDate: string; // (هيجي كـ ISO String)
  service: string;
  doctorName: string;
  status: string;
}

export interface DashboardStats {
  visitorsToday: number;
  totalPatients: number;
  apptConfirmation: number;
  overduePayment: number;
  patientStats: ChartData[];
  revenueStats: ChartData[];
  recentAppointments: RecentAppointment[];
}


@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  private baseUrl = 'http://localhost:5000/api/dashboard'; // (ده المسار اللي عملناه)

  constructor(private http: HttpClient) { }

  getDashboardStats(): Observable<DashboardStats> {
    return this.http.get<DashboardStats>(`${this.baseUrl}/stats`);
  }
}