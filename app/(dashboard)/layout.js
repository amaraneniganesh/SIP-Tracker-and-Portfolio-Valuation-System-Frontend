import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import BottomNav from "../components/BottomNav";
import { PortfolioProvider } from "../context/PortfolioContext";
import { MarketDataProvider } from "../context/MarketDataContext";

export default function DashboardLayout({ children }) {
  return (
    <MarketDataProvider>
      <PortfolioProvider>
        <div className="flex h-screen w-full bg-[#F4F6F9] text-gray-800">
          <Sidebar />
          <main className="flex-1 overflow-y-auto p-4 md:p-10 pb-24 md:pb-10 relative">
            <Header />
            {children}
          </main>
          <BottomNav />
        </div>
      </PortfolioProvider>
    </MarketDataProvider>
  );
}
