import React, { useState } from 'react';
import { Key, Search, Filter, RefreshCw, Download, Check } from 'lucide-react';
import { mockDb } from '../../services/mockDb';
import PageHeader from '../../components/ui/PageHeader';
import DataTable from '../../components/ui/DataTable';
import StatusBadge from '../../components/shared/StatusBadge';
import { toast } from 'react-hot-toast';
import { cn } from '../../lib/utils';

export const AdminCredentials = () => {
  const students = mockDb.getStudents();
  const [activeTab, setActiveTab] = useState("Students");

  // Reset dialog state
  const [resetModal, setResetModal] = useState(null);

  const handleResetPassword = (account) => {
    const genPass = `Demo@123`;
    setResetModal({
      name: account.name,
      username: account.username || account.name.toLowerCase().replace(/\s+/g, '') + "@greenvalley.in",
      tempPassword: "Demo@123"
    });
    toast.success(`Temporary keys generated for ${account.name}`);
    mockDb.addLog("School Admin", "Reset Credentials Keys", `Generated temp password keys for operator ${account.name}`);
  };

  const handleBulkReset = () => {
    toast.success("Bulk reset initiated for entire Class roster! Emails dispatched.");
  };

  // Mock list of teachers credentials
  const teachersList = [
    { id: "t-1", name: "Mrs. Anjali Mehta", username: "teacher@greenvalley.in", lastLogin: "2 hours ago", status: "Active" },
    { id: "t-2", name: "Mr. Rajeev Sen", username: "rajeev.sen@greenvalley.in", lastLogin: "1 day ago", status: "Active" },
    { id: "t-3", name: "Ms. Shalini Iyer", username: "shalini.iyer@greenvalley.in", lastLogin: "3 days ago", status: "Active" },
  ];

  // Mapping student models to credential rows
  const studentsCredList = students.map(s => ({
    id: s.id,
    name: s.name,
    class: s.class,
    username: s.name.toLowerCase().replace(/\s+/g, '') + "@greenvalley.in",
    lastLogin: s.id === 'stud-1' ? "3 hours ago" : "Never logged",
    status: "Active"
  }));

  const columnsStudents = [
    { accessorKey: "name", header: "Student Scholar" },
    { accessorKey: "class", header: "Class" },
    { accessorKey: "username", header: "Console Username" },
    { accessorKey: "lastLogin", header: "Last Activity" },
    {
      accessorKey: "status",
      header: "Account state",
      cell: ({ row }) => <StatusBadge status={row.original.status} />
    },
    {
      id: "actions",
      header: "Auth Key reset",
      cell: ({ row }) => (
        <button
          onClick={() => handleResetPassword(row.original)}
          className="px-2 py-1 bg-slate-50 border hover:bg-slate-100 rounded text-xs font-bold text-text-primary flex items-center space-x-1 focus:outline-none"
        >
          <RefreshCw size={12} />
          <span>Reset Password</span>
        </button>
      )
    }
  ];

  const columnsTeachers = [
    { accessorKey: "name", header: "Teacher Scholar" },
    { accessorKey: "username", header: "Console Username" },
    { accessorKey: "lastLogin", header: "Last Activity" },
    {
      accessorKey: "status",
      header: "Account state",
      cell: ({ row }) => <StatusBadge status={row.original.status} />
    },
    {
      id: "actions",
      header: "Auth Key reset",
      cell: ({ row }) => (
        <button
          onClick={() => handleResetPassword(row.original)}
          className="px-2 py-1 bg-slate-50 border hover:bg-slate-100 rounded text-xs font-bold text-text-primary flex items-center space-x-1 focus:outline-none"
        >
          <RefreshCw size={12} />
          <span>Reset Password</span>
        </button>
      )
    }
  ];

  return (
    <div className="space-y-6 page-transition select-none">
      <PageHeader
        title="Console Credentials Keys"
        description="Administer credentials portfolios, reset individual student/teachers session passwords, and audit login access states."
        breadcrumbs={[{ label: "School Admin", path: "/admin/dashboard" }, { label: "Credentials", path: null }]}
      >
        <button
          onClick={handleBulkReset}
          className="btn-primary py-2 text-xs font-bold flex items-center space-x-1"
        >
          <RefreshCw size={14} />
          <span>Bulk Reset Division roster</span>
        </button>
      </PageHeader>

      {/* TAB HEADERS */}
      <div className="flex items-center space-x-2 border-b text-xs font-bold text-text-secondary pb-2">
        {["Students", "Teachers"].map(tab => (
          <button
            key={tab}
            onClick={() => {
              setActiveTab(tab);
              setResetModal(null);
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

      {/* RENDER TABLE DATAGRID */}
      <div className="bg-white border border-border rounded-radius p-6 shadow-card space-y-4">
        <div className="border-b pb-3 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-heading font-bold text-text-primary">{activeTab} Credentials portfolio</h3>
            <p className="text-xs text-text-secondary">Security keys registry for active branch operators.</p>
          </div>
        </div>

        <div className="bg-white border rounded">
          <DataTable
            columns={activeTab === 'Students' ? columnsStudents : columnsTeachers}
            data={activeTab === 'Students' ? studentsCredList : teachersList}
            pagination={true}
            exportable={true}
            emptyMessage="No operator credentials profiles configured."
          />
        </div>
      </div>

      {/* INDIVIDUAL PASSWORD RESET PREVIEW DIALOG (Shown on click reset password) */}
      {resetModal && (
        <div className="fixed inset-0 z-50 flex h-dvh items-start justify-center overflow-y-auto overscroll-contain p-4 py-6">
          <div onClick={() => setResetModal(null)} className="fixed inset-0 bg-slate-900/30 backdrop-blur-sm" />
          <div className="relative bg-white w-full max-w-sm rounded-radius border border-border p-6 shadow-hover animate-modal-in z-10 space-y-4 text-center">
            
            <div className="mx-auto w-12 h-12 bg-amber-50 text-accent rounded-full flex items-center justify-center">
              <Key size={22} />
            </div>

            <div className="space-y-1">
              <h3 className="text-sm font-heading font-bold text-text-primary">Temporary Keys Configured</h3>
              <p className="text-xs text-text-secondary leading-relaxed">Temporary login details generated for {resetModal.name}:</p>
            </div>

            <div className="bg-slate-50 border rounded-radius-sm p-4 text-left font-mono text-xs space-y-3">
              <div>
                <span className="text-[9px] text-text-muted uppercase">Login Username</span>
                <p className="font-bold text-text-primary break-all mt-0.5">{resetModal.username}</p>
              </div>

              <div>
                <span className="text-[9px] text-text-muted uppercase">Temporary Password</span>
                <p className="font-bold text-text-primary mt-0.5 flex items-center justify-between">
                  <span>Demo@123</span>
                  <span className="text-[9px] font-sans font-normal text-text-muted bg-slate-200/50 px-1 py-0.5 rounded border border-slate-300">Preset Demo</span>
                </p>
              </div>
            </div>

            <div className="flex flex-col space-y-2">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(`Username: ${resetModal.username}\nPassword: ${resetModal.tempPassword}`);
                  toast.success("Credentials copied!");
                  setResetModal(null);
                }}
                className="w-full btn-primary py-2.5 text-xs flex items-center justify-center space-x-1.5 font-bold"
              >
                <Check size={14} />
                <span>Copy Keys & Close</span>
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default AdminCredentials;
