import React, { useState } from 'react';
import { mockDb } from '../../services/mockDb';
import PageHeader from '../../components/ui/PageHeader';
import DataTable from '../../components/ui/DataTable';
import { getInitials, getClassColor } from '../../lib/utils';
import { cn } from '../../lib/utils';

export const TeacherStudents = () => {
  const students = mockDb.getStudents();

  const columns = [
    {
      accessorKey: "name",
      header: "Student Scholar",
      cell: ({ row }) => (
        <div className="flex items-center space-x-3 select-none">
          <div className={cn("w-8.5 h-8.5 rounded-full flex items-center justify-center text-[10px] font-bold border font-heading", getClassColor(row.original.class))}>
            {getInitials(row.original.name)}
          </div>
          <div>
            <h4 className="font-bold text-text-primary leading-none">{row.original.name}</h4>
            <span className="text-[10px] text-text-muted font-mono mt-1.5 block leading-none">{row.original.rollNo}</span>
          </div>
        </div>
      )
    },
    { accessorKey: "class", header: "Class Scope" },
    { accessorKey: "section", header: "Section" },
    { accessorKey: "parentContact", header: "Parent contact" },
    {
      accessorKey: "attendance.present",
      header: "Avg Attendance",
      cell: ({ row }) => (
        <span className="font-bold text-success font-mono">{row.original.attendance?.present || 90}%</span>
      )
    }
  ];

  return (
    <div className="space-y-6 page-transition">
      <PageHeader
        title="Scholars directory"
        description="Verify student metadata profiles, review circulars checklists, and audit contact files."
        breadcrumbs={[{ label: "Teacher", path: "/teacher/dashboard" }, { label: "Students", path: null }]}
      />

      <div className="bg-white border border-border rounded-radius p-4 shadow-card">
        <DataTable
          columns={columns}
          data={students}
          pagination={true}
          exportable={true}
          emptyMessage="No scholars rostered."
        />
      </div>

    </div>
  );
};

export default TeacherStudents;
