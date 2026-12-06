# Shadow Agent

A stealth shooter for phone and PC: hack the vault, steal the documents, reach extraction.
Plain HTML + canvas + three.js, no build step. Open `index.html`.

## v2 upgrade

Install: copy the five new files into `js/`, put `apply_upgrade.py` next to `index.html`, run `python3 apply_upgrade.py`.
It edits 5 existing files in small, checked steps and keeps `.bak` copies.

### Controls (new)
| Key | Phone button | Action |
|---|---|---|
| R | running man | **Shadow Dash**: short burst, no damage while it lasts |
| C | hologram | **Hologram Decoy**: makes noise, pulls guards away, jams their radio |
| V | hourglass | **Focus Time**: slows everyone except you |
| G | bomb | **Frag grenade**: explodes after ~0.75s, hurts guards (and you, a little) |
| Shift | half-tilt the stick | **Sneak**: silent footsteps |

Skills are bought with credits in **Main menu -> Skills** (Dash is free at level 1).
Passives: Nano Repair, Scavenger, Light Feet, Second Wind.
Four new mission upgrade cards: Overcharge, Frag pack, Kinetic armor, Nano swarm.

### Characters
New: **Sora** (dash 30% faster), **Jett** (+15% damage), **Echo** (longer decoys), **Aegis** (more health + longer dash safety).
New hair styles: **Bun**, **Long**.

### AI
- Squad radio: one guard spotting you wakes up the neighbours; guards that lost you are told where you are (decoy jams this).
- Flanking: every second alerted guard walks round to your side. Red arrows at the screen edge show guards you can't see.
- Strafing, taking cover when badly hurt, predictive aim (leads a moving target; scales with level and difficulty).
- Search patterns: guards check several spots in a room, not just one.
- Bodies: a guard that sees a dead guard starts a search and warns the others. Silent takedowns leave bodies too.
- Footsteps: running is loud, walking is quiet, sneaking is silent.
- New guards: **Grenadier** (orange vest, red danger circle), **Medic** (white pack, heals mates; kill it first). Shield guards now carry a visible shield.
- Bosses: charge attack (watch for the white flash) and call backup at 66% and 33% health.

### Graphics
- 3D: flashlight shadows (High), lamp fixtures with floor glow and light shafts, glowing wall strips, red alarm lighting while guards are alerted,
  dust / rain / snow per location, sparks and hit effects (they were invisible in 3D before), explosions, grenades, corpses, blood and scorch marks,
  hologram decoy, gear on special guards. 2D view gets the same effects.
- HUD: damage-direction arcs, objective compass, hit markers, low-health pulse, skill bar.
- Pause menu -> **Graphics: High / Medium / Low**. Phones default to Medium (no shadows); desktops to High.
  The game lowers it automatically if the frame rate drops.

### Files
`core2.js` shared systems (events, particles, decals, grenades, explosions) | `skills.js` skills + menu | `ai2.js` guards |
`gfx.js` graphics + HUD | `lang2.js` Tamil / Hindi for all new text.

### Tuning
Numbers live at the top of each file: skill tables (`TB` in skills.js), guard accuracy and radio range (ai2.js), grenade radius/damage (core2.js).
