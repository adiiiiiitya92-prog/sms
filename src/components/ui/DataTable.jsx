import React, { useState, useMemo } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  flexRender,
} from '@tanstack/react-table';
import { 
  ChevronLeft, 
  ChevronRight, 
  ChevronsLeft, 
  ChevronsRight, 
  Download, 
  Info,
  ChevronDown,
  ArrowUpDown
} from 'lucide-react';
import { cn } from '../../lib/utils';

export const DataTable = ({
  columns,
  data,
  searchQuery = "",
  globalFilterColumnId = "",
  statusFilter = "All",
  statusFilterColumnId = "status",
  loading = false,
  pagination = true,
  exportable = true,
  onRowClick,
  emptyMessage = "No records found matching current criteria.",
}) => {
  const [sorting, setSorting] = useState([]);
  const [paginationState, setPaginationState] = useState({
    pageIndex: 0,
    pageSize: 10,
  });

  // Global search + Status filter computations
  const filteredData = useMemo(() => {
    let result = [...data];

    // Apply Live Search across specified column or all string fields
    if (searchQuery.trim() !== "") {
      const q = searchQuery.toLowerCase();
      result = result.filter(row => {
        if (globalFilterColumnId) {
          const val = row[globalFilterColumnId];
          return val && String(val).toLowerCase().includes(q);
        }
        // General search
        return Object.values(row).some(val => 
          val && String(val).toLowerCase().includes(q)
        );
      });
    }

    // Apply Status Filter Dropdown
    if (statusFilter !== "All" && statusFilterColumnId) {
      result = result.filter(row => {
        const val = row[statusFilterColumnId];
        return val && String(val).toLowerCase() === statusFilter.toLowerCase();
      });
    }

    return result;
  }, [data, searchQuery, globalFilterColumnId, statusFilter, statusFilterColumnId]);

  const table = useReactTable({
    data: filteredData,
    columns,
    state: {
      sorting,
      pagination: paginationState,
    },
    onSortingChange: setSorting,
    onPaginationChange: setPaginationState,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  // Handle Export CSV
  const handleExportCSV = () => {
    if (filteredData.length === 0) return;

    // Build headers from columns
    const headers = columns
      .filter(col => col.accessorKey || col.id)
      .map(col => col.header || col.id || col.accessorKey);

    const rows = filteredData.map(row => 
      columns
        .filter(col => col.accessorKey || col.id)
        .map(col => {
          const key = col.accessorKey || col.id;
          return typeof row[key] === 'object' ? JSON.stringify(row[key]) : `"${String(row[key] || '').replace(/"/g, '""')}"`;
        })
        .join(',')
    );

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `export_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-4">
      {/* Top action toolbar (CSV export only since search/filtering is handled outside) */}
      {exportable && filteredData.length > 0 && (
        <div className="flex items-center justify-end">
          <button
            onClick={handleExportCSV}
            className="btn-secondary py-1.5 px-3 flex items-center space-x-2 text-xs"
          >
            <Download size={14} />
            <span>Export CSV</span>
          </button>
        </div>
      )}

      {/* Main Table Wrapper */}
      <div className="w-full overflow-hidden bg-white border border-border rounded-radius shadow-card">
        <div className="overflow-x-auto w-full max-h-[600px] scroll-smooth">
          <table className="w-full border-collapse text-left text-sm text-text-primary">
            {/* Sticky Table Header */}
            <thead className="bg-slate-50 border-b border-border sticky top-0 z-10">
              {table.getHeaderGroups().map(headerGroup => (
                <tr key={headerGroup.id}>
                  {headerGroup.headers.map(header => (
                    <th 
                      key={header.id}
                      className="px-6 py-4 text-xs font-bold text-text-secondary uppercase tracking-wider select-none"
                      style={{ width: header.column.getSize() }}
                    >
                      {header.isPlaceholder ? null : (
                        <div 
                          className={cn(
                            "flex items-center space-x-1.5",
                            header.column.getCanSort() && "cursor-pointer hover:text-text-primary transition-colors"
                          )}
                          onClick={header.column.getToggleSortingHandler()}
                        >
                          <span>{flexRender(header.column.columnDef.header, header.getContext())}</span>
                          {header.column.getCanSort() && (
                            <ArrowUpDown size={13} className="text-text-muted" />
                          )}
                        </div>
                      )}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>

            {/* Table Body */}
            <tbody className="divide-y divide-border bg-white">
              {loading ? (
                // SKELETON ROW LOADERS (Premium design instead of crude spinners)
                Array.from({ length: 5 }).map((_, rIdx) => (
                  <tr key={`skel-row-${rIdx}`} className="h-16">
                    {columns.map((_, cIdx) => (
                      <td key={`skel-cell-${cIdx}`} className="px-6 py-4">
                        <div className="h-4 bg-border/40 animate-pulse rounded-sm w-3/4" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : table.getRowModel().rows.length === 0 ? (
                // EMPTY STATE
                <tr>
                  <td colSpan={columns.length} className="px-6 py-16 text-center">
                    <div className="max-w-sm mx-auto flex flex-col items-center space-y-3">
                      <div className="p-3 bg-slate-50 text-text-muted rounded-full border border-border">
                        <Info size={24} />
                      </div>
                      <h4 className="text-sm font-heading font-semibold text-text-primary">No Records Found</h4>
                      <p className="text-xs text-text-secondary">{emptyMessage}</p>
                    </div>
                  </td>
                </tr>
              ) : (
                // DATA ROWS WITH STAGGERED FADE-IN ANIMATIONS
                table.getRowModel().rows.map((row, rIdx) => (
                  <tr 
                    key={row.id}
                    onClick={() => onRowClick && onRowClick(row.original)}
                    className={cn(
                      "hover:bg-slate-50/50 transition-colors cursor-pointer group table-row-animate",
                      onRowClick && "cursor-pointer"
                    )}
                    style={{ animationDelay: `${rIdx * 30}ms` }}
                  >
                    {row.getVisibleCells().map(cell => (
                      <td key={cell.id} className="px-6 py-4 font-medium text-xs text-text-secondary group-hover:text-text-primary transition-colors">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION BAR */}
        {pagination && !loading && table.getPageCount() > 1 && (
          <div className="px-6 py-4 border-t border-border bg-slate-50/30 flex items-center justify-between flex-wrap gap-4 text-xs font-semibold text-text-secondary select-none">
            
            {/* Page Index details */}
            <div className="flex items-center space-x-2">
              <span>Showing</span>
              <span className="font-mono text-text-primary bg-white px-2 py-0.5 rounded border">
                {table.getState().pagination.pageIndex * table.getState().pagination.pageSize + 1}
              </span>
              <span>to</span>
              <span className="font-mono text-text-primary bg-white px-2 py-0.5 rounded border">
                {Math.min(
                  (table.getState().pagination.pageIndex + 1) * table.getState().pagination.pageSize,
                  filteredData.length
                )}
              </span>
              <span>of</span>
              <span className="font-mono text-text-primary">{filteredData.length} records</span>
            </div>

            {/* Navigation Actions */}
            <div className="flex items-center space-x-2">
              
              {/* Pagination Size Selector */}
              <div className="flex items-center space-x-1.5 mr-4">
                <span>Show</span>
                <select
                  value={table.getState().pagination.pageSize}
                  onChange={e => table.setPageSize(Number(e.target.value))}
                  className="bg-white border border-border rounded px-1.5 py-0.5 text-xs text-text-primary focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  {[5, 10, 25, 50].map(pageSize => (
                    <option key={pageSize} value={pageSize}>
                      {pageSize}
                    </option>
                  ))}
                </select>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center space-x-1">
                <button
                  onClick={() => table.setPageIndex(0)}
                  disabled={!table.getCanPreviousPage()}
                  className="p-1 rounded hover:bg-slate-100 disabled:opacity-40 disabled:pointer-events-none transition-colors border"
                >
                  <ChevronsLeft size={16} />
                </button>
                <button
                  onClick={() => table.previousPage()}
                  disabled={!table.getCanPreviousPage()}
                  className="p-1 rounded hover:bg-slate-100 disabled:opacity-40 disabled:pointer-events-none transition-colors border"
                >
                  <ChevronLeft size={16} />
                </button>
                <span className="px-3">
                  Page <span className="text-text-primary font-mono">{table.getState().pagination.pageIndex + 1}</span> of <span className="text-text-primary font-mono">{table.getPageCount()}</span>
                </span>
                <button
                  onClick={() => table.nextPage()}
                  disabled={!table.getCanNextPage()}
                  className="p-1 rounded hover:bg-slate-100 disabled:opacity-40 disabled:pointer-events-none transition-colors border"
                >
                  <ChevronRight size={16} />
                </button>
                <button
                  onClick={() => table.setPageIndex(table.getPageCount() - 1)}
                  disabled={!table.getCanNextPage()}
                  className="p-1 rounded hover:bg-slate-100 disabled:opacity-40 disabled:pointer-events-none transition-colors border"
                >
                  <ChevronsRight size={16} />
                </button>
              </div>

            </div>

          </div>
        )}
      </div>
    </div>
  );
};

export default DataTable;
