"use client";

import { useState } from "react";
import { Search, User, Mail, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { usePathname } from "next/navigation";

export default function Header() {
  const { user, logout } = useAuth();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const pathname = usePathname();

  // Extract the current view name from pathname, e.g. /dashboard -> dashboard
  const currentView = pathname ? pathname.split("/").filter(Boolean).pop() : "dashboard";

  if (!user) return null;

  return (
    <header className="flex justify-between items-center mb-6 md:mb-10">
      <h1 className="text-2xl md:text-3xl font-bold capitalize text-gray-900 tracking-tight">
        {currentView?.replace('-', ' ')}
      </h1>
      
      <div className="flex items-center gap-6">
        <div className="relative w-72 hidden md:block">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
          <input 
            type="text" placeholder="Search for funds..." 
            className="w-full pl-12 pr-4 py-3 bg-white rounded-full border border-gray-100 outline-none focus:ring-2 focus:ring-blue-900 text-sm font-medium shadow-sm" 
          />
        </div>
        <div className="relative">
          <div 
            className="flex items-center gap-3 cursor-pointer p-1.5 rounded-full group hover:bg-white transition-colors"
            onClick={() => setIsProfileOpen(!isProfileOpen)}
          >
            <div className="w-10 h-10 rounded-full border-2 border-white shadow-md overflow-hidden bg-orange-50 transition-transform group-hover:scale-105 flex items-center justify-center">
              <img 
                src={`https://api.dicebear.com/9.x/toon-head/svg?seed=${encodeURIComponent(user.name)}&backgroundColor=ffedd5&shapeColor=ea580c`} 
                alt="User Abstract Avatar" 
                className="w-full h-full object-cover"
              />
            </div>
            <span className="font-semibold text-gray-900 text-sm pr-2 hidden sm:block">{user.name}</span>
          </div>

          {isProfileOpen && (
            <div className="absolute right-0 mt-3 w-64 bg-white rounded-2xl shadow-xl border border-gray-100 z-50 p-6 animate-in fade-in slide-in-from-top-2">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">Account Profile</h3>
              <div className="flex flex-col gap-3 mb-6">
                <div className="flex items-center gap-3 text-sm font-bold text-gray-900 truncate">
                  <User size={16} className="text-blue-900 shrink-0" /> <span className="truncate">{user.name}</span>
                </div>
                <div className="flex items-center gap-3 text-sm font-medium text-gray-600 truncate">
                  <Mail size={16} className="text-blue-900 shrink-0" /> <span className="truncate">{user.email || "No email"}</span>
                </div>
              </div>
              <hr className="border-gray-50 mb-4" />
              <button 
                onClick={logout} 
                className="w-full flex items-center justify-center gap-2 bg-red-50 text-red-600 font-bold py-2.5 rounded-xl hover:bg-red-100 transition-colors shadow-sm"
              >
                <LogOut size={16} /> Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
