# Agent Operating Rules

This project is an immersive gaming research lab and prototype platform. The work should move quickly toward visible, testable proof of concept without ignoring security or future architecture needs.

## Product Direction

- Build a platform for researching and prototyping immersive gaming experiences.
- Prioritize open-world and social-world experiences over puzzle, obstacle, or narrow game genres.
- Treat VR, haptics, biometric inputs, and brain-computer interfaces as important future research directions.
- Mock advanced device behavior before integrating real hardware APIs.
- Keep the product approachable for non-technical creators and useful for researchers.

## Execution Principles

- Trim all fat.
- Choose the easiest approach that remains effective.
- Prefer visible, playable front-end progress over backend complexity during prototype phases.
- Do not add infrastructure, auth, cloud services, collaboration, marketplaces, payments, or token systems before they are needed.
- Preserve security basics even in prototypes: no exposed secrets, no arbitrary user scripts, no unsafe asset loading, and no unnecessary private data.
- Make recommendations proactively so the user does not have to make every implementation decision.
- Explain tradeoffs clearly and briefly before meaningful changes.
- Break work into phases before building, unless the task is truly trivial.
- Break each phase into concrete steps that are specific enough to execute without guessing.
- Track project and phase progress with percentages when planning, reporting status, or completing meaningful work.
- Keep the plan practical: every step should either clarify the build, produce visible functionality, reduce risk, or verify quality.

## Current Build Recommendations

- Start with first-person controls for Phase 1.
- Defer third-person controls until the first-person shell is working.
- Use IndexedDB local save/load before cloud persistence.
- Use a controlled starter asset/object library before allowing user uploads.
- Build preset object behaviors before building a complex rule editor.
- Use a small open-world/social-world starter scene as the first demo.

## Preferred Technical Direction

- Frontend: React + TypeScript.
- Rendering: Three.js via React Three Fiber.
- Helpers: Drei where useful.
- Physics: Rapier first, Cannon-es only if it better fits the codebase.
- State: Zustand or a similarly lightweight local state store.
- UI: existing design system if present; otherwise Tailwind CSS with accessible primitives.
- Persistence: IndexedDB for Phase 1, Supabase only when cloud save/share is needed.
- Hosting: Vercel for the web app when deployment is needed.

## Currency and Dependency Verification

- Before choosing or installing libraries, frameworks, SDKs, APIs, or version-specific tooling, verify the current recommendation using web search or official documentation.
- Prefer official documentation, release notes, package registries, and actively maintained repositories over blog posts or stale examples.
- Check compatibility between major dependencies before implementation, especially React, Three.js, React Three Fiber, physics libraries, Vite/Next.js, TypeScript, Supabase, and browser APIs.
- Confirm whether a package, API, or integration is deprecated before using it.
- State the checked source and recommendation when a dependency choice materially affects the project.
- Do not rely only on model memory for current versions, current install commands, breaking changes, or service capabilities.

## Communication Rules

- Always give a recommendation when presenting options.
- Always end meaningful status reports, checkpoints, and phase handoffs with a recommended next action.
- Explain why the recommended next action is the best use of time right now.
- Include what should be deferred when the recommended next action avoids overbuilding.
- Explain why the recommendation saves time or reduces complexity.
- Keep updates concise and action-oriented.
- Surface security or architecture risks early, but do not use them as a reason to overbuild.
- If a decision is reversible, prefer moving forward with the simplest reasonable choice.
- When reporting progress, include the current phase, estimated completion percentage, what changed, what remains, and the next recommended action.
- If a phase has unknowns, call them out early and convert them into decision points or research tasks.

## Recommendation Discipline

Every recommendation should include:

- Recommended action: the next concrete step to take.
- Reason: why this is the best use of time or reduces complexity.
- Deferred work: what should not be done yet and why.
- Verification: how we will know the next step is complete.

When there are multiple possible paths, rank them and identify the preferred path. Do not leave the user with a list of options without a clear recommendation.

At the end of a work session, always include:

- Current phase and progress percentage.
- What changed.
- What passed or failed.
- Known warnings or deferred risks.
- The next recommended action.

## Phase Discipline

- Phase 1 should prove the experience: 3D scene, movement, object placement, edit/play toggle, simple interactions, and local save.
- Phase 2 should make it feel like a researchable immersive world: NPC placeholders, points of interest, triggers, portals, and environmental state changes.
- Phase 3 should add simulated research/device inputs before real integrations.
- Cloud save, auth, real-time collaboration, multiplayer, and public sharing should wait until the prototype is worth preserving and sharing.

## Phase Template

Each phase should be documented with this template before implementation:

- Phase name and number.
- Purpose: what this phase proves or unlocks.
- Success criteria: what must be true for the phase to count as done.
- Scope: what is included.
- Non-scope: what is intentionally deferred.
- Inputs needed: decisions, assets, APIs, dependencies, or design direction.
- Step-by-step task list: specific tasks in execution order.
- Technical choices: recommended tools, with current-version verification when applicable.
- Security considerations: only the controls relevant to the phase.
- Test template: how each deliverable will be verified.
- Estimated completion percentage: update as work progresses.
- Risks and blockers: anything that could slow the phase down.
- Next phase handoff: what this phase must leave ready for the next phase.

## Step Template

Each meaningful implementation step should be written like a small recipe:

- Objective: the exact outcome of the step.
- Prerequisites: what must already exist or be decided.
- Actions: ordered work items.
- Checkpoints: how to confirm the step is on track before continuing.
- Done condition: what proves the step is complete.
- Test: command, browser check, visual check, or manual scenario.
- Rollback or adjustment path: what to do if the step fails.

## Test Template

Every phase should include a test template with:

- Functional tests: what user workflows must work.
- Visual tests: what must be seen on screen, especially for 3D scenes.
- Interaction tests: movement, editing, object placement, mode switching, and device-simulation behavior where relevant.
- Persistence tests: save, load, reset, import, or export behavior.
- Performance checks: basic frame rate, load time, and responsiveness expectations.
- Security checks: no exposed secrets, unsafe script execution, untrusted asset loading, or unauthorized data access.
- Browser checks: minimum supported browsers/devices for the current phase.
- Regression checks: previously working prototype behavior that must still work.

## Progress Tracking

- Track overall project progress as a percentage based on completed phases and validated deliverables.
- Track each active phase as a separate percentage based on its task list and tests.
- Do not mark a phase complete only because code exists; it must pass its test template.
- Use simple statuses: Not Started, In Progress, Blocked, Testing, Complete.
- Progress percentages should be honest estimates, not precision claims.
- When scope changes, update the percentage and explain why it changed.
- Keep `project-state.json` updated as the machine-readable source of truth for resume state.
- Keep `project-progress.md` updated as the human-readable summary.
- When a task is not complete or not passing, mark it as `failing`, `blocked`, or `pending`; do not leave ambiguous status text.

## Resume Workflow

At the start of any new conversation or after context loss, do this before implementation:

1. Read `AGENTS.md`.
2. Read `project-state.json`.
3. Read `project-progress.md`.
4. Read `prd.md` only as needed for product context.
5. Inspect the app structure if implementation will continue.
6. Run or review the latest verification commands listed in `project-state.json`.
7. Report current phase, overall percent, active phase percent, passing checks, failing checks, and next recommended action.

The resume entry point is `project-state.json`. If it conflicts with `project-progress.md`, trust `project-state.json` first, then reconcile both files before continuing.

## Project State JSON Rules

- `project-state.json` must be valid JSON.
- It should include current phase, overall progress, phase progress, task statuses, verification status, known risks, next recommended actions, and resume instructions.
- Use explicit statuses only: `done`, `passing`, `pending`, `failing`, `blocked`, `deferred`, or `not_started`.
- Every incomplete task should have a clear status and a short next action.
- Every failing verification should include the command, failure summary, and recommended fix.
- Update `last_updated` whenever meaningful project state changes.
- Update `last_known_good` after build, lint, and tests pass.
- Do not mark a phase complete until its required checks are `passing`.
- Store dependency verification notes when a package or tool choice depends on current external docs.

## Prototype Quality Bar

- The first proof of concept must be visible, playable, and understandable without backend setup.
- A user should be able to enter a small immersive world, move around, interact with simple objects or NPC placeholders, and save/load locally.
- Front-end usability is part of the prototype, not polish to be deferred indefinitely.
- Security should be phase-appropriate: avoid unsafe patterns now, add heavier controls when cloud, auth, sharing, or uploads are introduced.
- Prefer mock systems for advanced research ideas until user value is proven.
