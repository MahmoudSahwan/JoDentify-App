import { PatientDetailsComponent } from './pages/patients/details/details';
import { authGuard } from './core/guards/auth-guard';
import { Routes } from '@angular/router';
import { MainLayoutComponent } from './layouts/main/main';
import { DashboardComponent } from './pages/dashboard/dashboard';
import { LoginComponent } from './pages/login/login';
import { AuthLayoutComponent } from './layouts/auth/auth';
import { PatientsComponent } from './pages/patients/patients';
import { AddPatientComponent } from './pages/patients/add/add';
import { EditPatientComponent } from './pages/patients/edit/edit';
import { AppointmentsComponent } from './pages/appointments/appointments';
import { AddAppointmentComponent } from './pages/appointments/add/add';
import { EditAppointmentComponent } from './pages/appointments/edit/edit';
import { BillingComponent } from './pages/billing/billing';
import { InvoiceFormComponent } from './pages/billing/invoice-form/invoice-form'; // <-- 1. استدعاء الكومبوننت الجديد
import { ServicesComponent } from './pages/services/services';

export const appRoutes: Routes = [
    {
        path: 'auth',
        component: AuthLayoutComponent,
        children: [
            { path: 'login', component: LoginComponent },
            { path: '', redirectTo: 'login', pathMatch: 'full' }
        ]
    },
    {
        path: '',
        component: MainLayoutComponent,
        canActivate: [authGuard],
        children: [
            { path: 'dashboard', component: DashboardComponent },
            { path: 'patients', component: PatientsComponent },
            { path: 'patients/add', component: AddPatientComponent },
            { path: 'patients/edit/:id', component: EditPatientComponent },
            { path: 'patients/details/:id', component: PatientDetailsComponent },

            { path: 'appointments', component: AppointmentsComponent },
            { path: 'appointments/add', component: AddAppointmentComponent },
            { path: 'appointments/edit/:id', component: EditAppointmentComponent },
            { path: 'billing', component: BillingComponent },
            { path: 'billing/new', component: InvoiceFormComponent },
            // { path: 'patients/:id', component: EditPatientComponent },
            { path: 'billing/edit/:id', component: InvoiceFormComponent },
            { path: 'services', component: ServicesComponent },
            { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
        ]
    }
];
