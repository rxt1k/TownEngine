# TownEngine — AI director command sheet

0. For code-first work, call town_script_reference and write a TownScript program, then town_compile_script. See TOWNSCRIPT.md.
1. Call town_catalog for available assets/anchors. Call town_list_projects; create a new project or read demo as example. Never overwrite approved projects.
2. Ask for story and narration language. Approve script. Use one recurring hero and 1–2 supporting actors. Add scene with duration and place; use named anchors or coordinates (x,y,z; +z faces camera).
3. Set narration, generate neural voice after setup, or import authorized audio and exact word timestamps. town_word_time resolves global spoken times; subtract prior scene duration for local times.
4. Stage actors (town_add_actor); set tracks (town_set_actor_tracks). Actions/face/prop intervals are sorted scene-local seconds, nonoverlapping. Position keys {time,value:[x,y,z]}; turns {time,value:degrees}. Combine gestures, purposeful motion, expressions. Leave extras on work/eat/phone/lookaround loops.
5. Set camera shots covering exactly 0 to scene.duration, no gaps or overlaps. Focus actor IDs; size player/wide/full/medium/close/insert/drone; move hold/push/pull/orbit/track/crane. angle 0 faces +z; custom eye and eyeEnd, lookAt and lookAtEnd override. Include why. Use wide group shots mostly; close-up only for hook/reveal. Ensure readable faces.
6. Set dressing and effects. Props {prop,at,start?,end?,scale?,yaw?,color?}; effects {type,start,end,actor?,at?,text?,color?}. See catalog. 
7. Validate, queue town_stills, check town_job_status, review contact sheet. Render first scene with town_render start/end; get approval before full final.
8. Render full draft, then final. Job status gives output and quality report. No music by default. Add original SFX with town_set_sfx or sfx command. Use audio user owns only.

Example:
{"id":"opening","place":"cafe","mood":"warm","duration":5,"narration":"In this town, everyone had one wish.","actors":[{"id":"hero","character":"milo","at":[-0.7,0,0],"yaw":12,"idle":"idle","actions":[{"start":0,"end":2,"action":"talk"},{"start":2,"end":4,"action":"point"}],"faces":[{"start":2,"end":4,"face":"smile"}],"positions":[],"turns":[],"props":[]}],"shots":[{"start":0,"end":5,"size":"player","move":"push","focus":["hero"],"angle":12,"why":"Establish the rule"}],"props":[],"effects":[]}

Full project has version:1, id, title, revision, cast (object from catalog), scenes array, words [{w,s,e,group}], audio [{file,start,volume}], captionStyle {enabled,uppercase,y,size,highlight}. Read demo using town_get_project. For speed, use town_replace_project with expectedRevision (0 for new) to batch changes or town_update_scene to edit one place. Save, validate, inspect stills. 
