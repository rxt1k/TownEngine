# TownEngine 2 — setup and OpenCode MCP tutorial

## Requirements
- Node.js 22+ (https://nodejs.org/)
- Google Chrome, Chromium or Microsoft Edge (WebGL2)
- FFmpeg and FFprobe on PATH (https://ffmpeg.org/download.html)
- OpenCode: https://opencode.ai/docs/
- Python 3.11 (for neural narration), Windows 10/11 recommended for your laptop; Linux/macOS paths also supported. No paid video API, npm dependency or Roblox Studio required.

### 1. Install / start
Extract the ZIP, open the TownEngine folder in VS Code, and open CMD or PowerShell in that folder.
Run:
```
node --version
ffmpeg -version
ffprobe -version
npm run doctor
npm start
```
Open http://127.0.0.1:4173. The demo opens in the studio. Run npm start in one terminal; MCP can run independently in another. A browser is required for both preview and video rendering.

If Chrome is not detected use PowerShell:
```powershell
$env:TOWN_CHROME="C:\Program Files\Google\Chrome\Application\chrome.exe"
npm run doctor
```
Or CMD:
```bat
set "TOWN_CHROME=C:\Program Files\Google\Chrome\Application\chrome.exe"
npm start
```
For slow/incompatible GPU use TOWN_SOFTWARE=1 to force SwiftShader (slower). Use draft/preview first. Set TOWN_FFMPEG and TOWN_FFPROBE to full paths if needed. Do not turn off Chrome's sandbox on your normal PC.

### 2. Install OpenCode
Follow https://opencode.ai/docs/ (official installation steps; CLI versions may change). Start OpenCode from the extracted TownEngine directory. The bundled opencode.json registers a local stdio MCP. The V2 schema groups local servers under mcp.servers.
```
opencode mcp list
opencode
```
Choose a free model available in your OpenCode installation that can call tools. No model is bundled; free model availability and limits are controlled by its provider.

If using V1, replace the config with:
```json
{"$schema":"https://opencode.ai/config.json","mcp":{"townengine":{"type":"local","command":["node","./src/mcp.mjs"],"enabled":true,"timeout":120000}}}
```
If running OpenCode from another folder, use absolute paths in command, e.g. ["node","C:/TownEngine/src/mcp.mjs"].
Use the version that your installed CLI accepts; current docs: https://opencode.ai/docs/mcp-servers/

### 3. First prompt in OpenCode
```
Use TownEngine MCP tools only. First call town_help and town_catalog.
Read demo with town_get_project. Create a NEW project called wish-story.
Build an original "In this town" story with 2 locations, 2 main characters and purposeful background actors. Use the voice as the timeline clock, readable expressions, dynamic camera moves and one strong hook. Generate placeholder narration, stage actions on the word beats, validate and create stills first. Do not render a full final video until I approve the first scene. Return the render job ID and output path.
```

### 4. Workflow
- OpenCode writes validated JSON projects to projects/. Click Sync in the browser to load changes.
- Create a visual project manually via New, Add scene, Add actor, Inspector, and Advanced JSON controls. Press Save before rendering.
- Copy your own authorized WAV/MP3/etc into assets/. Use town_set_audio to provide basename, global start, volume and exact word times. Kokoro neural voice is the default after a one-time model installation. Word timings are estimated; import exact alignment for professional exports.
- Review stills and hook strip, correct framing, render one scene, approve, then final.
- Outputs (MP4/contact sheet/QA JSON) are in outputs/job-.../; the Render Queue links them.
- CLI commands: node src/cli.mjs validate demo; node src/cli.mjs voice demo; node src/cli.mjs stills demo; node src/cli.mjs render demo preview 0 3.
- npm run mcp starts JSON-RPC stdio; do not use that as normal chat or HTTP.

### Troubleshooting
- MCP not listed: verify current directory, Node 22+, correct V1/V2 config, and restart OpenCode.
- Rendering errors: verify Chrome executable and FFmpeg/FFprobe. Check job status JSON. A final export is CPU/GPU dependent. Use proxy preview.
- Revision conflict: click Sync or call town_get_project; avoid overwriting edits from another session.
- Narration error: run setup-voice-windows.bat for Kokoro, or import your own audio. Flite/SAPI are legacy explicit choices only.
- Blank canvas: enable WebGL2/hardware acceleration; try Chrome or Edge.
- Film style: reference-skill contains the supplied MIT workflow documentation, not its demo videos. TownEngine is a standalone original renderer, not Roblox Studio or a clone of it.


## 5. Natural neural narration (recommended)
Install Python 3.11 from https://python.org. In the extracted folder, run setup-voice-windows.bat or:
```powershell
python setup_voice.py
```
This downloads official Kokoro ONNX model files and installs local dependencies into .voice-venv. The model is several hundred MB and setup needs internet once. It is not bundled. The engine uses the local runtime thereafter. Launch the studio and open Audio → Voice → Generate narration. Choose am_michael for a clear male storyteller, af_sarah or af_heart for female alternatives; speed ~1.03–1.12. The engine rejects over-compressed narration and requests longer scenes if necessary. No old robotic voice is substituted. For exact subtitle sync import your own timed words.

Official Kokoro ONNX model and usage: https://github.com/thewh1teagle/kokoro-onnx/blob/main/examples/save.py

## 6. TownScript (third mode)
Click TownScript, load example or paste your own language script, Validate → Compile & open or Compile & render. The latter optionally generates neural narration before it queues a draft. Use the Audio panel to audition effects or import a recording. Completed jobs show an explicit Download MP4 button. Read TOWNSCRIPT.md and examples/first-town.town.
In OpenCode, ask: "Call town_script_reference and town_catalog. Create one complete TownScript program for my story. Compile and validate it, then generate narration and review first scene before final." The AI can write a .town program, not a long series of manual animation calls.
The bundled demo includes pre-rendered original neural narration; press Play immediately to hear it.
