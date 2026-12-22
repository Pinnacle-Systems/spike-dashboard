import React, { useState, useMemo, useEffect } from "react";
import {
  CalendarClock,
  Package,
  Clock,
  AlertCircle,
  Table2,
  LayoutGrid,
  RefreshCw,
  CheckCircle2,
} from "lucide-react";
import Swal from "sweetalert2";
import DashboardHeader from "../../components/DashboardHeader";
import KPICard from "../../components/erp/KPICard";
import ReportTable from "../../components/erp/ReportTable";
import {
  useGetTimeAndActionFiltersQuery,
  useGetTimeAndActionQuery,
  useRefreshTimeAndActionMutation,
} from "../../redux/service/timeAndAction";
import { exportTimeAndActionExcel } from "../../utils/hleper";

const DETAIL_COLUMNS = [
  { key: "ORDERNO", label: "Order No", bold: true, width: "170px" },
  { key: "BUYERCODE", label: "Buyer", bold: true, width: "95px" },
  { key: "STYLENO", label: "Style No", width: "160px" },
  { key: "STYLEGROUP", label: "Style Group", width: "130px" },
  { key: "COLOR", label: "Color", width: "140px" },
  {
    key: "PODATE",
    label: "PO Date",
    width: "105px",
    render: (v) => (v ? String(v).slice(0, 10) : "-"),
  },
  {
    key: "SHIPDATE",
    label: "Ship Date",
    width: "105px",
    render: (v) => (v ? String(v).slice(0, 10) : "-"),
  },
  { key: "AVADAYS", label: "Avail Days", align: "right", width: "95px" },
  {
    key: "ORDERQTY",
    label: "Order Qty",
    align: "right",
    width: "100px",
    render: (v) => Number(v || 0).toLocaleString(),
  },
  { key: "PROCESSNAME", label: "Process", bold: true, width: "350px" },
  { key: "TYPENAME", label: "Milestone Type", width: "145px" },
  { key: "CID", label: "Value / Date", bold: true, width: "150px" },
];

const renderPivotCell = (val, row) => {
  if (val === null || val === undefined || val === "") {
    return <span className="text-slate-300">-</span>;
  }
  const str = String(val);
  if (row.TYPENAME === "Performance" || row.TYPENAME === "Qty Performance") {
    const num = parseFloat(str);
    const cls =
      num >= 95
        ? "bg-emerald-100 text-emerald-800"
        : num >= 75
          ? "bg-amber-100 text-amber-800"
          : "bg-rose-100 text-rose-800";
    return (
      <span
        className={`inline-block px-1.5 py-0.5 rounded text-[11px] font-semibold ${cls}`}
      >
        {str}
      </span>
    );
  }
  if (row.TYPENAME === "Reasons for delay") {
    return <span className="text-rose-700 font-medium">{str}</span>;
  }
  return str;
};

const TimeAndActionReport = () => {
  const { data: filtersData, isLoading: filtersLoading } =
    useGetTimeAndActionFiltersQuery();
  const companies = filtersData?.companies || [];
  const buyers = filtersData?.buyers || [];

  const [compCode, setCompCode] = useState("");
  const [buyer, setBuyer] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");

  useEffect(() => {
    if (!compCode && companies.length > 0) setCompCode(companies[0]);
  }, [companies, compCode]);

  useEffect(() => {
    if (!buyer && buyers.length > 0) setBuyer(buyers[0]);
  }, [buyers, buyer]);
  const [viewMode, setViewMode] = useState("pivot"); // "pivot" | "detail"

  const {
    data: reportRes,
    isFetching,
    error,
    refetch,
  } = useGetTimeAndActionQuery({ compCode, buyer });

  const [refreshProcedure, { isLoading: isRefreshing }] =
    useRefreshTimeAndActionMutation();

  const handleRefreshProcedure = async () => {
    try {
      const res = await refreshProcedure().unwrap();
      Swal.fire({
        icon: "success",
        title: "Refreshed",
        text: res?.message || "Time and Action procedure executed successfully",
        timer: 2000,
        showConfirmButton: false,
      });
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Refresh Failed",
        text: err?.data?.error || "Failed to execute TIMEANDACTIONSQL",
      });
    }
  };

  const rawRows = reportRes?.data || [];

  const filteredRows = useMemo(() => {
    return rawRows.filter((r) => {
      if (buyer && r.BUYERCODE !== buyer) return false;
      if (typeFilter !== "ALL" && r.TYPENAME !== typeFilter) return false;
      return true;
    });
  }, [rawRows, buyer, typeFilter]);

  // Build Pivot Columns (unique PROCESSNAME sorted by PID) & Pivot Rows (grouped by ORDERNO + TYPENAME)
  const { pivotColumns, pivotRows } = useMemo(() => {
    const processMap = new Map();
    filteredRows.forEach((r) => {
      if (!r.PROCESSNAME) return;
      const pid = Number(r.PID ?? 9999);
      if (
        !processMap.has(r.PROCESSNAME) ||
        pid < processMap.get(r.PROCESSNAME)
      ) {
        processMap.set(r.PROCESSNAME, pid);
      }
    });

    const sortedProcesses = Array.from(processMap.entries())
      .sort((a, b) => a[1] - b[1])
      .map(([name]) => name);

    const staticCols = [
      { key: "ORDERNO", label: "Order No", bold: true, width: "170px" },
      { key: "BUYERCODE", label: "Buyer", bold: true, width: "95px" },
      { key: "STYLENO", label: "Style No", width: "300px" },
      { key: "COLOR", label: "Color", width: "400px" },
      {
        key: "SHIPDATE",
        label: "Ship Date",
        width: "105px",
        render: (v) => (v ? String(v).slice(0, 10) : "-"),
      },
      { key: "AVADAYS", label: "Avail Days", align: "right", width: "95px" },
      {
        key: "ORDERQTY",
        label: "Order Qty",
        align: "right",
        width: "100px",
        render: (v) => Number(v || 0).toLocaleString(),
      },
      { key: "TYPENAME", label: "Milestone Type", bold: true, width: "145px" },
    ];

    const dynamicCols = sortedProcesses.map((proc) => ({
      key: `PROC__${proc}`,
      label: proc,
      minWidth: "130px",
      render: (val, row) => renderPivotCell(val, row),
    }));

    const rowGroups = new Map();
    filteredRows.forEach((r) => {
      const groupKey = `${r.ORDERNO}__${r.ORD ?? 0}__${r.TYPENAME}`;
      if (!rowGroups.has(groupKey)) {
        rowGroups.set(groupKey, {
          ORDERNO: r.ORDERNO,
          BUYERCODE: r.BUYERCODE,
          STYLENO: r.STYLENO,
          COLOR: r.COLOR,
          SHIPDATE: r.SHIPDATE,
          AVADAYS: r.AVADAYS,
          ORDERQTY: r.ORDERQTY,
          TYPENAME: r.TYPENAME,
          ORD: r.ORD,
        });
      }
      if (r.PROCESSNAME) {
        rowGroups.get(groupKey)[`PROC__${r.PROCESSNAME}`] = r.CID ?? "";
      }
    });

    return {
      pivotColumns: [...staticCols, ...dynamicCols],
      pivotRows: Array.from(rowGroups.values()),
    };
  }, [filteredRows]);

  const kpis = useMemo(() => {
    const uniqueOrders = new Map();
    filteredRows.forEach((r) => {
      if (!uniqueOrders.has(r.ORDERNO)) uniqueOrders.set(r.ORDERNO, r);
    });
    const orders = Array.from(uniqueOrders.values());
    const totalOrderQty = orders.reduce(
      (s, o) => s + Number(o.ORDERQTY || 0),
      0,
    );
    const totalShipQty = orders.reduce((s, o) => s + Number(o.SHIPQTY || 0), 0);
    const avgAvaDays = orders.length
      ? Math.round(
          orders.reduce((s, o) => s + Number(o.AVADAYS || 0), 0) /
            orders.length,
        )
      : 0;

    const perfRows = filteredRows.filter(
      (r) => r.TYPENAME === "Performance" && r.CID,
    );
    const avgPerf = perfRows.length
      ? (
          perfRows.reduce((s, r) => s + (parseFloat(r.CID) || 0), 0) /
          perfRows.length
        ).toFixed(1)
      : "0.0";

    return {
      orderCount: orders.length,
      milestoneCount: pivotRows.length,
      totalOrderQty,
      totalShipQty,
      avgAvaDays,
      avgPerf,
    };
  }, [filteredRows, pivotRows.length]);

  const typeOptions = [
    "ALL",
    "Planned Date",
    "Revised Date",
    "Actual Date",
    "Reasons for delay",
    "Performance",
    "Qty Performance",
  ];

  return (
    <div className="h-[calc(100vh-48px)] overflow-hidden flex flex-col p-2.5 gap-2.5 bg-[#F5F7FA]">
      <DashboardHeader
        title="Time and Action Pivot Report"
        subtitle=""
        icon={CalendarClock}
        badgeText={buyer || "Select Buyer"}
        onReset={() => {
          setTypeFilter("ALL");
          if (companies[0]) setCompCode(companies[0]);
          if (buyers[0]) setBuyer(buyers[0]);
          refetch();
        }}
      >
        <button
          onClick={handleRefreshProcedure}
          disabled={isRefreshing}
          className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-lg bg-green-600 text-white hover:bg-green-700 disabled:opacity-60 transition shadow-xs"
          title="Execute TIMEANDACTIONSQL procedure"
        >
          <RefreshCw size={13} className={isRefreshing ? "animate-spin" : ""} />
          <span>{isRefreshing ? "Refreshing..." : "Refresh"}</span>
        </button>
        <div className="inline-flex bg-slate-100 rounded-md p-0.5 border border-slate-200">
          <button
            onClick={() => setViewMode("pivot")}
            className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded transition ${
              viewMode === "pivot"
                ? "bg-indigo-600 text-white"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <LayoutGrid size={12} /> Pivot
          </button>
          <button
            onClick={() => setViewMode("detail")}
            className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded transition ${
              viewMode === "detail"
                ? "bg-indigo-600 text-white"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Table2 size={12} /> Detail
          </button>
        </div>

        <select
          value={compCode}
          onChange={(e) => setCompCode(e.target.value)}
          disabled={filtersLoading}
          className="w-28 text-xs border-2 border-blue-500 rounded-md px-2.5 py-0.5 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-200"
        >
          {companies.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          value={buyer}
          onChange={(e) => setBuyer(e.target.value)}
          disabled={filtersLoading}
          className=" w-28 text-xs border-2 border-blue-500 rounded-md px-2.5 py-0.5 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-200"
        >
          {buyers.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className=" w-44 text-xs border-2 border-blue-500 rounded-md px-2.5 py-0.5 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-200"
        >
          {typeOptions.map((t) => (
            <option key={t} value={t}>
              {t === "ALL" ? "All Milestone Types" : t}
            </option>
          ))}
        </select>
      </DashboardHeader>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
        <KPICard
          title="Total Orders"
          value={kpis.orderCount.toLocaleString()}
          subValue={`Company: ${compCode || "-"}`}
          icon={Package}
          accentColor="#4F46E5"
        />
        <KPICard
          title="Total Order Qty"
          value={kpis.totalOrderQty.toLocaleString()}
          subValue={`Shipped: ${kpis.totalShipQty.toLocaleString()}`}
          icon={CalendarClock}
          accentColor="#10B981"
        />
        <KPICard
          title="Avg Available Days"
          value={`${kpis.avgAvaDays} d`}
          subValue="Until Ship Date"
          icon={Clock}
          accentColor="#F59E0B"
        />
        <KPICard
          title="On-Time Performance"
          value={`${kpis.avgPerf}%`}
          subValue={`Buyer: ${buyer || "-"}`}
          icon={CheckCircle2}
          accentColor="#0EA5E9"
        />
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 rounded-lg p-2.5 text-xs flex items-center gap-2">
          <AlertCircle size={15} />
          <span>
            Unable to load Time and Action data from Oracle (
            {error?.data?.error ||
              error?.data?.message ||
              "Restart client dev server or check DB"}
            ).
          </span>
        </div>
      )}

      <div className="bg-white rounded-xl border border-slate-200/90 p-3 shadow-[0_6px_18px_rgba(15,23,42,0.06)] flex-1 min-h-0 flex flex-col">
        <ReportTable
          title={`${
            viewMode === "pivot"
              ? "Time and Action Pivot Matrix"
              : "Time and Action Detail List"
          }${isFetching ? " (Loading...)" : ""}`}
          columns={viewMode === "pivot" ? pivotColumns : DETAIL_COLUMNS}
          rows={viewMode === "pivot" ? pivotRows : filteredRows}
          heightClass="flex-1 min-h-0"
          pageSize={24}
          showSerial
          exportTitle={`time_and_action_${viewMode}`}
          onExportExcel={(exportRows, visibleCols) =>
            exportTimeAndActionExcel({
              title:
                viewMode === "pivot"
                  ? "Time and Action Pivot Report"
                  : "Time and Action Detail Report",
              compCode,
              buyer,
              milestone: typeFilter,
              columns: visibleCols,
              rows: exportRows,
              fileName: `time_and_action_${viewMode}_${compCode || "all"}_${buyer || "all"}`,
            })
          }
        />
      </div>
    </div>
  );
};

export default TimeAndActionReport;
