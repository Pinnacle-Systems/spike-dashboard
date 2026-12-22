import React, { useState, useMemo, useEffect } from "react";
import { createPortal } from "react-dom";
import { X, Maximize2, Minimize2, ArrowLeft } from "lucide-react";
import ReportTable from "./ReportTable";

/**
 * Large Enterprise Report Modal (85-90% viewport width)
 * Supports Maximize/Restore, Date/Branch filters, Summary KPIs,
 * and Multi-Level Drill-Down (Summary -> Detailed -> Transaction Detail).
 */
const ReportModal = ({
  open,
  onClose,
  title,
  subtitle,
  summary = [],
  columns = [],
  rows = [],
  summaryRow,
  onDrilldownRow,
}) => {
  const [maximized, setMaximized] = useState(false);
  const [branchFilter, setBranchFilter] = useState("ALL");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [drillStack, setDrillStack] = useState([]);

  const currentView = drillStack.length > 0 ? drillStack[drillStack.length - 1] : {
    title,
    subtitle,
    summary,
    columns,
    rows,
    summaryRow,
  };

  const branches = useMemo(() => {
    const vals = (currentView.rows || [])
      .map((r) => r.branch || r.unit)
      .filter(Boolean);
    return ["ALL", ...new Set(vals)];
  }, [currentView.rows]);

  const filteredRows = useMemo(() => {
    return (currentView.rows || []).filter((r) => {
      const b = r.branch || r.unit;
      if (branchFilter !== "ALL" && b && b !== branchFilter) return false;
      const d = r.date || r.orderDate;
      if (fromDate && d && d < fromDate) return false;
      if (toDate && d && d > toDate) return false;
      return true;
    });
  }, [currentView.rows, branchFilter, fromDate, toDate]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  if (!open) return null;

  const handleClose = () => {
    setDrillStack([]);
    setBranchFilter("ALL");
    setFromDate("");
    setToDate("");
    onClose();
  };

  const handleRowClick = (row) => {
    if (onDrilldownRow && drillStack.length === 0) {
      const next = onDrilldownRow(row);
      if (next) {
        setDrillStack((s) => [...s, next]);
        return;
      }
    }
    // Default Transaction Detail level
    const detailRows = Object.entries(row).map(([field, val]) => ({
      field,
      value: String(val ?? "-"),
    }));
    setDrillStack((s) => [
      ...s,
      {
        title: `Transaction Detail`,
        subtitle: `Individual record inspection`,
        summary: [],
        columns: [
          { key: "field", label: "Attribute", bold: true },
          { key: "value", label: "Value" },
        ],
        rows: detailRows,
      },
    ]);
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4"
      onClick={handleClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`bg-white rounded-xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden transition-all ${
          maximized
            ? "w-[96vw] h-[92vh]"
            : "w-[90vw] max-w-6xl h-[82vh]"
        }`}
      >
        {/* Header */}
        <div className="px-4 py-2.5 border-b border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            {drillStack.length > 0 && (
              <button
                onClick={() => setDrillStack((s) => s.slice(0, -1))}
                className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-md border border-slate-300 bg-white hover:bg-slate-100 text-slate-700"
              >
                <ArrowLeft size={13} /> Back
              </button>
            )}
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                {currentView.title}
              </h3>
              {currentView.subtitle && (
                <p className="text-[11px] text-slate-500">
                  {currentView.subtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setMaximized((m) => !m)}
              title={maximized ? "Restore" : "Maximize"}
              className="p-1.5 rounded-md text-slate-500 hover:text-slate-800 hover:bg-slate-200/70"
            >
              {maximized ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
            </button>
            <button
              onClick={handleClose}
              title="Close"
              className="p-1.5 rounded-md text-slate-500 hover:text-rose-600 hover:bg-rose-50"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Body (no scroll on modal; table handles internal scrolling) */}
        <div className="p-3.5 flex-1 min-h-0 flex flex-col gap-2.5 overflow-hidden">
          {/* Filters */}
          <div className="flex flex-wrap items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg p-2">
            {branches.length > 1 && (
              <select
                value={branchFilter}
                onChange={(e) => setBranchFilter(e.target.value)}
                className="text-xs border border-slate-300 rounded-md px-2.5 py-1 bg-white text-slate-700"
              >
                {branches.map((b) => (
                  <option key={b} value={b}>
                    {b === "ALL" ? "All Branches" : `Branch: ${b}`}
                  </option>
                ))}
              </select>
            )}
            <div className="flex items-center gap-1.5 text-xs text-slate-600">
              <span>From:</span>
              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="border border-slate-300 rounded-md px-2 py-1 text-xs bg-white"
              />
            </div>
            <div className="flex items-center gap-1.5 text-xs text-slate-600">
              <span>To:</span>
              <input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="border border-slate-300 rounded-md px-2 py-1 text-xs bg-white"
              />
            </div>
          </div>

          {/* Summary KPIs */}
          {currentView.summary?.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {currentView.summary.map((s, idx) => (
                <div
                  key={idx}
                  className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2"
                >
                  <div className="text-[11px] text-slate-500">{s.label}</div>
                  <div className="text-sm font-bold text-slate-900 mt-0.5">
                    {s.value}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Report Table */}
          <ReportTable
            columns={currentView.columns || []}
            rows={filteredRows}
            summaryRow={currentView.summaryRow}
            heightClass="h-full"
            pageSize={25}
            exportTitle={currentView.title}
            onRowClick={handleRowClick}
          />
        </div>
      </div>
    </div>,
    document.body
  );
};

export default ReportModal;
