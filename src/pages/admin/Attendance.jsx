import React, { useState, useMemo } from 'react';
import { 
  ClipboardList, 
  Check, 
  X, 
  Calendar, 
  AlertCircle, 
  CheckCircle,
  FileSpreadsheet,
  Filter,
  ArrowRight
} from 'lucide-react';
import { mockDb } from '../../services/mockDb';
import PageHeader from '../../components/ui/PageHeader';
import StatusBadge from '../../components/shared/StatusBadge';
import { getInitials, getClassColor } from '../../lib/utils';
import { toast } from 'react-hot-toast';
import { cn } from '../../lib/utils';

export const AdminAttendance = () => {
  const [students, setStudents] = useState(mockDb.getStudents());
  const [activeTab, setActiveTab] = useState("Daily Entry");

  // Selection states
  const [selectedClass, setSelectedClass] = useState("Class 8");
  const [selectedSection, setSelectedSection] = useState("A");
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  // Buffer state holding current roster attendance for logging
  const [rosterAttendance, setRosterAttendance] = useState({});

  // Scoped students roster list
  const activeRoster = useMemo(() => {
    const list = students.filter(s => s.class === selectedClass && s.section === selectedSection);
    
    // Initialize rosterAttendance map for this roster if not present
    const initialMap = {};
    list.forEach(s => {
      // Load existing log for the selected date, or default to "Present"
      const loggedState = s.attendanceLogs && s.attendanceLogs[selectedDate];
      initialMap[s.id] = loggedState || "Present";
    });
    setRosterAttendance(initialMap);

    return list;
  }, [students, selectedClass, selectedSection, selectedDate]);

  const handleToggleState = (studentId, nextState) => {
    setRosterAttendance(prev => ({
      ...prev,
      [studentId]: nextState
    }));
  };

  const handleBulkMarkPresent = () => {
    const bulk = {};
    activeRoster.forEach(s => {
      bulk[s.id] = "Present";
    });
    setRosterAttendance(bulk);
    toast.success("Roster marked present!");
  };

  const handleSaveAttendance = () => {
    // Persist to Mock Database students logs
    const updatedStudents = students.map(s => {
      const state = rosterAttendance[s.id];
      if (state) {
        // Build new logs and re-calculate ratios
        const logs = { ...(s.attendanceLogs || {}) };
        logs[selectedDate] = state;

        // Count totals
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

    // Log Activity
    mockDb.addLog("School Admin", "Logged Roster Attendance", `Recorded attendance checks for ${selectedClass} ${selectedSection} on date: ${selectedDate}`);

    toast.success("Daily attendance saved successfully!");
  };

  // Color configurations for attendance cells
  const attendanceStates = [
    { label: "Present", value: "Present", color: "bg-emerald-500 text-white hover:bg-emerald-600 border-emerald-600" },
    { label: "Absent", value: "Absent", color: "bg-rose-500 text-white hover:bg-rose-600 border-rose-600" },
    { label: "Late", value: "Late", color: "bg-amber-500 text-white hover:bg-amber-600 border-amber-600" },
    { label: "Leave", value: "Leave", color: "bg-blue-500 text-white hover:bg-blue-600 border-blue-600" },
  ];

  // Helper for attendance indicators styling
  const getPercentageColor = (pct) => {
    if (pct >= 90) return "text-success bg-green-50 border-green-100";
    if (pct >= 75) return "text-accent bg-amber-50 border-amber-100";
    return "text-danger bg-red-50 border-red-100";
  };

  return (
    <div className="space-y-6 page-transition">
      <PageHeader 
        title="Attendance Ledger" 
        description="Verify daily class rosters, record child presence indicators, log excuse leaves, and monitor institutional attendance."
        breadcrumbs={[{ label: "School Admin", path: "/admin/dashboard" }, { label: "Attendance", path: null }]}
      />

      {/* TAB SWITCHER */}
      <div className="flex items-center space-x-2 border-b text-xs font-bold text-text-secondary select-none pb-2">
        {["Daily Entry", "Monthly Summary Reports"].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              "px-3.5 py-1.5 rounded focus:outline-none transition-all",
              activeTab === tab ? "bg-primary text-white font-black" : "hover:text-text-primary"
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* TAB 1: DAILY ENTRY ROSTER */}
      {activeTab === 'Daily Entry' && (
        <div className="space-y-6 page-transition">
          
          {/* Roster scope settings */}
          <div className="bg-white border border-border rounded-radius p-5 shadow-card flex flex-col md:flex-row md:items-center justify-between gap-4 select-none text-xs font-bold text-text-secondary">
            
            <div className="flex items-center space-x-4 flex-wrap gap-y-2">
              {/* Class select */}
              <div className="flex items-center space-x-1.5">
                <span>Class Scope:</span>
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

              {/* Section Assign */}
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

              {/* Date */}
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

            {/* Action buttons */}
            <button
              onClick={handleBulkMarkPresent}
              className="btn-secondary py-1.5 px-3 flex items-center space-x-1.5"
            >
              <CheckCircle size={14} className="text-success" />
              <span>Mark All Present</span>
            </button>
          </div>

          {/* Roster Listing Grid Table */}
          <div className="bg-white border border-border rounded-radius p-6 shadow-card space-y-4">
            
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h3 className="text-sm font-heading font-bold text-text-primary">Roster Attendance Roll</h3>
                <p className="text-xs text-text-secondary">Class: {selectedClass} &bull; Section {selectedSection} &bull; Date: <span className="font-mono font-bold text-primary">{selectedDate}</span></p>
              </div>
              
              <span className="text-[10px] font-bold text-text-muted uppercase tracking-wider">{activeRoster.length} students rostered</span>
            </div>

            {activeRoster.length === 0 ? (
              <div className="py-12 text-center text-xs text-text-muted select-none border border-dashed rounded">
                No students enrolled in this division.
              </div>
            ) : (
              <div className="divide-y divide-border select-none text-xs font-semibold text-text-secondary">
                {activeRoster.map(s => {
                  const currentState = rosterAttendance[s.id] || "Present";
                  return (
                    <div key={s.id} className="py-3.5 flex items-center justify-between flex-wrap gap-4">
                      
                      <div className="flex items-center space-x-3.5 w-64">
                        <div className={cn(
                          "w-8.5 h-8.5 rounded-full flex items-center justify-center text-[10px] font-bold border font-heading flex-shrink-0",
                          getClassColor(s.class)
                        )}>
                          {getInitials(s.name)}
                        </div>
                        <div>
                          <h4 className="font-bold text-text-primary leading-none">{s.name}</h4>
                          <span className="text-[10px] text-text-muted font-mono mt-1.5 block leading-none">{s.rollNo}</span>
                        </div>
                      </div>

                      {/* Status selectors button toggles */}
                      <div className="flex items-center space-x-2">
                        {attendanceStates.map(state => (
                          <button
                            key={state.value}
                            onClick={() => handleToggleState(s.id, state.value)}
                            className={cn(
                              "px-3 py-1.5 rounded-radius-sm border text-[10px] font-bold transition-all focus:outline-none",
                              currentState === state.value 
                                ? state.color 
                                : "bg-white border-border text-text-secondary hover:bg-slate-50"
                            )}
                          >
                            {state.label}
                          </button>
                        ))}
                      </div>

                    </div>
                  );
                })}

                <div className="pt-5 flex items-center justify-end">
                  <button
                    onClick={handleSaveAttendance}
                    className="btn-primary py-2.5 px-6 flex items-center space-x-2 text-xs font-bold"
                  >
                    <Check size={16} />
                    <span>Save Daily Attendance</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: REPORTS SUMMARY */}
      {activeTab === 'Monthly Summary Reports' && (
        <div className="bg-white border border-border rounded-radius p-6 shadow-card space-y-4 page-transition select-none">
          <div className="border-b pb-3">
            <h3 className="text-sm font-heading font-bold text-text-primary">Branch Attendance Ledgers</h3>
            <p className="text-xs text-text-secondary">Comprehensive monthly summary records classified per class division.</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-semibold text-text-secondary">
              <thead>
                <tr className="text-text-muted bg-slate-50 border-b">
                  <th className="p-3">Student Name</th>
                  <th className="p-3">Roll No</th>
                  <th className="p-3">Academic Class</th>
                  <th className="p-3 text-center">Avg Presence Ratio</th>
                  <th className="p-3 text-center">Dues Absentees</th>
                  <th className="p-3 text-center">Operational threshold Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {students.map(s => {
                  const ratio = s.attendance?.present || 90;
                  return (
                    <tr key={s.id} className="hover:bg-slate-50/50">
                      <td className="p-3 font-bold text-text-primary">{s.name}</td>
                      <td className="p-3 font-mono">{s.rollNo}</td>
                      <td className="p-3">{s.class} &bull; Section {s.section}</td>
                      <td className="p-3 text-center">
                        <span className={cn(
                          "px-2 py-0.5 rounded border text-[10px] font-bold font-mono",
                          getPercentageColor(ratio)
                        )}>
                          {ratio}%
                        </span>
                      </td>
                      <td className="p-3 text-center text-text-muted font-mono">{s.attendance?.absent || 0} days</td>
                      <td className="p-3 text-center">
                        {ratio >= 75 ? (
                          <span className="text-success font-bold flex items-center justify-center space-x-1">
                            <CheckCircle size={14} />
                            <span>Satisfied</span>
                          </span>
                        ) : (
                          <span className="text-danger font-bold flex items-center justify-center space-x-1">
                            <AlertCircle size={14} />
                            <span>Low Threshold Warning</span>
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
};

export default AdminAttendance;
