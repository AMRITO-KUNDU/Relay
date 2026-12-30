import { Shimmer } from "@/components/shimmer";
import { useNamesLoading } from "@/lib/use-location";

/** A neighbour's name — or a shimmer bar while the names for this place are written. */
export function PersonName({
  name,
  className,
  shimmerClassName,
}: {
  name: string;
  className?: string;
  shimmerClassName?: string;
}) {
  const loading = useNamesLoading();
  if (loading) return <Shimmer className={shimmerClassName ?? className} />;
  return <span className={className}>{name}</span>;
}
