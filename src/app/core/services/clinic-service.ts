import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

// (جديد) موديل الخدمة
export interface ClinicService {
  id: string;
  name: string;
  price: number;
}

@Injectable({
  providedIn: 'root',
})
export class ClinicService {
  // (جديد) المسار بتاع الـ API (ده اللي هنعمله في الباك إند)
  private baseUrl = 'http://localhost:5000/api/clinic-services';

  constructor(private http: HttpClient) {}

  // --- دوال إدارة الخدمات ---

  // جلب كل الخدمات (هنستخدمها دلوقتي في الفورم)
  getServices(): Observable<ClinicService[]> {
    return this.http.get<ClinicService[]>(this.baseUrl);
  }

  // إضافة خدمة جديدة (هنستخدمها في المرحلة التانية)
  addService(service: { name: string; price: number }): Observable<ClinicService> {
    return this.http.post<ClinicService>(this.baseUrl, service);
  }

  // تعديل خدمة (هنستخدمها في المرحلة التانية)
  updateService(id: string, service: ClinicService): Observable<any> {
    return this.http.put(`${this.baseUrl}/${id}`, service);
  }

  // حذف خدمة (هنستخدمها في المرحلة التانية)
  deleteService(id: string): Observable<any> {
    return this.http.delete(`${this.baseUrl}/${id}`);
  }
}

