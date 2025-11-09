import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common'; // <-- ضفنا DatePipe
import { ActivatedRoute, RouterLink } from '@angular/router'; // <-- ضفنا RouterLink
import { TranslateModule } from '@ngx-translate/core';
import { PatientService } from '../../../core/services/patient';
import { PatientDetailsDto } from '../../../core/models/patient.model';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'app-patient-details',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    RouterLink, // <-- لاستخدامه في زر "العودة"
    DatePipe    // <-- لاستخدامه في عرض التواريخ
  ],
  templateUrl: './details.html',
  styleUrls: ['./details.scss']
})
export class PatientDetailsComponent implements OnInit {

  // --- Dependency Injection ---
  private route = inject(ActivatedRoute);
  private patientService = inject(PatientService);

  // --- State Signals ---
  public patient = signal<PatientDetailsDto | null>(null);
  public isLoading = signal(true);
  public errorMessage = signal<string | null>(null);

  ngOnInit(): void {
    // 1. اقرأ الـ 'id' من الرابط
    const patientId = this.route.snapshot.paramMap.get('id');

    // 2. تأكد أن الـ ID موجود
    if (!patientId) {
      this.errorMessage.set('PATIENTS.ERROR_NO_ID');
      this.isLoading.set(false);
      return;
    }

    // 3. اذهب لجلب البيانات
    this.loadPatientDetails(patientId);
  }

  loadPatientDetails(id: string): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.patientService.getPatientDetails(id).pipe(
      finalize(() => this.isLoading.set(false))
    ).subscribe({
      next: (data) => {
        // (نجحنا في جلب البيانات)
        this.patient.set(data);
      },
      error: (err) => {
        // (فشلنا في جلب البيانات)
        console.error('Error loading patient details', err);
        this.errorMessage.set('PATIENTS.ERROR_NOT_FOUND');
      }
    });
  }
}