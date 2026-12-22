import React, { useContext, useMemo, useState } from "react";
import {
  Shield,
  Plus,
  Search,
  Eye,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import Swal from "sweetalert2";
import {
  useDeleteroleMutation,
  useGetRoleQuery,
} from "../../redux/service/Rolemaster.js";
import RoleCreation from "./RoleCreation.js";
import { ColorContext } from "../global/context/ColorContext.js";

export default function RolePermission() {
  const { color } = useContext(ColorContext);
  const [usercreate, setusercreate] = useState(false);
  const [readonly, setReadonly] = useState(false);
  const [edit, setEdit] = useState(false);
  const [currentEditingId, setCurrentEditingId] = useState(null);
  const [mode, setMode] = useState(false);
  const [text, setText] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 15;

  const { data: allData, refetch: Getrefetch } = useGetRoleQuery();
  const [deleteRole] = useDeleteroleMutation();

  const roles = useMemo(() => allData || [], [allData]);

  const filteredRoles = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return roles;
    return roles.filter((r) =>
      String(r.rolename || "").toLowerCase().includes(q),
    );
  }, [roles, searchTerm]);

  const stats = useMemo(() => {
    const activeCount = roles.filter((r) => r.active).length;
    return {
      total: roles.length,
      active: activeCount,
      inactive: roles.length - activeCount,
    };
  }, [roles]);

  const totalPages = Math.max(1, Math.ceil(filteredRoles.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pagedRoles = filteredRoles.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize,
  );

  const onNew = () => {
    setCurrentEditingId("");
    setReadonly(false);
    setText("");
    setEdit(false);
    setMode(false);
  };

  const handleAddNew = () => {
    onNew();
    setusercreate(true);
  };

  const handleView = (id) => {
    setEdit(true);
    setCurrentEditingId(id);
    setReadonly(true);
    setusercreate(true);
    setText("Cancel");
  };

  const handleEdit = (id) => {
    setEdit(true);
    setCurrentEditingId(id);
    setReadonly(false);
    setusercreate(true);
    setText("Update");
    setMode(true);
  };

  const deleteData = async (id, rolename) => {
    const confirm = await Swal.fire({
      title: "Delete Role?",
      text: `Are you sure you want to delete "${rolename || "this role"}"?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#64748b",
      confirmButtonText: "Yes, Delete",
    });
    if (!confirm.isConfirmed) return;

    try {
      const deldata = await deleteRole(id).unwrap();
      if (deldata?.statusCode === 1) {
        Swal.fire({
          title: "Something went wrong",
          icon: "error",
          text: deldata?.message,
        });
        return;
      }
      Swal.fire({
        title: "Deleted Successfully",
        icon: "success",
        timer: 1200,
        showConfirmButton: false,
      });
      Getrefetch();
    } catch {
      Swal.fire({
        title: "Something went wrong",
        icon: "error",
      });
    }
  };

  if (usercreate) {
    return (
      <RoleCreation
        onClose={() => setusercreate(false)}
        readonly={readonly}
        setId={setCurrentEditingId}
        allData={allData}
        id={currentEditingId}
        onNew={onNew}
        text={text}
        edit={edit}
        setEdit={setEdit}
        mode={mode}
        setMode={setMode}
        getRefetch={Getrefetch}
      />
    );
  }

  return (
    <div className="p-2.5 bg-[#F5F7FA] space-y-2.5">
      {/* Header & Controls */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5">
          <div
            className="w-9 h-9 rounded-lg flex items-center justify-center text-white shadow-sm shrink-0"
            style={{ backgroundColor: color || "#1E3A8A" }}
          >
            <Shield className="w-4 h-4" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-slate-800 leading-tight">
              Role Management
            </h1>
            <p className="text-[11px] text-slate-500">
              Create and manage system roles and active status
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="hidden md:flex items-center gap-1.5 mr-1">
            <span className="px-2 py-1 rounded-md bg-slate-100 text-slate-700 text-[11px] font-semibold">
              Total: {stats.total}
            </span>
            <span className="px-2 py-1 rounded-md bg-emerald-50 text-emerald-700 text-[11px] font-semibold inline-flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" /> {stats.active} Active
            </span>
            <span className="px-2 py-1 rounded-md bg-rose-50 text-rose-700 text-[11px] font-semibold inline-flex items-center gap-1">
              <XCircle className="w-3 h-3" /> {stats.inactive} Inactive
            </span>
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(1);
              }}
              placeholder="Search role name..."
              className="pl-8 pr-3 py-1.5 w-60 sm:w-72 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-blue-500 transition"
            />
          </div>

          <button
            onClick={handleAddNew}
            className="px-3 py-1.5 rounded-lg text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-sm hover:opacity-95 transition cursor-pointer"
            style={{ backgroundColor: color || "#1E3A8A" }}
          >
            <Plus className="w-3.5 h-3.5" />
            Add Role
          </button>
        </div>
      </div>

      {/* Table Card */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden flex flex-col">
        <div className="h-[calc(100vh-225px)] overflow-auto">
          <table className="w-full text-xs border-collapse">
            <thead className="bg-slate-100 text-slate-700 sticky top-0 z-10 border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3 text-center font-semibold w-16">
                  S.No
                </th>
                <th className="py-2.5 px-3 text-center font-semibold">
                  Role Name
                </th>
                <th className="py-2.5 px-3 text-center font-semibold w-32">
                  Status
                </th>
                <th className="py-2.5 px-3 text-center font-semibold w-36">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pagedRoles.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="py-10 text-center text-slate-400 text-xs"
                  >
                    No roles found.
                  </td>
                </tr>
              ) : (
                pagedRoles.map((item, idx) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="py-2 px-3 text-center text-slate-500 font-medium">
                      {(safePage - 1) * pageSize + idx + 1}
                    </td>
                    <td className="py-2 px-3 text-left font-semibold text-slate-800">
                      {item.rolename || "-"}
                    </td>
                    <td className="py-2 px-3 text-center">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                          item.active
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-rose-50 text-rose-700 border border-rose-200"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            item.active ? "bg-emerald-500" : "bg-rose-500"
                          }`}
                        />
                        {item.active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="py-2 px-3">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => handleView(item.id)}
                          title="View Role"
                          className="p-1.5 rounded-md text-slate-600 hover:text-blue-600 hover:bg-blue-50 transition cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleEdit(item.id)}
                          title="Edit Role"
                          className="p-1.5 rounded-md text-slate-600 hover:text-amber-600 hover:bg-amber-50 transition cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => deleteData(item.id, item.rolename)}
                          title="Delete Role"
                          className="p-1.5 rounded-md text-slate-600 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="px-3.5 py-2 border-t border-slate-200 bg-slate-50/70 flex items-center justify-between text-[11px] text-slate-600">
          <span>
            Showing{" "}
            {filteredRoles.length === 0
              ? 0
              : (safePage - 1) * pageSize + 1}{" "}
            to {Math.min(safePage * pageSize, filteredRoles.length)} of{" "}
            {filteredRoles.length} roles
          </span>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={safePage <= 1}
              className="p-1 rounded border border-slate-200 bg-white disabled:opacity-40 hover:bg-slate-100 cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <span className="px-2 font-medium">
              Page {safePage} / {totalPages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={safePage >= totalPages}
              className="p-1 rounded border border-slate-200 bg-white disabled:opacity-40 hover:bg-slate-100 cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
