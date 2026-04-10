import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getResults } from "../services/api";
import DensityBadge from "../components/DensityBadge";
import BrandLogo from "../components/BrandLogo";
import {
  CalendarClock,
  CarFront,
  ChevronRight,
  ScanSearch,
  ShieldAlert,
} from "lucide-react";

export default function Results() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getResults()
      .then((r) => setResults(r.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-slate-600 animate-pulse">Loading history...</p>;

  if (!results.length) {
    return (
      <section className="template-panel p-8 text-center">
        <div className="flex justify-center mb-4">
          <BrandLogo size="lg" />
        </div>
        <p className="template-title">Analysis History</p>
        <p className="template-subtitle mt-2">No analyses yet. Upload your first media file.</p>
        <Link to="/upload" className="template-btn mt-5 inline-flex items-center gap-2">
          <ScanSearch size={15} />
          Go to Analysis
        </Link>
      </section>
    );
  }

  return (
    <div className="space-y-5">
      <section className="template-panel p-5 lg:p-6">
        <div className="flex items-center gap-3">
          <BrandLogo size="md" />
          <div>
            <p className="template-title">Analysis History</p>
            <p className="template-subtitle mt-1">Browse processed runs and open full result details.</p>
          </div>
        </div>
      </section>

      <div className="space-y-3">
        {results.map((r) => (
          <Link
            key={r.id}
            to={`/results/${r.id}`}
            className="template-panel p-4 block hover:bg-[#faf7ff] transition-colors"
          >
            <div className="flex items-center gap-4">
              <img
                src={r.processed_url}
                alt={r.filename}
                className="w-24 h-16 object-cover rounded-[4px] bg-[#f4f0ff] shrink-0"
                onError={(e) => {
                  e.target.style.display = "none";
                }}
              />

              <div className="flex-1 min-w-0">
                <p className="text-base font-semibold text-[#171529] truncate">{r.filename}</p>

                <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-[#7d7992]">
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarClock size={12} />
                    {new Date(r.created_at).toLocaleString()}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CarFront size={12} />
                    {r.total_vehicles} vehicles
                  </span>
                  {r.violation_count > 0 ? (
                    <span className="inline-flex items-center gap-1.5 text-fuchsia-700">
                      <ShieldAlert size={12} />
                      {r.violation_count} violations
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-slate-500">
                      <span className="h-2 w-2 rounded-full bg-slate-400" />
                      no violations
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <DensityBadge level={r.density_level} />
                <ChevronRight size={18} className="text-violet-400" />
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
