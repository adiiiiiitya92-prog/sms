import React, { useState } from 'react';
import { Bell, Send, Search, Filter } from 'lucide-react';
import { useNotificationStore } from '../../store/notificationStore';
import PageHeader from '../../components/ui/PageHeader';
import DataTable from '../../components/ui/DataTable';
import StatusBadge from '../../components/shared/StatusBadge';
import { toast } from 'react-hot-toast';
import { cn } from '../../lib/utils';

export const AdminNotifications = () => {
  const { notifications, addNotification } = useNotificationStore();

  const [formData, setFormData] = useState({
    title: "",
    message: "",
    target: "All",
    priority: "Normal",
    scheduleMode: "Now",
    scheduleDateTime: ""
  });

  const handlePublishSubmit = (e) => {
    e.preventDefault();
    if (!formData.title || !formData.message) {
      toast.error("Please enter a title and message.");
      return;
    }

    addNotification({
      title: formData.title,
      message: formData.message,
      target: formData.target,
      priority: formData.priority,
      schoolId: "greenvalley"
    });

    toast.success("Broadcast announcement published successfully!");
    setFormData({
      title: "",
      message: "",
      target: "All",
      priority: "Normal",
      scheduleMode: "Now",
      scheduleDateTime: ""
    });
  };

  const columns = [
    {
      accessorKey: "timestamp",
      header: "Timestamp",
      cell: ({ row }) => <span className="font-mono">{row.original.timestamp}</span>
    },
    {
      accessorKey: "title",
      header: "Title",
      cell: ({ row }) => <span className="font-bold text-text-primary">{row.original.title}</span>
    },
    { accessorKey: "message", header: "Message Content" },
    {
      accessorKey: "target",
      header: "Target Group",
      cell: ({ row }) => (
        <span className="px-2 py-0.5 rounded-sm bg-slate-100 text-text-primary text-[10px] font-bold border uppercase tracking-wider">
          {row.original.target}
        </span>
      )
    },
    {
      accessorKey: "priority",
      header: "Priority",
      cell: ({ row }) => (
        <span className={cn(
          "px-1.5 py-0.5 rounded text-[9px] font-bold border uppercase",
          row.original.priority === 'Urgent' ? 'bg-red-50 text-danger border-red-100' :
          row.original.priority === 'Important' ? 'bg-amber-50 text-accent border-amber-100' :
          'bg-slate-100 text-slate-600'
        )}>
          {row.original.priority}
        </span>
      )
    },
    {
      accessorKey: "status",
      header: "Delivery",
      cell: ({ row }) => <StatusBadge status={row.original.status} />
    }
  ];

  return (
    <div className="space-y-6 page-transition select-none">
      <PageHeader
        title="Institutional Broadcaster"
        description="Compose official circulars, select recipient departments, schedule announcements releases, and audit delivery history."
        breadcrumbs={[{ label: "School Admin", path: "/admin/dashboard" }, { label: "Notifications", path: null }]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Composer Card Form (40%) */}
        <div className="lg:col-span-4 bg-white border border-border rounded-radius p-6 shadow-card space-y-4 h-max">
          <h3 className="text-sm font-heading font-bold text-text-primary border-b pb-2 uppercase tracking-wider">Circular Composer</h3>
          
          <form onSubmit={handlePublishSubmit} className="space-y-4 text-xs font-semibold text-text-secondary">
            
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-text-muted">Target Group</label>
              <select
                value={formData.target}
                onChange={(e) => setFormData(prev => ({ ...prev, target: e.target.value }))}
                className="w-full bg-slate-50 border p-2.5 rounded focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              >
                <option value="All">All Boarding Members</option>
                <option value="Teachers">Only Teachers</option>
                <option value="Class 8">Class 8 Students</option>
                <option value="Class 9">Class 9 Students</option>
                <option value="All Staff">All Operational Staff</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-text-muted">Circular Title *</label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                placeholder="e.g. CBSE Science Zonal Exhibits"
                className="w-full bg-slate-50 border p-2.5 rounded focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-text-muted">Circular Rich Message *</label>
              <textarea
                required
                rows={5}
                value={formData.message}
                onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
                placeholder="Compose circular details..."
                className="w-full bg-slate-50 border p-2.5 rounded focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary leading-relaxed font-normal text-text-primary"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-text-muted">Priority Level</label>
                <select
                  value={formData.priority}
                  onChange={(e) => setFormData(prev => ({ ...prev, priority: e.target.value }))}
                  className="w-full bg-slate-50 border p-2 rounded focus:outline-none"
                >
                  <option value="Normal">Normal Circular</option>
                  <option value="Important">Important Action</option>
                  <option value="Urgent">Urgent Warning</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-text-muted">Scheduling</label>
                <select
                  value={formData.scheduleMode}
                  onChange={(e) => setFormData(prev => ({ ...prev, scheduleMode: e.target.value }))}
                  className="w-full bg-slate-50 border p-2 rounded focus:outline-none"
                >
                  <option value="Now">Send Now</option>
                  <option value="Later">Schedule Later</option>
                </select>
              </div>
            </div>

            {formData.scheduleMode === 'Later' && (
              <div className="space-y-1 animate-fade-in-up">
                <label className="text-[10px] uppercase font-bold text-text-muted">Release DateTime *</label>
                <input
                  type="datetime-local"
                  required
                  value={formData.scheduleDateTime}
                  onChange={(e) => setFormData(prev => ({ ...prev, scheduleDateTime: e.target.value }))}
                  className="w-full bg-slate-50 border p-2.5 rounded focus:outline-none font-mono"
                />
              </div>
            )}

            <button
              type="submit"
              className="w-full btn-primary py-3 flex items-center justify-center space-x-2 font-bold text-xs"
            >
              <Send size={14} />
              <span>Broadcast Circular</span>
            </button>

          </form>
        </div>

        {/* History table (80%) */}
        <div className="lg:col-span-8 bg-white border border-border rounded-radius p-6 shadow-card space-y-4">
          <h3 className="text-sm font-heading font-bold text-text-primary border-b pb-2 uppercase tracking-wider">circular delivery logs</h3>
          
          <div className="bg-white border rounded">
            <DataTable
              columns={columns}
              data={notifications}
              pagination={true}
              exportable={true}
              emptyMessage="No circular broadcasts recorded."
            />
          </div>
        </div>

      </div>

    </div>
  );
};

export default AdminNotifications;
