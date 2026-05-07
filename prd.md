Product Requirements Document
SimLab - Immersive Gaming Research Lab & Prototype Platform
Version: 0.3 (Prototype-First MVP)
Date: May 2026
Owner: Richard

1. Vision
   SimLab is a web-based immersive gaming research lab that lets independent creators, researchers, small teams, and game experimenters design, test, and iterate on interactive 3D experiences without needing a full game-engine pipeline. The near-term goal is to make a playable proof of concept quickly: users should be able to enter a browser-based 3D world, place interactive objects, test simple immersive experience loops, and evaluate how game mechanics, NPCs, environments, and emerging hardware could shape future gaming.

   Long-term, SimLab can become a decentralized research and creative ecosystem for immersive games, virtual worlds, playable simulations, and community-funded prototypes. Future versions may include creator marketplaces, multiplayer publishing, tokenized funding, VR/AR experiences, haptic suit simulation, brain-computer interface research integrations, and real-world or digital production grants for the strongest concepts.

2. MVP Scope (Prototype-First)
   Build one thing well: a browser-based immersive world prototype shell with first-person play mode, simple open-world/social-world primitives, and a lightweight editor.

   The MVP should prove the core interaction loop before investing heavily in backend systems. The first prototype should prioritize what users can see, move through, manipulate, and share.

   In scope for MVP:
   - 3D scene canvas with basic first-person movement and camera controls
   - Drag-and-drop placement of game objects
   - Basic object properties and interaction settings
   - Play/test mode for trying the scene immediately
   - Lightweight project save/load
   - NPC placeholders and simple social-world objects
   - Basic authentication only if needed for saving projects
   - Minimal collaboration or shareable session support, depending on build complexity

   Out of scope for first prototype:
   - Crypto/token layer
   - Creator marketplace
   - Payment plans
   - Advanced multiplayer game hosting
   - VR/AR headset support
   - Haptic suit integration
   - Brain-computer interface integration such as Neurosity Crown
   - Complex backend simulation, matchmaking, moderation, or economy systems
   - Full asset marketplace or user-generated asset monetization

3. Target Users
   Independent game creators, immersive media builders, researchers, students, hobbyists, and small teams who want to rapidly prototype playable 3D immersive experiences without setting up Unity, Unreal, or a complex local toolchain.

   No advanced technical background should be assumed. The UI must be approachable for beginners, but flexible enough for intermediate creators to build meaningful prototypes.

   Scale target for prototype:
   - 0-50 early testers
   - 1-10 concurrent users per shared scene during early testing
   - 0-150 registered users for the first public MVP

4. Core Features (MVP)

4.1 Immersive Scene Builder

   - Web-based 3D viewport
   - First-person camera mode for Phase 1
   - Third-person camera mode as a later enhancement after the first-person loop is working
   - Grid or terrain-based placement
   - Drag-and-drop object library
   - Starter object types: terrain blocks, buildings, roads/paths, doors, triggers, lights, spawn points, NPC placeholders, signs, portals, and points of interest
   - Object transform controls: move, rotate, scale
   - Snap-to-grid and free-placement modes
   - Undo/redo for common editing actions

4.2 Gameplay Interaction Layer

   - Play/test mode inside the browser
   - Basic player movement, jumping, collision, and camera controls
   - Simple object behaviors:
     - NPC placeholder interaction
     - Door open/close
     - Trigger zones
     - Teleport/portal movement
     - Basic waypoint or destination objective
     - Environmental state changes
     - Optional collectible pickup if useful for the demo
   - Lightweight visual feedback for interactions
   - Prototype-friendly preset behavior panel

4.3 Real-Time Preview

   - Immediate scene updates while editing
   - Toggle between edit mode and play mode
   - Basic performance monitoring to catch heavy scenes early
   - Client-side physics and interaction handling where possible to avoid unnecessary backend complexity
   - Web Workers only if needed for expensive scene processing

4.4 Collaboration and Sharing

   - Phase 1: export/import scene JSON or duplicateable local demo data
   - Later phase: shareable project link
   - Optional real-time presence indicators for collaborators
   - Optional user cursors or avatars in edit mode
   - Stretch goal: multiple users editing the same scene simultaneously
   - For the first prototype, asynchronous sharing is acceptable if real-time collaboration slows delivery

4.5 Project Save and Load

   - Save named projects
   - Load and resume previous scenes
   - Store scene data as structured JSON
   - Basic user accounts if project ownership is required
   - IndexedDB local browser storage should be used for the earliest prototype before cloud persistence is added

4.6 Security and Safety Baseline

   - Use managed authentication when accounts are introduced
   - Validate project payloads before saving or loading
   - Avoid arbitrary user-script execution in MVP
   - Use an allowlisted asset library for the prototype
   - Apply rate limits and storage limits before public testing
   - Do not expose admin tools, database keys, or private project data to the client

5. Tech Stack (Recommended)

   Frontend:
   - React + TypeScript
   - Vite or Next.js
   - Three.js via React Three Fiber
   - Drei for common Three.js helpers

   3D and Interaction:
   - Three.js / React Three Fiber for rendering
   - Rapier or Cannon-es for browser physics
   - Zustand for editor/game state
   - Keyboard, pointer-lock, and gamepad support where practical

   UI:
   - Tailwind CSS or the existing project styling system
   - Radix UI or shadcn/ui for accessible controls
   - Lucide icons for toolbar and editor controls

   Persistence:
   - Phase 1: IndexedDB for quick prototype saving; LocalStorage is acceptable only for very small demos
   - Phase 2: Supabase Postgres for cloud projects
   - Scene data stored as JSON with versioned schema

   Authentication:
   - Supabase Auth, Clerk, or Auth.js
   - Defer until cloud saving or private sharing is required

   Collaboration:
   - Phase 1: Share/export scene JSON or read-only share links
   - Phase 2: Supabase Realtime, Liveblocks, Yjs, or Socket.io
   - Use real-time collaboration only after the single-user editing loop feels good

   Backend:
   - Minimal backend for prototype
   - Next.js API routes or Supabase Edge Functions when needed
   - Avoid custom backend services until project persistence, moderation, or multiplayer requires them

   Hosting:
   - Vercel for frontend
   - Supabase for auth, database, and optional realtime
   - Asset files can start in the repo/public directory, then move to object storage later

6. User Flow (MVP)

   - User opens SimLab
   - Starts a new immersive social-world scene from a blank template or starter map
   - Enters the 3D editor
   - Places terrain, buildings, lights, NPC placeholders, doors, portals, and points of interest
   - Adjusts object properties in a side panel
   - Switches into play mode
   - Moves through the scene as a player
   - Tests NPC, environment, and objective interactions
   - Saves the scene locally for the first prototype
   - Shares the scene link or exported prototype with another tester
   - Iterates based on what feels immersive, useful for research, confusing, or broken

7. Phased Build Plan

7.1 Phase 0 - Product Definition and Prototype Constraints

   Goal:
   - Lock the first playable concept and avoid overbuilding infrastructure.

   Deliverables:
   - Confirm first prototype as an open-world/social-world research sandbox
   - Define first scene template as a small explorable district, lab, campus, or test world
   - Use first-person controls first; defer third-person controls until after the shell works
   - Use local save first; defer cloud save until the experience is worth preserving across users
   - Define minimum object library

   Recommended detail level:
   - Lightweight. This should be a short decision pass, not a long planning cycle.

7.2 Phase 1 - Playable Front-End Shell

   Goal:
   - Get something visible, interactive, and testable as quickly as possible.

   Deliverables:
   - Browser-based 3D scene
   - First-person camera and player movement
   - Basic lighting and environment
   - Object placement from a small library
   - Edit mode / play mode toggle
   - Collision and simple physics
   - IndexedDB local save/load
   - NPC placeholders with simple interaction prompts

   Recommended detail level:
   - Detailed enough to build immediately. This is the most important phase for proving the idea.

7.3 Phase 2 - Prototype Gameplay Loop

   Goal:
   - Make the scene feel like a game prototype instead of only a 3D editor.

   Deliverables:
   - NPC placeholder interactions
   - Triggers
   - Doors/portals
   - Waypoints and points of interest
   - Environmental changes based on user action
   - Starter map demonstrating a complete immersive research loop

   Recommended detail level:
   - Moderate. Build preset behaviors before building a complex rule editor.

7.4 Phase 3 - Research Extensions and Device Simulation

   Goal:
   - Introduce research-lab value without blocking the initial playable shell.

   Deliverables:
   - Device simulation panels for future VR, haptics, and biometric inputs
   - Mock haptic feedback events such as pulse, vibration, pressure, and direction
   - Mock biometric or brain-signal input channels that can drive scene state
   - Event logging for research observations
   - Clear separation between simulated device inputs and real hardware integrations

   Recommended detail level:
   - Moderate. Simulate device concepts before integrating real hardware APIs.

7.5 Phase 4 - Cloud Save and Sharing

   Goal:
   - Let users preserve and share prototypes without introducing unnecessary backend complexity.

   Deliverables:
   - Managed auth
   - Cloud project save/load
   - Shareable project links
   - Read-only or duplicate-from-template sharing
   - Basic storage limits
   - Project schema versioning

   Recommended detail level:
   - Moderate. Include security and ownership basics, but avoid marketplace or monetization features.

7.6 Phase 5 - Lightweight Collaboration

   Goal:
   - Test whether collaborative creation improves the experience.

   Deliverables:
   - Presence indicators
   - Optional collaborator cursors or avatars
   - Real-time object updates
   - Conflict handling for simultaneous edits
   - Session permissions

   Recommended detail level:
   - Moderate to high only after Phase 1 and Phase 2 are validated.

7.7 Phase 6 - Public MVP Hardening

   Goal:
   - Prepare for a small external beta.

   Deliverables:
   - Performance budget
   - Error handling
   - Analytics events
   - Basic moderation/reporting for shared projects
   - Rate limits and storage limits
   - Browser/device compatibility pass
   - Security review of auth, project access, and asset loading

   Recommended detail level:
   - High enough for external testers, but still focused on a small beta rather than full-scale launch.

8. Future Roadmap (Post-MVP, Not In Scope Now)

   - Creator marketplace for templates, mechanics, assets, and experiences
   - Multiplayer game sessions with hosted lobbies
   - VR/AR headset interface layer
   - Real haptic suit integrations
   - Neurosity Crown or other brain-computer interface integrations
   - AI-assisted worldbuilding and behavior creation
   - User-generated asset upload pipeline with moderation
   - Native token or funding layer for promising immersive experiences
   - Community voting and prototype grants
   - Monetization through storage tiers, team workspaces, publishing tools, or marketplace revenue share
   - Expansion into education, simulation, training, virtual events, and digital twin experiences

9. Success Metrics (Prototype and MVP)

   Prototype success:
   - A user can create and play a simple immersive world scene in under 10 minutes
   - At least 5 object types can be placed and tested
   - Edit mode and play mode are understandable without documentation
   - Prototype runs at an acceptable frame rate on a standard laptop
   - At least 5 early testers complete a mini social-world or research-lab scene and provide feedback

   MVP success:
   - 50+ registered users within 30 days of launch
   - Average session length greater than 15 minutes
   - At least 100 scenes saved
   - At least 10 shared projects tested by more than one person
   - Zero critical project data loss incidents in first 30 days
   - No critical auth or project-access security issues in first 30 days

10. Open Questions / TBD

   - Confirm whether SimLab is still the working name, or whether the immersive gaming research version should use a new name.
   - Decision: Phase 1 should use first-person controls first, with third-person deferred.
   - Decision: The first target experience should be an open-world/social-world research sandbox, not a puzzle or obstacle course.
   - Decision: Phase 1 should use local saves first, preferably IndexedDB.
   - How important is real-time collaboration for the first proof of concept?
   - What visual style should the starter assets use: low-poly, realistic, sci-fi, fantasy, modern, or neutral prototype blocks?
   - Should users eventually upload custom assets, or should the platform start with a controlled asset library?
   - What export format is needed later: playable web link, scene JSON, GLB/GLTF, or engine export?
   - What moderation rules are needed before public sharing?
   - Which research-device concepts should be mocked first: VR, haptics, biometric signals, brainwave inputs, or adaptive NPC behavior?

11. Recommended Starting Point

   Start with Phase 0 and Phase 1 only.

   The first build should be a playable browser prototype with:
   - One small open-world/social-world starter scene
   - First-person movement
   - A small object palette with terrain, structures, lights, NPC placeholders, portals, and points of interest
   - Drag/drop or click-to-place editing
   - Edit/play toggle
   - IndexedDB local save/load
   - A simple objective such as talk to an NPC placeholder, visit a point of interest, trigger an environmental change, and reach an exit portal

   This gives the project something visible and testable quickly, while keeping backend, security, collaboration, and monetization decisions present but appropriately deferred.

12. Current Product Recommendations

   - Build first-person first. It is the fastest path to an immersive feel and avoids extra animation/camera complexity. Add third-person only after the first-person shell is stable.
   - Treat the initial experience as an open-world/social-world research sandbox, not a traditional puzzle or obstacle game.
   - Use IndexedDB local save for Phase 1. Scene JSON should be small enough for local persistence, and this avoids auth, database setup, and cloud permissions during proof of concept.
   - Mock advanced research hardware before integrating real devices. Haptics, VR, and brainwave-driven mechanics should begin as simulated inputs/events in the UI so the product can test the concept before committing to hardware APIs.
   - Keep security protocols in mind from the start, but only implement the controls that match the current phase. For Phase 1, the main security rule is to avoid arbitrary scripts, untrusted assets, exposed secrets, and unnecessary accounts.
