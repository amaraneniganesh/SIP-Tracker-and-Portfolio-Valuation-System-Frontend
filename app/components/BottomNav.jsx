"use client";
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Wallet, Target, LineChart, BarChart2 } from 'lucide-react';

export default function BottomNav() {
  const pathname = usePathname();
  const navItems = [
    { id: 'dashboard', icon: LayoutDashboard, href: '/dashboard' },
    { id: 'investments', icon: Wallet, href: '/investments' },
    { id: 'analytics', icon: BarChart2, href: '/analytics' },
    { id: 'sips', icon: Target, href: '/sips' },
    { id: 'transactions', icon: LineChart, href: '/transactions' },
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 w-full bg-white border-t border-gray-200 flex justify-around items-center p-2 z-50 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = pathname?.startsWith(item.href);
        return (
          <Link href={item.href} key={item.id} className={`flex flex-col items-center gap-1 p-2 flex-1 ${isActive ? 'text-blue-900' : 'text-gray-400'}`}>
             <div className={`p-1.5 rounded-full ${isActive ? 'bg-blue-50' : 'bg-transparent'}`}>
               <Icon size={20} />
             </div>
             <span className={`text-[10px] ${isActive ? 'font-bold' : 'font-medium'}`}>{item.id.charAt(0).toUpperCase() + item.id.slice(1)}</span>
          </Link>
        )
      })}
    </div>
  )
}
