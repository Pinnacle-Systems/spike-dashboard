import React, { useState, useEffect, useContext } from "react";
import Swal from "sweetalert2";
import { ArrowLeft, Save, ShieldCheck, X } from "lucide-react";
import {
  useAddRoleMutation,
  useUpdateroleMutation,
} from "../../redux/service/Rolemaster.js";
import { ColorContext } from "../global/context/ColorContext.js";

const RoleCreation = ({
  onClose,
  readonly,
  id,
  allData,
  onNew,
  text,
  edit,
  getRefetch,
}) => {
  const { color } = useContext(ColorContext);
  const [rolename, setRolename] = useState("");
  const [active, setActive] = useState(true);
  const [createRole] = useAddRoleMutation();
  const [updateRole] = useUpdateroleMutation();

  const SingleData = (allData || []).find((item) => item.id === id);

  useEffect(() => {
    setRolename(SingleData?.rolename ? SingleData.rolename : "");
    setActive(SingleData ? Boolean(SingleData.active) : true);
  }, [SingleData]);

  const handleSubmit = async () => {
    if (text === "Cancel") {
      onNew();
      onClose();
      return;
    }

    if (!rolename.trim()) {
      Swal.fire({
        title: "Please fill the required fields",
        text: "Role Name is required.",
        icon: "warning",
      });
      return;
    }

    const formData = {
      id,
      rolename: rolename.trim(),
      active,
    };

    try {
      const response = edit
        ? await updateRole(formData).unwrap()
        : await createRole(formData).unwrap();

      if (response) {
        Swal.fire({
          title: `Role ${edit ? "Updated" : "Created"} Successfully`,
          icon: "success",
          timer: 1400,
          showConfirmButton: false,
        });
        onNew();
        onClose();
        getRefetch();
      }
    } catch (error) {
      Swal.fire({
        title: "Error",
        icon: "warning",
        text: error?.data?.message || "Something went wrong",
      });
    }
  };

  return (
    <div className="p-2.5 bg-[#F5F7FA] space-y-2.5">
      {/* Header */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm px-3.5 py-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => {
              onNew();
              onClose();
            }}
            className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 transition cursor-pointer"
            title="Back to Roles"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center text-white shadow-sm"
            style={{ backgroundColor: color || "#1E3A8A" }}
          >
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-slate-800 leading-tight">
              {edit
                ? text === "Cancel"
                  ? "View Role"
                  : "Edit Role"
                : "New Role"}
            </h1>
            <p className="text-[11px] text-slate-500">
              Define role name and activation status
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              onNew();
              onClose();
            }}
            className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            Close
          </button>
          {text !== "Cancel" && (
            <button
              onClick={handleSubmit}
              className="px-3.5 py-1.5 rounded-lg text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-sm hover:opacity-95 transition cursor-pointer"
              style={{ backgroundColor: color || "#1E3A8A" }}
            >
              <Save className="w-3.5 h-3.5" />
              {edit ? "Update Role" : "Save Role"}
            </button>
          )}
        </div>
      </div>

      {/* Form Card */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm p-4 max-w-2xl">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
          Role Details
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Role Name <span className="text-rose-500">*</span>
            </label>
            <input
              readOnly={readonly}
              value={rolename}
              type="text"
              placeholder="Enter role name (e.g. Merchandiser)"
              onChange={(e) => setRolename(e.target.value)}
              className={`w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:border-blue-500 focus:outline-none transition ${
                readonly ? "bg-slate-100 text-slate-600" : "bg-white"
              }`}
            />
          </div>

          <div className="flex items-center gap-3 pb-1.5">
            <button
              type="button"
              disabled={readonly}
              onClick={() => setActive(!active)}
              className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                active ? "bg-emerald-500" : "bg-slate-300"
              } ${readonly ? "opacity-60 cursor-not-allowed" : "cursor-pointer"}`}
            >
              <span
                className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                  active ? "translate-x-5" : "translate-x-1"
                }`}
              />
            </button>
            <span className="text-xs font-semibold text-slate-700">
              {active ? "Active" : "Inactive"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoleCreation;
