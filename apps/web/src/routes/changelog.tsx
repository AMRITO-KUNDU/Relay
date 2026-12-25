import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/legal-page";

export const Route = createFileRoute("/changelog")({
  head: () => ({ meta: [{ title: "Changelog · Relay" }] }),
  component: ChangelogPage,
});

function ChangelogPage() {
  return (
    <LegalPage
      eyebrow="Releases"
      title="Changelog"
      intro="What changed in Relay, newest first."
      sections={[
        {
          id: "25-dec",
          heading: "25 December 2026",
          body: (
            <ul className="ml-5 list-disc gap-1">
              <li>A landing page of its own: violet hero, the live preview in a card, a separate site header.</li>
              <li>Requests moved into Local behind a bell button; the dock is four tabs.</li>
              <li>Opening a conversation on a phone now works (the inbox was shadowing the thread).</li>
              <li>Inbox, thread bubbles and the profile restyled to match the cards.</li>
              <li>Profile: save works again, your posts show on the account screen, and “Create content” is a floating +.</li>
              <li>Privacy, terms, cookies, about, contact, FAQ, changelog, accessibility and licences pages.</li>
            </ul>
          ),
        },
        {
          id: "24-dec",
          heading: "24 December 2026",
          body: (
            <ul className="ml-5 list-disc gap-1">
              <li>Restyle after scoopfamily.xyz: cream paper, yolk yellow, grape, 22px cards, 3px borders and shadows.</li>
              <li>Type pass over every screen: heading that repeated the query, cramped match cards, sidebar shadows.</li>
              <li>Deploys fixed: the router entry, the Build Output directory and the install step.</li>
            </ul>
          ),
        },
        {
          id: "23-dec",
          heading: "23 December 2026",
          body: (
            <ul className="ml-5 list-disc gap-1">
              <li>Rebuilt on the Scoop architecture: apps/web, two shells, flat kebab-case routes.</li>
              <li>The landing preview answers on the page instead of opening the app.</li>
              <li>No accounts, no server — your data stays in the browser.</li>
            </ul>
          ),
        },
      ]}
    />
  );
}
