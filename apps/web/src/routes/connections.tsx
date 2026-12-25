import { createFileRoute, redirect } from "@tanstack/react-router";

/**
 * The Connections screen is gone — its three lists live inside Local now.
 * Keep the URL working for anything that still points at it.
 */
export const Route = createFileRoute("/connections")({
  beforeLoad: () => {
    throw redirect({ to: "/community" });
  },
  component: () => null,
});
