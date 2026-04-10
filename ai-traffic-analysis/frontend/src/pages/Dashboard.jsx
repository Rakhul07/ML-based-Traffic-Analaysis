import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
} from "chart.js";
import {
  ArrowUpRight,
  CarFront,
  ClipboardList,
  GaugeCircle,
  ScanSearch,
  ShieldAlert,
} from "lucide-react";
import { getStats, getResults } from "../services/api";
import StatCard from "../components/StatCard";
import DensityBadge from "../components/DensityBadge";

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);

  useEffect(() => {
    getStats().then((r) => setStats(r.data)).catch(() => {});
    getResults(0, 5).then((r) => setRecent(r.data)).catch(() => {});
  }, []);

  const barData = stats?.vehicle_type_totals
    ? {
        labels: Object.keys(stats.vehicle_type_totals).map(
          (k) => k.charAt(0).toUpperCase() + k.slice(1)
        ),
        datasets: [
          {
            label: "Detected",
            data: Object.values(stats.vehicle_type_totals),
            backgroundColor: [
              "#7c3aed",
              "#8b5cf6",
              "#a78bfa",
              "#c4b5fd",
              "#5b21b6",
              "#ddd6fe",
            ],
            borderRadius: 9,
            maxBarThickness: 36,
          },
        ],
      }
    : null;

  return (
    <div className="h-full min-h-0 flex flex-col gap-3">
      <section className="template-panel p-4 lg:p-5 shrink-0">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="template-title">Dashboard</p>
            <p className="template-subtitle mt-1 max-w-2xl">
              Real-time overview of vehicle flow, violations, and congestion trends.
            </p>
          </div>
          <div>
            <Link to="/upload" className="template-btn inline-flex items-center gap-2">
              <ScanSearch size={15} />
              New Analysis
            </Link>
          </div>
        </div>

        <div className="mt-3 rounded-[4px] border border-violet-200/70 bg-gradient-to-r from-[#fcfaff] to-[#f3edff] px-4 py-3">
          <p className="text-[#171529] text-base font-semibold">Traffic Intelligence Active</p>
          <p className="text-sm text-[#706b87] mt-0.5">
            {stats?.total_analyses
              ? `${stats.total_analyses} analyses processed so far.`
              : "Start an upload to see your traffic metrics here."}
          </p>
        </div>
      </section>

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 shrink-0">
        <StatCard label="Total Analyses" value={stats?.total_analyses} icon={ClipboardList} color="red" />
        <StatCard
          label="Vehicles Detected"
          value={stats?.total_vehicles_detected}
          icon={CarFront}
          color="blue"
        />
        <StatCard
          label="Violations Found"
          value={stats?.total_violations}
          icon={ShieldAlert}
          color="green"
        />
        <StatCard
          label="High Density Events"
          value={stats?.density_distribution?.High}
          icon={GaugeCircle}
          color="red"
        />
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-1 xl:grid-cols-3 gap-3 overflow-hidden">
        <section className="template-panel p-4 xl:col-span-2 min-h-0 flex flex-col">
          <p className="text-base font-semibold text-[#171529] mb-2">Vehicle Type Distribution</p>
          {barData ? (
            <div className="min-h-0 flex-1">
              <Bar
                data={barData}
                options={{
                  maintainAspectRatio: false,
                  plugins: {
                    legend: { display: false },
                    tooltip: {
                      backgroundColor: "#ffffff",
                      titleColor: "#171529",
                      bodyColor: "#6f6b86",
                      borderColor: "rgba(124, 58, 237, 0.12)",
                      borderWidth: 1,
                    },
                  },
                  scales: {
                    x: {
                      ticks: { color: "#7d7992", maxRotation: 0, font: { size: 11 } },
                      grid: { color: "rgba(124,58,237,0.08)" },
                    },
                    y: {
                      ticks: { color: "#7d7992", font: { size: 11 } },
                      grid: { color: "rgba(124,58,237,0.08)" },
                      beginAtZero: true,
                    },
                  },
                }}
              />
            </div>
          ) : (
            <p className="text-slate-500 text-sm py-10 text-center">No data yet</p>
          )}
        </section>

        <section className="template-panel p-4 min-h-0 flex flex-col">
          <div className="flex items-center justify-between mb-2 shrink-0">
            <p className="text-base font-semibold text-[#171529]">Recent Analyses</p>
            <Link to="/results" className="text-xs text-violet-600 hover:text-violet-700 inline-flex items-center gap-1">
              View all
              <ArrowUpRight size={13} />
            </Link>
          </div>

          {recent.length === 0 ? (
            <p className="text-slate-500 text-sm py-10 text-center">No analyses yet</p>
          ) : (
            <ul className="space-y-2 min-h-0 overflow-y-auto pr-1">
              {recent.map((r) => (
                <li key={r.id}>
                  <Link
                    to={`/results/${r.id}`}
                    className="block rounded-[4px] border border-violet-100 bg-white hover:bg-[#faf7ff] px-3 py-2 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={r.processed_url}
                        alt={r.filename}
                        className="w-11 h-9 rounded-[4px] object-cover bg-[#f4f0ff] shrink-0"
                        onError={(e) => {
                          e.target.style.display = "none";
                        }}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-[13px] text-[#171529] truncate leading-tight">{r.filename}</p>
                        <p className="text-[11px] text-[#7d7992] mt-0.5">{r.total_vehicles} vehicles</p>
                      </div>
                      <DensityBadge level={r.density_level} />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
