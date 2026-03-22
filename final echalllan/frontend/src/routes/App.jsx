import React, { useState } from "react";
import { motion } from "framer-motion";
import { Navigate } from "react-router-dom";
import LogoIntro from "../components/LogoIntro";
import { Routes, Route } from "react-router-dom";
import AuthProvider from "../context/auth/AuthContext";
import Protected from "./Protected";
import { useAuth } from "../context/auth/AuthContext";

// Pages
import Landing from "../pages/Landing";
import Login from "../pages/Login";
import RegisterDriver from "../pages/RegisterDriver";
import RegisterOfficer from "../pages/RegisterOfficer";
import ForgotPassword from "../pages/ForgotPassword";

// Officer pages
import OfficerLayout from "../pages/officer/OfficerLayout";
import AddViolation from "../pages/officer/AddViolation";
import ManageViolations from "../pages/officer/ManageViolations";

// Driver pages
import DriverLayout from "../pages/driver/DriverLayout";
import MyVehicles from "../pages/driver/MyVehicles";
import MyViolations from "../pages/driver/MyViolations";
import Payments from "../pages/driver/Payments";

// Component to handle root URL redirection
function HomeRedirect() {
  const { user, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }
  
  if (user) {
    return <Navigate to={user.role === 'OFFICER' ? '/officer' : '/driver'} replace />;
  }
  
  return <Navigate to="/" replace />;
}

export default function App() {
  const [introDone, setIntroDone] = useState(false);

  return (
    <>
      {!introDone && <LogoIntro onFinish={() => setIntroDone(true)} />}

      {introDone && (
        <motion.div
          initial={{ opacity: 0, y: 50, filter: "blur(10px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 1.2, ease: "easeOut" }}
        >
          <AuthProvider>
            <Routes>
              {/* Landing Page */}
              <Route path="/" element={<Landing />} />
              
              {/* Home Redirect - handles logged in users accessing root */}
              <Route path="/home" element={<HomeRedirect />} />

              {/* Logins */}
              <Route path="/login/:roleType" element={<Login />} />

{/* Registration */}
<Route path="/register/driver" element={<RegisterDriver />} />
<Route path="/register/officer" element={<RegisterOfficer />} />

{/* Forgot Password */}
<Route path="/forgot-password" element={<ForgotPassword />} />


              {/* ✅ Officer Routes — uses OfficerLayout + Outlet */}
              <Route
                path="/officer"
                element={
                  <Protected role="OFFICER">
                    <OfficerLayout />
                  </Protected>
                }
              >
                <Route index element={<AddViolation />} />
                <Route path="manage" element={<ManageViolations />} />
              </Route>

              {/* Driver Routes */}
              <Route
                path="/driver"
                element={
                  <Protected role="DRIVER">
                    <DriverLayout />
                  </Protected>
                }
              >
                <Route index element={<MyVehicles />} />
                <Route path="violations" element={<MyViolations />} />
                <Route path="payments" element={<Payments />} />
              </Route>
            </Routes>
          </AuthProvider>
        </motion.div>
      )}
    </>
  );
}
