import { cn } from "@/lib/utils";

/** The two squares that stand for two people passing something between them. */
export function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect x="1.5" y="7" width="15" height="15" fill="#C8FF4D" stroke="#2a1a5c" strokeWidth="2.5" />
      <rect x="15.5" y="10" width="15" height="15" fill="#FF3B81" stroke="#2a1a5c" strokeWidth="2.5" />
    </svg>
  );
}

export function Wordmark({ compact = false }: { compact?: boolean }) {
  return (
    <span className={cn("flex items-center gap-2", compact && "gap-1.5")}>
      <Mark className={compact ? "size-7" : "size-8"} />
      <span className={cn("font-display leading-none", compact ? "text-2xl" : "text-3xl")}>Relay</span>
    </span>
  );
}
