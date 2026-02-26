import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Button from "../ui/Button";
import Avatar from "../ui/Avatar";

const navItems = [
  { to: "/dashboard", label: "Dashboard", icon: "D" },
  { to: "/leaderboard", label: "Leaderboard", icon: "L" },
  { to: "/profile", label: "Profile", icon: "P" }
];

export default function Sidebar() {
  const { user, logout } = useAuth();

  return (
    <aside className="sidebar-surface sticky top-5 flex flex-col rounded-2xl p-5 text-slate-800 shadow-sm lg:h-[calc(100vh-48px)]">
      <div className="mb-4 flex items-center gap-2">
        <span className="grid h-9 w-9 place-items-center rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 text-sm font-bold text-white">
          HB
        </span>
        <Link to="/dashboard" className="hb-logo block font-display font-semibold text-[#36578c]">
          Habit Buddy
        </Link>
      </div>

      <div className="frosted-pill mb-4 p-4">
        <div className="mb-2 flex items-center gap-2">
          <Avatar user={user} size={40} />
          <div className="min-w-0">
            <p className="truncate text-[16px] font-semibold text-[#2f477a]">{user?.name || "User"}</p>
            <p className="truncate text-[12px] text-[#506999]">Silver Tier</p>
          </div>
        </div>
      </div>

      <div className="frosted-pill mb-4 p-4">
        <p className="hb-label text-[#5c739f]">XP Progress</p>
        <p className="hb-body mt-1 text-[#38537f]">{user?.xp ?? 0} XP | 1000 to next level</p>
        <div className="mt-3 h-2 rounded-full bg-[#d4e2f4]">
          <div className="h-full w-1/4 rounded-full bg-orange-500" />
        </div>
      </div>

      <nav className="space-y-1.5">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3 py-2 text-[13px] transition ${
                isActive
                  ? "border-l-2 border-orange-400 bg-orange-100/80 text-orange-700"
                  : "text-[#3f5e90] hover:bg-white/60 hover:text-[#2f477a]"
              }`
            }
          >
            <span className="grid h-6 w-6 place-items-center rounded-md border border-blue-200/70 bg-white/70 text-xs font-bold">
              {item.icon}
            </span>
            <span className="hb-body">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto pt-6">
        <div className="frosted-pill mb-3 flex items-center gap-2 p-3">
          <Avatar user={user} size={34} />
          <div>
            <p className="text-[14px] font-semibold text-[#2f477a]">{user?.name || "User"}</p>
            <p className="text-[12px] text-[#506999]">Silver Tier</p>
          </div>
        </div>
        <Button className="w-full border-blue-200/70 text-[#3d5b8f] hover:bg-white/80" variant="ghost" onClick={logout}>
          Log out
        </Button>
      </div>
    </aside>
  );
}
