import React, { useState, useMemo } from 'react';
import { 
  FileText, 
  Search, 
  Filter, 
  Plus, 
  Check, 
  Printer, 
  Trophy, 
  TrendingUp, 
  ArrowRight,
  Save,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import { mockDb } from '../../services/mockDb';
import PageHeader from '../../components/ui/PageHeader';
import StatusBadge from '../../components/shared/StatusBadge';
import { getInitials, getClassColor } from '../../lib/utils';
import { toast } from 'react-hot-toast';
import { cn } from '../../lib/utils';

export const AdminResults = () => {
  const [students, setStudents] = useState(mockDb.getStudents());
  const [activeTab, setActiveTab] = useState("Report Cards");

  // Selection states for Marks Entry
  const [examType, setExamType] = useState("Mid Term");
  const [selectedClass, setSelectedClass] = useState("Class 8");
  const [selectedSection, setSelectedSection] = useState("A");
  const [selectedSubject, setSelectedSubject] = useState("Mathematics");

  // Marks Entry Spreadsheet State
  const [marksState, setMarksState] = useState({});

  // Single Report Card view state
  const [previewStudentReport, setPreviewStudentReport] = useState(null);

  // Scoped students roster
  const activeRoster = useMemo(() => {
    const list = students.filter(s => s.class === selectedClass && s.section === selectedSection);
    
    // Initialize marks values
    const initialMarks = {};
    list.forEach(s => {
      const existingGrade = s.grades?.find(g => g.subject === selectedSubject);
      initialMarks[s.id] = {
        midterm: existingGrade ? existingGrade.midterm : 80,
        final: existingGrade ? existingGrade.final : 85
      };
    });
    setMarksState(initialMarks);

    return list;
  }, [students, selectedClass, selectedSection, selectedSubject]);

  const handleMarksChange = (studentId, field, value) => {
    const num = Math.min(100, Math.max(0, Number(value) || 0));
    setMarksState(prev => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        [field]: num
      }
    }));
  };

  const calculateGrade = (score) => {
    if (score >= 91) return "A1";
    if (score >= 81) return "A2";
    if (score >= 71) return "B1";
    if (score >= 61) return "B2";
    if (score >= 51) return "C1";
    if (score >= 41) return "C2";
    return "D (Fail)";
  };

  const handleSaveMarks = () => {
    // Persist grades changes to students database
    const updatedStudents = students.map(s => {
      const input = marksState[s.id];
      if (input) {
        // Build new subject grades object
        const finalScore = examType === 'Mid Term' ? input.midterm : input.final;
        const letterGrade = calculateGrade(finalScore);

        const otherGrades = (s.grades || []).filter(g => g.subject !== selectedSubject);
        const newGrade = {
          subject: selectedSubject,
          midterm: input.midterm,
          final: input.final,
          grade: letterGrade
        };

        return {
          ...s,
          grades: [...otherGrades, newGrade]
        };
      }
      return s;
    });

    mockDb.saveStudents(updatedStudents);
    setStudents(updatedStudents);

    // Log Activity
    mockDb.addLog("School Admin", "Logged Subject Marks", `Recorded results marks sheets for ${selectedClass} ${selectedSection} - Subject: ${selectedSubject} (${examType})`);

    toast.success("Academic marks committed to records!");
  };

  // Recharts analytical metrics
  const subjectAnalyticsData = [
    { subject: 'Math', average: 82, passing: 98 },
    { subject: 'Science', average: 78, passing: 94 },
    { subject: 'English', average: 89, passing: 100 },
    { subject: 'Social', average: 75, passing: 92 },
    { subject: 'Hindi', average: 81, passing: 95 }
  ];

  return (
    <div className="space-y-6 page-transition">
      <PageHeader
        title="Results & Report Cards"
        description="Review student marks ledger boards, execute midterm/final exams marks spreadsheet inputs, and print official CBSE report cards."
        breadcrumbs={[{ label: "School Admin", path: "/admin/dashboard" }, { label: "Results", path: null }]}
      />

      {/* TAB HEADERS */}
      <div className="flex items-center space-x-2 border-b text-xs font-bold text-text-secondary select-none pb-2">
        {["Report Cards", "Spreadsheet Marks Entry", "Analytics Diagnostics"].map(tab => (
          <button
            key={tab}
            onClick={() => {
              setActiveTab(tab);
              setPreviewStudentReport(null);
            }}
            className={cn(
              "px-3.5 py-1.5 rounded focus:outline-none transition-all",
              activeTab === tab ? "bg-primary text-white font-black" : "hover:text-text-primary"
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* CASE A: SINGLE REPORT CARD PRINT VIEW PREVIEW */}
      {previewStudentReport ? (
        <div className="bg-white border border-border rounded-radius p-8 shadow-hover max-w-2xl mx-auto space-y-6 print-container page-transition select-none">
          {/* Header */}
          <div className="flex items-center justify-between border-b pb-4">
            <div className="space-y-1">
              <div className="flex items-center space-x-2 font-heading font-bold text-text-primary text-base">
                <div className="w-7 h-7 bg-primary text-white rounded flex items-center justify-center text-xs">GV</div>
                <span>Green Valley Public School</span>
              </div>
              <p className="text-[10px] text-text-secondary leading-relaxed">Central Board of Secondary Education (CBSE) Roster</p>
            </div>
            
            <div className="text-right">
              <h3 className="text-sm font-heading font-black text-text-primary uppercase">Official Progress Report</h3>
              <p className="text-[10px] text-text-muted mt-1">Session 2026-27 &bull; Regular Scholar</p>
            </div>
          </div>

          {/* Details */}
          <div className="grid grid-cols-2 gap-4 text-xs font-semibold text-text-secondary leading-normal border-b pb-4">
            <div className="space-y-0.5">
              <p className="text-[9px] text-text-muted uppercase">Student Details:</p>
              <p className="text-text-primary font-bold text-sm">{previewStudentReport.name}</p>
              <p>Roll Number: <span className="font-mono">{previewStudentReport.rollNo}</span></p>
              <p>Class division: {previewStudentReport.class} - {previewStudentReport.section}</p>
            </div>
            <div className="text-right space-y-0.5">
              <p className="text-[9px] text-text-muted uppercase">Guardian details:</p>
              <p className="text-text-primary font-bold">{previewStudentReport.parentName}</p>
              <p>Primary Contact: {previewStudentReport.parentContact}</p>
              <p>Date Generated: {new Date().toISOString().split('T')[0]}</p>
            </div>
          </div>

          {/* Marks spreadsheet */}
          <div className="border rounded overflow-hidden text-xs">
            <table className="w-full text-left font-semibold text-text-secondary">
              <thead>
                <tr className="bg-slate-50 border-b text-text-muted text-[10px] uppercase font-bold tracking-wider">
                  <th className="p-3">Syllabus Subject</th>
                  <th className="p-3 text-center">Mid-Term (100)</th>
                  <th className="p-3 text-center">Final Exam (100)</th>
                  <th className="p-3 text-center">Class Rank</th>
                  <th className="p-3 text-center">Result Grade</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border font-mono font-bold">
                {previewStudentReport.grades?.length === 0 ? (
                  <tr><td colSpan={5} className="p-6 text-center font-sans text-text-muted">No academic scores recorded.</td></tr>
                ) : (
                  previewStudentReport.grades?.map((gr, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50">
                      <td className="p-3 font-sans text-text-primary">{gr.subject}</td>
                      <td className="p-3 text-center text-text-secondary">{gr.midterm}</td>
                      <td className="p-3 text-center text-text-primary">{gr.final}</td>
                      <td className="p-3 text-center text-text-secondary">#1</td>
                      <td className="p-3 text-center text-success uppercase">{gr.grade}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Remarks block */}
          <div className="p-4 border rounded bg-slate-50 text-xs leading-relaxed space-y-1">
            <h4 className="font-bold text-text-primary uppercase tracking-wider text-[9px]">Class Teacher Remarks</h4>
            <p className="text-text-secondary font-medium italic">"Demonstrated highly consistent performance in mathematics and sciences. Standard participation in co-curricular fair exhibits. Promoted to next division."</p>
          </div>

          {/* Signatures */}
          <div className="flex items-center justify-between pt-10 text-[9px] text-text-muted font-bold select-none">
            <div className="text-center w-24 border-t pt-1"><p className="text-text-primary">Class Teacher</p></div>
            <div className="text-center w-24 border-t pt-1"><p className="text-text-primary">Principal office</p></div>
          </div>

          {/* CTA actions */}
          <div className="flex items-center justify-end space-x-3 pt-6 border-t no-print">
            <button
              onClick={() => setPreviewStudentReport(null)}
              className="btn-secondary py-1.5 px-3 text-xs"
            >
              Back to List
            </button>
            <button
              onClick={() => window.print()}
              className="btn-primary py-1.5 px-3 text-xs flex items-center space-x-1.5"
            >
              <Printer size={13} />
              <span>Print Report Card</span>
            </button>
          </div>
        </div>
      ) : (
        /* CASE B: ROSTER VIEWS */
        <>
          {/* TAB 1: REPORT CARDS LIST */}
          {activeTab === 'Report Cards' && (
            <div className="bg-white border border-border rounded-radius p-6 shadow-card space-y-4 page-transition select-none">
              <div className="border-b pb-3">
                <h3 className="text-sm font-heading font-bold text-text-primary">Institutional Report Cards</h3>
                <p className="text-xs text-text-secondary">Inspect student-wise complete grade spreadsheets.</p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-semibold text-text-secondary">
                  <thead>
                    <tr className="text-text-muted bg-slate-50 border-b">
                      <th className="p-3">Student Name</th>
                      <th className="p-3">Roll No</th>
                      <th className="p-3">Class Scope</th>
                      <th className="p-3 text-center">Subjects Registered</th>
                      <th className="p-3 text-center">Result Status</th>
                      <th className="p-3 text-center">Inspect Card</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {students.map(s => (
                      <tr key={s.id} className="hover:bg-slate-50/50">
                        <td className="p-3 font-bold text-text-primary">{s.name}</td>
                        <td className="p-3 font-mono">{s.rollNo}</td>
                        <td className="p-3">{s.class} &bull; Section {s.section}</td>
                        <td className="p-3 text-center font-mono">{s.grades?.length || 0}</td>
                        <td className="p-3 text-center">
                          {s.grades?.length > 0 ? (
                            <span className="text-success font-bold flex items-center justify-center space-x-1">
                              <CheckCircle2 size={13} />
                              <span>Published</span>
                            </span>
                          ) : (
                            <span className="text-text-muted font-bold flex items-center justify-center space-x-1">
                              <AlertTriangle size={13} />
                              <span>Marks Pending</span>
                            </span>
                          )}
                        </td>
                        <td className="p-3 text-center">
                          <button
                            onClick={() => setPreviewStudentReport(s)}
                            className="px-2.5 py-1 bg-slate-50 border hover:bg-slate-100 rounded text-[11px] font-bold text-text-primary flex items-center space-x-1 focus:outline-none mx-auto"
                          >
                            <FileText size={12} />
                            <span>Preview Report</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 2: SPREADSHEET MARKS ENTRY */}
          {activeTab === 'Spreadsheet Marks Entry' && (
            <div className="space-y-6 page-transition">
              
              {/* Selectors docks */}
              <div className="bg-white border border-border rounded-radius p-5 shadow-card flex flex-col md:flex-row md:items-center justify-between gap-4 select-none text-xs font-bold text-text-secondary">
                <div className="flex items-center space-x-4 flex-wrap gap-y-2">
                  
                  {/* Exam Type */}
                  <div className="flex items-center space-x-1.5">
                    <span>Exam Scope:</span>
                    <select
                      value={examType}
                      onChange={(e) => setExamType(e.target.value)}
                      className="bg-slate-50 border rounded px-2 py-1.5 focus:outline-none"
                    >
                      <option value="Mid Term">Mid Term (Written)</option>
                      <option value="Final">Final Term (Written)</option>
                    </select>
                  </div>

                  {/* Class */}
                  <div className="flex items-center space-x-1.5">
                    <span>Class Scope:</span>
                    <select
                      value={selectedClass}
                      onChange={(e) => setSelectedClass(e.target.value)}
                      className="bg-slate-50 border rounded px-2 py-1.5 focus:outline-none"
                    >
                      <option value="Class 8">Class 8</option>
                      <option value="Class 9">Class 9</option>
                    </select>
                  </div>

                  {/* Subject */}
                  <div className="flex items-center space-x-1.5">
                    <span>Syllabus Subject:</span>
                    <select
                      value={selectedSubject}
                      onChange={(e) => setSelectedSubject(e.target.value)}
                      className="bg-slate-50 border rounded px-2 py-1.5 focus:outline-none"
                    >
                      <option value="Mathematics">Mathematics</option>
                      <option value="Science">Science</option>
                      <option value="English">English</option>
                    </select>
                  </div>

                </div>

                <span className="text-[10px] font-bold text-text-muted uppercase tracking-wider">{activeRoster.length} students loaded</span>
              </div>

              {/* Spreadsheet layout grid */}
              <div className="bg-white border border-border rounded-radius p-6 shadow-card space-y-4">
                <div className="border-b pb-3 flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-heading font-bold text-text-primary">Spreadsheet Ledger</h3>
                    <p className="text-xs text-text-secondary">{selectedSubject} marks entry spreadsheet grid.</p>
                  </div>

                  <span className="text-[10px] text-text-muted font-bold uppercase tracking-wider">max marks: 100 &bull; pass threshold: 40</span>
                </div>

                {activeRoster.length === 0 ? (
                  <div className="py-12 text-center text-xs text-text-muted select-none border border-dashed rounded">
                    No students matching division scopes.
                  </div>
                ) : (
                  <div className="overflow-x-auto text-xs font-semibold text-text-secondary select-none">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="bg-slate-50 text-text-muted border-b text-[10px] uppercase font-bold tracking-wider">
                          <th className="p-3">Student Name</th>
                          <th className="p-3">Roll No</th>
                          <th className="p-3 text-center">Mid-Term Input (100)</th>
                          <th className="p-3 text-center">Final Input (100)</th>
                          <th className="p-3 text-center">Active percentage</th>
                          <th className="p-3 text-center">Est. Result status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {activeRoster.map(s => {
                          const inputVal = marksState[s.id] || { midterm: 80, final: 85 };
                          const currentScore = examType === 'Mid Term' ? inputVal.midterm : inputVal.final;
                          
                          return (
                            <tr key={s.id} className="hover:bg-slate-50/50">
                              <td className="p-3 font-bold text-text-primary">{s.name}</td>
                              <td className="p-3 font-mono">{s.rollNo}</td>
                              
                              <td className="p-3 text-center">
                                <input
                                  type="number"
                                  value={inputVal.midterm}
                                  onChange={(e) => handleMarksChange(s.id, 'midterm', e.target.value)}
                                  className="w-16 bg-slate-50 border p-1 rounded font-mono text-center text-text-primary focus:outline-none"
                                />
                              </td>

                              <td className="p-3 text-center">
                                <input
                                  type="number"
                                  value={inputVal.final}
                                  onChange={(e) => handleMarksChange(s.id, 'final', e.target.value)}
                                  className="w-16 bg-slate-50 border p-1 rounded font-mono text-center text-text-primary focus:outline-none"
                                />
                              </td>

                              <td className="p-3 text-center font-mono text-text-primary font-bold">
                                {currentScore}%
                              </td>

                              <td className="p-3 text-center">
                                {currentScore >= 40 ? (
                                  <span className="text-success font-bold">PASS ({calculateGrade(currentScore)})</span>
                                ) : (
                                  <span className="text-danger font-bold">FAIL</span>
                                )}
                              </td>

                            </tr>
                          );
                        })}
                      </tbody>
                    </table>

                    <div className="pt-5 flex items-center justify-end">
                      <button
                        onClick={handleSaveMarks}
                        className="btn-primary py-2.5 px-6 flex items-center space-x-1.5 text-xs font-bold"
                      >
                        <Save size={16} />
                        <span>Commit Roster Marks Sheets</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

            </div>
          )}

          {/* TAB 3: DIAGNOSTICS */}
          {activeTab === 'Analytics Diagnostics' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 page-transition select-none">
              {/* Toppers & statistics summary (40%) */}
              <div className="lg:col-span-4 bg-white border border-border rounded-radius p-6 shadow-card space-y-6">
                <div>
                  <h3 className="text-sm font-heading font-bold text-text-primary">Performance Highlights</h3>
                  <p className="text-xs text-text-secondary">Class toppers list recorded across departments.</p>
                </div>

                <div className="space-y-4 text-xs font-semibold text-text-secondary">
                  <div className="flex items-center space-x-3 p-3.5 border border-amber-100 bg-amber-50/10 rounded">
                    <Trophy size={20} className="text-accent" />
                    <div>
                      <p className="font-bold text-text-primary">Class Topper: Rohan Das</p>
                      <p className="text-[10px] text-text-muted mt-0.5">Class 8B &bull; Avg Grade: A1 (94.2%)</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3 p-3.5 border border-emerald-100 bg-emerald-50/10 rounded">
                    <TrendingUp size={20} className="text-success" />
                    <div>
                      <p className="font-bold text-text-primary">Math Topper: Aditya Verma</p>
                      <p className="text-[10px] text-text-muted mt-0.5">Class 8A &bull; Avg Grade: A1 (92%)</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bar charts (80%) */}
              <div className="lg:col-span-8 bg-white border border-border rounded-radius p-6 shadow-card space-y-4">
                <div>
                  <h3 className="text-sm font-heading font-bold text-text-primary">Subject Performance Average</h3>
                  <p className="text-xs text-text-secondary">Comparative score averages across primary CBSC fields.</p>
                </div>

                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={subjectAnalyticsData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                      <XAxis dataKey="subject" stroke="#94A3B8" fontSize={11} tickLine={false} />
                      <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'rgba(15, 23, 42, 0.95)', 
                          border: '1px solid rgba(255, 255, 255, 0.08)',
                          borderRadius: '8px',
                          color: '#fff',
                          fontSize: '11px',
                          fontFamily: 'DM Sans, sans-serif'
                        }}
                      />
                      <Bar dataKey="average" fill="#1E3A5F" radius={[4, 4, 0, 0]} barSize={28} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}
        </>
      )}

    </div>
  );
};

export default AdminResults;
