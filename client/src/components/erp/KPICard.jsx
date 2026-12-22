import React from "react";
import { TrendingUp, TrendingDown } from "lucide-react";

/**
 * Compact Enterprise KPI Card with sparkline and drill-down support
 */
const KPICard = ({
  title,
  value,
  subValue,
  growth,
  prevLabel = "vs last period",
  icon: Icon,
  accentColor = "#4F46E5",
  sparkline = [],
  onClick,
}) => {
  const isPositive = growth >= 0;

  // Mini SVG sparkline path
  const renderSparkline = () => {
    if (!sparkline.length) return null;
    const w = 72;
    const h = 24;
    const min = Math.min(...sparkline);
    const max = Math.max(...sparkline);
    const range = max - min || 1;
    const pts = sparkline
      .map((v, i) => {
        const x = (i / Math.max(1, sparkline.length - 1)) * w;
        const y = h - ((v - min) / range) * (h - 4) - 2;
        return `${x},${y}`;
      })
      .join(" ");

    return (
      <svg width={w} height={h} className="overflow-visible shrink-0">
        <polyline
          fill="none"
          stroke={accentColor}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={pts}
        />
      </svg>
    );
  };

  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-lg border border-slate-200/90 px-3 py-2 shadow-[0_4px_12px_rgba(15,23,42,0.06)] transition-all ${
        onClick
          ? "cursor-pointer hover:border-indigo-300 hover:shadow-[0_6px_16px_rgba(15,23,42,0.1)]"
          : ""
      }`}
      style={{ borderLeft: `3px solid ${accentColor}` }}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 truncate">
          {title}
        </span>
        {Icon && (
          <div
            className="w-6 h-6 rounded-md flex items-center justify-center shrink-0"
            style={{ backgroundColor: `${accentColor}15`, color: accentColor }}
          >
            <Icon size={14} />
          </div>
        )}
      </div>

      <div className="mt-1 flex items-end justify-between gap-2">
        <div>
          <div className="text-lg font-bold text-slate-900 leading-tight">
            {value}
          </div>
          {subValue && (
            <div className="text-[10px] text-slate-500 mt-0.5">{subValue}</div>
          )}
        </div>
        {renderSparkline()}
      </div>

      {growth !== undefined && (
        <div className="mt-2 pt-1.5 border-t border-slate-100 flex items-center justify-between text-[11px]">
          <span
            className={`inline-flex items-center gap-0.5 font-semibold ${
              isPositive ? "text-emerald-600" : "text-rose-600"
            }`}
          >
            {isPositive ? (
              <TrendingUp size={12} />
            ) : (
              <TrendingDown size={12} />
            )}
            {isPositive ? "+" : ""}
            {growth}%
          </span>
          <span className="text-slate-400">{prevLabel}</span>
        </div>
      )}
    </div>
  );
};

export default KPICard;
