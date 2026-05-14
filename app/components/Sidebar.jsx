"use client";

import { LayoutDashboard, Wallet, LineChart, Target, Settings, LogOut, BarChart2 } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '../context/AuthContext';

export default function Sidebar() {
  const pathname = usePathname();
  const { logout } = useAuth();

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, href: '/dashboard' },
    { id: 'investments', label: 'Investments', icon: Wallet, href: '/investments' },
    { id: 'analytics', label: 'Analytics', icon: BarChart2, href: '/analytics' },
    { id: 'sips', label: 'SIP Manager', icon: Target, href: '/sips' },
    { id: 'transactions', label: 'Transactions', icon: LineChart, href: '/transactions' },
  ];

  return (
    <aside className="w-64 bg-white hidden md:flex flex-col justify-between py-6 border-r border-gray-100 shrink-0">
      <div>
        <div className="flex items-center gap-3 px-8 mb-12">
          <div className="w-8 h-8 bg-blue-900 rounded-lg flex items-center justify-center text-white font-bold">K</div>
          <span className="text-xl font-bold text-gray-900 tracking-tight">KFintech</span>
        </div>

        <nav className="flex flex-col gap-2 px-4">
          <p className="text-xs font-semibold text-gray-400 px-4 mb-2 uppercase tracking-wider">Main Menu</p>
          
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname?.startsWith(item.href);
            return (
              <Link
                href={item.href}
                key={item.id}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors w-full text-left ${
                  isActive ? 'bg-blue-50 text-blue-900' : 'text-gray-500 hover:bg-gray-50'
                }`}
              >
                <Icon size={20} className={isActive ? "text-blue-900" : "text-gray-400"} />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="px-4 flex flex-col gap-2">
        <button className="flex items-center gap-3 px-4 py-3 text-gray-500 hover:bg-gray-50 rounded-xl font-medium w-full text-left">
          <Settings size={20} /> Settings
        </button>
        <button onClick={logout} className="flex items-center gap-3 px-4 py-3 text-gray-500 hover:bg-red-50 hover:text-red-600 rounded-xl font-medium w-full text-left">
          <LogOut size={20} /> Log Out
        </button>
      </div>
    </aside>
  );
}