# Manual Prototype QA Checklist

Date created: 2026-05-07

Purpose:
- Give the user a simple browser test script for judging whether the current SimLab prototype is understandable, playable, and worth extending before we add cloud/auth.

Recommended time:
- 20 to 30 minutes.

Test URL:
- Local dev server: `http://127.0.0.1:5173/`

If the local server is not running:
- From `app`, run `npm run dev -- --host 127.0.0.1`.

## Feedback Format

For each test, mark:
- `Pass`: worked and made sense.
- `Confusing`: worked, but the UI or wording was unclear.
- `Fail`: did not work.
- `Skip`: not tested.

Add one short note when something is confusing or failing.

## Test 1 - First Impression

Goal:
- Confirm the first screen communicates that this is an immersive research sandbox.

Steps:
1. Open `http://127.0.0.1:5173/`.
2. Look at the screen for 30 seconds without clicking anything.
3. Identify what you think the main 3 things are that the app lets you do.

Pass condition:
- You can tell this is a 3D research sandbox with editing, play mode, and research/device panels.

Feedback to capture:
- What was obvious?
- What was unclear?
- What did you want to click first?

## Test 2 - Edit Mode Object Placement

Goal:
- Confirm a non-technical user can add objects to the world.

Steps:
1. Stay in `Edit` mode.
2. Pick a primitive from the object palette on the left.
3. Click the ground in the 3D world to place it.
4. Click the placed object.
5. Use the selected object inspector to change width, height, or depth.

Pass condition:
- You can place an object, select it, and resize it.

Feedback to capture:
- Was placement obvious?
- Was object selection obvious?
- Did the inspector make sense?

## Test 3 - Starter Scenario Playthrough

Goal:
- Confirm the first-person research loop is playable and understandable.

Steps:
1. Click `Play`.
2. Click inside the 3D world to control the camera.
3. Use `W`, `A`, `S`, and `D` to move.
4. Follow the on-screen objective.
5. Press `E` near the guide NPC.
6. Move to the haptic test point and press `E`.
7. Move to the exit portal and press `E`.
8. Press `Esc` if you need to release the cursor.

Pass condition:
- You can complete the loop: guide NPC, haptic test point, exit portal.

Feedback to capture:
- Was movement comfortable?
- Were the markers easy to find?
- Did you understand what `E` was supposed to do?
- Did the world response after the haptic point feel noticeable?

## Test 4 - Research Log and Dialogue

Goal:
- Confirm the app feels like a research tool, not only a game scene.

Steps:
1. Complete at least one objective.
2. Read the `Dialogue` panel.
3. Read the `Research log`.
4. Trigger `Haptic pulse`.
5. Move the `Focus` and `Calm` sliders.

Pass condition:
- Dialogue and log entries explain what happened without requiring code knowledge.

Feedback to capture:
- Did the log feel useful?
- Was there too much text, too little text, or the right amount?
- Which research data would you expect to see next?

## Test 5 - Neuro Focus Scenario

Goal:
- Confirm the second scenario communicates future brain-signal research without real hardware.

Steps:
1. Use the scenario dropdown and choose `Neuro Focus Calibration`.
2. Click `Play`.
3. Meet the calibration guide by pressing `E` near the guide/NPC marker.
4. Trigger `Focus spike` from the device event controls, or raise focus to 80.
5. Exit through the portal.

Pass condition:
- You understand that this is a mocked research/device scenario and not a real Neurosity integration yet.

Feedback to capture:
- Did the scenario idea make sense?
- Did it feel meaningfully different from the haptic scenario?
- What would make it feel more immersive?

## Test 6 - Local Save and Load

Goal:
- Confirm local persistence works without accounts or cloud setup.

Steps:
1. Add one object to the scene.
2. Click `Save`.
3. Click `Reset`.
4. Click `Load`.

Pass condition:
- The saved scene comes back after reset.

Feedback to capture:
- Was the difference between `Save/Load` and `Save project/Load project` clear?

## Test 7 - Named Local Project Slot

Goal:
- Confirm named local project slots are understandable.

Steps:
1. Enter a clear project name.
2. Click `Save project`.
3. Click `Reset`.
4. Pick the saved project from the saved project dropdown.
5. Click `Load project`.

Pass condition:
- The named project reloads and the project selector makes sense.

Feedback to capture:
- Did naming a project feel useful?
- Would you expect rename/delete/duplicate next?

## Test 8 - Export Files

Goal:
- Confirm the current offline sharing/export direction is useful before cloud work.

Steps:
1. Click `Export`.
2. Click `Session`.
3. Click `Export session`.
4. Click `Export package`.
5. Confirm the browser downloads JSON files.

Pass condition:
- Downloads happen and the naming makes sense enough for a prototype.

Feedback to capture:
- Which export action was confusing?
- Would you expect one export button instead of several?
- Would offline package sharing be useful before cloud links?

## Test 9 - Import Package

Goal:
- Confirm an offline share package can round-trip through import.

Steps:
1. Export a package.
2. Click `Reset`.
3. Click `Import`.
4. Select the downloaded `simlab-share-package.json`.

Pass condition:
- The scene imports and the status says the offline share package imported.

Feedback to capture:
- Was importing easy enough?
- Did it feel safe and understandable?

## Test 10 - Overall Product Direction

Goal:
- Decide the next best build step.

Questions:
1. Does this feel like the start of an immersive gaming research lab?
2. What is the biggest missing piece: better world visuals, easier controls, richer scenarios, clearer UI, or cloud sharing?
3. Would you rather improve the local prototype or move toward accounts/cloud sharing?
4. What felt most exciting?
5. What felt least useful?

Recommended decision rule:
- If movement, objectives, and exports are confusing, fix local UX first.
- If the local loop feels good and the main blocker is sharing with others, start cloud/auth planning.
- If the world feels too plain, add one visual/immersion pass before backend work.
