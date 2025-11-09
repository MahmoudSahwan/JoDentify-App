import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { AppointmentService } from '../../core/services/appointment';
import { Appointment } from '../../core/models/appointment.model';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-appointments',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './appointments.html',
  styleUrl: './appointments.scss'
})
export class AppointmentsComponent implements OnInit {

  private appointmentService = inject(AppointmentService);
  private router = inject(Router);
  private translate = inject(TranslateService);

  public appointments$: Observable<Appointment[]> | null = null;
  public loadingError = false;

  ngOnInit(): void {
    this.loadAppointments();
  }

  loadAppointments(): void {
    this.appointments$ = this.appointmentService.getAllAppointments();
  }

  goToAddAppointment(): void {
    this.router.navigate(['/appointments/add']);
  }

  editAppointment(appointmentId: string): void {
    this.router.navigate(['/appointments/edit', appointmentId]);
  }

  deleteAppointment(appointmentId: string, appointmentTitle: string): void {
    const confirmMessage = this.translate.instant('APPOINTMENTS.DELETE_CONFIRM_MESSAGE', { title: appointmentTitle });
    
    if (confirm(confirmMessage)) {
      this.appointmentService.deleteAppointment(appointmentId).subscribe({
        next: () => {
          console.log('Appointment deleted successfully:', appointmentId);
          this.loadAppointments(); 
        },
        error: (err) => {
          console.error('Appointment deletion failed:', err);
          alert(this.translate.instant('APPOINTMENTS.ERROR_DELETE'));
        }
      });
    }
  }
}