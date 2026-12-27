# TownEngine 2.0

A local animation engine with three production workflows: Visual Studio, OpenCode MCP, and TownScript. An original block-character story-production toolkit guided by the supplied In This Town skill. No Roblox catalog assets, original channel voices, or copyrighted game sounds are bundled.

## Start
Extract, install Node.js 22+, Chrome/Edge/Chromium and FFmpeg/FFprobe, then `npm start` and open http://127.0.0.1:4173.
Windows shortcut: start-windows.bat.
For natural neural narration, install Python 3.11 and run **setup-voice-windows.bat** once (or python setup_voice.py). It installs Kokoro ONNX dependencies and model files from the official release. The download is large; it is not inside this ZIP. After setup, voice synthesis is local; no paid API needed. If unavailable, import authorized narration or render without it. Flite/SAPI remain optional legacy modes, never implicit.

## New in V2
- TownScript 1.0 compiler, editable script workspace, validate/compile/render buttons, downloadable .town source, CLI and MCP tools.
- 36 original cast presets, 18 hairstyles, 17 outfits, blocky six-part proportions, simple readable faces, custom colors and clothing details.
- 20 distinct sets, 24 props, 26 action types, 26 expressions and 7 lighting moods.
- 26 original synthesized effects/ambience cues; timed audio mixing, audio import, sound audition and synchronized preview.
- Natural Kokoro ONNX voice workflow, voice/speed settings and scene-duration guard. No default robotic TTS. Exact word timestamps can be imported; automatic alignment remains approximate.
- Direct Download MP4 action in completed render jobs, alongside review stills and QA metrics.

## Files
TOWNSCRIPT.md language guide, CONNECT_MCP.md setup, TOOLS.md director workflow; examples/first-town.town; src/ compiler, backend and render; web/ editor and renderer; reference-skill/ supplied MIT-licensed workflow; assets/ imported audio; outputs/ videos.

## Notes
The procedural 3D assets are intentionally original and inspired by block-toy animation in general, not exact Roblox avatars or another creator's designs. No mesh/model importer in this version. SFX are short procedural effects instead of commercial game recordings. Voice model and OpenCode are separately installed. Neural generation is English-focused; speech tracking is estimated unless you supply aligned timestamps. Visual edits don't round-trip to TownScript. Full-resolution render speed depends on your hardware; use preview and review a scene first.

The included demo project already has a Kokoro-generated narration MP3 and six sound cues; play it immediately after launch even before downloading the separate neural model.
