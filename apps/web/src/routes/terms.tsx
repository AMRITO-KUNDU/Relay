import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/legal-page";

export const Route = createFileRoute("/terms")({
  head: () => ({ meta: [{ title: "Terms of use · Relay" }] }),
  component: TermsPage,
});

const UPDATED = "24 December 2026";

function TermsPage() {
  return (
    <LegalPage
      title="Terms of use"
      updated={UPDATED}
      intro="These terms cover your use of Relay, a free neighbourhood demo that runs in your browser. By using it you agree to them; if you do not, please close the tab."
      sections={[
        {
          id: "what-relay-is",
          heading: "What Relay is",
          body: (
            <>
              <p>
                Relay is a demonstration of a neighbourhood help-matching idea. It is a client-side demo: there are no
                accounts, no payments and no real bookings. Every neighbour, note and conversation you see is seeded
                example data shipped with the demo.
              </p>
              <p>
                The people in the demo are not real service providers and nothing on Relay is an offer, a contract or a
                promise of work. Do not rely on a match for anything urgent or professional.
              </p>
            </>
          ),
        },
        {
          id: "using-relay",
          heading: "Using Relay",
          body: (
            <>
              <p>You may use Relay for personal, non-commercial exploration of the demo. You agree not to:</p>
              <ul className="ml-5 list-disc gap-1">
                <li>use it for anything unlawful, harmful or deceptive;</li>
                <li>try to break, overload or reverse-engineer it beyond ordinary browsing;</li>
                <li>publish or share content that is abusive, hateful or infringes someone else’s rights;</li>
                <li>present the demo as a real service to other people.</li>
              </ul>
            </>
          ),
        },
        {
          id: "your-data",
          heading: "Your data and your device",
          body: (
            <p>
              Everything you type stays in your browser, so keeping the device you use safe is up to you. Clearing your
              browser data or pressing <strong>Reset demo</strong> erases it permanently — there is no backup to
              restore from. Our{" "}
              <a className="font-bold underline underline-offset-4" href="/privacy">
                privacy policy
              </a>{" "}
              explains what is stored and what leaves the device.
            </p>
          ),
        },
        {
          id: "meeting-safely",
          heading: "Meeting people safely",
          body: (
            <p>
              Relay does not verify anyone’s identity or background. In the demo the neighbours are examples; if a real
              version ever connects you with people, meet in a public place, tell someone where you are going, and use
              your own judgement. Relay is not an emergency service — for anything urgent contact local emergency
              services.
            </p>
          ),
        },
        {
          id: "content-and-ip",
          heading: "Content and ownership",
          body: (
            <>
              <p>
                The demo’s interface, copy, code and seeded data belong to the Relay project. You may not copy or
                redistribute them as your own product without permission.
              </p>
              <p>Anything you type — notes, messages, your profile — is yours. We claim no rights over it.</p>
            </>
          ),
        },
        {
          id: "third-parties",
          heading: "Third-party services",
          body: (
            <p>
              Relay relies on a hosting provider to serve its pages and, for the optional explanation feature, on
              xAI’s API. Those services have their own terms. We are not responsible for them or for links that take
              you off Relay.
            </p>
          ),
        },
        {
          id: "availability",
          heading: "Availability and changes",
          body: (
            <p>
              The demo is provided as-is and may change or disappear at any time, with no notice and no guarantee of
              uptime or data retention. Features, wording and these terms may be updated; the date at the top will
              change when they are.
            </p>
          ),
        },
        {
          id: "liability",
          heading: "Disclaimer and limitation of liability",
          body: (
            <p>
              To the fullest extent allowed by law, Relay is provided without warranties of any kind, express or
              implied, and we are not liable for any loss arising from your use of the demo — including lost demo data,
              missed connections, or reliance on an example profile. Nothing here limits liability that cannot be
              limited by law.
            </p>
          ),
        },
        {
          id: "governing-law",
          heading: "Governing law",
          body: (
            <p>
              These terms are governed by the laws of India. Any dispute about them is subject to the exclusive
              jurisdiction of the courts of Kolkata, West Bengal.
            </p>
          ),
        },
        {
          id: "contact",
          heading: "Contact",
          body: (
            <p>
              Anything unclear, or a problem with the demo? Write to{" "}
              <a className="font-bold underline underline-offset-4" href="mailto:amritokundu719@gmail.com">
                amritokundu719@gmail.com
              </a>
              .
            </p>
          ),
        },
      ]}
    />
  );
}
