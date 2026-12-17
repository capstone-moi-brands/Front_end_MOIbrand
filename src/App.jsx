import { Navigate, Route, Routes } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import AuthPageRoute from "./pages/AuthPageRoute";
import HRDPage from "./pages/HRDPage";
import JobsLayout from "./pages/JobsLayout";
import JobDetailRoute from "./pages/JobDetailRoute";
import JobApplyRoute from "./pages/JobApplyRoute";
import DashboardPage from "./components/DashboardPage";
import {
  AuthRoute,
  GuestRoute,
  HRDRoute,
} from "./components/routes/ProtectedRoute";

function App() {
  return (
    <Routes>
      {/* Beranda / Landing Page */}
      <Route path="/" element={<LandingPage />} />

      {/* Halaman Login & Sign Up (hanya untuk tamu) */}
      <Route
        path="/login"
        element={
          <GuestRoute>
            <AuthPageRoute initialMode="signin" />
          </GuestRoute>
        }
      />
      <Route
        path="/auth"
        element={
          <GuestRoute>
            <AuthPageRoute initialMode="signup" />
          </GuestRoute>
        }
      />

      {/* Portal Lowongan (daftar, detail, dan form lamaran) */}
      <Route path="/jobs" element={<JobsLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path=":id" element={<JobDetailRoute />} />
        <Route
          path=":id/apply"
          element={
            <AuthRoute>
              <JobApplyRoute />
            </AuthRoute>
          }
        />
      </Route>

      {/* Dashboard HRD (khusus role HRD) */}
      <Route
        path="/hrd"
        element={
          <HRDRoute>
            <HRDPage />
          </HRDRoute>
        }
      />
      <Route
        path="/dashboard"
        element={
          <HRDRoute>
            <HRDPage />
          </HRDRoute>
        }
      />

      {/* Fallback: path tak dikenal diarahkan ke beranda */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
