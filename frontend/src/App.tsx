// src/App.tsx
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.tsx';
import { Navbar } from './components/Navbar.tsx';
import { ProtectedRoute } from './components/ProtectedRoute.tsx';
import { LoginPage } from './pages/LoginPage.tsx';
import { RegisterPage } from './pages/RegisterPage.tsx';
import { VerifyEmailPage } from './pages/VerifyEmailPage.tsx';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage.tsx';
import { ResetPasswordPage } from './pages/ResetPasswordPage.tsx';
import { RequireRole } from './components/RequireRole.tsx';
import { PatientDashboardPage } from './pages/PatientDashboardPage.tsx';
import { DoctorDashboardPage } from './pages/DoctorDashboardPage.tsx';
import { AdminDashboardPage } from './pages/AdminDashboardPage.tsx';
import { DoctorAvailabilityPage } from './pages/DoctorAvailabilityPage.tsx';
import { BookingPage } from './pages/BookingPage.tsx';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Navbar />
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/verify-email" element={<VerifyEmailPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route element={<ProtectedRoute />}>
            <Route element={<RequireRole allowed={['PATIENT']} />}>
              <Route path="/patient-dashboard" element={<PatientDashboardPage />} />
              <Route path="/booking" element={<BookingPage />} />
            </Route>
            <Route element={<RequireRole allowed={['DOCTOR']} />}>
              <Route path="/doctor-dashboard" element={<DoctorDashboardPage />} />
              <Route path="/availability" element={<DoctorAvailabilityPage />} />
            </Route>
            <Route element={<RequireRole allowed={['ADMIN']} />}>
              <Route path="/admin-dashboard" element={<AdminDashboardPage />} />
            </Route>
          </Route>
          <Route path="/" element={<LoginPage />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}