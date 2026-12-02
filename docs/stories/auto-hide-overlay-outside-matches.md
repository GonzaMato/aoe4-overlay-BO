# Automatically hide the build-order overlay outside matches

As an AoE4 player, I want the build-order overlay to appear when a match starts and hide when I return to the menu, so I can use the game menus without toggling the overlay by hand.

## Acceptance criteria

1. **Start in the menu.** With AoE4 in the foreground and the companion app running, the build-order overlay stays hidden in the main menu, a lobby, and the loading screen.
2. **Enter a match.** Once the in-match resource HUD is visible, the overlay appears automatically. This works with automatic setup and auto-advance turned off, without calibrating the villager counters.
3. **Return to the menu.** After leaving a match, the overlay hides automatically while AoE4 still has focus. One missed HUD check during a match does not hide the overlay or cause it to flicker.
4. **Keep manual control.** The show/hide hotkey can still hide and reveal the overlay during a match. A fresh HUD reading or switching away and back to the same match does not undo a manual hide. The app's preview and move controls can still display the overlay outside a match when explicitly opened.
5. **Keep background work small.** Check for the match only while AoE4 is in the foreground. Reuse the existing HUD result when automatic setup is running. With it off, check only the screen area needed to detect the resource icons and skip OCR for visibility.

## First verification

On Windows, turn off automatic setup and auto-advance. Starting at the AoE4 main menu, enter a skirmish and then return to the menu without switching apps. Verify that the overlay is hidden in the menu and loading screen, appears in the match, and hides again once you leave. Repeat with automatic setup enabled and verify that visibility uses its existing capture cycle. Record the time to show and hide and compare the overlay process's CPU use in the menu with the current build.

The current overlay checks foreground focus for normal visibility. The existing HUD detector recognizes the resource icons, while automatic setup also reads counters and text. Verify the detection delay and CPU cost on a live game before setting performance targets. [Overlay visibility](../../src/routes/overlay/+page.svelte) · [HUD detection](../../src-tauri/src/setup.rs)
