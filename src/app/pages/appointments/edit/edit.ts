import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { AppointmentService } from '../../../core/services/appointment';
import { PatientService } from '../../../core/services/patient';
import { UserService } from '../../../core/services/user';
import { CreateAppointment } from '../../../core/models/create-appointment.model';
import { AppointmentStatus } from '../../../core/models/AppointmentStatus';
import { PatientDto } from '../../../core/models/patient.model';
import { User } from '../../../core/models/user.model';
import { Observable, forkJoin, map } from 'rxjs';

@Component({
  selector: 'app-edit',
  standalone: true,
  imports: [CommonModule, TranslateModule, ReactiveFormsModule],
  templateUrl: './edit.html',
  styleUrl: './edit.scss'
})
export class EditAppointmentComponent implements OnInit {

  private fb = inject(FormBuilder);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private appointmentService = inject(AppointmentService);
  private patientService = inject(PatientService);
  private userService = inject(UserService);

  public appointmentForm!: FormGroup;
  public statuses = Object.values(AppointmentStatus);
  public patients$: Observable<PatientDto[]> | null = null;
  public doctors$: Observable<User[]> | null = null; 

  public apiError: string | null = null;
  public isLoading = false;
  public isDataLoading = true;
  private appointmentId: string | null = null;

  ngOnInit(): void {
    this.appointmentForm = this.fb.group({
      patientId: ['', Validators.required],
      doctorId: ['', Validators.required],
      startTime: ['', Validators.required],
      endTime: ['', Validators.required],
      title: ['', Validators.required],
      status: [AppointmentStatus.Scheduled, Validators.required],
      notes: ['']
    });

    this.appointmentId = this.route.snapshot.paramMap.get('id');
    if (!this.appointmentId) {
      this.apiError = 'PATIENTS.ERROR_NOT_FOUND'; 
      this.isDataLoading = false;
      return;
    }

    this.loadInitialData();
  }

  loadInitialData(): void {
    this.isDataLoading = true;
    
    forkJoin({
      patients: this.patientService.getAllPatients(),
      doctors: this.userService.getClinicDoctors(),
      appointment: this.appointmentService.getAppointmentById(this.appointmentId!)
    }).subscribe({
      next: (data) => {
        this.patients$ = new Observable(obs => obs.next(data.patients));
        this.doctors$ = new Observable(obs => obs.next(data.doctors));
        
        const formattedStartTime = this.formatDateForInput(data.appointment.startTime);
        const formattedEndTime = this.formatDateForInput(data.appointment.endTime);

        this.appointmentForm.patchValue({
          ...data.appointment,
          startTime: formattedStartTime,
          endTime: formattedEndTime
        });
        
        this.isDataLoading = false;
      },
      error: (err) => {
        this.apiError = 'APPOINTMENTS.ERROR_LOAD_DATA';
        this.isDataLoading = false;
      }
    });
  }

  onSubmit(): void {
    if (this.appointmentForm.invalid || !this.appointmentId) {
      this.appointmentForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.apiError = null;

    const updatedAppointment: CreateAppointment = this.appointmentForm.value;

    this.appointmentService.updateAppointment(this.appointmentId, updatedAppointment).subscribe({
      next: (appointment) => {
        this.isLoading = false;
        console.log('Appointment updated successfully:', appointment.id);
        this.router.navigate(['/appointments']);
      },
      error: (err) => {
        this.isLoading = false;
        console.error('Appointment update failed:', err);
        this.apiError = 'APPOINTMENTS.ERROR_UPDATE';
      }
    });
  }

  isInvalid(controlName: string): boolean {
    const control = this.appointmentForm.get(controlName);
    return !!control && control.invalid && (control.dirty || control.touched);
  }

  goBack(): void {
    this.router.navigate(['/appointments']);
  }
  
  private formatDateForInput(date: Date | string): string {
    const d = new Date(date);
    if (isNaN(d.getTime())) {
      return '';
    }
    const year = d.getFullYear();
    const month = (d.getMonth() + 1).toString().padStart(2, '0');
    const day = d.getDate().toString().padStart(2, '0');
    const hours = d.getHours().toString().padStart(2, '0');
    const minutes = d.getMinutes().toString().padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  }
}