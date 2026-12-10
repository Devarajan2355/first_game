# Shadow Agent

A stealth shooter for phone and PC: hack the vault, steal the documents, reach extraction.
Plain HTML + canvas + three.js, no build step. Open `index.html`.

## v2 upgrade

Install: copy the fifteen new files into `js/`, put `apply_upgrade.py` next to `index.html`, run `python3 apply_upgrade.py`.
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

### Weapons, achievements, minimap, aim assist
- Armory: **Heavy Revolver**, **Marksman Rifle**, **Silent Sniper**.
- Achievements (+100 credits): **Demolition** (3 explosion kills), **Whisper** (finish without loud noise: no unsilenced shots, no running, no grenades), **Toolkit** (use all four skills in one mission).
- Minimap shows bodies, your decoy, live grenades, medics (green) and grenadiers (orange).
- Aim assist (default on for touch screens): while FIRE is held you turn gently toward a guard in front of you. Pause menu -> Aim assist.

### Heat, barrels, barks, career (batch 3)
- **Heat** (bar at the top of the screen): rises while guards hunt you, with unsilenced shots, explosions, found bodies and camera/laser/sniper alarms; falls after 3 quiet seconds.
  33 = every calm guard searches where you were, 66 = two reinforcements, 100 = lockdown (everyone alerted + two fast Hunters).
  Finish with heat never above 25: +300 score and the **Ice Cold** achievement.
- **Explosive barrels**: shoot one and it explodes; barrels near each other chain-react. Guards' bullets and grenades set them off too (weaker). Counts for Demolition.
- **Barks**: guards shout "Intruder!", "Where did he go?", "Man down!" over their heads.
- **Career** (main menu): XP, 7 ranks (Recruit ... Legend), lifetime stats. Each rank-up pays 200 credits.
- Pause menu -> **Touch buttons: Small / Medium / Large** (phones).

### Graphics 2 (`gfx2.js`)
- **Post-processing** (Medium + High): bloom (lamps, lasers, sparks, explosions, barrels, objective markers glow), 4x anti-aliasing on High (the original renderer had none),
  a colour grade per location (India warm, USA cool, Ukraine icy), filmic tone curve, soft vignette, film grain.
  Screen effects: radial blur on dash, red edges + colour split when hurt, desaturation at low health, blue tint in Focus Time, red tint during alarms.
- **Adaptive resolution**: if the frame rate drops, the 3D buffer shrinks (down to 60%) before the quality level is lowered.
- **Safety**: at start-up it checks the GPU supports float render targets and that colours come out right; if not, or if a shader fails to compile, post-processing turns itself off and the game looks as before.
  Pause menu -> **Post effects: On/Off** switches it by hand. Low quality never uses it.
- **Textures** (built once per mission): panelled walls with rivets and vents, planked crates, hazard-striped vault doors, floor with baked shading along walls, dirt, cracks, and markings at the terminal, vault and extraction zone.
- **Effects**: glowing bullet tracers (also in 2D), footstep dust, red ground glow under alerted guards, halos on the terminal / document / extraction, dash field-of-view kick, light camera bob.
- **Menus**: gradient panels and glowing buttons.

### Landscape interface (`ui2.js`, plus `display.js` which was already in your repo but never loaded)
- Main menu in three columns: **Missions** (tutorial, locations, daily) | **Profile** (armory, characters, wardrobe, skills, career) | **Options** (difficulty, language).
- Pause menu, Skills and Armory are grids; quiz answers are 2x2; the mission result screen has the text on the left and the buttons on the right.
- Phone: the action buttons sit on two arcs around FIRE (nothing overlaps, all within thumb reach). Phone notches are respected.
- `display.js` adds the full-screen button, the landscape lock and the "rotate your phone" screen.

### School-spy theme (`school.js`)
- The heroine is a student spy at Shirogane Academy; the guards are students of the rival Umbra Academy. Uniforms in 3D (collar or lapels, ribbon or tie, pleated skirt, hair bow, bag, earpiece, red Umbra armband) and in the top-down view.
- **Knockout mode** (default): defeated students are knocked out, not killed - no blood, star sparks, little stars over the ones lying down. Pause menu -> Knockout mode.

### Wardrobe (`custom.js`, main menu -> Wardrobe)
Turning 3D preview. Uniform (Sailor, Blazer, Spy suit 400, Tactical vest 600), skirt colour (8), socks, shoes, glasses (Round, Shades, Visor), headwear (Headband, Beret, Cap, Headset),
bag (Satchel, Backpack, Briefcase), weapon skin (Pink, Gold, White) and half mask. Free items are always available, the rest cost credits. Saved automatically.

### Military base (`base.js`)
Every room has a role from a stable hash (barracks, armory, command, motor pool, mess hall, comms, vault): bunks, lockers, weapon racks, crates, sandbags, a jeep, drums, tables, screens, server racks and a radar dish along the walls,
a sign on each room's north wall and painted stencils on the floor. Decoration only - collisions, guards and pathfinding are untouched. Low graphics quality skips the 3D props.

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
`gfx.js` graphics + HUD | `extras.js` weapons, achievements, minimap, aim assist | `heat.js` alert levels | `world2.js` barrels + barks | `career.js` ranks + touch size | `gfx2.js` post-processing, textures, effects | `ui2.js` landscape interface | `school.js` school theme + wardrobe model | `custom.js` wardrobe screen | `base.js` military base | `lang2.js` / `lang3.js` Tamil / Hindi for all new text.

### Tuning
Numbers live at the top of each file: skill tables (`TB` in skills.js), guard accuracy and radio range (ai2.js), grenade radius/damage (core2.js).
