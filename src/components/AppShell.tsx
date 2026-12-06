"use client";

import {
  BarChart3,
  BookMarked,
  Briefcase,
  CalendarCheck,
  Code2,
  FileText,
  FolderKanban,
  LayoutDashboard,
  Library,
  Menu,
  NotebookPen,
  Repeat,
  Search,
  Settings,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { useStore } from "@/lib/store";
import { revisionQueue } from "@/lib/progress";
import { ymd } from "@/lib/dates";
import { cx } from "./ui";
import { FocusTimer } from "./FocusTimer";
import { CommandSearch } from "./CommandSearch";
import { ThemeToggle } from "./ThemeToggle";

const NAV: { href: string; label: string; icon: typeof LayoutDashboard; group: string }[] = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard, group: "Study" },
  { href: "/today", label: "Today", icon: CalendarCheck, group: "Study" },
  { href: "/curriculum", label: "Curriculum", icon: BookMarked, group: "Study" },
  { href: "/independence", label: "Coding independence", icon: Code2, group: "Study" },
  { href: "/revision", label: "Revision", icon: Repeat, group: "Study" },
  { href: "/projects", label: "Projects", icon: FolderKanban, group: "Build" },
  { href: "/notes", label: "Notes", icon: NotebookPen, group: "Build" },
  { href: "/papers", label: "Papers", icon: FileText, group: "Build" },
  { href: "/resources", label: "Resources", icon: Library, group: "Build" },
  { href: "/career", label: "Career readiness", icon: Briefcase, group: "Progress" },
  { href: "/analytics", label: "Analytics", icon: BarChart3, group: "Progress" },
  { href: "/settings", label: "Settings & data", icon: Settings, group: "Progress" },
];

export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <rect x="3" y="4" width="18" height="3.2" rx="1.2" fill="var(--color-ink)" />
      <rect x="3" y="10.4" width="12.5" height="3.2" rx="1.2" fill="var(--color-ink)" opacity="0.75" />
      <rect x="3" y="16.8" width="7" height="3.2" rx="1.2" fill="var(--color-accent)" />
    </svg>
  );
}

function useHydrated() {
  const [h, setH] = useState(false);
  useEffect(() => {
    const p = useStore.persist.rehydrate();
    Promise.resolve(p).finally(() => setH(true));
  }, []);
  return h;
}

export function AppShell({ children }: { children: ReactNode }) {
  const hydrated = useHydrated();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const topics = useStore((s) => s.topics);
  const dueCount = hydrated ? revisionQueue(topics).filter((x) => x.revisionDue! <= ymd()).length : 0;

  useEffect(() => setMobileOpen(false), [pathname]);
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, []);

  const groups = Array.from(new Set(NAV.map((n) => n.group)));

  const sidebar = (
    <div className="flex h-full flex-col">
      <Link href="/" className="flex items-center gap-2.5 px-5 pt-6 pb-5">
        <Logo className="h-6 w-6" />
        <div>
          <div className="text-[13px] font-semibold tracking-[0.14em] text-ink">INFERENCE LAB</div>
          <div className="text-[11px] text-muted">SLM & AI systems academy</div>
        </div>
      </Link>
      <div className="flex items-center gap-1 px-3 pb-3">
        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          className="flex w-full items-center gap-2 rounded-lg border border-line bg-card px-3 py-2 text-[13px] text-muted hover:border-line-2"
        >
          <Search className="h-3.5 w-3.5" />
          <span className="flex-1 text-left">Search everything</span>
          <kbd className="rounded border border-line bg-paper-2 px-1.5 text-[10.5px] font-medium">⌘K</kbd>
        </button>
        <ThemeToggle className="hidden shrink-0 lg:block" />
      </div>
      <nav className="flex-1 overflow-y-auto px-3 pb-4">
        {groups.map((g) => (
          <div key={g} className="mb-4">
            <div className="px-2.5 pb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-faint">{g}</div>
            {NAV.filter((n) => n.group === g).map((n) => {
              const active = n.href === "/" ? pathname === "/" : pathname.startsWith(n.href);
              const Icon = n.icon;
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  className={cx(
                    "mb-0.5 flex items-center gap-2.5 rounded-lg px-2.5 py-[7px] text-[13.5px] transition-colors",
                    active ? "bg-card font-medium text-ink shadow-[var(--shadow-card)] ring-1 ring-line" : "text-ink-2 hover:bg-paper-2",
                  )}
                >
                  <Icon className={cx("h-[15px] w-[15px]", active ? "text-accent" : "text-muted")} strokeWidth={1.8} />
                  <span className="flex-1">{n.label}</span>
                  {n.href === "/revision" && dueCount > 0 && (
                    <span className="rounded-full bg-accent-soft px-1.5 text-[11px] font-semibold text-accent-ink tabular">{dueCount}</span>
                  )}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>
      <div className="border-t border-line p-3">{hydrated && <FocusTimer />}</div>
    </div>
  );

  return (
    <div className="min-h-screen">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[248px] border-r border-line bg-paper lg:block">{sidebar}</aside>

      {/* Mobile top bar */}
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-paper/95 px-4 py-3 backdrop-blur lg:hidden">
        <Link href="/" className="flex items-center gap-2">
          <Logo className="h-5 w-5" />
          <span className="text-[12.5px] font-semibold tracking-[0.14em]">INFERENCE LAB</span>
        </Link>
        <div className="flex items-center gap-1">
          <ThemeToggle />
          <button type="button" onClick={() => setSearchOpen(true)} className="rounded-md p-2 hover:bg-paper-2" aria-label="Search">
            <Search className="h-4 w-4" />
          </button>
          <button type="button" onClick={() => setMobileOpen(true)} className="rounded-md p-2 hover:bg-paper-2" aria-label="Open menu">
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-ink/20" onClick={() => setMobileOpen(false)} />
          <div className="fade-in absolute inset-y-0 left-0 w-[272px] border-r border-line bg-paper">
            <button type="button" onClick={() => setMobileOpen(false)} className="absolute top-5 right-3 rounded-md p-1.5 hover:bg-paper-2" aria-label="Close menu">
              <X className="h-4 w-4" />
            </button>
            {sidebar}
          </div>
        </div>
      )}

      <main className="lg:pl-[248px]">
        <div className="mx-auto max-w-[1180px] px-4 py-8 md:px-8 md:py-10">
          {hydrated ? (
            <div className="fade-in">{children}</div>
          ) : (
            <div className="space-y-4">
              <div className="h-10 w-72 animate-pulse rounded-lg bg-paper-2" />
              <div className="h-40 animate-pulse rounded-xl bg-paper-2" />
              <div className="grid gap-4 md:grid-cols-3">
                <div className="h-28 animate-pulse rounded-xl bg-paper-2" />
                <div className="h-28 animate-pulse rounded-xl bg-paper-2" />
                <div className="h-28 animate-pulse rounded-xl bg-paper-2" />
              </div>
            </div>
          )}
        </div>
      </main>
      {hydrated && <CommandSearch open={searchOpen} onClose={() => setSearchOpen(false)} />}
    </div>
  );
}
