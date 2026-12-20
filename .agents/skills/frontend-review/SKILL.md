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

- Keep route wiring and metadata in `src/app`. Keep feature-owned pages, components and domain logic together under `src/modules`. Use `src/modules/auth/login` as an example when a feature needs separate pages, UI and adapters.
- Move genuinely reusable primitives, layout and cross-feature behavior into `src/shared`. Check that shared code depends on clear inputs or contracts instead of a feature's private state. Reuse the existing structure when adding a module.
- Keep dataset-specific transformations and chart configuration in each domain adapter. The shared dashboard renders the adapter outputs, so additional domains can reuse the same admin route, shell and dashboard components.

## Apply AI Experiments conventions

These conventions belong to this project. The module organization above also applies to projects with a shared visual identity.

- Group public experiences under `src/modules/home` and admin features under `src/modules/dashboard`. Keep the admin shell in the `src/app/admin/layout.tsx` route layout so future admin subpages inherit it.
- Crypto, CVE and Universe each have a public home and a distinct mark. Reuse each mark in the shared experience switcher, options and desktop preview.
- Open the experience picker automatically once per browser on the homepage without a `domain` query parameter. Direct domain links skip onboarding. Keep `domain`, `lang` and applicable filters in the query string.
- Share chapter navigation, canvas scheduling and camera helpers under `src/shared/experience`. Keep the chapter buttons full-width at the bottom. During zoom transitions, track the focal object as its scale and position change. Verify that it stays visible and appears only once, including the Milky Way in Beyond.
- During animation changes, profile affected scenes and any other scenes that share the renderer. Check continuous scroll, steady frames and reduced motion on desktop and mobile. Keep hidden scenes from drawing continuously.

## Compare the design and interactions

| Surface | What to check |
| --- | --- |
| Admin | The local shadcn-admin primitives live in `src/shared/components`. The admin route layout mounts one `AdminShell` from the dashboard module with a sticky header, sidebar and theme provider. Use the global dark theme tokens for card and sidebar backgrounds. Check that the skip link reaches a single `Main` with `id="content"`. Verify that the header and active item describe the current page. |
| Site and login | Compare with `SiteHeader`, the public content width, heading hierarchy and action spacing. Keep each domain's illustration styling scoped to its home. Check that leaving admin clears its theme overrides. |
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
