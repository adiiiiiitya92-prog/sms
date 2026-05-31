import React, { useState } from 'react';
import { useAuthStore } from '../../store/authStore';
import { mockDb } from '../../services/mockDb';
import PageHeader from '../../components/ui/PageHeader';
import StatusBadge from '../../components/shared/StatusBadge';
import { formatINR } from '../../lib/utils';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import { FileText, Download, Printer, Trophy, TrendingUp } from 'lucide-react';

export const StudentResults = () => {
  const { user } = useAuthStore();
  const students = mockDb.getStudents();
  
  const studentFile = students.find(s => s.id === user.studentId) || students[0];

  const [examType, setExamType] = useState("Mid Term");

  // Performance trends data (last 5 exams)
  const performanceTrendData = [
    { exam: 'Unit Test 1', Score: 82 },
    { exam: 'Mid Term', Score: 85 },
    { exam: 'Unit Test 2', Score: 84 },
    { exam: 'Pre-Board 1', Score: 89 },
    { exam: 'Pre-Board 2', Score: 92 },
  ];

  return (
    <div className="space-y-6 page-transition w-full mx-auto pb-20 md:pb-6 select-none text-xs font-semibold text-text-secondary animate-fade-in">
      <PageHeader
        title="My Performance Cards"
        description="Inspect registered exam scorecards, audit class ranks, and review performance trends graphs."
        breadcrumbs={[{ label: "Student", path: "/student/dashboard" }, { label: "Exam Results", path: null }]}
      />

      {/* Selector & quick metrics row */}
      <div className="bg-white border border-border rounded-radius p-5 shadow-card flex flex-col md:flex-row md:items-center justify-between gap-4 select-none">
        
        <div className="flex items-center space-x-1.5 font-bold">
          <span>Exam Division:</span>
          <select
            value={examType}
            onChange={(e) => setExamType(e.target.value)}
            className="bg-slate-50 border rounded px-3 py-1.5 focus:outline-none"
          >
            <option value="Mid Term">Mid Term written</option>
            <option value="Final Board Mock">Final Board mock</option>
          </select>
        </div>

        <button
          onClick={() => window.print()}
          className="btn-secondary py-1.5 px-3 flex items-center space-x-1.5"
        >
          <Printer size={13} />
          <span>Print Card</span>
        </button>
      </div>

      {/* TABULAR REPORT PREVIEW DETAILS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Printable Scorecard Card (70%) */}
        <div className="lg:col-span-8 bg-white border border-border rounded-radius p-6 shadow-card space-y-6 print-container">
          
          {/* Roster Header */}
          <div className="flex items-center justify-between border-b pb-4">
            <div className="space-y-1">
              <h3 className="text-sm font-heading font-black text-text-primary uppercase tracking-wider">Green Valley Academic Card</h3>
              <p className="text-[10px] text-text-secondary leading-relaxed">Central Board of Secondary Education (CBSE)</p>
            </div>
            
            <div className="text-right">
              <span className="bg-purple-100 text-purple-700 font-bold border border-purple-200 px-2 py-0.5 rounded uppercase text-[9px] tracking-wider">Midterm results</span>
            </div>
          </div>

          {/* Student details */}
          <div className="grid grid-cols-2 gap-4 font-semibold text-text-secondary border-b pb-4 leading-normal">
            <div>
              <p className="text-[9px] text-text-muted uppercase">Student Scholar</p>
              <p className="text-text-primary text-sm font-bold mt-0.5">{studentFile.name}</p>
              <p>Roll Number: <span className="font-mono">{studentFile.rollNo}</span></p>
              <p>Academic division: {studentFile.class} - {studentFile.section}</p>
            </div>

            <div className="text-right">
              <p className="text-[9px] text-text-muted uppercase">Supervisor Details</p>
              <p className="text-text-primary font-bold mt-0.5">Mrs. Anjali Mehta</p>
              <p>Class division supervisor</p>
            </div>
          </div>

          {/* Table */}
          <div className="border rounded overflow-hidden">
            <table className="w-full text-left font-semibold text-text-secondary">
              <thead>
                <tr className="bg-slate-50 border-b text-[10px] text-text-muted uppercase tracking-wider font-bold">
                  <th className="p-3">Syllabus Subject</th>
                  <th className="p-3 text-center">Score (100)</th>
                  <th className="p-3 text-center">Result Grade</th>
                </tr>
              </thead>
              <tbody className="divide-y font-mono font-bold">
                {studentFile.grades?.length === 0 ? (
                  <tr><td colSpan={3} className="p-4 text-center font-sans text-text-muted">No results recorded.</td></tr>
                ) : (
                  studentFile.grades?.map((gr, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50">
                      <td className="p-3 font-sans text-text-primary">{gr.subject}</td>
                      <td className="p-3 text-center text-text-primary">{gr.final}</td>
                      <td className="p-3 text-center text-purple-600 uppercase">{gr.grade}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Aggregated details row */}
          <div className="p-4 border rounded bg-slate-50 flex items-center justify-between text-xs font-semibold select-none flex-wrap gap-4">
            <div className="space-y-0.5">
              <p className="text-text-muted">OVERALL PERCENTAGE</p>
              <h3 className="text-xl font-heading font-black text-purple-600">88.2%</h3>
            </div>
            
            <div className="space-y-0.5 text-center">
              <p className="text-text-muted">DIVISION RANK</p>
              <h3 className="text-lg font-heading font-black text-text-primary">Rank #1</h3>
            </div>

            <div className="space-y-0.5 text-right">
              <p className="text-text-muted">ACADEMIC STATUS</p>
              <span className="text-success font-bold text-sm tracking-wider uppercase">SATISFIED PASS</span>
            </div>
          </div>

        </div>

        {/* Recharts Analytics diagnostics (30%) */}
        <div className="lg:col-span-4 space-y-6 no-print">
          
          {/* Highlights card */}
          <div className="bg-white border border-border rounded-radius p-6 shadow-card space-y-4">
            <div className="flex items-center space-x-2 text-purple-600">
              <Trophy size={18} />
              <h3 className="text-sm font-heading font-bold text-text-primary">Performance diagnostics</h3>
            </div>
            
            <p className="text-[10px] leading-relaxed text-text-secondary">
              Outstanding results tracked in Math and Sciences subjects. Satisfactory syllabus progression achieved.
            </p>
          </div>

          {/* Performance Line Chart */}
          <div className="bg-white border border-border rounded-radius p-6 shadow-card space-y-4">
            <h3 className="text-sm font-heading font-bold text-text-primary">Exam Progress Trend</h3>
            
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={performanceTrendData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                  <XAxis dataKey="exam" stroke="#94A3B8" fontSize={9} tickLine={false} />
                  <YAxis stroke="#94A3B8" fontSize={9} tickLine={false} domain={[50, 100]} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'rgba(15, 23, 42, 0.95)', 
                      border: '1px solid rgba(255, 255, 255, 0.08)',
                      borderRadius: '8px',
                      color: '#fff',
                      fontSize: '10px',
                      fontFamily: 'DM Sans, sans-serif'
                    }}
                  />
                  <Line type="monotone" dataKey="Score" stroke="#7C3AED" strokeWidth={2} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};

export default StudentResults;
