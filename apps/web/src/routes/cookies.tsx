import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/legal-page";

export const Route = createFileRoute("/cookies")({
  head: () => ({ meta: [{ title: "Cookie policy · Relay" }] }),
  component: CookiesPage,
});

function CookiesPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Cookie policy"
      updated="25 December 2026"
      intro="Relay sets no cookies. This page explains that, and what it uses instead."
      sections={[
        {
          id: "cookies",
          heading: "Cookies we set",
          body: (
            <p>
              None. Relay has no login, no session and no advertising, so there is nothing a cookie would be for.
              There is no consent banner because there is nothing to consent to.
            </p>
          ),
        },
        {
          id: "storage",
          heading: "What we use instead",
          body: (
            <>
              <p>
                Your browser’s local storage keeps Relay on this device between visits: your profile, connections,
                notes, message threads and drafts. It is not sent anywhere.
              </p>
              <p>
                Clearing the site data for this page, or pressing <strong>Reset demo</strong> on your profile, removes
                it.
              </p>
            </>
          ),
        },
        {
          id: "third-party",
          heading: "Third-party cookies",
          body: (
            <p>
              Relay loads no analytics, pixels or trackers, and embeds nothing from third parties. The two external
              requests are the optional “Ask Relay to explain” call to Groq (your sentence and the shortlist) and the
              OpenStreetMap lookup behind “Real places nearby” (a map filter, nothing about you) — neither is a
              cookie.
            </p>
          ),
        },
        {
          id: "more",
          heading: "More detail",
          body: (
            <p>
              The{" "}
              <a className="font-bold underline underline-offset-4" href="/privacy">
                privacy policy
              </a>{" "}
              covers the same ground in more detail.
            </p>
          ),
        },
      ]}
    />
  );
}
