import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/legal-page";

export const Route = createFileRoute("/contact")({
  head: () => ({ meta: [{ title: "Contact · Relay" }] }),
  component: ContactPage,
});

function ContactPage() {
  return (
    <LegalPage
      eyebrow="Company"
      title="Contact"
      intro="One address reaches the person who built Relay. Write in English or Bengali — whatever is easier."
      sections={[
        {
          id: "email",
          heading: "Email",
          body: (
            <p>
              <a className="font-bold underline underline-offset-4" href="mailto:amritokundu719@gmail.com">
                amritokundu719@gmail.com
              </a>{" "}
              — this is the fastest way to reach us.
            </p>
          ),
        },
        {
          id: "topics",
          heading: "What to write about",
          body: (
            <ul className="ml-5 list-disc gap-1">
              <li>a bug or something that looked wrong on your phone;</li>
              <li>a neighbourhood skill that should be in the demo;</li>
              <li>a question about privacy or the terms;</li>
              <li>anything from a teacher, a school or a community group.</li>
            </ul>
          ),
        },
        {
          id: "limits",
          heading: "What we cannot do",
          body: (
            <p>
              Because Relay has no accounts and no server, we cannot look up your profile, your connections or your
              messages — they only exist in your browser. If you need them gone, clear the site data for this page.
            </p>
          ),
        },
        {
          id: "response",
          heading: "When to expect a reply",
          body: (
            <p>
              Relay is a student project, so replies come between school and sleep — usually within a few days. If it
              is urgent, say so in the subject line.
            </p>
          ),
        },
      ]}
    />
  );
}
