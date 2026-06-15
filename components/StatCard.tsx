export default function StatCard({
  label, value, sub, accent, icon
}: { label: string; value: string | number; sub?: string; accent?: string; icon?: string }) {
  return (
    <div className="card p-4 flex flex-col gap-1">
      <div className="text-[10px] font-semibold uppercase tracking-widest flex items-center gap-1.5" style={{ color: "var(--muted)" }}>
        {icon && <span>{icon}</span>}{label}
      </div>
      <div className="text-xl font-bold mt-0.5" style={{ color: accent ?? "var(--text)" }}>{value}</div>
      {sub && <div className="text-xs" style={{ color: "var(--muted)" }}>{sub}</div>}
    </div>
  );
}
