"use client";

import { Check, ChevronDown, Copy, ExternalLink, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import type { Difficulty, Priority, Status } from "@/lib/types";

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

export function Card({ children, className, pad = true }: { children: ReactNode; className?: string; pad?: boolean }) {
  return (
    <div className={cx("rounded-xl border border-line bg-card shadow-[var(--shadow-card)]", pad && "p-5", className)}>
      {children}
    </div>
  );
}

export function PageHeader({ eyebrow, title, description, actions }: { eyebrow?: string; title: string; description?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="max-w-3xl">
        {eyebrow && <div className="mb-2 text-[11px] font-medium uppercase tracking-[0.14em] text-accent-ink">{eyebrow}</div>}
        <h1 className="serif text-[2rem] leading-tight font-medium text-ink md:text-[2.4rem]">{title}</h1>
        {description && <div className="mt-2 text-[15px] leading-relaxed text-muted">{description}</div>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function SectionTitle({ children, action, className }: { children: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <div className={cx("mb-3 flex items-center justify-between gap-3", className)}>
      <h2 className="text-[13px] font-semibold uppercase tracking-[0.08em] text-ink-2">{children}</h2>
      {action}
    </div>
  );
}

type BtnVariant = "primary" | "secondary" | "ghost" | "danger";
const btnBase =
  "inline-flex items-center justify-center gap-1.5 rounded-lg text-[13.5px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap";
const btnVariants: Record<BtnVariant, string> = {
  primary: "bg-ink text-paper hover:bg-ink-2 px-3.5 py-2",
  secondary: "border border-line-2 bg-card text-ink hover:bg-paper-2 px-3.5 py-2",
  ghost: "text-ink-2 hover:bg-paper-2 px-2.5 py-1.5",
  danger: "border border-rose/30 bg-card text-rose hover:bg-rose-soft px-3.5 py-2",
};

export function Button({
  variant = "secondary",
  className,
  href,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: BtnVariant; href?: string }) {
  if (href)
    return (
      <Link href={href} className={cx(btnBase, btnVariants[variant], className)}>
        {props.children}
      </Link>
    );
  return <button type="button" className={cx(btnBase, btnVariants[variant], className)} {...props} />;
}

export function AccentButton({ className, href, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { href?: string }) {
  const cls = cx(btnBase, "bg-accent text-white hover:bg-accent-ink px-4 py-2.5 text-[14px]", className);
  if (href)
    return (
      <Link href={href} className={cls}>
        {props.children}
      </Link>
    );
  return <button type="button" className={cls} {...props} />;
}

export function Checkbox({ checked, onChange, label, className, size = "md" }: { checked: boolean; onChange: () => void; label?: ReactNode; className?: string; size?: "sm" | "md" }) {
  const box = size === "sm" ? "h-4 w-4" : "h-[18px] w-[18px]";
  return (
    <label className={cx("group flex cursor-pointer items-start gap-3", className)}>
      <button
        type="button"
        role="checkbox"
        aria-checked={checked}
        onClick={(e) => {
          e.preventDefault();
          onChange();
        }}
        className={cx(
          "mt-[2px] flex shrink-0 items-center justify-center rounded-[5px] border transition-colors",
          box,
          checked ? "border-sage bg-sage text-white" : "border-line-2 bg-card group-hover:border-faint",
        )}
      >
        {checked && <Check className="h-3 w-3" strokeWidth={3} />}
      </button>
      {label && (
        <span
          onClick={(e) => {
            e.preventDefault();
            onChange();
          }}
          className={cx("text-[14px] leading-relaxed", checked ? "text-muted line-through decoration-line-2" : "text-ink")}
        >
          {label}
        </span>
      )}
    </label>
  );
}

export function ProgressBar({ value, className, tone = "accent", height = 6 }: { value: number; className?: string; tone?: "accent" | "sage" | "ink"; height?: number }) {
  const color = tone === "sage" ? "bg-sage" : tone === "ink" ? "bg-ink" : "bg-accent";
  return (
    <div className={cx("w-full overflow-hidden rounded-full bg-paper-2", className)} style={{ height }}>
      <div className={cx("h-full rounded-full transition-[width] duration-500", color)} style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%` }} />
    </div>
  );
}

export function Ring({ value, size = 64, stroke = 5, children }: { value: number; size?: number; stroke?: number; children?: ReactNode }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--color-paper-2)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--color-accent)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - Math.max(0, Math.min(1, value)))}
          style={{ transition: "stroke-dashoffset 600ms ease" }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">{children}</div>
    </div>
  );
}

type Tone = "neutral" | "accent" | "sage" | "ochre" | "slate" | "rose" | "outline";
const toneCls: Record<Tone, string> = {
  neutral: "bg-paper-2 text-ink-2",
  accent: "bg-accent-soft text-accent-ink",
  sage: "bg-sage-soft text-sage",
  ochre: "bg-ochre-soft text-ochre",
  slate: "bg-slate-soft text-slate",
  rose: "bg-rose-soft text-rose",
  outline: "border border-line-2 text-muted",
};
export function Badge({ children, tone = "neutral", className }: { children: ReactNode; tone?: Tone; className?: string }) {
  return (
    <span className={cx("inline-flex items-center gap-1 rounded-md px-1.5 py-[2px] text-[11.5px] font-medium whitespace-nowrap", toneCls[tone], className)}>
      {children}
    </span>
  );
}

export function DifficultyBadge({ d }: { d: Difficulty }) {
  const tone: Tone = d === "beginner" ? "sage" : d === "intermediate" ? "ochre" : "rose";
  return <Badge tone={tone}>{d[0].toUpperCase() + d.slice(1)}</Badge>;
}

export function PriorityBadge({ p }: { p: Priority }) {
  const map: Record<Priority, [string, Tone]> = { must: ["Must learn", "accent"], useful: ["Useful", "slate"], optional: ["Advanced / optional", "outline"] };
  return <Badge tone={map[p][1]}>{map[p][0]}</Badge>;
}

export function StatusBadge({ s }: { s: Status }) {
  if (s === "completed") return <Badge tone="sage">Completed</Badge>;
  if (s === "in_progress") return <Badge tone="ochre">In progress</Badge>;
  return <Badge tone="outline">Not started</Badge>;
}

export function StatusSelect({ value, onChange }: { value: Status; onChange: (s: Status) => void }) {
  return (
    <Select value={value} onChange={(e) => onChange(e.target.value as Status)} className="w-auto">
      <option value="not_started">Not started</option>
      <option value="in_progress">In progress</option>
      <option value="completed">Completed</option>
    </Select>
  );
}

export const inputCls =
  "w-full rounded-lg border border-line-2 bg-card px-3 py-2 text-[14px] text-ink placeholder:text-faint focus:border-accent focus:outline-none";

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cx(inputCls, props.className)} />;
}
export function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={cx(inputCls, "leading-relaxed", props.className)} />;
}
export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className={cx("relative", props.className?.includes("w-auto") ? "inline-block" : "w-full")}>
      <select {...props} className={cx(inputCls, "appearance-none pr-8", props.className)} />
      <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 h-4 w-4 -translate-y-1/2 text-muted" />
    </div>
  );
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[12.5px] font-medium text-ink-2">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-[12px] text-muted">{hint}</span>}
    </label>
  );
}

export function Tabs<T extends string>({ tabs, value, onChange, className }: { tabs: { id: T; label: ReactNode }[]; value: T; onChange: (v: T) => void; className?: string }) {
  return (
    <div className={cx("flex flex-wrap gap-1 rounded-lg border border-line bg-paper-2/60 p-1", className)}>
      {tabs.map((t) => (
        <button
          key={t.id}
          type="button"
          onClick={() => onChange(t.id)}
          className={cx(
            "rounded-md px-3 py-1.5 text-[13px] font-medium transition-colors",
            value === t.id ? "bg-card text-ink shadow-[var(--shadow-card)]" : "text-muted hover:text-ink",
          )}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

export function Chip({ active, onClick, children }: { active?: boolean; onClick?: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cx(
        "rounded-full border px-3 py-1 text-[12.5px] transition-colors",
        active ? "border-ink bg-ink text-paper" : "border-line-2 bg-card text-ink-2 hover:border-faint",
      )}
    >
      {children}
    </button>
  );
}

export function ExtLink({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  return (
    <a href={href} target="_blank" rel="noreferrer noopener" className={cx("inline-flex items-center gap-1 text-accent-ink underline decoration-accent/30 underline-offset-2 hover:decoration-accent", className)}>
      {children}
      <ExternalLink className="h-3 w-3 shrink-0" />
    </a>
  );
}

export function Empty({ icon, title, children }: { icon?: ReactNode; title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-line-2 px-6 py-10 text-center">
      {icon && <div className="mb-3 text-faint">{icon}</div>}
      <div className="text-[14px] font-medium text-ink-2">{title}</div>
      {children && <div className="mt-1 max-w-sm text-[13px] text-muted">{children}</div>}
    </div>
  );
}

export function Drawer({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title?: ReactNode; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", h);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-ink/20" onClick={onClose} />
      <div className={cx("fade-in relative flex h-full w-full flex-col border-l border-line bg-paper shadow-[var(--shadow-pop)]", wide ? "max-w-3xl" : "max-w-xl")}>
        <div className="flex items-center justify-between gap-3 border-b border-line px-6 py-4">
          <div className="min-w-0 flex-1">{title}</div>
          <button type="button" onClick={onClose} className="rounded-md p-1.5 text-muted hover:bg-paper-2 hover:text-ink" aria-label="Close">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
      </div>
    </div>
  );
}

export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-ink/20" onClick={onClose} />
      <div className="fade-in relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-line bg-paper p-6 shadow-[var(--shadow-pop)]">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="serif text-xl font-medium">{title}</h3>
          <button type="button" onClick={onClose} className="rounded-md p-1.5 text-muted hover:bg-paper-2" aria-label="Close">
            <X className="h-4 w-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Stat({ label, value, sub, icon }: { label: string; value: ReactNode; sub?: ReactNode; icon?: ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-1.5 text-[12px] font-medium text-muted">
        {icon}
        {label}
      </div>
      <div className="serif tabular text-[1.75rem] leading-none font-medium text-ink">{value}</div>
      {sub && <div className="text-[12px] text-muted">{sub}</div>}
    </div>
  );
}

export function Reveal({ label, children }: { label: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button type="button" onClick={() => setOpen((o) => !o)} className="inline-flex items-center gap-1 text-[13px] font-medium text-accent-ink hover:underline">
        <ChevronDown className={cx("h-3.5 w-3.5 transition-transform", open && "rotate-180")} />
        {open ? `Hide ${label.toLowerCase()}` : label}
      </button>
      {open && <div className="fade-in mt-2">{children}</div>}
    </div>
  );
}

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Clipboard API missing or refused: fall back to a hidden textarea.
    const el = document.createElement("textarea");
    el.value = text;
    el.style.position = "fixed";
    el.style.opacity = "0";
    document.body.appendChild(el);
    el.select();
    const ok = document.execCommand("copy");
    el.remove();
    return ok;
  }
}

/** Icon button (icon + text when `children` is given) that copies `text` and briefly shows a tick. */
export function CopyButton({ text, title = "Copy", icon, children, className }: { text: string | (() => string); title?: string; icon?: ReactNode; children?: ReactNode; className?: string }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const id = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(id);
  }, [copied]);
  return (
    <button
      type="button"
      title={copied ? "Copied" : title}
      aria-label={copied ? "Copied" : title}
      onClick={async () => {
        if (await copyText(typeof text === "function" ? text() : text)) setCopied(true);
      }}
      className={cx("inline-flex shrink-0 items-center gap-1 rounded p-1 text-[12px] font-medium normal-case text-muted transition-colors hover:bg-paper-2 hover:text-ink", className)}
    >
      {copied ? <Check className="h-3.5 w-3.5 text-sage" /> : (icon ?? <Copy className="h-3.5 w-3.5" />)}
      {children && <span>{copied ? "Copied" : children}</span>}
    </button>
  );
}

export function CodeBlock({ code }: { code: string }) {
  return (
    <div className="relative">
      <pre className="overflow-x-auto rounded-lg border border-line bg-[#2a2825] p-4 font-mono text-[12.5px] leading-relaxed text-[#ece6da]">
        <code>{code}</code>
      </pre>
      <CopyButton text={code} title="Copy code" className="absolute top-2 right-2 border border-white/10 bg-white/5 !px-2 !text-[11px] !text-[#ece6da] hover:!bg-white/10">
        Copy
      </CopyButton>
    </div>
  );
}

export function ConfidenceDots({ value, onChange, max = 5 }: { value?: number; onChange?: (v: number) => void; max?: number }) {
  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: max }, (_, i) => i + 1).map((n) => (
        <button
          key={n}
          type="button"
          disabled={!onChange}
          onClick={() => onChange?.(n)}
          title={`Confidence ${n}/${max}`}
          className={cx(
            "h-2.5 w-2.5 rounded-full border transition-colors",
            value && n <= value ? "border-accent bg-accent" : "border-line-2 bg-card",
            onChange && "hover:border-accent",
          )}
        />
      ))}
    </div>
  );
}
