import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/legal-page";

export const Route = createFileRoute("/accessibility")({
  head: () => ({ meta: [{ title: "Accessibility · Relay" }] }),
  component: AccessibilityPage,
});

function AccessibilityPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Accessibility"
      updated="25 December 2026"
      intro="What Relay does for people who use a keyboard, a screen reader, or need things to hold still — and what it still gets wrong."
      sections={[
        {
          id: "done",
          heading: "What is in place",
          body: (
            <ul className="ml-5 list-disc gap-1">
              <li>one page heading, landmarks and a skip-free reading order on every screen;</li>
              <li>labels on every input, and aria-labels on the icon-only buttons (bell, back, create);</li>
              <li>a visible focus ring — 3px ink — on anything focusable;</li>
              <li>colour is never the only signal: the active tab also changes shape and weight;</li>
              <li>motion is short and respects <code>prefers-reduced-motion</code>;</li>
              <li>body text and headings hold at least 4.5:1 contrast on the cream paper.</li>
            </ul>
          ),
        },
        {
          id: "keyboard",
          heading: "Keyboard",
          body: (
            <p>
              Tab moves through the header, the page and the dock; Enter opens, Space toggles. The bottom dock and the
              sidebar are the same links, so either works.
            </p>
          ),
        },
        {
          id: "gaps",
          heading: "Known gaps",
          body: (
            <p>
              The request panel is a dialog but does not trap focus yet, and the dock has no <code>aria-current</code>.
              Both are on the list for the next pass. If something is unusable for you, please write — that is the
              fastest way it gets fixed.
            </p>
          ),
        },
        {
          id: "contact",
          heading: "Tell us",
          body: (
            <p>
              Email{" "}
              <a className="font-bold underline underline-offset-4" href="mailto:amritokundu719@gmail.com">
                amritokundu719@gmail.com
              </a>{" "}
              with the screen, the device and what happened.
            </p>
          ),
        },
      ]}
    />
  );
}
