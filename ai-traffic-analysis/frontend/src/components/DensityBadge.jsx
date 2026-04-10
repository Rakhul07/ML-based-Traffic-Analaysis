const styles = {
  Low: "bg-violet-50 text-violet-700 border border-violet-200",
  Medium: "bg-purple-100 text-purple-700 border border-purple-200",
  High: "bg-fuchsia-100 text-fuchsia-700 border border-fuchsia-200",
};

export default function DensityBadge({ level }) {
  return (
    <span
      className={`px-2.5 py-1 rounded-[4px] text-xs font-semibold uppercase tracking-wide ${styles[level] || "bg-slate-100 text-slate-600 border border-slate-200"}`}
    >
      {level || "Unknown"}
    </span>
  );
}
