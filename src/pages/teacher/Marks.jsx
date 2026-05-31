import React, { useState, useMemo } from 'react';
import { Save, Check } from 'lucide-react';
import { mockDb } from '../../services/mockDb';
import PageHeader from '../../components/ui/PageHeader';
import { toast } from 'react-hot-toast';
import { cn } from '../../lib/utils';

export const TeacherMarks = () => {
  const [students, setStudents] = useState(mockDb.getStudents());

  const [examType, setExamType] = useState("Mid Term");
  const [selectedClass, setSelectedClass] = useState("Class 8");
  const [selectedSection, setSelectedSection] = useState("A");
  const [selectedSubject, setSelectedSubject] = useState("Mathematics");

  const [marksState, setMarksState] = useState({});

  const activeRoster = useMemo(() => {
    const list = students.filter(s => s.class === selectedClass && s.section === selectedSection);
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
      [studentId]: { ...prev[studentId], [field]: num }
    }));
  };

  const calculateGrade = (score) => {
    if (score >= 91) return "A1";
    if (score >= 81) return "A2";
    if (score >= 71) return "B1";
    if (score >= 61) return "B2";
    if (score >= 51) return "C1";
    return "D";
  };

  const handleSave = () => {
    const updatedStudents = students.map(s => {
      const input = marksState[s.id];
      if (input) {
        const finalScore = examType === 'Mid Term' ? input.midterm : input.final;
        const letterGrade = calculateGrade(finalScore);

        const otherGrades = (s.grades || []).filter(g => g.subject !== selectedSubject);
        const newGrade = {
          subject: selectedSubject,
          midterm: input.midterm,
          final: input.final,
          grade: letterGrade
        };

        return { ...s, grades: [...otherGrades, newGrade] };
      }
      return s;
    });

    mockDb.saveStudents(updatedStudents);
    setStudents(updatedStudents);
    mockDb.addLog("teacher@greenvalley.in", "Save Marks spreadsheet", `Roster marks sheets saved for subject ${selectedSubject}`);
    toast.success("Marks recorded statefully!");
  };

  return (
    <div className="space-y-6 page-transition">
      <PageHeader
        title="Spreadsheet Marks entry"
        description="Verify syllabus class divisions and input exam scores spreadsheet sheets."
        breadcrumbs={[{ label: "Teacher", path: "/teacher/dashboard" }, { label: "Marks Entry", path: null }]}
      />

      <div className="bg-white border border-border rounded-radius p-5 shadow-card flex flex-col md:flex-row md:items-center justify-between gap-4 select-none text-xs font-bold text-text-secondary">
        <div className="flex items-center space-x-4 flex-wrap gap-y-2">
          
          <div className="flex items-center space-x-1.5">
            <span>Exam:</span>
            <select
              value={examType}
              onChange={(e) => setExamType(e.target.value)}
              className="bg-slate-50 border rounded px-2.5 py-1.5 focus:outline-none"
            >
              <option value="Mid Term">Mid Term (Written)</option>
              <option value="Final">Final Term (Written)</option>
            </select>
          </div>

          <div className="flex items-center space-x-1.5">
            <span>Class:</span>
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="bg-slate-50 border rounded px-2.5 py-1.5 focus:outline-none"
            >
              <option value="Class 8">Class 8</option>
              <option value="Class 9">Class 9</option>
            </select>
          </div>

          <div className="flex items-center space-x-1.5">
            <span>Subject:</span>
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="bg-slate-50 border rounded px-2.5 py-1.5 focus:outline-none"
            >
              <option value="Mathematics">Mathematics</option>
              <option value="Advanced Physics">Advanced Physics</option>
            </select>
          </div>

        </div>
      </div>

      <div className="bg-white border border-border rounded-radius p-6 shadow-card space-y-4">
        {activeRoster.length === 0 ? (
          <div className="py-8 text-center text-text-muted text-xs">No roster Loaded.</div>
        ) : (
          <div className="overflow-x-auto text-xs font-semibold text-text-secondary select-none">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50 text-text-muted border-b text-[10px] uppercase font-bold tracking-wider">
                  <th className="p-3">Student Scholar</th>
                  <th className="p-3">Roll No</th>
                  <th className="p-3 text-center">Mid-Term Input (100)</th>
                  <th className="p-3 text-center">Final Input (100)</th>
                  <th className="p-3 text-center">Result Status</th>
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
                          className="w-14 bg-slate-50 border p-1 rounded font-mono text-center text-text-primary focus:outline-none"
                        />
                      </td>

                      <td className="p-3 text-center">
                        <input
                          type="number"
                          value={inputVal.final}
                          onChange={(e) => handleMarksChange(s.id, 'final', e.target.value)}
                          className="w-14 bg-slate-50 border p-1 rounded font-mono text-center text-text-primary focus:outline-none"
                        />
                      </td>

                      <td className="p-3 text-center">
                        {currentScore >= 40 ? (
                          <span className="text-success font-bold font-mono">PASS ({calculateGrade(currentScore)})</span>
                        ) : (
                          <span className="text-danger font-bold">FAIL</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            <div className="pt-4 flex items-center justify-end">
              <button
                onClick={handleSave}
                className="btn-primary py-2 px-6 flex items-center space-x-1.5 font-bold"
              >
                <Save size={16} />
                <span>Save Roster Marks Sheets</span>
              </button>
            </div>
          </div>
        )}
      </div>

    </div>
  );
};

export default TeacherMarks;
