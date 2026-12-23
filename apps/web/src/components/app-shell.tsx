import type { ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Compass, MessagesSquare, Sprout, UserRound, Users } from "lucide-react";
import { Wordmark } from "@/components/logo";
import { cn } from "@/lib/utils";
import { useHydrateRelay, useRelay } from "@/lib/store";

/**
 * The product chrome: sidebar on desktop, dock on phones. Only pages behind the
 * app use this — the landing page has its own shell in public-shell.tsx.
 */
const TABS = [
  { to: "/discover", label: "Discover", short: "Home", icon: Compass, exact: true },
  { to: "/community", label: "Community", short: "Local", icon: Sprout, exact: true },
  { to: "/connections", label: "Connections", short: "Requests", icon: Users, exact: true },
  { to: "/messages", label: "Messages", short: "Inbox", icon: MessagesSquare, exact: false },
  { to: "/profile", label: "You", short: "You", icon: UserRound, exact: false },
] as const;

export function AppShell({ children, fill = false }: { children: ReactNode; fill?: boolean }) {
  useHydrateRelay();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const incoming = useRelay((state) =>
    Object.values(state.connections).filter((status) => status === "incoming").length,
  );
  const me = useRelay((state) => state.me);

  return (
    <div className={fill ? "flex h-dvh flex-col overflow-hidden bg-paper text-ink" : "min-h-dvh bg-paper text-ink"}>
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-60 flex-col border-r-thick border-ink bg-card px-4 py-5 md:flex">
        <Link to="/discover" aria-label="Relay home">
          <Wordmark />
        </Link>
        <nav className="mt-8 flex flex-1 flex-col gap-2" aria-label="Primary">
          {TABS.map((item) => {
            const active = item.exact ? pathname === item.to : pathname === item.to || pathname.startsWith(`${item.to}/`);
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "chunky flex min-h-11 items-center gap-3 border-thick px-3 text-sm font-bold",
                  active
                    ? "border-ink bg-moss text-ink shadow-hard-sm"
                    : "border-transparent hover:border-ink hover:bg-paper",
                )}
              >
                <Icon className="size-4" aria-hidden="true" />
                <span>{item.label}</span>
                {item.to === "/connections" && incoming > 0 ? (
                  <span className="ml-auto border-2 border-ink bg-forest px-1.5 text-xs text-paper tabular-nums">
                    {incoming}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>
        <Link to="/profile" className="slab mt-4 flex items-center gap-3 px-3 py-3 shadow-hard-sm">
          <span className="inline-flex size-10 items-center justify-center border-thick border-ink bg-forest font-display text-sm text-paper">
            {me.name.slice(0, 1)}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-bold">{me.name}</span>
          </span>
        </Link>
      </aside>

      <div className={fill ? "flex min-h-0 flex-1 flex-col md:pl-60" : "md:pl-60"}>
        <header className="sticky top-0 z-10 flex shrink-0 items-center border-b-thick border-ink bg-card px-4 py-3 md:hidden">
          <Link to="/discover" aria-label="Relay home">
            <Wordmark compact />
          </Link>
        </header>
        <main
          className={
            fill
              ? "min-h-0 flex-1 overflow-hidden pb-20 md:pb-0"
              : "mx-auto w-full max-w-5xl px-4 pt-6 pb-28 md:px-8 md:pt-8 md:pb-16"
          }
        >
          {children}
        </main>
      </div>

      <nav className="dock fixed inset-x-0 bottom-0 z-20 border-t-thick border-ink bg-card md:hidden" aria-label="Primary">
        <ul className="grid grid-cols-5">
          {TABS.map((item) => {
            const active = item.exact ? pathname === item.to : pathname === item.to || pathname.startsWith(`${item.to}/`);
            const Icon = item.icon;
            return (
              <li key={item.to}>
                <Link
                  to={item.to}
                  aria-label={item.label}
                  className={cn(
                    "flex min-h-14 flex-col items-center justify-center gap-1 text-[11px] font-bold",
                    active ? "bg-moss text-ink" : "text-ink",
                  )}
                >
                  <span className="relative">
                    <Icon className="size-5" aria-hidden="true" />
                    {item.to === "/connections" && incoming > 0 ? (
                      <span className="absolute -top-1 -right-2 size-2 border border-ink bg-forest" />
                    ) : null}
                  </span>
                  {item.short}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
