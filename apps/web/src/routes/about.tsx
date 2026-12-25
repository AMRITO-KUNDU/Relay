import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/legal-page";

export const Route = createFileRoute("/about")({
  head: () => ({ meta: [{ title: "About · Relay" }] }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <LegalPage
      eyebrow="Company"
      title="About Relay"
      intro="Relay is a neighbourhood demo: describe a need in a sentence and it introduces someone close who can help. This page says what it is, how it works, and who made it."
      sections={[
        {
          id: "what",
          heading: "What Relay is",
          body: (
            <>
              <p>
                A neighbourhood is full of useful people — a tailor two streets away, a cook with a spare table, a
                neighbour with a ladder. Relay makes that visible. You type what you need in ordinary language, and it
                ranks the people nearby who fit.
              </p>
              <p>
                It is a demo: the fourteen neighbours, the community board and the conversations are seeded examples
                shipped with the app. Nobody is really offering a service, and nothing is bookable.
              </p>
            </>
          ),
        },
        {
          id: "how",
          heading: "How it works",
          body: (
            <ol className="ml-5 list-decimal gap-1">
              <li>Describe the need — “my shirt is torn near the sleeve”.</li>
              <li>Read the matches — each one says why: skill, what they have, how far they are.</li>
              <li>Ask for a connection, with a sentence about the job.</li>
              <li>When they accept, a thread opens and you talk it through.</li>
            </ol>
          ),
        },
        {
          id: "demo",
          heading: "Why it is only a demo",
          body: (
            <p>
              There is no account and no server holding your data: your profile, connections and messages live in this
              browser. That keeps the demo safe to try and keeps the idea honest — see the{" "}
              <a className="font-bold underline underline-offset-4" href="/privacy">
                privacy policy
              </a>
              .
            </p>
          ),
        },
        {
          id: "who",
          heading: "Who made it",
          body: (
            <p>
              Relay is built by Amrito Kundu in Kolkata, as an entry for Cosmo Hacks 2026 — a student hackathon on
              technology for student and community life. One person, a lot of late evenings, and the neighbourhood
              outside the window.
            </p>
          ),
        },
        {
          id: "next",
          heading: "What would come next",
          body: (
            <p>
              Real neighbours would need verification and moderation, and a way to report a problem. The plan is to
              keep the demo honest until those exist — then open it one street at a time.
            </p>
          ),
        },
      ]}
    />
  );
}
