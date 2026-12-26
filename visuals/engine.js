// One graphics context draws every picture. Each canvas on the page gets a copy, then lines and pearls on top.
const STORE='aomi-visuals-1',copyOf=x=>JSON.parse(JSON.stringify(x)),byId=Object.fromEntries(ELEMENTS.map(e=>[e.id,e]))
const fresh=e=>({...SHARED,p:e.s[0],mode:e.s[1],k:[...e.s[2]],own:{day:null,night:null},...(e.id==='scene'?{shore:5}:{}),...(e.s[3]||{})})
let state=Object.fromEntries(ELEMENTS.map(e=>[e.id,fresh(e)]))
const colorsOf=(s,mode=s.mode)=>s.own[mode]||PALETTES[s.p][mode]
const reduced=matchMedia('(prefers-reduced-motion: reduce)');let paused=reduced.matches
const glc=document.createElement('canvas'),gl=glc.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'}),programs={}
function program(id){
 if(programs[id])return programs[id];const make=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);return s}
 const p=gl.createProgram(),f=make(gl.FRAGMENT_SHADER,GL_HEAD+SHADERS[id]+GL_TAIL);gl.attachShader(p,make(gl.VERTEX_SHADER,'#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}'));gl.attachShader(p,f);gl.linkProgram(p)
 if(!gl.getProgramParameter(p,gl.LINK_STATUS))console.error(id,gl.getShaderInfoLog(f),gl.getProgramInfoLog(p))
 return programs[id]={p,u:new Proxy({},{get:(o,n)=>n in o?o[n]:o[n]=gl.getUniformLocation(p,n)})}}
if(gl)gl.bindVertexArray(gl.createVertexArray())
const pics={}
function picture(name){
 if(pics[name])return pics[name];const o=pics[name]={tex:gl.createTexture(),ready:false,r:1.6},put=x=>{gl.bindTexture(gl.TEXTURE_2D,o.tex);x()}
 put(()=>gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([65,108,163,255])))
 const im=new Image();im.onload=()=>{put(()=>{gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);for(const s of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,s,gl.CLAMP_TO_EDGE)});o.ready=true;o.r=im.width/im.height;wake()};im.src=PICS[name];return o}
const clock=Object.fromEntries(ELEMENTS.map(e=>[e.id,7]))
const views=new Map(),seen=new Set(),watch=new IntersectionObserver(es=>{es.forEach(e=>{e.isIntersecting?seen.add(e.target):seen.delete(e.target)});wake()},{rootMargin:'60px'}),sizes=new ResizeObserver(es=>{es.forEach(e=>{const v=views.get(e.target);if(v)v.dirty=true});wake()})
// el shows element id. slot moves or scales it for one place without changing the element itself.
function show(el,id,slot={}){views.set(el,{id,slot,c:el.getContext('2d'),dirty:true,last:0,m:[0,0]});watch.observe(el);sizes.observe(el);el.setAttribute('role','img');el.setAttribute('aria-label',byId[id].name+'. '+byId[id].text);wake()}
function drop(el){views.delete(el);seen.delete(el);watch.unobserve(el);sizes.unobserve(el)}
function render(el,v){
 const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;const s=state[v.id],most=v.slot.small?1.5:2,r=min(most,devicePixelRatio||1,1900/w)*(paused?1:sharp),W=Math.round(w*r),H=Math.round(h*r),c=v.c,t=clock[v.id]
 if(el.width!==W||el.height!==H){el.width=W;el.height=H}v.dirty=false
 const mode=s.mode,a=colorsOf(s),b=s.own[mode]?colorsOf(s,mode==='day'?'night':'day'):PALETTES[s.p][mode==='day'?'night':'day'],night=mode==='night',size=s.size*(v.slot.size||1),x=s.x+(v.slot.x||0)*(w/min(h,w*.92)),y=s.y+(v.slot.y||0),lit=s.light*TAU,name=SHADERS[v.id]?v.id:'ground'
 if(gl){
  if(glc.width<W||glc.height<H){glc.width=max(glc.width,W);glc.height=max(glc.height,H)}
  const{p,u}=program(name);gl.viewport(0,0,W,H);gl.useProgram(p);gl.uniform2f(u.R,W,H);gl.uniform2f(u.at,x,y);gl.uniform1f(u.t,t);gl.uniform1f(u.lit,lit);gl.uniform1f(u.grain,s.grain);gl.uniform1f(u.glow,s.glow);gl.uniform1f(u.size,size);gl.uniform1f(u.night,+night);gl.uniform1f(u.show,1/r);gl.uniform3fv(u.k,s.k)
  gl.uniform3fv(u['C[0]'],a.flatMap(rgb).map(n=>n/255));gl.uniform3fv(u['D[0]'],b.flatMap(rgb).map(n=>n/255))
  if(v.id==='scene'){const A=picture(SHORES[s.shore]+'-day'),B=picture(SHORES[s.shore]+'-night');[A,B].forEach((o,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,o.tex)});gl.uniform1i(u.picA,0);gl.uniform1i(u.picB,1);gl.uniform1f(u.picR,A.r);gl.activeTexture(gl.TEXTURE0)}
  gl.drawArrays(gl.TRIANGLES,0,3);c.setTransform(1,0,0,1,0,0);c.drawImage(glc,0,glc.height-H,W,H,0,0,W,H)
 }else{const g=c.createLinearGradient(0,0,0,H);[0,1,2,3].forEach(i=>g.addColorStop(i/3,a[i]));c.setTransform(1,0,0,1,0,0);c.fillStyle=g;c.fillRect(0,0,W,H)}
 const f=VECTORS[v.id];if(f){const U=min(H,W*.92)*size,px=r/U;LIT=lit;c.setTransform(U,0,0,U,W/2+x*U/size,H/2-y*U/size);c.save();c.lineCap='round';f(c,tools(c,a,lit,px,night),a,s.k,t,px,v.m,night,W/U);c.restore()}
 if(v.slot.words)readable(el,v,W,H)}
// Words over a picture turn light or dark by what is behind them, and get a soft veil of the same color.
const probe=document.createElement('canvas');probe.width=probe.height=12;const pc=probe.getContext('2d',{willReadFrequently:true})
function readable(el,v,W,H){
 const now=performance.now();if(now-(v.read||0)<700)return;v.read=now;const box=el.getBoundingClientRect(),q=el.parentNode.querySelector('[data-words]');if(!q||!box.width)return;const b=q.getBoundingClientRect(),k=W/box.width
 pc.drawImage(el,max(0,(b.left-box.left)*k),max(0,(b.top-box.top)*k),max(1,b.width*k),max(1,b.height*k),0,0,12,12);const d=pc.getImageData(0,0,12,12).data;let s=[0,0,0];for(let i=0;i<d.length;i+=4)for(let j=0;j<3;j++)s[j]+=d[i+j]/144
 const l=s.map(x=>(x/255)**2.2),Y=.2126*l[0]+.7152*l[1]+.0722*l[2],on=Y>.34?'light':'dark';el.parentNode.dataset.on=on;el.parentNode.style.setProperty('--behind',on==='light'?s.map(x=>Math.round(mix(x,255,.45))).join(' '):s.map(x=>Math.round(x*.45)).join(' '));el.parentNode.style.setProperty('--veil',on==='light'?clamp(1.05-Y).toFixed(2):min(.85,.3+Y*1.7).toFixed(2))}
// If frames arrive late, draw fewer pixels. The grain keeps its size.
let sharp=1,late=0,count=0,before=0
function pace(now){const gap=now-before;before=now;if(paused||gap>400)return;late+=(gap-late)*.08;if(++count>40&&late>30&&sharp>.5){sharp=max(.5,sharp*.82);count=0;late=0}}
let last=0,until=0;const wake=()=>until=performance.now()+400
for(const x of['input','click','keydown','scroll','resize','load'])addEventListener(x,wake,{passive:true,capture:true})
function frame(now){
 requestAnimationFrame(frame);pace(now);if(now-last<22||(paused&&now>until&&![...seen].some(e=>views.get(e)?.dirty)))return;const dt=min(.08,(now-last)/1000);last=now
 if(!paused)for(const e of ELEMENTS)clock[e.id]+=dt*state[e.id].speed
 // Large pictures move every frame. Small ones take turns, so the page stays light.
 const list=[...seen].filter(e=>views.has(e)),big=list.filter(e=>!views.get(e).slot.small),small=list.filter(e=>views.get(e).slot.small).sort((a,b)=>views.get(b).dirty-views.get(a).dirty||views.get(a).last-views.get(b).last).slice(0,3)
 for(const e of[...big,...small]){const v=views.get(e);v.last=now;render(e,v)}}
