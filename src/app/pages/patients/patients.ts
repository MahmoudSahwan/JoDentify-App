// المسار: E:\JoDentify-App\src\app\pages\patients\patients.ts
import { Component, OnInit, OnDestroy, inject, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router'; 
import { Subscription } from 'rxjs';
import { HotToastService } from '@ngneat/hot-toast'; 
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { DeleteModalComponent } from '../../shared/components/delete-modal/delete-modal';
import { LucideAngularModule } from 'lucide-angular'; 
import {  UserPlus, Edit3, Trash2, ChevronLeft, ChevronRight } from 'lucide-angular';

// (تصليح) المسار الصح بتاعك
import { PatientService } from '../../core/services/patient'; 

// --- (هنا التصليح النهائي) ---
// (غيرنا "Patient" لـ "PatientDto")
import { PatientDto } from '../../core/models/patient.model'; 
// --- (نهاية التصليح) ---

@Component({
  selector: 'app-patients',
  standalone: true,
  imports: [
    CommonModule, 
    TranslateModule, 
    FormsModule, 
    DeleteModalComponent,
    RouterLink, 
    LucideAngularModule 
  ], 
  templateUrl: './patients.html',
  styleUrl: './patients.scss'
})
export class PatientsComponent implements OnInit, OnDestroy {

  private patientService = inject(PatientService);
  private router = inject(Router);
  private toast = inject(HotToastService); 
  private translate = inject(TranslateService); 
  private subs: Subscription | null = null;
  
  public patients: PatientDto[] = [];
  public isLoaded = false;
  public viewMode: 'table' | 'card' = 'table';
  public searchName: string = '';
  public sortBy: 'name' | 'joinDate' | 'phone' = 'name';
  public showFilter = false;
  public showDeleteModal = false;
  public patientToDelete: PatientDto | null = null;
  public isDeleting = false;
  public isLoading = false; 
  public page = 1;
  public pageSize = 9; // (ده كان 5 عندك)
  public defaultView: 'table' | 'card' = window.innerWidth < 768 ? 'card' : 'table';
  public loadingError = false;

  ngOnInit(): void {
    this.viewMode = this.defaultView;
    this.loadPatients();
  }

  ngOnDestroy(): void {
    this.subs?.unsubscribe();
  }

  loadPatients(): void {
    this.isLoading = true; 
    this.subs = this.patientService.getAllPatients().subscribe({
      next: (list) => {
        this.patients = list || [];
        this.page = 1;
        this.isLoaded = true;
        this.isLoading = false; 
      },
      error: (err) => {
        this.loadingError = true;
        this.isLoaded = true;
        this.isLoading = false; 
        console.error('Error loading patients', err); 
        this.toast.error(this.translate.instant('PATIENTS.ERROR_LOAD')); 
      }
    });
  }

  applyFilters(): void {
    this.page = 1;
  }

  get filteredPatients(): PatientDto[] {
    let filtered = [...this.patients];

    // فلترة بالاسم
    const q = this.searchName?.toLowerCase().trim();
    if (q) {
      filtered = filtered.filter(p => 
        p.fullName?.toLowerCase().includes(q)
      );
    }

    // ترتيب
    switch (this.sortBy) {
      case 'name':
        filtered = filtered.sort((a, b) => 
          (a.fullName || '').localeCompare(b.fullName || '')
        );
        break;
      case 'joinDate':
        filtered = filtered.sort((a, b) => 
          new Date(a.joinDate || 0).getTime() - new Date(b.joinDate || 0).getTime()
        );
        break;
      case 'phone':
        filtered = filtered.sort((a, b) => 
          (a.phoneNumber || '').localeCompare(b.phoneNumber || '')
        );
        break;
    }

    return filtered;
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.filteredPatients.length / this.pageSize));
  }

  get pagedPatients(): PatientDto[] {
    const start = (this.page - 1) * this.pageSize;
    return this.filteredPatients.slice(start, start + this.pageSize);
  }

  get startIndex(): number {
    return (this.page - 1) * this.pageSize + 1;
  }

  get endIndex(): number {
    const end = this.page * this.pageSize;
    return end > this.filteredPatients.length ? this.filteredPatients.length : end;
  }

  get pages(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  toggleView(mode: 'table' | 'card'): void {
    this.viewMode = mode;
  }

  setPage(n: number) { 
    if (n < 1) n = 1; 
    if (n > this.totalPages) n = this.totalPages; 
    this.page = n; 
  }

  goToAddPatient(): void {
    this.router.navigate(['/patients/new']); 
  }
  
  editPatient(patientId: string): void {
    this.router.navigate(['/patients/edit', patientId]);
  }

  deletePatient(patient: PatientDto): void { 
    this.patientToDelete = patient;
    this.showDeleteModal = true;
  }

  confirmDelete(): void {
    if (!this.patientToDelete) return;
    
    this.isDeleting = true;
    this.patientService.deletePatient(this.patientToDelete.id).subscribe({
      next: () => {
        this.isDeleting = false;
        this.showDeleteModal = false;
        this.patientToDelete = null;
        this.loadPatients(); 
        this.toast.success(this.translate.instant('PATIENTS.DELETE_SUCCESS'));
      },
      error: (err) => {
        this.isDeleting = false;
        console.error('Error deleting patient', err); 
        this.toast.error(this.translate.instant('PATIENTS.ERROR_DELETE')); 
        this.cancelDelete(); 
      }
    });
  }

  cancelDelete(): void {
    this.showDeleteModal = false;
    this.patientToDelete = null;
    this.isDeleting = false;
  }

  viewPatientDetails(patientId: string): void {
    this.router.navigate(['/patients/details', patientId]);
  }

  @HostListener('window:resize')
  onResize() {
    const newDefaultView = window.innerWidth < 768 ? 'card' : 'table';
    if (this.defaultView !== newDefaultView) {
      this.defaultView = newDefaultView;
      this.viewMode = this.defaultView;
    }
  }
}