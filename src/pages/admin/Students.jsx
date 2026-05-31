import React, { useState, useMemo, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Filter, 
  GraduationCap, 
  Users, 
  UserCheck, 
  Trash2, 
  ChevronRight, 
  FileText, 
  History, 
  Calendar, 
  MapPin, 
  CreditCard,
  Mail,
  Phone,
  FileCheck,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { mockDb } from '../../services/mockDb';
import PageHeader from '../../components/ui/PageHeader';
import DataTable from '../../components/ui/DataTable';
import SlideOver from '../../components/ui/SlideOver';
import StatusBadge from '../../components/shared/StatusBadge';
import ConfirmDialog from '../../components/shared/ConfirmDialog';
import { getInitials, getClassColor, formatINR } from '../../lib/utils';
import { toast } from 'react-hot-toast';
import { cn } from '../../lib/utils';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export const AdminStudents = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);

  // Load from persisted Mock Database
  useEffect(() => {
    setLoading(true);
    setTimeout(() => {
      setStudents(mockDb.getStudents());
      setLoading(false);
    }, 400);
  }, []);

  const refreshStudentsList = () => {
    setStudents(mockDb.getStudents());
  };

  // Profile View switcher: null (show roster) or student object
  const [activeProfileStudent, setActiveProfileStudent] = useState(null);
  const [profileTab, setProfileTab] = useState("Overview");

  // Search and Filter States
  const [searchQuery, setSearchQuery] = useState("");
  const [classFilter, setClassFilter] = useState("All");
  const [feeFilter, setFeeFilter] = useState("All");

  // Form States
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [formTab, setFormTab] = useState("Personal");

  // Form Fields buffer state
  const [formFields, setFormFields] = useState({
    name: "",
    dob: "",
    gender: "Male",
    bloodGroup: "O+",
    aadhar: "",
    class: "Class 8",
    section: "A",
    rollNo: "",
    admissionNo: "",
    batchYear: "2026-27",
    parentName: "",
    motherName: "",
    parentContact: "",
    emergencyContact: "",
    address: "",
    documents: {
      tc: false,
      birthCert: false,
      photo: false,
      aadhar: false
    }
  });

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  // Auto generate roll number / admission number on class changes
  const handleClassSelection = (cls) => {
    const classNum = cls.replace(/[^0-9]/g, '');
    const roll = `GV-0${classNum}${Math.floor(10 + Math.random() * 89)}`;
    const admNo = `ADM-26${classNum}${Math.floor(100 + Math.random() * 899)}`;
    
    setFormFields(prev => ({
      ...prev,
      class: cls,
      rollNo: prev.rollNo ? prev.rollNo : roll,
      admissionNo: prev.admissionNo ? prev.admissionNo : admNo
    }));
  };

  const handleCreateSubmit = (e) => {
    e.preventDefault();
    if (!formFields.name || !formFields.parentName || !formFields.parentContact) {
      toast.error("Please fill in all mandatory fields.");
      return;
    }

    if (isEditing && selectedStudent) {
      // Edit
      const updated = students.map(s => {
        if (s.id === selectedStudent.id) {
          return { ...s, ...formFields };
        }
        return s;
      });
      mockDb.saveStudents(updated);
      toast.success("Student file updated successfully!");
      mockDb.addLog("School Admin", "Modified Student File", `Modified record for ${formFields.name} (${formFields.rollNo})`);
    } else {
      // Add
      const newStudent = {
        id: `stud-${Date.now()}`,
        schoolId: "greenvalley",
        ...formFields,
        feeStatus: "Pending",
        admissionDate: new Date().toISOString().split('T')[0],
        attendance: { present: 100, absent: 0, late: 0, leave: 0 },
        grades: [],
        invoices: []
      };

      const updated = [...students, newStudent];
      mockDb.saveStudents(updated);
      toast.success("Student successfully enrolled!");
      mockDb.addLog("School Admin", "Enrolled Student", `Registered new student ${formFields.name} to Class: ${formFields.class}`);
    }

    setDrawerOpen(false);
    refreshStudentsList();
    resetForm();
  };

  const resetForm = () => {
    setIsEditing(false);
    setSelectedStudent(null);
    setFormTab("Personal");
    setFormFields({
      name: "",
      dob: "",
      gender: "Male",
      bloodGroup: "O+",
      aadhar: "",
      class: "Class 8",
      section: "A",
      rollNo: "",
      admissionNo: "",
      batchYear: "2026-27",
      parentName: "",
      motherName: "",
      parentContact: "",
      emergencyContact: "",
      address: "",
      documents: {
        tc: false,
        birthCert: false,
        photo: false,
        aadhar: false
      }
    });
  };

  const triggerEdit = (student) => {
    setSelectedStudent(student);
    setIsEditing(true);
    setFormFields({ ...student });
    setFormTab("Personal");
    setDrawerOpen(true);
  };

  const triggerDelete = (student) => {
    setSelectedStudent(student);
    setDeleteDialogOpen(true);
  };

  const executeDelete = () => {
    if (!selectedStudent) return;
    const updated = students.filter(s => s.id !== selectedStudent.id);
    mockDb.saveStudents(updated);
    refreshStudentsList();
    toast.success("Student record successfully deleted.");
    mockDb.addLog("School Admin", "Deleted Student Record", `Completely removed file for ${selectedStudent.name}`);
  };

  // Table Columns Definition
  const columns = useMemo(() => [
    {
      accessorKey: "name",
      header: "Student Name",
      cell: ({ row }) => {
        const student = row.original;
        return (
          <div 
            onClick={() => setActiveProfileStudent(student)}
            className="flex items-center space-x-3 cursor-pointer select-none group"
          >
            <div className={cn(
              "w-8.5 h-8.5 rounded-full flex items-center justify-center text-[10px] font-bold border font-heading",
              getClassColor(student.class)
            )}>
              {getInitials(student.name)}
            </div>
            <div>
              <h4 className="font-bold text-text-primary group-hover:text-primary transition-colors leading-none">{student.name}</h4>
              <span className="text-[10px] text-text-muted font-mono mt-1.5 block leading-none">{student.rollNo}</span>
            </div>
          </div>
        );
      }
    },
    { accessorKey: "class", header: "Class" },
    { accessorKey: "section", header: "Sec." },
    { accessorKey: "parentContact", header: "Parent Mobile" },
    {
      accessorKey: "feeStatus",
      header: "Fee Dues Status",
      cell: ({ row }) => <StatusBadge status={row.original.feeStatus} />
    },
    { accessorKey: "admissionDate", header: "Enrollment Date" },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const student = row.original;
        return (
          <div className="flex items-center space-x-2 select-none" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => triggerEdit(student)}
              className="px-2 py-1 bg-slate-50 border hover:bg-slate-100 text-xs font-bold rounded"
            >
              Edit Details
            </button>
            <button
              onClick={() => triggerDelete(student)}
              className="p-1 text-danger hover:bg-red-50 rounded"
            >
              <Trash2 size={15} />
            </button>
          </div>
        );
      }
    }
  ], [students]);

  // Filter in memory
  const processedStudents = useMemo(() => {
    let result = [...students];

    if (searchQuery.trim() !== "") {
      const q = searchQuery.toLowerCase();
      result = result.filter(s => 
        s.name.toLowerCase().includes(q) ||
        s.rollNo.toLowerCase().includes(q) ||
        s.parentName.toLowerCase().includes(q)
      );
    }

    if (classFilter !== "All") {
      result = result.filter(s => s.class === classFilter);
    }

    if (feeFilter !== "All") {
      result = result.filter(s => s.feeStatus === feeFilter);
    }

    return result;
  }, [students, searchQuery, classFilter, feeFilter]);

  return (
    <div className="space-y-6 page-transition">
      
      {/* SECTION 1: DETAILED STUDENT PROFILE VIEW */}
      {activeProfileStudent ? (
        <div className="space-y-6 animate-fade-in-up">
          {/* Profile Header Block */}
          <div className="bg-white border border-border rounded-radius p-6 shadow-card flex flex-col md:flex-row items-center md:justify-between gap-4 select-none">
            <div className="flex flex-col md:flex-row items-center space-y-3 md:space-y-0 md:space-x-5">
              <div className={cn(
                "w-16 h-16 rounded-full flex items-center justify-center text-lg font-bold border font-heading",
                getClassColor(activeProfileStudent.class)
              )}>
                {getInitials(activeProfileStudent.name)}
              </div>
              <div className="text-center md:text-left space-y-1">
                <h2 className="text-lg font-heading font-bold text-text-primary leading-none">{activeProfileStudent.name}</h2>
                <div className="flex items-center justify-center md:justify-start space-x-2 text-xs font-semibold text-text-secondary">
                  <span>Roll No: <span className="font-mono text-text-primary">{activeProfileStudent.rollNo}</span></span>
                  <span>&bull;</span>
                  <span className="px-2 py-0.5 rounded-sm bg-slate-100 text-text-primary text-[10px] font-bold border uppercase tracking-wider">{activeProfileStudent.class} {activeProfileStudent.section}</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => setActiveProfileStudent(null)}
              className="btn-secondary py-1.5 px-3 text-xs"
            >
              Back to Students List
            </button>
          </div>

          {/* Profile Details Tab Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Left Nav menu (30%) */}
            <div className="lg:col-span-3 bg-white border border-border rounded-radius p-4 shadow-card h-max select-none text-xs font-bold text-text-secondary space-y-1">
              {["Overview", "Attendance", "Fees Structure", "Exams Results", "Documents Checklist"].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setProfileTab(tab)}
                  className={cn(
                    "w-full text-left px-3.5 py-3 rounded-radius-sm transition-all focus:outline-none flex items-center justify-between",
                    profileTab === tab ? "bg-primary text-white font-black" : "hover:bg-slate-50 hover:text-text-primary"
                  )}
                >
                  <span>{tab}</span>
                  <ChevronRight size={14} />
                </button>
              ))}
            </div>

            {/* Right Tab Content View (70%) */}
            <div className="lg:col-span-9 bg-white border border-border rounded-radius p-6 shadow-card min-h-[350px]">
              
              {/* TAB OVERVIEW */}
              {profileTab === 'Overview' && (
                <div className="space-y-6 text-xs select-none">
                  <div className="space-y-3">
                    <h3 className="text-sm font-heading font-bold text-text-primary border-b pb-1.5 uppercase tracking-wider">Personal Information</h3>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 font-semibold text-text-secondary">
                      <div><p className="text-text-muted">Date of Birth</p><p className="text-text-primary mt-1 font-mono font-bold">{activeProfileStudent.dob || "Not Configured"}</p></div>
                      <div><p className="text-text-muted">Gender</p><p className="text-text-primary mt-1 font-bold">{activeProfileStudent.gender}</p></div>
                      <div><p className="text-text-muted">Blood Group</p><p className="text-text-primary mt-1 font-bold text-danger">{activeProfileStudent.bloodGroup}</p></div>
                      <div><p className="text-text-muted">Aadhar No</p><p className="text-text-primary mt-1 font-mono">{activeProfileStudent.aadhar || "-"}</p></div>
                      <div><p className="text-text-muted">Emergency Mobile</p><p className="text-text-primary mt-1">{activeProfileStudent.emergencyContact || "-"}</p></div>
                      <div><p className="text-text-muted">Residential Address</p><p className="text-text-primary mt-1">{activeProfileStudent.address || "-"}</p></div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h3 className="text-sm font-heading font-bold text-text-primary border-b pb-1.5 uppercase tracking-wider">Parents & Guard Info</h3>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 font-semibold text-text-secondary">
                      <div><p className="text-text-muted">Father / Guardian Name</p><p className="text-text-primary mt-1 font-bold">{activeProfileStudent.parentName}</p></div>
                      <div><p className="text-text-muted">Mother Name</p><p className="text-text-primary mt-1 font-bold">{activeProfileStudent.motherName || "-"}</p></div>
                      <div><p className="text-text-muted">Primary Phone</p><p className="text-text-primary mt-1 font-bold">{activeProfileStudent.parentContact}</p></div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB ATTENDANCE */}
              {profileTab === 'Attendance' && (
                <div className="space-y-6 select-none text-xs">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                    <div className="p-3 border rounded bg-emerald-50/20"><p className="text-text-muted uppercase text-[9px] font-bold">Present Ratio</p><p className="text-lg font-heading font-bold text-success mt-1">{activeProfileStudent.attendance?.present || 0}%</p></div>
                    <div className="p-3 border rounded bg-red-50/20"><p className="text-text-muted uppercase text-[9px] font-bold">Absent Ratio</p><p className="text-lg font-heading font-bold text-danger mt-1">{activeProfileStudent.attendance?.absent || 0}%</p></div>
                    <div className="p-3 border rounded bg-amber-50/20"><p className="text-text-muted uppercase text-[9px] font-bold">Late Entries</p><p className="text-lg font-heading font-bold text-accent mt-1">{activeProfileStudent.attendance?.late || 0} times</p></div>
                    <div className="p-3 border rounded bg-slate-50"><p className="text-text-muted uppercase text-[9px] font-bold">Leaves Logged</p><p className="text-lg font-heading font-bold text-text-primary mt-1">{activeProfileStudent.attendance?.leave || 0} days</p></div>
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-bold text-text-primary border-b pb-1.5 uppercase tracking-wider text-[10px]">Monthly Trend</h4>
                    <p className="text-[10px] text-text-secondary leading-relaxed">Consistent presence rates maintained over the academic term. Standard threshold is 75%.</p>
                  </div>
                </div>
              )}

              {/* TAB FEES STRUCTURE */}
              {profileTab === 'Fees Structure' && (
                <div className="space-y-6 select-none text-xs">
                  <div className="flex items-center justify-between border-b pb-2">
                    <h3 className="text-sm font-heading font-bold text-text-primary uppercase tracking-wider">Invoices & Collections Ledger</h3>
                    <StatusBadge status={activeProfileStudent.feeStatus} />
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs font-semibold text-text-secondary">
                      <thead>
                        <tr className="text-text-muted bg-slate-50">
                          <th className="p-2.5">Invoice ID</th>
                          <th className="p-2.5">Description</th>
                          <th className="p-2.5">Amount</th>
                          <th className="p-2.5">Date Paid</th>
                          <th className="p-2.5">Mode</th>
                          <th className="p-2.5">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {activeProfileStudent.invoices?.length === 0 ? (
                          <tr><td colSpan={6} className="p-4 text-center text-text-muted">No invoices logged.</td></tr>
                        ) : (
                          activeProfileStudent.invoices?.map(inv => (
                            <tr key={inv.id} className="hover:bg-slate-50/50">
                              <td className="p-2.5 font-mono text-[10px]">{inv.id}</td>
                              <td className="p-2.5 font-bold text-text-primary">{inv.desc}</td>
                              <td className="p-2.5 font-bold text-text-primary">{formatINR(inv.amount)}</td>
                              <td className="p-2.5 font-mono">{inv.date}</td>
                              <td className="p-2.5 uppercase font-bold">{inv.mode}</td>
                              <td className="p-2.5"><StatusBadge status={inv.status} /></td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* TAB RESULTS */}
              {profileTab === 'Exams Results' && (
                <div className="space-y-6 select-none text-xs">
                  <h3 className="text-sm font-heading font-bold text-text-primary border-b pb-1.5 uppercase tracking-wider">Report Cards</h3>
                  
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs font-semibold text-text-secondary">
                      <thead>
                        <tr className="text-text-muted bg-slate-50">
                          <th className="p-2.5">Subject</th>
                          <th className="p-2.5 text-center">Mid-Term (100)</th>
                          <th className="p-2.5 text-center">Final (100)</th>
                          <th className="p-2.5 text-center">Grade Letter</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border font-mono font-bold">
                        {activeProfileStudent.grades?.length === 0 ? (
                          <tr><td colSpan={4} className="p-4 text-center font-sans text-text-muted">No academic results logs registered for current year.</td></tr>
                        ) : (
                          activeProfileStudent.grades?.map((gr, idx) => (
                            <tr key={idx} className="hover:bg-slate-50/50">
                              <td className="p-2.5 font-sans text-text-primary">{gr.subject}</td>
                              <td className="p-2.5 text-center text-text-secondary">{gr.midterm}</td>
                              <td className="p-2.5 text-center text-text-primary">{gr.final}</td>
                              <td className="p-2.5 text-center text-success uppercase">{gr.grade}</td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* TAB DOCUMENTS */}
              {profileTab === 'Documents Checklist' && (
                <div className="space-y-6 select-none text-xs">
                  <h3 className="text-sm font-heading font-bold text-text-primary border-b pb-1.5 uppercase tracking-wider">Submitted Document Checklist</h3>
                  
                  <div className="space-y-3 font-semibold text-text-secondary">
                    {Object.entries(activeProfileStudent.documents || {}).map(([key, val]) => (
                      <div key={key} className="flex items-center space-x-3.5 p-3.5 border rounded">
                        {val ? (
                          <CheckCircle className="text-success" size={18} />
                        ) : (
                          <AlertCircle className="text-text-muted" size={18} />
                        )}
                        <span className="uppercase tracking-wider font-bold text-[10px]">
                          {key === 'tc' ? 'Transfer Certificate (TC)' :
                           key === 'birthCert' ? 'Birth Certificate Verification' :
                           key === 'photo' ? 'Student Passport Photograph' :
                           'Aadhar Identity Card'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>

          </div>
        </div>
      ) : (
        /* SECTION 2: SEARCHABLE STUDENTS TABLE GRID LIST VIEW */
        <>
          <PageHeader
            title="Students Directory"
            description="Manage central school rosters, search child files, edit medical/academic profiles, and review bill logs."
            breadcrumbs={[{ label: "School Admin", path: "/admin/dashboard" }, { label: "Students", path: null }]}
          >
            <button
              onClick={() => { resetForm(); setDrawerOpen(true); }}
              className="btn-primary flex items-center space-x-2 py-2 text-xs"
            >
              <Plus size={16} />
              <span>Enroll Student</span>
            </button>
          </PageHeader>

          {/* TABLE ACTIONS / SEARCH BAR */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 border border-border rounded-radius shadow-card select-none">
            {/* Search inputs */}
            <div className="relative w-full max-w-sm">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-text-muted">
                <Search size={16} />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search student name, roll number, parents contact..."
                className="w-full text-xs bg-slate-50 border border-border rounded-radius-sm pl-9 pr-4 py-2 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </div>

            {/* Filter buttons */}
            <div className="flex items-center space-x-3 flex-wrap gap-y-2">
              <div className="flex items-center space-x-1.5 text-xs text-text-secondary font-semibold">
                <Filter size={14} className="text-text-muted" />
                <span>Class:</span>
                <select
                  value={classFilter}
                  onChange={(e) => setClassFilter(e.target.value)}
                  className="bg-white border rounded px-2 py-1 focus:outline-none"
                >
                  <option value="All">All Classes</option>
                  <option value="Class 8">Class 8</option>
                  <option value="Class 9">Class 9</option>
                  <option value="Class 10">Class 10</option>
                </select>
              </div>

              <div className="flex items-center space-x-1.5 text-xs text-text-secondary font-semibold">
                <span>Fee Dues:</span>
                <select
                  value={feeFilter}
                  onChange={(e) => setFeeFilter(e.target.value)}
                  className="bg-white border rounded px-2 py-1 focus:outline-none font-bold"
                >
                  <option value="All">All Billing Dues</option>
                  <option value="Paid">Paid Only</option>
                  <option value="Pending">Pending Overdue Dues</option>
                </select>
              </div>
            </div>
          </div>

          {/* TABLE CONTAINER */}
          <div className="bg-white border border-border rounded-radius p-4 shadow-card">
            <DataTable
              columns={columns}
              data={processedStudents}
              pagination={true}
              exportable={true}
              loading={loading}
              emptyMessage="No students found matching filters."
              onRowClick={(student) => setActiveProfileStudent(student)}
            />
          </div>
        </>
      )}

      {/* ENROLL STUDENT SLIDE OVER DRAWER */}
      <SlideOver
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={isEditing ? "Modify Student Profile" : "Register Student Enrollment"}
        subtitle="Registers student file in Green Valley central registry databases."
        width="max-w-xl"
      >
        {/* Tab Selection Header */}
        <div className="flex items-center space-x-2 border-b text-[11px] font-bold text-text-secondary select-none pb-2">
          {["Personal", "Academic", "Contact & Parent", "Documents Checklist"].map(tab => (
            <button
              key={tab}
              type="button"
              onClick={() => setFormTab(tab)}
              className={cn(
                "px-3 py-1 rounded focus:outline-none transition-all",
                formTab === tab ? "bg-slate-100 text-text-primary font-black" : "hover:text-text-primary"
              )}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Multi-Tab Form Content */}
        <form onSubmit={handleCreateSubmit} className="space-y-6 select-none text-xs font-semibold">
          
          {/* TAB 1: PERSONAL */}
          {formTab === 'Personal' && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] text-text-secondary uppercase">Full Student Name *</label>
                <input
                  type="text"
                  required
                  value={formFields.name}
                  onChange={(e) => setFormFields(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g. Aditya Verma"
                  className="w-full text-xs px-3 py-2 bg-slate-50 border border-border rounded focus:outline-none focus:border-primary"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] text-text-secondary uppercase">Date of Birth *</label>
                  <input
                    type="date"
                    required
                    value={formFields.dob}
                    onChange={(e) => setFormFields(prev => ({ ...prev, dob: e.target.value }))}
                    className="w-full text-xs px-3 py-2 bg-slate-50 border rounded focus:outline-none font-mono"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] text-text-secondary uppercase">Gender</label>
                  <select
                    value={formFields.gender}
                    onChange={(e) => setFormFields(prev => ({ ...prev, gender: e.target.value }))}
                    className="w-full text-xs px-2.5 py-2 bg-slate-50 border rounded focus:outline-none"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] text-text-secondary uppercase">Blood Group</label>
                  <select
                    value={formFields.bloodGroup}
                    onChange={(e) => setFormFields(prev => ({ ...prev, bloodGroup: e.target.value }))}
                    className="w-full text-xs px-2.5 py-2 bg-slate-50 border rounded focus:outline-none"
                  >
                    {["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"].map(bg => (
                      <option key={bg} value={bg}>{bg}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] text-text-secondary uppercase">Aadhar Card Number (Optional)</label>
                  <input
                    type="text"
                    value={formFields.aadhar}
                    onChange={(e) => setFormFields(prev => ({ ...prev, aadhar: e.target.value }))}
                    placeholder="e.g. 4412 8890 1234"
                    className="w-full text-xs px-3 py-2 bg-slate-50 border rounded focus:outline-none font-mono"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: ACADEMIC */}
          {formTab === 'Academic' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] text-text-secondary uppercase">Academic Class *</label>
                  <select
                    value={formFields.class}
                    onChange={(e) => handleClassSelection(e.target.value)}
                    className="w-full text-xs px-2.5 py-2 bg-slate-50 border rounded focus:outline-none"
                  >
                    <option value="Class 8">Class 8</option>
                    <option value="Class 9">Class 9</option>
                    <option value="Class 10">Class 10</option>
                    <option value="Class 11">Class 11</option>
                    <option value="Class 12">Class 12</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] text-text-secondary uppercase">Section Assign</label>
                  <select
                    value={formFields.section}
                    onChange={(e) => setFormFields(prev => ({ ...prev, section: e.target.value }))}
                    className="w-full text-xs px-2.5 py-2 bg-slate-50 border rounded focus:outline-none"
                  >
                    <option value="A">Section A</option>
                    <option value="B">Section B</option>
                    <option value="C">Section C</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] text-text-secondary uppercase">Roll Number *</label>
                  <input
                    type="text"
                    required
                    value={formFields.rollNo}
                    onChange={(e) => setFormFields(prev => ({ ...prev, rollNo: e.target.value }))}
                    placeholder="Auto-generates"
                    className="w-full text-xs px-3 py-2 bg-slate-50 border rounded focus:outline-none font-mono font-bold"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] text-text-secondary uppercase">Admission Number *</label>
                  <input
                    type="text"
                    required
                    value={formFields.admissionNo}
                    onChange={(e) => setFormFields(prev => ({ ...prev, admissionNo: e.target.value }))}
                    placeholder="Auto-generates"
                    className="w-full text-xs px-3 py-2 bg-slate-50 border rounded focus:outline-none font-mono font-bold"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] text-text-secondary uppercase">Active Batch/Session Year</label>
                <input
                  type="text"
                  value={formFields.batchYear}
                  onChange={(e) => setFormFields(prev => ({ ...prev, batchYear: e.target.value }))}
                  className="w-full text-xs px-3 py-2 bg-slate-50 border rounded focus:outline-none font-mono"
                />
              </div>
            </div>
          )}

          {/* TAB 3: CONTACT & PARENT */}
          {formTab === 'Contact & Parent' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] text-text-secondary uppercase">Father / Guardian Name *</label>
                  <input
                    type="text"
                    required
                    value={formFields.parentName}
                    onChange={(e) => setFormFields(prev => ({ ...prev, parentName: e.target.value }))}
                    placeholder="e.g. Sanjay Verma"
                    className="w-full text-xs px-3 py-2 bg-slate-50 border rounded focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] text-text-secondary uppercase">Mother Name</label>
                  <input
                    type="text"
                    value={formFields.motherName}
                    onChange={(e) => setFormFields(prev => ({ ...prev, motherName: e.target.value }))}
                    placeholder="e.g. Ritu Verma"
                    className="w-full text-xs px-3 py-2 bg-slate-50 border rounded focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] text-text-secondary uppercase">Primary Phone Number *</label>
                  <input
                    type="text"
                    required
                    value={formFields.parentContact}
                    onChange={(e) => setFormFields(prev => ({ ...prev, parentContact: e.target.value }))}
                    placeholder="+91 98765 00000"
                    className="w-full text-xs px-3 py-2 bg-slate-50 border rounded focus:outline-none font-mono"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] text-text-secondary uppercase">Emergency Mobile</label>
                  <input
                    type="text"
                    value={formFields.emergencyContact}
                    onChange={(e) => setFormFields(prev => ({ ...prev, emergencyContact: e.target.value }))}
                    placeholder="+91 98765 11111"
                    className="w-full text-xs px-3 py-2 bg-slate-50 border rounded focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] text-text-secondary uppercase">Residential Address</label>
                <textarea
                  rows={3}
                  value={formFields.address}
                  onChange={(e) => setFormFields(prev => ({ ...prev, address: e.target.value }))}
                  placeholder="Street and building location details..."
                  className="w-full text-xs bg-slate-50 border p-2 rounded focus:outline-none"
                />
              </div>
            </div>
          )}

          {/* TAB 4: DOCUMENTS CHECKLIST */}
          {formTab === 'Documents Checklist' && (
            <div className="space-y-4">
              <h4 className="text-[10px] font-bold text-text-secondary uppercase">Toggle submitted certificates</h4>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 border rounded">
                  <label htmlFor="tcCheck" className="text-xs font-semibold text-text-primary">Transfer Certificate (TC)</label>
                  <input
                    type="checkbox"
                    id="tcCheck"
                    checked={formFields.documents.tc}
                    onChange={(e) => setFormFields(prev => ({ 
                      ...prev, 
                      documents: { ...prev.documents, tc: e.target.checked }
                    }))}
                    className="rounded text-primary focus:ring-primary h-4.5 w-4.5"
                  />
                </div>

                <div className="flex items-center justify-between p-3 border rounded">
                  <label htmlFor="birthCheck" className="text-xs font-semibold text-text-primary">Birth Certificate Verification</label>
                  <input
                    type="checkbox"
                    id="birthCheck"
                    checked={formFields.documents.birthCert}
                    onChange={(e) => setFormFields(prev => ({ 
                      ...prev, 
                      documents: { ...prev.documents, birthCert: e.target.checked }
                    }))}
                    className="rounded text-primary focus:ring-primary h-4.5 w-4.5"
                  />
                </div>

                <div className="flex items-center justify-between p-3 border rounded">
                  <label htmlFor="photoCheck" className="text-xs font-semibold text-text-primary">Student Passport Photograph</label>
                  <input
                    type="checkbox"
                    id="photoCheck"
                    checked={formFields.documents.photo}
                    onChange={(e) => setFormFields(prev => ({ 
                      ...prev, 
                      documents: { ...prev.documents, photo: e.target.checked }
                    }))}
                    className="rounded text-primary focus:ring-primary h-4.5 w-4.5"
                  />
                </div>

                <div className="flex items-center justify-between p-3 border rounded">
                  <label htmlFor="aadharCheck" className="text-xs font-semibold text-text-primary">Aadhar Card Verification</label>
                  <input
                    type="checkbox"
                    id="aadharCheck"
                    checked={formFields.documents.aadhar}
                    onChange={(e) => setFormFields(prev => ({ 
                      ...prev, 
                      documents: { ...prev.documents, aadhar: e.target.checked }
                    }))}
                    className="rounded text-primary focus:ring-primary h-4.5 w-4.5"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Form Action buttons */}
          <div className="flex items-center justify-end space-x-3 pt-4 border-t">
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="btn-secondary py-2 text-xs"
            >
              Close Drawer
            </button>
            <button
              type="submit"
              className="btn-primary py-2 text-xs"
            >
              {isEditing ? "Save File Changes" : "Enroll Student File"}
            </button>
          </div>

        </form>
      </SlideOver>

      {/* DELETE DIALOG */}
      <ConfirmDialog
        isOpen={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        onConfirm={executeDelete}
        title="Destroy Student Record?"
        description={`Are you sure you want to permanently delete the profile directory for ${selectedStudent?.name}? This action cannot be undone.`}
        confirmText="Confirm Delete"
        variant="danger"
      />

    </div>
  );
};

export default AdminStudents;
