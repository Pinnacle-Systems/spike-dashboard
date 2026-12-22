import React, { useState } from "react";
import { MODERN_PALETTE } from "./Chart3D";

function shadeHex(hex, percent) {
  const num = parseInt(hex.replace("#", ""), 16);
  const amt = Math.round(2.55 * percent);
  const R = Math.min(255, Math.max(0, (num >> 16) + amt));
  const G = Math.min(255, Math.max(0, ((num >> 8) & 0x00ff) + amt));
  const B = Math.min(255, Math.max(0, (num & 0x0000ff) + amt));
  return `#${((1 << 24) | (R << 16) | (G << 8) | B).toString(16).slice(1)}`;
}

/* =========================================================
 * SALES ANALYTICS — 4 UNIQUE CHARTS
 * 1. SplineLineChart3D (Smooth Bezier Line + 3D Sphere Nodes)
 * 2. TreemapChart3D (3D Beveled Treemap Blocks)
 * 3. RadarChart3D (3D Spider / Radar Polygon)
 * 4. WaterfallChart3D (3D Revenue Bridge Waterfall)
 * ========================================================= */

export const SplineLineChart3D = ({ data = [], onSelect, is3D = true, rotation = 0 }) => {
  const [hovered, setHovered] = useState(null);
  const width = 560;
  const height = 250;
  const padL = 52;
  const padB = 34;
  const padT = 24;
  const chartW = width - padL - 24;
  const chartH = height - padT - padB;
  const maxVal = Math.max(...data.map((d) => d.value), 1);
  const stepX = data.length > 1 ? chartW / (data.length - 1) : chartW;

  const pts = data.map((d, i) => [
    padL + i * stepX,
    padT + chartH - (d.value / maxVal) * chartH,
  ]);

  const smoothPath = pts.reduce((acc, p, i, arr) => {
    if (i === 0) return `M ${p[0]},${p[1]}`;
    const prev = arr[i - 1];
    const cx = (prev[0] + p[0]) / 2;
    return `${acc} C ${cx},${prev[1]} ${cx},${p[1]} ${p[0]},${p[1]}`;
  }, "");

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-60 overflow-visible">
        <defs>
          <filter id="splineShadow" x="-10%" y="-10%" width="120%" height="140%">
            <feDropShadow dx="0" dy={is3D ? "6" : "0"} stdDeviation={is3D ? "4" : "0"} floodColor="#4F46E5" floodOpacity="0.35" />
          </filter>
          <radialGradient id="nodeSphere" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#A5B4FC" />
            <stop offset="55%" stopColor="#4F46E5" />
            <stop offset="100%" stopColor="#312E81" />
          </radialGradient>
        </defs>

        {[0, 0.25, 0.5, 0.75, 1].map((t, i) => {
          const y = padT + chartH * (1 - t);
          return (
            <g key={i}>
              <line x1={padL} y1={y} x2={width - 24} y2={y} stroke="#E2E8F0" strokeDasharray="3 3" />
              <text x={padL - 8} y={y + 4} textAnchor="end" fontSize="10" fill="#64748B">
                ${Math.round((maxVal * t) / 1000)}k
              </text>
            </g>
          );
        })}

        <path d={smoothPath} fill="none" stroke="#4F46E5" strokeWidth="3.5" filter="url(#splineShadow)" />

        {pts.map(([x, y], i) => (
          <g
            key={i}
            onMouseEnter={() => setHovered(i)}
            onMouseLeave={() => setHovered(null)}
            onClick={() => onSelect && onSelect(data[i])}
            style={{ cursor: "pointer" }}
          >
            <g
              style={{
                transformOrigin: `${x}px ${y}px`,
                transform: rotation ? `rotate(${rotation}deg)` : undefined,
              }}
            >
              <circle cx={x} cy={y} r={hovered === i ? 10 : 8} fill="none" stroke="#6366F1" strokeWidth="1.5" strokeDasharray="3 3" />
              <circle cx={x} cy={y} r={hovered === i ? 7.5 : 5.5} fill={is3D ? "url(#nodeSphere)" : "#4F46E5"} stroke="#fff" strokeWidth="1.5" />
            </g>
            <text x={x} y={y - 12} textAnchor="middle" fontSize="10" fontWeight="600" fill="#334155">
              ${(data[i].value / 1000).toFixed(0)}k
            </text>
            <text x={x} y={height - padB + 18} textAnchor="middle" fontSize="11" fontWeight="500" fill="#334155">
              {data[i].label}
            </text>
          </g>
        ))}
      </svg>
      {hovered !== null && data[hovered] && (
        <div className="absolute top-2 right-2 bg-slate-900 text-white text-xs rounded-lg px-3 py-1.5 shadow-lg pointer-events-none">
          <div className="font-semibold">{data[hovered].label}</div>
          <div>Revenue: ${data[hovered].value.toLocaleString()}</div>
        </div>
      )}
    </div>
  );
};

export const TreemapChart3D = ({ data = [], onSelect, is3D = true, rotation = 0 }) => {
  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  return (
    <div className="grid grid-cols-4 gap-2 h-60">
      {data.slice(0, 8).map((item, i) => {
        const color = MODERN_PALETTE[i % MODERN_PALETTE.length];
        const span = i < 2 ? "col-span-2 row-span-2" : i < 4 ? "col-span-2" : "col-span-1";
        const pct = ((item.value / total) * 100).toFixed(1);
        const tileTilt = rotation ? (Math.sin(((rotation + i * 45) * Math.PI) / 180) * 14).toFixed(2) : 0;
        return (
          <div
            key={item.label}
            onClick={() => onSelect && onSelect(item)}
            className={`${span} rounded-lg p-2.5 text-white flex flex-col justify-between cursor-pointer transition-transform duration-150 hover:scale-[1.02]`}
            style={{
              transform: rotation ? `perspective(500px) rotateY(${tileTilt}deg)` : undefined,
              background: is3D
                ? `linear-gradient(145deg, ${shadeHex(color, 14)} 0%, ${color} 65%, ${shadeHex(color, -22)} 100%)`
                : color,
              boxShadow: is3D ? `0 4px 0 ${shadeHex(color, -28)}, 0 6px 12px rgba(15,23,42,0.12)` : "none",
            }}
          >
            <div className="text-xs font-bold truncate">{item.label}</div>
            <div className="flex items-end justify-between text-[11px] opacity-95">
              <span>${(item.value / 1000).toFixed(0)}k</span>
              <span className="font-semibold">{pct}%</span>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const RadarChart3D = ({ data = [], onSelect, is3D = true, rotation = 0 }) => {
  const cx = 140;
  const cy = 115;
  const maxR = 82;
  const maxVal = Math.max(...data.map((d) => d.value), 1);
  const n = data.length || 1;
  const rotRad = (rotation * Math.PI) / 180;

  const getPoint = (idx, ratio) => {
    const angle = -Math.PI / 2 + rotRad + (idx / n) * Math.PI * 2;
    return [cx + maxR * ratio * Math.cos(angle), cy + maxR * ratio * Math.sin(angle)];
  };

  const polyPts = data.map((d, i) => getPoint(i, d.value / maxVal).join(",")).join(" ");

  return (
    <div className="flex items-center justify-center">
      <svg viewBox="0 0 280 230" className="w-full h-60 overflow-visible">
        {[0.25, 0.5, 0.75, 1].map((ring, idx) => (
          <polygon
            key={idx}
            points={data.map((_, i) => getPoint(i, ring).join(",")).join(" ")}
            fill="none"
            stroke="#CBD5E1"
            strokeDasharray={idx < 3 ? "2 2" : undefined}
          />
        ))}
        {data.map((d, i) => {
          const [x, y] = getPoint(i, 1);
          const [lx, ly] = getPoint(i, 1.18);
          return (
            <g key={d.label}>
              <line x1={cx} y1={cy} x2={x} y2={y} stroke="#CBD5E1" />
              <text x={lx} y={ly + 3} textAnchor="middle" fontSize="10" fontWeight="600" fill="#334155">
                {d.label}
              </text>
            </g>
          );
        })}
        <polygon
          points={polyPts}
          fill="#4F46E5"
          fillOpacity={is3D ? "0.35" : "0.22"}
          stroke="#4F46E5"
          strokeWidth="2.5"
        />
        {data.map((d, i) => {
          const [px, py] = getPoint(i, d.value / maxVal);
          return (
            <circle
              key={d.label}
              cx={px}
              cy={py}
              r="5"
              fill="#4F46E5"
              stroke="#fff"
              strokeWidth="2"
              className="cursor-pointer"
              onClick={() => onSelect && onSelect(d)}
            />
          );
        })}
      </svg>
    </div>
  );
};

export const WaterfallChart3D = ({ data = [], onSelect, is3D = true, rotation = 0 }) => {
  const width = 540;
  const height = 240;
  const padL = 52;
  const padB = 34;
  const padT = 24;
  const chartW = width - padL - 20;
  const chartH = height - padT - padB;

  let running = 0;
  const bars = data.map((d) => {
    if (d.isTotal) {
      return { ...d, start: 0, end: running || d.value };
    }
    const start = running;
    running += d.value;
    return { ...d, start, end: running };
  });

  const maxVal = Math.max(...bars.flatMap((b) => [Math.abs(b.start), Math.abs(b.end)]), 1);
  const slotW = bars.length ? chartW / bars.length : chartW;
  const barW = Math.min(42, slotW * 0.55);
  const dx = is3D ? 8 : 0;
  const dy = is3D ? 6 : 0;

  return (
    <div>
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-60 overflow-visible">
        {[0, 0.5, 1].map((t, i) => {
          const y = padT + chartH * (1 - t);
          return (
            <g key={i}>
              <line x1={padL} y1={y} x2={width - 20} y2={y} stroke="#E2E8F0" strokeDasharray="3 3" />
              <text x={padL - 8} y={y + 4} textAnchor="end" fontSize="10" fill="#64748B">
                ${Math.round((maxVal * t) / 1000)}k
              </text>
            </g>
          );
        })}

        {bars.map((b, i) => {
          const topVal = Math.max(b.start, b.end);
          const botVal = Math.min(b.start, b.end);
          const yTop = padT + chartH - (topVal / maxVal) * chartH;
          const yBot = padT + chartH - (botVal / maxVal) * chartH;
          const h = Math.max(6, yBot - yTop);
          const x = padL + i * slotW + (slotW - barW) / 2;
          const color = b.isTotal ? "#4F46E5" : b.value >= 0 ? "#10B981" : "#F43F5E";

          return (
            <g key={b.label} onClick={() => onSelect && onSelect(b)} style={{ cursor: "pointer" }}>
              <g
                style={{
                  transformOrigin: `${x + barW / 2}px ${yTop + h / 2}px`,
                  transform: rotation ? `rotateY(${rotation}deg)` : undefined,
                  transition: "transform 0.12s linear",
                }}
              >
                <rect x={x} y={yTop} width={barW} height={h} fill={color} rx={is3D ? "1" : "3"} />
                {is3D && (
                  <>
                    <polygon points={`${x},${yTop} ${x + dx},${yTop - dy} ${x + barW + dx},${yTop - dy} ${x + barW},${yTop}`} fill={shadeHex(color, 16)} />
                    <polygon points={`${x + barW},${yTop} ${x + barW + dx},${yTop - dy} ${x + barW + dx},${yTop + h - dy} ${x + barW},${yTop + h}`} fill={shadeHex(color, -20)} />
                  </>
                )}
              </g>
              <text x={x + barW / 2} y={yTop - dy - 5} textAnchor="middle" fontSize="10" fontWeight="600" fill="#334155">
                {b.value >= 0 ? "+" : ""}${(b.value / 1000).toFixed(0)}k
              </text>
              <text x={x + barW / 2} y={height - padB + 16} textAnchor="middle" fontSize="10" fontWeight="500" fill="#334155">
                {b.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

/* =========================================================
 * PURCHASE ANALYTICS — 4 UNIQUE CHARTS
 * 5. LollipopChart3D (3D Stems + Glossy Spheres)
 * 6. ScatterBubbleChart3D (3D Supplier Bubbles)
 * 7. RosePolarChart3D (3D Nightingale Rose Polar Chart)
 * 8. BulletChart3D (3D Budget Target vs Actual Bullet Bars)
 * ========================================================= */

export const LollipopChart3D = ({ data = [], onSelect, is3D = true, rotation = 0 }) => {
  const [hovered, setHovered] = useState(null);
  const width = 560;
  const height = 250;
  const padL = 52;
  const padB = 34;
  const padT = 26;
  const chartW = width - padL - 24;
  const chartH = height - padT - padB;
  const maxVal = Math.max(...data.map((d) => d.value), 1);
  const slotW = data.length ? chartW / data.length : chartW;

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-60 overflow-visible">
        <defs>
          <radialGradient id="lolliSphere" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#7DD3FC" />
            <stop offset="55%" stopColor="#0EA5E9" />
            <stop offset="100%" stopColor="#0369A1" />
          </radialGradient>
        </defs>

        {[0, 0.5, 1].map((t, i) => {
          const y = padT + chartH * (1 - t);
          return (
            <g key={i}>
              <line x1={padL} y1={y} x2={width - 24} y2={y} stroke="#E2E8F0" strokeDasharray="3 3" />
              <text x={padL - 8} y={y + 4} textAnchor="end" fontSize="10" fill="#64748B">
                ${Math.round((maxVal * t) / 1000)}k
              </text>
            </g>
          );
        })}

        {data.map((d, i) => {
          const x = padL + i * slotW + slotW / 2;
          const y = padT + chartH - (d.value / maxVal) * chartH;
          const yBase = padT + chartH;
          return (
            <g
              key={d.label}
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(null)}
              onClick={() => onSelect && onSelect(d)}
              style={{ cursor: "pointer" }}
            >
              <g
                style={{
                  transformOrigin: `${x}px ${(yBase + y) / 2}px`,
                  transform: rotation ? `rotateY(${rotation}deg)` : undefined,
                  transition: "transform 0.12s linear",
                }}
              >
                <line x1={x} y1={yBase} x2={x} y2={y} stroke="#0284C7" strokeWidth={is3D ? "4" : "2.5"} strokeLinecap="round" />
                <circle cx={x} cy={y} r={hovered === i ? 12 : 9.5} fill={is3D ? "url(#lolliSphere)" : "#0EA5E9"} stroke="#fff" strokeWidth="2" />
              </g>
              <text x={x} y={y - 14} textAnchor="middle" fontSize="10" fontWeight="600" fill="#334155">
                ${(d.value / 1000).toFixed(0)}k
              </text>
              <text x={x} y={yBase + 18} textAnchor="middle" fontSize="11" fontWeight="500" fill="#334155">
                {d.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

export const ScatterBubbleChart3D = ({ data = [], onSelect, is3D = true, rotation = 0 }) => {
  const [hovered, setHovered] = useState(null);
  const width = 460;
  const height = 240;
  const padL = 44;
  const padB = 34;
  const padT = 22;
  const chartW = width - padL - 20;
  const chartH = height - padT - padB;
  const maxSpend = Math.max(...data.map((d) => d.value), 1);
  const maxPos = Math.max(...data.map((d) => d.pos || 10), 1);

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-60 overflow-visible">
        {[0, 0.5, 1].map((t, i) => {
          const y = padT + chartH * (1 - t);
          return (
            <g key={i}>
              <line x1={padL} y1={y} x2={width - 20} y2={y} stroke="#E2E8F0" strokeDasharray="3 3" />
              <text x={padL - 6} y={y + 4} textAnchor="end" fontSize="9" fill="#64748B">
                ${Math.round((maxSpend * t) / 1000)}k
              </text>
            </g>
          );
        })}

        {data.map((d, i) => {
          const x = padL + ((d.pos || i + 1) / maxPos) * (chartW - 20);
          const y = padT + chartH - (d.value / maxSpend) * chartH;
          const r = Math.max(10, Math.min(24, (d.value / maxSpend) * 24));
          const color = MODERN_PALETTE[i % MODERN_PALETTE.length];
          return (
            <g
              key={d.label}
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(null)}
              onClick={() => onSelect && onSelect(d)}
              style={{ cursor: "pointer" }}
            >
              <g
                style={{
                  transformOrigin: `${x}px ${y}px`,
                  transform: rotation ? `rotate(${rotation}deg)` : undefined,
                }}
              >
                <circle
                  cx={x}
                  cy={y}
                  r={hovered === i ? r + 3 : r}
                  fill={color}
                  fillOpacity={is3D ? "0.85" : "0.75"}
                  stroke="#fff"
                  strokeWidth="2"
                />
                {is3D && (
                  <circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.25} fill="#ffffff" fillOpacity="0.45" />
                )}
              </g>
              <text x={x} y={y + r + 11} textAnchor="middle" fontSize="9" fontWeight="600" fill="#334155">
                {d.label.split(" ")[0]}
              </text>
            </g>
          );
        })}
        <text x={width / 2} y={height - 4} textAnchor="middle" fontSize="10" fill="#64748B">
          Purchase Order Volume →
        </text>
      </svg>
      {hovered !== null && data[hovered] && (
        <div className="absolute top-2 right-2 bg-slate-900 text-white text-xs rounded-lg px-3 py-1.5 shadow-lg pointer-events-none">
          <div className="font-semibold">{data[hovered].label}</div>
          <div>Spend: ${data[hovered].value.toLocaleString()} ({data[hovered].pos} POs)</div>
        </div>
      )}
    </div>
  );
};

export const RosePolarChart3D = ({ data = [], onSelect, is3D = true, rotation = 0 }) => {
  const [hovered, setHovered] = useState(null);
  const cx = 130;
  const cy = 115;
  const maxR = 92;
  const maxVal = Math.max(...data.map((d) => d.value), 1);
  const n = data.length || 1;
  const step = (Math.PI * 2) / n;
  const rotRad = (rotation * Math.PI) / 180;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-3">
      <svg viewBox="0 0 260 230" className="w-56 h-56 overflow-visible shrink-0">
        {[0.33, 0.66, 1].map((r, i) => (
          <circle key={i} cx={cx} cy={cy} r={maxR * r} fill="none" stroke="#E2E8F0" strokeDasharray="3 3" />
        ))}
        {data.map((d, i) => {
          const r = Math.max(22, (d.value / maxVal) * maxR);
          const a1 = -Math.PI / 2 + rotRad + i * step;
          const a2 = a1 + step - 0.04;
          const x1 = cx + r * Math.cos(a1);
          const y1 = cy + r * Math.sin(a1);
          const x2 = cx + r * Math.cos(a2);
          const y2 = cy + r * Math.sin(a2);
          const color = MODERN_PALETTE[i % MODERN_PALETTE.length];
          const path = `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2} Z`;

          return (
            <path
              key={d.label}
              d={path}
              fill={color}
              stroke="#fff"
              strokeWidth="1.5"
              opacity={hovered === null || hovered === i ? 0.92 : 0.45}
              style={{
                cursor: "pointer",
                filter: is3D ? "drop-shadow(0px 4px 6px rgba(15,23,42,0.18))" : "none",
              }}
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(null)}
              onClick={() => onSelect && onSelect(d)}
            />
          );
        })}
      </svg>

      <div className="flex-1 w-full space-y-1.5">
        {data.map((d, i) => (
          <div
            key={d.label}
            onMouseEnter={() => setHovered(i)}
            onMouseLeave={() => setHovered(null)}
            onClick={() => onSelect && onSelect(d)}
            className="flex items-center justify-between text-xs px-2 py-1 rounded hover:bg-slate-100 cursor-pointer"
          >
            <span className="inline-flex items-center gap-2 text-slate-700">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: MODERN_PALETTE[i % MODERN_PALETTE.length] }} />
              {d.label}
            </span>
            <span className="font-semibold text-slate-900">${(d.value / 1000).toFixed(0)}k</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export const BulletChart3D = ({ data = [], onSelect, is3D = true, rotation = 0 }) => {
  const maxVal = Math.max(...data.flatMap((d) => [d.budget, d.actual]), 1);

  return (
    <div className="space-y-4 py-1">
      {data.map((d, idx) => {
        const wActual = (d.actual / maxVal) * 100;
        const wBudget = (d.budget / maxVal) * 100;
        const color = MODERN_PALETTE[idx % MODERN_PALETTE.length];
        const stripeOffset = (rotation * 0.8) % 28;
        return (
          <div
            key={d.label}
            onClick={() => onSelect && onSelect(d)}
            className="space-y-1 cursor-pointer group"
          >
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-slate-700 group-hover:text-indigo-700">{d.label}</span>
              <span className="text-slate-500">
                Actual: <strong className="text-slate-900">${(d.actual / 1000).toFixed(0)}k</strong> / Budget ${(d.budget / 1000).toFixed(0)}k
              </span>
            </div>
            <div className="relative h-6 bg-slate-100 rounded-md overflow-hidden shadow-inner">
              <div
                className="absolute inset-y-0 left-0 bg-slate-200/80"
                style={{ width: `${wBudget}%` }}
              />
              <div
                className="absolute top-1.5 bottom-1.5 left-0 rounded transition-all flex items-center justify-end pr-0.5"
                style={{
                  width: `${wActual}%`,
                  backgroundImage: is3D
                    ? `repeating-linear-gradient(120deg, rgba(255,255,255,0.22) 0px, rgba(255,255,255,0.22) 7px, transparent 7px, transparent 14px), linear-gradient(180deg, ${shadeHex(color, 16)}, ${color}, ${shadeHex(color, -18)})`
                    : `repeating-linear-gradient(120deg, rgba(255,255,255,0.18) 0px, rgba(255,255,255,0.18) 7px, transparent 7px, transparent 14px), linear-gradient(${color}, ${color})`,
                  backgroundPosition: `${stripeOffset}px 0px, 0px 0px`,
                }}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full border-2 border-white border-t-transparent inline-block"
                  style={{ transform: `rotate(${rotation * 2}deg)` }}
                />
              </div>
              <div
                className="absolute top-0.5 bottom-0.5 w-1 bg-slate-900 rounded"
                style={{ left: `${Math.min(98, wBudget)}%` }}
                title={`Budget Target: $${d.budget.toLocaleString()}`}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};
