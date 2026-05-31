import React, { useState } from 'react';
import { Users, Mail, Phone, Plus, MapPin, Award, Edit, Trash2, AlertTriangle } from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader';
import DataTable from '../../components/ui/DataTable';
import { getClassColor, getInitials } from '../../lib/utils';
import { mockDb } from '../../services/mockDb';
import { toast } from 'react-hot-toast';

export const AdminTeachers = () => {
  const [teachers, setTeachers] = useState(mockDb.getTeachers());

  const classesList = mockDb.getClasses();
  const classOptions = [];
  classesList.forEach(cls => {
    if (cls.sections && cls.sections.length > 0) {
      cls.sections.forEach(sec => {
        const suffix = (sec.length === 1) ? sec : ` ${sec}`;
        classOptions.push(`${cls.name}${suffix}`);
      });
    } else {
      classOptions.push(cls.name);
    }
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState(null);
  const [formData, setFormData] = useState({
    name: '', email: '', phone: '', subject: '', experience: '', classTeacher: ''
  });
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(null);

  const openAddTeacher = () => {
    setEditingTeacher(null);
    setFormData({ name: '', email: '', phone: '', subject: '', experience: '', classTeacher: '' });
    setModalOpen(true);
  };

  const openEditTeacher = (teacher) => {
    setEditingTeacher(teacher);
    setFormData({
      name: teacher.name,
      email: teacher.email,
      phone: teacher.phone,
      subject: teacher.subject,
      experience: teacher.experience,
      classTeacher: teacher.classTeacher
    });
    setModalOpen(true);
  };

  const handleSaveTeacher = (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim()) {
      toast.error("Name and Email are required fields.");
      return;
    }

    let updatedTeachers;
    if (editingTeacher) {
      updatedTeachers = teachers.map(t => 
        t.id === editingTeacher.id ? { ...t, ...formData } : t
      );
      toast.success("Teacher profile updated.");
    } else {
      const newTeacher = {
        id: `t-${Date.now()}`,
        ...formData
      };
      updatedTeachers = [newTeacher, ...teachers];
      toast.success("New teacher added successfully.");
    }

    mockDb.saveTeachers(updatedTeachers);
    setTeachers(updatedTeachers);
    setModalOpen(false);
  };

  const handleDeleteTeacher = () => {
    if (!deleteConfirmOpen) return;
    const updatedTeachers = teachers.filter(t => t.id !== deleteConfirmOpen.id);
    mockDb.saveTeachers(updatedTeachers);
    setTeachers(updatedTeachers);
    toast.success(`Teacher ${deleteConfirmOpen.name} removed from registry.`);
    setDeleteConfirmOpen(null);
  };

  const columns = [
    {
      accessorKey: "name",
      header: "Teacher Name",
      cell: ({ row }) => (
        <div className="flex items-center space-x-3 select-none">
          <div className="w-8.5 h-8.5 rounded-full bg-slate-100 border flex items-center justify-center font-heading font-black text-text-secondary text-[10px] flex-shrink-0">
            {getInitials(row.original.name)}
          </div>
          <div>
            <h4 className="font-bold text-text-primary leading-none">{row.original.name}</h4>
            <span className="text-[10px] text-text-muted mt-1.5 block leading-none">{row.original.email}</span>
          </div>
        </div>
      )
    },
    { accessorKey: "phone", header: "Contact Mobile" },
    {
      accessorKey: "subject",
      header: "Syllabus Focus",
      cell: ({ row }) => (
        <span className="px-2 py-0.5 rounded-sm bg-blue-50 text-primary border border-blue-100 font-semibold text-[10px] uppercase tracking-wider">{row.original.subject}</span>
      )
    },
    { accessorKey: "experience", header: "Syllabus Exp." },
    {
      accessorKey: "classTeacher",
      header: "Supervising Class",
      cell: ({ row }) => (
        <span className="font-bold text-text-primary">{row.original.classTeacher || '-'}</span>
      )
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => (
        <div className="flex items-center space-x-1">
          <button 
            onClick={(e) => { e.stopPropagation(); openEditTeacher(row.original); }}
            className="p-1.5 text-text-muted hover:text-primary hover:bg-blue-50 rounded transition-colors"
          >
            <Edit size={14} />
          </button>
          <button 
            onClick={(e) => { e.stopPropagation(); setDeleteConfirmOpen(row.original); }}
            className="p-1.5 text-text-muted hover:text-danger hover:bg-red-50 rounded transition-colors"
          >
            <Trash2 size={14} />
          </button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6 page-transition">
      <PageHeader
        title="Teachers Registry"
        description="Verify class teacher supervisor assignments, update educators contact information, and review academic experience levels."
        breadcrumbs={[{ label: "School Admin", path: "/admin/dashboard" }, { label: "Teachers", path: null }]}
      >
        <button onClick={openAddTeacher} className="btn-primary py-2 px-4 text-xs flex items-center space-x-1.5">
          <Plus size={14} />
          <span>Create Teacher</span>
        </button>
      </PageHeader>

      <div className="bg-white border border-border rounded-radius p-4 shadow-card animate-fade-in-up">
        <DataTable
          columns={columns}
          data={teachers}
          pagination={true}
          exportable={true}
          emptyMessage="No educators registered."
        />
      </div>

      {/* ADD / EDIT MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex h-dvh items-start justify-center overflow-y-auto overscroll-contain p-4 py-6">
          <div className="fixed inset-0 bg-slate-900/30 backdrop-blur-sm animate-fade-in" onClick={() => setModalOpen(false)} />
          <div className="relative bg-white w-full max-w-md rounded-radius border border-border shadow-hover animate-modal-in z-10">
            <div className="p-5 border-b border-border bg-slate-50 rounded-t-radius">
              <h3 className="text-sm font-heading font-bold text-text-primary">
                {editingTeacher ? 'Edit Educator Profile' : 'Register New Educator'}
              </h3>
            </div>
            <form onSubmit={handleSaveTeacher} className="p-5 space-y-4">
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5 col-span-2">
                  <label className="text-xs font-bold text-text-secondary uppercase tracking-wider">Full Name</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={e => setFormData({...formData, name: e.target.value})}
                    placeholder="e.g. Mrs. Anjali Mehta"
                    className="w-full text-sm px-3.5 py-2.5 bg-slate-50 border border-border rounded-radius-sm focus:outline-none focus:border-primary transition-all"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-text-secondary uppercase tracking-wider">Email Address</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={e => setFormData({...formData, email: e.target.value})}
                    placeholder="e.g. teacher@school.in"
                    className="w-full text-sm px-3.5 py-2.5 bg-slate-50 border border-border rounded-radius-sm focus:outline-none focus:border-primary transition-all"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-text-secondary uppercase tracking-wider">Phone</label>
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={e => setFormData({...formData, phone: e.target.value})}
                    placeholder="e.g. +91 98765 43210"
                    className="w-full text-sm px-3.5 py-2.5 bg-slate-50 border border-border rounded-radius-sm focus:outline-none focus:border-primary transition-all"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-text-secondary uppercase tracking-wider">Subject Focus</label>
                  <input
                    type="text"
                    value={formData.subject}
                    onChange={e => setFormData({...formData, subject: e.target.value})}
                    placeholder="e.g. Mathematics"
                    className="w-full text-sm px-3.5 py-2.5 bg-slate-50 border border-border rounded-radius-sm focus:outline-none focus:border-primary transition-all"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-text-secondary uppercase tracking-wider">Experience</label>
                  <input
                    type="text"
                    value={formData.experience}
                    onChange={e => setFormData({...formData, experience: e.target.value})}
                    placeholder="e.g. 5 years"
                    className="w-full text-sm px-3.5 py-2.5 bg-slate-50 border border-border rounded-radius-sm focus:outline-none focus:border-primary transition-all"
                  />
                </div>

                <div className="space-y-1.5 col-span-2">
                  <label className="text-xs font-bold text-text-secondary uppercase tracking-wider">Supervising Class (Optional)</label>
                  <select
                    value={formData.classTeacher}
                    onChange={e => setFormData({...formData, classTeacher: e.target.value})}
                    className="w-full text-sm px-3.5 py-2.5 bg-slate-50 border border-border rounded-radius-sm focus:outline-none focus:border-primary transition-all"
                  >
                    <option value="">-- None / Select Supervising Class --</option>
                    {classOptions.map((opt, idx) => (
                      <option key={idx} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end space-x-3 border-t border-border mt-4">
                <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary py-2 px-4 text-xs mt-3">Cancel</button>
                <button type="submit" className="btn-primary py-2 px-4 text-xs mt-3">Save Educator</button>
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
              <h3 className="text-base font-heading font-bold text-text-primary">Delete Educator Record?</h3>
              <p className="text-xs text-text-secondary leading-relaxed">
                Are you sure you want to delete <span className="font-bold text-text-primary">{deleteConfirmOpen.name}</span>? 
                This action is irreversible and will orphan any classes or courses associated with this supervisor.
              </p>
            </div>
            <div className="flex items-center justify-center space-x-3 pt-2">
              <button onClick={() => setDeleteConfirmOpen(null)} className="btn-secondary py-2 px-4 text-xs">Cancel</button>
              <button onClick={handleDeleteTeacher} className="bg-danger hover:bg-red-600 text-white font-bold py-2 px-4 rounded-radius-sm text-xs transition-colors">Confirm Delete</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default AdminTeachers;
