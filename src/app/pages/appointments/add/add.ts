import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { AppointmentService } from '../../../core/services/appointment';
import { PatientService } from '../../../core/services/patient';
import { UserService } from '../../../core/services/user';
import { CreateAppointment } from '../../../core/models/create-appointment.model';
import { AppointmentStatus } from '../../../core/models/AppointmentStatus';
import { PatientDto } from '../../../core/models/patient.model';
// import { Patient } from '../../../core/models/patient.model';
import { User } from '../../../core/models/user.model';
import { Observable, forkJoin } from 'rxjs';

@Component({
  selector: 'app-add',
  standalone: true,
  imports: [CommonModule, TranslateModule, ReactiveFormsModule],
  templateUrl: './add.html',
  styleUrl: './add.scss'
})
export class AddAppointmentComponent implements OnInit {

  private fb = inject(FormBuilder);
  private router = inject(Router);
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

    this.loadInitialData();
  }

  loadInitialData(): void {
    this.isDataLoading = true;
    
    forkJoin({
      patients: this.patientService.getAllPatients(),
      doctors: this.userService.getClinicDoctors() 
    }).subscribe({
      next: (data) => {
        this.patients$ = new Observable(obs => obs.next(data.patients));
        this.doctors$ = new Observable(obs => obs.next(data.doctors));
        
        if (data.doctors.length > 0) {
          this.appointmentForm.patchValue({ doctorId: data.doctors[0].id });
        }
        
        this.isDataLoading = false;
      },
      error: (err) => {
        this.apiError = 'APPOINTMENTS.ERROR_LOAD_DATA';
        this.isDataLoading = false;
      }
    });
  }

  onSubmit(): void {
    if (this.appointmentForm.invalid) {
      this.appointmentForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.apiError = null;

    const newAppointment: CreateAppointment = this.appointmentForm.value;

    this.appointmentService.createAppointment(newAppointment).subscribe({
      next: (appointment) => {
        this.isLoading = false;
        console.log('Appointment created successfully:', appointment.id);
        this.router.navigate(['/appointments']);
      },
      error: (err) => {
        this.isLoading = false;
        console.error('Appointment creation failed:', err);
        this.apiError = 'APPOINTMENTS.ERROR_CREATE';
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
}