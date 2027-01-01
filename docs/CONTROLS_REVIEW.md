# Keyboard camera comfort — 1 January 2027

User requested a control usability fix before further phases. No Phase 4 work.

- Third-person camera follows actual travel direction using shortest-arc, frame-rate-independent smoothing. It stays still when idle or blocked.
- Movement uses a separate reference heading, so auto camera rotation cannot curve a held movement key into an unintended circle. This heading starts north and changes on manual camera input.
- Hold Q/E to turn left/right without a mouse. F now interacts; C switches camera, Tab opens phone, Esc pauses/releases mouse lock.
- Drag/touch look and existing optional mouse lock remain available. Manual look has a 1.5-second grace period before auto-follow resumes. Auto-follow is suspended while dragging, in first-person/mouse-lock, and with Reduced motion enabled.
- Settings includes an optional persisted camera-follow preference (default on for older saves). Old Q/E/F forward bindings migrate to W to avoid action conflicts; game/economy data is preserved.
- Existing touch joystick and interaction buttons remain. Controls help is updated in Indonesian and English.

Unit/integration: 96 tests pass, including shortest-arc/frame-rate checks and legacy-save preference compatibility. Full browser regression: 24/24 pass in 4.0 minutes, including touch controls, all three businesses, careers, collision, recovery and cloud fixtures. Two new browser tests verify Q changes movement heading without pointer input; a keyboard-only route reaches a venue, E does not trigger interaction, F interacts, and follow preference survives IndexedDB reload. Lint/typecheck, architecture audit and backend smoke pass. All five production builds pass. Final offline reload/continue passes without backend: boot 2,003 ms, 179 desktop rAF samples median 16.7 ms / p95 17.1 ms, no console errors. This short local desktop smoke is not a handset benchmark; existing mobile performance limitations remain. Screenshot: [keyboard camera](screenshots/keyboard-camera.png).

Physical touchpad/handset ergonomics still need user playtesting; browser automation cannot judge comfort. Manual camera rotation deliberately changes the movement reference; automatic following does not. This avoids unrequested steering but means W follows that reference rather than continuously chasing the animated camera.
