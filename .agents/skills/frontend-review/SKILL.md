---
name: frontend-review
description: Review new or changed frontend modules, routes, layouts and components in velrino/ai. Use for frontend reviews, design system checks and the final self-review when adding or changing a screen in FRONTEND/WEB. Covers shadcn-admin, accessibility, responsive behavior, query-based localization and static export.
---

# Frontend review

Work from `FRONTEND/WEB`. For a review request, report findings without editing files, staging changes or publishing. During implementation, use these checks to correct issues within the requested scope before handoff.

## Trace the change

1. Identify the requested behavior and the changed files, including new untracked modules. For a PR, compare against its base. For a proposed module, review the plan and identify what still needs runtime verification.
2. Follow the route through its parent layouts, module entry point, page and shared dependencies. Compare with the closest existing screen. For shared component changes, inspect consumers outside the feature too.
3. Read `components.json`, `src/app/globals.css` and the actual local primitives involved. Recheck the current code if these examples drift.

## Review module boundaries

Use `src/modules/site/home`, `src/modules/auth/login` and `src/modules/admin/home` as examples of the classrooms pattern.

- Keep route wiring, metadata and layout ownership in `src/app`. Expose named pages through the module's `index.ts`. Check that other modules import the public entry point and internal files avoid circular imports through their own barrel.
- Put pages in `src/modules/<area>/<feature>/ui/pages` and feature-specific components in the adjacent `ui` folder. Use kebab-case filenames and named React exports.
- When needed, keep business rules in `domain` and external access in `adapters`, with related hooks and contracts under `adapters/hooks` and `adapters/types`. Only introduce folders that have a responsibility.
- Reuse `src/components/ui` for primitives, `src/components/layout` for shared page structure and `src/shared` for cross-module behavior. Check that a new shared component has a clear owner and no dependency on a single feature's private state.

For example, a new markets page can expose `AdminMarketsPage` from `src/modules/admin/markets/index.ts`. The route at `src/app/admin/markets/page.tsx` can re-export it as default. Check direct navigation, the active sidebar item and the inherited layout.

## Compare the design and interactions

| Surface | What to check |
| --- | --- |
| Admin | The local shadcn-admin adaptation lives in `src/components/layout`. The admin layout mounts one `AdminShell`. Reuse its header, sidebar and theme provider. Check that the skip link reaches a single `Main` with `id="content"`. Verify that the header and active item describe the current page. |
| Site and login | Compare with `SiteHeader`, the public content width, heading hierarchy and action spacing. Keep the landing page's orange illustration styling scoped to its purpose. Check that leaving admin clears its theme overrides. |
| Shared UI | Inspect the local shadcn/ui Radix Nova variants, Lucide icons and Tailwind semantic tokens for background, foreground, muted text, borders, focus and sidebar. Compare spacing, radii, typography and control sizes. Preserve local customizations when updating components. |
| Data and forms | Check loading, empty, error, retry and success states where applicable. Distinguish sample data and guest access from live data and authenticated sessions. Verify that tables, totals and filters agree. Check locale-aware dates, currencies and precision for small values. |

Use the local implementation as the reference for Next.js behavior. If adapting more upstream shadcn-admin code, check for Vite or TanStack Router assumptions and retain the MIT notice under `public/licenses/shadcn-admin.txt`.

## Exercise the relevant flows

- Check a narrow phone and desktop. For sidebar changes, include 767 and 768 CSS pixels around the current breakpoint. Try expanded, collapsed and mobile states, keyboard shortcuts, dismissal, focus return and persistence after reload. Check long labels and keep horizontal scrolling local to wide tables or tabs.
- Exercise keyboard and touch navigation, visible focus, accessible names, selected and disabled states. Check contrast in light, dark and system modes where supported. Provide text or icons for status conveyed by color. Check reduced motion when animation changes.
- Inspect `src/shared/language/language.tsx` and both message catalogs. Verify English at the default URL and Brazilian Portuguese with `?lang=pt-BR`. Switch languages with an existing filter, follow a link and reload. Check for lost or duplicated query parameters, stale translations and locale prefixes such as `/en`.
- Check for browser APIs during prerendering, hydration mismatches and leaked listeners. For asynchronous data, exercise rapid filter changes and confirm that late responses cannot overwrite newer results.
- Run applicable existing checks from `FRONTEND/WEB`. Use `pnpm typecheck` for TypeScript and `PAGES_BASE_PATH=/ai pnpm build` for the GitHub Pages export. For new routes, verify the corresponding `out/<route>/index.html`, direct reloads, links and assets under `/ai/`. Keep the deployment prefix out of application route literals.

## Report the review

Lead with findings ordered by severity. For each, cite the file and line, trigger, observed or expected impact, smallest practical fix and verification step. Separate pre-existing issues and optional improvements. Treat visual preferences as suggestions unless they break a documented convention or create a concrete usability problem.

If there are no actionable findings, say so. List checks actually run, viewport sizes, themes and locales tested, and remaining gaps. Distinguish source inspection, automated checks, browser emulation and physical-device testing. A successful build alone cannot establish visual or interaction quality.
