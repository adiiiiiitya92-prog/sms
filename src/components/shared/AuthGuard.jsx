import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { useSchoolStore } from '../../store/schoolStore';

export const AuthGuard = ({ children, allowedRoles }) => {
  const { user, isAuthenticated } = useAuthStore();
  const { schools, isServiceSuspended } = useSchoolStore();
  const location = useLocation();

  if (!isAuthenticated || !user) {
    // Redirect to login page
    return <Navigate to="/" state={{ from: location }} replace />;
  }

  // Double-check if the school is suspended/expired in the persisted store
  if (user.role !== 'super-admin') {
    if (isServiceSuspended(user.schoolId)) {
      return <Navigate to="/suspended" replace />;
    }
  }

  // Role validation
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Redirect unauthorized roles to their default homepages
    const roleRedirects = {
      'super-admin': '/super-admin/dashboard',
      'admin': '/admin/dashboard',
      'teacher': '/teacher/dashboard',
      'student': '/student/dashboard',
    };
    return <Navigate to={roleRedirects[user.role] || '/'} replace />;
  }

  return children;
};

export default AuthGuard;
