import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Observable, BehaviorSubject, switchMap, tap, catchError, of } from 'rxjs';
import { HotToastService } from '@ngneat/hot-toast';
import { ClinicService } from '../../core/services/clinic-service'; // (تأكد من المسار ده)

@Component({
  selector: 'app-services',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslateModule],
  templateUrl: './services.html',
  // (اختياري) ممكن تعمل ملف scss لو حابب
})
export class ServicesComponent implements OnInit {

  services$: Observable<ClinicService[]>;
  private refresh$ = new BehaviorSubject<void>(undefined);

  serviceForm: FormGroup;
  isEditMode = false;
  currentServiceId: string | null = null;
  isLoading = true;

  constructor(
    private fb: FormBuilder,
    private clinicService: ClinicService,
    private toast: HotToastService,
    private translate: TranslateService
  ) {
    this.serviceForm = this.fb.group({
      name: ['', [Validators.required, Validators.maxLength(100)]],
      price: [null, [Validators.required, Validators.min(0.01)]],
    });

    // ده هيجيب الخدمات كل ما نعمل "تحديث"
    this.services$ = this.refresh$.pipe(
      tap(() => this.isLoading = true),
      switchMap(() => this.clinicService.getServices()),
      tap(() => this.isLoading = false),
      catchError(err => {
        console.error(err);
        this.isLoading = false;
        this.toast.error(this.translate.instant('SERVICES.ERROR_LOAD'));
        return of([]); // رجع قائمة فاضية لو في إيرور
      })
    );
  }

  ngOnInit(): void {
    // (مفيش حاجة هنا، الـ Observable هيشتغل لوحده)
  }

  // لما تدوس "حفظ" (سواء إضافة أو تعديل)
  onSubmit(): void {
    if (this.serviceForm.invalid) {
      this.serviceForm.markAllAsTouched();
      return;
    }

    const serviceData = this.serviceForm.value;
    let request$: Observable<any>;
    let successMsg: string;

    if (this.isEditMode && this.currentServiceId) {
      // --- وضع التعديل ---
      request$ = this.clinicService.updateService(this.currentServiceId, { id: this.currentServiceId, ...serviceData });
      successMsg = 'SERVICES.UPDATE_SUCCESS';
    } else {
      // --- وضع الإضافة ---
      request$ = this.clinicService.addService(serviceData);
      successMsg = 'SERVICES.CREATE_SUCCESS';
    }

    request$.subscribe({
      next: () => {
        this.toast.success(this.translate.instant(successMsg));
        this.resetForm();
        this.refresh$.next(); // <-- (مهم) اعمل تحديث للجدول
      },
      error: (err) => {
        console.error(err);
        this.toast.error(this.translate.instant('SERVICES.ERROR_SAVE'));
      }
    });
  }

  // لما تدوس "تعديل" في الجدول
  startEdit(service: ClinicService): void {
    this.isEditMode = true;
    this.currentServiceId = service.id;
    this.serviceForm.patchValue({
      name: service.name,
      price: service.price
    });
  }

  // لما تدوس "إلغاء التعديل"
  resetForm(): void {
    this.isEditMode = false;
    this.currentServiceId = null;
    this.serviceForm.reset();
  }

  // لما تدوس "حذف"
  onDelete(service: ClinicService): void {
    // (مهم) نعمل رسالة تأكيد قبل الحذف
    const confirmMsg = this.translate.instant('SERVICES.DELETE_CONFIRM_MESSAGE', { name: service.name });
    if (!confirm(confirmMsg)) { // (ملحوظة: ممكن نستبدل confirm() بمودال احترافي بعدين)
      return;
    }

    this.clinicService.deleteService(service.id).subscribe({
      next: () => {
        this.toast.success(this.translate.instant('SERVICES.DELETE_SUCCESS'));
        this.refresh$.next(); // <-- (مهم) اعمل تحديث للجدول
      },
      error: (err) => {
        console.error(err);
        this.toast.error(this.translate.instant('SERVICES.ERROR_DELETE'));
      }
    });
  }
}
