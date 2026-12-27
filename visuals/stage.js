// Draws one scene: the world on the graphics card, then white lines, then whatever stands in front of them, then a soft bloom.
const SCENE_TAIL=GL_TAIL.replace('/s,q=(P-at)/size;','/s-at,q=P;').replace(' // Film:',` if(pageHour>.5){float v=dot(c,vec3(.3,.6,.1));c=pageH[5].z>1.?mix(c*pageH[5],c,smoothstep(.42,.78,v)):mix(c*pageH[5],c,smoothstep(.55,.95,v)*.75);}
 // Film:`).replace(/\}$/,'if(front>.5){vec3 d=ray(P);vec2 h=trace(EYE,d,60.,110);float w=WATER>.5&&d.y<-.0005?-EYE.y/d.y:1e5;result*=(h.x>0.&&h.x<w)?1.:0.;}}')
const DAY0=PALETTES[0].day.flatMap(rgb).map(n=>n/255),NIGHT0=PALETTES[0].night.flatMap(rgb).map(n=>n/255)
const soft=document.createElement('canvas')
function drawScene(el,v){
 const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;const s=SCENE[v.id],look=looks[v.id],c=v.c,small=v.slot.small,t=clock[v.id],r=small?max(1.5,min(2,devicePixelRatio||1)):min(2,devicePixelRatio||1,2400/w),W=Math.round(w*r),H=Math.round(h*r)
 // A still gets every pixel. A moving picture starts near a million and then finds its own level.
 const moving=!small&&!paused,start=min(1,sqrt(9e5/(W*H)));v.g=v.g||start;const g=moving?v.g:min(1,sqrt(2.4e6/(W*H))),a=Math.round(W*g),b=Math.round(H*g)
 if(el.width!==W||el.height!==H){el.width=W;el.height=H}v.dirty=false
 // A tall frame steps back a little. Beside words, the slot moves the subject.
 const tall=w<h*.9,words=v.slot.words,focal=s.focal*(tall?v.slot.tall||BACK[v.id]||.88:v.slot.size||1),unit=min(H,W*.92),x=tall?(v.slot.tx||0):(v.slot.x||0),y=tall?(words?-.15*h/(w*.92)+(v.slot.ty||0):0):(v.slot.y||0),flip=v.slot.flip&&!tall
 c.setTransform(1,0,0,1,0,0)
 if(glc.width<a||glc.height<b){glc.width=max(glc.width,a);glc.height=max(glc.height,b)}
 const from=[s.from[0]+.16*sin(t*.10),s.from[1],s.from[2]],F=s.form(t),{p,u}=programs[v.id],hour=HOURS[look.hour].H,B=new Float32Array(32),t0=performance.now();F.balls.slice(0,8).forEach((q,i)=>B.set(q,i*4))
 gl.viewport(0,0,a,b);gl.useProgram(p);gl.uniform2f(u.R,a,b);gl.uniform2f(u.at,flip?-x:x,y);gl.uniform1f(u.t,t);gl.uniform1f(u.lit,2.16);gl.uniform1f(u.grain,look.grain);gl.uniform1f(u.glow,.6);gl.uniform1f(u.size,1);gl.uniform1f(u.night,0);gl.uniform1f(u.show,1/r/g);gl.uniform3fv(u['C[0]'],DAY0);gl.uniform3fv(u['D[0]'],NIGHT0)
 gl.uniform3fv(u.camO,from);gl.uniform3fv(u.camT,s.to);gl.uniform1f(u.camF,focal);gl.uniform4fv(u['B[0]'],B);gl.uniform1f(u.front,0);gl.uniform1f(u.pageLines,look.lines);gl.uniform1f(u.pageTall,tall?1:0);gl.uniform1f(u.pageHour,hour?1:0);if(hour)gl.uniform3fv(u['pageH[0]'],hour.flat());gl.drawArrays(gl.TRIANGLES,0,3)
 const turn=()=>flip?c.setTransform(-1,0,0,1,W,0):0,blit=()=>c.drawImage(glc,0,glc.height-b,a,b,0,0,W,H),base=lens(from,s.to,focal,W,H),see=q=>{const o=base(q);if(o){o[0]+=(flip?-x:x)*unit;o[1]-=y*unit}return o};turn();blit()
 if(look.lines>0){c.globalAlpha=min(1,look.lines);threads(c,from,see,F,W,H,r*(small?.62:1)*max(1,look.lines),t);c.globalAlpha=1}
 if(F.front){gl.uniform1f(u.front,1);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,3);blit()}
 c.setTransform(1,0,0,1,0,0)
 if(look.glow>0){c.save();c.globalCompositeOperation='screen';c.globalAlpha=look.glow;if('filter'in c){c.filter=`blur(${W*.010}px)`;c.drawImage(el,0,0)}else{const k=max(1,Math.round(W*.012));soft.width=Math.ceil(W/k);soft.height=Math.ceil(H/k);soft.getContext('2d').drawImage(el,0,0,soft.width,soft.height);c.imageSmoothingQuality='high';c.drawImage(soft,0,0,W,H)}c.restore()}
 gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));const ms=performance.now()-t0;v.n=(v.n||0)+1
 if(moving&&v.n>2){if(ms>22&&a*b>2.2e5)v.g*=clamp(max(.5,sqrt(18/ms)));else if(ms<7&&v.n>30&&v.g<1&&!v.up){v.up=1;v.g=min(1,v.g*1.25)}}
 // On a very slow machine, leave as much time for the page as the picture took.
 rest=performance.now()+(ms>40?min(ms,900):0);if(words)readable(el,v,W,H)}
let rest=0
