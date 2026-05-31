import React, { useState, useMemo } from 'react';
import { 
  Plus, 
  Trash2, 
  Edit, 
  Check, 
  DollarSign, 
  Users, 
  Layers, 
  Sparkles,
  Calendar,
  AlertTriangle,
  Award,
  BookOpen
} from 'lucide-react';
import { useSchoolStore } from '../../store/schoolStore';
import PageHeader from '../../components/ui/PageHeader';
import DataTable from '../../components/ui/DataTable';
import SlideOver from '../../components/ui/SlideOver';
import ConfirmDialog from '../../components/shared/ConfirmDialog';
import { toast } from 'react-hot-toast';
import { cn, formatINR } from '../../lib/utils';

export const SuperAdminPlans = () => {
  const { plans, addPlan, updatePlan, deletePlan, refreshPlans } = useSchoolStore();

  // SlideOver and dialog controls
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedPlanId, setSelectedPlanId] = useState(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [planToDelete, setPlanToDelete] = useState(null);

  // Form states
  const [formData, setFormData] = useState({
    name: "",
    price: 5000,
    maxStudents: 150,
    duration: 30,
    modules: {
      admissions: false,
      fees: false,
      attendance: false,
      results: false,
      notifications: false,
      courseRegistration: false,
      admitCards: false,
    }
  });

  const featureModules = [
    { key: "admissions", name: "Admissions Pipeline" },
    { key: "fees", name: "Fees & Billing Systems" },
    { key: "attendance", name: "Roster Attendance" },
    { key: "results", name: "Results Board & Marks" },
    { key: "notifications", name: "Announcements & Broadcasts" },
    { key: "courseRegistration", name: "Course Registration" },
    { key: "admitCards", name: "Admit Cards Desk" }
  ];

  const handleOpenAdd = () => {
    setIsEditing(false);
    setSelectedPlanId(null);
    setFormData({
      name: "",
      price: 5000,
      maxStudents: 150,
      duration: 30,
      modules: {
        admissions: true,
        fees: true,
        attendance: true,
        results: false,
        notifications: true,
        courseRegistration: false,
        admitCards: false,
      }
    });
    setDrawerOpen(true);
  };

  const handleOpenEdit = (plan) => {
    setIsEditing(true);
    setSelectedPlanId(plan.id);
    setFormData({
      name: plan.name,
      price: plan.price,
      maxStudents: plan.maxStudents,
      duration: plan.duration || 30,
      modules: {
        admissions: !!plan.modules?.admissions,
        fees: !!plan.modules?.fees,
        attendance: !!plan.modules?.attendance,
        results: !!plan.modules?.results,
        notifications: !!plan.modules?.notifications,
        courseRegistration: !!plan.modules?.courseRegistration,
        admitCards: !!plan.modules?.admitCards,
      }
    });
    setDrawerOpen(true);
  };

  const handleModuleToggle = (key) => {
    setFormData(prev => ({
      ...prev,
      modules: {
        ...prev.modules,
        [key]: !prev.modules[key]
      }
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast.error("Please enter a plan template name.");
      return;
    }

    if (isEditing) {
      updatePlan(selectedPlanId, formData);
      toast.success("Subscription plan updated successfully!");
    } else {
      addPlan(formData);
      toast.success("New subscription plan template deployed!");
    }

    refreshPlans();
    setDrawerOpen(false);
  };

  const triggerDelete = (plan) => {
    setPlanToDelete(plan);
    setDeleteDialogOpen(true);
  };

  const executeDelete = () => {
    if (!planToDelete) return;
    deletePlan(planToDelete.id);
    toast.error(`Plan template "${planToDelete.name}" removed.`);
    setPlanToDelete(null);
    setDeleteDialogOpen(false);
    refreshPlans();
  };

  // Card themes based on plan name
  const getCardTheme = (name) => {
    const n = name.toLowerCase();
    if (n.includes('premium')) {
      return {
        bg: "bg-purple-900/10 border-purple-500/30",
        badge: "bg-purple-500/10 text-purple-400 border-purple-500/20",
        iconColor: "text-purple-400",
        actionBtn: "bg-purple-600 hover:bg-purple-700 text-white",
        highlight: "border-l-4 border-l-purple-500"
      };
    }
    if (n.includes('standard')) {
      return {
        bg: "bg-blue-900/10 border-blue-500/30",
        badge: "bg-blue-500/10 text-blue-400 border-blue-500/20",
        iconColor: "text-blue-400",
        actionBtn: "bg-blue-600 hover:bg-blue-700 text-white",
        highlight: "border-l-4 border-l-blue-500"
      };
    }
    return {
      bg: "bg-slate-900/10 border-slate-500/30",
      badge: "bg-slate-500/10 text-slate-400 border-slate-500/20",
      iconColor: "text-slate-400",
      actionBtn: "bg-slate-700 hover:bg-slate-800 text-white",
      highlight: "border-l-4 border-l-slate-400"
    };
  };

  const columns = useMemo(() => [
    {
      accessorKey: "name",
      header: "Plan Name",
      cell: ({ row }) => (
        <div className="font-heading font-bold text-text-primary flex items-center space-x-2">
          <span>{row.original.name}</span>
          {row.original.id === 'premium' && <Sparkles size={13} className="text-purple-500 animate-pulse" />}
        </div>
      )
    },
    {
      accessorKey: "price",
      header: "Rate (INR)",
      cell: ({ row }) => (
        <span className="font-mono font-bold text-text-primary">{formatINR(row.original.price)} / mo</span>
      )
    },
    {
      accessorKey: "maxStudents",
      header: "Student Capacity",
      cell: ({ row }) => (
        <span className="font-mono font-semibold text-text-secondary">{row.original.maxStudents} Students</span>
      )
    },
    {
      accessorKey: "duration",
      header: "Duration Period",
      cell: ({ row }) => (
        <span className="font-medium text-text-secondary">{row.original.duration || 30} Days</span>
      )
    },
    {
      id: "modulesCount",
      header: "Active Modules",
      cell: ({ row }) => {
        const count = Object.values(row.original.modules || {}).filter(Boolean).length;
        return (
          <span className="font-bold text-primary-light">{count} of 7 enabled</span>
        );
      }
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => (
        <div className="flex items-center space-x-2">
          <button
            onClick={() => handleOpenEdit(row.original)}
            className="p-1 text-slate-500 hover:text-primary transition-colors hover:bg-slate-100 rounded"
            title="Edit Plan Template"
          >
            <Edit size={14} />
          </button>
          <button
            onClick={() => triggerDelete(row.original)}
            className="p-1 text-slate-500 hover:text-danger transition-colors hover:bg-red-50 rounded"
            title="Delete Plan Template"
          >
            <Trash2 size={14} />
          </button>
        </div>
      )
    }
  ], []);

  return (
    <div className="space-y-6 page-transition">
      <PageHeader 
        title="Subscription Plan Templates" 
        description="Design modular pricing packages, establish default student seat capacities, set billing durations, and configure core allowed SaaS features."
        breadcrumbs={[{ label: "Super Admin", path: "/super-admin/dashboard" }, { label: "Subscription Plans", path: null }]}
      >
        <button
          onClick={handleOpenAdd}
          className="btn-primary flex items-center space-x-2 py-2 text-xs font-semibold"
        >
          <Plus size={16} />
          <span>Create Plan Template</span>
        </button>
      </PageHeader>

      {/* PLAN TEMPLATES VISUAL GRID */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((plan) => {
          const theme = getCardTheme(plan.name);
          const activeModCount = Object.values(plan.modules || {}).filter(Boolean).length;
          return (
            <div 
              key={plan.id}
              className={cn(
                "bg-white border rounded-radius p-6 shadow-card hover:shadow-hover transition-all space-y-6 flex flex-col justify-between relative overflow-hidden",
                theme.highlight
              )}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Award size={18} className={theme.iconColor} />
                    <h3 className="font-heading font-extrabold text-text-primary text-sm">{plan.name}</h3>
                  </div>
                  <span className={cn("px-2 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider border", theme.badge)}>
                    {plan.duration || 30} Days
                  </span>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-text-muted uppercase tracking-wider">Plan License Rate</span>
                  <div className="flex items-baseline space-x-1">
                    <span className="text-2xl font-black text-text-primary tracking-tight">{formatINR(plan.price)}</span>
                    <span className="text-[10px] text-text-secondary font-semibold">/ month</span>
                  </div>
                </div>

                {/* Spec List */}
                <div className="space-y-3 pt-3 border-t border-border">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-text-secondary flex items-center space-x-1.5">
                      <Users size={14} className="text-text-muted" />
                      <span>Capacity Limit:</span>
                    </span>
                    <span className="text-text-primary font-mono">{plan.maxStudents} Students</span>
                  </div>

                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-text-secondary flex items-center space-x-1.5">
                      <Layers size={14} className="text-text-muted" />
                      <span>Allocated Modules:</span>
                    </span>
                    <span className="text-text-primary font-bold">{activeModCount} of 7</span>
                  </div>
                </div>

                {/* Modules list subset */}
                <div className="flex flex-wrap gap-1 pt-2">
                  {Object.entries(plan.modules || {}).map(([key, val]) => {
                    const label = featureModules.find(m => m.key === key)?.name || key;
                    if (!val) return null;
                    return (
                      <span 
                        key={key} 
                        className="px-1.5 py-0.5 bg-slate-50 border text-slate-600 rounded-sm text-[8px] font-bold"
                        title={label}
                      >
                        {label.split(' ')[0]}
                      </span>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 flex items-center justify-end space-x-2">
                <button
                  onClick={() => handleOpenEdit(plan)}
                  className="px-3 py-1.5 text-xs font-bold text-text-secondary bg-slate-100 hover:bg-slate-200 transition-colors rounded-radius-sm"
                >
                  Edit Specifications
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* PLANS DATATABLE */}
      <div className="bg-white border border-border rounded-radius p-5 shadow-card space-y-4">
        <div>
          <h3 className="text-sm font-heading font-extrabold text-text-primary">Plan Template Roster</h3>
          <p className="text-xs text-text-secondary">Comprehensive spreadsheet breakdown of all subscription layouts.</p>
        </div>

        <DataTable 
          columns={columns}
          data={plans}
          pagination={true}
          emptyMessage="No plans templates configured. Create one above to get started."
        />
      </div>

      {/* CREATE / EDIT DRAWER */}
      <SlideOver
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={isEditing ? "Modify Plan Specifications" : "Create Plan Template"}
        subtitle="Registers a new template layout which dynamically configures student limits and enabled modules when deploying new school branches."
        width="max-w-xl"
      >
        <form onSubmit={handleSubmit} className="space-y-6 select-none">
          {/* General specs */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold text-text-primary uppercase tracking-widest border-b pb-1">1. Base Plan Metrics</h4>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-text-secondary uppercase">Plan Template Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Standard Plus Plan"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full text-xs px-3 py-2 bg-slate-50 border border-border rounded focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-text-secondary uppercase">Monthly Price (INR) *</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-text-muted">
                    <span className="text-[10px] font-bold">₹</span>
                  </div>
                  <input
                    type="number"
                    required
                    value={formData.price}
                    onChange={(e) => setFormData(prev => ({ ...prev, price: Number(e.target.value) }))}
                    className="w-full text-xs pl-6 pr-3 py-2 bg-slate-50 border border-border rounded focus:outline-none focus:border-primary font-mono font-bold"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-text-secondary uppercase">Max Students Capacity *</label>
                <input
                  type="number"
                  required
                  value={formData.maxStudents}
                  onChange={(e) => setFormData(prev => ({ ...prev, maxStudents: Number(e.target.value) }))}
                  className="w-full text-xs px-3 py-2 bg-slate-50 border border-border rounded focus:outline-none focus:border-primary font-mono font-semibold"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-text-secondary uppercase">Validity Duration (Days) *</label>
                <input
                  type="number"
                  required
                  value={formData.duration}
                  onChange={(e) => setFormData(prev => ({ ...prev, duration: Number(e.target.value) }))}
                  className="w-full text-xs px-3 py-2 bg-slate-50 border border-border rounded focus:outline-none focus:border-primary font-mono font-semibold"
                />
              </div>
            </div>
          </div>

          {/* Module checklist */}
          <div className="space-y-4">
            <div className="border-b pb-1 flex items-center justify-between">
              <h4 className="text-xs font-bold text-text-primary uppercase tracking-widest">2. Allowed Subsystem Modules</h4>
              <span className="text-[10px] font-bold text-text-muted">Toggle core features permissions</span>
            </div>

            <div className="grid grid-cols-1 gap-2">
              {featureModules.map((mod) => {
                const isEnabled = !!formData.modules[mod.key];
                return (
                  <div
                    key={mod.key}
                    onClick={() => handleModuleToggle(mod.key)}
                    className={cn(
                      "flex items-center justify-between p-3 border rounded-radius-sm cursor-pointer hover:bg-slate-50/50 transition-colors select-none",
                      isEnabled ? "border-primary bg-blue-50/10" : "border-border"
                    )}
                  >
                    <span className="text-xs font-semibold text-text-primary">{mod.name}</span>
                    <div className={cn(
                      "w-4 h-4 rounded border flex items-center justify-center transition-all",
                      isEnabled ? "bg-primary border-primary text-white" : "border-slate-300"
                    )}>
                      {isEnabled && <Check size={11} strokeWidth={3} />}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-end space-x-3 pt-4 border-t">
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="btn-secondary py-2 text-xs"
            >
              Cancel Specifications
            </button>
            <button
              type="submit"
              className="btn-primary py-2 text-xs font-semibold"
            >
              {isEditing ? "Apply Specifications" : "Deploy Template"}
            </button>
          </div>
        </form>
      </SlideOver>

      {/* CONFIRM DELETE DIALOG */}
      <ConfirmDialog
        isOpen={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        onConfirm={executeDelete}
        title="Destroy Plan Template?"
        description={`This completely deletes the "${planToDelete?.name}" subscription layout. Any existing schools currently mapped to this template will keep their settings, but new schools cannot select it.`}
        confirmText="Confirm Deletion"
        variant="danger"
      />
    </div>
  );
};

export default SuperAdminPlans;
