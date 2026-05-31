import React, { useState } from 'react';
import { Clock, ClipboardList, CheckCircle, GraduationCap, AlertCircle, Bell, ArrowRight } from 'lucide-react';
import { useNotificationStore } from '../../store/notificationStore';
import PageHeader from '../../components/ui/PageHeader';
import StatCard from '../../components/ui/StatCard';
import { cn } from '../../lib/utils';
import { toast } from 'react-hot-toast';
import { Link } from 'react-router-dom';

export const TeacherDashboard = () => {
  const { notifications } = useNotificationStore();
  const [tasks, setTasks] = useState([
    { id: 1, label: "Mark attendance - Class 8A", done: false, path: "/teacher/attendance" },
    { id: 2, label: "Enter marks - Mathematics Midterm", done: false, path: "/teacher/marks" },
    { id: 3, label: "Submit Science Zonal list", done: true, path: null }
  ]);

  const toggleTask = (taskId) => {
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, done: !t.done } : t));
    toast.success("Checklist log updated.");
  };

  const mySchedules = [
    { period: "Period 1", subject: "Advanced Mathematics", class: "Class 8A", time: "08:30 AM - 09:15 AM", color: "border-l-primary" },
    { period: "Period 2", subject: "Free / Research Hour", class: "Library Scope", time: "09:15 AM - 10:00 AM", color: "border-l-slate-300" },
    { period: "Period 3", subject: "Advanced Physics", class: "Class 9A", time: "10:00 AM - 10:45 AM", color: "border-l-accent" },
  ];

  return (
    <div className="space-y-6 page-transition">
      <PageHeader
        title="Teacher Console"
        description="Verify daily timetable periods, log attendance checks, input exam spreadsheet scores, and review circulars."
        breadcrumbs={[{ label: "Teacher", path: null }, { label: "Dashboard", path: null }]}
      />

      {/* Quick stats row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 select-none">
        <StatCard title="My Class Assignments" value={2} icon={GraduationCap} color="primary" href="/teacher/classes" />
        <StatCard title="Active Students scoped" value={54} icon={GraduationCap} color="accent" href="/teacher/students" />
        <StatCard title="Attendance marked today" value="100%" icon={ClipboardList} color="success" href="/teacher/attendance" />
      </div>

      {/* Timetable schedule row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 select-none">
        
        {/* Today Timetable schedule (60%) */}
        <div className="lg:col-span-8 bg-white border border-border rounded-radius p-6 shadow-card space-y-4">
          <div className="border-b pb-3 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Clock size={16} className="text-primary-light" />
              <h3 className="text-sm font-heading font-bold text-text-primary">Today Timetable periods</h3>
            </div>
            <span className="text-[10px] text-text-muted font-bold uppercase tracking-wider">Session term 2026-27</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {mySchedules.map((sch, idx) => (
              <div 
                key={idx} 
                className={cn(
                  "p-4 border border-border rounded border-l-4 bg-slate-50 space-y-2",
                  sch.color
                )}
              >
                <span className="text-[9px] font-bold text-text-muted uppercase tracking-wider">{sch.period}</span>
                <h4 className="font-bold text-text-primary truncate">{sch.subject}</h4>
                <p className="text-[10px] text-text-secondary">{sch.class}</p>
                <p className="text-[9px] font-mono text-text-muted pt-1 border-t border-dashed">{sch.time}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Pending checklist logs (40%) */}
        <div className="lg:col-span-4 bg-white border border-border rounded-radius p-6 shadow-card space-y-4 flex flex-col justify-between">
          <div className="border-b pb-2 flex items-center space-x-2 text-primary-light">
            <ClipboardList size={16} />
            <h3 className="text-sm font-heading font-bold">Pending Tasks Checklist</h3>
          </div>

          <div className="space-y-3.5 pr-1 flex-1 overflow-y-auto pt-1 text-xs font-semibold text-text-secondary">
            {tasks.map(t => (
              <div key={t.id} className="flex items-center justify-between p-2.5 border rounded bg-slate-50/50">
                <div className="flex items-center space-x-2.5">
                  <input
                    type="checkbox"
                    checked={t.done}
                    onChange={() => toggleTask(t.id)}
                    className="rounded text-primary h-4 w-4"
                  />
                  <span className={cn(t.done && "line-through text-text-muted font-normal")}>{t.label}</span>
                </div>
                {t.path && !t.done && (
                  <Link to={t.path} className="text-primary hover:text-primary-light focus:outline-none">
                    <ArrowRight size={14} />
                  </Link>
                )}
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Announcements Circular feeds */}
      <div className="bg-white border border-border rounded-radius p-6 shadow-card space-y-4 select-none">
        <div className="border-b pb-2.5 flex items-center space-x-2 text-primary-light">
          <Bell size={16} />
          <h3 className="text-sm font-heading font-bold">Consolidated Circulars Board</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-semibold">
          {notifications.slice(0, 3).map(notif => (
            <div key={notif.id} className="p-4 border border-border rounded bg-slate-50 space-y-2">
              <div className="flex items-center justify-between">
                <span className="bg-white border px-1.5 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider text-text-muted">{notif.priority}</span>
                <span className="text-[9px] text-text-muted font-mono">{notif.timestamp}</span>
              </div>
              <h4 className="font-bold text-text-primary truncate">{notif.title}</h4>
              <p className="text-[10px] text-text-secondary leading-normal line-clamp-2">{notif.message}</p>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};

export default TeacherDashboard;
