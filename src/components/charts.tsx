"use client";

import { useState } from "react";
import { addDays, fmtDate, parseYmd, startOfWeek, ymd } from "@/lib/dates";

const LEVELS = ["var(--color-paper-2)", "var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)"];

/** GitHub-style study heatmap. `data` maps yyyy-mm-dd -> intensity score. */
export function Heatmap({ data, weeks = 26, label = (d: string, v: number) => `${fmtDate(d)} · ${v}` }: { data: Record<string, number>; weeks?: number; label?: (d: string, v: number) => string }) {
  const today = ymd();
  const start = addDays(startOfWeek(today), -7 * (weeks - 1));
  const max = Math.max(1, ...Object.values(data));
  const cols: { d: string; v: number; future: boolean }[][] = [];
  for (let w = 0; w < weeks; w++) {
    const col = [];
    for (let i = 0; i < 7; i++) {
      const d = addDays(start, w * 7 + i);
      col.push({ d, v: data[d] ?? 0, future: d > today });
    }
    cols.push(col);
  }
  const level = (v: number) => (v <= 0 ? 0 : Math.min(4, Math.ceil((v / max) * 4)));
  const [hover, setHover] = useState<string | null>(null);
  const months: { idx: number; label: string }[] = [];
  cols.forEach((c, i) => {
    const d = parseYmd(c[0].d);
    if (d.getDate() <= 7) months.push({ idx: i, label: d.toLocaleDateString("en-GB", { month: "short" }) });
  });
  const cell = 12,
    gap = 3;
  return (
    <div className="overflow-x-auto">
      <svg width={weeks * (cell + gap) + 24} height={7 * (cell + gap) + 18} className="block">
        {months.map((m) => (
          <text key={m.idx} x={24 + m.idx * (cell + gap)} y={9} fontSize={9.5} fill="var(--color-muted)">
            {m.label}
          </text>
        ))}
        {["M", "", "W", "", "F", "", ""].map((l, i) => (
          <text key={i} x={0} y={18 + i * (cell + gap) + 9.5} fontSize={9} fill="var(--color-faint)">
            {l}
          </text>
        ))}
        {cols.map((c, w) =>
          c.map((x, i) => (
            <rect
              key={x.d}
              x={24 + w * (cell + gap)}
              y={16 + i * (cell + gap)}
              width={cell}
              height={cell}
              rx={2.5}
              fill={x.future ? "transparent" : LEVELS[level(x.v)]}
              stroke={x.d === today ? "var(--color-ink)" : "transparent"}
              strokeWidth={1}
              onMouseEnter={() => setHover(label(x.d, x.v))}
              onMouseLeave={() => setHover(null)}
            />
          )),
        )}
      </svg>
      <div className="mt-1 flex items-center justify-between text-[11.5px] text-muted">
        <span>{hover ?? "Hover a day for details"}</span>
        <span className="flex items-center gap-1">
          Less
          {LEVELS.map((c) => (
            <span key={c} className="inline-block h-2.5 w-2.5 rounded-[2px]" style={{ background: c }} />
          ))}
          More
        </span>
      </div>
    </div>
  );
}

export function Bars({ data, height = 140, unit = "", highlightLast = true }: { data: { label: string; value: number; sub?: string }[]; height?: number; unit?: string; highlightLast?: boolean }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div className="flex items-end gap-2" style={{ height: height + 34 }}>
      {data.map((d, i) => {
        const h = (d.value / max) * height;
        const last = highlightLast && i === data.length - 1;
        return (
          <div key={d.label + i} className="group flex flex-1 flex-col items-center justify-end gap-1.5">
            <div className="tabular text-[10.5px] text-muted opacity-0 transition-opacity group-hover:opacity-100">
              {Math.round(d.value * 10) / 10}
              {unit}
            </div>
            <div className="w-full max-w-[38px] rounded-t-[4px]" style={{ height: Math.max(2, h), background: last ? "var(--color-accent)" : d.value ? "var(--chart-bar)" : "var(--color-paper-2)" }} title={`${d.label}: ${d.value}${unit}`} />
            <div className="text-[10.5px] whitespace-nowrap text-muted">{d.label}</div>
          </div>
        );
      })}
    </div>
  );
}

export function Radar({ axes, size = 280 }: { axes: { label: string; value: number }[]; size?: number }) {
  const n = axes.length;
  const cx = size / 2,
    cy = size / 2,
    r = size / 2 - 52;
  const pt = (i: number, v: number) => {
    const a = (Math.PI * 2 * i) / n - Math.PI / 2;
    return [cx + Math.cos(a) * r * v, cy + Math.sin(a) * r * v] as const;
  };
  const poly = axes.map((a, i) => pt(i, Math.max(0.02, a.value)).join(",")).join(" ");
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="mx-auto block w-full max-w-[340px]">
      {[0.25, 0.5, 0.75, 1].map((lv) => (
        <polygon key={lv} points={axes.map((_, i) => pt(i, lv).join(",")).join(" ")} fill="none" stroke="var(--color-line)" strokeWidth={1} />
      ))}
      {axes.map((_, i) => {
        const [x, y] = pt(i, 1);
        return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="var(--color-line)" />;
      })}
      <polygon points={poly} fill="color-mix(in srgb, var(--color-accent) 18%, transparent)" stroke="var(--color-accent)" strokeWidth={1.5} />
      {axes.map((a, i) => {
        const [x, y] = pt(i, Math.max(0.02, a.value));
        return <circle key={i} cx={x} cy={y} r={2.5} fill="var(--color-accent)" />;
      })}
      {axes.map((a, i) => {
        const [x, y] = pt(i, 1.2);
        const anchor = Math.abs(x - cx) < 8 ? "middle" : x > cx ? "start" : "end";
        return (
          <text key={a.label} x={x} y={y} fontSize={10} fill="var(--color-ink-2)" textAnchor={anchor} dominantBaseline="middle">
            {a.label} <tspan fill="var(--color-muted)">{Math.round(a.value * 100)}%</tspan>
          </text>
        );
      })}
    </svg>
  );
}

export function LineChart({ points, height = 140, yMax = 1, format = (v: number) => `${Math.round(v * 100)}%` }: { points: { label: string; value: number }[]; height?: number; yMax?: number; format?: (v: number) => string }) {
  const w = 600;
  if (points.length < 2) return <div className="text-[13px] text-muted">Not enough history yet.</div>;
  const xs = (i: number) => 30 + (i / (points.length - 1)) * (w - 40);
  const ys = (v: number) => 10 + (1 - v / yMax) * (height - 30);
  const d = points.map((p, i) => `${i ? "L" : "M"}${xs(i)},${ys(p.value)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${height}`} className="w-full">
      {[0, 0.5, 1].map((g) => (
        <g key={g}>
          <line x1={30} x2={w - 10} y1={ys(g * yMax)} y2={ys(g * yMax)} stroke="var(--color-line)" />
          <text x={0} y={ys(g * yMax) + 3} fontSize={9.5} fill="var(--color-muted)">
            {format(g * yMax)}
          </text>
        </g>
      ))}
      <path d={`${d} L${xs(points.length - 1)},${ys(0)} L${xs(0)},${ys(0)} Z`} fill="color-mix(in srgb, var(--color-accent) 8%, transparent)" />
      <path d={d} fill="none" stroke="var(--color-accent)" strokeWidth={1.8} />
      {points.map((p, i) =>
        i % Math.ceil(points.length / 8) === 0 || i === points.length - 1 ? (
          <text key={i} x={xs(i)} y={height - 4} fontSize={9.5} fill="var(--color-muted)" textAnchor="middle">
            {p.label}
          </text>
        ) : null,
      )}
    </svg>
  );
}
