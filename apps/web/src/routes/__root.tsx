import { createRootRoute, HeadContent, Outlet, Scripts } from "@tanstack/react-router";
import appCss from "../styles.css?url";
import { useAutoLocation, useLocalNames } from "@/lib/use-location";
import { useHydrateRelay, useRelay } from "@/lib/store";

const APP_NAME = "Relay";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: APP_NAME },
      {
        name: "description",
        content: "Describe a need. Relay introduces the neighbours nearby who can actually help.",
      },
      { name: "theme-color", content: "#faf6f0" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Archivo+Black&family=Space+Grotesk:wght@400;500;600;700&display=swap",
      },
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
      { rel: "stylesheet", href: appCss },
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "apple-touch-icon", href: "/favicon.svg" },
    ],
  }),
  component: RootDocument,
});

function RootDocument() {
  useHydrateRelay();
  useAutoLocation();
  useLocalNames();
  // New names for the place remount the screen, so every name on it is fresh.
  const namesVersion = useRelay((state) => state.namesVersion);
  return (
    <html lang="en" className="antialiased" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        <Outlet key={namesVersion} />
        <Scripts />
      </body>
    </html>
  );
}
