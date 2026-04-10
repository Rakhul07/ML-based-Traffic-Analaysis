import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, CarFront, CalendarClock, ShieldAlert } from "lucide-react";
import { getResult } from "../services/api";
import VehicleChart from "../components/VehicleChart";
import ViolationList from "../components/ViolationList";
import DensityBadge from "../components/DensityBadge";
import BrandLogo from "../components/BrandLogo";

export default function ResultDetail() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    getResult(id)
      .then((r) => setData(r.data))
      .catch(() => setError("Could not load result."));
  }, [id]);

  if (error) return <p className="text-fuchsia-700">{error}</p>;
  if (!data) return <p className="text-slate-600 animate-pulse">Loading...</p>;

  return (
    <div className="space-y-5">
      <section className="template-panel p-5 flex items-center gap-3">
        <Link
          to="/results"
          className="h-9 w-9 rounded-[4px] border border-violet-100 bg-white grid place-items-center text-slate-600 hover:text-violet-700"
        >
          <ArrowLeft size={18} />
        </Link>
        <BrandLogo size="sm" className="shrink-0" />
        <div className="min-w-0">
          <p className="template-title text-xl truncate">{data.filename}</p>
          <p className="text-xs text-[#7d7992] mt-0.5">Result #{data.id}</p>
        </div>
        <div className="ml-auto">
          <DensityBadge level={data.density_level} />
        </div>
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <section className="template-panel overflow-hidden">
          <div className="px-5 pt-4 pb-3 border-b border-violet-100">
            <p className="text-base font-semibold text-[#171529]">Annotated Output</p>
          </div>
          <div className="p-4">
            {data.media_type === "image" ? (
              <img
                src={data.processed_url}
                alt="annotated"
                className="w-full object-contain max-h-96 bg-[#f5f3ff] rounded-[4px]"
              />
            ) : (
              <video src={data.processed_url} controls className="w-full max-h-96 bg-[#f5f3ff] rounded-[4px]" />
            )}
          </div>
        </section>

        <section className="space-y-4">
          <article className="template-panel p-5">
            <div className="flex items-center gap-2 text-[#2a2440]">
              <CarFront size={16} />
              <span className="font-semibold">Vehicle Detection</span>
            </div>
            <p className="text-4xl font-extrabold text-[#171529] mt-3">{data.total_vehicles}</p>
            <p className="text-sm text-[#7d7992] mt-1">total vehicles detected</p>

            <div className="mt-4 max-w-xs mx-auto">
              <VehicleChart counts={data.vehicle_counts} />
            </div>
          </article>

          {data.vehicle_counts && (
            <article className="template-panel p-5">
              <p className="text-sm font-semibold text-[#2a2440] mb-3">Type Breakdown</p>
              <div className="grid grid-cols-2 gap-2">
                {Object.entries(data.vehicle_counts).map(([type, count]) => (
                  <div
                    key={type}
                    className="rounded-[4px] border border-violet-100 bg-[#faf8ff] px-3 py-2 flex justify-between"
                  >
                    <span className="text-sm capitalize text-[#7d7992]">{type}</span>
                    <span className="text-sm font-bold text-[#171529]">{count}</span>
                  </div>
                ))}
              </div>
            </article>
          )}
        </section>
      </div>

      <section className="template-panel p-5">
        <div className="flex items-center gap-2 mb-3 text-[#2a2440]">
          <ShieldAlert size={16} className="text-fuchsia-600" />
          <span className="font-semibold">Violation Log</span>
          {data.violations?.length > 0 && (
            <span className="ml-auto rounded-[4px] border border-fuchsia-200 bg-fuchsia-50 text-fuchsia-700 text-xs px-2 py-1">
              {data.violations.length}
            </span>
          )}
        </div>
        <ViolationList violations={data.violations} />
      </section>

      <p className="text-xs text-[#7d7992] inline-flex items-center gap-1.5">
        <CalendarClock size={12} />
        Analyzed: {new Date(data.created_at).toLocaleString()}
      </p>
    </div>
  );
}
