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
          id: "30-dec",
          heading: "30 December 2026",
          body: (
            <ul className="ml-5 list-disc gap-1">
              <li>Neighbours answer in their own voice — a reply is written from their card, with a typing indicator.</li>
              <li>Chats opens with requests too: Nisha waiting on you, Kabir’s note sent, Tara’s thread.</li>
              <li>Writing a note on Local picks its kind — request, offer, activity or collaboration.</li>
              <li>Local back to the board alone; the map notes came out.</li>
              <li>Location is asked for automatically on the first visit — and if you say no, Relay names your city from your timezone.</li>
              <li>Neighbour names are written for the place you are in: a neighbour in Lisbon is not called Ananya Sen.</li>
              <li>Wording from the film: the search button reads Ask Relay, the composer’s Share nearby, the crew action Invite all three, and a live thread carries a Connected pill.</li>
            </ul>
          ),
        },
        {
          id: "29-dec",
          heading: "29 December 2026",
          body: (
            <ul className="ml-5 list-disc gap-1">
              <li>Real location: Use my location names your area and looks up real shops from OpenStreetMap.</li>
              <li>Chats rebuilt as a chat list — search, unread counts, last message, unread badge.</li>
              <li>The landing grew: features, five steps, what it costs, real places, four screens, more questions.</li>
              <li>Text and borders go black; the violet stays in the bands, chips and pills.</li>
            </ul>
          ),
        },
        {
          id: "28-dec",
          heading: "28 December 2026",
          body: (
            <ul className="ml-5 list-disc gap-1">
              <li>“Ask Relay to explain” runs on Groq.</li>
              <li>The demo profile is anonymous and starts empty — no bio, skills or offers preset.</li>
              <li>Local: the heading is back, the filter chips are gone, Create content is a floating +.</li>
            </ul>
          ),
        },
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
