import React, { useState } from "react";

export const MODERN_PALETTE = [
  "#4F46E5", // Indigo
  "#0EA5E9", // Sky Blue
  "#10B981", // Emerald
  "#F59E0B", // Amber
  "#8B5CF6", // Violet
  "#EC4899", // Pink
];

function shadeHex(hex, percent) {
  const num = parseInt(hex.replace("#", ""), 16);
  const amt = Math.round(2.55 * percent);
  const R = Math.min(255, Math.max(0, (num >> 16) + amt));
  const G = Math.min(255, Math.max(0, ((num >> 8) & 0x00ff) + amt));
  const B = Math.min(255, Math.max(0, (num & 0x0000ff) + amt));
  return `#${((1 << 24) | (R << 16) | (G << 8) | B).toString(16).slice(1)}`;
}

/**
 * 1. 3D Extruded Column Chart (Order Entry)
 */
export const ColumnChart3D = ({ data = [], accentColor = "#4F46E5", onSelect, is3D = true, rotation = 0 }) => {
  const [hovered, setHovered] = useState(null);

  const width = 560;
  const height = 260;
  const padLeft = 52;
  const padBottom = 38;
  const padTop = 28;
  const chartW = width - padLeft - 24;
  const chartH = height - padTop - padBottom;

  const maxVal = Math.max(...data.map((d) => d.value), 1);
  const slotW = data.length > 0 ? chartW / data.length : chartW;
  const barW = Math.min(36, slotW * 0.48);
  const dx = is3D ? 10 : 0;
  const dy = is3D ? 7 : 0;

  return (
    <div className="relative w-full">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-64 overflow-visible">
        <defs>
          <filter id="barShadow3d" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="2" dy="4" stdDeviation="3" floodOpacity={is3D ? "0.16" : "0.05"} />
          </filter>
        </defs>

        {is3D && (
          <polygon
            points={`${padLeft},${height - padBottom} ${padLeft + dx},${height - padBottom - dy} ${width - 14 + dx},${height - padBottom - dy} ${width - 14},${height - padBottom}`}
            fill="#E2E8F0"
          />
        )}

        {[0, 0.25, 0.5, 0.75, 1].map((t, idx) => {
          const y = padTop + chartH * (1 - t);
          const label = Math.round((maxVal * t) / 1000);
          return (
            <g key={idx}>
              <line x1={padLeft + dx} y1={y - dy} x2={width - 14 + dx} y2={y - dy} stroke="#E2E8F0" strokeDasharray="3 3" />
              <text x={padLeft - 8} y={y + 4} textAnchor="end" fontSize="10" fill="#64748B">{label}k</text>
            </g>
          );
        })}

        {data.map((d, i) => {
          const barH = Math.max(4, (d.value / maxVal) * chartH);
          const x = padLeft + i * slotW + (slotW - barW) / 2;
          const y = padTop + chartH - barH;
          const baseColor = d.color || accentColor;
          const isHov = hovered === i;

          return (
            <g
              key={d.label}
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(null)}
              onClick={() => onSelect && onSelect(d)}
              style={{ cursor: "pointer" }}
              filter="url(#barShadow3d)"
            >
              <g
                style={{
                  transformOrigin: `${x + barW / 2}px ${y + barH / 2}px`,
                  transform: `${isHov ? "translateY(-4px) " : ""}${rotation ? `rotateY(${rotation}deg)` : ""}`.trim() || undefined,
                  transition: "transform 0.12s linear",
                }}
              >
                <rect x={x} y={y} width={barW} height={barH} fill={baseColor} rx={is3D ? "1" : "4"} />
                {is3D && (
                  <>
                    <polygon points={`${x},${y} ${x + dx},${y - dy} ${x + barW + dx},${y - dy} ${x + barW},${y}`} fill={shadeHex(baseColor, 18)} />
                    <polygon points={`${x + barW},${y} ${x + barW + dx},${y - dy} ${x + barW + dx},${y + barH - dy} ${x + barW},${y + barH}`} fill={shadeHex(baseColor, -22)} />
                  </>
                )}
              </g>
              <text x={x + barW / 2 + dx / 2} y={y - dy - 5} textAnchor="middle" fontSize="10" fontWeight="600" fill="#334155">
                {(d.value / 1000).toFixed(1)}k
              </text>
              <text x={x + barW / 2} y={height - padBottom + 16} textAnchor="middle" fontSize="11" fontWeight="500" fill="#334155">
                {d.label}
              </text>
            </g>
          );
        })}
      </svg>

      {hovered !== null && data[hovered] && (
        <div className="absolute top-2 right-3 bg-slate-900 text-white text-xs rounded-lg px-3 py-2 shadow-lg pointer-events-none">
          <div className="font-semibold">{data[hovered].label}</div>
          <div>Qty: {data[hovered].value.toLocaleString()} pcs</div>
          {data[hovered].subValue !== undefined && (
            <div>Value: ${data[hovered].subValue.toLocaleString()}</div>
          )}
        </div>
      )}
    </div>
  );
};

/**
 * 2. 3D Extruded Pie / Donut Chart
 */
export const PieChart3D = ({ data = [], centerLabel = "Share", onSelect, is3D = true, rotation = 0 }) => {
  const [hovered, setHovered] = useState(null);
  const total = data.reduce((acc, d) => acc + d.value, 0) || 1;

  const cx = 135;
  const cy = 105;
  const rx = is3D ? 95 : 85;
  const ry = is3D ? 60 : 85;
  const depth = is3D ? 18 : 0;

  const slices = [];
  let startAngle = -Math.PI / 2 + (rotation * Math.PI) / 180;

  data.forEach((item, idx) => {
    const angle = (item.value / total) * Math.PI * 2;
    const endAngle = startAngle + angle;
    const color = MODERN_PALETTE[idx % MODERN_PALETTE.length];

    const x1 = cx + rx * Math.cos(startAngle);
    const y1 = cy + ry * Math.sin(startAngle);
    const x2 = cx + rx * Math.cos(endAngle);
    const y2 = cy + ry * Math.sin(endAngle);
    const largeArc = angle > Math.PI ? 1 : 0;

    slices.push({
      ...item,
      color,
      sideColor: shadeHex(color, -26),
      topPath: `M ${cx} ${cy} L ${x1} ${y1} A ${rx} ${ry} 0 ${largeArc} 1 ${x2} ${y2} Z`,
      sidePath: `M ${x1} ${y1} A ${rx} ${ry} 0 ${largeArc} 1 ${x2} ${y2} L ${x2} ${y2 + depth} A ${rx} ${ry} 0 ${largeArc} 0 ${x1} ${y1 + depth} Z`,
      pct: ((item.value / total) * 100).toFixed(1),
      midAngle: startAngle + angle / 2,
    });
    startAngle = endAngle;
  });

  return (
    <div className="flex flex-col sm:flex-row items-center gap-4">
      <svg viewBox="0 0 270 230" className="w-60 h-52 overflow-visible shrink-0">
        {is3D &&
          slices.map((s, i) => (
            <path key={`side-${i}`} d={s.sidePath} fill={s.sideColor} stroke="#fff" strokeWidth="0.5" opacity={hovered === null || hovered === i ? 1 : 0.45} />
          ))}
        {slices.map((s, i) => {
          const offset = hovered === i ? 6 : 0;
          return (
            <path
              key={`top-${i}`}
              d={s.topPath}
              fill={s.color}
              stroke="#fff"
              strokeWidth="1.2"
              opacity={hovered === null || hovered === i ? 1 : 0.6}
              style={{
                cursor: "pointer",
                transform: `translate(${Math.cos(s.midAngle) * offset}px, ${Math.sin(s.midAngle) * offset}px)`,
                transition: "transform 0.2s ease, opacity 0.2s ease",
              }}
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(null)}
              onClick={() => onSelect && onSelect(s)}
            />
          );
        })}
        <ellipse cx={cx} cy={cy} rx={is3D ? 36 : 38} ry={is3D ? 22 : 38} fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="2" />
        <text x={cx} y={cy + 4} textAnchor="middle" fontSize="11" fontWeight="700" fill="#1E293B">
          {hovered !== null ? `${slices[hovered].pct}%` : centerLabel}
        </text>
      </svg>

      <div className="flex-1 w-full space-y-1.5">
        {slices.map((s, i) => (
          <div
            key={s.label}
            onMouseEnter={() => setHovered(i)}
            onMouseLeave={() => setHovered(null)}
            onClick={() => onSelect && onSelect(s)}
            className={`flex items-center justify-between text-xs px-2.5 py-1.5 rounded-md cursor-pointer transition ${hovered === i ? "bg-slate-100 font-semibold" : ""}`}
          >
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ backgroundColor: s.color }} />
              <span className="text-slate-700">{s.label}</span>
            </div>
            <span className="text-slate-900 font-medium">{s.pct}%</span>
          </div>
        ))}
      </div>
    </div>
  );
};

/**
 * 3. 3D Horizontal Progress Bars
 */
export const HorizontalBar3D = ({ data = [], onSelect }) => {
  const maxVal = Math.max(...data.map((d) => d.value), 1);
  return (
    <div className="space-y-3.5">
      {data.map((item, idx) => {
        const pct = Math.max(6, (item.value / maxVal) * 100);
        const color = MODERN_PALETTE[idx % MODERN_PALETTE.length];
        return (
          <div
            key={item.label}
            onClick={() => onSelect && onSelect(item)}
            className={`space-y-1 ${onSelect ? "cursor-pointer hover:opacity-85" : ""}`}
          >
            <div className="flex justify-between text-xs font-medium text-slate-700">
              <span>{item.label}</span>
              <span className="font-semibold text-slate-900">{item.value.toLocaleString()}</span>
            </div>
            <div className="w-full h-4 bg-slate-100 rounded-md overflow-hidden shadow-inner p-0.5">
              <div
                className="h-full rounded transition-all duration-500"
                style={{
                  width: `${pct}%`,
                  background: `linear-gradient(180deg, ${shadeHex(color, 16)} 0%, ${color} 60%, ${shadeHex(color, -22)} 100%)`,
                  boxShadow: "0 2px 4px rgba(0,0,0,0.16)",
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

/**
 * 4. 3D Grouped Bar Chart (Purchase: Received vs Approved/Pending)
 */
export const GroupedBar3D = ({ data = [], primaryLabel = "Received", secondaryLabel = "Ordered", onSelect }) => {
  const [hovered, setHovered] = useState(null);
  const width = 540;
  const height = 240;
  const padLeft = 50;
  const padBottom = 34;
  const padTop = 22;
  const chartW = width - padLeft - 20;
  const chartH = height - padTop - padBottom;

  const maxVal = Math.max(...data.flatMap((d) => [d.primary, d.secondary]), 1);
  const slotW = data.length > 0 ? chartW / data.length : chartW;
  const barW = Math.min(20, slotW * 0.28);
  const dx = 7;
  const dy = 5;

  const drawBar = (x, val, color) => {
    const h = Math.max(4, (val / maxVal) * chartH);
    const y = padTop + chartH - h;
    return (
      <g>
        <rect x={x} y={y} width={barW} height={h} fill={color} />
        <polygon points={`${x},${y} ${x + dx},${y - dy} ${x + barW + dx},${y - dy} ${x + barW},${y}`} fill={shadeHex(color, 18)} />
        <polygon points={`${x + barW},${y} ${x + barW + dx},${y - dy} ${x + barW + dx},${y + h - dy} ${x + barW},${y + h}`} fill={shadeHex(color, -22)} />
      </g>
    );
  };

  return (
    <div className="relative">
      <div className="flex items-center gap-4 text-xs mb-2">
        <span className="inline-flex items-center gap-1.5 text-slate-600"><span className="w-3 h-3 rounded-sm bg-emerald-500" /> {primaryLabel}</span>
        <span className="inline-flex items-center gap-1.5 text-slate-600"><span className="w-3 h-3 rounded-sm bg-sky-500" /> {secondaryLabel}</span>
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-56 overflow-visible">
        <polygon points={`${padLeft},${height - padBottom} ${padLeft + dx},${height - padBottom - dy} ${width - 12 + dx},${height - padBottom - dy} ${width - 12},${height - padBottom}`} fill="#E2E8F0" />
        {[0, 0.5, 1].map((t, i) => {
          const y = padTop + chartH * (1 - t);
          return (
            <g key={i}>
              <line x1={padLeft + dx} y1={y - dy} x2={width - 12 + dx} y2={y - dy} stroke="#E2E8F0" strokeDasharray="3 3" />
              <text x={padLeft - 6} y={y + 4} textAnchor="end" fontSize="10" fill="#64748B">${Math.round((maxVal * t) / 1000)}k</text>
            </g>
          );
        })}
        {data.map((d, i) => {
          const gx = padLeft + i * slotW + slotW * 0.22;
          return (
            <g key={d.label} onMouseEnter={() => setHovered(i)} onMouseLeave={() => setHovered(null)} onClick={() => onSelect && onSelect(d)} style={{ cursor: "pointer" }}>
              {drawBar(gx, d.primary, "#10B981")}
              {drawBar(gx + barW + 6, d.secondary, "#0EA5E9")}
              <text x={gx + barW + 2} y={height - padBottom + 16} textAnchor="middle" fontSize="11" fill="#334155" fontWeight="500">{d.label}</text>
            </g>
          );
        })}
      </svg>
      {hovered !== null && data[hovered] && (
        <div className="absolute top-2 right-2 bg-slate-900 text-white text-xs rounded-lg px-3 py-2 shadow-lg pointer-events-none">
          <div className="font-semibold">{data[hovered].label}</div>
          <div>{primaryLabel}: ${data[hovered].primary.toLocaleString()}</div>
          <div>{secondaryLabel}: ${data[hovered].secondary.toLocaleString()}</div>
        </div>
      )}
    </div>
  );
};

/**
 * 5. 3D Procurement Funnel Chart (Purchase Pipeline)
 */
export const Funnel3D = ({ stages = [], onSelect, is3D = true, rotation = 0 }) => {
  const maxVal = Math.max(...stages.map((s) => s.value), 1);
  return (
    <div className="space-y-3 py-1">
      {stages.map((s, i) => {
        const w = Math.max(36, (s.value / maxVal) * 100);
        const color = MODERN_PALETTE[i % MODERN_PALETTE.length];
        const tilt = rotation ? (Math.sin(((rotation + i * 50) * Math.PI) / 180) * 18).toFixed(2) : 0;
        return (
          <div key={s.label} className="flex flex-col items-center">
            <div
              onClick={() => onSelect && onSelect(s)}
              className={`h-10 rounded-lg flex items-center justify-between px-4 text-white text-xs font-semibold transition-all duration-150 ${onSelect ? "cursor-pointer hover:scale-[1.02]" : ""}`}
              style={{
                width: `${w}%`,
                transform: rotation ? `perspective(500px) rotateX(${tilt}deg)` : undefined,
                background: is3D
                  ? `linear-gradient(135deg, ${shadeHex(color, 12)} 0%, ${color} 65%, ${shadeHex(color, -18)} 100%)`
                  : color,
                boxShadow: is3D ? `0 5px 0 ${shadeHex(color, -28)}, 0 8px 14px rgba(15,23,42,0.12)` : "none",
              }}
            >
              <span>{s.label}</span>
              <span>${(s.value / 1000).toFixed(0)}k</span>
            </div>
          </div>
        );
      })}
    </div>
  );
};

/**
 * 6. 3D Layered Area / Ribbon Chart (Garments Output vs Target)
 */
export const AreaChart3D = ({ data = [], onSelect, is3D = true, rotation = 0 }) => {
  const width = 560;
  const height = 240;
  const padL = 48;
  const padB = 34;
  const padT = 20;
  const chartW = width - padL - 20;
  const chartH = height - padT - padB;
  const maxVal = Math.max(...data.flatMap((d) => [d.target, d.actual]), 1);
  const stepX = data.length > 1 ? chartW / (data.length - 1) : chartW;

  const toPoints = (key) =>
    data.map((d, i) => [padL + i * stepX, padT + chartH - (d[key] / maxVal) * chartH]);

  const targetPts = toPoints("target");
  const actualPts = toPoints("actual");

  const areaPath = (pts) =>
    pts.length
      ? `M ${pts[0][0]},${padT + chartH} ` +
        pts.map((p) => `L ${p[0]},${p[1]}`).join(" ") +
        ` L ${pts[pts.length - 1][0]},${padT + chartH} Z`
      : "";

  const linePath = (pts) =>
    pts.length ? `M ` + pts.map((p) => `${p[0]},${p[1]}`).join(" L ") : "";

  return (
    <div>
      <div className="flex items-center gap-4 text-xs mb-2">
        <span className="inline-flex items-center gap-1.5 text-slate-600"><span className="w-3 h-3 rounded-sm bg-sky-400" /> Target</span>
        <span className="inline-flex items-center gap-1.5 text-slate-600"><span className="w-3 h-3 rounded-sm bg-violet-600" /> Actual Produced</span>
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-56 overflow-visible">
        <defs>
          <linearGradient id="areaTarget" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0EA5E9" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#0EA5E9" stopOpacity="0.04" />
          </linearGradient>
          <linearGradient id="areaActual" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7C3AED" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#7C3AED" stopOpacity="0.08" />
          </linearGradient>
        </defs>

        {[0, 0.5, 1].map((t, i) => {
          const y = padT + chartH * (1 - t);
          return (
            <g key={i}>
              <line x1={padL} y1={y} x2={width - 20} y2={y} stroke="#E2E8F0" strokeDasharray="3 3" />
              <text x={padL - 8} y={y + 4} textAnchor="end" fontSize="10" fill="#64748B">{Math.round((maxVal * t) / 1000)}k</text>
            </g>
          );
        })}

        <path d={areaPath(targetPts)} fill="url(#areaTarget)" />
        <path d={linePath(targetPts)} fill="none" stroke="#0EA5E9" strokeWidth="2.5" strokeDasharray="5 4" />

        <path d={areaPath(actualPts)} fill="url(#areaActual)" />
        <path d={linePath(actualPts)} fill="none" stroke="#6D28D9" strokeWidth="3" />

        {actualPts.map(([x, y], i) => (
          <g key={i} onClick={() => onSelect && onSelect(data[i])} style={{ cursor: onSelect ? "pointer" : "default" }}>
            <g
              style={{
                transformOrigin: `${x}px ${y}px`,
                transform: rotation ? `rotate(${rotation}deg)` : undefined,
              }}
            >
              <circle cx={x} cy={y} r="7.5" fill="none" stroke="#8B5CF6" strokeWidth="1.5" strokeDasharray="3 3" />
              <circle cx={x} cy={y} r="4.5" fill="#6D28D9" stroke="#fff" strokeWidth="1.5" />
            </g>
            <text x={x} y={height - padB + 16} textAnchor="middle" fontSize="11" fill="#334155" fontWeight="500">{data[i].label}</text>
          </g>
        ))}
      </svg>
    </div>
  );
};

/**
 * 7. 3D Circular Gauge Ring (Garments KPIs)
 */
export const Gauge3D = ({ value = 0, label = "", subLabel = "", color = "#4F46E5" }) => {
  const r = 38;
  const circ = 2 * Math.PI * r;
  const pct = Math.min(100, Math.max(0, Number(value)));
  const offset = circ - (pct / 100) * circ;

  return (
    <div className="bg-white rounded-xl p-4 border border-slate-200/90 shadow-[0_8px_22px_rgba(15,23,42,0.08)] hover:shadow-[0_12px_28px_rgba(15,23,42,0.12)] transition-shadow flex items-center gap-4">
      <svg viewBox="0 0 100 100" className="w-20 h-20 shrink-0 -rotate-90">
        <circle cx="50" cy="50" r={r} fill="none" stroke="#E2E8F0" strokeWidth="10" />
        <circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 0.6s ease" }}
        />
      </svg>
      <div>
        <div className="text-2xl font-bold text-slate-900">{value}%</div>
        <div className="text-xs font-semibold text-slate-700">{label}</div>
        <div className="text-[11px] text-slate-500">{subLabel}</div>
      </div>
    </div>
  );
};

/**
 * 8. 3D Stacked Composition Bar (HR Payroll Breakdown)
 */
export const StackedBar3D = ({ data = [], onSelect, is3D = true, rotation = 0 }) => {
  const maxTotal = Math.max(...data.map((d) => d.net + d.ot + d.stat), 1);

  return (
    <div className="space-y-3.5">
      <div className="flex flex-wrap items-center gap-4 text-xs mb-1">
        <span className="inline-flex items-center gap-1.5 text-slate-600"><span className="w-3 h-3 rounded-sm bg-indigo-600" /> Net Pay</span>
        <span className="inline-flex items-center gap-1.5 text-slate-600"><span className="w-3 h-3 rounded-sm bg-amber-500" /> OT Wages</span>
        <span className="inline-flex items-center gap-1.5 text-slate-600"><span className="w-3 h-3 rounded-sm bg-emerald-500" /> PF & ESI</span>
      </div>
      {data.map((d, idx) => {
        const total = d.net + d.ot + d.stat;
        const wNet = (d.net / maxTotal) * 100;
        const wOt = (d.ot / maxTotal) * 100;
        const wStat = (d.stat / maxTotal) * 100;
        const barRoll = rotation ? `rotateX(${(Math.sin(((rotation + idx * 60) * Math.PI) / 180) * 28).toFixed(1)}deg)` : undefined;
        return (
          <div
            key={d.label}
            onClick={() => onSelect && onSelect(d)}
            className={`space-y-1 ${onSelect ? "cursor-pointer hover:opacity-85" : ""}`}
          >
            <div className="flex justify-between text-xs font-medium text-slate-700">
              <span>{d.label}</span>
              <span className="font-semibold text-slate-900">₹{(total / 100000).toFixed(2)} L</span>
            </div>
            <div
              className="w-full h-5 bg-slate-100 rounded-lg overflow-hidden flex shadow-inner p-0.5 gap-0.5 transition-transform duration-150"
              style={{ transform: barRoll }}
            >
              <div style={{ width: `${wNet}%`, background: "linear-gradient(180deg,#6366F1,#4338CA)" }} className="h-full rounded-l" title={`Net: ₹${d.net.toLocaleString()}`} />
              <div style={{ width: `${wOt}%`, background: "linear-gradient(180deg,#FBBF24,#D97706)" }} className="h-full" title={`OT: ₹${d.ot.toLocaleString()}`} />
              <div style={{ width: `${wStat}%`, background: "linear-gradient(180deg,#34D399,#059669)" }} className="h-full rounded-r" title={`PF+ESI: ₹${d.stat.toLocaleString()}`} />
            </div>
          </div>
        );
      })}
    </div>
  );
};
