export interface DashboardStats {
  totalPatients: number;
  newPatientsThisMonth: number;
  todayAppointments: number;
  upcomingAppointments: number;
  totalRevenue: number;
  monthlyRevenue: number;
  totalOutstanding: number;
  monthlyStats: {
    month: string;
    revenue: number;
    appointments: number;
  }[];
  revenueGrowth: number;
  patientGrowth: number;
  recentPatients: {
    id: string;
    name: string;
    date: string;
    amount?: number;
  }[];
}