import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/legal-page";

export const Route = createFileRoute("/faq")({
  head: () => ({ meta: [{ title: "FAQ · Relay" }] }),
  component: FaqPage,
});

function FaqPage() {
  return (
    <LegalPage
      eyebrow="Help"
      title="Questions people ask"
      intro="Short answers to the questions neighbours and organisers ask about Relay."
      sections={[
        {
          id: "what",
          heading: "What is Relay?",
          body: (
            <p>
              A neighbourhood help-finder. Type what you need in a sentence, see the people nearby who could help,
              then ask for a connection and talk.
            </p>
          ),
        },
        {
          id: "account",
          heading: "Do I need an account?",
          body: (
            <p>
              No. Relay runs entirely in your browser — no sign-up, no login, and no server holding your data.
            </p>
          ),
        },
        {
          id: "ranking",
          heading: "How are neighbours ranked?",
          body: (
            <p>
              By what the sentence is asking for: their skills, what they have on hand, and how far away they are. Each
              match comes with a reason so you can judge it yourself.
            </p>
          ),
        },
        {
          id: "nobody",
          heading: "What if nobody fits?",
          body: (
            <p>
              Say it a different way, or ask for a smaller piece of the job. If the board has a note that is close, you
              can always open it and reply there.
            </p>
          ),
        },
        {
          id: "undo",
          heading: "Can I undo a connection?",
          body: (
            <p>
              Yes. A request you sent can be withdrawn from the person’s page, and Reset on your profile puts
              everything back to the example data.
            </p>
          ),
        },
        {
          id: "data",
          heading: "What happens to my data?",
          body: (
            <p>
              It stays in this browser. Nothing is sent to us. The one exception is the optional “Ask Relay to
              explain” button, which sends your sentence and the shortlist to Groq — see the{" "}
              <a className="font-bold underline underline-offset-4" href="/privacy">
                privacy policy
              </a>
              .
            </p>
          ),
        },
        {
          id: "real",
          heading: "Are the neighbours real people?",
          body: (
            <p>
              No. The profiles on Relay are examples written for the preview — treat a match as a suggestion, not a booking.
            </p>
          ),
        },
        {
          id: "phone",
          heading: "Does it work on a phone?",
          body: (
            <p>
              Yes — Relay is built mobile-first, with a dock at the bottom, and works in any modern browser. Nothing to
              install.
            </p>
          ),
        },
        {
          id: "who",
          heading: "Who built it?",
          body: (
            <p>
              A small team, building for neighbourhoods anywhere. There is more on the{" "}
              <a className="font-bold underline underline-offset-4" href="/about">
                About
              </a>{" "}
              page.
            </p>
          ),
        },
      ]}
    />
  );
}
