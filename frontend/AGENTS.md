# Frontend UI and UX

These instructions apply to frontend UI work. The frontend uses React, TypeScript, Vite, Tailwind CSS, and shadcn/ui components in `src/components/ui`.

## Commands

Run frontend commands from this directory.

| Task                 | Command                    |
| -------------------- | -------------------------- |
| Install dependencies | `npm ci`                   |
| Start the dev server | `npm run dev`              |
| Lint                 | `npm run lint`             |
| Type check           | `npm exec -- tsc --noEmit` |
| Build                | `npm run build`            |
| Check formatting     | `npm run format:check`     |

The frontend has no standalone test script. Run `make test` from the `cicd-demo` repository root when changes affect the Go API.

## Before writing code

1. Read [DESIGN.md](DESIGN.md).
2. Search existing components, tokens, and nearby routes.
3. Confirm the UX brief, including the user, goal, primary flow, success measure, and constraints.
4. List each screen and its applicable states. Consider loading, empty, error, success, and no permission.
5. Ask about missing product decisions.
6. For a new visual direction, propose two options with an ASCII wireframe for each.
7. Keep design discussions at the proposal stage. Wait for an explicit request to implement before editing.

## While building

- Work in small slices, one flow at a time. Keep follow-up changes scoped to the issue the user describes. Ask before broadening the agreed scope.
- Check shadcn MCP before building a UI primitive. Install existing primitives from the registry. Follow shadcn’s official framework guide for integrations the registry does not cover, such as theming in Vite.
- Compose shadcn/ui primitives in named feature components. Keep layout-only wrappers inside the component that owns them.
- Keep only theme tokens and global styles in `src/shared/styles.css`. Put layout utilities in the feature component that owns the layout. Add reusable visual options through shadcn variant props.
- Use tokens for color, spacing, radius, and typography.
- Use semantic HTML and labelled inputs. Keep keyboard focus visible.
- Show field validation beside the relevant field. Keep submission errors in the form, preserve user input, and explain what to do next.
- Use a toast for brief success confirmations.
- Confirm destructive actions or allow undo.
- Respect `prefers-reduced-motion`.

## Skills and tools

- Use the `$impeccable` skill installed for T3's Codex provider for UX planning, critique, and polish. Use [PRODUCT.md](PRODUCT.md) and [DESIGN.md](DESIGN.md) as project context, and target the relevant file under `frontend/` when working from the repository root.
- Use `frontend-design` when setting or changing visual direction.
- Use shadcn MCP when looking for or adding shadcn/ui components.
- Use `react-best-practices` when writing React code.
- Use `playwright-cli` to verify the UI in a real browser.
- Use Chrome DevTools MCP for console, network, and performance problems.
- Use `web-design-guidelines` for a final UI review.
- Report any applicable skill or tool that was unavailable.

## Verification

1. Run the app and capture screenshots of every applicable state at 390px and 1280px wide using `playwright-cli`.
2. Complete the primary flow using only the keyboard.
3. Check the browser console for errors.
4. Fix issues and recapture the affected screenshots.

## Definition of done

- [ ] All listed states render.
- [ ] The primary flow works by keyboard.
- [ ] Normal text has a contrast ratio of at least 4.5:1.
- [ ] The page has no horizontal scrolling at 390px.
- [ ] An automated accessibility check with axe or Lighthouse reports no serious issues.
- [ ] Lint, type checking, and any applicable tests pass.
- [ ] The work introduces no duplicate components or raw values where tokens apply.

## Final report

State what changed, which checks ran and their results, what remains unverified, and any open questions. Report only checks that ran as passed.
