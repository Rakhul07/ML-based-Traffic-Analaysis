export default function StatCard({ label, value, icon: Icon, color = "blue" }) {
  const tones = {
    blue: {
      bubble: "from-sky-100 to-blue-400 text-blue-700",
      chip: "text-blue-700 bg-blue-50 border-blue-200",
    },
    red: {
      bubble: "from-rose-100 to-red-400 text-red-700",
      chip: "text-red-700 bg-red-50 border-red-200",
    },
    green: {
      bubble: "from-emerald-100 to-green-400 text-green-700",
      chip: "text-green-700 bg-green-50 border-green-200",
    },
    yellow: {
      bubble: "from-purple-100 to-slate-200 text-purple-700",
      chip: "text-purple-700 bg-purple-50 border-purple-200",
    },
  };

  const style = tones[color] || tones.blue;

  return (
    <article className="template-panel p-3.5 lg:p-4 relative overflow-hidden min-h-[112px]">
      <div
        className={`absolute right-3.5 top-3.5 h-9 w-9 rounded-[4px] bg-gradient-to-br ${style.bubble} grid place-items-center border border-white/80`}
      >
        {Icon && <Icon size={16} />}
      </div>

      <p className="text-xs uppercase tracking-[0.16em] text-[#8a86a0]">{label}</p>
      <p className="mt-2.5 text-2xl lg:text-[1.7rem] font-extrabold text-[#171529] leading-none">{value ?? "--"}</p>

      <span
        className={`mt-3 inline-flex items-center gap-1 rounded-[4px] border px-2.5 py-1 text-[10px] font-semibold ${style.chip}`}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-current" />
        live
      </span>
    </article>
  );
}
