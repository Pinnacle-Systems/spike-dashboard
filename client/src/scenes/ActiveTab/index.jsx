import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { push } from "../../redux/features/opentabs";
import UserCreation from "../User & Role/Users.jsx";
import RolePermission from "../User & Role/Roles.jsx";
import TimeAndActionReport from "../TimeAndActionReport/index.jsx";

const ActiveTabList = () => {
  const openTabs = useSelector((state) => state.openTabs);
  const dispatch = useDispatch();

  useEffect(() => {
    if (openTabs.tabs.length === 0) {
      dispatch(push({ id: "Time and Action Report", name: "Time and Action Report" }));
    }
  }, [dispatch, openTabs.tabs.length]);

  useEffect(() => {
    const container = document.querySelector(".active-tab-container");
    if (container) {
      container.scrollTop = 0;
    }
  }, [openTabs.tabs]);

  const tabs = {
    "Time and Action Report": <TimeAndActionReport />,
    User: {
      label: "User Management",
      Children: {
        User: <UserCreation />,
        Roles: <RolePermission />,
      },
    },
  };

  const findTabComponent = (tabsObj, tabName, tabData) => {
    for (const key in tabsObj) {
      const item = tabsObj[key];
      if (key === tabName && React.isValidElement(item)) return item;
      if (key === tabName && typeof item === "function") return item(tabData);
      if (item?.Children) {
        const childResult = findTabComponent(item.Children, tabName, tabData);
        if (childResult) return childResult;
      }
    }
    return null;
  };

  const activeTab = openTabs.tabs.find((t) => t.active) || openTabs.tabs[0];
  if (!activeTab) return null;

  return (
    <div className="relative w-full">
      {findTabComponent(tabs, activeTab.name, activeTab.data) || (
        <div className="text-center text-slate-400 p-10">
          Page not found for: {activeTab.name}
        </div>
      )}
    </div>
  );
};

export default ActiveTabList;
