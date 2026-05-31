import React, { useState, useMemo } from 'react';
import { ClipboardList, Check, CheckCircle } from 'lucide-react';
import { mockDb } from '../../services/mockDb';
import PageHeader from '../../components/ui/PageHeader';
import { getInitials, getClassColor } from '../../lib/utils';
import { toast } from 'react-hot-toast';
import { cn } from '../../lib/utils';

export const TeacherAttendance = () => {
  const [students, setStudents] = useState(mockDb.getStudents());

  const [selectedClass, setSelectedClass] = useState("Class 8");
  const [selectedSection, setSelectedSection] = useState("A");
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  const [rosterAttendance, setRosterAttendance] = useState({});

  const activeRoster = useMemo(() => {
    const list = students.filter(s => s.class === selectedClass && s.section === selectedSection);
    const initialMap = {};
    list.forEach(s => {
      const loggedState = s.attendanceLogs && s.attendanceLogs[selectedDate];
      initialMap[s.id] = loggedState || "Present";
    });
    setRosterAttendance(initialMap);
    return list;
  }, [students, selectedClass, selectedSection, selectedDate]);

  const handleToggleState = (studentId, nextState) => {
    setRosterAttendance(prev => ({ ...prev, [studentId]: nextState }));
  };

  const handleSave = () => {
    const updatedStudents = students.map(s => {
      const state = rosterAttendance[s.id];
      if (state) {
        const logs = { ...(s.attendanceLogs || {}) };
        logs[selectedDate] = state;

        const states = Object.values(logs);
        const presentCount = states.filter(x => x === 'Present' || x === 'Late').length;
        const totalCount = states.filter(x => x !== 'Holiday').length;
        const presentPct = totalCount > 0 ? Math.round((presentCount / totalCount) * 100) : 92;

        return {
          ...s,
          attendanceLogs: logs,
          attendance: {
            ...s.attendance,
            present: presentPct,
            absent: Math.round(100 - presentPct)
          }
        };
      }
      return s;
    });

    mockDb.saveStudents(updatedStudents);
    setStudents(updatedStudents);
    mockDb.addLog("teacher@greenvalley.in", "Marked Daily Attendance", `Roster ${selectedClass}-${selectedSection} attendance marked.`);
    toast.success("Attendance roster saved successfully!");
  };

  return (
    <div className="space-y-6 page-transition">
      <PageHeader
        title="Roster Attendance checks"
        description="Verify assigned class divisions and log daily presence markers."
        breadcrumbs={[{ label: "Teacher", path: "/teacher/dashboard" }, { label: "Attendance", path: null }]}
      />

      <div className="bg-white border border-border rounded-radius p-5 shadow-card flex flex-col md:flex-row md:items-center justify-between gap-4 select-none text-xs font-bold text-text-secondary">
        <div className="flex items-center space-x-4 flex-wrap gap-y-2">
          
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

          <div className="flex items-center space-x-1.5">
            <span>Date:</span>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="bg-slate-50 border rounded px-2 py-1 focus:outline-none font-mono"
            />
          </div>

        </div>

        <button
          onClick={() => {
            const bulk = {};
            activeRoster.forEach(s => { bulk[s.id] = "Present"; });
            setRosterAttendance(bulk);
            toast.success("All present!");
          }}
          className="btn-secondary py-1.5 px-3 flex items-center space-x-1"
        >
          <CheckCircle size={14} className="text-success" />
          <span>Mark All Present</span>
        </button>
      </div>

      <div className="bg-white border border-border rounded-radius p-6 shadow-card space-y-4">
        {activeRoster.length === 0 ? (
          <div className="py-8 text-center text-text-muted text-xs">No student rosters loaded.</div>
        ) : (
          <div className="divide-y divide-border text-xs font-semibold text-text-secondary select-none">
            {activeRoster.map(s => {
              const current = rosterAttendance[s.id] || "Present";
              return (
                <div key={s.id} className="py-3 flex items-center justify-between flex-wrap gap-4">
                  <div className="flex items-center space-x-3 w-64">
                    <div className={cn("w-8.5 h-8.5 rounded-full flex items-center justify-center text-[10px] border font-heading", getClassColor(s.class))}>
                      {getInitials(s.name)}
                    </div>
                    <div>
                      <h4 className="font-bold text-text-primary leading-none">{s.name}</h4>
                      <span className="text-[10px] text-text-muted font-mono mt-1.5 block leading-none">{s.rollNo}</span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-1.5">
                    {["Present", "Absent", "Late", "Leave"].map(state => (
                      <button
                        key={state}
                        onClick={() => handleToggleState(s.id, state)}
                        className={cn(
                          "px-2.5 py-1 rounded-sm border text-[10px] font-bold transition-all focus:outline-none",
                          current === state ? "bg-primary text-white border-primary" : "bg-white text-text-secondary hover:bg-slate-50"
                        )}
                      >
                        {state}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}

            <div className="pt-4 flex items-center justify-end">
              <button
                onClick={handleSave}
                className="btn-primary py-2 px-6 flex items-center space-x-1.5 font-bold"
              >
                <Check size={16} />
                <span>Save Roster Attendance</span>
              </button>
            </div>
          </div>
        )}
      </div>

    </div>
  );
};

export default TeacherAttendance;
