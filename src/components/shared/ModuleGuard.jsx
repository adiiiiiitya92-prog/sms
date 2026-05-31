import React from 'react';
import { useAuthStore } from '../../store/authStore';
import { useSchoolStore } from '../../store/schoolStore';
import { AlertTriangle, PhoneCall, Mail } from 'lucide-react';

const moduleLabels = {
  "Notifications": "notification",
  "Admissions": "admissions",
  "Fees": "fees",
  "Attendance": "attendance",
  "Results": "results",
  "Course Registration": "course registration",
  "Admit Cards": "admit cards"
};

export const ModuleGuard = ({ children, moduleName }) => {
  const { user } = useAuthStore();
  const { isModuleEnabled } = useSchoolStore();

  if (!user || user.role === 'super-admin') {
    return children;
  }

  const isEnabled = isModuleEnabled(user.schoolId, moduleName);

  if (isEnabled) {
    return children;
  }

  // Exact custom message requested:
  const featureLabel = moduleLabels[moduleName] || moduleName.toLowerCase();
  const message = `the ${featureLabel} feature is stopped by super admin contact for resuming this services`;

  return (
    <div className="flex flex-col items-center justify-center p-6 md:p-12 min-h-[70vh] animate-fade-in-up">
      <div className="max-w-lg w-full bg-white border border-border rounded-radius p-8 shadow-hover text-center space-y-6 select-none relative overflow-hidden">
        {/* Subtle decorative background gradient circles */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-amber-50 rounded-full blur-3xl -z-10 opacity-60" />
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-blue-50 rounded-full blur-3xl -z-10 opacity-60" />

        {/* Top Pulsing Danger Circle Icon */}
        <div className="mx-auto w-16 h-16 bg-amber-50 border border-amber-100 rounded-full flex items-center justify-center text-accent animate-pulse">
          <AlertTriangle size={32} />
        </div>

        {/* Header Titles */}
        <div className="space-y-1.5">
          <h2 className="text-lg font-heading font-bold text-text-primary uppercase tracking-wide">Feature Unavailable</h2>
          <p className="text-[11px] font-bold text-text-secondary uppercase tracking-wider bg-slate-50 border px-3 py-1 rounded w-fit mx-auto">
            {moduleName} Subsystem
          </p>
        </div>

        {/* The Exact Message Blocked Container */}
        <div className="bg-amber-50/40 border border-amber-100/70 rounded-radius-sm p-5 text-center leading-relaxed">
          <p className="text-xs font-bold text-amber-800 tracking-wide font-sans first-letter:capitalize">
            {message}
          </p>
        </div>

        {/* Support Help Center Box */}
        <div className="border-t border-border pt-5 space-y-3.5 text-left">
          <h4 className="text-[10px] font-bold text-text-primary uppercase tracking-widest font-heading text-center">
            Need this service re-activated?
          </h4>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div className="flex items-center space-x-2.5 p-2.5 rounded bg-slate-50 border border-slate-100 hover:bg-slate-100/50 transition-colors">
              <PhoneCall size={14} className="text-primary" />
              <div className="flex flex-col">
                <span className="text-[8px] text-text-muted font-bold uppercase">Call support</span>
                <span className="text-[10px] text-text-secondary font-mono font-bold">+91 1800-419-090</span>
              </div>
            </div>

            <div className="flex items-center space-x-2.5 p-2.5 rounded bg-slate-50 border border-slate-100 hover:bg-slate-100/50 transition-colors">
              <Mail size={14} className="text-primary" />
              <div className="flex flex-col">
                <span className="text-[8px] text-text-muted font-bold uppercase">Email center</span>
                <span className="text-[10px] text-text-secondary font-mono font-bold">support@edumanage.in</span>
              </div>
            </div>
          </div>
        </div>

        {/* Premium footer tagline */}
        <p className="text-[9px] text-text-muted font-semibold uppercase tracking-wider">
          EduManage institutional access management system
        </p>
      </div>
    </div>
  );
};

export default ModuleGuard;
