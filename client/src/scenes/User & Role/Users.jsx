import React, { useContext, useMemo, useState } from "react";
import {
  Users as UsersIcon,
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
  useDeleteUserMutation,
  useGetuserdetailQuery,
} from "../../redux/service/user.js";
import UserCreate from "./UserCreation.js";
import { getCommonParams } from "../../utils/hleper.js";
import { ColorContext } from "../global/context/ColorContext.js";

export default function UserCreation() {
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

  const [deleteUser] = useDeleteUserMutation();
  const params = getCommonParams();
  const { userId, isSuperAdmin } = params;

  const { data: allData, refetch: Getrefetch } = useGetuserdetailQuery(
    { userId: isSuperAdmin ? false : userId },
    { skip: !isSuperAdmin && !userId },
  );

  const users = useMemo(() => allData?.data || [], [allData]);

  const filteredUsers = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        String(u.username || "")
          .toLowerCase()
          .includes(q) ||
        String(u.COMPCODE || "")
          .toLowerCase()
          .includes(q) ||
        String(u.employeeId || "")
          .toLowerCase()
          .includes(q),
    );
  }, [users, searchTerm]);

  const stats = useMemo(() => {
    const activeCount = users.filter((u) => u.active).length;
    return {
      total: users.length,
      active: activeCount,
      inactive: users.length - activeCount,
    };
  }, [users]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pagedUsers = filteredUsers.slice(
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

  const handleView = (uid) => {
    setEdit(true);
    setCurrentEditingId(uid);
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

  const deleteData = async (id, username) => {
    const confirm = await Swal.fire({
      title: "Delete User?",
      text: `Are you sure you want to delete "${username || "this user"}"?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#64748b",
      confirmButtonText: "Yes, Delete",
    });
    if (!confirm.isConfirmed) return;

    try {
      const deldata = await deleteUser(id).unwrap();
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
      <UserCreate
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
            <UsersIcon className="w-4 h-4" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-slate-800 leading-tight">
              User Management
            </h1>
            <p className="text-[11px] text-slate-500">
              Manage user accounts, company allocations & page permissions
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Quick status pills */}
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

          {/* Search */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(1);
              }}
              placeholder="Search user, company, emp ID..."
              className="pl-8 pr-3 py-1.5 w-60 sm:w-72 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-blue-500 transition"
            />
          </div>

          {/* Add Button */}
          <button
            onClick={handleAddNew}
            className="px-3 py-1.5 rounded-lg text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-sm hover:opacity-95 transition cursor-pointer"
            style={{ backgroundColor: color || "#1E3A8A" }}
          >
            <Plus className="w-3.5 h-3.5" />
            Add User
          </button>
        </div>
      </div>

      {/* Table Card */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden flex flex-col">
        <div className="h-[calc(100vh-225px)] overflow-auto">
          <table className="w-[60vw] text-xs border-collapse table-fixed">
            <thead className="bg-slate-100 text-slate-700 sticky top-0 z-10 border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3 text-center font-semibold w-16">
                  S.No
                </th>
                <th className="py-2.5 px-3 text-center font-semibold w-60">
                  User Name
                </th>
                <th className="py-2.5 px-3 text-center font-semibold w-40">
                  Company
                </th>
                <th className="py-2.5 px-3 text-center font-semibold w-32">
                  Employee ID
                </th>
                <th className="py-2.5 px-3 text-center font-semibold w-28">
                  Status
                </th>
                <th className="py-2.5 px-3 text-center font-semibold w-32">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pagedUsers.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-10 text-center text-slate-400 text-xs"
                  >
                    No users found.
                  </td>
                </tr>
              ) : (
                pagedUsers.map((item, idx) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="py-2 px-3 text-center text-slate-500 font-medium">
                      {(safePage - 1) * pageSize + idx + 1}
                    </td>
                    <td className="py-2 px-3 text-left font-semibold text-slate-800">
                      {item.username || "-"}
                    </td>
                    <td className="py-2 px-3 text-left text-slate-600">
                      {item.COMPCODE ? (
                        <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-medium text-[11px]">
                          {item.COMPCODE}
                        </span>
                      ) : (
                        "-"
                      )}
                    </td>
                    <td className="py-2 px-3 text-right text-slate-600 tabular-nums">
                      {item.employeeId ?? "-"}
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
                          title="View User"
                          className="p-1.5 rounded-md text-slate-600 hover:text-blue-600 hover:bg-blue-50 transition cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleEdit(item.id)}
                          title="Edit User"
                          className="p-1.5 rounded-md text-slate-600 hover:text-amber-600 hover:bg-amber-50 transition cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => deleteData(item.id, item.username)}
                          title="Delete User"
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
            {filteredUsers.length === 0 ? 0 : (safePage - 1) * pageSize + 1} to{" "}
            {Math.min(safePage * pageSize, filteredUsers.length)} of{" "}
            {filteredUsers.length} users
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
