import React, { useState, useMemo } from 'react';
import { 
  Plus, 
  Search, 
  Filter, 
  MoreVertical, 
  Lock, 
  Trash2, 
  CheckSquare, 
  Slash,
  Key,
  Copy,
  Check,
  ToggleLeft,
  ChevronDown,
  ChevronUp,
  LayoutGrid,
  Calendar,
  RefreshCw,
  Clock,
  X
} from 'lucide-react';
import { useSchoolStore } from '../../store/schoolStore';
import { mockDb } from '../../services/mockDb';
import PageHeader from '../../components/ui/PageHeader';
import DataTable from '../../components/ui/DataTable';
import SlideOver from '../../components/ui/SlideOver';
import StatusBadge from '../../components/shared/StatusBadge';
import ConfirmDialog from '../../components/shared/ConfirmDialog';
import { toast } from 'react-hot-toast';
import { cn, formatINR } from '../../lib/utils';
import { useNavigate } from 'react-router-dom';

export const SuperAdminSchools = () => {
  const { schools, plans, resumeSchool, suspendSchool, renewSubscription, refreshSchools } = useSchoolStore();
  const navigate = useNavigate();

  // Search & Filtering States
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [planFilter, setPlanFilter] = useState("All");

  // Expanded Row State
  const [expandedSchoolId, setExpandedSchoolId] = useState(null);

  // Modal / Drawer States
  const [addDrawerOpen, setAddDrawerOpen] = useState(false);
  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [suspendDialogOpen, setSuspendDialogOpen] = useState(false);
  const [renewModalOpen, setRenewModalOpen] = useState(false);

  // Selected items for operations
  const [selectedSchool, setSelectedSchool] = useState(null);
  
  // Post-Creation Copyable Password States
  const [createdCredentials, setCreatedCredentials] = useState(null);
  const [copied, setCopied] = useState(false);

  // Form Fields State for Add School
  const [formData, setFormData] = useState({
    name: "",
    code: "",
    address: "",
    city: "",
    state: "",
    pin: "",
    adminName: "",
    adminEmail: "",
    adminPhone: "",
    plan: "Standard Plan", // Will match one of the plans name
    planId: "standard",
    maxStudents: 300,
    academicYearStart: "June",
    subscriptionStart: new Date().toISOString().split('T')[0],
    subscriptionEnd: ""
  });

  // Renewal Form state
  const [renewFormData, setRenewFormData] = useState({
    planId: "standard",
    start: new Date().toISOString().split('T')[0],
    end: ""
  });

  // Action Menu Dropdown State
  const [activeMenuId, setActiveMenuId] = useState(null);

  // Auto-fill form End Date when Plan or Start Date changes
  const calculateEndDate = (startDateStr, pId) => {
    const selectedPlan = plans.find(p => p.id === pId) || plans[0];
    const durationDays = selectedPlan ? selectedPlan.duration : 30;
    const start = new Date(startDateStr);
    const end = new Date(start.getTime() + durationDays * 24 * 60 * 60 * 1000);
    return end.toISOString().split('T')[0];
  };

  // Auto-generate school code on name change
  const handleNameChange = (nameVal) => {
    const code = nameVal
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '')
      .slice(0, 4) + "-" + Math.floor(100 + Math.random() * 900);
    
    setFormData(prev => {
      const pId = prev.planId || (plans[0] ? plans[0].id : "standard");
      const endVal = prev.subscriptionEnd ? prev.subscriptionEnd : calculateEndDate(prev.subscriptionStart, pId);
      return {
        ...prev,
        name: nameVal,
        code: prev.code ? prev.code : code,
        subscriptionEnd: endVal
      };
    });
  };

  const handlePlanChangeInForm = (pId) => {
    const selectedPlan = plans.find(p => p.id === pId);
    if (!selectedPlan) return;

    setFormData(prev => ({
      ...prev,
      planId: pId,
      plan: selectedPlan.name,
      maxStudents: selectedPlan.maxStudents,
      subscriptionEnd: calculateEndDate(prev.subscriptionStart, pId)
    }));
  };

  const handleStartDateChangeInForm = (dateStr) => {
    setFormData(prev => ({
      ...prev,
      subscriptionStart: dateStr,
      subscriptionEnd: calculateEndDate(dateStr, prev.planId)
    }));
  };

  const handleCreateSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.adminEmail || !formData.adminName) {
      toast.error("Please fill in all mandatory fields.");
      return;
    }

    const selectedTemplate = plans.find(p => p.id === formData.planId) || plans[0];
    const defaultModules = selectedTemplate ? selectedTemplate.modules : {
      admissions: true,
      fees: true,
      attendance: true,
      results: true,
      notifications: true,
      courseRegistration: true,
      admitCards: true,
    };

    const endVal = formData.subscriptionEnd || calculateEndDate(formData.subscriptionStart, formData.planId);

    const newSchool = {
      id: formData.name.toLowerCase().replace(/\s+/g, '-'),
      ...formData,
      subscriptionEnd: endVal,
      status: "Active",
      studentsCount: 0,
      createdDate: new Date().toISOString().split('T')[0],
      modules: defaultModules
    };

    const currentSchools = mockDb.getSchools();
    mockDb.saveSchools([...currentSchools, newSchool]);
    refreshSchools();

    // Generate Admin password
    const generatedPass = `GV-${Math.floor(1000 + Math.random() * 9000)}`;
    setCreatedCredentials({
      email: formData.adminEmail,
      password: "Demo@123", // Matches central specifications demo credentials
      passRaw: generatedPass
    });

    mockDb.addLog("Super Admin", "Created School", `Created ${formData.name} under ${formData.plan} plan. Valid until ${endVal}.`, newSchool.id);
    toast.success("School successfully added!");
    
    // Clear form
    setFormData({
      name: "",
      code: "",
      address: "",
      city: "",
      state: "",
      pin: "",
      adminName: "",
      adminEmail: "",
      adminPhone: "",
      plan: "Standard Plan",
      planId: "standard",
      maxStudents: 300,
      academicYearStart: "June",
      subscriptionStart: new Date().toISOString().split('T')[0],
      subscriptionEnd: ""
    });
  };

  // Clipboard copy action
  const handleCopy = () => {
    if (!createdCredentials) return;
    navigator.clipboard.writeText(`Email: ${createdCredentials.email}\nPassword: Demo@123`);
    setCopied(true);
    toast.success("Credentials copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyResetPass = (pass) => {
    navigator.clipboard.writeText(pass);
    toast.success("Temporary password copied!");
  };

  const handleRowClick = (school) => {
    setExpandedSchoolId(expandedSchoolId === school.id ? null : school.id);
  };

  // Actions trigger helpers
  const triggerSuspend = (school) => {
    setSelectedSchool(school);
    setSuspendDialogOpen(true);
  };

  const triggerResetPass = (school) => {
    setSelectedSchool(school);
    setResetDialogOpen(true);
  };

  const triggerDelete = (school) => {
    setSelectedSchool(school);
    setDeleteDialogOpen(true);
  };

  const triggerRenew = (school) => {
    setSelectedSchool(school);
    
    const matchingTemplate = plans.find(p => p.name.toLowerCase() === school.plan.toLowerCase()) || plans[0];
    const durationDays = matchingTemplate ? matchingTemplate.duration : 90;
    
    const startStr = school.subscriptionStart || new Date().toISOString().split('T')[0];
    const endStr = school.subscriptionEnd || new Date(Date.now() + durationDays * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    setRenewFormData({
      planId: matchingTemplate ? matchingTemplate.id : "standard",
      start: startStr,
      end: endStr
    });
    setRenewModalOpen(true);
  };

  const handleRenewPlanChange = (pId) => {
    const selectedTemplate = plans.find(p => p.id === pId);
    const durationDays = selectedTemplate ? selectedTemplate.duration : 30;
    
    const start = new Date(renewFormData.start);
    const end = new Date(start.getTime() + durationDays * 24 * 60 * 60 * 1000);

    setRenewFormData(prev => ({
      ...prev,
      planId: pId,
      end: end.toISOString().split('T')[0]
    }));
  };

  const handleRenewSubmit = (e) => {
    e.preventDefault();
    if (!selectedSchool) return;

    renewSubscription(selectedSchool.id, renewFormData.planId, renewFormData.start, renewFormData.end);
    toast.success(`Subscription for ${selectedSchool.name} updated successfully!`);
    setRenewModalOpen(false);
    setSelectedSchool(null);
    refreshSchools();
  };

  const executeSuspension = () => {
    if (!selectedSchool) return;
    if (selectedSchool.status === 'Suspended') {
      resumeSchool(selectedSchool.id);
      toast.success(`${selectedSchool.name} is now Active.`);
    } else {
      suspendSchool(selectedSchool.id, "Administrative suspension triggered by Super Admin.");
      toast.success(`${selectedSchool.name} access suspended.`);
    }
    refreshSchools();
  };

  const executeDelete = () => {
    if (!selectedSchool) return;
    const currentSchools = mockDb.getSchools();
    const updated = currentSchools.filter(s => s.id !== selectedSchool.id);
    mockDb.saveSchools(updated);
    refreshSchools();
    mockDb.addLog("Super Admin", "Deleted School", `Completely removed school ${selectedSchool.name}`, selectedSchool.id);
    toast.success("School record deleted successfully.");
  };

  // Full-featured columns definition
  const columns = useMemo(() => [
    {
      id: "expander",
      header: "",
      cell: ({ row }) => {
        const isExp = expandedSchoolId === row.original.id;
        return (
          <button 
            onClick={(e) => { e.stopPropagation(); handleRowClick(row.original); }}
            className="p-1 hover:bg-slate-100 rounded text-text-secondary focus:outline-none"
          >
            {isExp ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
        );
      },
      size: 40,
    },
    {
      accessorKey: "name",
      header: "School Name",
      cell: ({ row }) => (
        <div className="font-heading font-semibold text-text-primary">
          {row.original.name}
          <span className="block text-[10px] text-text-muted font-mono mt-0.5">{row.original.code}</span>
        </div>
      ),
    },
    { accessorKey: "city", header: "City" },
    {
      accessorKey: "plan",
      header: "Billing Plan",
      cell: ({ row }) => (
        <span className={cn(
          "px-2 py-0.5 rounded text-[10px] font-bold border capitalize",
          row.original.plan.toLowerCase().includes('premium') ? 'bg-purple-50 text-purple-700 border-purple-100' :
          row.original.plan.toLowerCase().includes('standard') ? 'bg-blue-50 text-blue-700 border-blue-100' :
          'bg-slate-50 text-slate-600 border-slate-200'
        )}>
          {row.original.plan}
        </span>
      ),
    },
    {
      accessorKey: "subscriptionEnd",
      header: "Subscription Period",
      cell: ({ row }) => {
        const school = row.original;
        if (!school.subscriptionEnd) return <span className="text-text-muted font-medium">None</span>;
        
        const todayDate = new Date();
        const end = new Date(school.subscriptionEnd);
        const days = Math.ceil((end - todayDate) / (1000 * 60 * 60 * 24));
        
        return (
          <div className="space-y-0.5 text-xs">
            <div className="font-mono font-semibold text-text-primary">{school.subscriptionEnd}</div>
            {days <= 0 ? (
              <span className="text-[9px] font-bold text-danger uppercase">Expired</span>
            ) : days <= 15 ? (
              <span className="text-[9px] font-bold text-amber-500 uppercase">Expiring in {days}d</span>
            ) : (
              <span className="text-[9px] font-semibold text-success">{days} days remaining</span>
            )}
          </div>
        );
      }
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const school = row.original;
        const todayDate = new Date();
        const isExpired = school.subscriptionEnd && todayDate > new Date(school.subscriptionEnd);

        if (school.status === "Suspended") return <StatusBadge status="Suspended" />;
        if (isExpired) return <span className="inline-flex items-center text-xs font-semibold px-2.5 py-1 rounded-full border bg-rose-50 text-danger border-rose-100">Expired</span>;
        return <StatusBadge status={school.status} />;
      },
    },
    {
      accessorKey: "studentsCount",
      header: "Students Directory",
      cell: ({ row }) => (
        <span className="font-mono">{row.original.studentsCount} / {row.original.maxStudents}</span>
      ),
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const school = row.original;
        const menuOpen = activeMenuId === school.id;
        return (
          <div className="relative select-none" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setActiveMenuId(menuOpen ? null : school.id)}
              className="p-1.5 rounded hover:bg-slate-100 text-text-secondary focus:outline-none transition-colors"
            >
              <MoreVertical size={16} />
            </button>

            {menuOpen && (
              <>
                <div className="fixed inset-0 z-20" onClick={() => setActiveMenuId(null)} />
                <div className="absolute right-0 mt-1 w-44 bg-white border border-border rounded-radius shadow-hover z-30 overflow-hidden animate-modal-in">
                  <div className="p-1 divide-y divide-border text-xs font-semibold text-text-secondary">
                    <button
                      onClick={() => {
                        setActiveMenuId(null);
                        navigate('/super-admin/service-control');
                      }}
                      className="w-full flex items-center space-x-2 px-3 py-2 hover:bg-slate-50 transition-colors text-left"
                    >
                      <ToggleLeft size={14} className="text-primary-light" />
                      <span>Manage Services</span>
                    </button>

                    <button
                      onClick={() => { setActiveMenuId(null); triggerRenew(school); }}
                      className="w-full flex items-center space-x-2 px-3 py-2 hover:bg-slate-50 transition-colors text-left text-primary-light font-bold"
                    >
                      <RefreshCw size={14} className="text-primary-light animate-spin-hover" />
                      <span>Renew & Plan Validity</span>
                    </button>

                    <button
                      onClick={() => { setActiveMenuId(null); triggerResetPass(school); }}
                      className="w-full flex items-center space-x-2 px-3 py-2 hover:bg-slate-50 transition-colors text-left"
                    >
                      <Key size={14} className="text-accent" />
                      <span>Reset Credentials</span>
                    </button>

                    <button
                      onClick={() => { setActiveMenuId(null); triggerSuspend(school); }}
                      className="w-full flex items-center space-x-2 px-3 py-2 hover:bg-slate-50 transition-colors text-left"
                    >
                      <Slash size={14} className="text-amber-500" />
                      <span>{school.status === 'Suspended' ? 'Unsuspend Access' : 'Suspend Access'}</span>
                    </button>

                    <button
                      onClick={() => { setActiveMenuId(null); triggerDelete(school); }}
                      className="w-full flex items-center space-x-2 px-3 py-2 hover:bg-red-50 transition-colors text-left text-danger font-bold"
                    >
                      <Trash2 size={14} />
                      <span>Delete Record</span>
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        );
      },
    }
  ], [activeMenuId, expandedSchoolId, plans]);

  // Expandable row details template
  const renderRowStats = (school) => {
    const activeModCount = Object.values(school.modules || {}).filter(Boolean).length;
    return (
      <div className="bg-slate-50/50 p-5 border-t border-b border-border space-y-4 text-xs select-none">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="space-y-1">
            <span className="font-semibold text-text-muted uppercase tracking-wider text-[10px]">Headquarters Address</span>
            <p className="font-medium text-text-secondary leading-relaxed">{school.address || "Not Configured"}</p>
            <p className="font-medium text-text-primary">{school.city}, {school.state} - {school.pin}</p>
          </div>

          <div className="space-y-1">
            <span className="font-semibold text-text-muted uppercase tracking-wider text-[10px]">Primary Admin Details</span>
            <p className="font-bold text-text-primary">{school.adminName}</p>
            <p className="font-semibold text-text-secondary">{school.adminPhone}</p>
            <p className="font-semibold text-text-secondary">{school.adminEmail}</p>
          </div>

          <div className="space-y-1">
            <span className="font-semibold text-text-muted uppercase tracking-wider text-[10px]">Academic & Subscription</span>
            <p className="font-semibold text-text-secondary">Term Start Month: <span className="font-bold text-text-primary">{school.academicYearStart}</span></p>
            <p className="font-semibold text-text-secondary">Platform Seats Available: <span className="font-bold text-text-primary">{school.maxStudents - school.studentsCount}</span></p>
            <div className="mt-1 pt-1.5 border-t border-slate-200">
              <span className="text-[9px] font-bold text-text-muted uppercase block leading-none">Subscription validity</span>
              <span className="font-mono text-text-primary font-bold text-[10px] block mt-1">{school.subscriptionStart || 'N/A'} &rarr; {school.subscriptionEnd || 'N/A'}</span>
            </div>
          </div>

          <div className="space-y-1">
            <span className="font-semibold text-text-muted uppercase tracking-wider text-[10px]">Module Subscriptions</span>
            <p className="font-bold text-text-primary">{activeModCount} of 7 modules enabled</p>
            <div className="flex flex-wrap gap-1 mt-1">
              {Object.entries(school.modules || {}).map(([key, val]) => (
                <span key={key} className={cn(
                  "px-1.5 py-0.5 rounded-sm text-[8px] font-bold border uppercase tracking-wider",
                  val ? 'bg-emerald-50 border-emerald-100 text-emerald-800' : 'bg-slate-100 border-slate-200 text-slate-400'
                )}>
                  {key}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Custom filter handling in React memory
  const processedSchools = useMemo(() => {
    let result = [...schools];

    if (searchQuery.trim() !== "") {
      const q = searchQuery.toLowerCase();
      result = result.filter(s => 
        s.name.toLowerCase().includes(q) || 
        s.code.toLowerCase().includes(q) ||
        s.city.toLowerCase().includes(q) ||
        s.adminEmail.toLowerCase().includes(q)
      );
    }

    if (statusFilter !== "All") {
      result = result.filter(s => {
        const todayDate = new Date();
        const isExpired = s.subscriptionEnd && todayDate > new Date(s.subscriptionEnd);
        if (statusFilter === "Suspended") return s.status === "Suspended";
        if (statusFilter === "Expired") return isExpired;
        if (statusFilter === "Active") return s.status === "Active" && !isExpired;
        if (statusFilter === "Trial") return s.status === "Trial" && !isExpired;
        return s.status.toLowerCase() === statusFilter.toLowerCase();
      });
    }

    if (planFilter !== "All") {
      result = result.filter(s => s.plan.toLowerCase().includes(planFilter.toLowerCase()));
    }

    return result;
  }, [schools, searchQuery, statusFilter, planFilter]);

  return (
    <div className="space-y-6 page-transition">
      <PageHeader 
        title="Schools Management" 
        description="Configure institutional entities, allocate core features modules, manage license plans, and administer passwords."
        breadcrumbs={[{ label: "Super Admin", path: "/super-admin/dashboard" }, { label: "Schools", path: null }]}
      >
        <button
          onClick={() => { setCreatedCredentials(null); setAddDrawerOpen(true); }}
          className="btn-primary flex items-center space-x-2 py-2 text-xs"
        >
          <Plus size={16} />
          <span>Add School</span>
        </button>
      </PageHeader>

      {/* SEARCH AND FILTER BAR */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 select-none bg-white p-4 border border-border rounded-radius shadow-card">
        {/* Search */}
        <div className="relative w-full max-w-sm">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-text-muted">
            <Search size={16} />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search school name, code, city..."
            className="w-full text-xs bg-slate-50 border border-border rounded-radius-sm pl-9 pr-4 py-2 text-text-primary focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
          />
        </div>

        {/* Filters */}
        <div className="flex items-center space-x-3 flex-wrap gap-y-2">
          {/* Status Filter */}
          <div className="flex items-center space-x-1.5 text-xs text-text-secondary font-semibold">
            <Filter size={14} className="text-text-muted" />
            <span>Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-white border border-border rounded px-2 py-1 focus:outline-none text-text-primary font-semibold"
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Suspended">Suspended</option>
              <option value="Trial">Trial</option>
              <option value="Expired">Expired</option>
            </select>
          </div>

          {/* Plan Filter */}
          <div className="flex items-center space-x-1.5 text-xs text-text-secondary font-semibold">
            <span>Plan:</span>
            <select
              value={planFilter}
              onChange={(e) => setPlanFilter(e.target.value)}
              className="bg-white border border-border rounded px-2 py-1 focus:outline-none text-text-primary font-semibold"
            >
              <option value="All">All Plans</option>
              {plans.map(p => (
                <option key={p.id} value={p.name}>{p.name}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* DATATABLE */}
      <div className="bg-white border border-border rounded-radius p-4 shadow-card">
        <DataTable
          columns={columns}
          data={processedSchools}
          pagination={true}
          exportable={true}
          emptyMessage="No schools matches current search queries."
          onRowClick={handleRowClick}
        />
        {/* Render expanded detail row if matching */}
        {expandedSchoolId && renderRowStats(schools.find(s => s.id === expandedSchoolId))}
      </div>

      {/* ADD SCHOOL DRAWER */}
      <SlideOver
        isOpen={addDrawerOpen}
        onClose={() => setAddDrawerOpen(false)}
        title="Add School Entity"
        subtitle="Registers a new institutional client profile and generates default administrator sign-in records."
        width="max-w-xl"
      >
        {!createdCredentials ? (
          <form onSubmit={handleCreateSubmit} className="space-y-6 select-none">
            {/* School Profile Group */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold text-text-primary uppercase tracking-widest border-b pb-1">1. School Profile Details</h4>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-text-secondary uppercase">School Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Green Valley Public"
                    onChange={(e) => handleNameChange(e.target.value)}
                    className="w-full text-xs px-3 py-2 bg-slate-50 border border-border rounded focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-text-secondary uppercase">School Code *</label>
                  <input
                    type="text"
                    required
                    value={formData.code}
                    onChange={(e) => setFormData(prev => ({ ...prev, code: e.target.value }))}
                    placeholder="e.g. GV-108"
                    className="w-full text-xs px-3 py-2 bg-slate-50 border border-border rounded focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all font-mono font-bold"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-text-secondary uppercase">Street Address</label>
                <input
                  type="text"
                  value={formData.address}
                  onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                  placeholder="e.g. 12 Outer Ring Road"
                  className="w-full text-xs px-3 py-2 bg-slate-50 border border-border rounded focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-text-secondary uppercase">City</label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) => setFormData(prev => ({ ...prev, city: e.target.value }))}
                    placeholder="Bangalore"
                    className="w-full text-xs px-3 py-2 bg-slate-50 border border-border rounded focus:outline-none focus:border-primary transition-all"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-text-secondary uppercase">State</label>
                  <input
                    type="text"
                    value={formData.state}
                    onChange={(e) => setFormData(prev => ({ ...prev, state: e.target.value }))}
                    placeholder="Karnataka"
                    className="w-full text-xs px-3 py-2 bg-slate-50 border border-border rounded focus:outline-none focus:border-primary transition-all"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-text-secondary uppercase">PIN Code</label>
                  <input
                    type="text"
                    value={formData.pin}
                    onChange={(e) => setFormData(prev => ({ ...prev, pin: e.target.value }))}
                    placeholder="560102"
                    className="w-full text-xs px-3 py-2 bg-slate-50 border border-border rounded focus:outline-none focus:border-primary transition-all font-mono"
                  />
                </div>
              </div>
            </div>

            {/* School Admin Group */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold text-text-primary uppercase tracking-widest border-b pb-1">2. Primary Administrator Profile</h4>
              
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-text-secondary uppercase">Admin Name *</label>
                <input
                  type="text"
                  required
                  value={formData.adminName}
                  onChange={(e) => setFormData(prev => ({ ...prev, adminName: e.target.value }))}
                  placeholder="e.g. Vikram Malhotra"
                  className="w-full text-xs px-3 py-2 bg-slate-50 border border-border rounded focus:outline-none focus:border-primary"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-text-secondary uppercase">Email * (Username)</label>
                  <input
                    type="email"
                    required
                    value={formData.adminEmail}
                    onChange={(e) => setFormData(prev => ({ ...prev, adminEmail: e.target.value }))}
                    placeholder="admin@school.in"
                    className="w-full text-xs px-3 py-2 bg-slate-50 border border-border rounded focus:outline-none focus:border-primary"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-text-secondary uppercase">Phone Number</label>
                  <input
                    type="text"
                    value={formData.adminPhone}
                    onChange={(e) => setFormData(prev => ({ ...prev, adminPhone: e.target.value }))}
                    placeholder="+91 98765 00000"
                    className="w-full text-xs px-3 py-2 bg-slate-50 border border-border rounded focus:outline-none focus:border-primary"
                  />
                </div>
              </div>
            </div>

            {/* Subscriptions Options */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold text-text-primary uppercase tracking-widest border-b pb-1">3. Billing & Validity Systems</h4>
              
              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-text-secondary uppercase">Plan Template *</label>
                  <select
                    value={formData.planId}
                    onChange={(e) => handlePlanChangeInForm(e.target.value)}
                    className="w-full text-xs px-2.5 py-2 bg-slate-50 border border-border rounded focus:outline-none focus:border-primary font-bold text-text-primary"
                  >
                    {plans.map(p => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-text-secondary uppercase">Capacity Limit</label>
                  <input
                    type="number"
                    disabled
                    value={formData.maxStudents}
                    className="w-full text-xs px-3 py-2 bg-slate-100 border border-border rounded text-text-muted cursor-not-allowed font-mono"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-text-secondary uppercase">Term Start Month</label>
                  <select
                    value={formData.academicYearStart}
                    onChange={(e) => setFormData(prev => ({ ...prev, academicYearStart: e.target.value }))}
                    className="w-full text-xs px-2.5 py-2 bg-slate-50 border border-border rounded focus:outline-none focus:border-primary"
                  >
                    <option value="April">April</option>
                    <option value="June">June</option>
                    <option value="July">July</option>
                  </select>
                </div>
              </div>

              {/* Start & End Dates */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-text-secondary uppercase">Subscription Start Date</label>
                  <input
                    type="date"
                    required
                    value={formData.subscriptionStart}
                    onChange={(e) => handleStartDateChangeInForm(e.target.value)}
                    className="w-full text-xs px-3 py-2 bg-slate-50 border border-border rounded focus:outline-none focus:border-primary font-mono text-text-primary"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-text-secondary uppercase">Subscription End Date</label>
                  <input
                    type="date"
                    required
                    value={formData.subscriptionEnd}
                    onChange={(e) => setFormData(prev => ({ ...prev, subscriptionEnd: e.target.value }))}
                    className="w-full text-xs px-3 py-2 bg-slate-50 border border-border rounded focus:outline-none focus:border-primary font-mono text-text-primary"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end space-x-3 pt-4 border-t">
              <button
                type="button"
                onClick={() => setAddDrawerOpen(false)}
                className="btn-secondary py-2 text-xs"
              >
                Cancel Drawer
              </button>
              <button
                type="submit"
                className="btn-primary py-2 text-xs"
              >
                Submit & Deploy Record
              </button>
            </div>
          </form>
        ) : (
          /* Created Credentials screen */
          <div className="space-y-6 select-none animate-fade-in-up text-center py-6">
            <div className="mx-auto w-12 h-12 bg-emerald-100 border border-emerald-200 text-success rounded-full flex items-center justify-center">
              <Check size={28} />
            </div>

            <div className="space-y-2">
              <h3 className="text-base font-heading font-bold text-text-primary">Credentials Configured</h3>
              <p className="text-xs text-text-secondary">Copy administrator access credentials below. These are shown only once.</p>
            </div>

            <div className="bg-slate-50 border border-border rounded-radius p-5 space-y-4 max-w-sm mx-auto text-left font-mono">
              <div className="space-y-1">
                <span className="text-[9px] font-bold text-text-muted uppercase">Sign-in Email</span>
                <p className="text-xs font-bold text-text-primary break-all">{createdCredentials.email}</p>
              </div>

              <div className="space-y-1">
                <span className="text-[9px] font-bold text-text-muted uppercase">Temporary Password</span>
                <p className="text-xs font-bold text-text-primary flex items-center justify-between">
                  <span>Demo@123</span>
                  <span className="text-[9px] font-sans font-normal text-text-muted bg-slate-200/50 px-1 py-0.5 rounded border border-slate-300">Preset Demo</span>
                </p>
              </div>
            </div>

            <div className="flex flex-col space-y-2.5 max-w-sm mx-auto pt-4">
              <button
                onClick={handleCopy}
                className="w-full flex items-center justify-center space-x-2 bg-primary hover:bg-primary-light text-white py-2.5 rounded-radius-sm text-xs font-semibold"
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
                <span>{copied ? 'Copied Details' : 'Copy Credentials'}</span>
              </button>
              
              <button
                onClick={() => setAddDrawerOpen(false)}
                className="w-full btn-secondary py-2.5 text-xs"
              >
                Close Drawer
              </button>
            </div>
          </div>
        )}
      </SlideOver>

      {/* RENEW / UPDATE SUBSCRIPTION MANAGER MODAL */}
      {renewModalOpen && selectedSchool && (
        <div className="fixed inset-0 z-50 flex h-dvh items-start justify-center overflow-y-auto overscroll-contain p-4 py-6 select-none">
          <div onClick={() => { setRenewModalOpen(false); setSelectedSchool(null); }} className="fixed inset-0 bg-slate-900/30 backdrop-blur-sm" />
          <div className="relative bg-white w-full max-w-md rounded-radius border border-border p-6 shadow-hover animate-modal-in z-10 space-y-5">
            
             <div className="flex items-center justify-between border-b pb-2">
              <div className="flex items-center space-x-2 text-primary">
                <RefreshCw size={18} className="text-primary-light animate-spin-slow" />
                <h3 className="text-sm font-heading font-bold text-text-primary">Renew Plan & Validity Dates</h3>
              </div>
              <button 
                onClick={() => { setRenewModalOpen(false); setSelectedSchool(null); }} 
                className="text-text-muted hover:text-text-primary"
              >
                <X size={18} />
              </button>
            </div>

            <div className="bg-slate-50 p-3.5 border rounded-radius-sm text-xs font-semibold text-text-secondary leading-normal">
              <span className="text-[10px] font-bold text-text-muted uppercase">Scope School Institution</span>
              <p className="text-sm font-bold text-text-primary mt-0.5">{selectedSchool.name}</p>
              <p className="text-[10px] text-text-muted mt-1 font-mono">Current Plan: {selectedSchool.plan} &bull; Expiration Period: {selectedSchool.subscriptionEnd || 'None'}</p>
            </div>

            <form onSubmit={handleRenewSubmit} className="space-y-4 text-xs font-semibold text-text-secondary">
              
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase text-text-secondary">Update Subscription Plan</label>
                <select
                  value={renewFormData.planId}
                  onChange={(e) => handleRenewPlanChange(e.target.value)}
                  className="w-full bg-slate-50 border p-2.5 rounded focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary font-bold text-text-primary"
                >
                  {plans.map(p => (
                    <option key={p.id} value={p.id}>{p.name} ({formatINR(p.price)} / mo)</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase text-text-secondary">Subscription Start Date</label>
                  <input
                    type="date"
                    required
                    value={renewFormData.start}
                    onChange={(e) => setRenewFormData(prev => ({ ...prev, start: e.target.value }))}
                    className="w-full bg-slate-50 border p-2 rounded focus:outline-none font-mono text-text-primary"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase text-text-secondary">Subscription End Date</label>
                  <input
                    type="date"
                    required
                    value={renewFormData.end}
                    onChange={(e) => setRenewFormData(prev => ({ ...prev, end: e.target.value }))}
                    className="w-full bg-slate-50 border p-2 rounded focus:outline-none font-mono text-text-primary"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full btn-primary py-2.5 text-xs font-extrabold flex items-center justify-center space-x-2 pt-3"
              >
                <RefreshCw size={14} />
                <span>Renew & Apply Validity Dates</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* SUSPEND SCHOOL DIALOG */}
      <ConfirmDialog
        isOpen={suspendDialogOpen}
        onClose={() => setSuspendDialogOpen(false)}
        onConfirm={executeAdjustment => executeSuspension()}
        title={selectedSchool?.status === 'Suspended' ? "Activate School?" : "Suspend School?"}
        description={
          selectedSchool?.status === 'Suspended' 
            ? `Are you sure you want to restore service access for ${selectedSchool?.name}?` 
            : `Are you sure you want to freeze portal service access for ${selectedSchool?.name}? This immediately locks all accounts associated with this school.`
        }
        confirmText={selectedSchool?.status === 'Suspended' ? "Restore Access" : "Lock Access"}
        variant={selectedSchool?.status === 'Suspended' ? "primary" : "danger"}
      />

      {/* RESET CREDENTIALS PASSWORD DIALOG */}
      {resetDialogOpen && selectedSchool && (
        <div className="fixed inset-0 z-50 flex h-dvh items-start justify-center overflow-y-auto overscroll-contain p-4 py-6">
          <div onClick={() => setResetDialogOpen(false)} className="fixed inset-0 bg-slate-900/30 backdrop-blur-sm" />
          <div className="relative bg-white w-full max-w-sm rounded-radius border border-border p-6 shadow-hover animate-modal-in z-10 space-y-4 text-center">
            <div className="mx-auto w-12 h-12 bg-amber-50 text-accent rounded-full flex items-center justify-center">
              <Lock size={22} />
            </div>

            <div className="space-y-1">
              <h3 className="text-sm font-heading font-bold text-text-primary">Credentials Reset</h3>
              <p className="text-xs text-text-secondary leading-relaxed">Temporary login keys generated for {selectedSchool.name} administrator:</p>
            </div>

            <div className="bg-slate-50 border rounded-radius-sm p-4 text-left font-mono space-y-2">
              <p className="text-[10px] text-text-muted uppercase">Temporary Password</p>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-text-primary">Demo@123</span>
                <button
                  onClick={() => handleCopyResetPass("Demo@123")}
                  className="p-1 rounded hover:bg-slate-200 text-text-secondary"
                >
                  <Copy size={13} />
                </button>
              </div>
            </div>

            <button
              onClick={() => setResetDialogOpen(false)}
              className="w-full btn-primary py-2 text-xs"
            >
              Acknowledge Credentials
            </button>
          </div>
        </div>
      )}

      {/* DELETE RECORD DIALOG */}
      <ConfirmDialog
        isOpen={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        onConfirm={executeDelete}
        title="Destroy School Record?"
        description={`This action completely obliterates all databases, invoices, and student records associated with ${selectedSchool?.name}. This is non-reversible.`}
        confirmText="Permanently Obliterate"
        variant="danger"
        typeToConfirmText={selectedSchool?.name}
      />

    </div>
  );
};

export default SuperAdminSchools;
