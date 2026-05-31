import React, { useState } from 'react';
import { GraduationCap, Users, Calendar, ArrowLeft, ClipboardCheck, ArrowRight } from 'lucide-react';
import { mockDb } from '../../services/mockDb';
import PageHeader from '../../components/ui/PageHeader';
import { getInitials, getClassColor } from '../../lib/utils';
import { useNavigate } from 'react-router-dom';

export const TeacherClasses = () => {
  const students = mockDb.getStudents();
  const navigate = useNavigate();

  // Scoped class details switch
  const [selectedClass, setSelectedClass] = useState(null);

  const classesList = [
    { id: "c-1", name: "Class 8", section: "A", subject: "Advanced Mathematics", size: 28, schedule: "Mon, Wed, Fri (08:30 AM)" },
    { id: "c-2", name: "Class 9", section: "A", subject: "Advanced Physics", size: 26, schedule: "Tue, Thu (10:00 AM)" },
  ];

  const handleClassClick = (cls) => {
    const list = students.filter(s => s.class === cls.name && s.section === cls.section);
    setSelectedClass({
      ...cls,
      studentList: list
    });
  };

  return (
    <div className="space-y-6 page-transition">
      
      {/* CASE A: DETAILED ROSTER LIST */}
      {selectedClass ? (
        <div className="space-y-6 animate-fade-in-up">
          <div className="bg-white border border-border rounded-radius p-5 flex items-center justify-between select-none">
            <div className="space-y-1">
              <h2 className="text-base font-heading font-bold text-text-primary">Roster Directory: {selectedClass.name} - {selectedClass.section}</h2>
              <p className="text-[10px] text-text-secondary">Syllabus Subject: {selectedClass.subject}</p>
            </div>
            <button
              onClick={() => setSelectedClass(null)}
              className="btn-secondary py-1.5 px-3 text-xs"
            >
              Back to Classes list
            </button>
          </div>

          <div className="bg-white border border-border rounded-radius p-6 shadow-card space-y-4 select-none">
            <div className="border-b pb-3 flex items-center justify-between">
              <h3 className="text-sm font-heading font-bold text-text-primary">Enrolled Scholars Roster</h3>
              <div className="flex items-center space-x-2 text-xs font-bold text-text-secondary">
                <button
                  onClick={() => navigate('/teacher/attendance')}
                  className="px-2.5 py-1 bg-slate-100 border hover:bg-slate-200 rounded flex items-center space-x-1.5 focus:outline-none"
                >
                  <ClipboardCheck size={14} className="text-success" />
                  <span>Log Daily Attendance</span>
                </button>
              </div>
            </div>

            <div className="overflow-x-auto text-xs font-semibold text-text-secondary">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-text-muted bg-slate-50 border-b">
                    <th className="p-3">Scholar Name</th>
                    <th className="p-3">Roll No</th>
                    <th className="p-3">Parent contact</th>
                    <th className="p-3 text-center">Avg Attendance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {selectedClass.studentList?.length === 0 ? (
                    <tr><td colSpan={4} className="p-6 text-center text-text-muted">No students enrolled.</td></tr>
                  ) : (
                    selectedClass.studentList?.map(s => (
                      <tr key={s.id} className="hover:bg-slate-50/50">
                        <td className="p-3 font-bold text-text-primary">{s.name}</td>
                        <td className="p-3 font-mono">{s.rollNo}</td>
                        <td className="p-3 font-mono">{s.parentContact}</td>
                        <td className="p-3 text-center font-mono text-success">{s.attendance?.present || 90}%</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

          </div>
        </div>
      ) : (
        /* CASE B: CLASSES CARDS LIST */
        <>
          <PageHeader
            title="My Scoped Classes"
            description="Verify academic assigned classes divisions, inspect rosters files directories, and update roster schedules."
            breadcrumbs={[{ label: "Teacher", path: "/teacher/dashboard" }, { label: "My Classes", path: null }]}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 select-none">
            {classesList.map(cls => (
              <div
                key={cls.id}
                onClick={() => handleClassClick(cls)}
                className="interactive-card p-6 cursor-pointer space-y-4 hover:border-primary/20 hover:scale-[1.01] transition-all relative overflow-hidden group"
              >
                <div className="absolute top-0 left-0 right-0 h-[3px] bg-primary" />

                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <h3 className="text-base font-heading font-black text-text-primary group-hover:text-primary transition-colors">{cls.name} - Section {cls.section}</h3>
                    <p className="text-[10px] text-text-secondary font-bold uppercase tracking-wider">{cls.subject}</p>
                  </div>

                  <div className="p-2.5 bg-blue-50 text-primary rounded-radius-sm">
                    <GraduationCap size={18} />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs font-semibold text-text-secondary pt-2">
                  <div className="space-y-0.5">
                    <span className="text-[9px] text-text-muted uppercase font-bold">Roster Size</span>
                    <p className="text-sm font-heading font-black text-text-primary">{cls.size} scholars</p>
                  </div>

                  <div className="space-y-0.5">
                    <span className="text-[9px] text-text-muted uppercase font-bold">Schedules Roster</span>
                    <p className="text-sm font-heading font-black text-text-primary truncate">{cls.schedule.split(' ')[0]}</p>
                  </div>
                </div>

                <div className="border-t pt-3 flex items-center justify-between text-[11px] font-semibold text-primary hover:text-primary-light">
                  <span>Review roster student files</span>
                  <ArrowRight size={14} className="group-hover:translate-x-1.5 transition-transform" />
                </div>

              </div>
            ))}
          </div>
        </>
      )}

    </div>
  );
};

export default TeacherClasses;
