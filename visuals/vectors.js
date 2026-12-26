// Lines, pearls and keys, drawn over the shader. The origin is the subject's center and one unit is one frame height.
// c is the canvas, a holds colors as text, k the three sliders, px one screen pixel in units.
const PI=Math.PI,TAU=PI*2,{sin,cos,abs,min,max,sqrt,hypot,floor,exp}=Math
const mix=(a,b,f)=>a+(b-a)*f,clamp=x=>max(0,min(1,x)),rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16))
const blend=(a,b,f)=>{const x=rgb(a),y=rgb(b);return '#'+x.map((v,i)=>Math.round(mix(v,y[i],f)).toString(16).padStart(2,'0')).join('')}
const fade=(h,a)=>h+Math.round(clamp(a)*255).toString(16).padStart(2,'0')
function rng(s){return()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296)}
// A small pearl by the same recipe as the large one, painted once for each tint and light direction.
const beads=new Map()
function bead(kind,a,lit){
 const step=Math.round(lit*8),key=[kind,step,a[3],a[4]].join();if(beads.has(key))return beads.get(key)
 if(beads.size>60)beads.clear()
 const N=220,e=document.createElement('canvas');e.width=e.height=N;const g=e.getContext('2d'),im=g.createImageData(N,N),d=im.data,turn=step/8-2.16,C=cos(turn),S=sin(turn),q2=x=>x*x,co=rgb(a[4]).map((n,i)=>(n-[232,120,104][i])*.8),wa=rgb(a[3]).map((n,i)=>(n-[230,183,174][i])*.6)
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
  const X=(i+.5)*2/N-1,Y=1-(j+.5)*2/N,q=X*X+Y*Y;if(q>1)continue
  const x=C*X+S*Y,y=-(C*Y-S*X),z=sqrt(1-q),l=clamp(.62+.79*(-.56*x-.73*y+.36*z)),b=.6*x+.8*y,edge=(1-z)**2,shine=exp(-(q2(x+.36)+q2(y+.54))*12),hot=exp(-(q2(x+.39)+q2(y+.54))*155),o=(j*N+i)*4
  const band=.5+.5*sin(z*12+x*3+y*4),f=sin(6*z+3*y+2*x),caustic=exp(-q2(y-.65+x*.32)*28)*(.4+.6*z)
  for(let m=0;m<3;m++){let n=kind==='coral'?[177+76*l,42+86*l,37+56*l][m]+co[m]:[49+194*l,82+149*l,139+71*l][m]
   if(kind!=='coral'){n+=[17,18,29][m]*band+[21,-6,-13][m]*f;n=mix(n,[255,158,128][m]+co[m],caustic*.82);n=mix(n,[249,206,204][m]+wa[m],exp(-q2(b-.25)*19)*.68);n=mix(n,[174,219,244][m],exp(-q2(y+.2-x*.34)*29)*.37)}
   d[o+m]=mix(n,[255,241,211][m],edge*.98)+shine*(kind==='coral'?76:49)+hot*170}
  d[o+3]=255*clamp((1-q)*N*.27)}
 g.putImageData(im,0,0);beads.set(key,e);return e}
function tools(c,a,lit,px,night){
 return{
  ball(x,y,r,kind='pearl'){c.drawImage(bead(kind,a,lit),x-r,y-r,2*r,2*r)},
  line(o=1,w=1){c.strokeStyle=fade(a[5],o);c.lineWidth=w*px;c.stroke()},
  path(n,f){c.beginPath();for(let i=0;i<=n;i++){const p=f(i/n);p?c.lineTo(p[0],p[1]):c.moveTo(...f((i+1)/n)||[0,0])}},
  ring(x,y,rx,ry=rx,turn=0){c.beginPath();c.ellipse(x,y,rx,ry,turn,0,TAU)}}}
// Turn a point in space and drop it on the page. Returns x, y, depth.
const spin=(p,ax,ay)=>{let[x,y,z]=p;let s=sin(ay),k=cos(ay);[x,z]=[k*x+s*z,-s*x+k*z];s=sin(ax);k=cos(ax);[y,z]=[k*y-s*z,s*y+k*z];return[x,y,z]}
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
// The same ribbon, closed into a loop with one crossing.
infinity(c,T,a,k,t){
 const n=4+Math.round(k[0]*16),S=.43,fan=.04+.42*k[1],lean=(k[2]-.5)*.9+.05*sin(t*.2),at=(u,d)=>{const s=sin(u),q=1+s*s,open=1+.12*sin(t*.35);return[S*cos(u)/q*(1+d*fan*.42),S*s*cos(u)/q*1.02*(1+d*fan*2.1*open)]}
 c.rotate(-lean);for(let j=0;j<n;j++){const d=n>1?j/(n-1)*2-1:0;T.path(260,u=>at(u*TAU,d));T.line(.78,1.05)}
 const p=at(t*.22+.35,0);T.ball(p[0],p[1],.042)},
// One circle turning in space. The lines gather at the edge and leave the middle open.
sphere(c,T,a,k,t){const n=14+Math.round(k[0]*50),r=.35,o=mix(.03,.27,k[1]);c.rotate(t*.05);for(let j=0;j<n;j++){const f=j/n;T.ring(0,0,r,max(.004,o+.20*k[2]*cos(f*TAU+t*.3)),f*PI);T.line(.66,1)}},
// Thin rings around a pearl. Agree brings them into one plane.
orbit(c,T,a,k,t,px,m){
 const n=1+Math.round(k[0]*3),R=.135;for(let j=0;j<n;j++){const r=.395-.062*j,own=1-k[2],ax=1.22+own*(.42*sin(t*.16+j*2.1)-.55*j*.5),ay=.35+m[0]*.4,az=-.32+own*(j*1.05+.12*sin(t*.13+j)),q=u=>{const p=spin([r*cos(u),r*sin(u)*mix(.55,1,k[1]),0],ax,ay);return[p[0]*cos(az)-p[1]*sin(az),p[0]*sin(az)+p[1]*cos(az),p[2]]}
  let on=false;c.beginPath();for(let i=0;i<=240;i++){const p=q(i/240*TAU);if(p[2]<0&&hypot(p[0],p[1])<R*.995){on=false;continue}on?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]);on=true}T.line(.86,1.2)
  const p=q(t*(.26-.04*j)+j*2.3+.6);if(p[2]>0||hypot(p[0],p[1])>R+.02)T.ball(p[0],p[1],j?.018:.027,j?'pearl':'coral')}},
// Even rings leave one still point and fade.
ripple(c,T,a,k,t){const n=5+Math.round(k[0]*14),r=.30+.34*k[1],s=mix(1,.22,k[2]);for(let j=0;j<n;j++){const f=((j+t*.38)%n)/n;T.ring(0,0,f*r,f*r*s);T.line((1-f)**.8*.98*clamp(f*8),1.5)}T.ball(0,0,.055,'coral')},
// Clear discs slide over each other. Where they meet, the color grows.
glass(c,T,a,k,t,px,m,night){const n=3+Math.round(k[0]*5);for(let j=0;j<n;j++){const u=j*mix(.25,1.1,k[1])+t*.20,r=.205+.018*j;T.ring(.155*sin(u),.10*cos(u*1.0),r);c.save();c.globalCompositeOperation='screen';c.fillStyle=fade(night?blend(a[2],a[3],.3+.5*j/(n-1)):blend(a[3],a[4],j/(n-1)*.6),.05+.24*k[2]);c.fill();c.restore();T.line(.80,1.25)}},
}
let LIT=2.16
