import React, { useContext, useState, useEffect } from "react";
import { LogOut, Palette, Menu, Type } from "lucide-react";
import { ChromePicker } from "react-color";
import { ColorContext } from "./context/ColorContext";
import secureLocalStorage from "react-secure-storage";

const FONT_OPTIONS = [
  { label: "Poppins", value: '"Poppins", sans-serif' },
  { label: "Roboto", value: '"Roboto", sans-serif' },
  { label: "Times New Roman", value: '"Times New Roman", Times, serif' },
];

const Topbar = ({ onLogout, onToggleSidebar }) => {
  const { color, setColor, fontFamily, setFontFamily } = useContext(ColorContext);
  const [showPicker, setShowPicker] = useState(false);
  const [showFontMenu, setShowFontMenu] = useState(false);

  const DEFAULT_COLOR = "#4F46E5";
  const sessionId = sessionStorage.getItem("sessionId");
  const username = secureLocalStorage.getItem(sessionId + "username") || "User";

  useEffect(() => {
    const storedColor = localStorage.getItem("themeColorV2");
    setColor(storedColor || DEFAULT_COLOR);
  }, [setColor]);

  const handleColorChange = (newColor) => {
    setColor(newColor.hex);
    localStorage.setItem("themeColorV2", newColor.hex);
  };

  return (
    <header className="h-12 bg-gradient-to-r from-[#0F172A] via-[#162033] to-[#1E293B] text-white border-b border-slate-800 px-3 flex items-center justify-between gap-3 sticky top-0 z-40 shadow-md">
      {/* Left: Sidebar Toggle + Logo */}
      <div className="flex items-center gap-2.5">
        {onToggleSidebar && (
          <button
            onClick={onToggleSidebar}
            className="p-1.5 rounded-md text-slate-300 hover:text-white hover:bg-white/10 transition"
            title="Toggle Sidebar"
          >
            <Menu size={18} />
          </button>
        )}
        <img
          src="/spikelogo.jpeg"
          alt="Spike Logo"
          className="h-8 w-auto object-contain rounded bg-white p-0.5"
        />
      </div>

      {/* Right: Font, Theme, User, Logout */}
      <div className="flex items-center gap-1.5 relative">
        <button
          onClick={() => {
            setShowFontMenu((v) => !v);
            setShowPicker(false);
          }}
          className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium text-slate-200 hover:bg-white/10 border border-slate-700"
          title="Change Font"
        >
          <Type size={14} className="text-indigo-400" />
          <span className="hidden md:inline">
            {FONT_OPTIONS.find((f) => f.value === fontFamily)?.label || "Poppins"}
          </span>
        </button>

        {showFontMenu && (
          <div className="absolute top-10 right-14 z-50 w-44 bg-white rounded-lg shadow-xl border border-slate-200 py-1">
            <div className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400 border-b border-slate-100">
              Select Font
            </div>
            {FONT_OPTIONS.map((f) => (
              <button
                key={f.label}
                onClick={() => {
                  setFontFamily(f.value);
                  setShowFontMenu(false);
                }}
                style={{ fontFamily: f.value }}
                className={`w-full text-left px-3 py-1.5 text-xs flex items-center justify-between hover:bg-slate-50 ${
                  fontFamily === f.value
                    ? "font-bold text-indigo-600 bg-indigo-50/50"
                    : "text-slate-700"
                }`}
              >
                <span>{f.label}</span>
                {fontFamily === f.value && <span className="text-[10px]">●</span>}
              </button>
            ))}
          </div>
        )}

        <button
          onClick={() => {
            setShowPicker((v) => !v);
            setShowFontMenu(false);
          }}
          className="p-1.5 rounded-md text-slate-300 hover:text-white hover:bg-white/10"
          title="Theme Accent"
        >
          <Palette size={16} />
        </button>

        {showPicker && (
          <div className="absolute top-10 right-2 z-50 bg-white rounded-lg shadow-xl border border-slate-200 p-2">
            <ChromePicker color={color} onChange={handleColorChange} disableAlpha />
            <button
              onClick={() => {
                setColor(DEFAULT_COLOR);
                localStorage.setItem("themeColorV2", DEFAULT_COLOR);
                setShowPicker(false);
              }}
              className="mt-2 w-full bg-indigo-600 text-white text-xs py-1 rounded hover:bg-indigo-700"
            >
              Reset Default
            </button>
          </div>
        )}

        <div className="hidden sm:flex items-center gap-1.5 pl-2 border-l border-slate-700">
          <div
            className="w-6 h-6 rounded-full text-white text-[11px] font-bold flex items-center justify-center"
            style={{ backgroundColor: color || DEFAULT_COLOR }}
          >
            {String(username).charAt(0).toUpperCase()}
          </div>
          <span className="text-xs font-medium text-white">{username}</span>
        </div>

        <button
          onClick={onLogout}
          className="p-1.5 rounded-md text-slate-300 hover:text-rose-400 hover:bg-white/10 transition"
          title="Logout"
        >
          <LogOut size={16} />
        </button>
      </div>
    </header>
  );
};

export default Topbar;
