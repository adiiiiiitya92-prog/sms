import React, { useState, useMemo } from 'react';
import { 
  FileCheck, 
  Search, 
  Filter, 
  LayoutGrid, 
  List, 
  ChevronRight, 
  Check, 
  X, 
  Mail, 
  Info,
  Copy,
  AlertCircle
} from 'lucide-react';
import { mockDb } from '../../services/mockDb';
import PageHeader from '../../components/ui/PageHeader';
import DataTable from '../../components/ui/DataTable';
import StatusBadge from '../../components/shared/StatusBadge';
import { getInitials } from '../../lib/utils';
import { toast } from 'react-hot-toast';
import { cn } from '../../lib/utils';

export const AdminAdmissions = () => {
  const [admissions, setAdmissions] = useState(mockDb.getAdmissions());
  const [searchQuery, setSearchQuery] = useState("");

  // Views toggling: "table" vs "kanban"
  const [viewMode, setViewMode] = useState("kanban");

  // Selected applications for detailed profile inspection
  const [selectedApp, setSelectedApp] = useState(null);

  // Active Tab: Applications (Inbox) | Under Review | Approved | Rejected
  const [activeTab, setActiveTab] = useState("Applications");

  // Credentials copy modal
  const [credentialsModal, setCredentialsModal] = useState(null);

  const refreshAdmissionsList = () => {
    setAdmissions(mockDb.getAdmissions());
  };

  const handleUpdateStatus = (appId, newStatus) => {
    const updated = admissions.map(app => {
      if (app.id === appId) {
        const updatedApp = { ...app, status: newStatus };
        
        // Auto-generate student credentials if Approved
        if (newStatus === 'Approved') {
          const classNum = app.appliedClass.replace(/[^0-9]/g, '');
          const roll = `GV-0${classNum}${Math.floor(10 + Math.random() * 89)}`;
          const genPass = `Demo@123`;
          
          setCredentialsModal({
            name: app.name,
            username: app.name.toLowerCase().replace(/\s+/g, '') + `@greenvalley.in`,
            password: genPass,
            rollNo: roll
          });

          // Insert into Students DB roster
          const currentStudents = mockDb.getStudents();
          const newStudentFile = {
            id: `stud-${Date.now()}`,
            schoolId: "greenvalley",
            name: app.name,
            rollNo: roll,
            class: app.appliedClass,
            section: "A",
            parentName: app.parentName,
            parentContact: app.parentContact,
            feeStatus: "Pending",
            admissionDate: new Date().toISOString().split('T')[0],
            dob: app.dob,
            gender: app.gender,
            bloodGroup: app.bloodGroup,
            aadhar: "",
            emergencyContact: app.parentContact,
            motherName: app.motherName || "",
            address: app.address || "",
            documents: app.documents || {},
            attendance: { present: 100, absent: 0, late: 0, leave: 0 },
            grades: [],
            invoices: [
              { id: `inv-${Date.now()}`, desc: "Admission Fee (One-Time)", amount: 12000, paid: 0, date: new Date().toISOString().split('T')[0], mode: "-", ref: "-", status: "Pending" }
            ]
          };
          mockDb.saveStudents([...currentStudents, newStudentFile]);
        }
        return updatedApp;
      }
      return app;
    });

    mockDb.saveAdmissions(updated);
    setAdmissions(updated);
    
    // Log Activity
    const appName = admissions.find(a => a.id === appId)?.name;
    mockDb.addLog("School Admin", "Admission Status Changed", `${appName} status changed to ${newStatus}`);
    
    toast.success(`Application updated to ${newStatus}`);
    setSelectedApp(null);
  };

  // Filter tabs
  const filteredApps = useMemo(() => {
    let list = admissions.filter(a => a.status === activeTab);

    if (searchQuery.trim() !== "") {
      const q = searchQuery.toLowerCase();
      list = list.filter(a => 
        a.name.toLowerCase().includes(q) ||
        a.appliedClass.toLowerCase().includes(q) ||
        a.reviewer.toLowerCase().includes(q)
      );
    }

    return list;
  }, [admissions, activeTab, searchQuery]);

  // Kanban lanes mapping
  const kanbanLanes = ["Applications", "Under Review", "Approved", "Rejected"];

  const handleCopyCredentials = () => {
    if (!credentialsModal) return;
    navigator.clipboard.writeText(`Username: ${credentialsModal.username}\nPassword: ${credentialsModal.password}`);
    toast.success("Student login details copied to clipboard!");
    setCredentialsModal(null);
  };

  return (
    <div className="space-y-6 page-transition">
      
      {/* CASE A: DETAILED ADMISSION APPLICATION PAGE VIEW */}
      {selectedApp ? (
        <div className="space-y-6 animate-fade-in-up">
          <div className="bg-white border border-border rounded-radius p-5 flex items-center justify-between select-none">
            <div className="space-y-1">
              <h2 className="text-base font-heading font-bold text-text-primary">Applicant Profile Inspection</h2>
              <p className="text-[10px] text-text-secondary">{selectedApp.name} &bull; Applied for {selectedApp.appliedClass}</p>
            </div>
            <button
              onClick={() => setSelectedApp(null)}
              className="btn-secondary py-1.5 px-3 text-xs"
            >
              Back to Pipelines
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left detailed summary (70%) */}
            <div className="lg:col-span-8 bg-white border border-border rounded-radius p-6 shadow-card space-y-6 text-xs font-semibold text-text-secondary select-none">
              
              <div className="space-y-3">
                <h3 className="text-sm font-heading font-bold text-text-primary border-b pb-1 uppercase tracking-wider">1. Applicant Details</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <div><p className="text-text-muted">Full Applicant Name</p><p className="text-text-primary mt-1 font-bold">{selectedApp.name}</p></div>
                  <div><p className="text-text-muted">Date of Birth</p><p className="text-text-primary mt-1 font-mono">{selectedApp.dob}</p></div>
                  <div><p className="text-text-muted">Gender</p><p className="text-text-primary mt-1 font-bold">{selectedApp.gender}</p></div>
                  <div><p className="text-text-muted">Blood Group</p><p className="text-text-primary mt-1 font-bold text-danger">{selectedApp.bloodGroup}</p></div>
                  <div><p className="text-text-muted">Previous School</p><p className="text-text-primary mt-1">{selectedApp.previousSchool || "-"}</p></div>
                  <div><p className="text-text-muted">Previous Class / Score</p><p className="text-text-primary mt-1">{selectedApp.previousClass} ({selectedApp.previousPercentage})</p></div>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="text-sm font-heading font-bold text-text-primary border-b pb-1 uppercase tracking-wider">2. Parent & Contact Details</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <div><p className="text-text-muted">Father Name</p><p className="text-text-primary mt-1 font-bold">{selectedApp.parentName}</p></div>
                  <div><p className="text-text-muted">Mother Name</p><p className="text-text-primary mt-1 font-bold">{selectedApp.motherName || "-"}</p></div>
                  <div><p className="text-text-muted">Primary Phone</p><p className="text-text-primary mt-1 font-mono font-bold">{selectedApp.parentContact}</p></div>
                  <div className="col-span-2"><p className="text-text-muted">Residential Address</p><p className="text-text-primary mt-1 leading-relaxed">{selectedApp.address}</p></div>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="text-sm font-heading font-bold text-text-primary border-b pb-1 uppercase tracking-wider">3. Document Checklist</h3>
                <div className="grid grid-cols-2 gap-3">
                  {Object.entries(selectedApp.documents || {}).map(([key, val]) => (
                    <div key={key} className="flex items-center space-x-2 border p-2.5 rounded bg-slate-50">
                      {val ? <Check className="text-success" size={16} /> : <X className="text-text-muted" size={16} />}
                      <span className="uppercase tracking-wider font-bold text-[9px]">{key} Verification</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Action panel (30%) */}
            <div className="lg:col-span-4 bg-white border border-border rounded-radius p-6 shadow-card space-y-5 select-none text-xs">
              <h3 className="text-sm font-heading font-bold text-text-primary border-b pb-1.5 uppercase tracking-wider">Review Console</h3>
              
              <div className="space-y-1 bg-slate-50 border rounded p-3">
                <span className="text-[10px] font-bold text-text-muted uppercase">Current Status</span>
                <div className="pt-1"><StatusBadge status={selectedApp.status} /></div>
              </div>

              {/* Interview notes */}
              <div className="space-y-1.5">
                <label className="font-bold text-text-secondary uppercase text-[10px]">Reviewer Interview Notes</label>
                <textarea
                  readOnly
                  rows={4}
                  value={selectedApp.interviewNotes || "No notes logged."}
                  className="w-full bg-slate-50 border rounded p-2 focus:outline-none text-xs font-semibold text-text-primary italic leading-relaxed"
                />
              </div>

              {/* Actions buttons */}
              <div className="space-y-2.5 pt-2">
                {selectedApp.status !== 'Approved' && (
                  <button
                    onClick={() => handleUpdateStatus(selectedApp.id, "Approved")}
                    className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-semibold py-2.5 rounded text-xs transition-colors focus:outline-none flex items-center justify-center space-x-1"
                  >
                    <Check size={14} />
                    <span>Approve & Generate Credentials</span>
                  </button>
                )}

                {selectedApp.status !== 'Under Review' && selectedApp.status !== 'Approved' && (
                  <button
                    onClick={() => handleUpdateStatus(selectedApp.id, "Under Review")}
                    className="w-full bg-primary hover:bg-primary-light text-white font-semibold py-2.5 rounded text-xs transition-colors focus:outline-none"
                  >
                    Move to Under Review
                  </button>
                )}

                {selectedApp.status !== 'Rejected' && selectedApp.status !== 'Approved' && (
                  <button
                    onClick={() => handleUpdateStatus(selectedApp.id, "Rejected")}
                    className="w-full bg-danger hover:bg-red-600 text-white font-semibold py-2.5 rounded text-xs transition-colors focus:outline-none flex items-center justify-center space-x-1"
                  >
                    <X size={14} />
                    <span>Reject Application</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* CASE B: ROSTER GRID/KANBAN VIEWS */
        <>
          <PageHeader
            title="Enrollment Applications"
            description="Audit prospective student admission files, check document submissions percentages, and log entrance interviews."
            breadcrumbs={[{ label: "School Admin", path: "/admin/dashboard" }, { label: "Admissions", path: null }]}
          >
            {/* View switcher buttons */}
            <div className="flex items-center bg-slate-100 p-0.5 rounded border select-none">
              <button
                onClick={() => setViewMode("kanban")}
                className={cn(
                  "p-1.5 rounded transition-all focus:outline-none",
                  viewMode === 'kanban' ? "bg-white text-primary shadow-sm" : "text-text-muted hover:text-text-primary"
                )}
              >
                <LayoutGrid size={16} />
              </button>
              <button
                onClick={() => setViewMode("table")}
                className={cn(
                  "p-1.5 rounded transition-all focus:outline-none",
                  viewMode === 'table' ? "bg-white text-primary shadow-sm" : "text-text-muted hover:text-text-primary"
                )}
              >
                <List size={16} />
              </button>
            </div>
          </PageHeader>

          {/* SEARCH BAR */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 border border-border rounded-radius shadow-card select-none">
            {/* Search */}
            <div className="relative w-full max-w-sm">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-text-muted">
                <Search size={16} />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search applicant name, reviewer, applied class..."
                className="w-full text-xs bg-slate-50 border border-border rounded-radius-sm pl-9 pr-4 py-2 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </div>

            {/* TAB SELECTORS (For table view or filtering scope) */}
            <div className="flex items-center space-x-1.5 border-b pb-1 overflow-x-auto max-w-full">
              {kanbanLanes.map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={cn(
                    "px-3 py-1 text-xs font-bold rounded transition-all focus:outline-none",
                    activeTab === tab ? "bg-slate-100 text-text-primary font-black" : "text-text-muted hover:text-text-primary"
                  )}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {/* VIEW RENDER: KANBAN PIPELINE */}
          {viewMode === 'kanban' ? (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-5 select-none">
              {kanbanLanes.map(lane => {
                const laneApps = admissions.filter(a => a.status === lane && (
                  searchQuery === "" || a.name.toLowerCase().includes(searchQuery.toLowerCase())
                ));
                
                return (
                  <div key={lane} className="bg-slate-50 border border-border rounded-radius p-4 flex flex-col h-[500px]">
                    {/* Lane Header */}
                    <div className="flex items-center justify-between border-b pb-2.5 mb-4">
                      <h4 className="text-xs font-heading font-black text-text-primary uppercase tracking-wider">{lane}</h4>
                      <span className="text-[10px] font-bold text-text-muted bg-white border px-2 py-0.5 rounded-full">{laneApps.length}</span>
                    </div>

                    {/* Lane Cards list */}
                    <div className="flex-1 overflow-y-auto space-y-3.5 pr-1">
                      {laneApps.length === 0 ? (
                        <div className="h-28 border border-dashed border-border rounded bg-white flex items-center justify-center text-[10px] text-text-muted">
                          No applicants in lane.
                        </div>
                      ) : (
                        laneApps.map(app => (
                          <div
                            key={app.id}
                            onClick={() => setSelectedApp(app)}
                            className="bg-white border border-border hover:border-primary/20 hover:shadow-card transition-all p-3.5 rounded-radius-sm space-y-3 cursor-pointer group"
                          >
                            <h4 className="text-xs font-bold text-text-primary group-hover:text-primary transition-colors leading-tight truncate">{app.name}</h4>
                            
                            <div className="flex items-center justify-between text-[10px] font-semibold text-text-secondary">
                              <span className="px-1.5 py-0.5 bg-slate-100 rounded text-text-primary">{app.appliedClass}</span>
                              <span className="font-mono text-[9px] text-text-muted">{app.date}</span>
                            </div>

                            {/* Progress bar */}
                            <div className="space-y-1 text-[9px] font-bold text-text-muted uppercase">
                              <div className="flex justify-between">
                                <span>Docs Verification</span>
                                <span>{app.documentsStatus}%</span>
                              </div>
                              <div className="w-full bg-slate-100 h-1 rounded-full overflow-hidden">
                                <div className="bg-emerald-400 h-1 transition-all" style={{ width: `${app.documentsStatus}%` }} />
                              </div>
                            </div>

                            <div className="pt-2 border-t flex items-center justify-between text-[10px] font-medium text-text-muted">
                              <span className="truncate">Reviewer: <span className="font-bold text-text-primary">{app.reviewer.split(' ')[2] || app.reviewer}</span></span>
                            </div>

                          </div>
                        ))
                      )}
                    </div>

                  </div>
                );
              })}
            </div>
          ) : (
            /* VIEW RENDER: ROSTER LIST TABLE */
            <div className="bg-white border border-border rounded-radius p-4 shadow-card">
              <DataTable
                columns={[
                  {
                    accessorKey: "name",
                    header: "Applicant Name",
                    cell: ({ row }) => (
                      <div className="font-bold text-text-primary group-hover:text-primary transition-colors select-none">
                        {row.original.name}
                        <span className="block text-[9px] font-mono text-text-muted font-normal mt-0.5">Applied: {row.original.date}</span>
                      </div>
                    )
                  },
                  { accessorKey: "appliedClass", header: "Class Applied" },
                  {
                    accessorKey: "documentsStatus",
                    header: "Documents verification",
                    cell: ({ row }) => (
                      <div className="flex items-center space-x-2">
                        <div className="w-16 bg-slate-100 h-1.5 rounded-full overflow-hidden">
                          <div className="bg-emerald-400 h-1.5" style={{ width: `${row.original.documentsStatus}%` }} />
                        </div>
                        <span className="font-mono text-[10px]">{row.original.documentsStatus}%</span>
                      </div>
                    )
                  },
                  { accessorKey: "reviewer", header: "Assigned Reviewer" },
                  {
                    accessorKey: "status",
                    header: "Status",
                    cell: ({ row }) => <StatusBadge status={row.original.status} />
                  },
                  {
                    id: "actions",
                    header: "Inspect",
                    cell: ({ row }) => (
                      <button
                        onClick={() => setSelectedApp(row.original)}
                        className="px-2.5 py-1 bg-slate-50 border hover:bg-slate-100 rounded text-xs font-bold text-text-primary flex items-center space-x-1.5 focus:outline-none"
                      >
                        <span>Review File</span>
                        <ChevronRight size={13} />
                      </button>
                    )
                  }
                ]}
                data={filteredApps}
                pagination={true}
                exportable={true}
                emptyMessage="No prospective files registered matching active scopes."
              />
            </div>
          )}
        </>
      )}

      {/* AUTO GENERATED CREDENTIALS MODAL (Shown once on approval) */}
      {credentialsModal && (
        <div className="fixed inset-0 z-50 flex h-dvh items-start justify-center overflow-y-auto overscroll-contain p-4 py-6">
          <div className="fixed inset-0 bg-slate-900/30 backdrop-blur-sm" />
          <div className="relative bg-white w-full max-w-sm rounded-radius border border-border p-6 shadow-hover animate-modal-in z-10 space-y-5 text-center">
            
            <div className="mx-auto w-12 h-12 bg-emerald-100 text-success rounded-full flex items-center justify-center">
              <FileCheck size={24} />
            </div>

            <div className="space-y-1">
              <h3 className="text-sm font-heading font-bold text-text-primary">Admission Approved</h3>
              <p className="text-xs text-text-secondary leading-relaxed">Generated student account sign-in details for {credentialsModal.name}:</p>
            </div>

            <div className="bg-slate-50 border rounded-radius p-4 text-left font-mono text-xs space-y-3.5">
              <div>
                <span className="text-[9px] font-bold text-text-muted uppercase">Student Roll No</span>
                <p className="font-bold text-text-primary mt-0.5">{credentialsModal.rollNo}</p>
              </div>
              
              <div>
                <span className="text-[9px] font-bold text-text-muted uppercase">Username / Sign-In Email</span>
                <p className="font-bold text-text-primary mt-0.5 break-all">{credentialsModal.username}</p>
              </div>

              <div>
                <span className="text-[9px] font-bold text-text-muted uppercase">Access Password</span>
                <p className="font-bold text-text-primary mt-0.5">{credentialsModal.password}</p>
              </div>
            </div>

            <div className="flex flex-col space-y-2">
              <button
                onClick={handleCopyCredentials}
                className="w-full bg-primary hover:bg-primary-light text-white font-semibold py-2.5 rounded text-xs flex items-center justify-center space-x-1.5"
              >
                <Copy size={13} />
                <span>Copy & Proceed</span>
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default AdminAdmissions;
