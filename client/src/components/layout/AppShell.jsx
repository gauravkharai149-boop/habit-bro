import { useState } from "react";
import Sidebar from "./Sidebar";
import { useAuth } from "../../context/AuthContext";
import Avatar from "../ui/Avatar";

export default function AppShell({ children }) {
  const { user } = useAuth();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  return (
    <div className="sky-shell min-h-screen w-full">
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-5 md:px-8 lg:px-12">
        <div className="mb-4 flex items-center justify-between lg:hidden">
          <button
            type="button"
            onClick={() => setMobileSidebarOpen((s) => !s)}
            className="frosted-pill px-3 py-2 text-sm font-medium text-[#3f5e90]"
          >
            Menu
          </button>
          <div className="frosted-pill ml-auto flex items-center gap-2 px-2 py-1">
            <span className="hidden text-[13px] text-[#4f6795] sm:block">{user?.name || "User"}</span>
            <Avatar user={user} size={32} />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
          <div className="hidden lg:block lg:col-span-1">
            <Sidebar />
          </div>
          <main className="flex flex-col gap-4 lg:col-span-3">{children}</main>
        </div>
      </div>

      {mobileSidebarOpen ? (
        <div className="fixed inset-0 z-40 bg-slate-900/45 p-4 lg:hidden" onClick={() => setMobileSidebarOpen(false)}>
          <div className="h-full w-full max-w-[280px]" onClick={(e) => e.stopPropagation()}>
            <Sidebar />
          </div>
        </div>
      ) : null}
    </div>
  );
}
