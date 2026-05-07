# Project Progress

Overall project progress: 65%

Repository:
- GitHub origin: `https://github.com/rcollier88/game_research_lab.git`
- Initial checkpoint pushed to `main`.

Manual QA:
- User test script: `manual-qa-checklist.md`
- Recommended next action: run the checklist in the browser and capture `Pass`, `Confusing`, `Fail`, or `Skip` notes before deciding whether to improve local UX or move toward cloud/auth.

## Phase 0 - Product Definition and Prototype Constraints

Status: Complete
Progress: 100%

Purpose:
- Lock the first playable concept and avoid backend-heavy work before the idea is visible.

Completed:
- First prototype direction: open-world/social-world research sandbox.
- First control mode: first-person first, third-person later.
- Persistence: IndexedDB local save first, cloud save later.
- Object library: controlled starter primitives.
- Advanced devices: simulate before real VR, haptic, biometric, or brainwave integrations.

Test template:
- Confirm PRD contains decisions.
- Confirm `AGENTS.md` contains operating rules.
- Confirm Phase 1 scope maps to visible prototype work.

## Phase 1 - Playable Front-End Shell

Status: Complete
Progress: 100%

Purpose:
- Prove the browser-based immersive shell with a visible world, basic editing, play mode, and local persistence.

Scope:
- Vite + React + TypeScript app.
- Three.js / React Three Fiber viewport.
- First-person play mode.
- Object palette and click-to-place editing.
- Starter social-world scene.
- IndexedDB save/load.
- Basic NPC, portal, and point-of-interest interactions.

Non-scope:
- Cloud auth.
- Real-time collaboration.
- User asset uploads.
- Real hardware integrations.
- Marketplace, payments, or token systems.

Step-by-step task list:
- Create app shell.
- Install current verified dependencies.
- Replace starter screen with immersive editor layout.
- Render 3D starter world.
- Add object palette.
- Add click-to-place editing.
- Add edit/play mode toggle.
- Add first-person movement.
- Add IndexedDB save/load.
- Add basic interaction events. Complete.
- Add objective tracking for NPC, research point, and portal. Complete.
- Add environment response for research point activation. Complete.
- Run build/lint verification. Complete.
- Start local dev server for review. Complete.
- Add Playwright browser smoke tests for desktop and mobile. Complete.
- Add screenshot-based nonblank 3D canvas test. Complete.
- Add visible HUD objective guidance. Complete.
- Add in-world waypoint markers for NPC, haptic test point, and portal. Complete.
- Add mock device simulation controls for haptic pulse, focus, and calm. Complete.
- Add validated scene JSON import. Complete.
- Add clearer edit/play control guidance. Complete.

Test template:
- Functional: app opens to the editor, object buttons select object types, save/load works.
- Visual: 3D scene renders with ground, path, structure, NPC, light, portal, and point of interest.
- Interaction: edit mode places objects; play mode allows first-person movement; NPC/portal/point interactions update status.
- Persistence: saved scene reloads from IndexedDB.
- Performance: scene remains responsive with starter objects.
- Security: no auth secrets, no arbitrary scripts, no untrusted external assets.
- Browser: Chromium-based local browser first; broaden later.
- Regression: build and lint must pass before marking Phase 1 complete.

Current verification:
- `npm run build` passes.
- `npm run lint` passes.
- `npm run test:e2e` passes with 12 browser checks across desktop and mobile Chromium.
- Local dev server responds with HTTP 200 at `http://127.0.0.1:5173/`.

Known risk:
- Production bundle currently triggers a large chunk warning because Three.js/R3F/Rapier ship substantial 3D runtime code. This is acceptable for the local proof of concept. The measured plan is now documented in `hardening-report.md`; before a public demo, measure production preview timing and bundle composition, then lazy-load the 3D workspace or split vendor chunks only if startup performance is a real issue.

## Phase 2 - Prototype Gameplay Loop

Status: Complete
Progress: 100%

Purpose:
- Make the shell feel like a researchable immersive world instead of only a 3D editor.

Next likely steps:
- Continue Phase 3 simulated research and device inputs.
- Add richer dialogue choices later only if user testing shows the current flow needs more agency.

Completed:
- Added reusable `researchLoop` schema for objective labels, prompts, markers, requirements, success events, and dialogue.
- Wired objective rows, HUD prompt, world markers, and interaction handling to the schema.
- Added dialogue panel.
- Added research event log.
- Added repeat dialogue variants for already-completed objectives.
- Added completion summary for the starter scenario.
- Added data-driven scenario template registry.
- Added active scenario selector.
- Added second scenario template for neuro-focus calibration.
- Added structured research log entries with category, source, value, and detail.
- Added device event logging for haptic pulse, focus, and calm changes.

Test template status:
- Functional: scenario selector, objective loop, dialogue, completion summary, and research log pass browser tests.
- Visual: 3D scene and HUD render in desktop and mobile Chromium.
- Interaction: play-mode NPC interaction and test-mode full completion pass.
- Security: no backend, secrets, arbitrary scripts, user uploads, or hardware APIs added.
- Regression: `npm run build`, `npm run lint`, and `npm run test:e2e` pass.

## Phase 3 - Research Extensions and Device Simulation

Status: Complete
Progress: 100%

Purpose:
- Add simulated research/device inputs that make the lab useful for haptic, biometric, and brain-signal experiment planning before any real hardware integration.

Scope:
- Preset simulated device events.
- Local event history.
- Structured research logs for simulated device activity.
- Mock updates to haptic pulse, focus, and calm signals.

Non-scope:
- Real VR SDKs.
- Real haptic suit APIs.
- Neurosity Crown or other brain-signal hardware APIs.
- Cloud sync or participant accounts.

Step-by-step task list:
- Define device event presets for haptic, biometric, and neuro channels. Complete.
- Add a store-level simulated device event history. Complete.
- Add UI controls for triggering preset events. Complete.
- Write structured research log entries for each simulated event. Complete.
- Add browser regression coverage for simulated event behavior. Complete.
- Add scenario-specific event requirements or filters. Complete.
- Add exportable session summary for research logs and device events. Complete.
- Decide whether device events should persist with saved scenes. Complete: device events stay session-only; session export captures research history.
- Add visible session summary panel. Complete.
- Manual browser QA before marking Phase 3 complete. Complete.

Test template:
- Functional: each preset event updates the expected mock signal.
- Visual: event controls and recent event list are visible in the inspector.
- Interaction: users can trigger events without entering play mode or connecting hardware.
- Persistence: event persistence remains deferred; scene save/load should still work.
- Performance: event triggering should not affect 3D responsiveness.
- Security: no real hardware APIs, secrets, or external network calls.
- Browser: desktop and mobile Chromium smoke coverage.
- Regression: build, lint, and e2e tests pass.

Current verification:
- `npm run build` passes with the known large 3D bundle warning.
- `npm run lint` passes.
- `npm run test:e2e` passes with 20 browser checks across desktop and mobile Chromium.

## Phase 4 - Cloud Save and Sharing

Status: In Progress
Progress: 52%

Purpose:
- Let users preserve and share prototypes without introducing unnecessary backend complexity.

Prototype-safe direction:
- Start with offline JSON share packages before managed auth, cloud save, or share links.
- Keep cloud, accounts, permissions, and storage limits deferred until offline sharing proves useful.

Completed:
- Added offline share package export.
- Added share package import through the existing validated JSON import path.
- Added package safety metadata: no scripts, no external assets, offline only.
- Browser tests cover export and import of the offline package.
- Added local named project slots using IndexedDB.
- Added project name, saved project selector, save project, and load project controls.
- Browser tests cover save/load of named local project slots.
- Added schema version constants for scene, local project, session, and share package payloads.
- Scene exports now include `simlab.scene.v1`.
- Scene imports reject unsupported future schema versions while still allowing older unversioned scene files.
- Added `hardening-report.md` with current bundle measurements, runtime warning inventory, official-docs check, and a deferred optimization plan.
- Added `manual-qa-checklist.md` for user-led browser testing.
- Updated visible app progress numbers to match the project tracker: Overall 65%, Phase 4 52%.

Pending:
- Continue manual prototype QA, then decide whether to pause before cloud/auth planning or add one more local-only sharing feature.
- Cloud save, managed auth, share links, and project ownership remain deferred.

Test template:
- Functional: package export downloads a versioned JSON file.
- Import: package import restores the scene through validated object parsing.
- Security: packages do not execute scripts or load external assets.
- Regression: scene export/import and session export still pass.
- Local persistence: named project slots save and load without accounts or backend services.
- Schema: versioned scene exports pass, unsupported schema imports fail safely.

Current verification:
- `npm run build` passes.
- `npm run lint` passes.
- `npm run test:e2e` passes with 26 browser checks across desktop and mobile Chromium.

Current hardening notes:
- `npm run build` reports JS at 3,409.06 kB raw and 1,168.20 kB gzip.
- Runtime logs include non-failing Three.js deprecation warnings for `Clock` and `PCFSoftShadowMap`.
- Recommendation: do not optimize immediately; use `hardening-report.md` as the trigger plan before public demo readiness.

Repository checkpoint:
- Git was initialized locally.
- Initial commit was pushed to GitHub on `main`.
