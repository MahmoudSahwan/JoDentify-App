// المسار: E:\JoDentify-App\src\app\pages\patients\edit\edit.ts
import { Component, OnInit, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { HotToastService } from '@ngneat/hot-toast';
// (تصليح) المسار الصح بتاعك
import { PatientService } from '../../../core/services/patient'; 
// (تصليح) الموديلات الجديدة
import { CreateUpdatePatientDto } from '../../../core/models/patient.model';
import { Gender } from '../../../core/models/gender.model'; // (تصليح المسار)
import { LucideAngularModule } from 'lucide-angular'; 

@Component({
  selector: 'app-edit-patient', 
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TranslateModule,
    RouterLink,
    LucideAngularModule,
    // DatePipe
  ],
  templateUrl: './edit.html', 
  styleUrls: ['./edit.scss'] 
})
export class EditPatientComponent implements OnInit { 
  patientForm!: FormGroup;
  isEditMode = true; // دائماً edit mode في هذه الصفحة
  patientId: string | null = null;
  isLoading = signal(false);
  isPageLoading = true; // لتحميل البيانات الأولي
  apiError: string | null = null;
  pageTitle = signal('PATIENTS.EDIT_PATIENT');
  
  // (تصليح) دي القائمة الصح
  genderOptions = [
    { label: 'GENDER.Male', value: Gender.Male }, // 0
    { label: 'GENDER.Female', value: Gender.Female }, // 1
    { label: 'GENDER.Other', value: Gender.Kids }, // 2
  ];

  activeTab = signal('personal');

  constructor(
    private fb: FormBuilder,
    private patientService: PatientService,
    private router: Router,
    private route: ActivatedRoute,
    private toast: HotToastService,
    private translate: TranslateService
  ) {}

  ngOnInit(): void {
    this.patientId = this.route.snapshot.paramMap.get('id');
    if (!this.patientId) {
      this.apiError = 'PATIENTS.ERROR_NOT_FOUND';
      this.isPageLoading = false;
      return;
    }

    this.initForm();
    this.loadPatientData(this.patientId);
  }

  // (الفورم الاحترافي)
  initForm(): void {
    this.patientForm = this.fb.group({
      // Personal
      fullName: ['', [Validators.required, Validators.maxLength(100)]],
      phoneNumber: ['', [Validators.required, Validators.maxLength(20)]],
      email: ['', [Validators.email, Validators.maxLength(100)]],
      gender: [Gender.Male, [Validators.required]], // (القيمة الافتراضية 0)
      dateOfBirth: [null],
      address: ['', [Validators.maxLength(500)]],
      secondaryPhone: ['', [Validators.maxLength(20)]],
      nationalId: ['', [Validators.maxLength(50)]],
      occupation: ['', [Validators.maxLength(100)]],
      maritalStatus: ['', [Validators.maxLength(50)]],
      emergencyContactName: ['', [Validators.maxLength(100)]],
      emergencyContactPhone: ['', [Validators.maxLength(20)]],
      
      // Medical
      medicalHistory: [''],
      chronicDiseases: [''],
      currentMedications: [''],
      allergies: [''],
      bloodType: ['', [Validators.maxLength(50)]],
      isSmoker: [false],
      hasBraces: [false],
      weight: [null],
      height: [null],
      bloodPressure: ['', [Validators.maxLength(50)]],
      bloodSugar: [null],
      heartRate: [null],
      temperature: [null],
      oxygenLevel: [null],

      // Dental & Insurance
      dentalHistory: [''],
      oralCareRoutine: [''],
      lastVisitReason: [''],
      lastVisitDate: [null],
      preferredDoctor: [''],
      dentistNotes: [''],
      dentalInsuranceType: [''],
      lastXRayDate: [null],
      treatmentPlan: [''],
      insuranceProvider: ['', [Validators.maxLength(200)]],
      insuranceNumber: ['', [Validators.maxLength(100)]],
      insuranceExpiryDate: [null],
      
      // Other
      paymentType: ['', [Validators.maxLength(50)]],
      membershipStatus: ['', [Validators.maxLength(50)]],
      notesFromDoctor: [''],
      patientFeedback: [''],
      isReferredByFriend: [false],
      referralSource: [''],
    });
  }

  loadPatientData(id: string): void {
    this.isPageLoading = true;
    this.patientService.getPatientForEdit(id).subscribe({
      next: (patient) => {
        const formattedPatient = {
          ...patient,
          dateOfBirth: this.formatDateForInput(patient.dateOfBirth),
          lastVisitDate: this.formatDateForInput(patient.lastVisitDate),
          lastXRayDate: this.formatDateForInput(patient.lastXRayDate),
          insuranceExpiryDate: this.formatDateForInput(patient.insuranceExpiryDate),
        };
        this.patientForm.patchValue(formattedPatient);
        this.isPageLoading = false;
      },
      error: (err) => {
        this.isPageLoading = false;
        this.apiError = 'PATIENTS.ERROR_NOT_FOUND';
        this.toast.error(this.translate.instant('PATIENTS.ERROR_NOT_FOUND'));
        this.router.navigate(['/patients']);
      }
    });
  }

  private formatDateForInput(date: string | null | undefined): string | null {
    if (!date) return null;
    try {
      return new Date(date).toISOString().split('T')[0];
    } catch {
      return null;
    }
  }

  setActiveTab(tab: string): void {
    this.activeTab.set(tab);
  }

  onSubmit(): void {
    if (this.patientForm.invalid) {
      this.patientForm.markAllAsTouched();
      this.findFirstInvalidTabAndFocus();
      this.toast.error(this.translate.instant('PATIENTS.ERROR_NAME_REQUIRED')); 
      return;
    }

    this.isLoading.set(true);
    const patientData = this.patientForm.value as CreateUpdatePatientDto;

    this.patientService.updatePatient(this.patientId!, patientData).subscribe({
      next: () => {
        this.isLoading.set(false);
        this.toast.success(
          this.translate.instant('PATIENTS.UPDATE_SUCCESS')
        );
        this.router.navigate(['/patients']);
      },
      error: (err) => {
        this.isLoading.set(false);
        this.apiError = 'PATIENTS.ERROR_UPDATE';
        this.toast.error(
          this.translate.instant('PATIENTS.ERROR_UPDATE')
        );
      }
    });
  }

  findFirstInvalidTabAndFocus(): void {
    const controls = this.patientForm.controls;
    if (controls['fullName'].invalid || controls['phoneNumber'].invalid || controls['gender'].invalid) {
      this.activeTab.set('personal');
    } else if (controls['medicalHistory'].invalid /* ...إلخ */) {
      this.activeTab.set('medical');
    } else if (controls['insuranceProvider'].invalid /* ...إلخ */) {
      this.activeTab.set('insurance');
    } else {
      this.activeTab.set('other');
    }
  }

  // Calculate the form completion progress
  get progressPercent(): number {
    if (!this.patientForm) return 0;

    // (1) الحقول الإجبارية (بناءً على الفورم بتاعك)
    const requiredFields = [
      'fullName', 
      'phoneNumber', 
      'gender'
    ];
    
    // (2) باقي الحقول الاختيارية (كل الحقول المتبقية من initForm)
    const optionalFields = [
      'email', 'dateOfBirth', 'address', 'secondaryPhone', 'nationalId', 
      'occupation', 'maritalStatus', 'emergencyContactName', 'emergencyContactPhone',
      'medicalHistory', 'chronicDiseases', 'currentMedications', 'allergies', 'bloodType', 
      'isSmoker', 'hasBraces', 'weight', 'height', 'bloodPressure', 'bloodSugar', 
      'heartRate', 'temperature', 'oxygenLevel', 'dentalHistory', 'oralCareRoutine', 
      'lastVisitReason', 'lastVisitDate', 'preferredDoctor', 'dentistNotes', 
      'dentalInsuranceType', 'lastXRayDate', 'treatmentPlan', 'insuranceProvider', 
      'insuranceNumber', 'insuranceExpiryDate', 'paymentType', 'membershipStatus', 
      'notesFromDoctor', 'patientFeedback', 'isReferredByFriend', 'referralSource'
    ];

    const totalFields = requiredFields.length + optionalFields.length;
    let filledFields = 0;

    // (3) عد الحقول الإجبارية (لازم تكون valid)
    requiredFields.forEach(field => {
      const control = this.patientForm.get(field);
      if (control && control.valid && control.value) {
        filledFields++;
      }
    });

    // (4) عد الحقول الاختيارية (يكفي أن يكون لها قيمة)
    optionalFields.forEach(field => {
      const control = this.patientForm.get(field);
      if (control && control.value) {
        filledFields++;
      }
    });

    if (totalFields === 0) return 0;
    return Math.round((filledFields / totalFields) * 100);
  }

  goBack(): void {
    this.router.navigate(['/patients']);
  }
}