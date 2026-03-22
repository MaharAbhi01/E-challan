import React from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../../components/Sidebar";
import { PlusCircle, ClipboardList } from "lucide-react";

export default function OfficerLayout() {
  const items = [
    { to: "/officer", label: "Add Violation", icon: <PlusCircle size={18} /> },
    { to: "/officer/manage", label: "Manage Violations", icon: <ClipboardList size={18} /> },
  ];

  return (
    <div className="flex min-h-screen bg-base-100">
      <Sidebar items={items} />
      <main className="flex-1 p-6">
        <Outlet />
      </main>
    </div>
  );
}
