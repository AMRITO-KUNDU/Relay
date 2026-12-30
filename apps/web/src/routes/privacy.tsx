import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/legal-page";

export const Route = createFileRoute("/privacy")({
  head: () => ({ meta: [{ title: "Privacy policy · Relay" }] }),
  component: PrivacyPage,
});

const UPDATED = "24 December 2026";

function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy policy"
      updated={UPDATED}
      intro="Relay is a neighbourhood network that runs in your browser. This page says exactly what happens to the things you type — in plain words, without the usual padding."
      sections={[
        {
          id: "short-version",
          heading: "The short version",
          body: (
            <>
              <p>
                There is no Relay account and no Relay server holding your data. Your profile, connections, notes and
                messages are stored in this browser only. We do not run analytics, advertising or tracking cookies.
              </p>
              <p>
                The one place text leaves your device is the optional <strong>Ask Relay to explain</strong> button,
                described in section 4.
              </p>
            </>
          ),
        },
        {
          id: "what-stays-on-device",
          heading: "What stays on your device",
          body: (
            <>
              <p>Relay keeps the following in your browser’s local storage so Relay remembers you between visits:</p>
              <ul className="ml-5 list-disc gap-1">
                <li>the profile you write — name, area, bio, skills, interests and offers;</li>
                <li>your connections and the note attached to each request;</li>
                <li>your message threads;</li>
                <li>half-written drafts and your last few searches.</li>
              </ul>
              <p>
                None of this is sent to us. It never leaves the device unless you copy it out yourself. Clearing your
                browser’s site data, or using <strong>Reset</strong> on the profile screen, deletes it.
              </p>
            </>
          ),
        },
        {
          id: "what-we-collect",
          heading: "What we collect",
          body: (
            <>
              <p>
                Nothing. Relay has no sign-up, no login and no database of users. We cannot see your profile, your
                connections or your messages, and we could not hand them over if asked.
              </p>
              <p>
                Like any website, the host that serves these pages (Vercel) records ordinary request logs — IP address,
                browser type, the page requested, time — to keep the service running and secure. Those logs are the
                host’s, not ours, and are governed by its own privacy terms.
              </p>
            </>
          ),
        },
        {
          id: "ask-relay-to-explain",
          heading: "Ask Relay to explain",
          body: (
            <>
              <p>
                When you press <strong>Ask Relay to explain</strong>, the sentence you searched for and a short list of
                the matching neighbours (their name, role, area, walking time, skills and what they offer) are sent to
                Groq’s API to write the explanation. Nothing else from your device is included — not your profile, not
                your messages, not your connections.
              </p>
              <p>
                Every search also asks OpenStreetMap’s Overpass API for real places that fit the words you used. That
                request carries a map filter (a category such as “tailor”) and the coordinates of the location you
                shared — not your sentence, not anything else about you.
              </p>
              <p>
                Local asks OpenStreetMap for the notes people have left on the map around the same coordinates, and
                shows the newest few with a link to each. Nothing about you is sent with that request either.
              </p>
              <p>
                If the site is not configured with a model key, the button simply falls back to the on-device
                explanation and nothing is sent anywhere. The explanation is shown to you once; we do not store it on
                a server.
              </p>
            </>
          ),
        },
        {
          id: "location",
          heading: "Location",
          body: (
            <>
              <p>
                Relay only asks for your position when you tap <strong>Use my location</strong>. Your browser asks
                first; say no and nothing is shared — the app simply has no area. The coordinates you allow are kept
                in this browser’s storage, used to name your area (OpenStreetMap’s Nominatim service) and to look up
                nearby places (Overpass). They are not stored on a Relay server.
              </p>
            </>
          ),
        },
        {
          id: "cookies",
          heading: "Cookies and analytics",
          body: (
            <p>
              Relay sets no cookies and loads no analytics, pixels or ad trackers. There is no consent banner because
              there is nothing to consent to. Your browser’s local storage is used only for the data listed in
              section 2.
            </p>
          ),
        },
        {
          id: "your-choices",
          heading: "Your choices",
          body: (
            <>
              <p>
                You are in control of everything Relay knows, because it is all on your device: clear the site data in
                your browser settings, or press <strong>Reset</strong> on the profile screen to go back to the
                example data.
              </p>
              <p>
                You can browse Relay with storage blocked; Relay will simply forget your changes when you close the
                tab.
              </p>
            </>
          ),
        },
        {
          id: "children",
          heading: "Children",
          body: (
            <p>
              Relay is not directed at children under 13. Because Relay collects no personal data at all, we do not
              knowingly collect information from anyone, including children.
            </p>
          ),
        },
        {
          id: "changes",
          heading: "Changes to this policy",
          body: (
            <p>
              If Relay gains accounts, a server or any other feature that changes what happens to your data, this page
              will be rewritten before that feature ships, and the date at the top will change. The version you are
              reading describes Relay as it is today.
            </p>
          ),
        },
        {
          id: "contact",
          heading: "Contact",
          body: (
            <p>
              Questions, corrections or a privacy concern: write to{" "}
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
