import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Shared
import { AuthProvider } from './shared/contexts/AuthContext';
import { SettingsProvider } from './shared/contexts/SettingsContext';
import { authService } from './shared/services/auth.service';
import Layout from './shared/ui/Layout';
import ProtectedRoute from './shared/ui/components/ProtectedRoute';
import PublicRoute from './shared/ui/components/PublicRoute';
import ErrorBoundary from './shared/ui/components/ErrorBoundary';
import Login from './shared/ui/pages/auth/Login';
import Register from './shared/ui/pages/auth/Register';
import VerifyOtp from './shared/ui/pages/auth/VerifyOtp';
import ForgotPassword from './shared/ui/pages/auth/ForgotPassword';
import ResetPassword from './shared/ui/pages/auth/ResetPassword';
import Dashboard from './shared/ui/pages/Dashboard';
import Explore from './shared/ui/pages/Explore';

// Modules
import MyDocuments from './modules/student/ui/pages/MyDocuments';
import BrowseDocuments from './modules/student/ui/pages/BrowseDocuments';
import StudentProfile from './modules/student/ui/pages/StudentProfile';
import AdminStudents from './modules/admin/ui/pages/AdminStudents';
import AdminSchools from './modules/admin/ui/pages/AdminSchools';
import AdminDocuments from './modules/admin/ui/pages/AdminDocuments';
import AdminProfile from './modules/admin/ui/pages/AdminProfile';
import AdminManagers from './modules/admin/ui/pages/AdminManagers';
import AdminAnnouncements from './modules/admin/ui/pages/AdminAnnouncements';
import AdminSettings from './modules/admin/ui/pages/AdminSettings';


function App() {
  useEffect(() => {
    const verifyConnection = async () => {
      const isConnected = await authService.checkHealth();
      if (!isConnected) {
        console.warn("Backend might be down.");
      }
    };
    verifyConnection();
  }, []);

  return (
    <ErrorBoundary>
      <AuthProvider>
        <SettingsProvider>
          <ToastContainer
            position="top-right"
            autoClose={5000}
            hideProgressBar={false}
            newestOnTop
            closeOnClick
            rtl={false}
            pauseOnFocusLoss
            draggable
            pauseOnHover
            theme="colored"
          />
          <Router>
            <Routes>
              {/* Public Auth Routes (No Navigation, redirect if logged in) */}
              <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
              <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
              <Route path="/verify-otp" element={<PublicRoute><VerifyOtp /></PublicRoute>} />
              <Route path="/forgot-password" element={<PublicRoute><ForgotPassword /></PublicRoute>} />
              <Route path="/reset-password" element={<PublicRoute><ResetPassword /></PublicRoute>} />

              <Route path="/" element={<Navigate to="/dashboard" replace />} />

              {/* Protected App Routes (With Sidebar/Navbar) */}
              <Route element={<Layout />}>
                <Route
                  path="/dashboard"
                  element={
                    <ProtectedRoute>
                      <Dashboard />
                    </ProtectedRoute>
                  }
                />

                {/* Shared Routes (Both Student and Admin) */}
                <Route
                  path="/explore"
                  element={
                    <ProtectedRoute>
                      <Explore />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/browse-notes"
                  element={
                    <ProtectedRoute>
                      <BrowseDocuments />
                    </ProtectedRoute>
                  }
                />

                {/* Student Module Routes */}
                <Route
                  path="/documents"
                  element={
                    <ProtectedRoute allowedRoles={['Student']}>
                      <MyDocuments />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/profile"
                  element={
                    <ProtectedRoute allowedRoles={['Student']}>
                      <StudentProfile />
                    </ProtectedRoute>
                  }
                />


                {/* Admin Module Routes */}
                <Route
                  path="/admin/students"
                  element={
                    <ProtectedRoute allowedRoles={['Admin']}>
                      <AdminStudents />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/schools"
                  element={
                    <ProtectedRoute allowedRoles={['Admin']}>
                      <AdminSchools />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/documents"
                  element={
                    <ProtectedRoute allowedRoles={['Admin']}>
                      <AdminDocuments />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/managers"
                  element={
                    <ProtectedRoute allowedRoles={['Admin']}>
                      <AdminManagers />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/announcements"
                  element={
                    <ProtectedRoute allowedRoles={['Admin']}>
                      <AdminAnnouncements />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/profile"

                  element={
                    <ProtectedRoute allowedRoles={['Admin']}>
                      <AdminProfile />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/settings"
                  element={
                    <ProtectedRoute allowedRoles={['Admin']}>
                      <AdminSettings />
                    </ProtectedRoute>
                  }
                />
              </Route>
            </Routes>
          </Router>
        </SettingsProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
