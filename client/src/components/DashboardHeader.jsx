import React, { useContext } from "react";
import { RotateCcw } from "lucide-react";
import { ColorContext } from "../scenes/global/context/ColorContext";

/**
 * Uniform modern page header shared across all dashboard reports.
 */
const DashboardHeader = ({
  title,
  subtitle,
  icon: Icon,
  badgeText,
  onReset,
  children,
}) => {
  const { color } = useContext(ColorContext);
  const accent = color || "#4F46E5";

  return (
    <div className="bg-white rounded-xl border border-slate-200/90 shadow-[0_4px_14px_rgba(15,23,42,0.05)] px-4 py-3 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2.5">
      <div className="flex items-center gap-3">
        <div
          className="w-9 h-9 rounded-lg flex items-center justify-center text-white shadow-sm shrink-0"
          style={{
            background: `linear-gradient(135deg, #0F172A 0%, ${accent} 100%)`,
          }}
        >
          {Icon && <Icon size={18} />}
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-base font-bold text-slate-900 leading-tight">
              {title}
            </h1>
            {badgeText && (
              <span
                className="text-[10px] font-semibold px-2 py-0.5 rounded-full border"
                style={{
                  color: accent,
                  borderColor: `${accent}33`,
                  backgroundColor: `${accent}12`,
                }}
              >
                {badgeText}
              </span>
            )}
          </div>
          {subtitle && (
            <p className="text-[11px] text-slate-500 mt-0.5">{subtitle}</p>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {children}
        {onReset && (
          <button
            onClick={onReset}
            className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 transition"
          >
            <RotateCcw size={13} />
            Reset
          </button>
        )}
      </div>
    </div>
  );
};

export default DashboardHeader;
