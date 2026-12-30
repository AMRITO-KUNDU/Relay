import { cn } from "@/lib/utils";
import { useNamesLoading } from "@/lib/use-location";

const FILLS = ["bg-moss", "bg-forest text-paper", "bg-sky", "bg-paper-deep", "bg-card"] as const;

export function monogramStyle(id: string): string {
  let hash = 0;
  for (const char of id) hash = (hash + char.charCodeAt(0)) % FILLS.length;
  return FILLS[hash] ?? FILLS[0];
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).slice(0, 2);
  return parts.map((part) => part[0]?.toUpperCase() ?? "").join("");
}

export function Monogram({
  name,
  id,
  size = "md",
}: {
  name: string;
  id: string;
  size?: "sm" | "md" | "lg";
}) {
  const loading = useNamesLoading();
  if (loading) {
    return (
      <span
        aria-hidden="true"
        className={cn(
          "shimmer shrink-0",
          size === "sm" && "size-11",
          size === "md" && "size-14",
          size === "lg" && "size-20",
        )}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-md border-thick font-display shadow-hard-sm",
        monogramStyle(id),
        size === "sm" && "size-11 text-sm",
        size === "md" && "size-14 text-base",
        size === "lg" && "size-20 text-2xl",
      )}
    >
      {initials(name)}
    </span>
  );
}
