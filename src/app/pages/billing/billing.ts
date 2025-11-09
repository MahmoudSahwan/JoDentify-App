import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { Observable } from 'rxjs';
import { BillingService } from '../../core/services/billing.service';
import { Invoice } from '../../core/models/invoice.model';
import { Router } from '@angular/router'; // (مهم)

@Component({
  selector: 'app-billing',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './billing.html',
  styleUrls: ['./billing.scss'],
})
export class BillingComponent implements OnInit {
  
  // --- (هنا التصليح) ---
  invoices$!: Observable<Invoice[]>; // (ضفنا "!")
  // --- (نهاية التصليح) ---

  constructor(
    private billingService: BillingService,
    private router: Router // (مهم)
  ) {}

  ngOnInit(): void {
    this.loadInvoices();
  }

  loadInvoices(): void {
    this.invoices$ = this.billingService.getInvoices();
  }

  goToCreateInvoice(): void {
    this.router.navigate(['/billing/new']);
  }

  viewInvoice(id: string): void {
    // (مؤقتاً) زرار "العرض" هيوديك لـ "التعديل"
    this.router.navigate(['/billing/edit', id]);
  }

  // (جديد) دي الدالة اللي الزرار الجديد محتاجها
  editInvoice(id: string): void {
    this.router.navigate(['/billing/edit', id]);
  }
}