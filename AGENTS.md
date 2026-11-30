# ELDNET / UniBook Exchange development instructions

These instructions apply throughout this repository. Follow the user's current task scope and preserve their existing work.

## Existing architecture and design

- Keep the existing React and JavaScript/JSX frontend in `Frontend/`, Vite tooling, Tailwind CSS styling, and ASP.NET Core / .NET 10 backend in `Backend/`.
- Preserve existing frontend design, branding, layouts, responsive behavior, accessibility, and functionality. Preserve the current ELDNET authentication screens and UniBook Exchange marketplace branding unless the user explicitly requests a change.
- Reuse existing components, conventions, and API patterns. Do not introduce unnecessary frontend redesigns, framework migrations, or unrelated changes.
- Inspect existing code before editing. Distinguish implemented features from placeholders: authentication is incomplete, marketplace listings and saved books are currently frontend memory state, and the books API uses an in-memory list.

## Workflow: plan, implement, test, review

1. **Plan:** Verify the repository root, branch, and Git status. Read applicable instructions and relevant source, configuration, and custom skills. Understand existing behavior and dependencies before proposing a concise plan proportionate to the task. Identify risks and approval requirements.
2. **Implement:** Work on a development branch; do not edit directly on `main`. Make the smallest complete change within the authorized scope. Preserve user changes and avoid unrelated cleanup. Continue autonomously with reversible work that is already authorized.
3. **Test:** Run available checks appropriate to the changes. For application changes, use relevant builds, tests, and targeted behavior checks. For UI changes, verify affected interactions and responsive layouts against the existing design. Fix regressions introduced by the change.
4. **Review:** Inspect the final diff for correctness, security, regressions, design preservation, and scope. Report changed files, checks actually executed, results, limitations, and unresolved issues.

Never claim tests passed unless they were executed and passed. Separate build results, automated tests, manual checks, and source inspection. If a check is unavailable or was not run, say so and explain why. Documentation-only changes do not require application builds unless they affect executable behavior.

## Project custom skills

Use the relevant project skill when it fits the task, reading its instructions before applying it:

- Feature implementation: [feature-builder](.agents/skills/feature-builder/SKILL.md).
- Debugging and repairs: [debug-and-fix](.agents/skills/debug-and-fix/SKILL.md).
- Change review: [review-changes](.agents/skills/review-changes/SKILL.md).

Prefer these project skills for their respective tasks. If a skill is missing, report that and proceed with the applicable repository workflow when possible; do not invent its instructions.

## Approval boundaries

Obtain explicit user approval before:

- Deleting files, including removing files from Git tracking.
- Adding, removing, upgrading, or otherwise changing dependencies, dependency manifests, or lockfiles.
- Modifying authentication architecture, including session/token strategy, authentication middleware, authorization boundaries, or credential and cookie policies.

An explicit user instruction authorizing the specific action satisfies this requirement; do not ask again for an already approved action. When approval is missing, complete independent authorized preparation and present the proposed action and its impact before performing it. Do not reset, discard, or overwrite user work.

## Local commands and verification context

Run commands from the indicated directory. On Windows PowerShell, use `npm.cmd` if execution policy blocks `npm.ps1`.

- Frontend (`Frontend/`): `npm.cmd run dev` starts Vite, normally at `http://localhost:5173`; `npm.cmd run build` creates a production build.
- `npm.cmd test` is currently a placeholder that exits with an error; it is not a functioning test suite.
- Backend (`Backend/`): `dotnet build`; `dotnet run --launch-profile http` uses `http://localhost:5245`. The `https` profile also uses `https://localhost:7028`.
- Development-only marketplace preview: `http://localhost:5173/?preview=store`. Preview access is not evidence that authentication works.
- No API proxy is currently configured in Vite. The frontend's auth requests do not yet have matching backend endpoints. Do not silently change authentication architecture to address this.
- Do not change global Git configuration to work around sandbox ownership differences. If necessary, use a command-scoped `git -c safe.directory=<verified-repository-root>` override and report permission issues accurately.
