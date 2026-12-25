import { createRouter } from "@tanstack/react-router";
import { AppErrorComponent } from "@/components/error-component";
import { routeTree } from "./routeTree.gen";

/**
 * TanStack Start's router entry. The Start Vite plugin looks for `src/router.tsx`
 * exporting `getRouter` — without it `vite build` fails with
 * "Could not resolve entry for router entry: router".
 */
export function getRouter() {
  return createRouter({
    routeTree,
    defaultErrorComponent: AppErrorComponent,
    scrollRestoration: true,
  });
}
