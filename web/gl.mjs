import {I,M,S,T,RX,RY,RZ,look,perspective,ortho,color,norm,sub,dot,transform} from './math.mjs';
const meshData=[];
function roundedBox(){
 const v=[],cuts=[-.5,-.44,-.32,.32,.44,.5],r=.09;
 const point=(axis,sign,a,b)=>{let q=[0,0,0];q[axis]=.5*sign;q[(axis+1)%3]=a;q[(axis+2)%3]=b;let c=q.map(x=>Math.max(-.5+r,Math.min(.5-r,x))),n=norm(sub(q,c));return [...c.map((x,i)=>x+n[i]*r),...n]};
 for(let axis=0;axis<3;axis++)for(let sign of [-1,1])for(let i=0;i<cuts.length-1;i++)for(let j=0;j<cuts.length-1;j++){let p=[point(axis,sign,cuts[i],cuts[j]),point(axis,sign,cuts[i+1],cuts[j]),point(axis,sign,cuts[i+1],cuts[j+1]),point(axis,sign,cuts[i],cuts[j+1])];for(let k of (sign===1?[0,1,2,0,2,3]:[0,2,1,0,3,2]))v.push(...p[k]);}return v;
}
function box(){let v=[];for(let a=0;a<3;a++)for(let s of [-1,1]){let p=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]].map(([x,y])=>{let q=[0,0,0],n=[0,0,0];q[a]=s*.5;q[(a+1)%3]=x;q[(a+2)%3]=y;n[a]=s;return [...q,...n]});for(let i of(s===1?[0,1,2,0,2,3]:[0,2,1,0,3,2]))v.push(...p[i]);}return v}
function sphere(){let v=[];const pt=(i,j)=>{let a=i/12*Math.PI,b=j/20*Math.PI*2,n=[Math.sin(a)*Math.cos(b),Math.cos(a),Math.sin(a)*Math.sin(b)];return [...n.map(x=>x*.5),...n]};for(let i=0;i<12;i++)for(let j=0;j<20;j++){let p=[pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1)];for(let k of [0,1,2,0,2,3])v.push(...p[k])}return v}
function cylinder(){let v=[];for(let i=0;i<24;i++){let a=i*Math.PI/12,b=(i+1)*Math.PI/12;const p=(t,y)=>[Math.cos(t)*.5,y,Math.sin(t)*.5,Math.cos(t),0,Math.sin(t)];let q=[p(a,-.5),p(b,-.5),p(b,.5),p(a,.5)];for(let k of [0,2,1,0,3,2])v.push(...q[k]);for(let s of [-1,1]){let n=[0,s,0];v.push(0,s*.5,0,...n,...p(s===1?b:a,s*.5).slice(0,3),...n,...p(s===1?a:b,s*.5).slice(0,3),...n)}}return v}
const VS=`#version 300 es
precision highp float;
layout(location=0) in vec3 aPos;layout(location=1) in vec3 aNormal;
layout(location=2) in mat4 model;layout(location=6) in vec4 material;
uniform mat4 vp;uniform mat4 lightVP;
out vec3 pos;out vec3 normal;out vec4 mat;out vec4 shadowPos;
void main(){vec4 p=model*vec4(aPos,1.);mat3 n=mat3(model);normal=normalize(n[0]*aNormal.x/dot(n[0],n[0])+n[1]*aNormal.y/dot(n[1],n[1])+n[2]*aNormal.z/dot(n[2],n[2]));pos=p.xyz;mat=material;shadowPos=lightVP*p;gl_Position=vp*p;}`;
const FS=`#version 300 es
precision highp float;
in vec3 pos;in vec3 normal;in vec4 mat;in vec4 shadowPos;
uniform sampler2D shadow;uniform vec3 sun;uniform vec3 sunColor;uniform vec3 sky;uniform vec3 eye;uniform float ambient;uniform float strength;uniform float shadowSize;
out vec4 frag;
void main(){vec3 n=normalize(normal);float diff=max(dot(n,sun),0.);vec3 q=shadowPos.xyz/shadowPos.w*.5+.5;float sh=1.;
if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.&&q.z<1.){sh=0.;float bias=max(.0035,.008*(1.-diff));for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){float d=texture(shadow,q.xy+vec2(float(i),float(j))/shadowSize).r;sh+=q.z-bias<=d?1.:.18;}sh/=9.;}
float hemi=.92+.08*n.y;vec3 lit=mat.rgb*(ambient*hemi+strength*diff*sh*sunColor)+vec3(.025)*pow(max(dot(reflect(-sun,n),normalize(eye-pos)),0.),24.)*sh;
lit=mix(lit,mat.rgb,mat.a);lit=pow(max(lit,vec3(0.)),vec3(.88));float fog=smoothstep(16.,70.,distance(eye,pos));frag=vec4(mix(lit,sky,fog*.7),1.);}`;
const DFS=`#version 300 es
precision highp float;void main(){}`;
export class Scene {
 constructor(){this.groups={box:[],round:[],sphere:[],cylinder:[]};this.labels=[];this.blockers=[]}
 shape(kind,p,size,c,parent=I(),rot=[0,0,0],em=0){let mat=M(parent,T(...p),RY(rot[1]),RX(rot[0]),RZ(rot[2]),S(...size));this.groups[kind].push(...mat,...color(c),em);return mat}
 box(p,s,c,parent=I(),rot=[0,0,0],em=0){return this.shape('box',p,s,c,parent,rot,em)}
 round(p,s,c,parent=I(),rot=[0,0,0],em=0){return this.shape('round',p,s,c,parent,rot,em)}
 ball(p,s,c,parent=I(),rot=[0,0,0],em=0){return this.shape('sphere',p,s,c,parent,rot,em)}
 cyl(p,s,c,parent=I(),rot=[0,0,0],em=0){return this.shape('cylinder',p,s,c,parent,rot,em)}
 solid(p,s,c){this.box(p,s,c);this.blockers.push({min:p.map((x,i)=>x-s[i]/2),max:p.map((x,i)=>x+s[i]/2)})}
 sign(text,p,{size=.22,color='#fff6df',background=null}={}){this.labels.push({text,p,size,color,background})}
}
export class Renderer {
 constructor(canvas,shadowSize=1536){this.canvas=canvas;const gl=this.gl=canvas.getContext('webgl2',{antialias:true,alpha:false,preserveDrawingBuffer:true});if(!gl)throw Error('WebGL 2 is required. Enable hardware acceleration or use the included headless renderer.');
 const program=(vs,fs)=>{let p=gl.createProgram();for(const [type,source] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){let s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(p,s)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p};
 this.main=program(VS,FS);this.depth=program(VS,DFS);this.meshes={};for(const [k,data] of Object.entries({box:box(),round:roundedBox(),sphere:sphere(),cylinder:cylinder()})){
 let vao=gl.createVertexArray();gl.bindVertexArray(vao);let buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);for(let i=0;i<2;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,24,i*12)}
 let inst=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,inst);for(let i=2;i<=6;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,80,(i-2)*16);gl.vertexAttribDivisor(i,1)}
 this.meshes[k]={vao,inst,verts:data.length/6,count:0};}
 this.shadowSize=Math.min(shadowSize,gl.getParameter(gl.MAX_TEXTURE_SIZE));this.shadow=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,this.shadow);gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,this.shadowSize,this.shadowSize,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 this.fbo=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,this.fbo);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,this.shadow,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Shadow framebuffer incomplete');gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.enable(gl.DEPTH_TEST);}
 render(scene,dynamic,cam,light){const gl=this.gl,w=this.canvas.width,h=this.canvas.height,sky=color(light.sky),sun=norm(light.dir),lightVP=M(ortho(-18,18,-18,18,.1,75),look(sun.map(x=>x*32),[0,0,0]));this.vp=M(perspective(cam.fov,w/h),look(cam.eye,cam.target));this.eye=cam.eye;
 for(const [k,m] of Object.entries(this.meshes)){const arr=new Float32Array(scene.groups[k].concat(dynamic.groups[k]));gl.bindBuffer(gl.ARRAY_BUFFER,m.inst);gl.bufferData(gl.ARRAY_BUFFER,arr,gl.DYNAMIC_DRAW);m.count=arr.length/20}
 const u=(p,n)=>gl.getUniformLocation(p,n),mat=(p,n,v)=>gl.uniformMatrix4fv(u(p,n),false,new Float32Array(v)),draw=()=>{for(const m of Object.values(this.meshes)){gl.bindVertexArray(m.vao);gl.drawArraysInstanced(gl.TRIANGLES,0,m.verts,m.count)}};
 gl.bindFramebuffer(gl.FRAMEBUFFER,this.fbo);gl.viewport(0,0,this.shadowSize,this.shadowSize);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(this.depth);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(2.5,5);mat(this.depth,'vp',lightVP);draw();gl.disable(gl.POLYGON_OFFSET_FILL);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);gl.clearColor(...sky,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(this.main);mat(this.main,'vp',this.vp);mat(this.main,'lightVP',lightVP);for(const [n,v] of Object.entries({sun,sunColor:color(light.sun),sky,eye:cam.eye}))gl.uniform3fv(u(this.main,n),v);
 gl.uniform1f(u(this.main,'ambient'),light.ambient);gl.uniform1f(u(this.main,'strength'),light.strength);gl.uniform1f(u(this.main,'shadowSize'),this.shadowSize);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,this.shadow);gl.uniform1i(u(this.main,'shadow'),0);draw();gl.flush();}
 project(p){let [x,y,z,w]=transform(this.vp,p);return {x:(x/w*.5+.5)*this.canvas.width,y:(.5-y/w*.5)*this.canvas.height,visible:w>0&&Math.abs(x/w)<1&&Math.abs(y/w)<1&&z/w<1,depth:w}}
}
