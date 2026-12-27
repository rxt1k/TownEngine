# TownEngine 3.0 — Monochrome Studio

Original block-style 3D animation production engine with three creation workflows: TownScript, visual Studio and OpenCode MCP.

## Start
Extract the ZIP. Required: Node.js 22+ with npm, Chrome/Edge/Chromium with WebGL2, FFmpeg and FFprobe on PATH. Run **start-windows.bat** (Windows), or run `npm start` and open http://127.0.0.1:4173.
No manual Python setup is required for the default Kokoro Fast voice. The first use automatically installs the neural npm runtime and downloads the model from its official repository, so internet, disk space and patience are required once. Studio uses a larger full-precision variant. Python voice is optional for an existing V2 installation. Nothing falls back to robotic speech automatically. On the first launch the bundled demo uses its already rendered original narration MP3, without downloading a model.

## Three steps
1. **Create**: choose an example or paste TownScript. Build & prepare compiles, saves and creates the preview mix. Build & render queues an MP4.
2. **Play**: automatically prepares the same mix as export if needed. Audio offers model/voice selection, audition, track volume and import; Studio edits scene/cast/camera properties.
3. **Render**: choose quality, then open Exports and Download MP4 when complete.

## Changes in V3
- Minimal black/white workspace, larger portrait preview, transport, scrubber, waveform, timeline and focused panels.
- Automatic neural narrator, Fast/Studio model selection, independently selected voices, real WAV audition and shared preview/export mix. Conservative gain, low-pass/high-pass filtering and gentle limiter reduce synthetic buzz and clipping. Original procedural effects, not commercial sound samples.
- 57 original character presets, including gray mannequin, 24 hair styles, 21 outfits, 32 locations, and 38 original procedural SFX. Original shapes/wardrobe rather than exact proprietary game avatars.
- TownScript 2 named commands, old syntax support, walk/run convenience, better errors, beginner examples and AI prompt.
- MCP catalog, compiler, narration options, audio prep, rendering and jobs. See CONNECT_MCP.md.

## Files
- TOWNSCRIPT.md: beginner lessons and full grammar.
- TOWNSCRIPT_AI.md: copyable AI director instructions.
- CONNECT_MCP.md: OpenCode configuration.
- examples/: Lost Ticket, tiny story, monochrome mannequin.
- reference-skill/: supplied MIT creative workflow.
- assets/: imported audio; outputs/: MP4 and mix.
- NOT_TESTED.md: V3 verification status.

## Limits
This is a source-level upgrade, not a production-certified editor. Audio alignments are estimated and the voice can fail if downloads, npm, ffmpeg or network access fail. The model is not included in the ZIP. Asset appearances are procedural; no original Roblox assets or referenced video material are included. Visual edits don't round-trip to TownScript. Models are English-focused. Preview and rendering speed depend on hardware. This version has not been runtime-tested at the user's request.
