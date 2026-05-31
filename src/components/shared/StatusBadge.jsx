import React from 'react';
import { cn } from '../../lib/utils';

export const StatusBadge = ({ status }) => {
  if (!status) return null;

  const config = {
    // Schools & Global statuses
    "Active": "bg-emerald-50 text-success border-emerald-100",
    "Trial": "bg-blue-50 text-blue-700 border-blue-100",
    "Suspended": "bg-rose-50 text-danger border-rose-100",
    "Draft": "bg-slate-100 text-slate-600 border-slate-200",

    // Admissions statuses
    "Applications": "bg-indigo-50 text-indigo-700 border-indigo-100",
    "Under Review": "bg-amber-50 text-amber-700 border-amber-100",
    "Approved": "bg-emerald-50 text-success border-emerald-100",
    "Rejected": "bg-rose-50 text-danger border-rose-100",

    // Fee statuses
    "Paid": "bg-emerald-50 text-success border-emerald-100",
    "Pending": "bg-amber-50 text-amber-700 border-amber-100",
    "Overdue": "bg-rose-50 text-danger border-rose-100",

    // Attendance statuses
    "Present": "bg-emerald-50 text-success border-emerald-100",
    "Absent": "bg-rose-50 text-danger border-rose-100",
    "Late": "bg-amber-50 text-amber-700 border-amber-100",
    "Leave": "bg-blue-50 text-blue-700 border-blue-100",
    "Holiday": "bg-slate-100 text-slate-600 border-slate-200",

    // Maintenance statuses
    "Scheduled": "bg-blue-50 text-blue-700 border-blue-100",
    "Completed": "bg-emerald-50 text-success border-emerald-100",
  };

  const badgeClass = config[status] || "bg-slate-50 text-text-secondary border-slate-200";

  return (
    <span className={cn(
      "inline-flex items-center text-xs font-semibold px-2.5 py-1 rounded-full border",
      badgeClass
    )}>
      {status}
    </span>
  );
};

export default StatusBadge;
