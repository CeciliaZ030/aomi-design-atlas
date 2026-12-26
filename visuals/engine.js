// One graphics context draws every picture. Each canvas on the page gets a copy, then lines and pearls on top.
const STORE='aomi-visuals-3',copyOf=x=>JSON.parse(JSON.stringify(x)),byId=Object.fromEntries(ELEMENTS.map(e=>[e.id,e]))
const fresh=e=>({...SHARED,p:e.s[0],mode:e.s[1],k:[...e.s[2]],own:{day:null,night:null},...(e.s[3]||{})})
let state=Object.fromEntries(ELEMENTS.map(e=>[e.id,fresh(e)]))
const colorsOf=(s,mode=s.mode)=>s.own[mode]||PALETTES[s.p][mode]
const reduced=matchMedia('(prefers-reduced-motion: reduce)');let paused=reduced.matches
const glc=document.createElement('canvas'),gl=glc.getContext('webgl2',{antialias:false,alpha:true,powerPreference:'high-performance'}),programs={}
// Programs are built when a picture first needs one, one at a time, and in the background where the browser can.
const later=gl&&gl.getExtension('KHR_parallel_shader_compile'),bad=new Set();let building=null
const VERTEX='#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}'
const sourceOf=key=>{const s=SCENE[key];return s?GL_HEAD+WORLDS[s.world]+s.glsl+SCENE_TAIL:GL_HEAD+SHADERS[key]+GL_TAIL},keyOf=id=>SCENE[id]||SHADERS[id]?id:'ground'
function ready(id){
 const key=keyOf(id);if(programs[key])return true;if(building||bad.has(key))return false
 const make=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);return s},p=gl.createProgram(),f=make(gl.FRAGMENT_SHADER,sourceOf(key));gl.attachShader(p,make(gl.VERTEX_SHADER,VERTEX));gl.attachShader(p,f);gl.linkProgram(p);building={key,p,f,wait:3};return false}
function finish(){
 if(!building)return;const{key,p,f}=building;if(later?!gl.getProgramParameter(p,later.COMPLETION_STATUS_KHR):building.wait-->0)return;building=null
 if(!gl.getProgramParameter(p,gl.LINK_STATUS)){bad.add(key);if(!gl.isContextLost())console.error(key,gl.getShaderInfoLog(f),gl.getProgramInfoLog(p));return}
 programs[key]={p,u:new Proxy({},{get:(o,n)=>n in o?o[n]:o[n]=gl.getUniformLocation(p,n)})}}
glc.addEventListener('webglcontextlost',e=>{e.preventDefault();building=null;for(const k in programs)delete programs[k]})
glc.addEventListener('webglcontextrestored',()=>{bad.clear();gl.getExtension('KHR_parallel_shader_compile');gl.bindVertexArray(gl.createVertexArray());for(const v of views.values())v.dirty=true})
if(gl)gl.bindVertexArray(gl.createVertexArray())
const clock={...Object.fromEntries(ELEMENTS.map(e=>[e.id,7])),...Object.fromEntries(SCENE_LIST.map(s=>[s.key,12]))},itemOf=id=>SCENE[id]||byId[id]
const views=new Map(),seen=new Set(),watch=new IntersectionObserver(es=>{es.forEach(e=>{e.isIntersecting?seen.add(e.target):seen.delete(e.target)});wake()},{rootMargin:'0px'}),sizes=new ResizeObserver(es=>{es.forEach(e=>{const v=views.get(e.target);if(v)v.dirty=true});wake()})
// el shows element id. slot moves or scales it for one place without changing the element itself.
function show(el,id,slot={}){if(gl&&!programs[keyOf(id)]&&views.has(el))el.width=el.width;if(SCENE[id])el.style.background=under(id);else el.style.background='';views.set(el,{id,slot,c:el.getContext('2d'),dirty:true,last:0,m:[0,0]});watch.observe(el);sizes.observe(el);el.setAttribute('role','img');el.setAttribute('aria-label',itemOf(id).name+'. '+itemOf(id).text);wake()}
function drop(el){views.delete(el);seen.delete(el);watch.unobserve(el);sizes.unobserve(el)}
function render(el,v){
 if(SCENE[v.id]){if(gl)return drawScene(el,v);el.width=max(1,el.clientWidth);el.height=max(1,el.clientHeight);v.dirty=false;const g=v.c.createLinearGradient(0,0,0,el.height),q=HOURS[looks[v.id].hour].sky.split(',');q.forEach((x,i)=>{const[h,p]=x.split(' ');g.addColorStop(p?parseFloat(p)/100:i?1:0,h)});v.c.fillStyle=g;if(v.slot.words||!STILLS[v.id.slice(6)])v.c.fillRect(0,0,el.width,el.height);if(v.slot.words)readable(el,v,el.width,el.height);return}
 const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;const s=state[v.id],most=v.slot.small?1.5:2,r=min(most,devicePixelRatio||1,1900/w)*(paused?1:sharp),W=Math.round(w*r),H=Math.round(h*r),c=v.c,t=clock[v.id]
 if(el.width!==W||el.height!==H){el.width=W;el.height=H}v.dirty=false
 const mode=s.mode,a=colorsOf(s),b=s.own[mode]?colorsOf(s,mode==='day'?'night':'day'):PALETTES[s.p][mode==='day'?'night':'day'],night=mode==='night',tall=v.slot.words&&w<h*.85,size=s.size*(tall?v.slot.tall||.9:v.slot.size||1),x=s.x+(v.slot.x||0)*(tall?.12:1)*(w/min(h,w*.92)),y=s.y+(tall?-.19*h/(w*.92):v.slot.y||0),lit=s.light*TAU
 if(gl){
  if(glc.width<W||glc.height<H){glc.width=max(glc.width,W);glc.height=max(glc.height,H)}
  const{p,u}=programs[keyOf(v.id)];gl.viewport(0,0,W,H);gl.useProgram(p);gl.uniform2f(u.R,W,H);gl.uniform2f(u.at,x,y);gl.uniform1f(u.t,t);gl.uniform1f(u.lit,lit);gl.uniform1f(u.grain,s.grain);gl.uniform1f(u.glow,s.glow);gl.uniform1f(u.size,size);gl.uniform1f(u.night,+night);gl.uniform1f(u.show,1/r);gl.uniform3fv(u.k,s.k)
  gl.uniform3fv(u['C[0]'],a.flatMap(rgb).map(n=>n/255));gl.uniform3fv(u['D[0]'],b.flatMap(rgb).map(n=>n/255))
  gl.drawArrays(gl.TRIANGLES,0,3);c.setTransform(1,0,0,1,0,0);c.drawImage(glc,0,glc.height-H,W,H,0,0,W,H)
 }else{const g=c.createLinearGradient(0,0,0,H);[0,1,2,3].forEach(i=>g.addColorStop(i/3,a[i]));c.setTransform(1,0,0,1,0,0);c.fillStyle=g;c.fillRect(0,0,W,H)}
 const f=VECTORS[v.id];if(f){const U=min(H,W*.92)*size,px=r/U;LIT=lit;c.setTransform(U,0,0,U,W/2+x*U/size,H/2-y*U/size);c.save();c.lineCap='round';f(c,tools(c,a,lit,px,night),a,s.k,t,px,v.m,night,W/U);c.restore()}
 if(v.slot.words)readable(el,v,W,H)}
// Words over a picture turn light or dark by what is behind them, and get a soft veil of the same color.
const probe=document.createElement('canvas');probe.width=probe.height=12;const pc=probe.getContext('2d',{willReadFrequently:true})
function readable(el,v,W,H){
 const now=performance.now();if(now-(v.read||0)<700)return;v.read=now;const box=el.getBoundingClientRect(),q=el.parentNode.querySelector('[data-words]');if(!q||!box.width)return;const b=q.getBoundingClientRect(),k=W/box.width
 pc.drawImage(el,max(0,(b.left-box.left)*k),max(0,(b.top-box.top)*k),max(1,b.width*k),max(1,b.height*k),0,0,12,12);const d=pc.getImageData(0,0,12,12).data;let s=[0,0,0];for(let i=0;i<d.length;i+=4)for(let j=0;j<3;j++)s[j]+=d[i+j]/144
 const l=s.map(x=>(x/255)**2.2),Y=.2126*l[0]+.7152*l[1]+.0722*l[2],on=Y>.34?'light':'dark';el.parentNode.dataset.on=on;el.parentNode.style.setProperty('--behind',on==='light'?s.map(x=>Math.round(mix(x,255,.45))).join(' '):SCENE[v.id]?'38 68 112':s.map(x=>Math.round(x*.55)).join(' '));el.parentNode.style.setProperty('--veil',on==='light'?clamp(1.05-Y).toFixed(2):min(.85,clamp((Y-.09)*3.2)).toFixed(2))}
// If frames arrive late, draw fewer pixels. The grain keeps its size.
let sharp=1,late=0,count=0,before=0
function pace(now){const gap=now-before;before=now;if(paused||gap>400)return;late+=(gap-late)*.08;if(++count>40&&late>30&&sharp>.5){sharp=max(.5,sharp*.82);count=0;late=0}}
let last=0,until=0;const wake=()=>until=performance.now()+400
for(const x of['input','click','keydown','scroll','resize','load'])addEventListener(x,wake,{passive:true,capture:true})
const rank=e=>{const v=views.get(e);return v.dirty&&!v.slot.small?2:v.dirty?1:0}
function frame(now){
 requestAnimationFrame(frame);pace(now);if(now-last<22||(paused&&now>until&&![...seen].some(e=>views.get(e)?.dirty)))return;if(gl)finish();if(now<rest)return;const dt=min(.08,(now-last)/1000);last=now
 if(!paused){for(const e of ELEMENTS)clock[e.id]+=dt*state[e.id].speed;for(const k of new Set([...seen].map(e=>views.get(e)).filter(v=>v&&SCENE[v.id]&&(!v.slot.small||v.live)).map(v=>v.id)))clock[k]+=dt*looks[k].speed}
 // Large pictures move every frame. Small ones take turns, so the page stays light.
 // Scenes are heavy, so one is drawn each time. A small one is drawn once and then waits for the pointer.
 const open=[...seen].filter(e=>views.has(e)&&(!gl||ready(views.get(e).id))),worlds=open.filter(e=>{const v=views.get(e);return SCENE[v.id]&&(v.dirty||gl&&!paused&&(!v.slot.small||v.live))}).sort((a,b)=>rank(b)-rank(a)||views.get(a).last-views.get(b).last)
 const list=open.filter(e=>!SCENE[views.get(e).id]),big=list.filter(e=>!views.get(e).slot.small),small=list.filter(e=>views.get(e).slot.small).sort((a,b)=>views.get(b).dirty-views.get(a).dirty||views.get(a).last-views.get(b).last).slice(0,3)
 for(const e of[...worlds.slice(0,1),...big,...small]){const v=views.get(e);v.last=now;render(e,v)}}
