import React, { useState } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell
} from 'recharts';
import { 
  School, 
  CheckCircle2, 
  Users, 
  IndianRupee, 
  ShieldAlert, 
  History,
  Clock,
  AlertTriangle,
  RefreshCw,
  Calendar,
  X,
  CreditCard
} from 'lucide-react';
import { useSchoolStore } from '../../store/schoolStore';
import { mockDb } from '../../services/mockDb';
import PageHeader from '../../components/ui/PageHeader';
import StatCard from '../../components/ui/StatCard';
import { formatINR, cn } from '../../lib/utils';
import { toast } from 'react-hot-toast';

export const SuperAdminDashboard = () => {
  const { schools, plans, renewSubscription, refreshSchools } = useSchoolStore();
  const logs = mockDb.getLogs();

  // Renewal Modal state
  const [renewModalOpen, setRenewModalOpen] = useState(false);
  const [renewSchoolItem, setRenewSchoolItem] = useState(null);
  const [renewFormData, setRenewFormData] = useState({
    planId: "standard",
    start: new Date().toISOString().split('T')[0],
    end: ""
  });

  // Calculate days remaining and categorize schools
  const today = new Date();
  
  const processedSchools = schools.map(s => {
    if (!s.subscriptionEnd) return { ...s, daysLeft: null, isExpired: false, isExpiringSoon: false };
    const end = new Date(s.subscriptionEnd);
    const diffTime = end - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return {
      ...s,
      daysLeft: diffDays,
      isExpired: diffDays <= 0,
      isExpiringSoon: diffDays > 0 && diffDays <= 15
    };
  });

  // Count expiring soon or already expired schools
  const criticalSubscriptions = processedSchools.filter(s => s.isExpired || s.isExpiringSoon);
  const expiringSoonCount = criticalSubscriptions.length;

  // Metrics
  const totalSchools = schools.length;
  const activeSchools = schools.filter(s => s.status === 'Active' || s.status === 'Trial').length;
  const totalStudents = schools.reduce((acc, s) => acc + s.studentsCount, 0);

  // Revenue estimation
  const monthlyRevenue = schools.reduce((acc, s) => {
    if (s.status === 'Suspended') return acc;
    const rates = { Basic: 5000, Standard: 12000, Premium: 25000 };
    return acc + (rates[s.plan] || 0);
  }, 0);

  // 12 Months signup mock data
  const registrationData = [
    { month: 'Jun 25', schools: 1 },
    { month: 'Jul 25', schools: 2 },
    { month: 'Aug 25', schools: 4 },
    { month: 'Sep 25', schools: 2 },
    { month: 'Oct 25', schools: 3 },
    { month: 'Nov 25', schools: 5 },
    { month: 'Dec 25', schools: 6 },
    { month: 'Jan 26', schools: 4 },
    { month: 'Feb 26', schools: 7 },
    { month: 'Mar 26', schools: 5 },
    { month: 'Apr 26', schools: 9 },
    { month: 'May 26', schools: 12 },
  ];

  // Pie chart by school status
  const activeCount = schools.filter(s => s.status === 'Active').length;
  const suspendedCount = schools.filter(s => s.status === 'Suspended').length;
  const trialCount = schools.filter(s => s.status === 'Trial').length;

  const statusPieData = [
    { name: 'Active', value: activeCount, color: '#10B981' },
    { name: 'Trial', value: trialCount, color: '#F59E0B' },
    { name: 'Suspended', value: suspendedCount, color: '#EF4444' },
  ];

  // Open Renewal Modal helper
  const handleOpenRenew = (school) => {
    setRenewSchoolItem(school);
    
    // Pick first matching plan template or default
    const matchingPlan = plans.find(p => p.name.toLowerCase() === school.plan.toLowerCase()) || plans[0];
    const durationDays = matchingPlan ? matchingPlan.duration : 30;
    
    const startStr = new Date().toISOString().split('T')[0];
    const endStr = new Date(Date.now() + durationDays * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    setRenewFormData({
      planId: matchingPlan ? matchingPlan.id : "standard",
      start: startStr,
      end: endStr
    });
    setRenewModalOpen(true);
  };

  const handlePlanChange = (pId) => {
    const selectedPlan = plans.find(p => p.id === pId);
    const durationDays = selectedPlan ? selectedPlan.duration : 30;
    
    const startDate = new Date(renewFormData.start);
    const endDate = new Date(startDate.getTime() + durationDays * 24 * 60 * 60 * 1000);
    
    setRenewFormData(prev => ({
      ...prev,
      planId: pId,
      end: endDate.toISOString().split('T')[0]
    }));
  };

  const handleRenewSubmit = (e) => {
    e.preventDefault();
    if (!renewSchoolItem) return;

    renewSubscription(renewSchoolItem.id, renewFormData.planId, renewFormData.start, renewFormData.end);
    toast.success(`Subscription for ${renewSchoolItem.name} successfully renewed!`);
    setRenewModalOpen(false);
    setRenewSchoolItem(null);
    refreshSchools();
  };

  return (
    <div className="space-y-6 page-transition">
      <PageHeader 
        title="Super Admin Dashboard" 
        description="Unified management console monitoring global school metrics, billing streams, validity alerts, and modular services."
        breadcrumbs={[{ label: "Super Admin", path: null }, { label: "Dashboard", path: null }]}
      />

      {/* Top Stat Row with 5 Cards (Including Expiring Soon!) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 select-none">
        <StatCard 
          title="Schools Registered" 
          value={totalSchools}
          icon={School} 
          color="primary"
        />
        <StatCard 
          title="Operational Sites" 
          value={activeSchools}
          icon={CheckCircle2} 
          color="success"
        />
        <StatCard 
          title="Platform Students" 
          value={totalStudents}
          icon={Users} 
          color="accent"
        />
        <StatCard 
          title="Estimated Monthly ARR" 
          value={formatINR(monthlyRevenue)}
          icon={IndianRupee} 
          color="success"
        />
        <StatCard 
          title="Expiring Soon / Expired" 
          value={expiringSoonCount}
          icon={Clock} 
          color={expiringSoonCount > 0 ? "warning" : "primary"}
        />
      </div>

      {/* Subscription Critical alerts row (If there are critical renewals) */}
      {criticalSubscriptions.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-radius p-4 flex items-start space-x-3 text-amber-800 animate-pulse-subtle">
          <AlertTriangle className="text-amber-600 mt-0.5 flex-shrink-0" size={18} />
          <div className="space-y-1 text-xs">
            <h4 className="font-heading font-extrabold text-amber-950">Subscription Renewals Pending</h4>
            <p className="font-medium text-amber-900 leading-normal">
              There are {criticalSubscriptions.length} schools whose service subscriptions are expiring soon (under 15 days) or already expired. 
              Service restrictions have been automatically applied to expired institutions.
            </p>
          </div>
        </div>
      )}

      {/* Charts Grid Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 select-none">
        
        {/* Registration Line Bar Chart (60%) */}
        <div className="lg:col-span-8 bg-white border border-border rounded-radius p-6 shadow-card space-y-4">
          <div>
            <h3 className="text-sm font-heading font-bold text-text-primary">Monthly Sign-ups Trend</h3>
            <p className="text-xs text-text-secondary">Platform registrations logged over the last 12 operational months.</p>
          </div>
          
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={registrationData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="month" stroke="#94A3B8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(15, 23, 42, 0.95)', 
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    borderRadius: '8px',
                    color: '#fff',
                    fontSize: '11px',
                    fontFamily: 'DM Sans, sans-serif'
                  }} 
                  cursor={{ fill: 'rgba(226, 232, 240, 0.4)' }}
                />
                <Bar dataKey="schools" fill="#1E3A5F" radius={[4, 4, 0, 0]} barSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Status Distribution Pie Chart (40%) */}
        <div className="lg:col-span-4 bg-white border border-border rounded-radius p-6 shadow-card space-y-4 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-heading font-bold text-text-primary">Subscription Coverage</h3>
            <p className="text-xs text-text-secondary">Operational distribution classified by account status.</p>
          </div>

          <div className="h-56 w-full relative flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusPieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {statusPieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(15, 23, 42, 0.95)', 
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    borderRadius: '8px',
                    color: '#fff',
                    fontSize: '11px',
                    fontFamily: 'DM Sans, sans-serif'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute flex flex-col items-center justify-center">
              <span className="text-2xl font-heading font-bold text-text-primary">{totalSchools}</span>
              <span className="text-[10px] text-text-secondary uppercase tracking-widest font-semibold">Total Sites</span>
            </div>
          </div>

          <div className="flex justify-around items-center text-xs font-semibold text-text-secondary">
            {statusPieData.map((item, idx) => (
              <div key={idx} className="flex items-center space-x-1.5">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                <span>{item.name} ({item.value})</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* TWO COLUMN BOTTOM SECTION: Alert List & Recent Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 select-none">
        
        {/* LEFT COLUMN: Subscription Alert Center (60%) */}
        <div className="lg:col-span-7 bg-white border border-border rounded-radius p-6 shadow-card space-y-4">
          <div className="flex items-center justify-between border-b pb-3">
            <div className="flex items-center space-x-2">
              <CreditCard size={18} className="text-primary-light" />
              <h3 className="text-sm font-heading font-bold text-text-primary">Subscription Renewals Center</h3>
            </div>
            <span className="text-[10px] font-bold text-text-muted uppercase tracking-wider">Critical Accounts</span>
          </div>

          <div className="space-y-4 max-h-[350px] overflow-y-auto pr-1">
            {criticalSubscriptions.length === 0 ? (
              <div className="p-8 text-center text-xs text-text-muted border border-dashed border-border rounded-radius flex flex-col items-center justify-center space-y-2">
                <CheckCircle2 size={32} className="text-emerald-500" />
                <span className="font-bold text-text-primary">All subscriptions active & healthy!</span>
                <span className="font-normal text-[10px]">No institutional branches are close to expiration.</span>
              </div>
            ) : (
              criticalSubscriptions.map((school) => {
                const percent = school.daysLeft ? Math.max(0, Math.min(100, (school.daysLeft / 15) * 100)) : 0;
                
                return (
                  <div key={school.id} className="p-4 border rounded bg-slate-50/50 space-y-3">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h4 className="text-xs font-bold text-text-primary">{school.name}</h4>
                        <p className="text-[10px] text-text-secondary mt-0.5">
                          Billing: <span className="font-bold text-primary-light">{school.plan} Plan</span> &bull; 
                          Ends: <span className="font-mono font-semibold">{school.subscriptionEnd}</span>
                        </p>
                      </div>

                      <div className="text-right">
                        {school.isExpired ? (
                          <span className="px-2 py-0.5 rounded-full text-[9px] font-black bg-rose-100 border border-rose-200 text-danger uppercase tracking-wider">
                            Expired
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full text-[9px] font-black bg-amber-100 border border-amber-200 text-amber-700 uppercase tracking-wider">
                            {school.daysLeft} days left
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Progress Bar */}
                    {!school.isExpired && (
                      <div className="space-y-1">
                        <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                          <div 
                            className={cn(
                              "h-full rounded-full transition-all duration-500",
                              school.daysLeft <= 5 ? "bg-red-500" : "bg-amber-500"
                            )} 
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                      </div>
                    )}

                    <div className="flex justify-end pt-1">
                      <button
                        onClick={() => handleOpenRenew(school)}
                        className="btn-primary py-1 px-3 text-[10px] font-bold flex items-center space-x-1 hover:scale-102 transition-transform duration-200"
                      >
                        <RefreshCw size={11} className="animate-spin-hover" />
                        <span>Renew Subscription</span>
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: Recent System Logs (40%) */}
        <div className="lg:col-span-5 bg-white border border-border rounded-radius p-6 shadow-card space-y-4">
          <div className="flex items-center justify-between border-b pb-3">
            <div className="flex items-center space-x-2">
              <History size={18} className="text-primary-light" />
              <h3 className="text-sm font-heading font-bold text-text-primary">System Activity Feed</h3>
            </div>
            <span className="text-[10px] font-bold text-text-muted uppercase tracking-wider">Live System Logs</span>
          </div>

          <div className="divide-y divide-border text-xs leading-normal max-h-[350px] overflow-y-auto pr-1">
            {logs.slice(0, 8).map((log) => (
              <div key={log.id} className="py-2.5 flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <p className="font-bold text-text-primary">
                    {log.action}
                  </p>
                  <p className="text-text-secondary text-[10px] leading-relaxed">{log.details}</p>
                  <div className="flex items-center space-x-2 text-[9px] text-text-muted font-bold">
                    <span>{log.user}</span>
                    <span>&bull;</span>
                    <span>{new Date(log.timestamp).toLocaleString('en-IN')}</span>
                  </div>
                </div>
                <span className="text-[9px] font-mono font-bold text-text-muted uppercase tracking-wider">{log.schoolId}</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* RENEWAL MODAL */}
      {renewModalOpen && renewSchoolItem && (
        <div className="fixed inset-0 z-50 flex h-dvh items-start justify-center overflow-y-auto overscroll-contain p-4 py-6 select-none">
          <div onClick={() => setRenewModalOpen(false)} className="fixed inset-0 bg-slate-900/30 backdrop-blur-sm" />
          <div className="relative bg-white w-full max-w-md rounded-radius border border-border p-6 shadow-hover animate-modal-in z-10 space-y-5">
            
            <div className="flex items-center justify-between border-b pb-2">
              <div className="flex items-center space-x-2 text-primary">
                <RefreshCw size={18} className="text-primary-light animate-spin-slow" />
                <h3 className="text-sm font-heading font-bold text-text-primary">Renew Subscription</h3>
              </div>
              <button 
                onClick={() => setRenewModalOpen(false)} 
                className="text-text-muted hover:text-text-primary"
              >
                <X size={18} />
              </button>
            </div>

            <div className="bg-slate-50 p-3.5 border rounded-radius-sm text-xs font-semibold text-text-secondary leading-normal">
              <span className="text-[10px] font-bold text-text-muted uppercase">Renewing School</span>
              <p className="text-sm font-bold text-text-primary mt-0.5">{renewSchoolItem.name}</p>
              <p className="text-[10px] text-text-muted mt-1 font-mono">Current Plan: {renewSchoolItem.plan} &bull; Expired: {renewSchoolItem.subscriptionEnd}</p>
            </div>

            <form onSubmit={handleRenewSubmit} className="space-y-4 text-xs font-semibold text-text-secondary">
              
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase text-text-secondary">Select Plan Template</label>
                <select
                  value={renewFormData.planId}
                  onChange={(e) => handlePlanChange(e.target.value)}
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
                <span>Renew License Now</span>
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default SuperAdminDashboard;
