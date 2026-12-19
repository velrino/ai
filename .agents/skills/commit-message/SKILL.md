---
name: commit-message
description: Plan focused commits and draft or review English Git messages for velrino/ai. Use when splitting work into steps, preparing an authorized commit or amend, or reviewing commit subjects and bodies.
---

# Commit messages

## Split work into steps

Inspect the working tree, staged diff and recent subjects. For multi-part work, prefer small, independently understandable commits in dependency order. Keep a component move with its import updates and a dependency change with its lockfile. Keep a single coherent change together.

For example, introduce shared language handling before the pages that consume it. Commit the reusable admin layout separately from the dashboard when both steps can build independently.

## Write the message

Use `EMOJI [SCOPE] Imperative English summary` without a final period. Honor an exact subject supplied by the user. Add a brief English body explaining what changed and why.

Choose the narrowest meaningful scope. For changes across layers, use the feature they serve. Vary emojis across a series to reflect each change. Prefer a specific symbol over repeating ✨ for every feature. Reuse an emoji when it still describes the work best.

| Change | Example subject |
| --- | --- |
| Static routing | `📂 [PAGES] Export nested routes as directories` |
| Shared components | `🧩 [UI] Add card and input components` |
| Localization | `🌐 [I18N] Preserve the language query across pages` |
| Navigation | `🧭 [SITE] Add the shared header` |
| Mobile layout | `📱 [SIDEBAR] Close the mobile menu after navigation` |
| Appearance | `🎨 [THEME] Persist the selected color scheme` |
| Architecture | `🏗️ [ADMIN] Assemble the reusable dashboard layout` |
| Experiment results | `📊 [DASHBOARD] Group experiments by status` |
| Authentication | `🔑 [AUTH] Add guest access to the demo` |
| Landing page | `🏠 [HOME] Introduce the crypto experiments` |
| Data integration | `🔌 [MARKET] Connect the price feed` |
| Bug fix | `🐛 [FILTERS] Handle empty results` |
| Refactor | `♻️ [DATA] Share candle normalization across experiments` |
| Automation | `🔧 [CI] Isolate deployment artifacts by attempt` |
| Documentation | `📝 [DOCS] Explain how to run the web app` |

## Check the result

For drafts and reviews, leave the index and history untouched. Only commit, amend, rewrite history, push or deploy when authorized for that action.

Before each commit, review the staged diff for unrelated work and sensitive values. Run `git diff --cached --check` and appropriate project checks. Preserve unrelated staged and unstaged edits.

Never include a Codex co-author trailer. Preserve human authors and contributors. For authorized message-only edits, preserve the original file tree and all message content outside the requested change. Verify each resulting commit's subject, body, attribution and changed files.
