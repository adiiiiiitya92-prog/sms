import React, { useState, useMemo } from 'react';
import { 
  CreditCard, 
  Search, 
  Filter, 
  Plus, 
  Check, 
  FileText, 
  AlertTriangle, 
  IndianRupee, 
  PieChart as PieIcon,
  Download,
  Printer,
  ChevronRight,
  Send,
  Edit,
  Trash2,
  X
} from 'lucide-react';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer,
  Tooltip
} from 'recharts';
import { mockDb } from '../../services/mockDb';
import PageHeader from '../../components/ui/PageHeader';
import DataTable from '../../components/ui/DataTable';
import StatusBadge from '../../components/shared/StatusBadge';
import SlideOver from '../../components/ui/SlideOver';
import { formatINR } from '../../lib/utils';
import { toast } from 'react-hot-toast';
import { cn } from '../../lib/utils';

export const AdminFees = () => {
  const [students, setStudents] = useState(mockDb.getStudents());
  const [activeTab, setActiveTab] = useState("Overview");

  // Record Payment Form State
  const [searchStudentTerm, setSearchStudentTerm] = useState("");
  const [selectedStudent, setSelectedStudent] = useState(null);
  
  const [paymentForm, setPaymentForm] = useState({
    heads: { tuition: true, sports: false, lab: false, transport: false },
    amount: 15500,
    mode: "UPI",
    ref: "",
    remarks: ""
  });

  // Invoice Preview State
  const [previewInvoice, setPreviewInvoice] = useState(null);

  // Search/Filters for Pending Dues
  const [pendingClassFilter, setPendingClassFilter] = useState("All");
  const [pendingSearchQuery, setPendingSearchQuery] = useState("");

  const refreshStudentsData = () => {
    setStudents(mockDb.getStudents());
  };

  // State for persistent fee structures
  const [feeStructures, setFeeStructures] = useState(() => mockDb.getFeeStructures());

  // SlideOver drawer states
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedStructure, setSelectedStructure] = useState(null);
  const [formFields, setFormFields] = useState({
    class: "",
    tuition: 0,
    sports: 0,
    lab: 0,
    transport: 0
  });

  const resetForm = () => {
    setIsEditing(false);
    setSelectedStructure(null);
    setFormFields({
      class: "",
      tuition: 0,
      sports: 0,
      lab: 0,
      transport: 0
    });
  };

  const triggerEdit = (struct) => {
    setSelectedStructure(struct);
    setIsEditing(true);
    setFormFields({
      class: struct.class,
      tuition: struct.tuition,
      sports: struct.sports,
      lab: struct.lab,
      transport: struct.transport
    });
    setDrawerOpen(true);
  };

  const triggerDelete = (struct) => {
    const confirmDelete = window.confirm(`Are you sure you want to delete the fee structure for ${struct.class}?`);
    if (!confirmDelete) return;

    const updated = feeStructures.filter(f => f.id !== struct.id);
    mockDb.saveFeeStructures(updated);
    setFeeStructures(updated);
    mockDb.addLog("School Admin", "Deleted Fee Structure", `Completely removed fee structure for ${struct.class}`);
    toast.success(`Fee structure for ${struct.class} deleted successfully!`);
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!formFields.class.trim()) {
      toast.error("Please specify a valid Class name.");
      return;
    }

    if (isEditing && selectedStructure) {
      // Edit
      const updated = feeStructures.map(f => {
        if (f.id === selectedStructure.id) {
          return {
            ...f,
            class: formFields.class,
            tuition: Number(formFields.tuition),
            sports: Number(formFields.sports),
            lab: Number(formFields.lab),
            transport: Number(formFields.transport)
          };
        }
        return f;
      });
      mockDb.saveFeeStructures(updated);
      setFeeStructures(updated);
      mockDb.addLog("School Admin", "Modified Fee Structure", `Modified fee structure details for ${formFields.class}`);
      toast.success("Fee structure updated successfully!");
    } else {
      // Check for duplicate class names when creating
      const exists = feeStructures.some(f => f.class.toLowerCase() === formFields.class.toLowerCase());
      if (exists) {
        toast.error(`A fee structure for "${formFields.class}" already exists.`);
        return;
      }

      // Add
      const newStruct = {
        id: `fee-${Date.now()}`,
        class: formFields.class,
        tuition: Number(formFields.tuition),
        sports: Number(formFields.sports),
        lab: Number(formFields.lab),
        transport: Number(formFields.transport)
      };
      const updated = [...feeStructures, newStruct];
      mockDb.saveFeeStructures(updated);
      setFeeStructures(updated);
      mockDb.addLog("School Admin", "Created Fee Structure", `Created new fee structure allocation for ${formFields.class}`);
      toast.success("New fee structure created successfully!");
    }

    setDrawerOpen(false);
    resetForm();
  };

  // Calculate aggregated financial metrics
  const financialStats = useMemo(() => {
    let collected = 0;
    let pending = 0;

    students.forEach(s => {
      s.invoices?.forEach(inv => {
        if (inv.status === 'Paid') collected += inv.paid;
        else pending += inv.amount - inv.paid;
      });
    });

    // Handle empty database case gracefully
    if (collected === 0 && pending === 0) {
      collected = 46500;
      pending = 31000;
    }

    const total = collected + pending;
    const collectionRate = total > 0 ? Math.round((collected / total) * 100) : 0;

    return { collected, pending, total, collectionRate };
  }, [students]);

  // Donut chart data
  const billingChartData = [
    { name: 'Collected', value: financialStats.collected, color: '#10B981' },
    { name: 'Pending', value: financialStats.pending, color: '#EF4444' }
  ];

  // Search student auto-complete list
  const autocompleteStudents = useMemo(() => {
    if (searchStudentTerm.trim() === "") return [];
    return students.filter(s => 
      s.name.toLowerCase().includes(searchStudentTerm.toLowerCase()) ||
      s.rollNo.toLowerCase().includes(searchStudentTerm.toLowerCase())
    ).slice(0, 5);
  }, [students, searchStudentTerm]);

  const handleRecordPaymentSubmit = (e) => {
    e.preventDefault();
    if (!selectedStudent) {
      toast.error("Please select a student from search.");
      return;
    }

    // Add invoice/payment record to selected student
    const newInvoice = {
      id: `inv-${Date.now().toString().slice(-4)}`,
      desc: "Tuition & Core Charges (Term 1)",
      amount: Number(paymentForm.amount),
      paid: Number(paymentForm.amount),
      date: new Date().toISOString().split('T')[0],
      mode: paymentForm.mode,
      ref: paymentForm.ref || `UPI-${Math.floor(100000 + Math.random() * 900000)}`,
      status: "Paid"
    };

    const updatedStudents = students.map(s => {
      if (s.id === selectedStudent.id) {
        return {
          ...s,
          feeStatus: "Paid",
          invoices: [newInvoice, ...(s.invoices || [])]
        };
      }
      return s;
    });

    mockDb.saveStudents(updatedStudents);
    setStudents(updatedStudents);

    // Add activity log
    mockDb.addLog("School Admin", "Recorded Payment", `UPI Collection recorded for ${selectedStudent.name} (${selectedStudent.rollNo}) - INR ${paymentForm.amount}`);

    toast.success(`Fee Collection logged for ${selectedStudent.name}!`);
    
    // Clear Form
    setSearchStudentTerm("");
    setSelectedStudent(null);
    setPaymentForm({
      heads: { tuition: true, sports: false, lab: false, transport: false },
      amount: 15500,
      mode: "UPI",
      ref: "",
      remarks: ""
    });
  };

  const handleBulkRemind = () => {
    toast.success("Bulk fee reminder notifications sent to parent mobiles!");
  };

  // Recent Collections lists
  const recentCollections = useMemo(() => {
    const list = [];
    students.forEach(s => {
      s.invoices?.forEach(inv => {
        if (inv.status === 'Paid') {
          list.push({
            studentName: s.name,
            rollNo: s.rollNo,
            class: s.class,
            invoiceId: inv.id,
            desc: inv.desc,
            amount: inv.amount,
            date: inv.date,
            mode: inv.mode,
            ref: inv.ref
          });
        }
      });
    });

    // Stagger sort recent first
    return list.sort((a, b) => b.invoiceId.localeCompare(a.invoiceId));
  }, [students]);

  // List of pending dues
  const pendingDuesList = useMemo(() => {
    const list = [];
    students.forEach(s => {
      s.invoices?.forEach(inv => {
        if (inv.status === 'Pending') {
          list.push({
            studentId: s.id,
            studentName: s.name,
            rollNo: s.rollNo,
            class: s.class,
            parentContact: s.parentContact,
            invoiceId: inv.id,
            desc: inv.desc,
            amount: inv.amount,
            date: inv.date
          });
        }
      });
    });

    return list.filter(item => {
      const matchSearch = pendingSearchQuery === "" || item.studentName.toLowerCase().includes(pendingSearchQuery.toLowerCase());
      const matchClass = pendingClassFilter === "All" || item.class === pendingClassFilter;
      return matchSearch && matchClass;
    });
  }, [students, pendingSearchQuery, pendingClassFilter]);

  // Print invoice helper
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 page-transition">
      <PageHeader 
        title="Fees & Billing Center" 
        description="Allocate term structures, record online/cash payment receipts, audit pending dues ledger, and generate printable receipts."
        breadcrumbs={[{ label: "School Admin", path: "/admin/dashboard" }, { label: "Fees", path: null }]}
      />

      {/* TOP SECTION: GLOBAL STATS BAR (Visible always) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 select-none">
        
        {/* Metric widgets (60%) */}
        <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-6 h-max">
          <div className="bg-white border border-border p-6 rounded-radius shadow-card flex items-center space-x-4">
            <div className="p-3 bg-emerald-50 text-success rounded-full"><IndianRupee size={22} /></div>
            <div>
              <p className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">Total Collected</p>
              <h3 className="text-xl font-heading font-black text-text-primary mt-1">{formatINR(financialStats.collected)}</h3>
            </div>
          </div>

          <div className="bg-white border border-border p-6 rounded-radius shadow-card flex items-center space-x-4">
            <div className="p-3 bg-red-50 text-danger rounded-full"><AlertTriangle size={22} /></div>
            <div>
              <p className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">Dues Outstanding</p>
              <h3 className="text-xl font-heading font-black text-text-primary mt-1">{formatINR(financialStats.pending)}</h3>
            </div>
          </div>

          <div className="bg-white border border-border p-6 rounded-radius shadow-card flex items-center space-x-4">
            <div className="p-3 bg-blue-50 text-primary rounded-full"><CreditCard size={22} /></div>
            <div>
              <p className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">Collection Ratio</p>
              <h3 className="text-xl font-heading font-black text-text-primary mt-1">{financialStats.collectionRate}%</h3>
            </div>
          </div>
        </div>

        {/* Little donut widget (40%) */}
        <div className="lg:col-span-4 bg-white border border-border rounded-radius p-4 shadow-card flex items-center justify-between h-[105px]">
          <div className="space-y-1">
            <p className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">Platform Deficit</p>
            <h4 className="text-xs font-heading font-bold text-text-primary">Deficit coverage: {100 - financialStats.collectionRate}%</h4>
          </div>

          <div className="w-24 h-24 relative flex items-center justify-center flex-shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={billingChartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={25}
                  outerRadius={35}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {billingChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <span className="absolute text-[10px] font-bold text-text-primary">{financialStats.collectionRate}%</span>
          </div>
        </div>

      </div>

      {/* CASE A: PRINT INVOICE PRINT PREVIEW MODAL */}
      {previewInvoice ? (
        <div className="bg-white border border-border rounded-radius p-8 shadow-hover max-w-2xl mx-auto space-y-6 page-transition print-container select-none">
          {/* Header branding */}
          <div className="flex items-center justify-between border-b pb-4">
            <div className="space-y-1">
              <div className="flex items-center space-x-2 font-heading font-bold text-text-primary text-base">
                <div className="w-7 h-7 bg-primary text-white rounded flex items-center justify-center text-xs">GV</div>
                <span>Green Valley Public School</span>
              </div>
              <p className="text-[10px] text-text-secondary leading-relaxed">HSR Layout, Bangalore &bull; support@greenvalley.in</p>
            </div>
            
            <div className="text-right">
              <h3 className="text-sm font-heading font-black text-text-primary">OFFICIAL FEE RECEIPT</h3>
              <p className="text-xs text-text-secondary mt-1">Invoice ID: <span className="font-mono font-bold">{previewInvoice.invoiceId || previewInvoice.id}</span></p>
            </div>
          </div>

          {/* Details */}
          <div className="grid grid-cols-2 gap-4 text-xs font-semibold text-text-secondary leading-normal">
            <div>
              <p className="text-text-muted">ISSUED TO:</p>
              <p className="text-text-primary mt-1 font-bold">{previewInvoice.studentName}</p>
              <p>Roll Number: {previewInvoice.rollNo}</p>
              <p>Academic division: {previewInvoice.class}</p>
            </div>

            <div className="text-right">
              <p className="text-text-muted">TRANSACTION DETAILS:</p>
              <p className="text-text-primary mt-1 font-bold">Paid on {previewInvoice.date}</p>
              <p>Payment Mode: <span className="uppercase">{previewInvoice.mode}</span></p>
              <p className="font-mono">Reference: {previewInvoice.ref}</p>
            </div>
          </div>

          {/* Table Receipt */}
          <div className="border border-border rounded-radius-sm overflow-hidden text-xs">
            <table className="w-full text-left font-semibold text-text-secondary">
              <thead>
                <tr className="bg-slate-50 border-b border-border">
                  <th className="p-3">Billing Head Description</th>
                  <th className="p-3 text-right">Amount (INR)</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b">
                  <td className="p-3 font-bold text-text-primary">{previewInvoice.desc || "Tuition & Core Charges"}</td>
                  <td className="p-3 text-right text-text-primary font-bold">{formatINR(previewInvoice.amount)}</td>
                </tr>
                <tr className="bg-slate-50 font-black text-text-primary">
                  <td className="p-3 text-right">TOTAL AMOUNT COLLECTED:</td>
                  <td className="p-3 text-right">{formatINR(previewInvoice.amount)}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Seal / Sign */}
          <div className="flex items-center justify-between pt-12 select-none text-[10px] text-text-muted font-bold">
            <p>Receipt generated digitally. Signature not required.</p>
            <div className="text-center space-y-1 w-32 border-t pt-1">
              <p className="text-text-primary">Accounts Officer</p>
              <p>Green Valley ERP</p>
            </div>
          </div>

          {/* Action Row */}
          <div className="flex items-center justify-end space-x-3 pt-6 border-t no-print">
            <button
              onClick={() => setPreviewInvoice(null)}
              className="btn-secondary py-1.5 px-3 text-xs"
            >
              Back to Center
            </button>
            <button
              onClick={handlePrint}
              className="btn-primary py-1.5 px-3 text-xs flex items-center space-x-1.5"
            >
              <Printer size={13} />
              <span>Print Receipt</span>
            </button>
          </div>
        </div>
      ) : (
        /* CASE B: STANDARD TABBED PORTAL INTERFACE */
        <>
          {/* TAB HEADERS */}
          <div className="flex items-center space-x-2 border-b text-xs font-bold text-text-secondary select-none pb-2">
            {["Overview", "Fee Structure", "Collections Entry", "Pending Dues"].map(tab => (
              <button
                key={tab}
                onClick={() => {
                  setActiveTab(tab);
                  setSearchStudentTerm("");
                  setSelectedStudent(null);
                }}
                className={cn(
                  "px-3.5 py-1.5 rounded focus:outline-none transition-all",
                  activeTab === tab ? "bg-primary text-white font-black" : "hover:text-text-primary"
                )}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* TAB 1: OVERVIEW */}
          {activeTab === 'Overview' && (
            <div className="bg-white border border-border rounded-radius p-6 shadow-card space-y-4 page-transition">
              <div className="border-b pb-3">
                <h3 className="text-sm font-heading font-bold text-text-primary">Recent Transactions Ledger</h3>
                <p className="text-xs text-text-secondary">Track latest payments collected across all branches.</p>
              </div>

              <div className="bg-white border border-border rounded-radius p-4">
                <DataTable
                  columns={[
                    { accessorKey: "invoiceId", header: "Receipt ID" },
                    { accessorKey: "studentName", header: "Student" },
                    { accessorKey: "class", header: "Class" },
                    { accessorKey: "desc", header: "Invoice Details" },
                    {
                      accessorKey: "amount",
                      header: "Amount Paid",
                      cell: ({ row }) => <span className="font-bold text-text-primary font-mono">{formatINR(row.original.amount)}</span>
                    },
                    { accessorKey: "date", header: "Paid On" },
                    {
                      id: "receipt",
                      header: "Print Invoice",
                      cell: ({ row }) => (
                        <button
                          onClick={() => setPreviewInvoice(row.original)}
                          className="px-2 py-1 bg-slate-50 border hover:bg-slate-100 rounded text-[11px] font-bold text-text-primary flex items-center space-x-1 focus:outline-none"
                        >
                          <FileText size={12} />
                          <span>View Receipt</span>
                        </button>
                      )
                    }
                  ]}
                  data={recentCollections}
                  pagination={true}
                  exportable={true}
                  emptyMessage="No fee payments logged."
                />
              </div>
            </div>
          )}

          {/* TAB 2: STRUCTURE */}
          {activeTab === 'Fee Structure' && (
            <div className="bg-white border border-border rounded-radius p-6 shadow-card space-y-4 page-transition select-none">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b pb-3 gap-3">
                <div className="space-y-0.5">
                  <h3 className="text-sm font-heading font-bold text-text-primary">Standard Billing Structures</h3>
                  <p className="text-xs text-text-secondary">Fee allocations defined per academic year divisions.</p>
                </div>
                <button
                  onClick={() => { resetForm(); setDrawerOpen(true); }}
                  className="btn-primary py-1.5 px-3.5 flex items-center space-x-2 text-xs h-max"
                >
                  <Plus size={14} />
                  <span>Add Fee Structure</span>
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-semibold text-text-secondary">
                  <thead>
                    <tr className="text-text-muted bg-slate-50">
                      <th className="p-3">Class Level</th>
                      <th className="p-3">Tuition Fee</th>
                      <th className="p-3">Sports Charges</th>
                      <th className="p-3">Lab Fee</th>
                      <th className="p-3">Transport Fee</th>
                      <th className="p-3">Annual Charge</th>
                      <th className="p-3 text-center w-28">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {feeStructures.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="p-6 text-center text-text-muted font-medium">
                          No fee structures found. Click "Add Fee Structure" to define one.
                        </td>
                      </tr>
                    ) : (
                      feeStructures.map((f, idx) => (
                        <tr key={f.id || idx} className="hover:bg-slate-50/50">
                          <td className="p-3 font-bold text-text-primary">{f.class}</td>
                          <td className="p-3 font-mono">{formatINR(f.tuition)} / term</td>
                          <td className="p-3 font-mono">{formatINR(f.sports)} / term</td>
                          <td className="p-3 font-mono">{formatINR(f.lab)} / term</td>
                          <td className="p-3 font-mono">{formatINR(f.transport)} / term</td>
                          <td className="p-3 font-mono font-bold text-text-primary">{formatINR(f.tuition + f.sports + f.lab + f.transport)} / term</td>
                          <td className="p-3 text-center">
                            <div className="flex items-center justify-center space-x-2">
                              <button
                                onClick={() => triggerEdit(f)}
                                title="Edit Structure"
                                className="p-1 hover:bg-slate-100 rounded text-text-muted hover:text-primary transition-all focus:outline-none"
                              >
                                <Edit size={14} />
                              </button>
                              <button
                                onClick={() => triggerDelete(f)}
                                title="Delete Structure"
                                className="p-1 hover:bg-red-50 rounded text-text-muted hover:text-danger transition-all focus:outline-none"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: COLLECTIONS ENTRY */}
          {activeTab === 'Collections Entry' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 page-transition">
              {/* Form Entry Column (50%) */}
              <div className="lg:col-span-6 bg-white border border-border rounded-radius p-6 shadow-card space-y-5">
                <div className="border-b pb-2">
                  <h3 className="text-sm font-heading font-bold text-text-primary">Log Collection</h3>
                  <p className="text-xs text-text-secondary">Record a student payment transaction instantly.</p>
                </div>

                <form onSubmit={handleRecordPaymentSubmit} className="space-y-4 text-xs font-semibold select-none">
                  {/* Search Student Autocomplete */}
                  <div className="space-y-1.5 relative">
                    <label className="text-[10px] text-text-secondary uppercase">Scope Student *</label>
                    <div className="relative">
                      <input
                        type="text"
                        value={selectedStudent ? selectedStudent.name : searchStudentTerm}
                        disabled={!!selectedStudent}
                        onChange={(e) => setSearchStudentTerm(e.target.value)}
                        placeholder="Search student name or roll..."
                        className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border rounded focus:outline-none"
                      />
                      {selectedStudent && (
                        <button
                          type="button"
                          onClick={() => { setSelectedStudent(null); setSearchStudentTerm(""); }}
                          className="absolute inset-y-0 right-0 pr-3 flex items-center text-text-muted hover:text-text-primary"
                        >
                          Clear Selection
                        </button>
                      )}
                    </div>

                    {/* Autocomplete dropdown */}
                    {autocompleteStudents.length > 0 && !selectedStudent && (
                      <div className="absolute w-full mt-1 bg-white border border-border rounded shadow-hover z-10 overflow-hidden divide-y">
                        {autocompleteStudents.map(student => (
                          <div
                            key={student.id}
                            onClick={() => {
                              setSelectedStudent(student);
                              setSearchStudentTerm("");
                            }}
                            className="p-2.5 hover:bg-slate-50 cursor-pointer flex items-center justify-between"
                          >
                            <div>
                              <p className="font-bold text-text-primary">{student.name}</p>
                              <p className="text-[10px] text-text-muted">{student.rollNo} &bull; {student.class}</p>
                            </div>
                            <ChevronRight size={14} className="text-text-muted" />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Fee Head Checkboxes */}
                  <div className="space-y-2">
                    <label className="text-[10px] text-text-secondary uppercase">Billing Heads Scopes</label>
                    <div className="grid grid-cols-2 gap-2 text-[10px] font-bold">
                      <div className="flex items-center space-x-2 border p-2.5 rounded bg-slate-50">
                        <input
                          type="checkbox"
                          id="tuCheck"
                          checked={paymentForm.heads.tuition}
                          onChange={(e) => setPaymentForm(prev => ({ 
                            ...prev, 
                            heads: { ...prev.heads, tuition: e.target.checked },
                            amount: e.target.checked ? prev.amount + 12000 : prev.amount - 12000
                          }))}
                          className="rounded text-primary h-4 w-4"
                        />
                        <label htmlFor="tuCheck">Tuition Fee (INR 12,000)</label>
                      </div>

                      <div className="flex items-center space-x-2 border p-2.5 rounded bg-slate-50">
                        <input
                          type="checkbox"
                          id="spCheck"
                          checked={paymentForm.heads.sports}
                          onChange={(e) => setPaymentForm(prev => ({ 
                            ...prev, 
                            heads: { ...prev.heads, sports: e.target.checked },
                            amount: e.target.checked ? prev.amount + 1500 : prev.amount - 1500
                          }))}
                          className="rounded text-primary h-4 w-4"
                        />
                        <label htmlFor="spCheck">Sports Charges (INR 1,500)</label>
                      </div>
                    </div>
                  </div>

                  {/* Amount Field */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] text-text-secondary uppercase">Total Paid Amount *</label>
                    <input
                      type="number"
                      required
                      value={paymentForm.amount}
                      onChange={(e) => setPaymentForm(prev => ({ ...prev, amount: Number(e.target.value) }))}
                      className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border rounded focus:outline-none font-mono font-bold text-text-primary"
                    />
                  </div>

                  {/* Payment Mode */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] text-text-secondary uppercase">Payment Mode</label>
                      <select
                        value={paymentForm.mode}
                        onChange={(e) => setPaymentForm(prev => ({ ...prev, mode: e.target.value }))}
                        className="w-full text-xs px-2.5 py-2 bg-slate-50 border rounded focus:outline-none"
                      >
                        <option value="UPI">UPI Payment</option>
                        <option value="Bank Transfer">Bank Transfer</option>
                        <option value="Cash">Cash Receipt</option>
                        <option value="Cheque">Cheque Draft</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] text-text-secondary uppercase">Transaction reference No</label>
                      <input
                        type="text"
                        value={paymentForm.ref}
                        onChange={(e) => setPaymentForm(prev => ({ ...prev, ref: e.target.value }))}
                        placeholder="e.g. UPI-991209"
                        className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border rounded focus:outline-none font-mono"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full btn-primary py-3 text-xs flex items-center justify-center space-x-2 mt-4"
                  >
                    <Check size={15} />
                    <span>Record Collection Receipt</span>
                  </button>
                </form>
              </div>

              {/* Collections table list (50%) */}
              <div className="lg:col-span-6 bg-white border border-border rounded-radius p-6 shadow-card space-y-4">
                <div className="border-b pb-2">
                  <h3 className="text-sm font-heading font-bold text-text-primary">Session Collections</h3>
                  <p className="text-xs text-text-secondary">Inward transaction collections logged today.</p>
                </div>

                <div className="space-y-3 overflow-y-auto max-h-[360px] pr-1 select-none text-xs font-semibold">
                  {recentCollections.slice(0, 5).map(col => (
                    <div key={col.invoiceId} className="p-3.5 border rounded bg-slate-50 flex items-center justify-between gap-4">
                      <div className="space-y-1">
                        <h4 className="font-bold text-text-primary leading-tight">{col.studentName}</h4>
                        <p className="text-[10px] text-text-secondary">{col.rollNo} &bull; {col.class}</p>
                        <p className="text-[10px] text-text-muted font-mono uppercase tracking-wider">{col.mode} &bull; {col.ref}</p>
                      </div>
                      
                      <div className="text-right space-y-1">
                        <p className="font-heading font-black text-text-primary">{formatINR(col.amount)}</p>
                        <p className="text-[9px] text-text-muted font-mono">{col.date}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: PENDING DUES */}
          {activeTab === 'Pending Dues' && (
            <div className="bg-white border border-border rounded-radius p-6 shadow-card space-y-4 page-transition select-none">
              
              <div className="flex flex-col md:flex-row md:items-center justify-between border-b pb-3 gap-3">
                <div className="space-y-0.5">
                  <h3 className="text-sm font-heading font-bold text-text-primary">Dues Deficits Ledger</h3>
                  <p className="text-xs text-text-secondary">Outstanding pending amounts awaiting payment collectors.</p>
                </div>

                <button
                  onClick={handleBulkRemind}
                  className="btn-primary py-1.5 px-3 flex items-center space-x-2 text-xs"
                >
                  <Send size={13} />
                  <span>Send Dues Reminders</span>
                </button>
              </div>

              {/* SEARCH FILTERS SCOPES */}
              <div className="flex items-center space-x-3 text-xs font-semibold py-2">
                {/* Search */}
                <input
                  type="text"
                  value={pendingSearchQuery}
                  onChange={(e) => setPendingSearchQuery(e.target.value)}
                  placeholder="Filter name..."
                  className="bg-slate-50 border rounded px-2.5 py-1.5 focus:outline-none w-48"
                />

                {/* Class */}
                <select
                  value={pendingClassFilter}
                  onChange={(e) => setPendingClassFilter(e.target.value)}
                  className="bg-white border rounded px-2.5 py-1.5 focus:outline-none"
                >
                  <option value="All">All Classes</option>
                  <option value="Class 8">Class 8</option>
                  <option value="Class 9">Class 9</option>
                  <option value="Class 10">Class 10</option>
                </select>
              </div>

              {/* Table outstanding */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-semibold text-text-secondary">
                  <thead>
                    <tr className="text-text-muted bg-slate-50 border-b">
                      <th className="p-3">Student Name</th>
                      <th className="p-3">Class</th>
                      <th className="p-3">Parent contact</th>
                      <th className="p-3">Outstanding Item</th>
                      <th className="p-3 text-right">Pending Amount</th>
                      <th className="p-3 text-center">Trigger Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {pendingDuesList.length === 0 ? (
                      <tr><td colSpan={6} className="p-6 text-center text-text-muted">No pending billing dues found.</td></tr>
                    ) : (
                      pendingDuesList.map((item, idx) => (
                        <tr key={idx} className="hover:bg-slate-50/50">
                          <td className="p-3 font-bold text-text-primary">{item.studentName}</td>
                          <td className="p-3">{item.class}</td>
                          <td className="p-3 font-mono">{item.parentContact}</td>
                          <td className="p-3 text-text-muted leading-relaxed font-bold">"{item.desc}"</td>
                          <td className="p-3 text-right text-danger font-black font-mono">{formatINR(item.amount)}</td>
                          <td className="p-3 text-center">
                            <button
                              onClick={() => {
                                // Prep Form fields directly
                                setSelectedStudent({ id: item.studentId, name: item.studentName, rollNo: item.rollNo, class: item.class });
                                setPaymentForm(prev => ({ ...prev, amount: item.amount }));
                                setActiveTab("Collections Entry");
                              }}
                              className="px-2 py-1 bg-amber-50 text-accent hover:bg-amber-100 rounded text-[11px] font-bold border border-amber-100 focus:outline-none"
                            >
                              Record Payment
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

            </div>
          )}
        </>
      )}

      {/* ADD/EDIT FEE STRUCTURE SLIDE OVER */}
      <SlideOver
        isOpen={drawerOpen}
        onClose={() => { setDrawerOpen(false); resetForm(); }}
        title={isEditing ? "Modify Fee Structure" : "Create Fee Structure"}
        subtitle={isEditing ? `Edit billing allocation rates for ${formFields.class}.` : "Define standard academic term fee structures."}
        width="max-w-md"
      >
        <form onSubmit={handleFormSubmit} className="space-y-6 text-xs font-semibold select-none">
          
          {/* Class Level field */}
          <div className="space-y-1.5">
            <label className="text-[10px] text-text-secondary uppercase">Class Level / Academic Division *</label>
            <input
              type="text"
              required
              disabled={isEditing}
              value={formFields.class}
              onChange={(e) => setFormFields(prev => ({ ...prev, class: e.target.value }))}
              placeholder="e.g. Class 7, Class 11 (Commerce)"
              className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border rounded focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary disabled:opacity-60 disabled:cursor-not-allowed"
            />
            {isEditing && (
              <p className="text-[10px] text-text-muted">Class level name cannot be changed while editing.</p>
            )}
          </div>

          {/* Fee heads inputs */}
          <div className="space-y-4">
            <h4 className="text-[10px] text-text-secondary uppercase border-b pb-1">Billing Breakdown (per Term)</h4>
            
            {/* Tuition Fee */}
            <div className="space-y-1.5">
              <label className="text-text-primary">Tuition Fee (INR) *</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-text-muted"><IndianRupee size={12} /></span>
                <input
                  type="number"
                  min="0"
                  required
                  value={formFields.tuition || ""}
                  onChange={(e) => setFormFields(prev => ({ ...prev, tuition: Number(e.target.value) }))}
                  className="w-full text-xs pl-8 pr-3.5 py-2.5 bg-slate-50 border rounded focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary font-mono font-bold text-text-primary"
                />
              </div>
            </div>

            {/* Sports Charges */}
            <div className="space-y-1.5">
              <label className="text-text-primary">Sports Charges (INR)</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-text-muted"><IndianRupee size={12} /></span>
                <input
                  type="number"
                  min="0"
                  value={formFields.sports || ""}
                  onChange={(e) => setFormFields(prev => ({ ...prev, sports: Number(e.target.value) }))}
                  className="w-full text-xs pl-8 pr-3.5 py-2.5 bg-slate-50 border rounded focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary font-mono font-bold text-text-primary"
                />
              </div>
            </div>

            {/* Lab Fee */}
            <div className="space-y-1.5">
              <label className="text-text-primary">Lab Fee (INR)</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-text-muted"><IndianRupee size={12} /></span>
                <input
                  type="number"
                  min="0"
                  value={formFields.lab || ""}
                  onChange={(e) => setFormFields(prev => ({ ...prev, lab: Number(e.target.value) }))}
                  className="w-full text-xs pl-8 pr-3.5 py-2.5 bg-slate-50 border rounded focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary font-mono font-bold text-text-primary"
                />
              </div>
            </div>

            {/* Transport Fee */}
            <div className="space-y-1.5">
              <label className="text-text-primary">Transport Fee (INR)</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-text-muted"><IndianRupee size={12} /></span>
                <input
                  type="number"
                  min="0"
                  value={formFields.transport || ""}
                  onChange={(e) => setFormFields(prev => ({ ...prev, transport: Number(e.target.value) }))}
                  className="w-full text-xs pl-8 pr-3.5 py-2.5 bg-slate-50 border rounded focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary font-mono font-bold text-text-primary"
                />
              </div>
            </div>
          </div>

          {/* Aggregate term summary card */}
          <div className="p-4 bg-emerald-50/50 border border-emerald-100 rounded-radius space-y-2">
            <span className="text-[9px] text-emerald-700 font-bold uppercase tracking-wider block">Estimated Term Charge Summary</span>
            <div className="flex items-center justify-between">
              <span className="text-text-secondary text-xs">Total Term Fee:</span>
              <span className="text-sm font-heading font-black text-success font-mono">
                {formatINR(Number(formFields.tuition) + Number(formFields.sports) + Number(formFields.lab) + Number(formFields.transport))}
              </span>
            </div>
            <p className="text-[10px] text-text-muted leading-relaxed font-medium">Calculated dynamically. Includes core Tuition, Sports amenities, Lab usages, and Transport facilities scoped for this academic term.</p>
          </div>

          {/* Form Action buttons */}
          <div className="flex items-center justify-end space-x-3 pt-4 border-t">
            <button
              type="button"
              onClick={() => { setDrawerOpen(false); resetForm(); }}
              className="btn-secondary py-2 px-3 text-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary py-2 px-4 text-xs flex items-center space-x-1.5"
            >
              <Check size={14} />
              <span>{isEditing ? "Save Changes" : "Create Structure"}</span>
            </button>
          </div>

        </form>
      </SlideOver>

    </div>
  );
};

export default AdminFees;
