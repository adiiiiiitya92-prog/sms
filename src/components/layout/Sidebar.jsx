import React, { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { useSchoolStore } from '../../store/schoolStore';
import { 
  LayoutDashboard, 
  School, 
  Sliders, 
  Activity, 
  Settings, 
  GraduationCap, 
  Calendar, 
  BookOpen, 
  Clock, 
  Users, 
  UserSquare, 
  FileCheck, 
  CreditCard, 
  ClipboardList, 
  FileText, 
  BookMarked, 
  Bell, 
  Megaphone,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Menu,
  Award
} from 'lucide-react';
import { cn, getInitials } from '../../lib/utils';

export const Sidebar = ({ isCollapsed, setIsCollapsed, mobileMenuOpen, setMobileMenuOpen, isStudent }) => {
  const { user, logout } = useAuthStore();
  const { schools } = useSchoolStore();
  const navigate = useNavigate();

  if (!user) return null;

  const currentSchool = schools.find(s => s.id === user.schoolId);
  const schoolName = user.role === 'super-admin' ? "Super Admin Portal" : (currentSchool ? currentSchool.name : "EduManage School");

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  // Icon mapping helper
  const renderIcon = (iconName, size = 18) => {
    const icons = {
      dashboard: <LayoutDashboard size={size} />,
      schools: <School size={size} />,
      plans: <Award size={size} />,
      services: <Sliders size={size} />,
      activity: <Activity size={size} />,
      settings: <Settings size={size} />,
      students: <GraduationCap size={size} />,
      classes: <Calendar size={size} />,
      courses: <BookOpen size={size} />,
      timetable: <Clock size={size} />,
      teachers: <Users size={size} />,
      directory: <UserSquare size={size} />,
      admissions: <FileCheck size={size} />,
      fees: <CreditCard size={size} />,
      attendance: <ClipboardList size={size} />,
      results: <FileText size={size} />,
      admitcards: <BookMarked size={size} />,
      notifications: <Bell size={size} />,
      announcements: <Megaphone size={size} />,
    };
    return icons[iconName] || <Settings size={size} />;
  };

  // Nav Configurations based on role
  const getNavLinks = () => {
    if (user.role === 'super-admin') {
      return [
        { type: 'item', label: 'Dashboard', path: '/super-admin/dashboard', icon: 'dashboard' },
        { type: 'item', label: 'Schools', path: '/super-admin/schools', icon: 'schools' },
        { type: 'item', label: 'Plan Templates', path: '/super-admin/plans', icon: 'plans' },
        { type: 'item', label: 'Service Control', path: '/super-admin/service-control', icon: 'services' },
        { type: 'item', label: 'Activity Logs', path: '/super-admin/activity-logs', icon: 'activity' },
        { type: 'item', label: 'Settings', path: '/super-admin/settings', icon: 'settings' },
      ];
    }

    if (user.role === 'admin') {
      return [
        { type: 'heading', label: 'Overview' },
        { type: 'item', label: 'Dashboard', path: '/admin/dashboard', icon: 'dashboard' },
        
        { type: 'heading', label: 'Academic' },
        { type: 'item', label: 'Students', path: '/admin/students', icon: 'students' },
        { type: 'item', label: 'Classes & Sections', path: '/admin/classes', icon: 'classes' },
        
        { type: 'heading', label: 'Staff' },
        { type: 'item', label: 'Teachers', path: '/admin/teachers', icon: 'teachers' },
        
        { type: 'heading', label: 'Operations' },
        { type: 'item', label: 'Admissions', path: '/admin/admissions', icon: 'admissions' },
        { type: 'item', label: 'Fees & Billing', path: '/admin/fees', icon: 'fees' },
        { type: 'item', label: 'Attendance', path: '/admin/attendance', icon: 'attendance' },
        { type: 'item', label: 'Results Board', path: '/admin/results', icon: 'results' },
        { type: 'item', label: 'Admit Cards', path: '/admin/admit-cards', icon: 'admitcards' },
        
        { type: 'heading', label: 'Communication' },
        { type: 'item', label: 'Notifications', path: '/admin/notifications', icon: 'notifications' },

        { type: 'heading', label: 'Settings' },
        { type: 'item', label: 'Credentials', path: '/admin/credentials', icon: 'settings' },
      ];
    }

    if (user.role === 'teacher') {
      return [
        { type: 'item', label: 'Dashboard', path: '/teacher/dashboard', icon: 'dashboard' },
        { type: 'item', label: 'My Classes', path: '/teacher/classes', icon: 'classes' },
        { type: 'item', label: 'Attendance', path: '/teacher/attendance', icon: 'attendance' },
        { type: 'item', label: 'Marks Entry', path: '/teacher/marks', icon: 'results' },
        { type: 'item', label: 'Students Directory', path: '/teacher/students', icon: 'students' },
        { type: 'item', label: 'Notifications', path: '/teacher/notifications', icon: 'notifications' },
      ];
    }

    // Student Links
    return [
      { type: 'item', label: 'Dashboard', path: '/student/dashboard', icon: 'dashboard' },
      { type: 'item', label: 'My Profile', path: '/student/profile', icon: 'students' },
      { type: 'item', label: 'Course Registr.', path: '/student/courses', icon: 'courses' },
      { type: 'item', label: 'Exam Results', path: '/student/results', icon: 'results' },
      { type: 'item', label: 'Admit Card', path: '/student/admit-card', icon: 'admitcards' },
      { type: 'item', label: 'Fee Payments', path: '/student/fees', icon: 'fees' },
      { type: 'item', label: 'Attendance Heatmap', path: '/student/attendance', icon: 'attendance' },
      { type: 'item', label: 'Inbox', path: '/student/notifications', icon: 'notifications' },
    ];
  };

  const navLinks = getNavLinks();

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileMenuOpen && !isStudent && (
        <div 
          className="fixed inset-0 bg-slate-900/50 z-30 md:hidden backdrop-blur-sm transition-opacity" 
          onClick={() => setMobileMenuOpen?.(false)}
        />
      )}
      <aside className={cn(
        "flex flex-col bg-bg-sidebar text-slate-100 h-screen transition-all duration-300 z-40 flex-shrink-0 select-none shadow-card",
        "fixed md:sticky top-0",
        mobileMenuOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0",
        isCollapsed ? "w-[260px] md:w-[76px]" : "w-[260px]",
        isStudent ? "hidden md:flex" : "flex"
      )}>
      
      {/* Sidebar Header / Brand Logo area */}
      <div className="h-[70px] border-b border-white/10 px-5 flex items-center justify-between">
        {!isCollapsed && (
          <Link to="/" className="flex items-center space-x-2.5">
            <div className="w-8 h-8 bg-accent rounded-radius-sm flex items-center justify-center text-primary font-heading font-black text-lg">
              E
            </div>
            <span className="font-heading text-lg font-bold tracking-tight text-white">EduManage</span>
          </Link>
        )}
        {isCollapsed && (
          <div className="mx-auto w-8 h-8 bg-accent rounded-radius-sm flex items-center justify-center text-primary font-heading font-black text-lg">
            E
          </div>
        )}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className={cn(
            "p-1 rounded hover:bg-white/10 text-white/70 hover:text-white transition-colors focus:outline-none",
            isCollapsed && "hidden"
          )}
        >
          <ChevronLeft size={18} />
        </button>
      </div>

      {/* Navigation Group items list */}
      <div className="flex-1 overflow-y-auto py-6 px-3.5 space-y-1.5 scroll-smooth">
        {navLinks.map((item, idx) => {
          if (item.type === 'heading') {
            return !isCollapsed ? (
              <h5 key={`head-${idx}`} className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-3.5 pt-4 pb-1 select-none">
                {item.label}
              </h5>
            ) : <div key={`divider-${idx}`} className="h-[1px] bg-white/5 my-3" />;
          }

          return (
            <NavLink
              key={`link-${idx}`}
              to={item.path}
              onClick={() => setMobileMenuOpen?.(false)}
              className={({ isActive }) => cn(
                "sidebar-nav-item flex items-center space-x-3.5 px-3.5 py-3 rounded-radius-sm text-xs font-semibold tracking-wide transition-all select-none hover:bg-white/5 hover:text-white group",
                isActive ? "active bg-white/10 text-white" : "text-slate-300"
              )}
            >
              <div className="flex-shrink-0 group-hover:scale-105 transition-transform duration-200">
                {renderIcon(item.icon, 18)}
              </div>
              {!isCollapsed && (
                <span className="truncate">{item.label}</span>
              )}
            </NavLink>
          );
        })}
      </div>

      {/* User profile card bottom summary */}
      <div className="border-t border-white/10 p-4 space-y-3 bg-primary/20">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-full bg-accent/90 text-primary border border-accent/20 flex items-center justify-center text-xs font-heading font-black flex-shrink-0">
            {getInitials(user.name)}
          </div>
          {!isCollapsed && (
            <div className="truncate flex-1">
              <h4 className="text-xs font-bold text-white leading-normal truncate">{user.name}</h4>
              <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider leading-none truncate">{user.role.replace('-', ' ')}</p>
            </div>
          )}
          {!isCollapsed && (
            <button
              onClick={handleLogout}
              title="Logout"
              className="p-1 rounded hover:bg-white/10 text-slate-400 hover:text-white transition-colors focus:outline-none"
            >
              <LogOut size={16} />
            </button>
          )}
        </div>
        {isCollapsed && (
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center py-2 rounded hover:bg-white/10 text-slate-400 hover:text-white transition-colors focus:outline-none"
          >
            <LogOut size={16} />
          </button>
        )}
      </div>

      </aside>
    </>
  );
};

export default Sidebar;
