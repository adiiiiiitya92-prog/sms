import React, { useState } from 'react';
import { useNotificationStore } from '../../store/notificationStore';
import PageHeader from '../../components/ui/PageHeader';
import { Bell, Mail, MailOpen, Trash2, CheckCircle2 } from 'lucide-react';
import { cn } from '../../lib/utils';
import { toast } from 'react-hot-toast';

export const StudentNotifications = () => {
  const { notifications, markAllRead, markAsRead } = useNotificationStore();

  const handleMarkAllRead = () => {
    markAllRead();
    toast.success("All circulars marked read.");
  };

  return (
    <div className="space-y-6 page-transition w-full mx-auto pb-20 md:pb-6 select-none text-xs font-semibold text-text-secondary animate-fade-in">
      <PageHeader
        title="circulars Inbox"
        description="Inspect official notices, check exam timetables releases, and audit priority updates circulars."
        breadcrumbs={[{ label: "Student", path: "/student/dashboard" }, { label: "Circulars", path: null }]}
      >
        <button
          onClick={handleMarkAllRead}
          className="btn-secondary py-1.5 px-3 flex items-center space-x-1"
        >
          <CheckCircle2 size={13} className="text-purple-600" />
          <span>Mark All Read</span>
        </button>
      </PageHeader>

      {/* Roster circular notifications inbox lists */}
      <div className="bg-white border border-border rounded-radius p-6 shadow-card space-y-4">
        <div className="border-b pb-3 flex items-center justify-between">
          <h3 className="text-sm font-heading font-bold text-text-primary">Announcements Inbox</h3>
          <span className="text-[10px] text-text-muted font-bold uppercase tracking-wider">{notifications.length} Circulars</span>
        </div>

        <div className="space-y-4 pr-1">
          {notifications.length === 0 ? (
            <div className="py-12 text-center text-text-muted">Inbox is empty.</div>
          ) : (
            notifications.map(notif => (
              <div 
                key={notif.id}
                onClick={() => markAsRead(notif.id)}
                className={cn(
                  "p-4 border rounded-radius-sm flex items-start justify-between gap-4 cursor-pointer hover:border-purple-200 transition-all",
                  notif.unread ? "border-purple-200 bg-purple-50/10 shadow-sm" : "border-border bg-slate-50/50"
                )}
              >
                <div className="space-y-2 flex-1 pr-4 min-w-0">
                  <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                    <span className={cn(
                      "px-1.5 py-0.5 rounded text-[8px] font-bold border uppercase tracking-wider",
                      notif.priority === 'Urgent' ? 'bg-red-50 text-danger border-red-100' : 'bg-slate-100 text-slate-500 border-slate-200'
                    )}>
                      {notif.priority}
                    </span>
                    <span className="text-[9px] text-text-muted font-mono">{notif.timestamp}</span>
                  </div>
                  
                  <h4 className="font-bold text-text-primary text-xs leading-tight truncate">{notif.title}</h4>
                  <p className="text-[10px] text-text-secondary leading-relaxed font-medium">{notif.message}</p>
                </div>

                <div className="flex-shrink-0 pt-1">
                  {notif.unread ? (
                    <div className="w-2.5 h-2.5 bg-purple-600 rounded-full animate-pulse" />
                  ) : (
                    <MailOpen size={16} className="text-text-muted" />
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

    </div>
  );
};

export default StudentNotifications;
