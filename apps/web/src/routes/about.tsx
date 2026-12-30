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
      intro="Relay is a neighbourhood network: describe a need in a sentence and it introduces someone close who can help. This page says what it is, how it works, and who is behind it."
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
                The name is the idea: one person asks, another answers, and the thing gets passed along. No listings,
                no ratings, no fees — just the shortest line between a need and the person who can meet it.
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
          id: "browser",
          heading: "Runs in your browser",
          body: (
            <p>
              Relay keeps your profile, connections and messages on your device — no account, no server holding your
              data. That makes it safe to try and keeps the idea honest. The{" "}
              <a className="font-bold underline underline-offset-4" href="/privacy">
                privacy policy
              </a>{" "}
              spells out exactly what is stored.
            </p>
          ),
        },
        {
          id: "who",
          heading: "Who makes Relay",
          body: (
            <p>
              Relay is made by a small team, for neighbourhoods anywhere. We started it because asking a neighbour
              for help should be as easy as sending a message — and because the person who can fix your sleeve is
              usually closer than you think.
            </p>
          ),
        },
        {
          id: "next",
          heading: "Where it goes next",
          body: (
            <p>
              Verification, moderation and a way to report a problem come before real neighbourhoods open. Then Relay
              grows one street at a time — density first, reach later.
            </p>
          ),
        },
      ]}
    />
  );
}
