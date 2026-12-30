import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { openMatch } from "@/lib/run-search";

export const EXAMPLE_NEEDS = [
  "My shirt is torn near the sleeve",
  "I want to host a block dinner",
  "Laptop won't charge before a call",
];

export function SearchComposer({
  initial = "",
  ask = true,
  onSearch,
}: {
  initial?: string;
  ask?: boolean;
  compact?: boolean;
  /** When given, the page keeps the query — used by the landing demo. */
  onSearch?: (query: string) => void;
}) {
  const navigate = useNavigate();
  const [value, setValue] = useState(initial);

  useEffect(() => {
    setValue(initial);
  }, [initial]);

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (onSearch) {
          onSearch(value);
          return;
        }
        openMatch(value, navigate, ask);
      }}
    >
      <label htmlFor="need" className="sr-only">
        Describe a need
      </label>
      <div className="flex items-center gap-2 rounded-md border-thick bg-card p-1.5 shadow-hard-lg">
        <Search className="ml-2 size-4 shrink-0" aria-hidden="true" />
        <input
          id="need"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder="What do you need?"
          enterKeyHint="search"
          autoComplete="off"
          className="w-full bg-transparent py-2 text-base font-medium text-text placeholder:text-text/50 focus:outline-none"
        />
        <Button type="submit">Ask Relay</Button>
      </div>
    </form>
  );
}
