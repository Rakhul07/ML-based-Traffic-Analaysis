import { Link, useLocation } from "react-router-dom";
import { Activity, Upload, List, LayoutDashboard } from "lucide-react";

const links = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/upload", label: "Analyze", icon: Upload },
  { to: "/results", label: "History", icon: List },
];

export default function Navbar() {
  const { pathname } = useLocation();

  return (
    <nav className="bg-white/90 border-b border-violet-100 px-4 py-3 backdrop-blur">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 text-violet-700 font-bold text-lg">
          <Activity size={22} />
          AI Traffic Analysis
        </Link>
        <div className="flex gap-1">
          {links.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] text-sm transition-colors
                ${pathname === to
                  ? "bg-violet-600 text-white"
                  : "text-slate-500 hover:text-violet-700 hover:bg-violet-50"
                }`}
            >
              <Icon size={15} />
              {label}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}
