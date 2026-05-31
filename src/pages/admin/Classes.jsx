import React, { useState } from 'react';
import { 
  Calendar, 
  Users, 
  User, 
  Plus, 
  Trash2, 
  ChevronRight, 
  CheckCircle,
  PlusCircle,
  Edit,
  AlertTriangle
} from 'lucide-react';
import { mockDb } from '../../services/mockDb';
import PageHeader from '../../components/ui/PageHeader';
import { toast } from 'react-hot-toast';
import { cn } from '../../lib/utils';

export const AdminClasses = () => {
  const [classes, setClasses] = useState(mockDb.getClasses());
  const students = mockDb.getStudents();

  // Selected Class details switch: null (show grid) or class object
  const [selectedClassDetail, setSelectedClassDetail] = useState(null);

  // Buffer state to add section
  const [newSectionName, setNewSectionName] = useState("");

  // CRUD Modals state
  const [classModalOpen, setClassModalOpen] = useState(false);
  const [editingClass, setEditingClass] = useState(null);
  const [formName, setFormName] = useState("");
  const [formSupervisor, setFormSupervisor] = useState("");
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(null);

  const openAddClass = () => {
    setEditingClass(null);
    setFormName("");
    setFormSupervisor("");
    setClassModalOpen(true);
  };

  const openEditClass = (e, cls) => {
    e.stopPropagation();
    setEditingClass(cls);
    setFormName(cls.name);
    setFormSupervisor(cls.teacherName);
    setClassModalOpen(true);
  };

  const handleSaveClass = (e) => {
    e.preventDefault();
    if (!formName.trim() || !formSupervisor.trim()) {
      toast.error("Please fill all required fields.");
      return;
    }

    let updatedClasses;
    if (editingClass) {
      updatedClasses = classes.map(c => 
        c.id === editingClass.id 
          ? { ...c, name: formName, teacherName: formSupervisor }
          : c
      );
      toast.success("Class updated successfully.");
    } else {
      const newClass = {
        id: `c-${Date.now()}`,
        name: formName,
        sections: [],
        studentsCount: 0,
        teacherName: formSupervisor,
        teacherId: `t-${Date.now()}` // mock
      };
      updatedClasses = [...classes, newClass];
      toast.success("Class created successfully.");
    }

    mockDb.saveClasses(updatedClasses);
    setClasses(updatedClasses);
    setClassModalOpen(false);
  };

  const openDeleteConfirm = (e, cls) => {
    e.stopPropagation();
    setDeleteConfirmOpen(cls);
  };

  const handleDeleteClass = () => {
    if (!deleteConfirmOpen) return;
    const updatedClasses = classes.filter(c => c.id !== deleteConfirmOpen.id);
    mockDb.saveClasses(updatedClasses);
    setClasses(updatedClasses);
    toast.success(`Class ${deleteConfirmOpen.name} deleted.`);
    setDeleteConfirmOpen(null);
  };

  const handleClassClick = (cls) => {
    // Dynamically query student counts in database
    const classStudents = students.filter(s => s.class === cls.name);
    setSelectedClassDetail({
      ...cls,
      studentList: classStudents
    });
  };

  const handleAddSection = () => {
    if (!newSectionName.trim()) {
      toast.error("Please enter a section letter.");
      return;
    }

    const upperSec = newSectionName.trim().toUpperCase();
    if (selectedClassDetail.sections.includes(upperSec)) {
      toast.error("Section already exists.");
      return;
    }

    const updatedSections = [...selectedClassDetail.sections, upperSec];
    const updatedClasses = classes.map(c => {
      if (c.id === selectedClassDetail.id) {
        return {
          ...c,
          sections: updatedSections,
          studentsCount: c.studentsCount + 12 // Assumed section buffer
        };
      }
      return c;
    });

    mockDb.saveClasses(updatedClasses);
    setClasses(updatedClasses);
    setSelectedClassDetail(prev => ({
      ...prev,
      sections: updatedSections
    }));

    toast.success(`Section ${upperSec} created!`);
    setNewSectionName("");
  };

  const handleRemoveSection = (sec) => {
    const updatedSections = selectedClassDetail.sections.filter(s => s !== sec);
    const updatedClasses = classes.map(c => {
      if (c.id === selectedClassDetail.id) {
        return {
          ...c,
          sections: updatedSections
        };
      }
      return c;
    });

    mockDb.saveClasses(updatedClasses);
    setClasses(updatedClasses);
    setSelectedClassDetail(prev => ({
      ...prev,
      sections: updatedSections
    }));

    toast.error(`Section ${sec} removed.`);
  };

  return (
    <div className="space-y-6 page-transition">
      
      {/* CASE A: CLASS DETAILED INTERACTIVE PANEL PAGE */}
      {selectedClassDetail ? (
        <div className="space-y-6 animate-fade-in-up">
          <div className="bg-white border border-border rounded-radius p-5 flex items-center justify-between select-none">
            <div className="space-y-1">
              <h2 className="text-base font-heading font-bold text-text-primary">Division Management: {selectedClassDetail.name}</h2>
              <p className="text-[10px] text-text-secondary">Supervisor: {selectedClassDetail.teacherName}</p>
            </div>
            <button
              onClick={() => setSelectedClassDetail(null)}
              className="btn-secondary py-1.5 px-3 text-xs"
            >
              Back to Classes Grid
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Left section editor (40%) */}
            <div className="lg:col-span-4 bg-white border border-border rounded-radius p-6 shadow-card space-y-6 select-none text-xs font-semibold text-text-secondary">
              <h3 className="text-sm font-heading font-bold text-text-primary border-b pb-1.5 uppercase tracking-wider">Configure Sections</h3>
              
              {/* Add section */}
              <div className="space-y-2">
                <label className="text-[9px] font-bold text-text-muted uppercase">Add Section Code</label>
                <div className="flex items-center space-x-2">
                  <input
                    type="text"
                    value={newSectionName}
                    onChange={(e) => setNewSectionName(e.target.value)}
                    placeholder="e.g. C"
                    maxLength={2}
                    className="bg-slate-50 border rounded p-2 focus:outline-none w-20 text-center font-bold"
                  />
                  <button
                    onClick={handleAddSection}
                    className="btn-primary py-2 text-xs flex items-center space-x-1"
                  >
                    <PlusCircle size={14} />
                    <span>Create Section</span>
                  </button>
                </div>
              </div>

              {/* Sections list */}
              <div className="space-y-3 pt-2">
                <p className="text-[9px] font-bold text-text-muted uppercase">Active Division Sections</p>
                {selectedClassDetail.sections.map(sec => (
                  <div key={sec} className="flex items-center justify-between p-3 border rounded bg-slate-50">
                    <span className="font-bold text-text-primary font-heading text-xs">Section {sec}</span>
                    <button
                      onClick={() => handleRemoveSection(sec)}
                      className="p-1 text-danger hover:bg-red-50 rounded"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Right student directory table list (80%) */}
            <div className="lg:col-span-8 bg-white border border-border rounded-radius p-6 shadow-card space-y-4 select-none">
              <h3 className="text-sm font-heading font-bold text-text-primary border-b pb-1.5 uppercase tracking-wider">Enrolled roster students</h3>
              
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-semibold text-text-secondary">
                  <thead>
                    <tr className="text-text-muted bg-slate-50">
                      <th className="p-3">Student Name</th>
                      <th className="p-3">Roll No</th>
                      <th className="p-3">Section</th>
                      <th className="p-3">Parent contact</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {selectedClassDetail.studentList?.length === 0 ? (
                      <tr><td colSpan={4} className="p-6 text-center text-text-muted">No student records enrolled.</td></tr>
                    ) : (
                      selectedClassDetail.studentList?.map(s => (
                        <tr key={s.id} className="hover:bg-slate-50/50">
                          <td className="p-3 font-bold text-text-primary">{s.name}</td>
                          <td className="p-3 font-mono">{s.rollNo}</td>
                          <td className="p-3 font-bold">Section {s.section}</td>
                          <td className="p-3 font-mono">{s.parentContact}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        </div>
      ) : (
        /* CASE B: CLASSES CARDS GRID */
        <>
          <PageHeader
            title="Classes & Divisions"
            description="Audit academic class cohorts, view teacher supervisors assignments, and manage section divisions."
            breadcrumbs={[{ label: "School Admin", path: "/admin/dashboard" }, { label: "Classes", path: null }]}
          >
            <button onClick={openAddClass} className="btn-primary py-2 px-4 text-xs flex items-center space-x-1.5">
              <Plus size={14} />
              <span>Create Class</span>
            </button>
          </PageHeader>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 select-none">
            {classes.map(cls => {
              // Dynamically count students enrolled
              const classStuds = students.filter(s => s.class === cls.name);
              
              return (
                <div
                  key={cls.id}
                  onClick={() => handleClassClick(cls)}
                  className="interactive-card p-6 cursor-pointer space-y-4 hover:border-primary/20 hover:scale-[1.01] transition-all relative overflow-hidden group"
                >
                  <div className="absolute top-0 left-0 right-0 h-[3px] bg-primary" />
                  
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <h3 className="text-base font-heading font-black text-text-primary group-hover:text-primary transition-colors">{cls.name}</h3>
                      <p className="text-[10px] text-text-secondary font-bold uppercase tracking-wider">Green Valley Division</p>
                    </div>
                    
                    <div className="flex items-center space-x-1">
                      <button 
                        onClick={(e) => openEditClass(e, cls)}
                        className="p-2 text-text-muted hover:text-primary hover:bg-blue-50 rounded-radius-sm transition-colors"
                      >
                        <Edit size={16} />
                      </button>
                      <button 
                        onClick={(e) => openDeleteConfirm(e, cls)}
                        className="p-2 text-text-muted hover:text-danger hover:bg-red-50 rounded-radius-sm transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs font-semibold text-text-secondary pt-2">
                    <div className="space-y-0.5">
                      <span className="text-[9px] text-text-muted uppercase font-bold">Students size</span>
                      <p className="text-sm font-heading font-black text-text-primary">{classStuds.length} rostered</p>
                    </div>

                    <div className="space-y-0.5">
                      <span className="text-[9px] text-text-muted uppercase font-bold">Active sections</span>
                      <p className="text-sm font-heading font-black text-text-primary">{cls.sections.join(', ')}</p>
                    </div>
                  </div>

                  <div className="border-t pt-3 flex items-center space-x-2 text-[11px] font-semibold text-text-secondary truncate">
                    <User size={13} className="text-text-muted" />
                    <span>Supervisor: <span className="font-bold text-text-primary">{cls.teacherName}</span></span>
                  </div>

                </div>
              );
            })}
          </div>
        </>
      )}

      {/* ADD / EDIT CLASS MODAL */}
      {classModalOpen && (
        <div className="fixed inset-0 z-50 flex h-dvh items-start justify-center overflow-y-auto overscroll-contain p-4 py-6">
          <div className="fixed inset-0 bg-slate-900/30 backdrop-blur-sm animate-fade-in" onClick={() => setClassModalOpen(false)} />
          <div className="relative bg-white w-full max-w-sm rounded-radius border border-border shadow-hover animate-modal-in z-10">
            <div className="p-5 border-b border-border bg-slate-50 rounded-t-radius">
              <h3 className="text-sm font-heading font-bold text-text-primary">
                {editingClass ? 'Edit Class Details' : 'Create New Class'}
              </h3>
            </div>
            <form onSubmit={handleSaveClass} className="p-5 space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-text-secondary uppercase tracking-wider">Class Name</label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={e => setFormName(e.target.value)}
                  placeholder="e.g. Class 11"
                  className="w-full text-sm px-3.5 py-2.5 bg-slate-50 border border-border rounded-radius-sm focus:outline-none focus:border-primary transition-all"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-text-secondary uppercase tracking-wider">Supervisor Name</label>
                <input
                  type="text"
                  required
                  value={formSupervisor}
                  onChange={e => setFormSupervisor(e.target.value)}
                  placeholder="e.g. Mrs. Sunita Roy"
                  className="w-full text-sm px-3.5 py-2.5 bg-slate-50 border border-border rounded-radius-sm focus:outline-none focus:border-primary transition-all"
                />
              </div>
              <div className="pt-2 flex items-center justify-end space-x-3">
                <button type="button" onClick={() => setClassModalOpen(false)} className="btn-secondary py-2 px-4 text-xs">Cancel</button>
                <button type="submit" className="btn-primary py-2 px-4 text-xs">Save Class</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deleteConfirmOpen && (
        <div className="fixed inset-0 z-50 flex h-dvh items-start justify-center overflow-y-auto overscroll-contain p-4 py-6">
          <div className="fixed inset-0 bg-slate-900/30 backdrop-blur-sm animate-fade-in" onClick={() => setDeleteConfirmOpen(null)} />
          <div className="relative bg-white w-full max-w-sm rounded-radius border border-border shadow-hover animate-modal-in z-10 p-6 space-y-5 text-center">
            <div className="w-12 h-12 bg-red-50 text-danger rounded-full flex items-center justify-center mx-auto mb-2">
              <AlertTriangle size={24} />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-heading font-bold text-text-primary">Delete {deleteConfirmOpen.name}?</h3>
              <p className="text-xs text-text-secondary leading-relaxed">
                Are you sure you want to delete this class? 
                {students.filter(s => s.class === deleteConfirmOpen.name).length > 0 && (
                  <span className="block mt-3 font-bold text-danger bg-red-50 border border-red-100 p-2 rounded">
                    Warning: There are {students.filter(s => s.class === deleteConfirmOpen.name).length} students rostered in this class. They will lose their class mapping.
                  </span>
                )}
              </p>
            </div>
            <div className="flex items-center justify-center space-x-3 pt-2">
              <button onClick={() => setDeleteConfirmOpen(null)} className="btn-secondary py-2 px-4 text-xs">Cancel</button>
              <button onClick={handleDeleteClass} className="bg-danger hover:bg-red-600 text-white font-bold py-2 px-4 rounded-radius-sm text-xs transition-colors">Confirm Delete</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default AdminClasses;
