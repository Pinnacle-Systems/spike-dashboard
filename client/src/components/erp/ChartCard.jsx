import React, { useRef, useState, useEffect } from "react";
import { Download, RotateCw, Play, Pause } from "lucide-react";

const ROTATION_STEPS = [0, 15, -15, 45, 90, 180];

/**
 * Reusable Chart Card with 2D/3D mode toggle, Play/Pause auto-rotation,
 * manual rotation step, timeframe switcher, and PNG export.
 */
const ChartCard = ({
  title,
  subtitle,
  timeframe,
  onTimeframeChange,
  timeframes = ["Daily", "Weekly", "Monthly", "Yearly"],
  children,
  className = "",
}) => {
  const containerRef = useRef(null);
  const [viewMode, setViewMode] = useState("3D");
  const [rotation, setRotation] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const is3D = viewMode === "3D";

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => {
      setRotation((prev) => (prev + 2) % 360);
    }, 50);
    return () => clearInterval(timer);
  }, [isPlaying]);

  const handleStepRotate = () => {
    setIsPlaying(false);
    const nextIdx =
      (ROTATION_STEPS.findIndex((r) => r === rotation) + 1) %
      ROTATION_STEPS.length;
    setRotation(ROTATION_STEPS[nextIdx]);
  };

  const handleDownloadPng = () => {
    const svg = containerRef.current?.querySelector("svg");
    if (!svg) return;
    const serializer = new XMLSerializer();
    const svgStr = serializer.serializeToString(svg);
    const blob = new Blob([svgStr], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width * 2 || 1000;
      canvas.height = img.height * 2 || 500;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      const a = document.createElement("a");
      a.download = `${title.replace(/\s+/g, "_").toLowerCase()}.png`;
      a.href = canvas.toDataURL("image/png");
      a.click();
    };
    img.src = url;
  };

  const enhancedChildren = React.Children.map(children, (child) =>
    React.isValidElement(child)
      ? React.cloneElement(child, { is3D, rotation })
      : child
  );

  return (
    <div
      className={`bg-white rounded-xl border border-slate-200/90 p-4 shadow-[0_8px_24px_rgba(15,23,42,0.08)] hover:shadow-[0_12px_30px_rgba(15,23,42,0.12)] transition-shadow flex flex-col ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3 pb-2.5 border-b border-slate-100">
        <div>
          <h3 className="text-[13px] font-bold text-slate-800 leading-tight">
            {title}
          </h3>
          {subtitle && (
            <p className="text-[11px] text-slate-500 mt-0.5">{subtitle}</p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {/* 2D / 3D Toggle */}
          <div className="inline-flex bg-slate-100 rounded-md p-0.5">
            {["2D", "3D"].map((mode) => (
              <button
                key={mode}
                onClick={() => setViewMode(mode)}
                className={`px-2 py-0.5 text-[10px] font-semibold rounded transition ${
                  viewMode === mode
                    ? "bg-indigo-600 text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          {/* Play / Pause Auto-Rotate */}
          <button
            onClick={() => setIsPlaying((p) => !p)}
            title={isPlaying ? "Pause Rotation" : "Play Auto-Rotation"}
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[10px] font-semibold transition ${
              isPlaying
                ? "border-emerald-300 bg-emerald-50 text-emerald-700"
                : "border-slate-200 text-slate-600 hover:bg-slate-50"
            }`}
          >
            {isPlaying ? <Pause size={11} /> : <Play size={11} />}
            <span>{isPlaying ? "Pause" : "Play"}</span>
          </button>

          {/* Manual Rotation Step */}
          <button
            onClick={handleStepRotate}
            title="Rotate / Tilt Step"
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[10px] font-medium transition ${
              rotation !== 0 && !isPlaying
                ? "border-indigo-300 bg-indigo-50 text-indigo-700"
                : "border-slate-200 text-slate-600 hover:bg-slate-50"
            }`}
          >
            <RotateCw size={11} />
            <span>{rotation}°</span>
          </button>

          {onTimeframeChange && (
            <div className="inline-flex bg-slate-100 rounded-md p-0.5">
              {timeframes.map((tf) => (
                <button
                  key={tf}
                  onClick={() => onTimeframeChange(tf)}
                  className={`px-2 py-0.5 text-[10px] font-medium rounded transition ${
                    timeframe === tf
                      ? "bg-white text-indigo-700 shadow-xs font-semibold"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {tf}
                </button>
              ))}
            </div>
          )}
          <button
            onClick={handleDownloadPng}
            title="Download Chart as PNG"
            className="p-1.5 rounded-md border border-slate-200 text-slate-500 hover:text-indigo-600 hover:bg-slate-50 transition"
          >
            <Download size={13} />
          </button>
        </div>
      </div>

      <div ref={containerRef} className="flex-1 overflow-hidden">
        {enhancedChildren}
      </div>
    </div>
  );
};

export default ChartCard;
