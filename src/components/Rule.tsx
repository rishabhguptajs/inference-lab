import { Hourglass } from "lucide-react";
import { cx } from "./ui";

export function FifteenMinuteRule({ className, compact }: { className?: string; compact?: boolean }) {
  return (
    <div className={cx("flex items-start gap-3 rounded-xl border border-accent/25 bg-accent-soft/50 px-4 py-3.5", className)}>
      <Hourglass className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
      <div>
        <div className="serif text-[1.05rem] font-medium text-ink">Try for at least 15 minutes before asking Claude for implementation help.</div>
        {!compact && (
          <p className="mt-0.5 text-[13px] text-ink-2/80">
            Asking for concepts is fine. Asking for code is the last resort — and when you do, log it honestly. The goal is to measure what you can build on your own.
          </p>
        )}
      </div>
    </div>
  );
}
