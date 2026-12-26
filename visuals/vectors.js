// Lines, pearls and keys, drawn over the shader. The origin is the subject's center and one unit is one frame height.
// c is the canvas, a holds colors as text, k the three sliders, px one screen pixel in units.
const PI=Math.PI,TAU=PI*2,{sin,cos,abs,min,max,sqrt,hypot,floor,exp}=Math
const mix=(a,b,f)=>a+(b-a)*f,clamp=x=>max(0,min(1,x)),rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16))
const blend=(a,b,f)=>{const x=rgb(a),y=rgb(b);return '#'+x.map((v,i)=>Math.round(mix(v,y[i],f)).toString(16).padStart(2,'0')).join('')}
const fade=(h,a)=>h+Math.round(clamp(a)*255).toString(16).padStart(2,'0')
function rng(s){return()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296)}
// Lines are always this white, in every palette.
const WHITE='#FFFCF6'
// A small pearl by the same recipe as the large one, painted once for each tint and light direction.
const beads=new Map()
function bead(kind,a,lit){
 const step=Math.round(lit*8),key=[kind,step,a[3],a[4]].join();if(beads.has(key))return beads.get(key)
 if(beads.size>60)beads.clear()
 const N=220,e=document.createElement('canvas');e.width=e.height=N;const g=e.getContext('2d'),im=g.createImageData(N,N),d=im.data,turn=step/8-2.16,C=cos(turn),S=sin(turn),q2=x=>x*x,co=rgb(a[4]).map((n,i)=>(n-[201,143,136][i])*.8),wa=rgb(a[3]).map((n,i)=>(n-[194,156,159][i])*.6)
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
  const X=(i+.5)*2/N-1,Y=1-(j+.5)*2/N,q=X*X+Y*Y;if(q>1)continue
  const x=C*X+S*Y,y=-(C*Y-S*X),z=sqrt(1-q),l=clamp(.62+.79*(-.56*x-.73*y+.36*z)),b=.6*x+.8*y,edge=(1-z)**2,shine=exp(-(q2(x+.36)+q2(y+.54))*12),hot=exp(-(q2(x+.39)+q2(y+.54))*155),o=(j*N+i)*4
  const band=.5+.5*sin(z*12+x*3+y*4),f=sin(6*z+3*y+2*x),caustic=exp(-q2(y-.65+x*.32)*28)*(.4+.6*z)
  for(let m=0;m<3;m++){let n=kind==='coral'?[142+88*l,78+96*l,80+86*l][m]+co[m]:[49+194*l,82+149*l,139+71*l][m]
   if(kind!=='coral'){n+=[17,18,29][m]*band+[21,-6,-13][m]*f;n=mix(n,[255,158,128][m]+co[m],caustic*.82);n=mix(n,[249,206,204][m]+wa[m],exp(-q2(b-.25)*19)*.68);n=mix(n,[174,219,244][m],exp(-q2(y+.2-x*.34)*29)*.37)}
   d[o+m]=mix(n,[255,241,211][m],edge*.98)+shine*(kind==='coral'?76:49)+hot*170}
  d[o+3]=255*clamp((1-q)*N*.27)}
 g.putImageData(im,0,0);beads.set(key,e);return e}
function tools(c,a,lit,px,night){
 return{
  ball(x,y,r,kind='pearl'){c.drawImage(bead(kind,a,lit),x-r,y-r,2*r,2*r)},
  line(o=1,w=1){c.strokeStyle=fade(WHITE,o);c.lineWidth=w*px;c.stroke()},
  path(n,f){c.beginPath();for(let i=0;i<=n;i++){const p=f(i/n);p?c.lineTo(p[0],p[1]):c.moveTo(...f((i+1)/n)||[0,0])}},
  ring(x,y,rx,ry=rx,turn=0){c.beginPath();c.ellipse(x,y,rx,ry,turn,0,TAU)}}}
// Turn a point in space and drop it on the page. Returns x, y, depth.
const spin=(p,ax,ay)=>{let[x,y,z]=p;let s=sin(ay),k=cos(ay);[x,z]=[k*x+s*z,-s*x+k*z];s=sin(ax);k=cos(ax);[y,z]=[k*y-s*z,s*y+k*z];return[x,y,z]}
const span=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n)),each=(n,f)=>Array.from({length:n},(_,i)=>f(i/n))
const tilt=([x,y,z],ax,ay)=>{let s=sin(ay),k=cos(ay);[x,z]=[k*x+s*z,k*z-s*x];s=sin(ax);k=cos(ax);return[x,k*y-s*z,s*y+k*z]}
// Lines in space. Near ones are bright and a little heavier, far ones fall back. Pearls take their place in depth.
// These figures use one unit for the width of a 5 by 4 frame, so they are scaled up by 1.25.
function space(c,T,px,lines,reach,pearls=[],fit=1){
 const B=10,at=z=>max(0,min(B-1,floor((z/reach+1)/2*B))),bins=Array.from({length:B},()=>new Path2D());c.save();c.scale(1.25*fit,-1.25*fit);c.lineJoin='round'
 for(const l of lines)for(let i=1;i<l.length;i++){const p=l[i-1],q=l[i];if(!p||!q)continue;const b=bins[at((p[2]+q[2])/2)];b.moveTo(p[0],p[1]);b.lineTo(q[0],q[1])}
 bins.forEach((b,i)=>{const f=i/(B-1);c.strokeStyle=fade(WHITE,.20+.80*f**1.3);c.lineWidth=px*(.82+.70*f)/1.25/fit;c.stroke(b);for(const p of pearls)if(at(p[2])===i){c.save();c.scale(1,-1);T.ball(p[0],-p[1],p[3],p[4]);c.restore()}});c.restore()}
// Clear in the middle, some light toward the rim, then one fine line.
function pane(c,px,x,y,r,o,l){const g=c.createRadialGradient(x,y,0,x,y,r),h='#FFF2EC';g.addColorStop(0,fade(h,o*.22));g.addColorStop(.7,fade(h,o*.55));g.addColorStop(1,fade(h,o*1.5));c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=g;c.fill();c.strokeStyle=fade(WHITE,l);c.lineWidth=px*.8;c.stroke()}
// One equation each. Lines move, pearls rest. One line color, no ticks and no beads along the way.
const VECTORS={
// A ring of threads, one row of pearls and one satellite.
planet(c,T,a,k,t,px,m){
 const R=.25,tilt=-.40+.03*sin(t*.23)+m[1]*.10,at=(u,x,y,b)=>{const X=x*cos(u),Y=y*sin(u);return[X*cos(b)-Y*sin(b),X*sin(b)+Y*cos(b)]}
 for(const front of[false,true]){
  c.save();if(!front){c.beginPath();c.rect(-3,-3,6,6);c.arc(0,0,R*.997,0,TAU,true);c.clip('evenodd')}
  const half=(x,y,b,o,w)=>{c.beginPath();c.ellipse(0,0,x,y,b,front?0:PI,front?PI:TAU);T.line(o,w)}
  const n=Math.round(6+22*k[2]);for(let j=0;j<n;j++){const f=j/(n-1);half(.50+.095*f,.102+.054*f,tilt+f*.07,.72,1)}
  half(.44,.150,.38,.55,1)
  const N=120;for(let j=0;j<N;j++){const u=j*TAU/N+t*.026+m[0]*.3;if((sin(u)>0)!==front)continue;const p=at(u,.632,.178,tilt);T.ball(p[0],p[1],.0028+.0036*(.5+.5*sin(u*2+1)))}
  const u=.44+t*.064;if((sin(u)>0)===front){const p=at(u,.44,.150,.38);T.ball(p[0],p[1],.034,'coral')}
  c.restore()}},
pearl(c,T,a,k,t){const n=1+Math.round(k[0]*8),r0=.215*(1.25+.9*k[1]);for(let j=0;j<n;j++){T.ring(0,0,r0+j*(.0145+.002*sin(t*.5-j*.5)));T.line(.62-.36*j/n,1)}},
// One curve, repeated with a small shift. It opens, closes to a point and opens again.
wave(c,T,a,k,t,px,m,night,w){
 const n=4+Math.round(k[0]*18),r=.12+.42*k[1],gap=.004+.032*k[2],X=min(2.7,max(.9,w*.82))/2,grow=(X/.45)**.45,b=.10*sin(t*.42),q=.05*sin(t*.31+1),A=[-X,.13+q*.3],B=[X,-.135-q*.3]
 for(let j=0;j<n;j++){const d=(j-(n-1)/2)*gap;c.beginPath();c.moveTo(...A);c.bezierCurveTo(-X*.585,-(r+q+d+.03)*grow,X*.64,(r+b+d+.03)*grow,...B);T.line(.80,1.05)}
 T.ball(...A,.042);T.ball(...B,.042,'coral')},
// A woven ribbon closed into a loop. It turns over once on the way round, so the threads meet themselves.
infinity(c,T,a,k,t,px){
 const n=3+Math.round(k[0]*7.5),W=.03+.13*k[1],A=.385,ay=.55*sin(t*.21),ax=.55+(k[2]-.5)*1.2+.18*sin(t*.16),mid=u=>{const s=sin(u),q=1+s*s;return[A*cos(u)/q,A*1.05*s*cos(u)/q,.12*s]}
 const at=(u,d)=>{const p=mid(u),e=.001,b=mid(u-e),f=mid(u+e),X=f[0]-b[0],Y=f[1]-b[1],l=hypot(X,Y),w=u/2+t*.25;return tilt([p[0]-Y/l*d*cos(w),p[1]+X/l*d*cos(w),p[2]+d*sin(w)],ax,ay)}
 space(c,T,px,[...each(n,f=>span(400,u=>at(u*TAU,W*sin(7.5*u*TAU+f*TAU)))),...[-1,1].map(d=>span(240,u=>at(u*TAU,d*W*.74)))],.24,[[...at(t*.3+.5,0),.043]])},
// One circle, leaned and copied round, then again in the mirror. It breathes between a ball and an open ring.
sphere(c,T,a,k,t,px){
 const n=8+Math.round(k[0]*14),g=clamp((1-cos(t*.28))*k[1]),i=.98-.30*g,R=.40-.125*g,d=g*R*sin(i),ax=-.42+(k[2]-.5)*1.4+.22*sin(t*.17)
 space(c,T,px,[-1,1].flatMap(m=>each(n,f=>{const b=f*TAU+t*.08,C=cos(b),s=sin(b);return span(90,v=>{const u=v*TAU,x=R*cos(u)*cos(i),y=d+R*sin(u);return tilt([C*x-s*y,s*x+C*y,m*R*cos(u)*sin(i)],ax,0)})})),.46,[],.80)},
// Circles inside circles. Each one turns a moment after the one outside it.
turning(c,T,a,k,t,px){
 const n=7+Math.round(k[0]*20);space(c,T,px,span(n-1,f=>{const R=.075+.285*f,b=t*.42-f*(.3+4.4*k[1]);return span(110,v=>tilt([R*cos(v*TAU),R*sin(v*TAU),0],1.9*k[2]*sin(b)-.35,1.6*k[2]*cos(b*.7)))}),.30,[[0,0,0,.046]])},
// One sine wave across and one down. The line closes on itself.
crossed(c,T,a,k,t,px){
 const n=2+Math.round(k[0]*10);space(c,T,px,span(n-1,f=>{const h=(f-.5)*.88*k[1]+.12*sin(t*.2);return span(360,v=>{const u=v*TAU;return tilt([.40*sin(2*u+h),.30*sin(3*u),.34*k[2]*cos(u+h)],.16*sin(t*.15),.28*sin(t*.12))})}),.05+.38*k[2])},
// Thin rings around a pearl. Agree brings them into one plane.
orbit(c,T,a,k,t,px,m){
 const n=1+Math.round(k[0]*3),R=.135;for(let j=0;j<n;j++){const r=.395-.062*j,own=1-k[2],ax=1.22+own*(.42*sin(t*.16+j*2.1)-.55*j*.5),ay=.35+m[0]*.4,az=-.32+own*(j*1.05+.12*sin(t*.13+j)),q=u=>{const p=spin([r*cos(u),r*sin(u)*mix(.55,1,k[1]),0],ax,ay);return[p[0]*cos(az)-p[1]*sin(az),p[0]*sin(az)+p[1]*cos(az),p[2]]}
  for(let h=0;h<24;h++){let on=false,z=0;c.beginPath();for(let i=0;i<=10;i++){const p=q((h*10+i)/240*TAU);z+=p[2]/11;if(p[2]<0&&hypot(p[0],p[1])<R*.995){on=false;continue}on?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]);on=true}const f=clamp(.5+z/r/1.7);c.lineCap='butt';T.line(.26+.70*f,.8+.55*f)}
  const p=q(t*(.26-.04*j)+j*2.3+.6);if(p[2]>0||hypot(p[0],p[1])>R+.02)T.ball(p[0],p[1],j?.018:.027,j?'pearl':'coral')}},
// Even rings leave one still point and fade.
ripple(c,T,a,k,t){const n=5+Math.round(k[0]*14),r=.30+.34*k[1],s=mix(1,.22,k[2]);for(let j=0;j<n;j++){const f=((j+t*.38)%n)/n;T.ring(0,0,f*r,f*r*s);T.line((1-f)**.8*.98*clamp(f*8),1.5)}T.ball(0,0,.055,'coral')},
// Clear discs slide over each other. Where they meet, the light grows.
glass(c,T,a,k,t,px){const n=3+Math.round(k[0]*5),w=mix(.2,1.2,k[1]);for(let j=0;j<n;j++){const u=j*w+t*.2,m=(n-1)/2*w+t*.2;pane(c,px,.19*cos(u)-.09*cos(m),.125*sin(u)-.06*sin(m),.25+.022*j,.37*k[2],.85)}},
// Every disc drifts on its own path. shaders.js puts the pearl where all of them overlap.
agree(c,T,a,k,t,px){const n=3+Math.round(k[0]*8),far=.02+.375*k[1]*(.5-.5*cos(t*.32))**1.2,r=.17+.22*k[2];for(let j=0;j<n;j++){const b=j/n*TAU+t*(j%2?.11:.17),w=far*(.72+.28*sin(t*.4+j*2.1));pane(c,px,w*cos(b)*1.25,w*sin(b),r,.055,.82)}},
// Every circle passes through the same pearl. That rule draws the whole shape.
point(c,T,a,k,t,px){const n=7+Math.round(k[0]*16),q=.105+.10*k[2],h=q*(.12+.8*k[1]+.30*cos(t*.3));c.rotate(.85+.3*sin(t*.17));c.translate(0,-.025);for(let j=0;j<n;j++){const b=j/n*TAU+t*.07,x=q*cos(b),y=q*sin(b);pane(c,px,x,y,hypot(x,y+h),.055,.74)}T.ball(0,-h,.042)},
}
let LIT=2.16
