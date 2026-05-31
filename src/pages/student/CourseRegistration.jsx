import React, { useState, useEffect } from 'react';
import { BookOpen, Check, HelpCircle, Loader2, AlertCircle, Clock } from 'lucide-react';
import { mockDb } from '../../services/mockDb';
import PageHeader from '../../components/ui/PageHeader';
import ConfirmDialog from '../../components/shared/ConfirmDialog';
import { toast } from 'react-hot-toast';
import { cn } from '../../lib/utils';

export const StudentCourseRegistration = () => {
  const [courses, setCourses] = useState(mockDb.getCourses());

  // Countdown timer state: 2 days, 4 hours remaining
  const [timeLeft, setTimeLeft] = useState(187200); // seconds

  // Confirmation state
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [registering, setRegistering] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatCountdown = (secs) => {
    const d = Math.floor(secs / (3600 * 24));
    const h = Math.floor((secs % (3600 * 24)) / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    return `${d}d ${h}h ${m}m ${s}s`;
  };

  const handleRegisterClick = (course) => {
    setSelectedCourse(course);
    setConfirmOpen(true);
  };

  const executeRegistration = () => {
    if (!selectedCourse) return;
    setRegistering(true);
    setTimeout(() => {
      // Toggle registration state
      const updated = courses.map(c => {
        if (c.id === selectedCourse.id) {
          return {
            ...c,
            registered: true,
            available: c.available - 1
          };
        }
        return c;
      });
      mockDb.saveCourses(updated);
      setCourses(updated);
      setRegistering(false);
      setConfirmOpen(false);
      toast.success(`Successfully enrolled in ${selectedCourse.name}!`);
    }, 800);
  };

  // Split courses
  const registeredCourses = courses.filter(c => c.registered);
  const availableCourses = courses.filter(c => !c.registered);

  return (
    <div className="space-y-6 page-transition w-full mx-auto pb-20 md:pb-6 select-none text-xs font-semibold text-text-secondary animate-fade-in">
      <PageHeader
        title="Elective Registration Desk"
        description="Select available syllabus courses electives, review seat allocations, and register details."
        breadcrumbs={[{ label: "Student", path: "/student/dashboard" }, { label: "Course Registration", path: null }]}
      />

      {/* Countdown Timer Alert Banner */}
      <div className="p-4 bg-purple-50 border border-purple-200 rounded-radius flex items-center justify-between gap-4">
        <div className="flex items-center space-x-3 text-purple-700">
          <Clock size={18} className="animate-pulse" />
          <div>
            <h4 className="font-bold text-text-primary text-xs leading-none">Registration window is active</h4>
            <p className="text-[10px] text-purple-600 mt-1 leading-none font-medium">Select subjects before seat capacity expirations.</p>
          </div>
        </div>
        
        <span className="font-mono text-purple-700 font-bold bg-white border border-purple-200 px-3 py-1 rounded-sm text-[10px]">
          Closes in: {formatCountdown(timeLeft)}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Accordion / Available courses (60%) */}
        <div className="lg:col-span-8 bg-white border border-border rounded-radius p-6 shadow-card space-y-4">
          <div className="border-b pb-2">
            <h3 className="text-sm font-heading font-bold text-text-primary">Available Electives Catalog</h3>
            <p className="text-xs text-text-secondary">Click register to enroll in secondary educational divisions.</p>
          </div>

          <div className="space-y-4">
            {availableCourses.length === 0 ? (
              <div className="py-8 text-center text-text-muted">All electives selected. Check listing below.</div>
            ) : (
              availableCourses.map(course => (
                <div key={course.id} className="p-4 border rounded bg-slate-50 flex items-start justify-between gap-4">
                  <div className="space-y-1.5 flex-1 pr-4">
                    <h4 className="font-bold text-text-primary text-xs font-heading leading-tight">{course.name}</h4>
                    <p className="text-[10px] text-text-secondary leading-normal">{course.desc}</p>
                    <div className="flex items-center space-x-3 text-[9px] text-text-muted font-bold pt-1">
                      <span>Teacher: <span className="text-text-primary">{course.teacher}</span></span>
                      <span>&bull;</span>
                      <span>Schedule: <span className="text-text-primary">{course.schedule}</span></span>
                    </div>
                  </div>

                  <div className="text-right space-y-2 flex-shrink-0">
                    <p className="text-[9px] font-bold text-text-muted">Seats: <span className="text-purple-600 font-mono">{course.available} / {course.seats}</span></p>
                    <button
                      onClick={() => handleRegisterClick(course)}
                      className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded text-[10px] font-bold tracking-wider uppercase focus:outline-none transition-colors active:scale-95"
                    >
                      Register
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* My Registered courses (40%) */}
        <div className="lg:col-span-4 bg-white border border-border rounded-radius p-6 shadow-card space-y-4 h-max">
          <div className="border-b pb-2">
            <h3 className="text-sm font-heading font-bold text-text-primary">My Registered Electives</h3>
            <p className="text-xs text-text-secondary">Enrolled secondary curriculum divisions.</p>
          </div>

          <div className="space-y-3">
            {registeredCourses.length === 0 ? (
              <div className="py-8 text-center text-text-muted border border-dashed rounded text-[10px]">No active registrations.</div>
            ) : (
              registeredCourses.map(course => (
                <div key={course.id} className="p-3.5 border border-purple-200 bg-purple-50/20 rounded flex items-center justify-between gap-4">
                  <div className="space-y-1 truncate">
                    <h4 className="font-bold text-text-primary leading-tight truncate">{course.name}</h4>
                    <p className="text-[10px] text-text-secondary truncate">{course.teacher}</p>
                  </div>
                  
                  <span className="p-1 bg-purple-100 text-purple-600 rounded-full flex-shrink-0">
                    <Check size={14} />
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

      {/* CONFIRMATION DIALOG */}
      <ConfirmDialog
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={executeRegistration}
        title="Confirm course enrollment?"
        description={`Are you sure you want to register for ${selectedCourse?.name}? This allocates one elective seat in Green Valley databases.`}
        confirmText="Confirm Enrollment"
      />

    </div>
  );
};

export default StudentCourseRegistration;
