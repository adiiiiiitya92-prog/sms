import React from 'react';
import { useNotificationStore } from '../../store/notificationStore';
import PageHeader from '../../components/ui/PageHeader';
import DataTable from '../../components/ui/DataTable';
import { cn } from '../../lib/utils';

export const TeacherNotifications = () => {
  const { notifications } = useNotificationStore();

  const columns = [
    {
      accessorKey: "timestamp",
      header: "Released",
      cell: ({ row }) => <span className="font-mono">{row.original.timestamp}</span>
    },
    {
      accessorKey: "title",
      header: "circular Title",
      cell: ({ row }) => <span className="font-bold text-text-primary">{row.original.title}</span>
    },
    { accessorKey: "message", header: "Circular Rich Message Details" },
    {
      accessorKey: "priority",
      header: "Urgency Status",
      cell: ({ row }) => (
        <span className={cn(
          "px-2 py-0.5 rounded border text-[9px] font-bold uppercase",
          row.original.priority === 'Urgent' ? 'bg-red-50 text-danger border-red-100' : 'bg-slate-100 text-text-secondary'
        )}>
          {row.original.priority}
        </span>
      )
    }
  ];

  return (
    <div className="space-y-6 page-transition select-none">
      <PageHeader
        title="Circulars announcements"
        description="Inspect priority circular notifications logged."
        breadcrumbs={[{ label: "Teacher", path: "/teacher/dashboard" }, { label: "Notifications", path: null }]}
      />

      <div className="bg-white border rounded p-4 shadow-card">
        <DataTable
          columns={columns}
          data={notifications}
          pagination={true}
          exportable={true}
          emptyMessage="No notices circular."
        />
      </div>

    </div>
  );
};

export default TeacherNotifications;
