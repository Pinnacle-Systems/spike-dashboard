import React, { useMemo, useState } from "react";
import {
  Search,
  ArrowUpDown,
  Columns,
  ChevronLeft,
  ChevronRight,
  Download,
} from "lucide-react";

/**
 * Enterprise Report Table with sticky header, sorting, column visibility,
 * pagination, row selection, summary footer, and CSV/Excel/Print export.
 */
const ReportTable = ({
  title,
  columns = [],
  rows = [],
  heightClass = "h-64",
  pageSize = 8,
  onRowClick,
  summaryRow,
  exportTitle = "erp_report",
  onExportExcel,
  selectable = false,
  showSerial = false,
  rowSpanGroupKey = null,
  rowSpanCols = [],
}) => {
  const [search, setSearch] = useState("");
  const [sortConfig, setSortConfig] = useState({ key: null, dir: "asc" });
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState([]);
  const [showColMenu, setShowColMenu] = useState(false);
  const [hiddenCols, setHiddenCols] = useState([]);

  const visibleColumns = useMemo(
    () => columns.filter((c) => !hiddenCols.includes(c.key)),
    [columns, hiddenCols],
  );

  const stickyMeta = useMemo(() => {
    const offsets = {};
    let left = selectable ? 36 : 0;
    const serialLeft = left;
    if (showSerial) {
      left += 56;
    }
    let lastStickyKey = showSerial ? "__SNO__" : null;
    visibleColumns.forEach((col) => {
      if (col.stickyLeft) {
        offsets[col.key] = left;
        left += parseInt(col.width || col.minWidth || "120", 10);
        lastStickyKey = col.key;
      }
    });
    return {
      hasSticky: Object.keys(offsets).length > 0,
      serialLeft,
      offsets,
      lastStickyKey,
    };
  }, [visibleColumns, selectable, showSerial]);

  const filtered = useMemo(() => {
    if (!search.trim()) return rows;
    const q = search.toLowerCase();
    return rows.filter((r) =>
      columns.some((c) =>
        String(r[c.key] ?? "")
          .toLowerCase()
          .includes(q),
      ),
    );
  }, [rows, columns, search]);

  const sorted = useMemo(() => {
    if (!sortConfig.key) return filtered;
    return [...filtered].sort((a, b) => {
      const va = a[sortConfig.key];
      const vb = b[sortConfig.key];
      if (va === vb) return 0;
      const cmp =
        typeof va === "number" && typeof vb === "number"
          ? va - vb
          : String(va ?? "").localeCompare(String(vb ?? ""));
      return sortConfig.dir === "asc" ? cmp : -cmp;
    });
  }, [filtered, sortConfig]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pagedRows = sorted.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize,
  );

  const toggleSort = (key) => {
    setSortConfig((prev) => ({
      key,
      dir: prev.key === key && prev.dir === "asc" ? "desc" : "asc",
    }));
  };

  const toggleCol = (key) => {
    setHiddenCols((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key],
    );
  };

  const exportCsv = () => {
    const header = visibleColumns.map((c) => `"${c.label}"`).join(",");
    const body = sorted
      .map((r) =>
        visibleColumns
          .map((c) => `"${String(r[c.key] ?? "").replace(/"/g, '""')}"`)
          .join(","),
      )
      .join("\n");
    const blob = new Blob([`${header}\n${body}`], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${exportTitle.replace(/\s+/g, "_").toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col flex-1 min-h-0 gap-2">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex flex-wrap items-center gap-3">
          {title && (
            <h3 className="text-xs font-bold text-slate-800 whitespace-nowrap">
              {title}
            </h3>
          )}
          <div className="relative">
            <Search
              size={13}
              className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search table..."
              className="pl-7 pr-3 py-1 text-xs border border-slate-300 rounded-md focus:outline-none focus:ring-1 focus:ring-indigo-500 w-72 sm:w-80"
            />
          </div>
        </div>

        <div className="flex items-center gap-1.5 relative z-40">
          <button
            onClick={() => setShowColMenu((v) => !v)}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold border border-blue-600 rounded-md bg-blue-600 hover:bg-blue-700 text-white shadow-2xs transition"
          >
            <Columns size={12} /> Columns
          </button>
          {showColMenu && (
            <div className="absolute right-0 top-8 z-50 bg-white border border-slate-200 rounded-lg shadow-lg p-2 w-56 max-h-64 overflow-y-auto space-y-1">
              {columns.map((c) => (
                <label
                  key={c.key}
                  className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer px-1 py-0.5 hover:bg-slate-50 rounded"
                >
                  <input
                    type="checkbox"
                    checked={!hiddenCols.includes(c.key)}
                    onChange={() => toggleCol(c.key)}
                  />
                  <span>{c.label}</span>
                </label>
              ))}
            </div>
          )}
          <button
            onClick={() =>
              onExportExcel
                ? onExportExcel(sorted, visibleColumns)
                : exportCsv()
            }
            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold border border-emerald-600 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white shadow-2xs transition"
          >
            <Download size={12} /> {onExportExcel ? "Excel" : "CSV / Excel"}
          </button>
        </div>
      </div>

      {/* Scrollable Table */}
      <div
        className={`${heightClass} flex-1 min-h-0 overflow-auto border border-slate-200 rounded-lg bg-white`}
      >
        <table className="w-full text-xs text-left border-separate border-spacing-0">
          <thead className="sticky top-0 z-30 bg-slate-100 shadow-[0_1px_0_#E2E8F0]">
            <tr className="text-slate-700">
              {selectable && (
                <th className="py-2 px-2.5 w-8 border-r border-slate-200">
                  <input
                    type="checkbox"
                    checked={
                      pagedRows.length > 0 &&
                      pagedRows.every((_, i) =>
                        selectedIds.includes(`${safePage}-${i}`),
                      )
                    }
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedIds(
                          pagedRows.map((_, i) => `${safePage}-${i}`),
                        );
                      } else {
                        setSelectedIds([]);
                      }
                    }}
                  />
                </th>
              )}
              {showSerial && (
                <th
                  style={{
                    width: "56px",
                    minWidth: "56px",
                    maxWidth: "56px",
                    ...(stickyMeta.hasSticky
                      ? { position: "sticky", left: `${stickyMeta.serialLeft}px` }
                      : {}),
                  }}
                  className={`py-2 px-2.5 font-semibold text-center border-b border-r border-slate-200/70 whitespace-nowrap bg-slate-100 ${
                    stickyMeta.hasSticky ? "z-30" : ""
                  } ${
                    stickyMeta.lastStickyKey === "__SNO__"
                      ? "shadow-[2px_0_5px_-2px_rgba(15,23,42,0.14)] border-r-slate-300"
                      : ""
                  }`}
                >
                  S.No
                </th>
              )}
              {visibleColumns.map((col) => {
                const isSticky = Boolean(col.stickyLeft);
                const isLastSticky = stickyMeta.lastStickyKey === col.key;
                return (
                  <th
                    key={col.key}
                    onClick={() => toggleSort(col.key)}
                    style={{
                      ...(col.width
                        ? { width: col.width, minWidth: col.width, maxWidth: col.width }
                        : col.minWidth
                          ? { minWidth: col.minWidth }
                          : {}),
                      ...(isSticky
                        ? { position: "sticky", left: `${stickyMeta.offsets[col.key]}px` }
                        : {}),
                    }}
                    className={`py-2 px-3 font-semibold text-center cursor-pointer select-none border-b border-r border-slate-200/70 last:border-r-0 hover:bg-slate-200/80 whitespace-nowrap bg-slate-100 ${
                      isSticky ? "z-30" : ""
                    } ${
                      isLastSticky
                        ? "shadow-[2px_0_5px_-2px_rgba(15,23,42,0.14)] border-r-slate-300"
                        : ""
                    }`}
                  >
                    <span className="inline-flex items-center justify-center gap-1">
                      {col.label}
                      <ArrowUpDown size={11} className="text-slate-400" />
                    </span>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {(() => {
              const rowSpanSet = new Set(rowSpanCols);
              const useRowSpan = Boolean(rowSpanGroupKey && rowSpanCols.length > 0);
              const baseOffset = (safePage - 1) * pageSize;

              // Precompute 1-based group index for each row if rowSpan is enabled
              let priorGroupCount = 0;
              if (useRowSpan) {
                for (let k = 0; k < baseOffset; k++) {
                  if (
                    k === 0 ||
                    sorted[k][rowSpanGroupKey] !== sorted[k - 1][rowSpanGroupKey]
                  ) {
                    priorGroupCount++;
                  }
                }
              }

              let currentGroupNum = priorGroupCount;

              return pagedRows.map((row, idx) => {
                const rowKey = `${safePage}-${idx}`;
                const checked = selectedIds.includes(rowKey);

                let isGroupStart = true;
                let spanCount = 1;
                if (useRowSpan) {
                  const val = row[rowSpanGroupKey];
                  if (idx > 0 && pagedRows[idx - 1][rowSpanGroupKey] === val) {
                    isGroupStart = false;
                    spanCount = 0;
                  } else {
                    if (
                      idx > 0 ||
                      baseOffset === 0 ||
                      sorted[baseOffset][rowSpanGroupKey] !==
                        sorted[baseOffset - 1][rowSpanGroupKey]
                    ) {
                      currentGroupNum++;
                    }
                    let j = idx + 1;
                    while (
                      j < pagedRows.length &&
                      pagedRows[j][rowSpanGroupKey] === val
                    ) {
                      spanCount++;
                      j++;
                    }
                  }
                }

                const isEvenRow = useRowSpan
                  ? currentGroupNum % 2 === 0
                  : idx % 2 === 1;
                const rowBgClass = checked
                  ? "bg-indigo-50"
                  : isEvenRow
                    ? "bg-slate-50 hover:bg-slate-100"
                    : "bg-white hover:bg-slate-50";
                const spanBgClass = isEvenRow ? "bg-slate-50" : "bg-white";
                const groupBorderTop =
                  useRowSpan && isGroupStart && idx > 0
                    ? "border-t-2 border-t-slate-200"
                    : "";

                return (
                  <tr
                    key={idx}
                    onClick={() => onRowClick && onRowClick(row)}
                    className={`${rowBgClass} ${onRowClick ? "cursor-pointer" : ""} transition`}
                  >
                    {selectable && (
                      <td
                        className={`py-1.5 px-2.5 border-b border-r border-slate-100 ${groupBorderTop}`}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setSelectedIds((prev) =>
                              prev.includes(rowKey)
                                ? prev.filter((x) => x !== rowKey)
                                : [...prev, rowKey],
                            )
                          }
                        />
                      </td>
                    )}
                    {showSerial && (!useRowSpan || isGroupStart) && (
                      <td
                        rowSpan={useRowSpan ? spanCount : undefined}
                        style={{
                          width: "56px",
                          minWidth: "56px",
                          maxWidth: "56px",
                          ...(stickyMeta.hasSticky
                            ? {
                                position: "sticky",
                                left: `${stickyMeta.serialLeft}px`,
                              }
                            : {}),
                        }}
                        className={`py-1.5 px-2.5 border-b border-r border-slate-200/80 text-center text-slate-500 font-medium ${groupBorderTop} ${
                          stickyMeta.hasSticky ? `z-20 ${spanBgClass}` : ""
                        } ${
                          useRowSpan ? `align-middle ${spanBgClass}` : ""
                        } ${
                          stickyMeta.lastStickyKey === "__SNO__"
                            ? "shadow-[2px_0_5px_-2px_rgba(15,23,42,0.12)] border-r-slate-300"
                            : ""
                        }`}
                      >
                        {useRowSpan ? currentGroupNum : baseOffset + idx + 1}
                      </td>
                    )}
                    {visibleColumns.map((col) => {
                      const isSpanCol = useRowSpan && rowSpanSet.has(col.key);
                      if (isSpanCol && !isGroupStart) return null;

                      const isSticky = Boolean(col.stickyLeft);
                      const isLastSticky = stickyMeta.lastStickyKey === col.key;
                      const isRight =
                        col.align === "right" ||
                        (!col.align && typeof row[col.key] === "number");
                      const alignClass =
                        col.align === "center"
                          ? "text-center"
                          : isRight
                            ? "text-right"
                            : "text-left";
                      const rawValue = row[col.key];
                      const renderedContent = col.render
                        ? col.render(rawValue, row)
                        : rawValue;
                      const tooltipText =
                        rawValue !== null &&
                        rawValue !== undefined &&
                        rawValue !== ""
                          ? String(rawValue)
                          : undefined;

                      return (
                        <td
                          key={col.key}
                          rowSpan={isSpanCol ? spanCount : undefined}
                          title={tooltipText}
                          style={{
                            ...(col.width
                              ? {
                                  width: col.width,
                                  minWidth: col.width,
                                  maxWidth: col.width,
                                }
                              : col.minWidth
                                ? { minWidth: col.minWidth }
                                : {}),
                            ...(isSticky
                              ? {
                                  position: "sticky",
                                  left: `${stickyMeta.offsets[col.key]}px`,
                                }
                              : {}),
                          }}
                          className={`py-1.5 px-2.5 border-b border-r border-slate-200/80 last:border-r-0 ${groupBorderTop} ${alignClass} ${
                            isSticky ? `z-20 ${spanBgClass}` : ""
                          } ${
                            isSpanCol ? `align-middle ${spanBgClass}` : ""
                          } ${
                            isLastSticky
                              ? "shadow-[2px_0_5px_-2px_rgba(15,23,42,0.12)] border-r-slate-300"
                              : ""
                          } ${
                            col.bold
                              ? "font-semibold text-slate-800"
                              : "text-slate-600"
                          }`}
                        >
                          <div className="truncate w-full">{renderedContent}</div>
                        </td>
                      );
                    })}
                  </tr>
                );
              });
            })()}
            {pagedRows.length === 0 && (
              <tr>
                <td
                  colSpan={
                    visibleColumns.length +
                    (selectable ? 1 : 0) +
                    (showSerial ? 1 : 0)
                  }
                  className="py-10 text-center text-slate-400"
                >
                  No matching records found.
                </td>
              </tr>
            )}
          </tbody>
          {summaryRow && (
            <tfoot className="sticky bottom-0 bg-slate-50 border-t border-slate-200 font-semibold text-slate-800">
              <tr>
                {selectable && (
                  <td className="py-2 px-2.5 border-r border-slate-200" />
                )}
                {showSerial && (
                  <td className="py-2 px-2.5 border-r border-slate-200" />
                )}
                {visibleColumns.map((col) => (
                  <td
                    key={col.key}
                    className={`py-2 px-3 border-r border-slate-200/70 last:border-r-0 ${
                      col.align === "right" ? "text-right" : "text-left"
                    }`}
                  >
                    {summaryRow[col.key] ?? ""}
                  </td>
                ))}
              </tr>
            </tfoot>
          )}
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between text-[11px] text-slate-500">
        <span>
          Showing {pagedRows.length} of {sorted.length} records
          {selectedIds.length > 0 ? ` (${selectedIds.length} selected)` : ""}
        </span>
        <div className="flex items-center gap-1">
          <button
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="p-1 rounded border border-slate-200 disabled:opacity-40 hover:bg-slate-100"
          >
            <ChevronLeft size={13} />
          </button>
          <span className="px-2 font-medium text-slate-700">
            Page {safePage} / {totalPages}
          </span>
          <button
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="p-1 rounded border border-slate-200 disabled:opacity-40 hover:bg-slate-100"
          >
            <ChevronRight size={13} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReportTable;
