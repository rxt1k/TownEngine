# TownEngine 1.0
A local procedural 3D animation studio with an MCP control surface for generating original, editable short-form town stories. Designed around the supplied In This Town production skill, with original block-style characters and environments.

**Start:** Node.js 22+, Chrome/Chromium/Edge and FFmpeg/FFprobe, then `npm start` and open http://127.0.0.1:4173. See CONNECT_MCP.md for detailed Windows/OpenCode setup.

## Included
- 8 original procedural locations: street, cafe, home, school, park, shop, station, bedroom.
- 8 reusable cast presets, 8 hair styles, 7 outfits, editable colors and scale, 26 actions and 26 expressions, 12 handheld/set props.
- Articulated deterministic time-based posing, face expression and basic speaking animation, motion/yaw tracks, camera presets/moves, lighting moods, effects.
- WebGL2 instanced rendering with directional shadows, editable local scene/project JSON, viewport and timeline, local background MP4 jobs, captions, placeholder speech and external audio tracks.
- MCP JSON-RPC stdio tools; no npm install needed. OpenCode is separate.
- Original demo project; review images, quality metrics and snapshots produced by the renderer.
- Supplied MIT-licensed workflow documents in reference-skill; no third-party example videos or game assets included.

## Files
web/ browser rendering and studio; src/ project validation, server, MCP, audio and export; projects/ editable projects; examples/ demo; assets/ audio; outputs/ render jobs; CONNECT_MCP.md setup; TOOLS.md AI workflow.
 
## V1 limitations
The original procedural stylized assets are not Roblox catalog avatars, licensed commercial 3D rigs, or realistic scanned environments. This is a purpose-built engine, not a general mesh editor: adding new sets/props requires editing source. Preview and final render need local Chrome/WebGL2 and FFmpeg. Local synthetic speech is basic and word timings are approximate; exact aligned words and authorized recorded speech can be imported. The timeline edits through inspector and JSON, not a full drag/drop nonlinear editor. No built-in AI model, video-generation service or cloud account. OpenCode integration is configured, not verified against an actual local OpenCode installation here. Rendering speed and quality depend on hardware and choreography; review every shot.
