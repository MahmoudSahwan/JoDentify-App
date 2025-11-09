import { DashboardService, DashboardStats, ChartData, RecentAppointment } from './../../core/services/dashboard';
import { ChatService } from './../../core/services/chat.service';
import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common'; 
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms'; 
import { NgxChartsModule, Color, ScaleType } from '@swimlane/ngx-charts';
import * as shape from 'd3-shape';

import { HotToastService } from '@ngneat/hot-toast'; 

interface ChatMessage {
  sender: 'user' | 'gpt';
  text: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    NgxChartsModule, 
    FormsModule, 
    DatePipe 
  ],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.scss'],
})
export class DashboardComponent implements OnInit {
  
  statsCards: any[] = []; 
  isLoadingStats = true; 

  revenueChartData: any[] = []; 
  patientStatsData: ChartData[] = []; 
  
  chartView: [number, number] = [0, 300];
  chartColorScheme: Color = {
    name: 'joDentifyRevenue',
    selectable: true,
    group: ScaleType.Ordinal,
    domain: ['#10B981'], 
  };
  chartGradient = true;
  curve = shape.curveMonotoneX; 
  patientStatsColorScheme: Color = {
    name: 'joDentifyStats',
    selectable: true,
    group: ScaleType.Ordinal,
    domain: ['#3B82F6', '#F59E0B', '#10B981', '#EF4444'], 
  };

  appointmentActivity: RecentAppointment[] = []; 

  chatMessages: ChatMessage[] = [
    { sender: 'gpt', text: 'Hello! I am Health GPT. How can I help you today?' }
  ];
  userMessage: string = '';
  isChatLoading = false;

  constructor(
    private router: Router, 
    private chatService: ChatService,
    private dashboardService: DashboardService, 
    private toast: HotToastService, 
    private translate: TranslateService 
  ) {}

  ngOnInit(): void {
    this.chartView = [0, 300];
    this.loadDashboardData(); 
  }

  loadDashboardData(): void {
    this.isLoadingStats = true;
    this.dashboardService.getDashboardStats().subscribe({
      next: (data: DashboardStats) => {
        
        // --- (هنا التصليح النهائي) ---
        // (ضفنا "|| 0" عشان نتجنب الـ undefined/null)
        this.statsCards = [
          { title: 'DASHBOARD.VISITORS_TODAY', value: `${data.visitorsToday || 0}+` },
          { title: 'DASHBOARD.TOTAL_PATIENTS', value: `${data.totalPatients || 0}+` },
          { title: 'DASHBOARD.APPT_CONFIRMATION', value: `${data.apptConfirmation || 0}+` },
          // (السطر ده هو اللي كان بيعمل "كراش")
          { title: 'DASHBOARD.OVERDUE_PAYMENT', value: (data.overduePayment || 0).toLocaleString('en-US', { style: 'currency', currency: 'EGP' }) },
        ];
        // --- (نهاية التصليح) ---
        
        this.patientStatsData = data.patientStats.map(stat => ({
          name: this.translate.instant('BILLING.STATUS.' + stat.name),
          value: stat.value
        }));
        
        this.revenueChartData = [{ name: 'Revenue', series: data.revenueStats }];
        
        this.appointmentActivity = data.recentAppointments;
        
        this.isLoadingStats = false;
      },
      error: (err) => {
        console.error('Error loading dashboard stats:', err);
        this.isLoadingStats = false;
        this.toast.error('Failed to load dashboard statistics.');
      }
    });
  }

  // (باقي الدوال زي ما هي)
  goToAddPatient(): void {
    this.router.navigate(['/patients/new']);
  }
  goToAddAppointment(): void {
    this.router.navigate(['/appointments/new']);
  }
  sendChatMessage(): void {
    if (!this.userMessage.trim()) return;

    this.chatMessages.push({ sender: 'user', text: this.userMessage });
    const userQuery = this.userMessage;
    this.userMessage = '';
    this.isChatLoading = true;

    this.chatService.sendMessage(userQuery).subscribe({
      next: (response) => {
        this.isChatLoading = false;
        this.chatMessages.push({ sender: 'gpt', text: response.responseText });
      },
      error: (err) => {
        this.isChatLoading = false;
        console.error('Error sending chat message:', err);
        this.chatMessages.push({ sender: 'gpt', text: 'Sorry, I am having trouble connecting to the server.' });
      }
    });
  }
}