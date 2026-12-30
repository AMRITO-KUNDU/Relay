import { Link } from "@tanstack/react-router";
import { MapPin } from "lucide-react";
import { Monogram } from "@/components/monogram";
import type { Fit, Neighbour } from "@/lib/types";
import { PersonName } from "@/components/person-name";

const FIT_LABEL: Record<Fit, string> = {
  strong: "Strong match",
  good: "Good match",
  possible: "Possible",
};

export function PersonCard({
  person,
  why,
  fit,
  query = "",
  featured = false,
}: {
  person: Neighbour;
  why?: string;
  fit?: Fit;
  query?: string;
  featured?: boolean;
}) {
  return (
    <Link
      to="/person/$personId"
      params={{ personId: person.id }}
      search={{ q: query }}
      className="press group block slab p-4"
    >
      <div className="flex items-start gap-4">
        <Monogram name={person.name} id={person.id} size={featured ? "lg" : "md"} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
            <h3 className="text-2xl text-text">
              <PersonName name={person.name} shimmerClassName="h-6 w-40" />
            </h3>
            <p className="inline-flex items-center gap-1 text-sm font-bold">
              <MapPin className="size-3.5" aria-hidden="true" />
              {person.walkMins} min
            </p>
          </div>
          <p className="mt-1 text-sm font-bold text-text">{person.role}</p>
          <p className="text-sm">{person.area}</p>
        </div>
      </div>
      {fit ? <p className="tag mt-4">{FIT_LABEL[fit]}</p> : null}
      {why ? (
        <p className="mt-3 text-sm leading-relaxed">{why}</p>
      ) : (
        <p className="mt-3 line-clamp-3 text-sm leading-relaxed">{person.bio}</p>
      )}
      <ul className="mt-4 flex flex-wrap gap-2">
        {person.skills.slice(0, featured ? 4 : 3).map((skill) => (
          <li key={skill} className="tag">
            {skill}
          </li>
        ))}
      </ul>
    </Link>
  );
}
