import React, { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { LayoutDashboard, Menu, ChevronLeft, Car, FileText, CreditCard, PlusCircle, ClipboardList } from "lucide-react";

export default function Sidebar({ items }) {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  
  // Determine panel title based on current route
  const getPanelTitle = () => {
    if (location.pathname.startsWith('/officer')) {
      return 'Traffic Officer';
    } else if (location.pathname.startsWith('/driver')) {
      return 'Driver Portal';
    }
    return 'Portal';
  };

  // Get icon for menu items
  const getItemIcon = (label) => {
    if (location.pathname.startsWith('/driver')) {
      switch(label) {
        case 'My Vehicles': return <Car size={18} />;
        case 'My Violations': return <FileText size={18} />;
        case 'Payment History': return <CreditCard size={18} />;
        default: return <LayoutDashboard size={18} />;
      }
    } else {
      switch(label) {
        case 'Add Violation': return <PlusCircle size={18} />;
        case 'Manage Violations': return <ClipboardList size={18} />;
        default: return <LayoutDashboard size={18} />;
      }
    }
  };

  return (
    <aside
      className={`${
        collapsed ? "w-20" : "w-72"
      } bg-gradient-to-b from-slate-900 to-slate-800 text-white min-h-screen border-r border-slate-700 flex flex-col transition-all duration-300 shadow-xl`}
    >
      {/* Header / Logo */}
      <div className="p-6 flex items-center justify-between border-b border-slate-700 bg-slate-900/50">
        {!collapsed && (
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center shadow-lg">
              <LayoutDashboard size={20} className="text-white" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">{getPanelTitle()}</h2>
              <p className="text-xs text-slate-400">Smart eChallan System</p>
            </div>
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-2 rounded-lg hover:bg-slate-700/50 transition-all duration-200 text-slate-400 hover:text-white"
        >
          {collapsed ? <Menu size={20} /> : <ChevronLeft size={20} />}
        </button>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {items.map((i) => (
            <li key={i.to}>
              <NavLink
                to={i.to}
                end
                className={({ isActive }) =>
                  `group flex items-center gap-3 rounded-xl px-4 py-3 transition-all duration-200 ${
                    isActive
                      ? "bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg shadow-blue-500/25"
                      : "hover:bg-slate-700/50 text-slate-300 hover:text-white"
                  }`
                }
              >
                {/* icon */}
                <div className={`${
                  location.pathname.startsWith('/officer') ? 'text-blue-400' : 'text-green-400'
                } group-hover:text-white transition-colors`}>
                  {i.icon || getItemIcon(i.label)}
                </div>
                {/* label (hidden when collapsed) */}
                {!collapsed && (
                  <span className="font-medium">{i.label}</span>
                )}
                {/* Active indicator */}
                {!collapsed && location.pathname === i.to && (
                  <div className="ml-auto w-2 h-2 bg-white rounded-full"></div>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* Footer */}
      {!collapsed && (
        <div className="p-4 border-t border-slate-700">
          <div className="bg-slate-800/50 rounded-lg p-3 text-center">
            <p className="text-xs text-slate-400 font-medium">© 2025 Smart eChallan</p>
            <p className="text-xs text-slate-500 mt-1">Traffic Management System</p>
          </div>
        </div>
      )}
    </aside>
  );
}
