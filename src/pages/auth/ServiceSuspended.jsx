import React from 'react';
import { ShieldAlert, LogOut, PhoneCall, Mail } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useSchoolStore } from '../../store/schoolStore';
import { useNavigate } from 'react-router-dom';
import { cn } from '../../lib/utils';

export const ServiceSuspended = () => {
  const { user, logout } = useAuthStore();
  const { schools } = useSchoolStore();
  const navigate = useNavigate();

  const userSchool = user ? schools.find(s => s.id === user.schoolId) : null;
  const schoolName = userSchool ? userSchool.name : "Your Institution";

  const isExpired = userSchool?.subscriptionEnd && new Date() > new Date(userSchool.subscriptionEnd);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-bg-base flex flex-col items-center justify-center p-6">
      <div className="max-w-md w-full bg-white rounded-radius border border-border p-8 shadow-card text-center space-y-6 animate-fade-in-up">
        {/* Top Warning Circle Icon */}
        <div className={cn(
          "mx-auto w-16 h-16 border rounded-full flex items-center justify-center animate-pulse-subtle",
          isExpired 
            ? "bg-amber-50 border-amber-200 text-amber-600" 
            : "bg-red-50 border-red-200 text-danger"
        )}>
          <ShieldAlert size={36} />
        </div>

        {/* Header Branding */}
        <div className="space-y-2">
          <h2 className="text-xl font-heading text-text-primary">
            {isExpired ? "Subscription Expired" : "Service Locked"}
          </h2>
          <p className="text-text-secondary text-sm font-medium">{schoolName}</p>
        </div>

        {/* Informative message */}
        <div className={cn(
          "border rounded-radius-sm p-4 text-left",
          isExpired ? "bg-amber-50/50 border-amber-100" : "bg-red-50/50 border-red-100"
        )}>
          <p className={cn(
            "text-xs font-medium leading-relaxed",
            isExpired ? "text-amber-800" : "text-danger"
          )}>
            {isExpired ? (
              <>
                The platform subscription for this school expired on <strong>{userSchool.subscriptionEnd}</strong>. 
                All academic dashboards, student rosters, grade books, and portal systems are frozen until renewed by the Super Administrator.
              </>
            ) : (
              <>
                The platform access for this school has been temporarily suspended by the Super Administrator. 
                All academic, administrative, and portal activities are frozen.
              </>
            )}
          </p>
        </div>

        {/* Contact info support */}
        <div className="border-t border-b border-border py-4 text-left space-y-3">
          <h4 className="text-xs font-semibold text-text-primary uppercase tracking-wider">Contact Administration</h4>
          
          <div className="flex items-center space-x-3 text-sm text-text-secondary">
            <PhoneCall size={16} className="text-primary-light" />
            <span>+91 1800-419-090 (EduManage Central Support)</span>
          </div>

          <div className="flex items-center space-x-3 text-sm text-text-secondary">
            <Mail size={16} className="text-primary-light" />
            <span>support@edumanage.in</span>
          </div>
        </div>

        {/* Action Button */}
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center space-x-2 bg-text-primary text-white hover:bg-slate-800 transition-colors py-3 rounded-radius-sm text-sm font-medium"
        >
          <LogOut size={16} />
          <span>Sign Out / Log In As Demo User</span>
        </button>
      </div>
    </div>
  );
};

export default ServiceSuspended;
