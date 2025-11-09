// المسار: E:\JoDentify-App\src\app\core\services\billing.service.ts

import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

// (تصحيح) اتأكد إننا بنستدعي كل الموديلات من "invoice.model.ts"
import { Invoice, CreateInvoiceDto, InvoiceResponseDto } from '../models/invoice.model';

@Injectable({
  providedIn: 'root',
})
export class BillingService {
  private baseUrl = 'http://localhost:5000/api/invoices';

  constructor(private http: HttpClient) {}

  getInvoices(): Observable<Invoice[]> {
    return this.http.get<Invoice[]>(this.baseUrl);
  }

  // --- (هنا التعديل) ---
  // (غيرنا 'any' للموديل الصحيح)
  getInvoiceById(id: string): Observable<InvoiceResponseDto> {
    return this.http.get<InvoiceResponseDto>(`${this.baseUrl}/${id}`);
  }
  // --- (نهاية التعديل) ---

  createInvoice(invoice: CreateInvoiceDto): Observable<any> {
    return this.http.post<any>(this.baseUrl, invoice);
  }

  updateInvoice(id: string, invoice: CreateInvoiceDto): Observable<any> {
    return this.http.put<any>(`${this.baseUrl}/${id}`, invoice);
  }
}