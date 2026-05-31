import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { 
  Home, 
  FileText, 
  CreditCard, 
  ClipboardList, 
  MoreHorizontal,
  User,
  BookOpen,
  Bell,
  X
} from 'lucide-react';
import { cn } from '../../lib/utils';

export const BottomNav = () => {
  const [showMoreMenu, setShowMoreMenu] = useState(false);

  return (
    <>
      <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-white border-t border-border flex items-center justify-around z-30 select-none pb-safe">
        
        <NavLink 
          to="/student/dashboard"
          onClick={() => setShowMoreMenu(false)}
          className={({ isActive }) => cn(
            "flex flex-col items-center justify-center space-y-1 text-slate-400 focus:outline-none w-14",
            isActive ? "text-purple-600 font-bold" : ""
          )}
        >
          <Home size={20} />
          <span className="text-[9px] uppercase tracking-wider font-semibold">Home</span>
        </NavLink>

        <NavLink 
          to="/student/results"
          onClick={() => setShowMoreMenu(false)}
          className={({ isActive }) => cn(
            "flex flex-col items-center justify-center space-y-1 text-slate-400 focus:outline-none w-14",
            isActive ? "text-purple-600 font-bold" : ""
          )}
        >
          <FileText size={20} />
          <span className="text-[9px] uppercase tracking-wider font-semibold">Results</span>
        </NavLink>

        <NavLink 
          to="/student/fees"
          onClick={() => setShowMoreMenu(false)}
          className={({ isActive }) => cn(
            "flex flex-col items-center justify-center space-y-1 text-slate-400 focus:outline-none w-14",
            isActive ? "text-purple-600 font-bold" : ""
          )}
        >
          <CreditCard size={20} />
          <span className="text-[9px] uppercase tracking-wider font-semibold">Fees</span>
        </NavLink>

        <NavLink 
          to="/student/attendance"
          onClick={() => setShowMoreMenu(false)}
          className={({ isActive }) => cn(
            "flex flex-col items-center justify-center space-y-1 text-slate-400 focus:outline-none w-14",
            isActive ? "text-purple-600 font-bold" : ""
          )}
        >
          <ClipboardList size={20} />
          <span className="text-[9px] uppercase tracking-wider font-semibold">Attend</span>
        </NavLink>

        <button 
          onClick={() => setShowMoreMenu(!showMoreMenu)}
          className={cn(
            "flex flex-col items-center justify-center space-y-1 text-slate-400 focus:outline-none w-14",
            showMoreMenu ? "text-purple-600 font-bold" : ""
          )}
        >
          <MoreHorizontal size={20} />
          <span className="text-[9px] uppercase tracking-wider font-semibold">More</span>
        </button>

      </nav>

      {/* Drawer Overlay for Mobile "More" actions */}
      {showMoreMenu && (
        <div className="md:hidden fixed inset-0 z-20 flex flex-col justify-end animate-fade-in select-none">
          {/* Backdrop */}
          <div 
            onClick={() => setShowMoreMenu(false)}
            className="absolute inset-0 bg-slate-900/20 backdrop-blur-[1px]" 
          />

          {/* Drawer content */}
          <div className="relative bg-white rounded-t-radius border-t border-border p-6 space-y-5 animate-slide-over-in z-30 max-h-[70vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-sm font-heading font-bold text-text-primary uppercase tracking-wider">Academic Portal Directory</h3>
              <button 
                onClick={() => setShowMoreMenu(false)}
                className="text-text-muted hover:text-text-primary p-1.5 focus:outline-none"
              >
                <X size={20} />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-4 py-2">
              <NavLink
                to="/student/profile"
                onClick={() => setShowMoreMenu(false)}
                className="flex flex-col items-center text-center p-3 hover:bg-slate-50 border border-slate-100 rounded-radius-sm space-y-2"
              >
                <div className="p-2.5 bg-purple-50 text-purple-600 rounded-full">
                  <User size={20} />
                </div>
                <span className="text-[10px] font-bold text-text-secondary leading-tight">My Profile</span>
              </NavLink>

              <NavLink
                to="/student/courses"
                onClick={() => setShowMoreMenu(false)}
                className="flex flex-col items-center text-center p-3 hover:bg-slate-50 border border-slate-100 rounded-radius-sm space-y-2"
              >
                <div className="p-2.5 bg-purple-50 text-purple-600 rounded-full">
                  <BookOpen size={20} />
                </div>
                <span className="text-[10px] font-bold text-text-secondary leading-tight">Register Courses</span>
              </NavLink>

              <NavLink
                to="/student/notifications"
                onClick={() => setShowMoreMenu(false)}
                className="flex flex-col items-center text-center p-3 hover:bg-slate-50 border border-slate-100 rounded-radius-sm space-y-2"
              >
                <div className="p-2.5 bg-purple-50 text-purple-600 rounded-full">
                  <Bell size={20} />
                </div>
                <span className="text-[10px] font-bold text-text-secondary leading-tight">Announcements</span>
              </NavLink>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default BottomNav;
