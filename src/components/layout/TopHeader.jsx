import React, { useState, useRef, useEffect } from 'react';
import { Bell, LogOut, Search, User, Menu, X, ArrowRight, ShieldAlert } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useNotificationStore } from '../../store/notificationStore';
import { useSchoolStore } from '../../store/schoolStore';
import { getInitials } from '../../lib/utils';
import { useNavigate, Link } from 'react-router-dom';

export const TopHeader = ({ sidebarCollapsed, setSidebarCollapsed, mobileMenuOpen, setMobileMenuOpen, isStudent }) => {
  const { user, logout } = useAuthStore();
  const { notifications, markAllRead, markAsRead, getUnreadCount } = useNotificationStore();
  const { schools } = useSchoolStore();
  const navigate = useNavigate();

  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const notifRef = useRef(null);
  const profileRef = useRef(null);
  const searchRef = useRef(null);

  // Close dropdowns on outer click
  useEffect(() => {
    const handleOuterClick = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchTerm("");
      }
    };
    document.addEventListener('mousedown', handleOuterClick);
    return () => document.removeEventListener('mousedown', handleOuterClick);
  }, []);

  if (!user) return null;

  const school = schools.find(s => s.id === user.schoolId);
  const schoolName = user.role === 'super-admin' ? "EduManage Network" : (school ? school.name : "EduManage School");
  
  const unreadCount = getUnreadCount();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleMarkAllRead = () => {
    markAllRead();
    setNotifOpen(false);
  };

  const getNavLinks = () => {
    if (user.role === 'super-admin') {
      return [
        { label: 'Dashboard', path: '/super-admin/dashboard' },
        { label: 'Schools', path: '/super-admin/schools' },
        { label: 'Service Control', path: '/super-admin/service-control' },
        { label: 'Activity Logs', path: '/super-admin/activity-logs' },
        { label: 'Settings', path: '/super-admin/settings' },
      ];
    }
    if (user.role === 'admin') {
      return [
        { label: 'Dashboard', path: '/admin/dashboard' },
        { label: 'Students', path: '/admin/students' },
        { label: 'Classes & Sections', path: '/admin/classes' },
        { label: 'Teachers', path: '/admin/teachers' },
        { label: 'Admissions', path: '/admin/admissions' },
        { label: 'Fees & Billing', path: '/admin/fees' },
        { label: 'Attendance', path: '/admin/attendance' },
        { label: 'Results Board', path: '/admin/results' },
        { label: 'Admit Cards', path: '/admin/admit-cards' },
        { label: 'Notifications', path: '/admin/notifications' },
        { label: 'Credentials', path: '/admin/credentials' },
      ];
    }
    if (user.role === 'teacher') {
      return [
        { label: 'Dashboard', path: '/teacher/dashboard' },
        { label: 'My Classes', path: '/teacher/classes' },
        { label: 'Attendance', path: '/teacher/attendance' },
        { label: 'Marks Entry', path: '/teacher/marks' },
        { label: 'Students Directory', path: '/teacher/students' },
        { label: 'Notifications', path: '/teacher/notifications' },
      ];
    }
    return [
      { label: 'Dashboard', path: '/student/dashboard' },
      { label: 'My Profile', path: '/student/profile' },
      { label: 'Course Registr.', path: '/student/courses' },
      { label: 'Exam Results', path: '/student/results' },
      { label: 'Admit Card', path: '/student/admit-card' },
      { label: 'Fee Payments', path: '/student/fees' },
      { label: 'Attendance Heatmap', path: '/student/attendance' },
      { label: 'Inbox', path: '/student/notifications' },
    ];
  };

  const filteredPanels = searchTerm.trim() === "" ? [] : getNavLinks().filter(panel => 
    panel.label.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <header className="h-[70px] bg-white border-b border-border px-6 flex items-center justify-between sticky top-0 z-10 select-none">
      
      {/* Left items: Collapsible trigger + Title */}
      <div className="flex items-center space-x-4">
        {sidebarCollapsed && (
          <button
            onClick={() => setSidebarCollapsed(false)}
            className="p-1.5 rounded hover:bg-slate-100 text-text-secondary focus:outline-none transition-colors hidden md:block"
          >
            <Menu size={20} />
          </button>
        )}
        {!isStudent && (
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="p-1.5 rounded hover:bg-slate-100 text-text-secondary focus:outline-none transition-colors md:hidden"
          >
            <Menu size={20} />
          </button>
        )}
        <div>
          <h2 className="text-sm font-heading font-bold text-text-primary m-0 md:text-base leading-none">
            {schoolName}
          </h2>
          {user.role !== 'super-admin' && (
            <p className="text-[10px] text-text-secondary font-semibold uppercase tracking-wider mt-1 leading-none">
              Academic Term 2026-27
            </p>
          )}
        </div>
      </div>

      {/* Right items: Notifications bell + Avatar details */}
      <div className="flex items-center space-x-4">
        
        {/* Search panels */}
        <div className="relative hidden lg:block w-48 xl:w-64" ref={searchRef}>
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-text-muted">
            <Search size={15} />
          </div>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search panels..."
            className="w-full bg-slate-50 border border-border rounded-radius-sm pl-8 pr-3 py-1.5 text-xs text-text-primary placeholder:text-text-muted focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
          />
          {searchTerm.trim() !== "" && (
            <div className="absolute top-full left-0 right-0 mt-1.5 bg-white border border-border rounded-radius shadow-hover z-30 overflow-hidden py-1 max-h-64 overflow-y-auto">
              {filteredPanels.length === 0 ? (
                <div className="px-4 py-3 text-xs text-text-muted text-center">No panels found.</div>
              ) : (
                filteredPanels.map((panel, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setSearchTerm("");
                      navigate(panel.path);
                    }}
                    className="w-full text-left px-4 py-2 hover:bg-slate-50 transition-colors text-xs font-semibold text-text-primary border-b border-slate-50 last:border-0 flex items-center justify-between group"
                  >
                    <span>{panel.label}</span>
                    <ArrowRight size={13} className="text-text-muted group-hover:text-primary transition-colors" />
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        {/* Notifications Dropdown */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setNotifOpen(!notifOpen)}
            className="p-2 rounded-full hover:bg-slate-100 text-text-secondary hover:text-text-primary transition-all relative focus:outline-none"
          >
            <Bell size={20} />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-danger text-white rounded-full flex items-center justify-center text-[9px] font-black animate-pulse">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2.5 w-[330px] bg-white border border-border rounded-radius shadow-hover z-30 overflow-hidden animate-modal-in">
              <div className="px-4 py-3 border-b border-border bg-slate-50 flex items-center justify-between">
                <span className="text-xs font-bold text-text-primary font-heading">Recent Announcements</span>
                {unreadCount > 0 && (
                  <button 
                    onClick={handleMarkAllRead}
                    className="text-[10px] text-primary hover:text-primary-light font-bold focus:outline-none"
                  >
                    Mark all read
                  </button>
                )}
              </div>

              {/* Feed items list */}
              <div className="max-h-[280px] overflow-y-auto divide-y divide-border">
                {notifications.length === 0 ? (
                  <div className="p-6 text-center text-xs text-text-muted">
                    No announcements available.
                  </div>
                ) : (
                  notifications.map(notif => (
                    <div 
                      key={notif.id}
                      onClick={() => {
                        markAsRead(notif.id);
                        if (user.role === 'student') navigate('/student/notifications');
                      }}
                      className={`p-3.5 hover:bg-slate-50/50 transition-colors cursor-pointer text-xs space-y-1.5 ${notif.unread ? 'bg-blue-50/20' : ''}`}
                    >
                      <div className="flex items-center justify-between">
                        <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                          notif.priority === 'Urgent' ? 'bg-red-50 text-danger border border-red-100' :
                          notif.priority === 'Important' ? 'bg-amber-50 text-accent border border-amber-100' :
                          'bg-slate-100 text-slate-600'
                        }`}>
                          {notif.priority}
                        </span>
                        <span className="text-[10px] text-text-muted">{notif.timestamp}</span>
                      </div>
                      <h4 className="font-bold text-text-primary leading-tight truncate">{notif.title}</h4>
                      <p className="text-text-secondary leading-normal truncate">{notif.message}</p>
                    </div>
                  ))
                )}
              </div>

              {user.role === 'student' && (
                <Link 
                  to="/student/notifications"
                  onClick={() => setNotifOpen(false)}
                  className="px-4 py-2.5 border-t border-border bg-slate-50 hover:bg-slate-100 text-[11px] font-bold text-primary flex items-center justify-center space-x-1 transition-colors"
                >
                  <span>View All In Inbox</span>
                  <ArrowRight size={12} />
                </Link>
              )}
            </div>
          )}
        </div>

        {/* User Profile dropdown */}
        <div className="relative border-l border-border pl-4" ref={profileRef}>
          <button
            onClick={() => setProfileOpen(!profileOpen)}
            className="flex items-center space-x-2.5 hover:opacity-90 focus:outline-none transition-all"
          >
            <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center text-xs font-heading font-black">
              {getInitials(user.name)}
            </div>
            <div className="text-left hidden md:block select-none">
              <h4 className="text-xs font-bold text-text-primary leading-none truncate w-24 xl:w-32">{user.name}</h4>
              <span className="text-[9px] text-text-muted font-bold uppercase tracking-wider mt-1.5 block leading-none">{user.role.replace('-', ' ')}</span>
            </div>
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2.5 w-48 bg-white border border-border rounded-radius shadow-hover z-30 overflow-hidden animate-modal-in">
              <div className="px-4 py-3 bg-slate-50 border-b border-border">
                <p className="text-[10px] font-bold text-text-secondary leading-none uppercase tracking-wider">Demo User Account</p>
                <p className="text-xs text-text-primary font-bold truncate mt-1.5 leading-none">{user.email}</p>
              </div>

              <div className="p-1 divide-y divide-border">
                {user.role === 'student' && (
                  <button
                    onClick={() => { setProfileOpen(false); navigate('/student/profile'); }}
                    className="w-full flex items-center space-x-2.5 px-3 py-2 text-xs font-semibold text-text-secondary hover:text-text-primary hover:bg-slate-50 rounded transition-colors text-left"
                  >
                    <User size={15} />
                    <span>My Profile</span>
                  </button>
                )}

                <button
                  onClick={handleLogout}
                  className="w-full flex items-center space-x-2.5 px-3 py-2 text-xs font-bold text-danger hover:bg-red-50 rounded transition-colors text-left"
                >
                  <LogOut size={15} />
                  <span>Log Out</span>
                </button>
              </div>
            </div>
          )}
        </div>

      </div>

    </header>
  );
};

export default TopHeader;
