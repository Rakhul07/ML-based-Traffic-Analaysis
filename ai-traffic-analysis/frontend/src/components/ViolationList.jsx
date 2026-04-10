import { ShieldAlert } from "lucide-react";

const TYPE_LABELS = {
  overcrowding_two_wheeler: "Overcrowding on Two-Wheeler",
  high_congestion: "High Traffic Congestion",
  red_light_violation: "Red Light Violation",
  wrong_lane: "Wrong Lane Driving",
  no_helmet: "No Helmet Detected",
};

export default function ViolationList({ violations = [] }) {
  if (!violations.length) {
    return (
      <p className="text-violet-700 text-sm flex items-center gap-2 py-4">
        <span className="w-2 h-2 rounded-full bg-violet-500 inline-block" />
        No violations detected
      </p>
    );
  }

  return (
    <ul className="space-y-2.5">
      {violations.map((v, i) => (
        <li
          key={i}
          className="rounded-[4px] border border-fuchsia-200 bg-fuchsia-50/70 px-3.5 py-3 flex items-start gap-3"
        >
          <span className="h-8 w-8 shrink-0 rounded-[4px] grid place-items-center border border-fuchsia-200 bg-white">
            <ShieldAlert size={15} className="text-fuchsia-600" />
          </span>

          <div>
            <p className="text-sm font-semibold text-[#171529]">
              {TYPE_LABELS[v.type] || v.type}
            </p>
            <p className="text-xs text-slate-600 mt-0.5">{v.description}</p>
            {v.confidence && (
              <p className="text-xs text-slate-500 mt-0.5">
                Confidence: {(v.confidence * 100).toFixed(0)}%
                {v.frame > 0 ? ` | Frame ${v.frame}` : ""}
              </p>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
