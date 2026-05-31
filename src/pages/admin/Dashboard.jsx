import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  AreaChart, 
  Area, 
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
  Users, 
  ClipboardList, 
  CreditCard, 
  AlertCircle, 
  UserCheck, 
  Send,
  Plus,
  ArrowRight,
  X
} from 'lucide-react';
import { useSchoolStore } from '../../store/schoolStore';
import { useNotificationStore } from '../../store/notificationStore';
import { useAuthStore } from '../../store/authStore';
import { mockDb } from '../../services/mockDb';
import PageHeader from '../../components/ui/PageHeader';
import StatCard from '../../components/ui/StatCard';
import StatusBadge from '../../components/shared/StatusBadge';
import { formatINR } from '../../lib/utils';
import { toast } from 'react-hot-toast';

export const AdminDashboard = () => {
  const { user } = useAuthStore();
  const { isModuleEnabled } = useSchoolStore();
  const isNotifEnabled = user ? isModuleEnabled(user.schoolId, "Notifications") : true;

  const { notifications, addNotification } = useNotificationStore();
  const students = mockDb.getStudents();
  const admissions = mockDb.getAdmissions();

  // Modal quick notification state
  const [quickNotifOpen, setQuickNotifOpen] = useState(false);
  const [notifData, setNotifData] = useState({
    title: "",
    message: "",
    priority: "Normal",
    target: "All"
  });

  // Calculate stats from persisted Mock Database
  const totalStudents = students.length;
  
  // Present today logic: 92% average
  const presentTodayPct = 92.4;

  // Fees collections sums
  const feesCollectedThisMonth = 46500;
  const pendingFeeDues = 31000;

  // Pending admissions applications count
  const pendingAdmissions = admissions.filter(a => a.status === 'Under Review' || a.status === 'Applications').length;

  const activeTeachersCount = 8; // Assumed fixed size from assignments

  // 6 Months collections vs target area chart
  const feeAnalyticsData = [
    { month: 'Dec 25', Collected: 22000, Target: 25000 },
    { month: 'Jan 26', Collected: 38000, Target: 30000 },
    { month: 'Feb 26', Collected: 25000, Target: 28000 },
    { month: 'Mar 26', Collected: 55000, Target: 45000 },
    { month: 'Apr 26', Collected: 41000, Target: 40000 },
    { month: 'May 26', Collected: 46500, Target: 50000 },
  ];

  // Donut chart - Attendance by class
  const classAttendanceData = [
    { name: 'Class 8', value: 92, color: '#1E3A5F' },
    { name: 'Class 9', value: 89, color: '#2D5A8E' },
    { name: 'Class 10', value: 95, color: '#10B981' },
    { name: 'Class 11', value: 91, color: '#F59E0B' },
    { name: 'Class 12', value: 94, color: '#7C3AED' },
  ];

  const handleQuickNotifSubmit = (e) => {
    e.preventDefault();
    if (!notifData.title || !notifData.message) {
      toast.error("Please enter a title and message.");
      return;
    }

    addNotification({
      ...notifData,
      schoolId: "greenvalley",
      category: "General"
    });

    toast.success("Broadcast announcement published!");
    setQuickNotifOpen(false);
    setNotifData({
      title: "",
      message: "",
      priority: "Normal",
      target: "All"
    });
  };

  return (
    <div className="space-y-6 page-transition">
      <PageHeader 
        title="School Admin Console" 
        description="Oversee real-time academic registrations, evaluate collection ledgers, audit attendance ratios, and broadcast notifications."
        breadcrumbs={[{ label: "School Admin", path: null }, { label: "Overview", path: null }]}
      />

      {/* Interactive 6 click-through Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-5 select-none">
        <StatCard 
          title="Total Students" 
          value={totalStudents}
          icon={Users}
          color="primary"
          href="/admin/students"
        />
        <StatCard 
          title="Present Today" 
          value={`${presentTodayPct}%`}
          icon={ClipboardList}
          color="success"
          href="/admin/attendance"
        />
        <StatCard 
          title="Fees This Month" 
          value={formatINR(feesCollectedThisMonth)}
          icon={CreditCard}
          color="success"
          href="/admin/fees"
        />
        <StatCard 
          title="Pending Fees" 
          value={formatINR(pendingFeeDues)}
          icon={AlertCircle}
          color="danger"
          href="/admin/fees?tab=pending"
        />
        <StatCard 
          title="Pending Adm." 
          value={pendingAdmissions}
          icon={UserCheck}
          color="accent"
          href="/admin/admissions"
        />
        <StatCard 
          title="Active Teachers" 
          value={activeTeachersCount}
          icon={Users}
          color="primary"
          href="/admin/teachers"
        />
      </div>

      {/* Row 2: Recharts Analytics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 select-none">
        
        {/* Area chart: collections vs targets (60%) */}
        <div className="lg:col-span-8 bg-white border border-border rounded-radius p-6 shadow-card space-y-4">
          <div>
            <h3 className="text-sm font-heading font-bold text-text-primary">Fee Target Analytics</h3>
            <p className="text-xs text-text-secondary">Fee collections matched against targeted billing streams over the last 6 months.</p>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={feeAnalyticsData}>
                <defs>
                  <linearGradient id="colorCollected" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1E3A5F" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#1E3A5F" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorTarget" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#F59E0B" stopOpacity={0}/>
                  </linearGradient>
                </defs>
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
                />
                <Area type="monotone" dataKey="Collected" stroke="#1E3A5F" fillOpacity={1} fill="url(#colorCollected)" strokeWidth={2} />
                <Area type="monotone" dataKey="Target" stroke="#F59E0B" fillOpacity={1} fill="url(#colorTarget)" strokeWidth={1.5} strokeDasharray="4 4" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Donut chart: class attendance (40%) */}
        <div className="lg:col-span-4 bg-white border border-border rounded-radius p-6 shadow-card space-y-4 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-heading font-bold text-text-primary">Attendance Distribution</h3>
            <p className="text-xs text-text-secondary">Average attendance rates classified across active academic divisions.</p>
          </div>

          <div className="h-56 w-full relative flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={classAttendanceData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {classAttendanceData.map((entry, index) => (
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
              <span className="text-2xl font-heading font-bold text-text-primary">92.2%</span>
              <span className="text-[9px] text-text-secondary uppercase tracking-widest font-semibold">Total Ratio</span>
            </div>
          </div>

          <div className="flex justify-around items-center text-[10px] font-semibold text-text-secondary">
            {classAttendanceData.map((item, idx) => (
              <div key={idx} className="flex items-center space-x-1">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                <span>{item.name}</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Row 3: Bottom grid admissions & notifications feeds */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 select-none">
        
        {/* Recent admissions (60%) */}
        <div className="lg:col-span-8 bg-white border border-border rounded-radius p-6 shadow-card space-y-4">
          <div className="flex items-center justify-between border-b pb-3">
            <div>
              <h3 className="text-sm font-heading font-bold text-text-primary">Recent Enrollment Inquiries</h3>
              <p className="text-xs text-text-secondary">Track latest student applicants file entries.</p>
            </div>
            <Link to="/admin/admissions" className="text-xs text-primary hover:text-primary-light font-bold flex items-center space-x-1">
              <span>Go to Pipeline</span>
              <ArrowRight size={13} />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-semibold text-text-secondary">
              <thead>
                <tr className="text-text-muted bg-slate-50">
                  <th className="p-3">Applicant Name</th>
                  <th className="p-3">Class</th>
                  <th className="p-3">Applied Date</th>
                  <th className="p-3">Assigned Reviewer</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {admissions.slice(0, 5).map(adm => (
                  <tr key={adm.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="p-3 font-bold text-text-primary">{adm.name}</td>
                    <td className="p-3">{adm.appliedClass}</td>
                    <td className="p-3 font-mono">{adm.date}</td>
                    <td className="p-3">{adm.reviewer}</td>
                    <td className="p-3"><StatusBadge status={adm.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Quick notification broadcast (40%) */}
        <div className="lg:col-span-4 bg-white border border-border rounded-radius p-6 shadow-card space-y-4 flex flex-col justify-between">
          <div className="border-b pb-3 flex items-center justify-between">
            <h3 className="text-sm font-heading font-bold text-text-primary">Announcements Broadcaster</h3>
            {isNotifEnabled && (
              <button
                onClick={() => setQuickNotifOpen(true)}
                className="px-2.5 py-1 bg-slate-50 border hover:bg-slate-100 text-text-secondary text-[11px] font-bold rounded flex items-center space-x-1 focus:outline-none"
              >
                <Plus size={12} />
                <span>Compose Quick</span>
              </button>
            )}
          </div>

          {/* Current list feeds */}
          <div className="space-y-4 max-h-[220px] overflow-y-auto pr-1 flex-1 flex flex-col justify-center">
            {isNotifEnabled ? (
              notifications.slice(0, 3).map(notif => (
                <div key={notif.id} className="p-3 bg-slate-50 border rounded-radius-sm space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold border ${
                      notif.priority === 'Urgent' ? 'bg-red-50 text-danger border-red-100' :
                      'bg-slate-100 text-text-secondary'
                    }`}>
                      {notif.priority}
                    </span>
                    <span className="text-[10px] text-text-muted">{notif.timestamp}</span>
                  </div>
                  <h4 className="font-bold text-text-primary leading-tight truncate">{notif.title}</h4>
                  <p className="text-[10px] text-text-secondary leading-normal truncate">{notif.message}</p>
                </div>
              ))
            ) : (
              <div className="p-4 bg-amber-50/50 border border-amber-100 rounded text-center my-auto">
                <p className="text-[11px] font-bold text-amber-800 leading-relaxed">
                  the notification feature is stopped by super admin contact for resuming this services
                </p>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* QUICK NOTIFICATION MODAL */}
      {quickNotifOpen && (
        <div className="fixed inset-0 z-50 flex h-dvh items-start justify-center overflow-y-auto overscroll-contain p-4 py-6">
          <div onClick={() => setQuickNotifOpen(false)} className="fixed inset-0 bg-slate-900/30 backdrop-blur-sm" />
          <div className="relative bg-white w-full max-w-sm rounded-radius border border-border p-6 shadow-hover animate-modal-in z-10 space-y-4">
            
            <div className="flex items-center justify-between border-b pb-2">
              <h3 className="text-sm font-heading font-bold text-text-primary">Publish Announcement</h3>
              <button onClick={() => setQuickNotifOpen(false)} className="text-text-muted hover:text-text-primary focus:outline-none">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleQuickNotifSubmit} className="space-y-4 text-xs select-none">
              
              <div className="space-y-1">
                <label className="font-bold text-text-secondary">Recipient Target Group</label>
                <select
                  value={notifData.target}
                  onChange={(e) => setNotifData(prev => ({ ...prev, target: e.target.value }))}
                  className="w-full bg-slate-50 border p-2 rounded focus:outline-none focus:border-primary"
                >
                  <option value="All">All Boarding Members</option>
                  <option value="Teachers">Only Teachers</option>
                  <option value="All Staff">All Operational Staff</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-text-secondary">Announcement Title *</label>
                <input
                  type="text"
                  required
                  value={notifData.title}
                  onChange={(e) => setNotifData(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="e.g. CBSE Syllabus Registration"
                  className="w-full bg-slate-50 border p-2 rounded focus:outline-none focus:border-primary"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-text-secondary">Announcement Message *</label>
                <textarea
                  required
                  rows={4}
                  value={notifData.message}
                  onChange={(e) => setNotifData(prev => ({ ...prev, message: e.target.value }))}
                  placeholder="Draft announcement details here..."
                  className="w-full bg-slate-50 border p-2 rounded focus:outline-none focus:border-primary"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-text-secondary">Priority Level</label>
                  <select
                    value={notifData.priority}
                    onChange={(e) => setNotifData(prev => ({ ...prev, priority: e.target.value }))}
                    className="w-full bg-slate-50 border p-2 rounded focus:outline-none"
                  >
                    <option value="Normal">Normal</option>
                    <option value="Important">Important</option>
                    <option value="Urgent">Urgent</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full btn-primary py-2 text-xs flex items-center justify-center space-x-1.5"
              >
                <Send size={14} />
                <span>Broadcast Announcement</span>
              </button>

            </form>

          </div>
        </div>
      )}

    </div>
  );
};

export default AdminDashboard;
