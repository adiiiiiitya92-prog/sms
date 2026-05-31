import React, { useState, useMemo } from 'react';
import { BookMarked, Search, Filter, Plus, Printer, Check } from 'lucide-react';
import { mockDb } from '../../services/mockDb';
import PageHeader from '../../components/ui/PageHeader';
import { toast } from 'react-hot-toast';
import { cn } from '../../lib/utils';

export const AdminAdmitCards = () => {
  const students = mockDb.getStudents();

  // Scope selectors
  const [examType, setExamType] = useState("Mid-Term Examinations");
  const [selectedClass, setSelectedClass] = useState("Class 8");
  const [selectedSection, setSelectedSection] = useState("A");

  // Roster listing
  const activeRoster = useMemo(() => {
    return students.filter(s => s.class === selectedClass && s.section === selectedSection);
  }, [students, selectedClass, selectedSection]);

  const handleBulkPublish = () => {
    // Stateful trigger mock
    localStorage.setItem("em_admit_cards_published", "true");
    toast.success(`Bulk Generated & Published ${activeRoster.length} admit cards!`);
    mockDb.addLog("School Admin", "Published Admit Cards", `Generated admit cards for ${selectedClass} ${selectedSection} - ${examType}`);
  };

  return (
    <div className="space-y-6 page-transition">
      <PageHeader
        title="Admit Card Generator"
        description="Verify exam schedules, configure layouts templates, generate print layouts, and publish admit cards for student panels."
        breadcrumbs={[{ label: "School Admin", path: "/admin/dashboard" }, { label: "Admit Cards", path: null }]}
      />

      {/* Roster selectors */}
      <div className="bg-white border border-border rounded-radius p-5 shadow-card flex flex-col md:flex-row md:items-center justify-between gap-4 select-none text-xs font-bold text-text-secondary">
        <div className="flex items-center space-x-4 flex-wrap gap-y-2">
          
          {/* Exam Type */}
          <div className="flex items-center space-x-1.5">
            <span>Exam Scope:</span>
            <select
              value={examType}
              onChange={(e) => setExamType(e.target.value)}
              className="bg-slate-50 border rounded px-2.5 py-1.5 focus:outline-none"
            >
              <option value="Mid-Term Examinations">Mid-Term Written</option>
              <option value="Final Board Mock Papers">Final Board mock</option>
            </select>
          </div>

          {/* Class */}
          <div className="flex items-center space-x-1.5">
            <span>Class:</span>
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="bg-slate-50 border rounded px-2.5 py-1.5 focus:outline-none"
            >
              <option value="Class 8">Class 8</option>
              <option value="Class 9">Class 9</option>
              <option value="Class 10">Class 10</option>
            </select>
          </div>

          {/* Section */}
          <div className="flex items-center space-x-1.5">
            <span>Section:</span>
            <select
              value={selectedSection}
              onChange={(e) => setSelectedSection(e.target.value)}
              className="bg-slate-50 border rounded px-2.5 py-1.5 focus:outline-none"
            >
              <option value="A">Section A</option>
              <option value="B">Section B</option>
            </select>
          </div>

        </div>

        <button
          onClick={handleBulkPublish}
          className="btn-primary py-1.5 px-4 flex items-center space-x-1.5"
        >
          <Check size={14} />
          <span>Publish Bulk cards</span>
        </button>
      </div>

      {/* ADMIT CARD LAYOUT PREVIEW (Shows one demo preview card) */}
      <div className="bg-white border border-border rounded-radius p-6 shadow-card space-y-5 select-none text-xs">
        
        <div className="border-b pb-3">
          <h3 className="text-sm font-heading font-bold text-text-primary">Admit Card Layout Preview</h3>
          <p className="text-xs text-text-secondary">Template layout configured for Green Valley regular scholars.</p>
        </div>

        {activeRoster.length === 0 ? (
          <div className="py-8 text-center text-text-muted">No students matching division scope.</div>
        ) : (
          <div className="border border-slate-300 rounded-radius p-6 max-w-lg mx-auto bg-slate-50/50 space-y-4">
            
            {/* Header branding */}
            <div className="flex items-center justify-between border-b border-dashed pb-3 select-none">
              <div className="flex items-center space-x-2 font-heading font-bold text-text-primary">
                <div className="w-6.5 h-6.5 bg-primary text-white rounded flex items-center justify-center text-[10px]">GV</div>
                <span>Green Valley Public School</span>
              </div>
              <span className="bg-primary text-white font-bold text-[8px] px-1.5 py-0.5 rounded-sm uppercase tracking-wider">HALL TICKET</span>
            </div>

            {/* Student metadata */}
            <div className="grid grid-cols-2 gap-3 font-semibold text-text-secondary">
              <div><span className="text-[9px] text-text-muted uppercase">Student Scholar</span><p className="text-text-primary font-bold">{activeRoster[0].name}</p></div>
              <div><span className="text-[9px] text-text-muted uppercase">Roll Number</span><p className="text-text-primary font-mono font-bold">{activeRoster[0].rollNo}</p></div>
              <div><span className="text-[9px] text-text-muted uppercase">Exam Name</span><p className="text-text-primary font-bold">{examType}</p></div>
              <div><span className="text-[9px] text-text-muted uppercase">Class & Section</span><p className="text-text-primary font-bold">{activeRoster[0].class} - {activeRoster[0].section}</p></div>
            </div>

            {/* Exam schedules table mock */}
            <div className="border border-border rounded overflow-hidden bg-white text-[10px]">
              <table className="w-full text-left font-semibold text-text-secondary">
                <thead>
                  <tr className="bg-slate-100 border-b">
                    <th className="p-2">Subject</th>
                    <th className="p-2">Exam Date</th>
                    <th className="p-2">Reporting Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y font-medium text-text-primary">
                  <tr><td className="p-2 font-bold">Mathematics</td><td className="p-2 font-mono">June 15, 2026</td><td className="p-2 font-mono">09:00 AM</td></tr>
                  <tr><td className="p-2 font-bold">Inorganic Chemistry</td><td className="p-2 font-mono">June 17, 2026</td><td className="p-2 font-mono">09:00 AM</td></tr>
                  <tr><td className="p-2 font-bold">Literature English</td><td className="p-2 font-mono">June 19, 2026</td><td className="p-2 font-mono">09:00 AM</td></tr>
                </tbody>
              </table>
            </div>

            {/* Rules */}
            <div className="text-[9px] text-text-muted leading-relaxed font-semibold">
              <p className="text-text-primary font-bold uppercase mb-1">INSTRUCTIONS FOR CANDIDATES:</p>
              <ul className="list-disc pl-3.5 space-y-0.5">
                <li>Candidates must produce this physical admit card during each exam shift.</li>
                <li>Electronic gadgets, calculator devices, and smartwatches are strictly banned.</li>
                <li>Report at the center at least 30 minutes before schedule.</li>
              </ul>
            </div>

          </div>
        )}

      </div>

    </div>
  );
};

export default AdminAdmitCards;
