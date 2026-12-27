import {spawn,spawnSync} from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {ROOT,ASSETS,wordGroups,validate,saveProject,readProject} from './project.mjs';
export const FFMPEG=process.env.TOWN_FFMPEG||'ffmpeg',FFPROBE=process.env.TOWN_FFPROBE||'ffprobe';
export function run(cmd,args,options={}){return new Promise((resolve,reject)=>{let cp=spawn(cmd,args,{stdio:['ignore','pipe','pipe'],...options}),out='',err='';cp.stdout?.on('data',b=>out+=b);cp.stderr?.on('data',b=>err=(err+b).slice(-16000));cp.on('error',reject);cp.on('close',code=>code===0?resolve(out):reject(Error(cmd+' exited '+code+': '+err)))})}
export async function probe(file){return JSON.parse(await run(FFPROBE,['-v','error','-show_streams','-show_format','-of','json',file]))}
export const ffStatus=()=>spawnSync(FFMPEG,['-version'],{encoding:'utf8'}).status===0;
export async function voice(projectId,{voice='slt',backend='auto'}={}){
 let p=await readProject(projectId),expected=p.revision,tmp=await fs.mkdtemp(path.join(os.tmpdir(),'townvoice-')),parts=[],words=[],offset=0,used=[];
 try{for(let i=0;i<p.scenes.length;i++){let scene=p.scenes[i],script=scene.narration?.trim()||'',input=path.join(tmp,'raw'+i+'.wav'),output=path.join(tmp,'part'+i+'.wav'),length=scene.duration;
 if(!script){await run(FFMPEG,['-y','-f','lavfi','-i','anullsrc=r=48000:cl=mono','-t',String(length),output]);parts.push(output);offset+=length;continue}
 let txt=path.join(tmp,'line'+i+'.txt');await fs.writeFile(txt,script);
 let fliteOK=false;if(backend!=='sapi'){try{if(!['slt','kal','awb','rms','kal16'].includes(voice))throw Error('Unknown flite voice');await run(FFMPEG,['-y','-f','lavfi','-i','flite=textfile=line'+i+'.txt:voice='+voice,'-ar','48000','-ac','1',input],{cwd:tmp});fliteOK=true;used.push('flite')}catch(e){if(backend==='flite'||process.platform!=='win32')throw Error('FFmpeg flite unavailable. Supply narration WAV and timed words, or install a flite-enabled FFmpeg. '+e.message)}}
 if(!fliteOK){if(process.platform!=='win32')throw Error('SAPI only works on Windows');let ps=path.join(tmp,'voice.ps1');await fs.writeFile(ps,"param([string]$textPath,[string]$outPath)\nAdd-Type -AssemblyName System.Speech\n$s=New-Object System.Speech.Synthesis.SpeechSynthesizer\n$s.SetOutputToWaveFile($outPath)\n$s.Speak([IO.File]::ReadAllText($textPath))\n$s.Dispose()");await run('powershell.exe',['-NoProfile','-ExecutionPolicy','Bypass','-File',ps,txt,input]);used.push('SAPI')}
 let rawDur=Number((await probe(input)).format.duration),room=Math.max(.1,length-.23),rate=Math.max(1,rawDur/room);if(rate>2.5)throw Error('Scene '+scene.id+' narration too long; increase scene duration or shorten narration');let atempo=rate>2?'atempo=2,atempo='+rate/2:'atempo='+rate;let voiced=rawDur/rate;
 await run(FFMPEG,['-y','-i',input,'-af',atempo+',adelay=100,apad','-ar','48000','-ac','1','-t',String(length),output]);parts.push(output);
 let tokens=script.split(/\s+/),weights=tokens.map(w=>Math.max(2,w.replace(/[^\p{L}\p{N}]/gu,'').length)+(/[.!?,]$/.test(w)?1:0)),sum=weights.reduce((a,b)=>a+b,0),cursor=offset+.10;for(let j=0;j<tokens.length;j++){let end=cursor+voiced*weights[j]/sum;words.push({w:tokens[j],s:cursor,e:Math.min(end,offset+length)});cursor=end}offset+=length}
 if(!parts.length)throw Error('No scenes');await fs.mkdir(ASSETS,{recursive:true});let filename=projectId+'-voice-'+Date.now()+'.wav',dest=path.join(ASSETS,filename),list=path.join(tmp,'concat.txt');await fs.writeFile(list,parts.map(f=>"file '"+f.replaceAll('\\','/').replaceAll("'","'\\''")+"'").join('\n'));await run(FFMPEG,['-y','-f','concat','-safe','0','-i',list,'-c:a','pcm_s16le',dest]);p.words=wordGroups(words);p.audio=[{file:filename,start:0,volume:1},...p.audio.filter(a=>!a.file.startsWith(projectId+'-voice-'))];await saveProject(p,expected);return {file:dest,words:p.words.length,duration:offset,backend:[...new Set(used)],timing:'Approximate word durations within measured speech clips; replace with aligned word timestamps for final production.',revision:p.revision}
 }finally{await fs.rm(tmp,{recursive:true,force:true})}
}
