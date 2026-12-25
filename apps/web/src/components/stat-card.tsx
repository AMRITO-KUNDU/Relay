/** A small number card used by the Local and Discover headers. */
export function StatCard({ label, value, tone }: { label: string; value: number; tone: string }) {
  return (
    <li className="slab overflow-hidden">
      <p className={`border-b-thick px-3 py-2 text-[10px] font-bold uppercase md:px-4 md:text-xs ${tone}`}>{label}</p>
      <p className="px-3 py-3 font-display text-4xl leading-none tabular-nums md:px-4 md:py-4 md:text-5xl">
        {value}
      </p>
    </li>
  );
}
