import React, { useState, useMemo } from 'react';
import { 
  Sliders, 
  Settings, 
  Calendar, 
  AlertTriangle, 
  CheckCircle2, 
  Trash2, 
  Clock, 
  ShieldAlert, 
  ToggleLeft, 
  ToggleRight, 
  Plus, 
  X,
  School
} from 'lucide-react';
import { useSchoolStore } from '../../store/schoolStore';
import { mockDb } from '../../services/mockDb';
import PageHeader from '../../components/ui/PageHeader';
import StatusBadge from '../../components/shared/StatusBadge';
import ConfirmDialog from '../../components/shared/ConfirmDialog';
import { toast } from 'react-hot-toast';
import { cn } from '../../lib/utils';

export const SuperAdminServiceControl = () => {
  const { 
    schools, 
    schedules, 
    toggleModule, 
    suspendSchool, 
    resumeSchool,
    addMaintenanceSchedule,
    cancelMaintenanceSchedule,
    refreshSchools,
    refreshSchedules
  } = useSchoolStore();

  // Dropdown states
  const [selectedSchoolId, setSelectedSchoolId] = useState(schools[0]?.id || "");

  // Modal control states
  const [toggleConfirmOpen, setToggleConfirmOpen] = useState(false);
  const [schedFormOpen, setSchedFormOpen] = useState(false);
  const [suspendConfirmOpen, setSuspendConfirmOpen] = useState(false);

  // Buffer states for operations
  const [pendingModuleToggle, setPendingModuleToggle] = useState(null); // { moduleName, enabled }
  const [suspensionReason, setSuspensionReason] = useState("");
  const [notifyAdmin, setNotifyAdmin] = useState(true);

  // New Schedule form state
  const [schedData, setSchedData] = useState({
    module: "Fees",
    startDateTime: "",
    endDateTime: "",
    reason: "",
    autoResume: true
  });

  const activeSchool = schools.find(s => s.id === selectedSchoolId);

  // List of all 7 modular services
  const featureModules = [
    { name: "Admissions", desc: "Online application pipeline, document review checklist, and interview logs." },
    { name: "Fees", desc: "Fee structure models, payment collectors, ledger, and print invoices." },
    { name: "Attendance", desc: "Daily roster checks (Present/Absent/Late) and monthly trend heatmaps." },
    { name: "Results", desc: "Spreadsheet marks entry, auto percentage-grade conversions, and printable report cards." },
    { name: "Notifications", desc: "Targeted composition, announcements broadcast, and urgency categories." },
    { name: "Course Registration", desc: "Elective syllabus select panels and real-time registrations countdowns." },
    { name: "Admit Cards", desc: "Exam templates previews, bulk generation controls, and student desk access." }
  ];

  const handleToggleClick = (moduleName, currentEnabled) => {
    if (currentEnabled) {
      // Disabling -> trigger warning confirmation modal
      setPendingModuleToggle({ moduleName, enabled: false });
      setToggleConfirmOpen(true);
    } else {
      // Enabling -> execute directly
      toggleModule(selectedSchoolId, moduleName, true);
      toast.success(`${moduleName} enabled for ${activeSchool.name}.`);
      refreshSchools();
    }
  };

  const executeModuleToggle = () => {
    if (!pendingModuleToggle) return;
    const { moduleName, enabled } = pendingModuleToggle;
    toggleModule(selectedSchoolId, moduleName, enabled);
    toast.error(`${moduleName} disabled for ${activeSchool.name}.`);
    setPendingModuleToggle(null);
    refreshSchools();
  };

  const handleCreateScheduleSubmit = (e) => {
    e.preventDefault();
    if (!schedData.startDateTime || !schedData.endDateTime || !schedData.reason) {
      toast.error("Please fill in all mandatory scheduled fields.");
      return;
    }

    addMaintenanceSchedule({
      schoolId: selectedSchoolId,
      schoolName: activeSchool.name,
      ...schedData
    });

    toast.success("Maintenance window scheduled successfully.");
    setSchedFormOpen(false);
    refreshSchedules();
    setSchedData({
      module: "Fees",
      startDateTime: "",
      endDateTime: "",
      reason: "",
      autoResume: true
    });
  };

  const executeFullSuspension = () => {
    if (!activeSchool) return;
    suspendSchool(selectedSchoolId, suspensionReason || "Suspended by Super Administrator.");
    toast.success(`Platform suspended for ${activeSchool.name}.`);
    setSuspensionReason("");
    refreshSchools();
  };

  const executeFullActivation = () => {
    if (!activeSchool) return;
    resumeSchool(selectedSchoolId);
    toast.success(`Platform access restored for ${activeSchool.name}.`);
    refreshSchools();
  };

  // Scoped scheduled windows
  const activeSchedules = useMemo(() => {
    return schedules.filter(s => s.schoolId === selectedSchoolId);
  }, [schedules, selectedSchoolId]);

  return (
    <div className="space-y-6 page-transition">
      <PageHeader 
        title="Service Control Panel" 
        description="Administer modular feature sets, allocate platform licenses, schedule server maintenance downtimes, and manage suspensions."
        breadcrumbs={[{ label: "Super Admin", path: "/super-admin/dashboard" }, { label: "Service Control", path: null }]}
      />

      {/* INSTITUTION SELECTOR DOCK */}
      <div className="bg-white border border-border rounded-radius p-5 shadow-card flex flex-col md:flex-row md:items-center justify-between gap-4 select-none">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-blue-50 text-primary rounded-full border border-blue-100">
            <School size={20} />
          </div>
          <div>
            <h3 className="text-sm font-heading font-bold text-text-primary">Scope School Entity</h3>
            <p className="text-[10px] text-text-secondary">Configure services mapped to this institutional branch.</p>
          </div>
        </div>

        <select
          value={selectedSchoolId}
          onChange={(e) => setSelectedSchoolId(e.target.value)}
          className="bg-slate-50 border border-border rounded-radius-sm px-3.5 py-2 text-xs font-bold text-text-primary focus:outline-none focus:ring-1 focus:ring-primary w-full md:w-64"
        >
          {schools.map(s => (
            <option key={s.id} value={s.id}>{s.name} ({s.code})</option>
          ))}
        </select>
      </div>

      {activeSchool && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 select-none">
          
          {/* LEFT COLUMN: GLOBAL MODULE SERVICES TOGGLES (60%) */}
          <div className="lg:col-span-8 bg-white border border-border rounded-radius p-6 shadow-card space-y-6">
            <div className="border-b pb-3">
              <h3 className="text-sm font-heading font-bold text-text-primary">Modular License Allocation</h3>
              <p className="text-xs text-text-secondary">Enable or disable functional SaaS subsystems within student, teacher, and school portfolios.</p>
            </div>

            <div className="space-y-4">
              {featureModules.map((mod, idx) => {
                const normKey = mod.name.charAt(0).toLowerCase() + mod.name.slice(1).replace(/\s+/g, '');
                const isEnabled = activeSchool.modules ? !!activeSchool.modules[normKey] : true;
                
                return (
                  <div 
                    key={idx} 
                    className={cn(
                      "flex items-center justify-between p-4 border rounded-radius-sm transition-all hover:bg-slate-50/50",
                      isEnabled ? "border-border" : "border-slate-100 bg-slate-50/20"
                    )}
                  >
                    <div className="space-y-1 pr-6">
                      <h4 className={cn("text-xs font-bold font-heading", isEnabled ? "text-text-primary" : "text-text-muted")}>
                        {mod.name}
                      </h4>
                      <p className="text-[10px] text-text-secondary leading-normal">{mod.desc}</p>
                    </div>

                    <button
                      onClick={() => handleToggleClick(mod.name, isEnabled)}
                      className="focus:outline-none transition-transform duration-200 active:scale-95 flex-shrink-0"
                    >
                      {isEnabled ? (
                        <ToggleRight size={38} className="text-primary" />
                      ) : (
                        <ToggleLeft size={38} className="text-slate-300" />
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* RIGHT COLUMN: MAINTENANCE WINDOWS & SUSPENSION (40%) */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* SCHEDULED DOWNTIMES */}
            <div className="bg-white border border-border rounded-radius p-6 shadow-card space-y-4">
              <div className="flex items-center justify-between border-b pb-3">
                <div className="space-y-0.5">
                  <h3 className="text-sm font-heading font-bold text-text-primary">Maintenance Schedules</h3>
                  <p className="text-[10px] text-text-secondary">Downtimes scoped for {activeSchool.name}</p>
                </div>
                
                <button
                  onClick={() => setSchedFormOpen(true)}
                  className="p-1 rounded bg-slate-50 border hover:bg-slate-100 text-text-secondary transition-colors focus:outline-none"
                >
                  <Plus size={16} />
                </button>
              </div>

              {/* Maintenance Grid */}
              <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
                {activeSchedules.length === 0 ? (
                  <div className="p-4 text-center text-[10px] text-text-muted border border-dashed border-border rounded-radius-sm">
                    No active maintenance schedules configured.
                  </div>
                ) : (
                  activeSchedules.map(sched => (
                    <div key={sched.id} className="p-3 border rounded bg-slate-50 text-[10px] space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-text-primary uppercase tracking-wider">{sched.module}</span>
                        <StatusBadge status={sched.status} />
                      </div>
                      
                      <p className="text-text-secondary leading-normal italic font-medium">"{sched.reason}"</p>
                      
                      <div className="flex items-center justify-between pt-1 border-t text-[9px] text-text-muted font-bold">
                        <div className="flex items-center space-x-1">
                          <Clock size={11} />
                          <span>{new Date(sched.startDateTime).toLocaleDateString('en-IN')}</span>
                        </div>
                        {sched.status === 'Scheduled' && (
                          <button
                            onClick={() => cancelMaintenanceSchedule(sched.id)}
                            className="text-danger hover:text-red-700 flex items-center space-x-0.5 focus:outline-none"
                          >
                            <Trash2 size={11} />
                            <span>Cancel</span>
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* FULL SCHOOL SUSPENSION PORT */}
            <div className="bg-white border border-border rounded-radius p-6 shadow-card space-y-4">
              <div className="border-b pb-3 flex items-center space-x-2 text-danger">
                <ShieldAlert size={18} />
                <h3 className="text-sm font-heading font-bold">Destroy/Suspend License</h3>
              </div>

              {activeSchool.status === 'Suspended' ? (
                <div className="space-y-3">
                  <p className="text-xs text-text-secondary">
                    This school is currently **Suspended**. Restoring it re-enables all logins and administrative processes immediately.
                  </p>
                  <button
                    onClick={executeFullActivation}
                    className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-semibold py-2.5 rounded-radius-sm text-xs transition-colors focus:outline-none"
                  >
                    Revoke Suspension & Activate
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-[10px] text-text-secondary leading-relaxed">
                    Immediately freeze all administrative logins, teacher marking rosters, and student mobile accounts under {activeSchool.name}.
                  </p>

                  <div className="space-y-1.5">
                    <label className="text-[9px] font-bold text-text-secondary uppercase">Suspension Reason</label>
                    <input
                      type="text"
                      value={suspensionReason}
                      onChange={(e) => setSuspensionReason(e.target.value)}
                      placeholder="e.g. Non-payment of subscription dues"
                      className="w-full text-xs px-3 py-2 bg-slate-50 border border-border rounded focus:outline-none focus:border-red-500"
                    />
                  </div>

                  <div className="flex items-center space-x-2 text-xs text-text-secondary font-semibold">
                    <input
                      type="checkbox"
                      id="notifyAdm"
                      checked={notifyAdmin}
                      onChange={(e) => setNotifyAdmin(e.target.checked)}
                      className="rounded text-primary focus:ring-primary h-3.5 w-3.5"
                    />
                    <label htmlFor="notifyAdm">Broadcast suspension notification</label>
                  </div>

                  <button
                    onClick={() => setSuspendConfirmOpen(true)}
                    className="w-full bg-danger hover:bg-red-600 text-white font-semibold py-2.5 rounded-radius-sm text-xs transition-colors focus:outline-none"
                  >
                    Lock Portal Access
                  </button>
                </div>
              )}
            </div>

          </div>

        </div>
      )}

      {/* MODULE TOGGLE CONFIRM DIALOG */}
      <ConfirmDialog
        isOpen={toggleConfirmOpen}
        onClose={() => setToggleConfirmOpen(false)}
        onConfirm={executeModuleToggle}
        title={`Disable ${pendingModuleToggle?.moduleName} module?`}
        description={`Warning: Disabling this module removes interface access for all student panels, teachers, and school admin routes immediately. Any active workflows will be locked.`}
        confirmText="Disable Subsystem"
        variant="danger"
      />

      {/* SCHEDULE MAINTENANCE DRAWER */}
      {schedFormOpen && (
        <div className="fixed inset-0 z-50 flex h-dvh items-start justify-center overflow-y-auto overscroll-contain p-4 py-6">
          <div onClick={() => setSchedFormOpen(false)} className="fixed inset-0 bg-slate-900/30 backdrop-blur-sm" />
          <div className="relative bg-white w-full max-w-sm rounded-radius border border-border p-6 shadow-hover animate-modal-in z-10 space-y-4">
            
            <div className="flex items-center justify-between border-b pb-2">
              <h3 className="text-sm font-heading font-bold text-text-primary">Schedule Downtime</h3>
              <button onClick={() => setSchedFormOpen(false)} className="text-text-muted hover:text-text-primary">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateScheduleSubmit} className="space-y-4 text-xs select-none">
              <div className="space-y-1">
                <label className="font-bold text-text-secondary">Subsystem / Module</label>
                <select
                  value={schedData.module}
                  onChange={(e) => setSchedData(prev => ({ ...prev, module: e.target.value }))}
                  className="w-full bg-slate-50 border p-2 rounded focus:outline-none"
                >
                  {featureModules.map(m => (
                    <option key={m.name} value={m.name}>{m.name}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-text-secondary">Start Time *</label>
                <input
                  type="datetime-local"
                  required
                  value={schedData.startDateTime}
                  onChange={(e) => setSchedData(prev => ({ ...prev, startDateTime: e.target.value }))}
                  className="w-full bg-slate-50 border p-2 rounded focus:outline-none font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-text-secondary">End Time *</label>
                <input
                  type="datetime-local"
                  required
                  value={schedData.endDateTime}
                  onChange={(e) => setSchedData(prev => ({ ...prev, endDateTime: e.target.value }))}
                  className="w-full bg-slate-50 border p-2 rounded focus:outline-none font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-text-secondary">Reason / Details *</label>
                <textarea
                  required
                  rows={3}
                  value={schedData.reason}
                  onChange={(e) => setSchedData(prev => ({ ...prev, reason: e.target.value }))}
                  placeholder="Details of upgrade or patches..."
                  className="w-full bg-slate-50 border p-2 rounded focus:outline-none"
                />
              </div>

              <div className="flex items-center space-x-2 font-semibold">
                <input
                  type="checkbox"
                  id="autoResume"
                  checked={schedData.autoResume}
                  onChange={(e) => setSchedData(prev => ({ ...prev, autoResume: e.target.checked }))}
                  className="rounded text-primary h-3.5 w-3.5"
                />
                <label htmlFor="autoResume">Auto resume module after timer expiration</label>
              </div>

              <button
                type="submit"
                className="w-full btn-primary py-2 text-xs font-bold"
              >
                Schedule Maintenance Window
              </button>
            </form>

          </div>
        </div>
      )}

      {/* FULL LICENSE SUSPENSION TYPE-TO-CONFIRM */}
      <ConfirmDialog
        isOpen={suspendConfirmOpen}
        onClose={() => setSuspendConfirmOpen(false)}
        onConfirm={executeFullSuspension}
        title="Suspend Platform Access?"
        description={`This instantly blocks ALL access to administrative accounts, student lockers, and teacher portals for ${activeSchool?.name}. Contact support lines will display.`}
        confirmText="Lock School Network"
        variant="danger"
        typeToConfirmText={activeSchool?.name}
      />

    </div>
  );
};

export default SuperAdminServiceControl;
