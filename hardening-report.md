# Hardening Report

Date: 2026-05-07

Phase: Phase 4 checkpoint

## Current Status

The current production build is passing and the app remains ready for local prototype review. The known warnings are not blocking the proof of concept, but they are now measured and tracked so they do not become surprise debt before a public demo.

## Bundle Measurement

Latest command:
- `npm run build` from `app`

Latest production output:
- `dist/index.html`: 0.45 kB, gzip 0.28 kB
- `dist/assets/index-hZKrStem.css`: 7.79 kB, gzip 2.08 kB
- `dist/assets/index-BW2eZSeZ.js`: 3,409.06 kB, gzip 1,168.20 kB

Vite warning:
- Some chunks are larger than 500 kB after minification.

Current interpretation:
- The large JavaScript chunk is expected for this prototype because Three.js, React Three Fiber, Drei, and Rapier are substantial runtime dependencies.
- This is acceptable for the local proof of concept.
- It should be addressed before a public demo if startup load feels slow or if hosting/browser performance checks show a user-visible delay.

## Runtime Warning Inventory

Observed during Playwright/dev-server runs:
- `THREE.Clock: This module has been deprecated. Please use THREE.Timer instead.`
- `THREE.WebGLShadowMap: PCFSoftShadowMap has been deprecated. Using PCFShadowMap instead.`
- `using deprecated parameters for the initialization function; pass a single object instead`

Source inspection:
- No direct app usage of `Clock` or `PCFSoftShadowMap` was found in `app/src`.
- `WorldCanvas.tsx` uses React Three Fiber `<Canvas ... shadows>`, Drei `OrbitControls`, and Drei `PointerLockControls`; the warnings likely come from the current Three/R3F/Drei runtime path rather than application-owned rendering internals.

## Current Documentation Check

Checked current official docs:
- Vite v8 build options document `build.chunkSizeWarningLimit`, dynamic imports, and chunk splitting through `build.rolldownOptions`.
- Three.js docs mark `Clock` as deprecated since r183 and document `Timer` as the replacement API.
- Three.js docs still document `PCFShadowMap` and `PCFSoftShadowMap`, with `PCFShadowMap` as the safer target based on the runtime warning.

## Recommendation

Recommended action:
- Do not optimize or rewrite rendering internals immediately.
- Keep moving on prototype value and manual review.
- Before public demo, run a focused performance pass: production preview timing, bundle visualizer, then lazy-load the 3D workspace or split vendor chunks only if measurement shows a problem.

Reason:
- Optimization now would slow visible product progress and may need to be redone as the prototype changes.
- The warnings are non-failing, the tests pass, and the app is still local-only.

Deferred work:
- Cloud/auth remains deferred.
- Bundle splitting remains deferred until public-demo readiness or measurable slow startup.
- Three.js warning cleanup remains deferred until a dedicated 3D runtime hardening pass, because the warnings appear to originate from library/runtime paths rather than direct app code.

Verification:
- `npm run build` passes with the known large chunk warning.
- `npm run lint` and `npm run test:e2e` remain the required checkpoint commands before declaring future implementation steps complete.

## Hardening Triggers

Start the performance/runtime hardening pass when any of these happens:
- The prototype is being prepared for an external or public demo.
- Startup feels slow on the target review machine.
- A runtime warning becomes a runtime error.
- Hosted share links or public access are introduced.
- Bundle growth continues after adding user-facing features.

## Hardening Plan

1. Measure production preview startup time on the target browser.
2. Add or temporarily run a bundle visualizer.
3. Lazy-load the 3D workspace with React dynamic import if shell startup is slow.
4. Split large vendor/runtime chunks using current Vite v8 `build.rolldownOptions.output.codeSplitting` guidance if cache behavior needs improvement.
5. Inspect Three/R3F/Drei/Rapier release notes before changing controls, timers, shadows, or renderer settings.
6. Set a public-demo budget for startup timing and JavaScript size.

Next recommended action:
- Continue with manual prototype QA and pause before cloud/auth unless a specific local-only sharing improvement is needed.
