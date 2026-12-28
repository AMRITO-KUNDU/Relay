import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/legal-page";

export const Route = createFileRoute("/licences")({
  head: () => ({ meta: [{ title: "Licences · Relay" }] }),
  component: LicencesPage,
});

function LicencesPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Licences and credits"
      intro="Relay stands on open-source work. Here is what it uses and under which licence."
      sections={[
        {
          id: "type",
          heading: "Typefaces",
          body: (
            <p>
              Space Grotesk and Archivo Black, used under the SIL Open Font Licence 1.1.
            </p>
          ),
        },
        {
          id: "icons",
          heading: "Icons",
          body: <p>Lucide, under the ISC licence.</p>,
        },
        {
          id: "software",
          heading: "Software",
          body: (
            <ul className="ml-5 list-disc gap-1">
              <li>TanStack Start and TanStack Router — MIT</li>
              <li>React — MIT</li>
              <li>Tailwind CSS — MIT</li>
              <li>Zustand — MIT</li>
              <li>class-variance-authority, clsx, tailwind-merge — MIT</li>
              <li>Nitro and Vite — MIT</li>
            </ul>
          ),
        },
        {
          id: "data",
          heading: "Map data",
          body: (
            <p>
              The real places shown next to a search come from OpenStreetMap, © OpenStreetMap contributors, used
              under the Open Database Licence (ODbL). The explanations are written by a model served through Groq.
            </p>
          ),
        },
        {
          id: "content",
          heading: "Content",
          body: (
            <p>
              The fourteen neighbours, the community notes and all the copy were written for Relay. They belong to
              the Relay project; please ask before reusing them.
            </p>
          ),
        },
      ]}
    />
  );
}
