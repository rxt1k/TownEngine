import {spawn,spawnSync} from 'node:child_process';
import fs from 'node:fs/promises';
import {existsSync} from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {ROOT,ASSETS,wordGroups,validate,saveProject,readProject} from './project.mjs';
export const FFMPEG=process.env.TOWN_FFMPEG||'ffmpeg',FFPROBE=process.env.TOWN_FFPROBE||'ffprobe';
export function run(cmd,args,options={}){return new Promise((resolve,reject)=>{let cp=spawn(cmd,args,{stdio:['ignore','pipe','pipe'],...options}),out='',err='';cp.stdout?.on('data',b=>out+=b);cp.stderr?.on('data',b=>err=(err+b).slice(-16000));cp.on('error',reject);cp.on('close',code=>code===0?resolve(out):reject(Error(cmd+' exited '+code+': '+err)))})}
export async function probe(file){return JSON.parse(await run(FFPROBE,['-v','error','-show_streams','-show_format','-of','json',file]))}
export const ffStatus=()=>spawnSync(FFMPEG,['-version'],{encoding:'utf8'}).status===0;
export function neuralStatus(){let python=process.env.TOWN_PYTHON||path.join(ROOT,'.voice-venv',process.platform==='win32'?'Scripts/python.exe':'bin/python');return {python,installed:existsSync(python)&&existsSync(path.join(ROOT,'voice-models','kokoro-v1.0.onnx'))&&existsSync(path.join(ROOT,'voice-models','voices-v1.0.bin'))}}
export async function voice(projectId,options={}){
 let p=await readProject(projectId),expected=p.revision,tmp=await fs.mkdtemp(path.join(os.tmpdir(),'townvoice-')),parts=[],words=[],offset=0,used=[];
 let cfg={backend:'kokoro',voice:'am_michael',speed:1.03,lang:'en-us',...p.voice,...Object.fromEntries(Object.entries(options).filter(([k,v])=>['voice','backend','speed','lang'].includes(k)&&v!==undefined))};
 if(cfg.backend==='auto')cfg.backend='kokoro';
 if(cfg.backend==='silent'||cfg.backend==='external'){await fs.rm(tmp,{recursive:true,force:true});throw Error('Project uses silent/external narration. Select a neural voice or import a recording.')}
 if(!/^([a-z]{2}_[a-z0-9_]+|slt|kal|kal16|awb|rms)$/.test(cfg.voice)||!Number.isFinite(cfg.speed)||cfg.speed<.65||cfg.speed>1.45||!['en-us','en-gb'].includes(cfg.lang)){await fs.rm(tmp,{recursive:true,force:true});throw Error('Invalid voice settings')}
 try{
 if(cfg.backend==='kokoro'){let status=neuralStatus();if(!status.installed)throw Error('Neural narration not installed. Run setup-voice-windows.bat or python setup_voice.py once. No robotic fallback is used.');let jobs=p.scenes.map((s,i)=>({text:s.narration?.trim()||'',output:path.join(tmp,'raw'+i+'.wav'),voice:cfg.voice,speed:cfg.speed,lang:cfg.lang})).filter(j=>j.text);if(jobs.length){let manifest=path.join(tmp,'voice-jobs.json');await fs.writeFile(manifest,JSON.stringify(jobs));await run(status.python,[path.join(ROOT,'src','kokoro_voice.py'),manifest]);used.push('Kokoro neural')}}
 for(let i=0;i<p.scenes.length;i++){
 let scene=p.scenes[i],script=scene.narration?.trim()||'',input=path.join(tmp,'raw'+i+'.wav'),output=path.join(tmp,'part'+i+'.wav'),length=scene.duration;
 if(!script){await run(FFMPEG,['-y','-f','lavfi','-i','anullsrc=r=48000:cl=mono','-t',String(length),output]);parts.push(output);offset+=length;continue}
 let txt=path.join(tmp,'line'+i+'.txt');await fs.writeFile(txt,script);
 if(cfg.backend==='flite'){let fallback=['slt','kal','awb','rms','kal16'].includes(cfg.voice)?cfg.voice:'slt';await run(FFMPEG,['-y','-f','lavfi','-i','flite=textfile=line'+i+'.txt:voice='+fallback,'-ar','48000','-ac','1',input],{cwd:tmp});used.push('Legacy flite')}
 else if(cfg.backend==='sapi'){if(process.platform!=='win32')throw Error('SAPI only works on Windows');let ps=path.join(tmp,'voice.ps1');await fs.writeFile(ps,"param([string]$textPath,[string]$outPath)\nAdd-Type -AssemblyName System.Speech\n$s=New-Object System.Speech.Synthesis.SpeechSynthesizer\n$s.SetOutputToWaveFile($outPath)\n$s.Speak([IO.File]::ReadAllText($textPath))\n$s.Dispose()");await run('powershell.exe',['-NoProfile','-ExecutionPolicy','Bypass','-File',ps,txt,input]);used.push('Legacy SAPI')}
 else if(cfg.backend!=='kokoro')throw Error('Unknown voice backend');
 let trimmed=path.join(tmp,'clean'+i+'.wav');
 await run(FFMPEG,['-y','-i',input,'-af','silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.02,areverse,silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.04,areverse,highpass=f=75,lowpass=f=12000','-ar','48000','-ac','1',trimmed]);
 let rawDur=Number((await probe(trimmed)).format.duration),room=Math.max(.1,length-.24),rate=Math.max(1,rawDur/room);if(!Number.isFinite(rate))throw Error('Empty narration in '+scene.id);if(rate>1.20)throw Error('Scene '+scene.id+' is too short for natural speech. Increase duration to at least '+Math.ceil(rawDur+.25)+' seconds or shorten the script.');
 let voiced=rawDur/rate;
 await run(FFMPEG,['-y','-i',trimmed,'-af','atempo='+rate+',acompressor=threshold=0.18:ratio=2:attack=12:release=100,adelay=100,apad','-ar','48000','-ac','1','-t',String(length),output]);parts.push(output);
 let tokens=script.split(/\s+/),weights=tokens.map(w=>Math.max(2,w.replace(/[^\p{L}\p{N}]/gu,'').length)+(/[.!?,]$/.test(w)?1.5:0)),sum=weights.reduce((a,b)=>a+b,0),cursor=offset+.10;
 for(let j=0;j<tokens.length;j++){let end=cursor+voiced*weights[j]/sum;words.push({w:tokens[j],s:cursor,e:Math.min(end,offset+length)});cursor=end}offset+=length;
 }
 if(!parts.length)throw Error('No scenes');
 await fs.mkdir(ASSETS,{recursive:true});let filename=projectId+'-voice-'+Date.now()+'.wav',dest=path.join(ASSETS,filename),list=path.join(tmp,'concat.txt');
 await fs.writeFile(list,parts.map(f=>"file '"+f.replaceAll('\\','/').replaceAll("'","'\\''")+"'").join('\n'));
 await run(FFMPEG,['-y','-f','concat','-safe','0','-i',list,'-af','loudnorm=I=-18:TP=-2:LRA=9','-ar','48000','-c:a','pcm_s16le',dest]);
 p.words=wordGroups(words);p.voice=cfg;p.audio=[{file:filename,start:0,volume:1,kind:'narration'},...p.audio.filter(a=>a.kind!=='narration'&&!a.file.startsWith(projectId+'-voice-'))];await saveProject(p,expected);
 return {file:dest,words:p.words.length,duration:offset,backend:[...new Set(used)],timing:'Estimated word timings within measured neural speech clips. For frame-accurate captions, import aligned word timestamps.',revision:p.revision};
 }finally{await fs.rm(tmp,{recursive:true,force:true})}
}
