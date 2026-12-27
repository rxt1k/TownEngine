# Verification for TownEngine 2.0
- Six automated checks passed: existing demo/project validation, shot coverage, unique MCP tool names, TownScript compile, line diagnostics/overlap checking, deterministic finite SFX.
- The local official Kokoro ONNX model generated the included 12-second neural demo narration.
- Rendered preview frames for both demo scenes using headless Chromium/WebGL2.
- Completed a short (0.5-second, 180×320, 12fps) MP4 export with the actual neural demo narration and synthesized effects. FFprobe detected an audio stream.
- Full-length high-resolution production exports and real OpenCode sessions were not end-to-end tested on the user's system. The model install was verified on Linux; Windows setup is supplied but not locally tested.
