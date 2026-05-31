import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../../store/authStore';
import { mockDb } from '../../services/mockDb';
import PageHeader from '../../components/ui/PageHeader';
import { BookMarked, Printer, Download, Clock } from 'lucide-react';
import { getInitials, getClassColor } from '../../lib/utils';
import { toast } from 'react-hot-toast';

export const StudentAdmitCard = () => {
  const { user } = useAuthStore();
  const students = mockDb.getStudents();

  const studentFile = students.find(s => s.id === user.studentId) || students[0];

  // Read stateful publish flag from localStorage
  const [published, setPublished] = useState(false);

  useEffect(() => {
    const isPub = localStorage.getItem("em_admit_cards_published") === "true";
    setPublished(isPub);
  }, []);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 page-transition w-full mx-auto pb-20 md:pb-6 select-none text-xs font-semibold text-text-secondary animate-fade-in">
      <PageHeader
        title="My Exam Hall Ticket"
        description="Verify active admit cards keys, audit exam reporting schedules, and print layouts."
        breadcrumbs={[{ label: "Student", path: "/student/dashboard" }, { label: "Admit Card", path: null }]}
      />

      {published ? (
        /* PRINTABLE HALL TICKET TICKET PREVIEW */
        <div className="bg-white border border-border rounded-radius p-8 shadow-hover max-w-xl mx-auto space-y-6 print-container animate-fade-in-up">
          
          {/* Header */}
          <div className="flex items-center justify-between border-b border-dashed pb-4 select-none">
            <div className="space-y-1">
              <div className="flex items-center space-x-2 font-heading font-bold text-text-primary text-base">
                <div className="w-7 h-7 bg-purple-600 text-white rounded flex items-center justify-center text-xs">GV</div>
                <span>Green Valley Public School</span>
              </div>
              <p className="text-[10px] text-text-secondary">Central Board of Secondary Education (CBSE)</p>
            </div>
            
            <span className="bg-purple-600 text-white font-bold text-[9px] px-2 py-0.5 rounded uppercase tracking-wider">HALL TICKET</span>
          </div>

          {/* Student metadata */}
          <div className="grid grid-cols-2 gap-4 font-semibold text-text-secondary leading-normal">
            <div>
              <span className="text-[9px] text-text-muted uppercase">Student Scholar</span>
              <p className="text-text-primary font-bold text-sm mt-0.5">{studentFile.name}</p>
              <p>Roll Number: <span className="font-mono">{studentFile.rollNo}</span></p>
              <p>Class division: {studentFile.class} - {studentFile.section}</p>
            </div>

            <div className="text-right">
              <span className="text-[9px] text-text-muted uppercase">Exam Name</span>
              <p className="text-text-primary font-bold text-sm mt-0.5">Mid-Term Examinations</p>
              <p>Academic year: 2026-27</p>
              <p className="font-mono">Verification: VALIDATED</p>
            </div>
          </div>

          {/* Roster timetable */}
          <div className="border rounded overflow-hidden text-xs">
            <table className="w-full text-left font-semibold text-text-secondary">
              <thead>
                <tr className="bg-slate-50 border-b text-[10px] text-text-muted uppercase tracking-wider font-bold">
                  <th className="p-3">Syllabus Subject</th>
                  <th className="p-3">Exam Date</th>
                  <th className="p-3">Reporting Time</th>
                </tr>
              </thead>
              <tbody className="divide-y font-mono font-bold text-text-primary">
                <tr><td className="p-3 font-sans">Advanced Mathematics</td><td className="p-3">June 15, 2026</td><td className="p-3">09:00 AM</td></tr>
                <tr><td className="p-3 font-sans">Inorganic Chemistry</td><td className="p-3">June 17, 2026</td><td className="p-3">09:00 AM</td></tr>
                <tr><td className="p-3 font-sans">Literature English</td><td className="p-3">June 19, 2026</td><td className="p-3">09:00 AM</td></tr>
              </tbody>
            </table>
          </div>

          {/* Barcode representation */}
          <div className="flex flex-col items-center justify-center space-y-1.5 pt-4">
            <div className="h-9 w-64 bg-[repeating-linear-gradient(90deg,#0f172a,#0f172a_2px,#fff_2px,#fff_6px)] border-b border-t border-text-primary" />
            <span className="font-mono text-[9px] text-text-muted font-bold uppercase tracking-widest">{studentFile.rollNo}-CBSE-2026</span>
          </div>

          {/* Action triggers */}
          <div className="flex items-center justify-end space-x-3 pt-6 border-t no-print">
            <button
              onClick={handlePrint}
              className="btn-primary py-2 px-4 bg-purple-600 hover:bg-purple-700 text-white flex items-center space-x-1.5"
            >
              <Printer size={13} />
              <span>Print Hall ticket</span>
            </button>
          </div>

        </div>
      ) : (
        /* ANIMATED WAITING UNPUBLISHED STATE */
        <div className="bg-white border border-border rounded-radius p-8 shadow-card text-center max-w-sm mx-auto space-y-4 animate-fade-in select-none">
          <div className="mx-auto w-12 h-12 bg-purple-50 text-purple-600 rounded-full flex items-center justify-center animate-pulse border border-purple-100">
            <BookMarked size={20} />
          </div>

          <div className="space-y-1">
            <h3 className="text-sm font-heading font-black text-text-primary">Hall ticket Pending</h3>
            <p className="text-[10px] text-text-secondary leading-normal">
              Your admit card will be available here once officially published by the school administration department.
            </p>
          </div>
        </div>
      )}

    </div>
  );
};

export default StudentAdmitCard;
