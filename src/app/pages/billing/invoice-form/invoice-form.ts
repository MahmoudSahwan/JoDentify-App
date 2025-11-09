// المسار: E:\JoDentify-App\src\app\pages\billing\invoice-form\invoice-form.component.ts

import { Component, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  FormArray,
  ReactiveFormsModule,
  AbstractControl,
  ValidationErrors, 
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HotToastService } from '@ngneat/hot-toast';
import { TranslateService, TranslateModule } from '@ngx-translate/core';
import { Observable, forkJoin } from 'rxjs';
import { CommonModule } from '@angular/common';

import { PatientDto } from '../../../core/models/patient.model';
import { PatientService } from '../../../core/services/patient'; 
import { BillingService } from '../../../core/services/billing.service';

import { CreateInvoiceDto, CreateInvoiceItemDto, InvoiceResponseDto, InvoiceItemResponseDto } from '../../../core/models/invoice.model';
import { InvoiceStatus } from '../../../core/models/invoice-status.enum';

import {
  ClinicService,
  ClinicService as ClinicServiceInterface,
} from '../../../core/services/clinic-service'; 

function paymentAmountValidator(control: AbstractControl): ValidationErrors | null {
  const form = control as FormGroup;
  if (!form) {
    return null;
  }
  
  const amountPaid = form.get('amountPaid')?.value;
  
  const items = form.get('items') as FormArray;
  let grandTotal = 0;
  if (items) {
    items.controls.forEach(itemControl => {
      const item = itemControl as FormGroup;
      const quantity = item.get('quantity')?.value || 0;
      const unitPrice = item.get('unitPrice')?.getRawValue() || 0;
      grandTotal += quantity * unitPrice;
    });
  }

  if (amountPaid > grandTotal) {
    return { paymentExceedsTotal: true };
  }

  return null; 
}


@Component({
  selector: 'app-invoice-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslateModule],
  templateUrl: './invoice-form.html', 
  styleUrls: ['./invoice-form.scss'], 
})
export class InvoiceFormComponent implements OnInit {
  invoiceForm: FormGroup;
  isSaving = false;
  isEditMode = false;
  invoiceId: string | null = null;
  pageTitle = 'BILLING.ADD_NEW'; 

  statuses = [
    { key: 'Draft',         value: InvoiceStatus.Draft },
    { key: 'Pending',       value: InvoiceStatus.Pending },
    { key: 'PartiallyPaid', value: InvoiceStatus.PartiallyPaid },
    { key: 'Paid',          value: InvoiceStatus.Paid },
    { key: 'Canceled',      value: InvoiceStatus.Canceled }
  ];

  clinicServices: ClinicServiceInterface[] = [];
  patients: PatientDto[] = [];
  isLoadingData = true;

  constructor(
    private fb: FormBuilder,
    private patientService: PatientService,
    private billingService: BillingService,
    private clinicService: ClinicService, 
    private router: Router,
    private route: ActivatedRoute,
    private toast: HotToastService,
    private translate: TranslateService
  ) {
    this.invoiceId = this.route.snapshot.paramMap.get('id');
    this.isEditMode = !!this.invoiceId; 

    this.invoiceForm = this.fb.group({
      patientId: ['', [Validators.required]],
      issueDate: [new Date().toISOString().split('T')[0], [Validators.required]],
      dueDate: [null], 
      status: [InvoiceStatus.Pending, [Validators.required]], 
      items: this.fb.array([], [Validators.minLength(1)]),
      amountPaid: [0, [Validators.required, Validators.min(0)]], 
      notes: [''],
    }, {
      validators: paymentAmountValidator 
    });
  }

  ngOnInit(): void {
    if (this.isEditMode) {
      this.pageTitle = 'BILLING.EDIT_INVOICE'; 
      this.loadInvoiceData();
    } else {
      this.pageTitle = 'BILLING.ADD_NEW';
      this.loadInitialData(); 
    }

    this.items.valueChanges.subscribe(() => {
      this.invoiceForm.updateValueAndValidity();
    });
    this.invoiceForm.get('amountPaid')?.valueChanges.subscribe(() => {
      this.invoiceForm.updateValueAndValidity();
    });
  }

  loadInitialData(): void {
    this.isLoadingData = true;
    forkJoin({
      patients: this.patientService.getAllPatients(), 
      services: this.clinicService.getServices(),
    }).subscribe({
      next: (data) => {
        this.patients = data.patients; 
        this.clinicServices = data.services; 
        this.isLoadingData = false;
      },
      error: (err) => {
        this.isLoadingData = false;
        this.toast.error('خطأ في تحميل بيانات المرضى أو الخدمات.');
      },
    });
  }
  
  loadInvoiceData(): void {
    if (!this.invoiceId) return;
    this.isLoadingData = true;

    forkJoin({
      invoice: this.billingService.getInvoiceById(this.invoiceId),
      patients: this.patientService.getAllPatients(), 
      services: this.clinicService.getServices(),
    }).subscribe({
      next: (data: { invoice: InvoiceResponseDto, patients: PatientDto[], services: ClinicServiceInterface[] }) => {
        this.patients = data.patients; 
        this.clinicServices = data.services; 
        const invoice = data.invoice;

        // --- (هنا الإيرور اتحل 100%) ---
        // (الكود ده بيتعامل مع invoice.status كرقم)
        const statusAsNumber = invoice.status; 
        // --- (نهاية الحل) ---
        
        setTimeout(() => {
          this.invoiceForm.patchValue({
            patientId: invoice.patientId,
            issueDate: new Date(invoice.issueDate).toISOString().split('T')[0],
            dueDate: invoice.dueDate ? new Date(invoice.dueDate).toISOString().split('T')[0] : null,
            status: statusAsNumber, // (بنستخدم الرقم اللي جاي من الباك إند)
            amountPaid: invoice.amountPaid,
            notes: invoice.notes
          });

          this.items.clear(); 
          
          invoice.invoiceItems.forEach((item: InvoiceItemResponseDto) => {
            const newItem = this.newItem();
            newItem.reset({
              serviceId: item.clinicServiceId, 
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              description: item.itemName
            });
            this.items.push(newItem);
          });

          this.isLoadingData = false;
        }, 0); 

      },
      error: (err) => {
        this.isLoadingData = false;
        this.toast.error('خطأ في تحميل بيانات الفاتورة.');
        this.router.navigate(['/billing']);
      }
    });
  }

  get items(): FormArray {
    return this.invoiceForm.get('items') as FormArray;
  }

  newItem(): FormGroup {
    return this.fb.group({
      serviceId: ['', [Validators.required]], 
      quantity: [1, [Validators.required, Validators.min(1)]],
      unitPrice: [{ value: 0, disabled: true }], 
      description: [{ value: '', disabled: true }],
    });
  }

  addItem(): void {
    this.items.push(this.newItem());
  }

  removeItem(index: number): void {
    this.items.removeAt(index);
  }

  onServiceSelected(event: Event, itemIndex: number): void {
    const selectElement = event.target as HTMLSelectElement;
    const serviceId = selectElement.value;
    const service = this.clinicServices.find(s => s.id === serviceId);
    const item = this.items.at(itemIndex) as FormGroup;
    if (service) {
      item.patchValue({
        unitPrice: service.price,
        description: service.name
      });
    } else {
      item.patchValue({
        unitPrice: 0,
        description: ''
      });
    }
  }
  
  calculateItemTotal(itemControl: AbstractControl): number {
    const item = itemControl as FormGroup;
    const quantity = item.get('quantity')?.value || 0;
    const unitPrice = item.get('unitPrice')?.getRawValue() || 0; 
    return quantity * unitPrice;
  }

  get grandTotal(): number {
    return this.items.controls.reduce((total, itemControl) => {
      return total + this.calculateItemTotal(itemControl);
    }, 0);
  }

  get amountDue(): number {
    const paid = this.invoiceForm.get('amountPaid')?.value || 0;
    return this.grandTotal - paid;
  }
  
  onSubmit(): void {
    if (this.invoiceForm.invalid) {
      this.invoiceForm.markAllAsTouched(); 
      if(this.invoiceForm.hasError('paymentExceedsTotal')) {
        this.toast.error(this.translate.instant('BILLING.FORM.ERROR_PAYMENT_EXCEEDS'));
      } else {
        this.toast.error('يرجى ملء جميع الخانات المطلوبة.');
      }
      return;
    }

    this.isSaving = true;
    const formValue = this.invoiceForm.getRawValue(); 

    const itemDtos: CreateInvoiceItemDto[] = formValue.items.map((item: any) => {
      return {
        ClinicServiceId: item.serviceId, 
        quantity: item.quantity,
        unitPriceOverride: null 
      };
    });

    const invoiceDto: CreateInvoiceDto = {
      patientId: formValue.patientId,
      issueDate: new Date(formValue.issueDate).toISOString(), 
      dueDate: formValue.dueDate ? new Date(formValue.dueDate).toISOString() : null,
      notes: formValue.notes,
      items: itemDtos,
      status: formValue.status, 
      amountPaid: formValue.amountPaid
    };
    
    console.log('FINAL JSON PAYLOAD (Corrected):', invoiceDto);

    if (this.isEditMode) {
      this.updateExistingInvoice(invoiceDto);
    } else {
      this.createNewInvoice(invoiceDto);
    }
  }

  createNewInvoice(invoiceDto: CreateInvoiceDto): void {
    this.billingService.createInvoice(invoiceDto).subscribe({
      next: () => {
        this.isSaving = false;
        this.toast.success(
          this.translate.instant('BILLING.FORM.CREATE_SUCCESS'),
          { duration: 4000, position: 'bottom-center', dismissible: true }
        );
        this.router.navigate(['/billing']);
      },
      error: (err) => {
        this.isSaving = false;
        console.error('Error creating invoice:', err); 
        this.toast.error(
          this.translate.instant('BILLING.FORM.CREATE_ERROR') + (err.error?.message || ''),
          { duration: 5000, position: 'bottom-center', dismissible: true }
        );
      },
    });
  }

  updateExistingInvoice(invoiceDto: CreateInvoiceDto): void {
    if (!this.invoiceId) return;

    this.billingService.updateInvoice(this.invoiceId, invoiceDto).subscribe({
      next: () => {
        this.isSaving = false;
        this.toast.success(
          this.translate.instant('BILLING.FORM.UPDATE_SUCCESS'),
          { duration: 4000, position: 'bottom-center', dismissible: true }
        );
        this.router.navigate(['/billing']);
      },
      error: (err) => {
        this.isSaving = false;
        console.error('Error updating invoice:', err); 
        this.toast.error(
          this.translate.instant('BILLING.FORM.UPDATE_ERROR') + (err.error?.message || ''),
          { duration: 5000, position: 'bottom-center', dismissible: true }
        );
      },
    });
  }

  goBack(): void {
    this.router.navigate(['/billing']);
  }
}