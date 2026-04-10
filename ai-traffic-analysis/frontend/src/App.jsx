import { useState } from "react";
import { Link, Route, Routes, useLocation } from "react-router-dom";
import {
  GaugeCircle,
  History,
  Menu,
  ScanSearch,
} from "lucide-react";
import Dashboard from "./pages/Dashboard";
import Upload from "./pages/Upload";
import Results from "./pages/Results";
import ResultDetail from "./pages/ResultDetail";

const NAV_ITEMS = [
  { to: "/", label: "Dashboard", icon: GaugeCircle },
  { to: "/upload", label: "Analysis", icon: ScanSearch },
  { to: "/results", label: "History", icon: History },
];

export default function App() {
  const { pathname } = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isActive = (to) => {
    if (to === "/results") return pathname.startsWith("/results");
    return pathname === to;
  };

  return (
    <div className="app-shell h-screen">
      <div className="absolute inset-0 pointer-events-none">
        <div className="template-glow template-glow-1" />
        <div className="template-glow template-glow-2" />
      </div>

      <div className="relative h-screen">
        <div
          className={`absolute inset-0 z-30 bg-[rgba(20,15,40,0.18)] backdrop-blur-[2px] transition-opacity duration-300 ${
            sidebarOpen ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
          onClick={() => setSidebarOpen(false)}
        />

        <aside
          className={`absolute inset-y-0 left-0 z-40 flex w-72 flex-col overflow-hidden border-r border-violet-200/60 bg-[rgba(255,255,255,0.94)] backdrop-blur-xl transition-transform duration-300 ease-out ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="h-20 flex items-center px-5">
            <button
              type="button"
              aria-label="Close menu"
              className="icon-chip h-12 w-12 rounded-[4px]"
              onClick={() => setSidebarOpen(false)}
            >
              <Menu size={22} />
            </button>
          </div>

          <nav className="p-4 pt-5 space-y-1.5">
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                title={label}
                className={`side-link ${isActive(to) ? "side-link-active" : ""}`}
                onClick={() => setSidebarOpen(false)}
              >
                <Icon size={16} />
                <span>{label}</span>
              </Link>
            ))}
          </nav>
        </aside>

        <section className="flex min-w-0 h-screen flex-col overflow-hidden">
          <div className="shrink-0 bg-transparent">
            <header className="h-20 px-4 lg:px-8 bg-transparent">
              <div className="h-full flex items-center gap-3 lg:gap-5">
                <button
                  type="button"
                  aria-label="Open menu"
                  className="icon-chip icon-chip-ghost inline-flex h-12 w-12 shrink-0 rounded-[4px]"
                  onClick={() => setSidebarOpen(true)}
                >
                  <Menu size={22} />
                </button>

                <nav className="ml-auto flex items-center gap-1.5 sm:gap-2">
                  {NAV_ITEMS.map(({ to, label }) => (
                    <Link
                      key={to}
                      to={to}
                      className={`px-2.5 py-2 sm:px-3.5 text-[12px] sm:text-sm font-semibold border transition-colors ${
                        isActive(to)
                          ? "rounded-[4px] border-violet-600 bg-violet-600 text-white shadow-[0_10px_22px_rgba(124,58,237,0.18)]"
                          : "rounded-[4px] border-violet-100 bg-white/88 text-[#6f6b86] hover:bg-violet-50 hover:text-violet-700"
                      }`}
                    >
                      {label}
                    </Link>
                  ))}
                </nav>
              </div>
            </header>
          </div>

          <main className="flex-1 overflow-y-auto px-4 py-4 lg:px-8 lg:py-5">
            <div className="mx-auto max-w-7xl page-enter min-h-full">
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/upload" element={<Upload />} />
                <Route path="/results" element={<Results />} />
                <Route path="/results/:id" element={<ResultDetail />} />
              </Routes>
            </div>
          </main>
        </section>
      </div>
    </div>
  );
}
