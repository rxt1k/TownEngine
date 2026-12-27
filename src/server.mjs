import http from 'node:http';import path from 'node:path';import fs from 'node:fs/promises';import {createReadStream} from 'node:fs';import {ROOT,OUTPUTS,ASSETS,init,readProject,listProjects,saveProject,validate,emptyProject,idOK} from './project.mjs';import {webFile,mime} from './browser.mjs';import {callTool,definitions} from './tools.mjs';import {listJobs,jobStatus} from './jobs.mjs';
const port=Number(process.env.TOWN_PORT||4173);await init();
const json=(res,data,code=200)=>res.writeHead(code,{'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}).end(JSON.stringify(data));
async function body(req){let chunks=[],size=0;for await(let b of req){size+=b.length;if(size>3_000_000)throw Error('Request too large');chunks.push(b)}return JSON.parse(Buffer.concat(chunks).toString()||'{}')}
async function file(req,res,base,relative){let f=path.resolve(base,relative);if(!f.startsWith(base+path.sep)||!['.png','.jpg','.mp4','.wav','.mp3','.m4a','.aac','.ogg','.flac','.json'].includes(path.extname(f)))throw Error('Invalid file');let st=await fs.stat(f);let type=mime[path.extname(f)]||'application/octet-stream';let range=req.headers.range;if(range&&/^bytes=\d+-\d*$/.test(range)){let [a,b]=range.slice(6).split('-'),start=Number(a),end=b?Math.min(Number(b),st.size-1):st.size-1;if(start> end){res.writeHead(416,{'Content-Range':'bytes */'+st.size}).end();return}res.writeHead(206,{'Content-Type':type,'Content-Range':'bytes '+start+'-'+end+'/'+st.size,'Accept-Ranges':'bytes','Content-Length':end-start+1});createReadStream(f,{start,end}).pipe(res)}else{res.writeHead(200,{'Content-Type':type,'Accept-Ranges':'bytes','Content-Length':st.size});createReadStream(f).pipe(res)}}
const server=http.createServer(async(req,res)=>{try{const host=req.headers.host;if(!host||!['127.0.0.1:'+port,'localhost:'+port].includes(host)){json(res,{error:'Only localhost access permitted'},403);return}
 if(req.method!=='GET'&&req.method!=='HEAD'){if(req.headers['x-town-request']!=='1'||(req.headers.origin&&!['http://127.0.0.1:'+port,'http://localhost:'+port].includes(req.headers.origin))){json(res,{error:'Invalid local request'},403);return}}
 const u=new URL(req.url,'http://127.0.0.1');let p=decodeURIComponent(u.pathname);
 if(p==='/api/projects'&&req.method==='GET')return json(res,await listProjects());
 if(p==='/api/catalog')return json(res,await callTool('town_catalog'));
 if(p==='/api/jobs')return json(res,await listJobs());
 if(p==='/api/doctor')return json(res,await callTool('town_doctor'));
 if(p.startsWith('/api/project/')&&req.method==='GET')return json(res,await readProject(p.slice(13)));
 if(p==='/api/save'&&req.method==='POST'){let a=await body(req);return json(res,await saveProject(a.project,a.expectedRevision))}
 if(p==='/api/tool'&&req.method==='POST'){let a=await body(req);return json(res,await callTool(a.name,a.args))}
 if(p.startsWith('/outputs/')&&req.method==='GET')return file(req,res,OUTPUTS,p.slice(9));
 if(p.startsWith('/assets/')&&req.method==='GET')return file(req,res,ASSETS,p.slice(8));
 if(req.method!=='GET')return json(res,{error:'Not found'},404);
 await webFile(req,res);
 }catch(e){if(!res.headersSent)json(res,{error:e.message},400);else res.end()}});
server.on('error',e=>{console.error(e.message);process.exitCode=1});server.listen(port,'127.0.0.1',()=>console.log('TownEngine Studio · http://127.0.0.1:'+port+'\nPress Ctrl+C to stop.'));
