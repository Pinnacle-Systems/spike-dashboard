import React, { useState, useContext, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  CalendarClock,
  FileBarChart2,
  ShieldCheck,
  ChevronDown,
  ChevronRight,
  UserCog,
  KeyRound,
} from "lucide-react";
import { push } from "../../redux/features/opentabs";
import { ColorContext } from "./context/ColorContext";
import { PermissionContext } from "./context/PermissionContext";
import { getCommonParams } from "../../utils/hleper";
import { useGetRoleQuery, useGetuserpagesQuery } from "../../redux/service/Rolemaster";

const ERP_MENU = [
  {
    key: "TimeAndAction",
    label: "Time and Action Report",
    icon: CalendarClock,
    target: "Time and Action Report",
  },
];

const Sidebar = ({ isCollapsed }) => {
  const dispatch = useDispatch();
  const { color } = useContext(ColorContext);
  const { setPermissions } = useContext(PermissionContext);
  const activeTabName = useSelector(
    (state) => state.openTabs.tabs.find((t) => t.active)?.name
  );
  const [expanded, setExpanded] = useState({ Admin: true });

  const params = getCommonParams();
  const { userId, isSuperAdmin, roleId } = params;
  const skip = isSuperAdmin === true || !userId;

  const { data: allData } = useGetRoleQuery();
  const Rolename = allData?.find((item) => item?.id === roleId)?.rolename;
  const { data: allPages } = useGetuserpagesQuery({ params: { userId } }, { skip });

  useEffect(() => {
    if (!allPages) return;
    const map = {};
    allPages.forEach((p) => {
      map[p.link] = { read: p.read, create: p.create, edit: p.edit, delete: p.delete };
    });
    setPermissions(map);
  }, [allPages, setPermissions]);

  const accent = color || "#4F46E5";
  const openPage = (name) => dispatch(push({ id: name, name }));

  const activeStyle = (isActive) =>
    isActive
      ? {
          backgroundColor: accent,
          color: "#FFFFFF",
        }
      : undefined;

  return (
    <aside
      className={`bg-gradient-to-b from-[#0F172A] to-[#1E293B] text-white h-[calc(100vh-48px)] sticky top-12 shrink-0 border-r border-slate-800 shadow-lg transition-all duration-200 flex flex-col justify-between overflow-y-auto scrollbar ${
        isCollapsed ? "w-14" : "w-56"
      }`}
    >
      <div className="p-2.5 space-y-1">
        {!isCollapsed && (
          <div className="px-2.5 pt-1 pb-1 text-[10px] font-semibold uppercase tracking-wider text-white/70">
            Analytics
          </div>
        )}

        {isSuperAdmin === true &&
          ERP_MENU.map((item) => {
            const Icon = item.icon;
            const isActive = item.target === activeTabName;
            return (
              <button
                key={item.key}
                onClick={() => openPage(item.target)}
                title={isCollapsed ? item.label : undefined}
                className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-semibold text-white transition ${
                  isActive ? "shadow-md" : "hover:bg-white/10"
                }`}
                style={activeStyle(isActive)}
              >
                <Icon size={16} className="shrink-0" />
                {!isCollapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}

        {allPages?.map((page) => {
          const isActive = activeTabName === page.link;
          return (
            <button
              key={page.id}
              onClick={() => dispatch(push({ id: page.id, name: page.link }))}
              className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-semibold text-white transition ${
                isActive ? "shadow-md" : "hover:bg-white/10"
              }`}
              style={activeStyle(isActive)}
            >
              <FileBarChart2 size={16} className="shrink-0" />
              {!isCollapsed && <span className="truncate">{page.link}</span>}
            </button>
          );
        })}

        {(isSuperAdmin === true || Rolename === "Admin") && (
          <div className="pt-2">
            {!isCollapsed && (
              <div className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-white/70">
                Administration
              </div>
            )}
            <button
              onClick={() => setExpanded((p) => ({ ...p, Admin: !p.Admin }))}
              title={isCollapsed ? "Administration" : undefined}
              className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-semibold text-white hover:bg-white/10 transition"
            >
              <span className="flex items-center gap-2.5">
                <ShieldCheck size={16} className="text-indigo-400" />
                {!isCollapsed && <span>User Management</span>}
              </span>
              {!isCollapsed &&
                (expanded.Admin ? <ChevronDown size={13} /> : <ChevronRight size={13} />)}
            </button>

            {!isCollapsed && expanded.Admin && (
              <div className="mt-1 ml-3 pl-2.5 border-l border-slate-700 space-y-0.5">
                <button
                  onClick={() => dispatch(push({ id: 4, name: "User" }))}
                  className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs text-white transition ${
                    activeTabName === "User" ? "font-semibold shadow-sm" : "hover:bg-white/10"
                  }`}
                  style={activeStyle(activeTabName === "User")}
                >
                  <UserCog size={14} />
                  <span>Users</span>
                </button>
                <button
                  onClick={() => dispatch(push({ id: 5, name: "Roles" }))}
                  className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs text-white transition ${
                    activeTabName === "Roles" ? "font-semibold shadow-sm" : "hover:bg-white/10"
                  }`}
                  style={activeStyle(activeTabName === "Roles")}
                >
                  <KeyRound size={14} />
                  <span>{Rolename === "Admin" ? "Roles & Allocation" : "Roles"}</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {!isCollapsed && (
        <div className="p-3 border-t border-slate-800 text-[11px] text-white flex items-center justify-between">
          <span>SPIKE ERP</span>
          <span
            className="px-1.5 py-0.5 rounded text-[10px] font-semibold text-white"
            style={{ backgroundColor: accent }}
          >
            v2.0
          </span>
        </div>
      )}
    </aside>
  );
};

export default Sidebar;
