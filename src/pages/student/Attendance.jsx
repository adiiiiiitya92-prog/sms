import React, { useState } from 'react';
import { useAuthStore } from '../../store/authStore';
import { mockDb } from '../../services/mockDb';
import PageHeader from '../../components/ui/PageHeader';
import { Calendar, AlertCircle, CheckCircle } from 'lucide-react';
import { cn } from '../../lib/utils';

export const StudentAttendance = () => {
  const { user } = useAuthStore();
  const students = mockDb.getStudents();

  const studentFile = students.find(s => s.id === user.studentId) || students[0];

  const [activeMonth, setActiveMonth] = useState("May 2026");

  // Calculations
  const presentPct = studentFile.attendance?.present || 92;

  // Static Calendar simulation grid days mapping (30 days of May 2026)
  const calendarDays = [
    { day: 1, type: "Present" }, { day: 2, type: "Present" }, { day: 3, type: "Holiday" },
    { day: 4, type: "Present" }, { day: 5, type: "Present" }, { day: 6, type: "Late" },
    { day: 7, type: "Present" }, { day: 8, type: "Absent" }, { day: 9, type: "Holiday" },
    { day: 10, type: "Holiday" }, { day: 11, type: "Present" }, { day: 12, type: "Present" },
    { day: 13, type: "Present" }, { day: 14, type: "Leave" }, { day: 15, type: "Present" },
    { day: 16, type: "Holiday" }, { day: 17, type: "Holiday" }, { day: 18, type: "Present" },
    { day: 19, type: "Present" }, { day: 20, type: "Present" }, { day: 21, type: "Present" },
    { day: 22, type: "Late" }, { day: 23, type: "Holiday" }, { day: 24, type: "Holiday" },
    { day: 25, type: "Present" }, { day: 26, type: "Present" }, { day: 27, type: "Present" },
    { day: 28, type: "Present" }, { day: 29, type: "Present" }, { day: 30, type: "Present" }
  ];

  const colors = {
    Present: "bg-emerald-500 text-white",
    Absent: "bg-rose-500 text-white",
    Late: "bg-amber-500 text-white",
    Leave: "bg-blue-500 text-white",
    Holiday: "bg-slate-200 text-text-secondary"
  };

  return (
    <div className="space-y-6 page-transition w-full mx-auto pb-20 md:pb-6 select-none text-xs font-semibold text-text-secondary animate-fade-in">
      <PageHeader
        title="My Attendance heatmap"
        description="Verify monthly attendance calendars scopes and evaluate presence averages thresholds."
        breadcrumbs={[{ label: "Student", path: "/student/dashboard" }, { label: "Attendance", path: null }]}
      />

      {/* Threshold warning banner */}
      {presentPct < 75 ? (
        <div className="p-4 bg-red-50 border border-red-200 rounded-radius flex items-center space-x-3 text-danger">
          <AlertTriangle size={18} className="animate-pulse flex-shrink-0" />
          <div>
            <h4 className="font-bold text-text-primary text-xs leading-none">Attendance threshold Warning</h4>
            <p className="text-[10px] text-red-600 mt-1 leading-none font-medium">Your current attendance average is {presentPct}%. A minimum of 75% is mandatory for CBSE board exams.</p>
          </div>
        </div>
      ) : (
        <div className="p-4 bg-purple-50 border border-purple-200 rounded-radius flex items-center space-x-3 text-purple-700">
          <CheckCircle size={18} className="flex-shrink-0" />
          <div>
            <h4 className="font-bold text-text-primary text-xs leading-none">Attendance Satisfactory</h4>
            <p className="text-[10px] text-purple-600 mt-1 leading-none font-medium">Excellent! Your attendance average is {presentPct}%, comfortably exceeding the 75% threshold limit.</p>
          </div>
        </div>
      )}

      {/* Heatmap & summary columns */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Heatmap calendar grid (60%) */}
        <div className="lg:col-span-8 bg-white border border-border rounded-radius p-6 shadow-card space-y-5">
          <div className="border-b pb-3 flex items-center justify-between">
            <div className="flex items-center space-x-2 text-purple-600">
              <Calendar size={16} />
              <h3 className="text-sm font-heading font-bold text-text-primary">Monthly Heatmap Grid</h3>
            </div>
            
            <select
              value={activeMonth}
              onChange={(e) => setActiveMonth(e.target.value)}
              className="bg-slate-50 border rounded px-3 py-1 focus:outline-none"
            >
              <option value="May 2026">May 2026</option>
              <option value="April 2026">April 2026</option>
            </select>
          </div>

          {/* Grid represent days */}
          <div className="grid grid-cols-7 gap-3 text-center text-[10px] font-bold font-mono">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(w => (
              <span key={w} className="text-text-muted select-none text-[9px] uppercase tracking-wider">{w}</span>
            ))}
            
            {calendarDays.map(day => (
              <div 
                key={day.day}
                className={cn(
                  "h-9 rounded-radius-sm flex items-center justify-center font-bold font-mono border border-transparent shadow-sm",
                  colors[day.type]
                )}
                title={`Day ${day.day}: ${day.type}`}
              >
                {day.day}
              </div>
            ))}
          </div>

          {/* Color Guides */}
          <div className="flex flex-wrap gap-3 items-center justify-center text-[9px] font-bold pt-4 border-t uppercase text-text-secondary select-none">
            {Object.entries(colors).map(([key, val]) => (
              <div key={key} className="flex items-center space-x-1.5">
                <span className={cn("w-3.5 h-3.5 rounded-sm shadow-sm border", val)} />
                <span>{key}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Stats summaries cards (40%) */}
        <div className="lg:col-span-4 bg-white border border-border rounded-radius p-6 shadow-card space-y-4 h-max">
          <h3 className="text-sm font-heading font-bold text-text-primary border-b pb-2 uppercase tracking-wider">Attendance summaries</h3>

          <div className="space-y-3 font-semibold text-text-secondary">
            <div className="flex justify-between items-center p-3 border rounded"><span>Present days ratio</span><span className="font-mono font-bold text-success text-sm">{presentPct}%</span></div>
            <div className="flex justify-between items-center p-3 border rounded"><span>Excused late entries</span><span className="font-mono font-bold text-accent text-sm">2 times</span></div>
            <div className="flex justify-between items-center p-3 border rounded"><span>Excused leave days</span><span className="font-mono font-bold text-primary text-sm">1 days</span></div>
          </div>
        </div>

      </div>

    </div>
  );
};

export default StudentAttendance;
