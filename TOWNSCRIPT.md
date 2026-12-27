# TownScript 2 — complete language course

A declarative, line-based language for TownEngine. No JavaScript, Python, eval, arbitrary commands or downloaded assets. One command per line. Indentation is optional. Comments start with // or ;. Quote strings containing spaces; use key="quoted value" for options. Color hex uses #RRGGBB (not a comment). Times are seconds, angles degrees, 3D positions x,y,z without spaces; facing +z is yaw 0.

## Quick start
Open TownEngine, choose **Create**, paste a script, then **Build & prepare** or **Build & render**. The compiler validates automatically. Narration is generated on demand; no separate voice command is required. The script source can be downloaded as .town. Compilation makes normal editable scene JSON, so all editor and MCP functions still work. Once compiled, revision conflicts protect saved work. Visual edits do not automatically rewrite the original .town source.

Example:
```townscript
TownScript 1
project the-rule "The midnight rule"
voice am_michael backend=kokoro speed=1.03 lang=en-us
captions on highlight=#ffdd68
cast main leo shirt=#428de1
scene opening forest day 6
  narrate "In this town, nobody was allowed to touch the golden key."
  actor hero main -0.6,0,0 yaw=10 idle=idle
  actor guard guard 1,0,-0.4 yaw=-15
  act hero 0 2 talk
  act hero 2 5 point
  face hero 2 6 worried
  hold guard 0 6 key
  camera 0 1.5 medium pull hero angle=0 why="Hook"
  camera 1.5 6 player orbit hero,guard angle=0 why="Reveal the rule"
  sfx birds 0 0.12 6
  sfx sparkle 2 0.3
  effect 3 4 sticker actor=hero text="?"
end
```

## Lesson 1 — your first animated story
Paste this exactly in Create and click Build & prepare:
```townscript
TownScript 2
project hello "Hello town"
voice model=kokoro-fast preset=af_heart speed=1
scene intro place=forest mood=day duration=7
  actor lead preset=aspen at=center
  narrate "In this town, every day began with a little adventure."
  act lead from=0 to=6 action=wave
  shot 0 7 size=full move=push focus=lead
  sfx birds at=0 volume=.15 duration=7
end
```
- Project ID is a unique filename; Title is what you see in Studio.
- Actor ID is your local reference, not the preset. Here `lead` uses the `aspen` character.
- A seven-second scene has times 0 through 7. The next scene starts again at zero.
- Voice is automatic: Kokoro Fast downloads once; choose Audio to change it.
- Press Play to hear the same mix that will appear in the export.

## Lesson 2 — direct actors and cameras
Use named anchors or exact coordinates. Positive z faces the default camera. Keep actors near center.
```townscript
actor hero preset=aspen at=-1,0,0 yaw=10
actor pal preset=rina at=1,0,0 yaw=-15
walk hero 0 2 -0.5,0,0
act hero from=2 to=4 action=give
hold hero from=2 to=4 prop=letter
face pal from=2 to=4 face=surprised
shot 0 2 size=full move=track focus=hero
shot 2 4 size=medium move=push focus=hero,pal
```
This is a fragment for a four-second scene, not a complete program. Shots cover the whole scene. Actor actions cannot overlap. Face and prop tracks can overlap actions. Use walk/run for paired movement and animation, move/turn for individual keys.

## Lesson 3 — sound
`voice model=kokoro-fast preset=am_michael speed=1.03` (default automatic local voice)
`voice model=kokoro-studio preset=af_heart speed=1` (full precision, larger model)
`voice model=silent` (no narration; effects remain)
`voice model=external` (use your own authorized audio file imported via Audio)
Add a sound at the scene-local time: `sfx chime at=1.5 volume=.2`. Ambience: `sfx rain at=0 volume=.12 duration=8`. Keep effects gentle (0.1–0.35).
Narration should be short: roughly 2–2.5 words per second. If speech does not fit, lengthen the scene or shorten the line. Captions use estimated word timing, not phoneme alignment.

## V2 named syntax (recommended)
```
scene ID place=PLACE mood=MOOD duration=SECONDS
actor ID preset=CAST at=ANCHOR_OR_X,Y,Z yaw=0 idle=idle
voice model=kokoro-fast preset=am_michael speed=1.03 lang=en-us
act ID from=START to=END action=ACTION
face ID from=START to=END face=EXPRESSION
hold ID from=START to=END prop=PROP
shot START END size=SIZE move=MOVE focus=ID[,ID] angle=0
camera from=START to=END size=SIZE move=MOVE focus=ID
walk ID START END POSITION
run ID START END POSITION
move ID at=TIME to=POSITION
turn ID at=TIME to=DEGREES
sfx NAME at=TIME volume=.3 duration=SECONDS
```
Aliases: narration/say = narrate; animate = act; shot = camera. Camera move aliases static=hold, dolly/zoom=push, pan=orbit, follow=track. Old positional syntax stays supported.

## Full grammar (backwards compatible V1 commands)
Top-level commands:
| Command | Meaning |
|---|---|
| TownScript 1 | Language version, optional header |
| project ID "Title" | Required project header, max 64 safe ID characters |
| cast ID PRESET [key=value ...] | Define custom original cast profile from catalog. Fields: name, skin, shirt, pants, hair, hairStyle, outfit, face, accessory (none/glasses), scale .6–1.7 |
| voice VOICE [backend=kokoro speed=1.03 lang=en-us] | Neural narration settings; en-us/en-gb; backend external/silent if using own audio/no audio |
| captions on/off [highlight=#ffdd68 y=.74 size=.066 uppercase=true] | On-screen caption settings |
| audio FILENAME START VOLUME | User-provided asset in assets/; global start, volume 0–2 |
| word "word" START END | Optional exact global word timings. If none supplied, script captions use estimates and are regenerated by voice pipeline. |
| scene ID PLACE MOOD DURATION | Open scene. Duration .25–180s; total max 300s. |
| end | Close current scene. Required. |

Inside each scene (times are scene-local):
| Command | Meaning |
|---|---|
| narrate "Text" | Voiceover line for scene |
| actor ID CHARACTER POSITION [yaw=0 idle=idle] | Stage actor referencing cast preset or custom profile; use named anchor or x,y,z |
| move ACTOR TIME POSITION | Position keyframe (interpolates from prior); combine with act walk/run |
| turn ACTOR TIME YAW | Yaw keyframe (interpolates) |
| act ACTOR START END ACTION | Animation interval |
| face ACTOR START END FACE | Expression interval |
| hold ACTOR START END PROP | Handheld prop interval |
| camera START END SIZE MOVE FOCUS [angle=0 why="..."] | Focus comma-separated actor IDs or none. Optional eye,eyeEnd,lookAt,lookAtEnd,fov. Shots must cover the entire scene without overlaps. If missing, auto shot generated. |
| prop PROP POSITION [start=0 end=6 scale=1 yaw=0 color=#ffffff] | Set dressing |
| effect START END TYPE [actor=ID at=x,y,z text="!" color=#ffdd68] | Visual effect |
| sfx NAME START VOLUME [DURATION] | Built-in sound effect or ambience, volume 0–1. Optional duration seconds. |

Ranges in actions, faces, holds may not overlap for the same actor/track. Script compiler sorts intervals and motion keys. A quoted string can contain JSON-style escapes. Use simple IDs (letters, digits, underscores, hyphens). Coordinates and key options must be single tokens. 
The complete live catalog is available from MCP town_catalog. See examples/first-town.town for a 3-scene story, tiny.town for a beginner project and mannequin.town for a gray rig preview.

## Assets (3.0)
- Sets: street, cafe, home, school, park, shop, station, bedroom, plaza, hospital, bakery, cinema, warehouse, beach, forest, playground, library, diner, farm, rooftop, arcade, office, busstop, gym, kitchen, museum, airport, snowtown, mountain, carnival, police, studio.
- Cast: milo, june, eli, ava, cook, elder, guard, kid, leo, zara, finn, maya, noa, luma, baker, doctor, nurse, mister, mayor, mechanic, athlete, artist, courier, explorer, astronaut, coach, grandma, grandpa, snowkid, farmer, barista, detective, musician, teacher, firefighter, surfer, blank, aspen, rina, dexter, hana, solana, nico, sage, poppy, librarian, driver, detective2, pilot, chef2, gamer, student, scientist, skater, tourist, conductor, dancer.
- Actions: idle, walk, run, talk, wave, point, shrug, shock, laugh, cry, sit, dance, jump, work, eat, phone, cheer, sleep, fall, think, give, hold, sweep, nod, facepalm, lookaround.
- Expressions: neutral, smile, grin, laugh, happy, smug, side_eye, bored, worried, sad, cry, angry, furious, shocked, scared, surprised, suspicious, determined, nervous, sleepy, evil, confused, embarrassed, love, dead, blink.
- Prop types: phone, coffee, letter, box, book, bag, burger, broom, gift, key, lantern, coin, backpack, pizza, ball, umbrella, camera, flower, parcel, clipboard, trophy, flashlight, basket, shopping_cart.
- Camera: player, wide, full, medium, close, insert, drone. Moves: hold, push, pull, orbit, track, crane.
- Moods: day, golden, blue, night, warm, cold, danger.
- Effects: flash, shake, sticker, spark, tint, vanish.
- Sounds: pop, whoosh, impact, footstep, door, bell, clock, sparkle, cash, phone, button, splash, wind, rain, birds, crowd, traffic, room, heartbeat, alarm, paper, clap, jump, laugh_sting, error, success, soft_click, knock, zipper, page_turn, wood_step, cloth, water_drop, chime, soft_thud, bus_pass, snow_step, camera_shutter.

## Teach an AI
Give AI this file, examples/first-town.town and the supplied skill's story/directing/camera guidance. Request only valid TownScript, no Markdown fences if piping to a file. Ask it to narrate first, keep lines short enough to fit scene durations, use one hero and 1–2 partners, purposefully stage extras, establish a place with wide player-camera angles, and reserve close-ups for story turns.

In OpenCode:
```
Call town_script_reference and town_catalog. Write a complete original 20-second story as TownScript 2. Compile with town_compile_script(save=false); correct errors. Save under a new ID. Narration is prepared automatically when you call town_render. Ask me to approve before the final render. Use town_render and town_job_status for MP4.
```
 
## CLI
```bash
npm run compile -- examples/first-town.town
node src/cli.mjs render lost-ticket draft
npm run script-render -- examples/first-town.town preview
```
script-render creates a new project ID; it will not overwrite existing projects without a revision-aware save. Use voice backend=silent or external for no-auto-synthesis. No manual voice setup is needed for Kokoro Fast/Studio; first use downloads the model and npm runtime. The video is saved in outputs/. For an already saved ID use the voice and render commands instead.
