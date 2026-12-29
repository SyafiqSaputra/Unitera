# UNITERA — Project Knowledge

Status: reconstructed baseline from prior project discussions; verify against original PRD before implementation. This is not an audit of existing code.

## Product concept
UNITERA is an internal corporate team-building event platform combining individual registration, event operations, team formation and physical challenges. Planning targets: 200 employees, 40 cross-department teams, five participants per team. These are event planning targets, not necessarily hard-coded system limits.

## Established requirements
- Public event information and individual registration with validation.
- Admin manages registration, manual approval and waitlist, search and export.
- Participants log in and receive a personal QR event pass; eligibility for check-in must be validated server-side.
- Admin forms cross-department teams before the event.
- Event schedule and team information are available to participants.
- QR check-in, physical mission rotations, judge draft/final scoring, automatic leaderboard, live display, reports and archive.

## Missions
| Mission | Maximum points |
|---|---:|
| Mind Maze | 100 |
| Build Lab | 100 |
| Brain Blitz | 100 |
| Strategy Room | 100 |
| Total | 400 |

Detailed rules, rubrics, tie-breakers, rotation timing and exceptions require verification. The application supports physical games rather than assuming games are played inside the browser.

## User flows
Participant: event information -> individual registration -> validation -> approval/waitlist -> login and QR pass -> team and schedule -> check-in -> mission rotations -> results.
Admin: configure/publish event -> review registrations -> approve/waitlist -> form teams -> manage schedule -> oversee check-in and scoring -> publish results -> export/archive.
Judge: authorized access -> assigned mission/team -> draft score -> final score -> leaderboard update. Exact permissions and correction workflow require approval.

## Technology stack
Next.js, TypeScript, Tailwind CSS, shadcn/ui, PostgreSQL, Supabase (database/auth/storage), Recharts, Zod, Playwright, Git/GitHub and Vercel. One Next.js application, not separate frontend and backend projects. Package versions and package manager must be verified before installation.

## Proposed architecture (not implemented)
Browser -> Next.js routes/components -> server-side authorization and validation -> domain services -> Supabase/PostgreSQL. Candidate domains: events, registration, participant profiles, teams, check-ins, missions, scoring, leaderboard and audit. Exact routes, schema, foreign keys, constraints and RLS policies are M2 design work. Never expose service-role credentials to the browser. Enforce authorization on the server/database, not just UI. Prevent duplicate registrations/check-ins/scoring using database constraints and transactional logic as appropriate. QR tokens should be opaque and avoid personal data; token lifecycle and replay policy need approval. Leaderboard should derive from eligible finalized scores; tie policy remains open.

## UI/UX direction
Premium, modern, animated, distinctive identity; avoid generic AI-looking interfaces. Responsive participant and admin experiences, meaningful motion, accessible controls, reduced-motion support, loading/empty/error states. Exact palette, typography and visual assets need verification against approved mockups. Use ui-ux-pro-max if available in the development environment.

## Development roadmap (proposed)
- M0: context, repository rules, requirements audit, initial documentation commit.
- M1: framework scaffold, tooling, layout, design system.
- M2: database schema, migrations, RLS, validation, seed data.
- M3: authentication, session and role authorization.
- M4: landing page, registration and confirmation.
- M5: participant dashboard, QR pass, schedule.
- M6: admin registration management, check-in, export and audit.
- M7: team management and assignment.
- M8: mission operations, judge scoring, leaderboard and live display.
- M9: integration, UI refinement and accessibility.
- M10: unit/integration/E2E/security/concurrency testing and event rehearsal.
- M11: deployment, monitoring, backups and recovery.

## Open decisions / blockers
Original full PRD and mockups have not been recovered verbatim. Confirm event storyline, registration fields, eligibility, auth method, approval/waitlist rules, QR issuance and check-in rules, team assignment constraints, judge permissions, mission rubrics, score corrections, ties, schedule, privacy/retention, expected concurrency and deployment settings. Do not silently invent these. No repository source files have been inspected; implementation state is unknown beyond user-reported initial Git setup.

## Working agreement
Plan -> approval -> implement -> test -> review -> commit -> update progress. Keep changes scoped, distinguish confirmed decisions from proposals, avoid secrets, document commands and test results. No framework installation or feature coding during M0 until the plan is approved.
