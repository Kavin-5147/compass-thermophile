# G1062 — Azimuth Thermopile

Single-screen 2D HTML5 Canvas platformer set across cartographer sea charts. Operate brass azimuth-needle thermopile rigs, harvest heat gradients, power auxiliary door relays from cooling embers, and toggle between **High-Friction** and **Zero-Friction** states before shifting declination storms seal later charts.

## Controls

| Action | Keyboard | Pointer / UI |
| --- | --- | --- |
| Move | `A` / `D` or `←` / `→` | — |
| Jump | `W` / `↑` / `Space` | — |
| Friction State | `F` / `Shift` | **HIGH-FRICTION / ZERO-FRICTION** button |
| Pulse Ember (Harvest / Relay) | `E` | Click a thermopile rig or door relay |
| Retry / Reset Chart | `R` | **Retry Chart** button |

## Level 1 Verification Log (`Calm Anchorage`)

Verified from a fresh load (`chartIndex = 0`, `stormActive = false`, `runElapsed = 0.0s`):

| Step | Input | Observed Result |
| --- | --- | --- |
| First hint | Fresh load → click **Start Voyage** | `"Harvest heat here"` floating badge renders above Rig 1 `(235, 382)`; `TIME` counts up from `0.0s` (no storm countdown); `DOORS` shows `0 / 1`. |
| Incorrect action (near miss) | Click empty chart space `(295, 356)` outside the 48px rig radius | No charge harvested (`THERMAL` remains `0%`), rig stays `idle`, hint remains visible. |
| First harvest | Move to Rig 1 `(235, 382)` and press `E` / click rig | Rig switches to `selected` (gold halo), `"Harvest heat here"` hint disappears, thermal charge increases (`+15` per pulse / continuous `tempDiff` integration). |
| Restart (`R` / Retry) | Press `R` (or click **Retry Chart**) | Chart resets cleanly: player returns to spawn `(80, 420)`, `thermal = 0%`, all rigs & doors return to `idle`, `firstHarvestDone = false`, `runElapsed = 0.0s`. |
| Complete winning sequence | Harvest `>= 60` thermal from Rig 1 → move to Door 1 relay `(715, 248)` → move to Exit beacon `(882, 158)` | `60` charge spent **once** (`door.spent = true`), Door 1 opens (`DOORS: 1 / 1`), exit beacon lights teal, overlay shows `"Calm Anchorage Cleared"` with elapsed time frozen and **Next Chart** button. |

No blockers found in Level 1 before proceeding to Level 2.

## L1 + L2 Regression Results

| Check | Result |
| --- | --- |
| `node --check G1062/game.js` | PASS (0 syntax errors) |
| Pointer boundary clamping (`TL`, `BR`, out-of-bounds) | PASS (`0,0`, `960,540`, `0,540`) |
| L1 → L2 sequence (`stormActive`: `false` → `true`) | PASS |
| Storm timeout failure condition | PASS (`mode = "lost"`, exact reason shown) |
| Three consecutive restarts on L2 | PASS (thermal `0`, doors `0`, chart stays `1`) |
| Single `requestAnimationFrame` loop | PASS (1 boot call + 1 recursive `tick` call) |
| Live Chrome DevTools console check | UNRUN (`DevToolsActivePort` not found in local Chrome) |
