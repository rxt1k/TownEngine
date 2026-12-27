# TownEngine 3: OpenCode and MCP

## 1. Start the engine
Install Node.js 22+ (with npm), Chrome/Edge/Chromium and FFmpeg/FFprobe. Extract TownEngine, launch start-windows.bat or run npm start in that folder. Open http://127.0.0.1:4173. Press Play in the preloaded demo. New neural audio is downloaded automatically on the first build/play/render.

## 2. Connect OpenCode
Install OpenCode from https://opencode.ai/docs/ and start it in the extracted TownEngine directory. The bundled opencode.json config registers TownEngine using stdio:
```json
{
  "$schema": "https://opencode.ai/config.json",
  "mcp": {
    "townengine": {
      "type": "local",
      "command": ["node", "./src/mcp.mjs"],
      "enabled": true,
      "timeout": 120000
    }
  }
}
```
If running from a different folder, use absolute path e.g. C:/TownEngine/src/mcp.mjs. If your installed OpenCode version requires a different schema, follow https://opencode.ai/docs/mcp-servers/. MCP works independently of the studio web server.
```
opencode mcp list
opencode
```
Select any available free model that supports tools. Provider availability, context limits and free usage vary; TownEngine itself doesn't charge per call.

## 3. Give your AI this prompt
Read town_script_reference and town_catalog. Use TownScript 2 only to produce a complete original 20-second town story, with clearly readable block-style actors and original settings. Compile using town_compile_script with save=false, correct errors and save it under a unique project ID. Render using town_render if I ask. The engine automatically generates narration and mixes the audio. Poll town_job_status for the completed MP4. Do not manually generate narration unless I explicitly ask.

## 4. Studio and CLI
After MCP creates or updates a project, refresh the studio page to list it, or select it in the project dropdown. Don't overwrite concurrent edits without checking revision.
```
node src/cli.mjs doctor
npm run compile -- examples/tiny.town
node src/cli.mjs render tiny-story draft
npm run script-render -- examples/first-town.town preview
```
All render jobs are written in outputs/ in the engine directory. Studio → Exports has a Download MP4 link. Use PREVIEW quality to save time on older laptops.

## 5. Troubleshooting
- No MCP: check Node version, path and opencode.json; restart CLI.
- No narration: use Audio → model Kokoro Fast → voice → Apply voice, then Play. Internet and npm are needed on first use; check the status line. The engine reports failure instead of silently inserting an unpleasant synthetic voice.
- Missing FFmpeg: install and put ffmpeg and ffprobe on PATH, or set TOWN_FFMPEG and TOWN_FFPROBE to absolute executable paths.
- No browser discovered: set TOWN_CHROME to full path to Chrome/Edge executable. TOWN_SOFTWARE=1 uses software rendering (slower).
- Revision conflict: reload the project. 
- For the default demo, audio is bundled. For new narrations, Kokoro Fast and Studio automatically install the neural runtime and download model weights; existing Python setup remains selectable but optional.
