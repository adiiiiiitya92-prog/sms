import React, { useState } from 'react';
import { useAuthStore } from '../../store/authStore';
import { mockDb } from '../../services/mockDb';
import PageHeader from '../../components/ui/PageHeader';
import { CreditCard, AlertTriangle, FileText, Download, CheckCircle } from 'lucide-react';
import { formatINR } from '../../lib/utils';
import { toast } from 'react-hot-toast';
import { cn } from '../../lib/utils';

export const StudentFees = () => {
  const { user } = useAuthStore();
  const students = mockDb.getStudents();

  const studentFile = students.find(s => s.id === user.studentId) || students[0];

  // Calculations
  const tuitionAmount = 15500;
  const sportsAmount = 4500;
  const totalAnnual = tuitionAmount + sportsAmount;

  // Find paid vs pending amounts
  const paidInvoice = studentFile.invoices?.find(i => i.status === 'Paid');
  const paidAmount = paidInvoice ? paidInvoice.amount : tuitionAmount; // fallback

  const pendingInvoice = studentFile.invoices?.find(i => i.status === 'Pending');
  const pendingAmount = pendingInvoice ? pendingInvoice.amount : 0;

  const handleDownloadReceipt = (invId) => {
    toast.success(`Downloading PDF receipt for invoice ${invId}`);
  };

  return (
    <div className="space-y-6 page-transition w-full mx-auto pb-20 md:pb-6 select-none text-xs font-semibold text-text-secondary animate-fade-in">
      <PageHeader
        title="Fee Payments Ledger"
        description="Verify annual license fees structures, inspect transaction payment records, and download circulars."
        breadcrumbs={[{ label: "Student", path: "/student/dashboard" }, { label: "Fees", path: null }]}
      />

      {/* Prominent warning / success banner */}
      {pendingAmount > 0 ? (
        <div className="p-4 bg-red-50 border border-red-200 rounded-radius flex items-center space-x-3 text-danger">
          <AlertTriangle size={18} className="animate-pulse flex-shrink-0" />
          <div>
            <h4 className="font-bold text-text-primary text-xs leading-none">Dues Deficit outstanding</h4>
            <p className="text-[10px] text-red-600 mt-1 leading-none font-medium">Please clear INR {pendingAmount.toLocaleString('en-IN')} before the June 5th deadline to avoid late fee penalties.</p>
          </div>
        </div>
      ) : (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-radius flex items-center space-x-3 text-success">
          <CheckCircle size={18} className="flex-shrink-0" />
          <div>
            <h4 className="font-bold text-text-primary text-xs leading-none">All Dues Cleared</h4>
            <p className="text-[10px] text-emerald-600 mt-1 leading-none font-medium">Thank you! Your academic billing profile is completely up-to-date.</p>
          </div>
        </div>
      )}

      {/* Aggregated Fee Summary Card */}
      <div className="bg-gradient-to-r from-purple-700 to-indigo-800 text-white rounded-radius p-6 shadow-hover space-y-4">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="space-y-0.5">
            <span className="text-[9px] text-purple-200 font-bold uppercase tracking-widest leading-none">Academic Dues Summary</span>
            <h3 className="text-xl font-heading font-black text-white mt-1">Green Valley Term 1</h3>
          </div>
          <div className="p-2 bg-white/10 text-purple-200 rounded-radius-sm flex-shrink-0"><CreditCard size={18} /></div>
        </div>

        <div className="grid grid-cols-3 gap-4 text-center">
          <div><p className="text-[9px] text-purple-200 uppercase font-semibold">Total Term</p><p className="text-sm font-heading font-black text-white mt-0.5">{formatINR(totalAnnual)}</p></div>
          <div><p className="text-[9px] text-purple-200 uppercase font-semibold">Total Paid</p><p className="text-sm font-heading font-black text-white mt-0.5">{formatINR(paidAmount)}</p></div>
          <div><p className="text-[9px] text-purple-200 uppercase font-semibold">Balance Due</p><p className="text-sm font-heading font-black text-accent mt-0.5">{formatINR(pendingAmount)}</p></div>
        </div>
      </div>

      {/* TRANSACTION PAYMENT HISTORY */}
      <div className="bg-white border border-border rounded-radius p-5 shadow-card space-y-4">
        <div className="border-b pb-2">
          <h3 className="text-sm font-heading font-bold text-text-primary">Transaction Payments Ledger</h3>
          <p className="text-xs text-text-secondary">Audit receipt logs logged under this account.</p>
        </div>

        <div className="space-y-3 pr-1">
          {studentFile.invoices?.length === 0 ? (
            <div className="py-6 text-center text-text-muted">No transactions registered.</div>
          ) : (
            studentFile.invoices?.map(inv => (
              <div key={inv.id} className="p-3.5 border rounded bg-slate-50 flex items-center justify-between gap-4">
                <div className="space-y-1.5 flex-1 min-w-0">
                  <h4 className="font-bold text-text-primary text-xs leading-none truncate">{inv.desc}</h4>
                  <p className="text-[10px] text-text-secondary truncate">Invoice: <span className="font-mono">{inv.id}</span> &bull; Paid via {inv.mode}</p>
                  <p className="text-[9px] text-text-muted font-mono uppercase tracking-wider">{inv.ref}</p>
                </div>
                
                <div className="text-right space-y-2 flex-shrink-0">
                  <p className="font-heading font-black text-text-primary leading-none">{formatINR(inv.amount)}</p>
                  {inv.status === 'Paid' ? (
                    <button
                      onClick={() => handleDownloadReceipt(inv.id)}
                      className="px-2 py-1 bg-white border hover:bg-slate-100 rounded text-[9px] font-bold text-purple-600 flex items-center space-x-1 focus:outline-none"
                    >
                      <Download size={11} />
                      <span>Receipt</span>
                    </button>
                  ) : (
                    <span className="text-[9px] font-bold text-danger uppercase tracking-wider bg-red-50 border border-red-100 px-1.5 py-0.5 rounded">Pending</span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

    </div>
  );
};

export default StudentFees;
