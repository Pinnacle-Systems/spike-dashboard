import { HashRouter as Router, Route, Routes } from "react-router-dom";
import { CssBaseline, ThemeProvider } from "@mui/material";
import { ColorModeContext, useMode } from "./theme";
import { useState, useEffect } from "react";
import Sidebar from "./scenes/global/Sidebar";
import LoginForm from "./scenes/login/NewLogin";
import ActiveTabList from "./scenes/ActiveTab";
import Topbar from "./scenes/global/Topbar";
import { ColorContext } from "./scenes/global/context/ColorContext";
import secureLocalStorage from "react-secure-storage";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import useIdleLogout from "./utils/useIdleLogout.js";

function App() {
  const [color, setColor] = useState("#4F46E5");
  const [fontFamily, setFontFamily] = useState(
    () => localStorage.getItem("appFontFamily") || '"Poppins", sans-serif'
  );
  const [theme, colorMode] = useMode(fontFamily);
  const [isCollapsed, setIsCollapsed] = useState(false);

  useEffect(() => {
    document.documentElement.style.setProperty("--app-font", fontFamily);
    document.body.style.fontFamily = fontFamily;
    localStorage.setItem("appFontFamily", fontFamily);
  }, [fontFamily]);
  const handleLogout = () => {
    // localStorage.removeItem("userName");
    secureLocalStorage.clear();
    sessionStorage.clear();
    window.location.href = "/";
  };

  const isLoggedIn = !!sessionStorage.getItem("sessionId");
  useIdleLogout(handleLogout, isLoggedIn);

  return (
    <>
      <Router>
        <ColorModeContext.Provider value={colorMode}>
          <ColorContext.Provider value={{ color, setColor, fontFamily, setFontFamily }}>
            {/* <PermissionContext.Provider value={{ permissions, setPermissions }}> */}
            <ThemeProvider theme={theme}>
              <CssBaseline />
              <Routes>
                <Route path="/" element={<LoginForm />} />
                <Route
                  path="/*"
                  element={
                    <div className="h-screen overflow-hidden flex flex-col bg-[#F5F7FA]">
                      <Topbar
                        onLogout={handleLogout}
                        onToggleSidebar={() => setIsCollapsed((c) => !c)}
                      />
                      <div className="flex flex-1 min-h-0 overflow-hidden">
                        <Sidebar isCollapsed={isCollapsed} />
                        <main className="active-tab-container flex-1 min-w-0 overflow-y-auto">
                          <ActiveTabList />
                        </main>
                      </div>
                    </div>
                  }
                />
              </Routes>
            </ThemeProvider>
            {/* </PermissionContext.Provider> */}
          </ColorContext.Provider>
        </ColorModeContext.Provider>
      </Router>
      <ToastContainer position="top-right" autoClose={3000} />
    </>
  );
}

export default App;
