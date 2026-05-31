import React, { useState } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from './lib/queryClient';
import { useAuthStore } from './store/authStore';

// Layout shells
import Sidebar from './components/layout/Sidebar';
import TopHeader from './components/layout/TopHeader';
import BottomNav from './components/layout/BottomNav';

// Guards & auth
import AuthGuard from './components/shared/AuthGuard';
import ModuleGuard from './components/shared/ModuleGuard';
import Login from './pages/auth/Login';
import ServiceSuspended from './pages/auth/ServiceSuspended';

// Super Admin panel
import SuperAdminDashboard from './pages/super-admin/Dashboard';
import SuperAdminSchools from './pages/super-admin/Schools';
import SuperAdminPlans from './pages/super-admin/Plans';
import SuperAdminServiceControl from './pages/super-admin/ServiceControl';
import SuperAdminActivityLogs from './pages/super-admin/ActivityLogs';
import SuperAdminSettings from './pages/super-admin/Settings';

// School Admin panel
import AdminDashboard from './pages/admin/Dashboard';
import AdminStudents from './pages/admin/Students';
import AdminClasses from './pages/admin/Classes';
import AdminTeachers from './pages/admin/Teachers';
import AdminAdmissions from './pages/admin/Admissions';
import AdminFees from './pages/admin/Fees';
import AdminAttendance from './pages/admin/Attendance';
import AdminResults from './pages/admin/Results';
import AdminAdmitCards from './pages/admin/AdmitCards';
import AdminNotifications from './pages/admin/Notifications';
import AdminCredentials from './pages/admin/Credentials';

// Teacher panel
import TeacherDashboard from './pages/teacher/Dashboard';
import TeacherClasses from './pages/teacher/Classes';
import TeacherAttendance from './pages/teacher/Attendance';
import TeacherMarks from './pages/teacher/Marks';
import TeacherStudents from './pages/teacher/Students';
import TeacherNotifications from './pages/teacher/Notifications';

// Student panel
import StudentDashboard from './pages/student/Dashboard';
import StudentProfile from './pages/student/Profile';
import StudentCourseRegistration from './pages/student/CourseRegistration';
import StudentResults from './pages/student/Results';
import StudentAdmitCard from './pages/student/AdmitCard';
import StudentFees from './pages/student/Fees';
import StudentAttendance from './pages/student/Attendance';
import StudentNotifications from './pages/student/Notifications';

// Wrapper layout for admin desktop sidebar + header
const MainLayout = ({ children, isStudent = false }) => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  return (
    <div className="min-h-screen flex bg-bg-base text-text-primary">
      {/* Sidebar */}
      <Sidebar 
        isCollapsed={sidebarCollapsed} 
        setIsCollapsed={setSidebarCollapsed} 
        mobileMenuOpen={mobileMenuOpen}
        setMobileMenuOpen={setMobileMenuOpen}
        isStudent={isStudent}
      />

      {/* Main content body panel */}
      <div className="flex-1 flex flex-col min-w-0">
        <TopHeader 
          sidebarCollapsed={sidebarCollapsed} 
          setSidebarCollapsed={setSidebarCollapsed} 
          mobileMenuOpen={mobileMenuOpen}
          setMobileMenuOpen={setMobileMenuOpen}
          isStudent={isStudent}
        />
        
        <main className="flex-1 p-6 md:p-8 overflow-y-auto max-w-[1400px] w-full mx-auto pb-24 md:pb-8">
          {children}
        </main>

        {/* Bottom Navigation for Student Mobile view */}
        {isStudent && <BottomNav />}
      </div>
    </div>
  );
};

export const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <Routes>
          {/* Public Login Route */}
          <Route path="/" element={<Login />} />
          <Route path="/suspended" element={<ServiceSuspended />} />

          {/* Super Admin Scoped Routes */}
          <Route 
            path="/super-admin/*" 
            element={
              <AuthGuard allowedRoles={['super-admin']}>
                <MainLayout>
                  <Routes>
                    <Route path="dashboard" element={<SuperAdminDashboard />} />
                    <Route path="schools" element={<SuperAdminSchools />} />
                    <Route path="plans" element={<SuperAdminPlans />} />
                    <Route path="service-control" element={<SuperAdminServiceControl />} />
                    <Route path="activity-logs" element={<SuperAdminActivityLogs />} />
                    <Route path="settings" element={<SuperAdminSettings />} />
                    <Route path="*" element={<Navigate to="dashboard" replace />} />
                  </Routes>
                </MainLayout>
              </AuthGuard>
            } 
          />

          {/* School Admin Scoped Routes */}
          <Route 
            path="/admin/*" 
            element={
              <AuthGuard allowedRoles={['admin']}>
                <MainLayout>
                  <Routes>
                    <Route path="dashboard" element={<AdminDashboard />} />
                    <Route path="students" element={<AdminStudents />} />
                    <Route path="classes" element={<AdminClasses />} />
                    <Route path="teachers" element={<AdminTeachers />} />
                    <Route path="admissions" element={<ModuleGuard moduleName="Admissions"><AdminAdmissions /></ModuleGuard>} />
                    <Route path="fees" element={<ModuleGuard moduleName="Fees"><AdminFees /></ModuleGuard>} />
                    <Route path="attendance" element={<ModuleGuard moduleName="Attendance"><AdminAttendance /></ModuleGuard>} />
                    <Route path="results" element={<ModuleGuard moduleName="Results"><AdminResults /></ModuleGuard>} />
                    <Route path="admit-cards" element={<ModuleGuard moduleName="Admit Cards"><AdminAdmitCards /></ModuleGuard>} />
                    <Route path="notifications" element={<ModuleGuard moduleName="Notifications"><AdminNotifications /></ModuleGuard>} />
                    <Route path="credentials" element={<AdminCredentials />} />
                    <Route path="*" element={<Navigate to="dashboard" replace />} />
                  </Routes>
                </MainLayout>
              </AuthGuard>
            } 
          />

          {/* Teacher Scoped Routes */}
          <Route 
            path="/teacher/*" 
            element={
              <AuthGuard allowedRoles={['teacher']}>
                <MainLayout>
                  <Routes>
                    <Route path="dashboard" element={<TeacherDashboard />} />
                    <Route path="classes" element={<TeacherClasses />} />
                    <Route path="attendance" element={<ModuleGuard moduleName="Attendance"><TeacherAttendance /></ModuleGuard>} />
                    <Route path="marks" element={<ModuleGuard moduleName="Results"><TeacherMarks /></ModuleGuard>} />
                    <Route path="students" element={<TeacherStudents />} />
                    <Route path="notifications" element={<ModuleGuard moduleName="Notifications"><TeacherNotifications /></ModuleGuard>} />
                    <Route path="*" element={<Navigate to="dashboard" replace />} />
                  </Routes>
                </MainLayout>
              </AuthGuard>
            } 
          />

          {/* Student Scoped Routes (Shifts colors and layouts mobile-first bottom nav) */}
          <Route 
            path="/student/*" 
            element={
              <AuthGuard allowedRoles={['student']}>
                <MainLayout isStudent={true}>
                  <Routes>
                    <Route path="dashboard" element={<StudentDashboard />} />
                    <Route path="profile" element={<StudentProfile />} />
                    <Route path="courses" element={<ModuleGuard moduleName="Course Registration"><StudentCourseRegistration /></ModuleGuard>} />
                    <Route path="results" element={<ModuleGuard moduleName="Results"><StudentResults /></ModuleGuard>} />
                    <Route path="admit-card" element={<ModuleGuard moduleName="Admit Cards"><StudentAdmitCard /></ModuleGuard>} />
                    <Route path="fees" element={<ModuleGuard moduleName="Fees"><StudentFees /></ModuleGuard>} />
                    <Route path="attendance" element={<ModuleGuard moduleName="Attendance"><StudentAttendance /></ModuleGuard>} />
                    <Route path="notifications" element={<ModuleGuard moduleName="Notifications"><StudentNotifications /></ModuleGuard>} />
                    <Route path="*" element={<Navigate to="dashboard" replace />} />
                  </Routes>
                </MainLayout>
              </AuthGuard>
            } 
          />

          {/* Fallback to Login */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>

        {/* Global react-hot-toast settings */}
        <Toaster 
          position="top-right" 
          toastOptions={{
            duration: 3000,
            style: {
              background: '#0F172A',
              color: '#fff',
              fontSize: '12px',
              fontFamily: 'DM Sans, sans-serif',
              borderRadius: '8px',
              border: '1px solid rgba(255,255,255,0.08)'
            }
          }}
        />
      </Router>
    </QueryClientProvider>
  );
};

export default App;
