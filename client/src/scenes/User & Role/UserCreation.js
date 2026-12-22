import React, { useState, useEffect, useContext } from "react";
import Swal from "sweetalert2";
import {
  ArrowLeft,
  Save,
  UserPlus,
  UserCog,
  Eye,
  EyeOff,
  X,
  Check,
  Shield,
} from "lucide-react";
import {
  DropdownWithSearch,
  DropdownWithSearch1,
  DropdownWithSearch2,
  MultiSelectDropdown,
} from "../../input/inputcomponent/index.js";
import {
  useUpdateuserOnPageMutation,
  useGetUserBasicDetailsQuery,
  useGetuseroneQuery,
} from "../../redux/service/user.js";
import { useGetCompCodeDataQuery } from "../../redux/service/commonMasters.js";
import {
  useGetRoleQuery,
  useCreateRoleOnPageMutation,
} from "../../redux/service/Rolemaster.js";
import tabs from "../../components/tabIndex.js";
import { ColorContext } from "../global/context/ColorContext.js";
import { multiSelectOption } from "../../utils/hleper.js";
import secureLocalStorage from "react-secure-storage";

const UserCreate = ({
  onClose,
  readonly,
  id,
  onNew,
  text,
  edit,
  getRefetch,
}) => {
  const { color } = useContext(ColorContext);
  const [permissions, setPermissions] = useState({});
  const [employeeId, setEmployeeId] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [COMPCODE, setCOMPCODE] = useState("");
  const [compList, setCompList] = useState([]);
  const [issuperAdmin, setIssuperAdmin] = useState(false);
  const [userId, setUserId] = useState(null);
  const [isExistingPassword, setIsExistingPassword] = useState(false);
  const [roleId, setRoleId] = useState("");
  const [active, setActive] = useState(true);
  const [toggleScroll, setToggleScroll] = useState(false);

  const { data: getRole } = useGetRoleQuery();
  const { data: basicDetails } = useGetUserBasicDetailsQuery({
    COMPCODE,
  });
  const [createUser] = useCreateRoleOnPageMutation();
  const [updateUser] = useUpdateuserOnPageMutation();
  const { data: compCode } = useGetCompCodeDataQuery(
    { userId: issuperAdmin ? false : parseInt(userId) },
    { skip: !issuperAdmin && !userId },
  );

  const {
    data: singleData1,
    isFetching: isSingleFetching,
    isLoading: isSingleLoading,
    refetch: refetchSingleUser,
  } = useGetuseroneQuery(id, { skip: !id });

  useEffect(() => {
    const uid = secureLocalStorage.getItem(
      sessionStorage.getItem("sessionId") + "userId",
    );
    setUserId(uid);
    const superAdmin = secureLocalStorage.getItem(
      sessionStorage.getItem("sessionId") + "superAdmin",
    );
    setIssuperAdmin(superAdmin);
  }, [id]);

  useEffect(() => {
    if (!id) {
      setUsername("");
      setCOMPCODE("");
      setEmployeeId("");
      setRoleId("");
      setActive(true);
      setPassword("");
      setIsExistingPassword(false);
      setCompList([]);
      setPermissions({});
      return;
    }

    if (!singleData1?.data) return;

    setUsername(singleData1.data.username || "");
    setCOMPCODE(singleData1.data.COMPCODE || "");
    setEmployeeId(singleData1.data.employeeId || "");
    setRoleId(singleData1.data.roleId || "");
    setActive(Boolean(singleData1.data.active));

    if (singleData1.data.password) {
      setPassword("");
      setIsExistingPassword(true);
    } else {
      setIsExistingPassword(false);
    }

    const pages = singleData1.data.Useronpage?.filter(
      (item) => item?.userId === id,
    );
    const CompanyList = singleData1.data.Useroncompany?.filter(
      (item) => item?.userId === id,
    );

    setCompList(
      CompanyList
        ? CompanyList.map((item) => ({
            value: item.companyName,
            label: item.companyName,
          }))
        : [],
    );

    if (pages) {
      const transformed = pages.reduce((acc, perm) => {
        acc[perm.link] = {
          read: !!perm.read,
          create: !!perm.create,
          edit: !!perm.edit,
          delete: !!perm.delete,
          isdefault: !!perm.isdefault,
        };
        return acc;
      }, {});
      setPermissions(transformed);
    }
  }, [id, isSingleFetching, isSingleLoading, singleData1]);

  const handlePermissionChange = (page, permission) => {
    setPermissions((prev) => {
      const updated = { ...prev };
      if (!updated[page]) {
        updated[page] = {
          read: false,
          create: false,
          edit: false,
          delete: false,
          isdefault: false,
        };
      }
      if (permission === "isdefault") {
        const isDefault = updated[page].isdefault;
        updated[page] = isDefault
          ? {
              read: false,
              create: false,
              edit: false,
              delete: false,
              isdefault: false,
            }
          : {
              read: true,
              create: true,
              edit: true,
              delete: true,
              isdefault: true,
            };
      } else {
        updated[page] = {
          ...updated[page],
          [permission]: !updated[page][permission],
        };
      }
      const allFalse = Object.values(updated[page]).every(
        (val) => val === false,
      );
      if (allFalse) delete updated[page];
      return updated;
    });
  };

  const handleSubmit = async () => {
    if (text === "Cancel") {
      onNew();
      onClose();
      return;
    }

    if (edit) {
      if (
        !username ||
        !roleId ||
        !employeeId ||
        !COMPCODE ||
        Object.keys(permissions).length === 0
      ) {
        Swal.fire({
          title: "Please fill the required fields",
          text: "Company, Employee, Username, Role and at least one Page Permission are required.",
          icon: "warning",
        });
        return;
      }
    } else if (
      !username ||
      !roleId ||
      !employeeId ||
      !password ||
      !COMPCODE ||
      Object.keys(permissions).length === 0
    ) {
      Swal.fire({
        title: "Please fill the required fields",
        text: "Company, Employee, Username, Password, Role and at least one Page Permission are required.",
        icon: "warning",
      });
      return;
    }

    const formData = {
      id,
      username,
      employeeId,
      permissions,
      roleId,
      COMPCODE,
      password,
      active,
      compList,
      createdbyId: issuperAdmin ? Number(issuperAdmin) : userId,
    };

    try {
      const response = edit
        ? await updateUser(formData).unwrap()
        : await createUser(formData).unwrap();

      if (response?.count > 0) {
        Swal.fire({
          title: `User ${edit ? "Updated" : "Created"} Successfully`,
          icon: "success",
          timer: 1400,
          showConfirmButton: false,
        });
        if (id) refetchSingleUser();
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

  const HeaderIcon = edit ? (text === "Cancel" ? Eye : UserCog) : UserPlus;

  return (
    <div className="p-2.5 bg-[#F5F7FA] space-y-2.5">
      {/* Header Bar */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm px-3.5 py-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => {
              onNew();
              onClose();
            }}
            className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 transition cursor-pointer"
            title="Back to Users"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center text-white shadow-sm"
            style={{ backgroundColor: color || "#1E3A8A" }}
          >
            <HeaderIcon className="w-4 h-4" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-slate-800 leading-tight">
              {edit
                ? text === "Cancel"
                  ? "View User"
                  : "Edit User"
                : "New User"}
            </h1>
            <p className="text-[11px] text-slate-500">
              Configure user credentials, company access & page permissions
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
              {edit ? "Update User" : "Save User"}
            </button>
          )}
        </div>
      </div>

      {/* User Details Card */}
      <div className="relative z-20 bg-white rounded-xl border border-slate-200/80 shadow-sm p-3.5">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
          User Details
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-start">
          {issuperAdmin ? (
            <DropdownWithSearch
              options={compCode?.data || []}
              labelField="com"
              label="Company Name"
              value={COMPCODE}
              setValue={setCOMPCODE}
              disabled={readonly}
            />
          ) : (
            <DropdownWithSearch2
              options={(compCode?.data?.Useroncompany || []).filter(
                (item) => item && item.companyName,
              )}
              labelField="companyName"
              label="Company Name"
              value={COMPCODE}
              setValue={setCOMPCODE}
              disabled={readonly}
            />
          )}

          <DropdownWithSearch1
            options={basicDetails?.data || []}
            labelField="FNAME"
            label="Employee Name"
            value={employeeId}
            setValue={setEmployeeId}
            disabled={readonly}
          />

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              User Name
            </label>
            <input
              readOnly={readonly}
              value={username}
              type="text"
              placeholder="Enter username"
              onChange={(e) => setUsername(e.target.value)}
              className={`w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md focus:border-blue-500 focus:outline-none transition ${
                readonly ? "bg-slate-100 text-slate-600" : "bg-white"
              }`}
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Password{" "}
              {edit && (
                <span className="text-slate-400 font-normal text-[10px]">
                  (leave to keep current)
                </span>
              )}
            </label>
            <div className="relative">
              <input
                value={isExistingPassword ? "••••••••" : password}
                type={showPassword && !isExistingPassword ? "text" : "password"}
                readOnly={readonly}
                placeholder="Enter password"
                onFocus={() => {
                  if (isExistingPassword) {
                    setIsExistingPassword(false);
                    setPassword("");
                  }
                }}
                onChange={(e) => {
                  setIsExistingPassword(false);
                  setPassword(e.target.value);
                }}
                onBlur={() => {
                  if (
                    !isExistingPassword &&
                    password.trim() === "" &&
                    id &&
                    singleData1?.data?.password
                  ) {
                    setIsExistingPassword(true);
                  }
                }}
                className={`w-full pl-2.5 pr-8 py-1.5 text-xs border border-slate-300 rounded-md focus:border-blue-500 focus:outline-none transition ${
                  readonly ? "bg-slate-100 text-slate-600" : "bg-white"
                }`}
              />
              {!readonly && (
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-3.5 h-3.5" />
                  ) : (
                    <Eye className="w-3.5 h-3.5" />
                  )}
                </button>
              )}
            </div>
          </div>

          <DropdownWithSearch
            options={getRole || []}
            labelField="rolename"
            disabled={readonly}
            label="Role Name"
            value={roleId}
            setValue={setRoleId}
          />

          {issuperAdmin ? (
            <MultiSelectDropdown
              name="Allocation Company List"
              readOnly={readonly}
              options={multiSelectOption(
                compCode ? compCode?.data : [],
                "com",
                "com",
              )}
              selected={compList}
              setSelected={setCompList}
            />
          ) : (
            <MultiSelectDropdown
              name="Allocation Company List"
              readOnly={readonly}
              options={multiSelectOption(
                compCode ? compCode?.data?.Useroncompany : [],
                "companyName",
                "companyName",
              )}
              selected={compList}
              setSelected={setCompList}
            />
          )}

          <div className="flex flex-col justify-center pt-1">
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Account Status
            </label>
            <div className="flex items-center gap-2.5">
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

      {/* Page Permissions Card */}
      <div className="relative z-10 bg-white rounded-xl border border-slate-200/80 shadow-sm p-3.5">
        <div className="flex items-center justify-between mb-2.5">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-slate-500" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Page Permissions
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setToggleScroll(!toggleScroll)}
            className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
          >
            {toggleScroll ? "Collapse Table ▲" : "Expand Table ▼"}
          </button>
        </div>

        <div
          className={`overflow-auto border border-slate-200 rounded-lg ${
            toggleScroll ? "h-auto" : "max-h-[260px]"
          }`}
        >
          <table className="w-full border-collapse text-xs">
            <thead
              className="text-white sticky top-0 z-10"
              style={{ backgroundColor: color || "#1E3A8A" }}
            >
              <tr>
                {["Page", "Read", "Create", "Edit", "Delete", "All / Default"].map(
                  (head) => (
                    <th
                      key={head}
                      className="py-2 px-3 text-center font-semibold border-r border-white/15 last:border-r-0"
                    >
                      {head}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {tabs
                .filter((item) => item.list)
                .map((item) => {
                  const p = permissions[item.name] || {};
                  return (
                    <tr
                      key={item.name}
                      className="hover:bg-slate-50 transition-colors"
                    >
                      <td className="py-2 px-3 text-left font-medium text-slate-800">
                        {item.list_name}
                      </td>
                      {["read", "create", "edit", "delete", "isdefault"].map(
                        (perm) => {
                          const checked = Boolean(p[perm]);
                          return (
                            <td key={perm} className="py-1.5 px-2 text-center">
                              <button
                                type="button"
                                disabled={readonly}
                                onClick={() =>
                                  handlePermissionChange(item.name, perm)
                                }
                                className={`w-7 h-7 rounded-md inline-flex items-center justify-center border transition ${
                                  checked
                                    ? "text-white border-transparent shadow-xs"
                                    : "bg-slate-50 text-slate-300 border-slate-200 hover:bg-slate-100"
                                } ${
                                  readonly
                                    ? "opacity-60 cursor-not-allowed"
                                    : "cursor-pointer"
                                }`}
                                style={
                                  checked
                                    ? { backgroundColor: color || "#1E3A8A" }
                                    : undefined
                                }
                              >
                                <Check className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          );
                        },
                      )}
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default UserCreate;
