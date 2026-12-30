import { cn } from "@/lib/utils";

/** A loading bar in place of a name while the ones for this place are written. */
export function Shimmer({ className }: { className?: string }) {
  return <span aria-hidden="true" className={cn("shimmer h-4 w-24", className)} />;
}
