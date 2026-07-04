export interface SlotInfo {
  date: string;
  startTime: string;
}

export interface BookingItem {
  id: string;
  status: string;
  slot: SlotInfo;
  doctor?: { firstName: string; lastName: string };
  patient?: { firstName: string; lastName: string };
}

export interface RecentUser {
  id: string;
  firstName: string;
  lastName: string;
  role: string;
  createdAt: string;
}

export interface PatientDashboardData {
  totalBookings: number;
  upcomingCount: number;
  pastCount: number;
  upcomingBookings: BookingItem[];
}

export interface DoctorDashboardData {
  todayCount: number;
  totalPatientsSeen: number;
  pendingCount: number;
  todayBookings: BookingItem[];
}

export interface AdminDashboardData {
  totalDoctors: number;
  totalPatients: number;
  totalBookingsToday: number;
  recentUsers: RecentUser[];
}