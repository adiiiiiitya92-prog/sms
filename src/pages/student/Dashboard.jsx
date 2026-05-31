import React from 'react';
import { useAuthStore } from '../../store/authStore';
import { useNotificationStore } from '../../store/notificationStore';
import { mockDb } from '../../services/mockDb';
import PageHeader from '../../components/ui/PageHeader';
import { 
  Sparkles, 
  Calendar, 
  CreditCard, 
  ClipboardList, 
  FileText, 
  Bell,
  ArrowRight
} from 'lucide-react';
import { cn, formatINR } from '../../lib/utils';
import { Link } from 'react-router-dom';

export const StudentDashboard = () => {
  const { user } = useAuthStore();
  const { notifications } = useNotificationStore();
  const students = mockDb.getStudents();

  // Find scoped student file details
  const studentFile = students.find(s => s.id === user.studentId) || students[0];

  // Calculations
  const attendancePct = studentFile.attendance?.present || 92;
  
  // Pending fee outstanding
  const pendingFee = studentFile.invoices?.find(i => i.status === 'Pending')?.amount || 0;
  
  // Last Result average calculation
  const lastResultPct = 88;

  const announcementsCount = notifications.length;

  const todayTimetable = [
    { period: "Period 1", subject: "Advanced Mathematics", time: "08:30 AM", room: "Room 102", teacher: "Mr. Rajeev Sen" },
    { period: "Period 2", subject: "Inorganic Chemistry Lab", time: "09:30 AM", room: "Lab 3", teacher: "Dr. Amit Verma" },
    { period: "Period 3", subject: "English Literature", time: "11:00 AM", room: "Room 105", teacher: "Mrs. Sunita Roy" },
    { period: "Period 4", subject: "Introductory Python", time: "12:00 PM", room: "Lab 1", teacher: "Mrs. Shalini Iyer" },
  ];

  return (
    <div className="space-y-6 page-transition w-full mx-auto pb-20 md:pb-6 select-none">
      
      {/* GREETING HEADING CARD */}
      <div className="relative bg-gradient-to-r from-purple-700 to-indigo-800 rounded-radius p-6 text-white overflow-hidden shadow-hover select-none animate-fade-in-up">
        {/* Background blobs */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-xl" />
        <div className="absolute -bottom-12 left-12 w-24 h-24 bg-purple-500/30 rounded-full blur-lg" />

        <div className="space-y-2.5 z-10 relative">
          <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 bg-white/15 rounded-full border border-white/10 text-[10px] font-bold tracking-wider uppercase">
            <Sparkles size={11} className="text-purple-300" />
            <span>Regular Scholar Portal</span>
          </div>

          <h1 className="text-xl md:text-2xl font-heading font-black text-white p-0 m-0 leading-tight">
            Good morning, {studentFile.name}! 👋
          </h1>
          <p className="text-xs text-purple-200 leading-normal max-w-sm font-medium">
            You have {todayTimetable.length} lecture classes scheduled today. Check instructions card details before entry.
          </p>
        </div>
      </div>

      {/* QUICK STATS 2X2 GRID OR 4 GRID */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Attendance widget */}
        <Link to="/student/attendance" className="bg-white border border-border p-4.5 rounded-radius shadow-card hover:border-purple-200 transition-all flex items-start justify-between">
          <div className="space-y-1">
            <span className="text-[9px] font-bold text-text-secondary uppercase tracking-widest leading-none">Attendance</span>
            <h3 className="text-lg font-heading font-black text-text-primary mt-1">{attendancePct}%</h3>
          </div>
          <div className="p-2 bg-purple-50 text-purple-600 rounded-radius-sm flex-shrink-0"><ClipboardList size={16} /></div>
        </Link>

        {/* Fees widget */}
        <Link to="/student/fees" className="bg-white border border-border p-4.5 rounded-radius shadow-card hover:border-purple-200 transition-all flex items-start justify-between">
          <div className="space-y-1">
            <span className="text-[9px] font-bold text-text-secondary uppercase tracking-widest leading-none">Fees Due</span>
            <h3 className="text-lg font-heading font-black text-text-primary mt-1">{pendingFee > 0 ? formatINR(pendingFee) : 'Paid'}</h3>
          </div>
          <div className={cn(
            "p-2 rounded-radius-sm flex-shrink-0",
            pendingFee > 0 ? "bg-red-50 text-danger" : "bg-purple-50 text-purple-600"
          )}><CreditCard size={16} /></div>
        </Link>

        {/* Result widget */}
        <Link to="/student/results" className="bg-white border border-border p-4.5 rounded-radius shadow-card hover:border-purple-200 transition-all flex items-start justify-between">
          <div className="space-y-1">
            <span className="text-[9px] font-bold text-text-secondary uppercase tracking-widest leading-none">Last Score</span>
            <h3 className="text-lg font-heading font-black text-text-primary mt-1">{lastResultPct}%</h3>
          </div>
          <div className="p-2 bg-purple-50 text-purple-600 rounded-radius-sm flex-shrink-0"><FileText size={16} /></div>
        </Link>

        {/* Inbox widget */}
        <Link to="/student/notifications" className="bg-white border border-border p-4.5 rounded-radius shadow-card hover:border-purple-200 transition-all flex items-start justify-between">
          <div className="space-y-1">
            <span className="text-[9px] font-bold text-text-secondary uppercase tracking-widest leading-none">circulars</span>
            <h3 className="text-lg font-heading font-black text-text-primary mt-1">{announcementsCount} Circulars</h3>
          </div>
          <div className="p-2 bg-purple-50 text-purple-600 rounded-radius-sm flex-shrink-0"><Bell size={16} /></div>
        </Link>

      </div>

      {/* TODAY TIMETABLE PERIODS HORIZONTAL SCROLL TIMELINE */}
      <div className="bg-white border border-border rounded-radius p-5 shadow-card space-y-4 select-none">
        <div className="flex items-center justify-between border-b pb-2.5">
          <div className="flex items-center space-x-2 text-purple-600">
            <Calendar size={16} />
            <h3 className="text-sm font-heading font-bold text-text-primary">Today Class Lectures</h3>
          </div>
          <span className="text-[10px] text-text-muted font-bold uppercase tracking-wider">Swipe Horizontal</span>
        </div>

        {/* Horizontal scroll cards */}
        <div className="flex items-center space-x-4 overflow-x-auto pb-2 scroll-smooth scrollbar-thin max-w-full">
          {todayTimetable.map((period, idx) => (
            <div 
              key={idx}
              className="flex-shrink-0 w-44 bg-slate-50 border border-slate-200/60 p-4 rounded-radius-sm space-y-2 relative"
            >
              <span className="text-[9px] font-bold text-text-muted uppercase tracking-wider">{period.period}</span>
              <h4 className="font-bold text-text-primary leading-tight truncate">{period.subject}</h4>
              <p className="text-[10px] text-text-secondary">{period.teacher}</p>
              
              <div className="flex items-center justify-between pt-1.5 border-t border-dashed text-[9px] text-text-muted font-bold font-mono">
                <span>{period.time}</span>
                <span className="text-purple-600">{period.room}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* RECENT ANNOUNCEMENTS INBOX */}
      <div className="bg-white border border-border rounded-radius p-5 shadow-card space-y-4 select-none">
        <div className="flex items-center justify-between border-b pb-2.5">
          <div className="flex items-center space-x-2 text-purple-600">
            <Bell size={16} />
            <h3 className="text-sm font-heading font-bold text-text-primary">Circular Inbox</h3>
          </div>
          
          <Link to="/student/notifications" className="text-[10px] font-bold text-purple-600 hover:text-purple-700 flex items-center space-x-0.5 focus:outline-none">
            <span>Open Inbox</span>
            <ArrowRight size={12} />
          </Link>
        </div>

        <div className="space-y-3.5 text-xs font-semibold text-text-secondary pr-1">
          {notifications.slice(0, 2).map(notif => (
            <div key={notif.id} className="p-3.5 border rounded-radius-sm bg-slate-50 flex items-start gap-4 justify-between">
              <div className="space-y-1">
                <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider ${
                  notif.priority === 'Urgent' ? 'bg-red-50 text-danger border border-red-100' : 'bg-slate-100 text-slate-500 border border-slate-200'
                }`}>{notif.priority}</span>
                <h4 className="font-bold text-text-primary leading-tight truncate pt-1">{notif.title}</h4>
                <p className="text-[10px] text-text-secondary leading-normal line-clamp-2 mt-0.5">{notif.message}</p>
              </div>
              <span className="text-[9px] text-text-muted font-mono whitespace-nowrap">{notif.timestamp}</span>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};

export default StudentDashboard;
