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
  const [expanded, setExpanded] = useState({ Admin: false });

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

  const accent = color || "#9A2B26";
  const openPage = (name) => dispatch(push({ id: name, name }));

  const itemStyle = (isActive) =>
    isActive
      ? {
          backgroundColor: accent,
          color: "#FFFFFF",
        }
      : undefined;

  const iconBadgeStyle = (isActive) =>
    isActive
      ? { backgroundColor: "rgba(255, 255, 255, 0.2)", color: "#FFFFFF" }
      : { backgroundColor: "#F1F5F9", color: accent };

  return (
    <aside
      className={`bg-white text-slate-800 h-[calc(100vh-48px)] sticky top-12 shrink-0 border-r border-slate-200 transition-all duration-200 flex flex-col overflow-y-auto scrollbar ${
        isCollapsed ? "w-16" : "w-52"
      }`}
    >
      <div className="p-2.5 space-y-1.5">
        {(isSuperAdmin === true || Rolename === "Admin") && (
          <div>
            <button
              onClick={() => setExpanded((p) => ({ ...p, Admin: !p.Admin }))}
              title={isCollapsed ? "User Management" : undefined}
              className="w-full flex items-center justify-between px-2 py-2 rounded-lg text-xs font-medium text-slate-800 hover:bg-slate-100 transition cursor-pointer"
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <span
                  className="w-7 h-7 rounded-full flex items-center justify-center shrink-0"
                  style={iconBadgeStyle(false)}
                >
                  <ShieldCheck size={15} />
                </span>
                {!isCollapsed && (
                  <span className="text-left leading-tight">User Management</span>
                )}
              </span>
              {!isCollapsed &&
                (expanded.Admin ? (
                  <ChevronDown size={14} className="text-slate-500 shrink-0" />
                ) : (
                  <ChevronRight size={14} className="text-slate-500 shrink-0" />
                ))}
            </button>

            {!isCollapsed && expanded.Admin && (
              <div className="mt-1 ml-4 pl-2.5 border-l border-slate-200 space-y-1">
                <button
                  onClick={() => dispatch(push({ id: 4, name: "User" }))}
                  className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs transition cursor-pointer ${
                    activeTabName === "User"
                      ? "font-semibold shadow-sm"
                      : "text-slate-700 hover:bg-slate-100"
                  }`}
                  style={itemStyle(activeTabName === "User")}
                >
                  <UserCog
                    size={14}
                    style={{ color: activeTabName === "User" ? "#FFFFFF" : accent }}
                  />
                  <span>Users</span>
                </button>
                <button
                  onClick={() => dispatch(push({ id: 5, name: "Roles" }))}
                  className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs transition cursor-pointer ${
                    activeTabName === "Roles"
                      ? "font-semibold shadow-sm"
                      : "text-slate-700 hover:bg-slate-100"
                  }`}
                  style={itemStyle(activeTabName === "Roles")}
                >
                  <KeyRound
                    size={14}
                    style={{ color: activeTabName === "Roles" ? "#FFFFFF" : accent }}
                  />
                  <span>{Rolename === "Admin" ? "Roles & Allocation" : "Roles"}</span>
                </button>
              </div>
            )}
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
                className={`w-full flex items-center gap-2.5 px-2 py-2 rounded-lg text-xs transition cursor-pointer ${
                  isActive ? "font-semibold" : "font-medium text-slate-800 hover:bg-slate-100"
                }`}
                style={itemStyle(isActive)}
              >
                <span
                  className="w-7 h-7 rounded-full flex items-center justify-center shrink-0"
                  style={iconBadgeStyle(isActive)}
                >
                  <Icon size={15} />
                </span>
                {!isCollapsed && (
                  <span className="text-left leading-tight">{item.label}</span>
                )}
              </button>
            );
          })}

        {allPages?.map((page) => {
          const isActive = activeTabName === page.link;
          return (
            <button
              key={page.id}
              onClick={() => dispatch(push({ id: page.id, name: page.link }))}
              title={isCollapsed ? page.link : undefined}
              className={`w-full flex items-center gap-2.5 px-2 py-2 rounded-lg text-xs transition cursor-pointer ${
                isActive ? "font-semibold" : "font-medium text-slate-800 hover:bg-slate-100"
              }`}
              style={itemStyle(isActive)}
            >
              <span
                className="w-7 h-7 rounded-full flex items-center justify-center shrink-0"
                style={iconBadgeStyle(isActive)}
              >
                <FileBarChart2 size={15} />
              </span>
              {!isCollapsed && (
                <span className="text-left leading-tight">{page.link}</span>
              )}
            </button>
          );
        })}
      </div>
    </aside>
  );
};

export default Sidebar;
