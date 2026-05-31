import React, { useState, useMemo } from 'react';
import { History, Search, Filter } from 'lucide-react';
import { mockDb } from '../../services/mockDb';
import PageHeader from '../../components/ui/PageHeader';
import DataTable from '../../components/ui/DataTable';

export const SuperAdminActivityLogs = () => {
  const logs = mockDb.getLogs();
  const [searchQuery, setSearchQuery] = useState("");
  const [schoolFilter, setSchoolFilter] = useState("All");

  const columns = [
    {
      accessorKey: "timestamp",
      header: "Timestamp",
      cell: ({ row }) => (
        <span className="font-mono text-[11px]">{new Date(row.original.timestamp).toLocaleString('en-IN')}</span>
      )
    },
    { accessorKey: "user", header: "User / Operator" },
    {
      accessorKey: "action",
      header: "Action Triggered",
      cell: ({ row }) => (
        <span className="font-bold text-text-primary">{row.original.action}</span>
      )
    },
    { accessorKey: "details", header: "Transaction Details" },
    {
      accessorKey: "schoolId",
      header: "Institutional Scope",
      cell: ({ row }) => (
        <span className="font-mono bg-slate-100 px-2 py-0.5 rounded border text-[10px] uppercase font-bold text-text-secondary">{row.original.schoolId}</span>
      )
    }
  ];

  // Unique school ids for filter dropdown
  const schoolOptions = useMemo(() => {
    const list = logs.map(l => l.schoolId);
    return ["All", ...new Set(list)];
  }, [logs]);

  const processedLogs = useMemo(() => {
    let result = [...logs];

    if (searchQuery.trim() !== "") {
      const q = searchQuery.toLowerCase();
      result = result.filter(l => 
        l.user.toLowerCase().includes(q) ||
        l.action.toLowerCase().includes(q) ||
        l.details.toLowerCase().includes(q)
      );
    }

    if (schoolFilter !== "All") {
      result = result.filter(l => l.schoolId.toLowerCase() === schoolFilter.toLowerCase());
    }

    return result;
  }, [logs, searchQuery, schoolFilter]);

  return (
    <div className="space-y-6 page-transition">
      <PageHeader 
        title="Activity Audit Logs" 
        description="Review transaction logs, diagnostic events, operational actions, and administrative logins scopes across the platform."
        breadcrumbs={[{ label: "Super Admin", path: "/super-admin/dashboard" }, { label: "Activity Logs", path: null }]}
      />

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 border border-border rounded-radius shadow-card select-none">
        <div className="relative w-full max-w-sm">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-text-muted">
            <Search size={16} />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search operator, action, transaction details..."
            className="w-full text-xs bg-slate-50 border border-border rounded-radius-sm pl-9 pr-4 py-2 text-text-primary focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
          />
        </div>

        <div className="flex items-center space-x-1.5 text-xs text-text-secondary font-semibold">
          <Filter size={14} className="text-text-muted" />
          <span>Branch Filter:</span>
          <select
            value={schoolFilter}
            onChange={(e) => setSchoolFilter(e.target.value)}
            className="bg-white border rounded px-2 py-1 focus:outline-none uppercase font-bold"
          >
            {schoolOptions.map(opt => (
              <option key={opt} value={opt}>{opt}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="bg-white border border-border rounded-radius p-4 shadow-card">
        <DataTable
          columns={columns}
          data={processedLogs}
          pagination={true}
          exportable={true}
          emptyMessage="No activity logs registered."
        />
      </div>

    </div>
  );
};

export default SuperAdminActivityLogs;
