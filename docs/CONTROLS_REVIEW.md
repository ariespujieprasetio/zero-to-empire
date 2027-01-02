Fullscreen controls, 2 January 2027: menu and gameplay toolbar now provide bilingual enter/exit buttons using the real Fullscreen API with navigationUI hide. State follows fullscreenchange, including browser-initiated exit; unsupported/denied requests show feedback. Layout uses dynamic viewport height, wrapping toolbar and touch safe-area spacing. Fullscreen requires a user tap and browser support; Android system bars may reappear on system gestures. No orientation lock or automatic re-entry. Test coverage includes real Chrome enter/exit, unavailable/denied requests and existing mobile-touch regression. Physical Infinix verification remains pending after deployment. Reference: https://developer.mozilla.org/en-US/docs/Web/API/Element/requestFullscreen.

Touch joystick visual feedback, 2 January 2027: extracted a dedicated Joystick component with direct CSS-transform thumb updates, bounded 32px visual travel and unchanged movement response. Release, cancellation, lost pointer capture, window blur and unmount clear input; only the owning pointer controls the stick. Chrome mobile-emulation regression verifies forward/side/diagonal feedback, return to centre, touch cancellation, camera, interaction and settings. Physical Infinix GT 30 Pro confirmation remains pending after deployment.

Keyboard direction fix verified, 2 January 2027: 21 frontend tests and all three camera-control browser scenarios pass, including D-to-W movement after auto-follow. Root typecheck/lint and all five workspace production builds pass. Full gameplay suite was not rerun for this focused correction. Hosted deployment remains to be updated via commit/push.

# Camera-relative keyboard correction - 2 January 2027

Walking now samples the current camera heading when the keyboard movement combination changes, including release/repress and lateral-to-forward transitions. Holding the same direction keeps a stable reference to avoid auto-follow feedback loops. Thus D then W advances along the newly followed camera heading. Manual look, Q/E, first-person, touch and vehicle steering retain their existing controls. No save migration. Earlier movement-reference descriptions below describe the previous implementation.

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
