import React, { useContext, useState, useEffect } from "react";
import { LogOut, Menu, Type } from "lucide-react";
import { ChromePicker } from "react-color";
import { ColorContext } from "./context/ColorContext";

const FONT_OPTIONS = [
  { label: "Poppins", value: '"Poppins", sans-serif' },
  { label: "Roboto", value: '"Roboto", sans-serif' },
  { label: "Times New Roman", value: '"Times New Roman", Times, serif' },
];

const Topbar = ({ onLogout, onToggleSidebar }) => {
  const { color, setColor, fontFamily, setFontFamily } = useContext(ColorContext);
  const [showPicker, setShowPicker] = useState(false);
  const [showFontMenu, setShowFontMenu] = useState(false);

  const DEFAULT_COLOR = "#9A2B26";

  useEffect(() => {
    const storedColor = localStorage.getItem("themeColorV2");
    setColor(storedColor || DEFAULT_COLOR);
  }, [setColor]);

  const handleColorChange = (newColor) => {
    setColor(newColor.hex);
    localStorage.setItem("themeColorV2", newColor.hex);
  };

  const activeTheme = color || DEFAULT_COLOR;

  return (
    <header className="h-12 flex items-stretch sticky top-0 z-40 shadow-sm">
      {/* Left 50%: Dark Slate/Navy with Logo */}
      <div className="w-1/2 bg-[#1A222E] px-3 flex items-center gap-2.5">
        {onToggleSidebar && (
          <button
            onClick={onToggleSidebar}
            className="p-1.5 rounded-md text-slate-300 hover:text-white hover:bg-white/10 transition cursor-pointer"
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

      {/* Right 50%: Theme Colored Bar with Title, Font, Select Theme & Logout */}
      <div
        className="w-1/2 px-4 flex items-center justify-between gap-2 text-white relative"
        style={{ backgroundColor: activeTheme }}
      >
        <h1 className="text-sm sm:text-base font-bold tracking-tight text-white truncate">
          Management Information Dashboard
        </h1>

        <div className="flex items-center gap-2 shrink-0 relative">
          <button
            onClick={() => {
              setShowFontMenu((v) => !v);
              setShowPicker(false);
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium text-white border border-white/70 hover:bg-white/15 transition cursor-pointer"
            title="Change Font"
          >
            <Type size={13} />
            <span className="hidden lg:inline">
              {FONT_OPTIONS.find((f) => f.value === fontFamily)?.label || "Poppins"}
            </span>
          </button>

          {showFontMenu && (
            <div className="absolute top-10 right-24 z-50 w-44 bg-white rounded-lg shadow-xl border border-slate-200 py-1 text-slate-700">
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
                  className={`w-full text-left px-3 py-1.5 text-xs flex items-center justify-between hover:bg-slate-50 cursor-pointer ${
                    fontFamily === f.value ? "font-bold text-slate-900 bg-slate-100" : "text-slate-700"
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
            className="px-3 py-1 rounded text-xs font-medium text-white border border-white/75 hover:bg-white/15 transition cursor-pointer"
            title="Select Theme"
          >
            Select Theme
          </button>

          {showPicker && (
            <div className="absolute top-10 right-6 z-50 bg-white rounded-lg shadow-xl border border-slate-200 p-2">
              <ChromePicker color={activeTheme} onChange={handleColorChange} disableAlpha />
              <button
                onClick={() => {
                  setColor(DEFAULT_COLOR);
                  localStorage.setItem("themeColorV2", DEFAULT_COLOR);
                  setShowPicker(false);
                }}
                className="mt-2 w-full text-white text-xs py-1 rounded font-semibold cursor-pointer"
                style={{ backgroundColor: DEFAULT_COLOR }}
              >
                Reset Default
              </button>
            </div>
          )}

          <button
            onClick={onLogout}
            className="p-1.5 rounded text-white/90 hover:text-white hover:bg-white/15 transition cursor-pointer"
            title="Logout"
          >
            <LogOut size={17} />
          </button>
        </div>
      </div>
    </header>
  );
};

export default Topbar;
