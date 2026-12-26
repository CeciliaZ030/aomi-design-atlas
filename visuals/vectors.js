// Lines, pearls and keys, drawn over the shader. The origin is the subject's center and one unit is one frame height.
// c is the canvas, a holds colors as text, k the three sliders, px one screen pixel in units.
const PI=Math.PI,TAU=PI*2,{sin,cos,abs,min,max,sqrt,hypot,floor,exp}=Math
const mix=(a,b,f)=>a+(b-a)*f,clamp=x=>max(0,min(1,x)),rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16))
const blend=(a,b,f)=>{const x=rgb(a),y=rgb(b);return '#'+x.map((v,i)=>Math.round(mix(v,y[i],f)).toString(16).padStart(2,'0')).join('')}
const fade=(h,a)=>h+Math.round(clamp(a)*255).toString(16).padStart(2,'0')
function rng(s){return()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296)}
// A small pearl, painted once for each tint and light direction.
const beads=new Map()
function bead(kind,a,lit){
 const step=Math.round(lit*4),key=[kind,step,a[1],a[2],a[3],a[4],a[5]].join();if(beads.has(key))return beads.get(key)
 if(beads.size>90)beads.clear()
 const N=128,e=document.createElement('canvas');e.width=e.height=N;const g=e.getContext('2d'),im=g.createImageData(N,N),d=im.data,L=[cos(step/4),-sin(step/4)],co=rgb(a[4]),air=rgb(a[2]),mid=rgb(a[1]),warm=rgb(a[3]),light=rgb(a[5])
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
  const x=(i+.5)*2/N-1,y=(j+.5)*2/N-1,q=x*x+y*y;if(q>1)continue
  const z=sqrt(1-q),s=x*L[0]+y*L[1],l=clamp(.5+s*.62+z*.12),o=(j*N+i)*4,h=exp(-((x-L[0]*.5)**2+(y-L[1]*.5)**2)*16),rim=(1-z)**2.4,band=exp(-((s+.42)**2)*16),sea=exp(-((s-.05)**2)*14)
  for(let m=0;m<3;m++){let v=kind==='coral'?co[m]*(.52+.62*l):mix(mix(mid[m],[214,196,196][m],.55),[250,245,236][m],clamp(l*1.35))
   if(kind!=='coral'){v=mix(v,mix(co[m],warm[m],.55),band*.62);v=mix(v,mix(air[m],[214,232,224][m],.5),sea*.42)}
   v=mix(v,mix(warm[m],light[m],.6),rim*.7)+h*(kind==='coral'?95:42);d[o+m]=v}
  d[o+3]=255*clamp((1-q)*N*.27)}
 g.putImageData(im,0,0);beads.set(key,e);return e}
function tools(c,a,lit,px,night){
 const T={
  ball(x,y,r,kind='pearl'){c.drawImage(bead(kind,a,lit),x-r,y-r,2*r,2*r)},
  line(col,w=1){c.strokeStyle=col;c.lineWidth=w*px;c.stroke()},
  path(n,f){c.beginPath();for(let i=0;i<=n;i++){const p=f(i/n);c.lineTo(p[0],p[1])}},
  glint(x,y,r,o=1){c.save();c.translate(x,y);c.globalAlpha=clamp(o);c.fillStyle=a[5];c.beginPath();for(let j=0;j<4;j++){c.rotate(PI/2);c.moveTo(0,-r);c.quadraticCurveTo(.05*r,-.05*r,r,0);c.lineTo(0,0)}c.fill();c.restore()},
  thread:night?a[5]:blend(a[5],'#ffffff',.5)}
 return T}
// Turn a point in space and drop it on the page. Returns x, y, depth.
const spin=(p,ax,ay)=>{let[x,y,z]=p;let s=sin(ay),k=cos(ay);[x,z]=[k*x+s*z,-s*x+k*z];s=sin(ax);k=cos(ax);[y,z]=[k*y-s*z,s*y+k*z];return[x,y,z]}
const VECTORS={
planet(c,T,a,k,t,px,m){
 const R=.25,tilt=-.40+.05*sin(t*.23)+m[1]*.12,at=(u,x,y,b)=>{const X=x*cos(u),Y=y*sin(u);return[X*cos(b)-Y*sin(b),X*sin(b)+Y*cos(b)]}
 for(const front of[false,true]){
  c.save();if(!front){c.beginPath();c.rect(-3,-3,6,6);c.arc(0,0,R*.997,0,TAU,true);c.clip('evenodd')}
  const half=(x,y,b,col,w,dot)=>{c.save();c.beginPath();c.ellipse(0,0,x,y,b,front?0:PI,front?PI:TAU);if(dot)c.setLineDash([px,px*5]);T.line(col,w);c.restore()}
  const n=Math.round(14+46*k[2]);for(let j=0;j<n;j++){const f=j/n;half(.50+.095*f,.102+.054*f,tilt+f*.07,fade(T.thread,j%7?.42:.9),j%7?.7:1.2)}
  half(.625,.182,tilt,fade(T.thread,.8),1.1);half(.43,.147,.38,fade(T.thread,.7),.9);half(.40,.375,-.3,fade(T.thread,.6),.8,true);half(.475,.206,-.97,fade(T.thread,.6),.8);half(.353,.322,0,fade(T.thread,.45),.8);half(.725,.238,tilt,fade(T.thread,.6),1,true)
  const N=150;for(let j=0;j<N;j++){const u=j*TAU/N+t*.026+m[0]*.3;if((sin(u)>0)!==front)continue;const p=at(u,.592,.164,tilt);T.ball(p[0],p[1],.0022+.0040*(.5+.5*sin(u*5)))}
  const sat=(u,x,y,b,r,kind)=>{if((sin(u)>0)===front){const p=at(u,x,y,b);T.ball(p[0],p[1],r,kind)}}
  sat(2.55+t*.047,.625,.182,tilt,.055);sat(.44+t*.064,.43,.147,.38,.033,'coral');sat(5.79+t*.046,.475,.206,-.97,.019)
  c.restore()}
 const r=rng(5);for(let j=0;j<20;j++){const x=r()*1.7-.9,y=r()*1-.5,s=.004+r()**3*.018;if(hypot(x,y)>.29)T.glint(x,y,s,.45+.5*sin(t*(.5+r())+j*2))}},
gate(c,T,a,k,t,px){},
dial(c,T,a,k,t,px,m,night){
 const R=.36,ink=night?a[5]:blend('#233d69',a[0],.4),ring=(r,w,o)=>{c.beginPath();c.arc(0,0,r*R,0,TAU);T.line(fade(ink,o),w)},s=mix(1,.55,k[2])
 c.save();c.scale(1,s);ring(.995,1.6,.9);ring(.965,.6,.7);ring(.86,.6,.6);ring(.80,1.8,.9);
 c.save();c.rotate(t*.02);for(let j=0;j<240;j++){const u=j/240*TAU,l=j%20===0?.085:j%10===0?.06:.03;c.beginPath();c.moveTo(cos(u)*.96*R,sin(u)*.96*R);c.lineTo(cos(u)*(.96-l)*R,sin(u)*(.96-l)*R);T.line(fade(ink,j%10?.5:.95),j%10?.6:1.2)}c.restore()
 c.save();c.beginPath();c.arc(0,0,.79*R,0,TAU);c.clip();const n=8+Math.round(k[1]*16);c.rotate(-t*.03)
 for(let j=0;j<n;j++)for(const d of[-1,1])for(let q=0;q<2;q++){T.path(26,u=>{const r=mix(.30,.79,u),b=j*TAU/n+d*sin(u*PI)*(1.9/n)*(1+q*.35);return[cos(b)*r*R,sin(b)*r*R]});T.line(fade(T.thread,q?.4:.92),q?.6:1.3)}
 for(const r of[.285,.54,.56])ring(r,r===.54?1.3:.6,.75);c.restore()
 for(let j=0;j<n;j++){const u=j*TAU/n-t*.03;T.ball(cos(u+PI/n)*.55*R,sin(u+PI/n)*.55*R,.0052)}c.restore()
 const u=-.35+t*.05;T.ball(cos(u)*1.0*R,sin(u)*1.0*R*s,.030);const v=u+2.5;T.ball(cos(v)*.80*R,sin(v)*.80*R*s,.015,'coral')},
armillary(c,T,a,k,t,px,m,night){
 const n=3+Math.round(k[0]*5),items=[],settle=k[2],ink=night?a[2]:a[0]
 for(let j=0;j<n;j++){const r=.40-.028*j,ax=mix(.35+j*.62+t*.10*(j%2?1:-1),1.18,settle),ay=mix(j*1.1+t*.13*(j%2?-1:1),.4,settle)+m[0]*.5,w=(.006+.012*k[1])*(j%3===1?.6:1),N=110
  for(let i=0;i<N;i++){const f=u=>spin([r*cos(u),r*sin(u),0],ax,ay),p=f(i/N*TAU),q=f((i+1.2)/N*TAU);items.push({z:(p[2]+q[2])/2,d(){const s=clamp(.5+.5*(p[1]*-sin(LIT)+p[0]*cos(LIT))/r),z=clamp((this.z/r+1)/2);c.lineCap='butt';c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(q[0],q[1]);c.lineWidth=w*(.75+.5*z);c.strokeStyle=blend(blend(ink,a[1],z*.8),a[5],s*s*.9);c.stroke();c.beginPath();c.moveTo(p[0],p[1]-w*.22);c.lineTo(q[0],q[1]-w*.22);c.lineWidth=w*.16;c.strokeStyle=fade(a[5],.25+.7*s*z);c.stroke()}})}
  for(let b=0;b<2;b++){const u=t*(.22+.05*j)+j*2.1+b*PI,p=spin([r*cos(u),r*sin(u),0],ax,ay),R=b?.009:.017-.001*j;items.push({z:p[2]+.02,d(){T.ball(p[0],p[1],R*(1+.25*p[2]/r),j===1&&!b?'coral':'pearl')}})}}
 items.push({z:0,d(){T.ball(0,0,.115)}});items.sort((x,y)=>x.z-y.z).forEach(i=>i.d())
 for(let j=0;j<3;j++){c.beginPath();c.ellipse(0,0,.46+j*.035,.46+j*.035,0,0,TAU);if(j)c.setLineDash([px*(j===1?1:7),px*6]);T.line(fade(T.thread,.42),.8);c.setLineDash([])}
 for(let j=0;j<72;j++){const u=j/72*TAU+t*.01,l=j%6?.008:.018;c.beginPath();c.moveTo(cos(u)*.46,sin(u)*.46);c.lineTo(cos(u)*(.46-l),sin(u)*(.46-l));T.line(fade(T.thread,.6),.8)}},
guilloche(c,T,a,k,t,px,m,night){
 const p=6+Math.round(k[0]*18),L=6+Math.round(k[1]*18),br=1+.03*sin(t*.4),f=1.15
 const band=(r0,amp,n,col,o,w,s)=>{for(let j=0;j<L;j++){const q=j/L*TAU;T.path(n*26,u=>{const b=u*TAU,r=(r0+amp*sin(b*n+q+t*s)+amp*.32*sin(b*n*2-q*2+t*s*1.7))*br*f;return[r*cos(b+t*s*.12),r*sin(b+t*s*.12)]});T.line(fade(col,j%3?o*.55:o),w)}}
 band(.335,.050+.03*k[2],p,T.thread,.95,.95,.35);band(.235,.055+.03*k[2],Math.max(4,p>>1),blend(a[4],a[5],.35),.95,.9,-.3);band(.13,.045,Math.max(3,p>>1),a[2],.95,.9,.4)
 for(const[r,w]of[[.415,1.6],[.424,.6],[.287,.8],[.182,.8],[.07,1.2]]){c.beginPath();c.arc(0,0,r*f,0,TAU);T.line(fade(T.thread,.85),w)}
 for(let j=0;j<p*2;j++){const u=j/p/2*TAU+t*.012;T.ball(cos(u)*.442*f,sin(u)*.442*f,j%2?.0035:.0068)}
 T.ball(0,0,.060+.003*sin(t))},
loom(c,T,a,k,t,px,m,night,w){
 const n=36+Math.round(k[0]*130),spread=.16+.42*k[1],tw=mix(.6,3.2,k[2]),W=w*.62,strands=[]
 for(let j=0;j<n;j++){const v=j/(n-1)-.5;strands.push([v,u=>{const s=u*2-1,o=abs(s)**1.25,b=v*tw*PI*(s>0?1:.75)+t*.10+s*1.4;const r=spread*o+.030;return[s*W,r*sin(b)*(1+.18*sin(t*.3+s*3))+.055*sin(s*3.2+t*.35)*o+(s>0?-.10:.08)*o*o]}])}
 strands.forEach(([v,f],j)=>{T.path(70,f);T.line(fade(j%11===5?blend(a[4],a[3],.3):T.thread,j%6?.34:.85),j%6?.7:1.25)})
 for(let j=0;j<22;j++){const s=strands[(j*37)%n],u=(t*.035*(1+(j%3)*.3)+j*.618)%1,p=s[1](u);T.ball(p[0],p[1],j%5?.0062:.0115,j%7===3?'coral':'pearl')}
 for(const[r,l,o]of[[.112,5,1],[.100,1,.8],[.125,1,.7],[.137,.7,.5]]){c.beginPath();c.ellipse(0,0,r*.42,r,0,0,TAU);T.line(fade(l===5?blend(a[1],a[5],.75):T.thread,o),l)}
 c.save();c.beginPath();c.rect(0,-1,3,2);c.clip();strands.forEach(([v,f],j)=>{if(j%2)return;T.path(18,u=>f(.5+u*.10));T.line(fade(T.thread,.6),.8)});c.restore()
 for(let j=0;j<26;j++){const u=j/26*TAU+t*.05;T.ball(cos(u)*.137*.42,sin(u)*.137,.0036)}},
lace(c,T,a,k,t,px){
 const n=9+Math.round(k[0]*10),L=14+Math.round(k[1]*40),turn=mix(.1,.9,k[2]);c.rotate(t*.018)
 for(let j=0;j<L;j++){const f=j/L;T.path(n*36,u=>{const b=u*TAU,r=.245+f*.075+sin(b*n+f*TAU*turn+t*.22)*(.105-.02*f);return[r*cos(b+f*.16),r*sin(b+f*.16)]});T.line(fade(T.thread,j%7?.42:1),j%7?.7:1.2)}
 for(let j=0;j<n;j++){const b=j/n*TAU+PI/2/n;T.path(40,u=>{const q=b+(u-.5)*TAU/n,r=.395+.028*sin(u*PI);return[r*cos(q),r*sin(q)]});T.line(fade(T.thread,.95),1.1);T.path(40,u=>{const q=b+(u-.5)*TAU/n,r=.387+.022*sin(u*PI);return[r*cos(q),r*sin(q)]});T.line(fade(T.thread,.55),.7)
  T.ball(.372*cos(b),.372*sin(b),.0125);for(const d of[-.3,.3])T.ball(.432*cos(b+d/n*3),.432*sin(b+d/n*3),.0042);T.ball(.440*cos(b),.440*sin(b),.0065)}
 c.rotate(-t*.05);for(let q=0;q<3;q++)for(let j=0;j<12;j++){T.path(30,u=>{const r=.118*sin(u*PI)**.8*(1-q*.22),b=j/12*TAU+(u-.5)*.5*(1-q*.2);return[r*cos(b),r*sin(b)]});T.line(fade(T.thread,q?.5:.9),q?.6:1)}T.ball(0,0,.026)},
strands(c,T,a,k,t,px,m,night,w){
 const n=5+Math.round(k[0]*13),W=w*.6,r=rng(9)
 for(let j=0;j<n;j++){const x0=-W+r()*W*.9,x1=x0+W*(.55+r()*.9),y0=-.62-r()*.05,y1=-.62,sag=(.45+.62*r())*mix(.6,1.35,k[1]),sw=.035*sin(t*(.35+r()*.25)+j)*(.4+k[2]*1.8),big=r()>.55,size=big?.017+r()*.010:.0075+r()*.004,f=u=>{const s=4*u*(1-u);return[mix(x0,x1,u)+sw*s*(1+.4*sin(u*6)),mix(y0,y1,u)+sag*s+.012*sin(t*.8+u*8+j)*s*k[2]]}
  let len=0,p=f(0);const pts=[[0,0]];for(let i=1;i<=140;i++){const q=f(i/140);len+=hypot(q[0]-p[0],q[1]-p[1]);pts.push([len,i/140]);p=q}
  T.path(90,f);T.line(fade(T.thread,.8),.9);const gap=size*(big?3.1:2.12);let s=gap/2,i=1,id=0;while(s<len){while(pts[i][0]<s)i++;const e=(s-pts[i-1][0])/(pts[i][0]-pts[i-1][0]),q=f(mix(pts[i-1][1],pts[i][1],e));T.ball(q[0],q[1],size*(big?(id%4?.55:1.25):1),big&&id%16===8?'coral':'pearl');s+=gap;id++}
  if(j%3===0){const q=f(.5);T.path(1,u=>[q[0],q[1]+u*.10]);T.line(fade(T.thread,.9),1);T.ball(q[0],q[1]+.125,.028)}}
 for(let j=0;j<14;j++)T.glint((r()-.5)*W*2,r()*1-.5,.006+r()*.014,.4+.6*sin(t*(.6+r())+j))},
keys(c,T,a,k,t,px,m,night,w){
 const N=Math.round(mix(15,30,k[0])),M=N,X=Math.round(N*1.6),S=1.9/N,amp=.05+.42*k[1],f=1.15,cam=[0,.62,1.35],proj=(x,y,z)=>{const Y=y-cam[1],Z=cam[2]-z,q=.55,yy=Y*cos(q)+Z*sin(q),zz=Z*cos(q)-Y*sin(q);return[x/zz*f,-yy/zz*f+.04,zz]}
 const low=night?blend(a[0],a[1],.55):blend(a[5],'#ffffff',.3),r=rng(12),ang=mix(-.5,.5,k[2]),hero=[floor(X*.59),floor(N*.60)]
 const face=(p,col)=>{c.beginPath();p.forEach(q=>c.lineTo(q[0],q[1]));c.closePath();c.fillStyle=c.strokeStyle=col;c.lineWidth=S*.16;c.lineJoin='round';c.fill();c.stroke()}
 const list=[];for(let j=0;j<M+3;j++)for(let i=0;i<X;i++){const h=r(),x=(i-X/2+.5)*S*1.25,z=(j-N*.5)*S*1.06,ph=(x*cos(ang)+z*sin(ang))*3.4-t*.7,wv=sin(ph)*.5+.5,y=amp*wv**2.2*(1-.35*clamp(z+.4))+.012*sin(ph*2.3+j);const is=i===hero[0]&&j===hero[1];
  let top=is?a[4]:h<.10?blend(a[3],a[5],.2):h<.24?blend(a[2],a[5],.2):h<.40?a[1]:h<.55?blend(a[3],a[5],.35):low;top=blend(top,night?a[2]:a[1],clamp(wv*wv-.15)*.62*(is?0:1));list.push([x,is?max(y,amp*.8)-.012*(1+sin(t*2)):y,z,top,is,h,wv])}
 for(const[x,y,z,top,is,h,wv]of list){const s=S*.52,b=S*.30,H=S*.62,A=(X,Y,Z)=>proj(x+X,y+Y,z+Z),q=s*.80
  const P=[A(-q,H,-q),A(q,H,-q),A(q,H,q),A(-q,H,q)],B=[A(-s,0,-s),A(s,0,-s),A(s,0,s),A(-s,0,s)];if(B[3][1]<-.75||P[0][1]>.75||abs(P[0][0])>w*.6+.12)continue
  const far=clamp((B[0][2]-1.15)*.75),haze=v=>blend(v,night?blend(a[0],a[1],.6):blend(a[2],a[5],.35),far*.55),dk=night?a[0]:blend(a[0],a[1],.35),lx=cos(LIT)
  face([P[3],P[2],B[2],B[3]],haze(blend(top,dk,.40)));if(x<0)face([P[1],P[2],B[2],B[1]],haze(blend(top,lx>0?a[5]:dk,.32)));else face([P[0],P[3],B[3],B[0]],haze(blend(top,lx<0?a[5]:dk,.32)))
  face(P,is?top:haze(blend(top,a[5],.10+.38*clamp(wv))))
  if(h>.30){const d=A(-q*.25,H,-q*.15),e=A(q*.30,H,-q*.15);c.beginPath();c.moveTo(e[0],e[1]);c.lineTo(d[0],d[1]);T.line(fade(night||is?a[5]:dk,.75*(1-far)),1.2)}
  if(is){const g=A(0,H,0),R=S*1.5,G=c.createRadialGradient(g[0],g[1],0,g[0],g[1],R);G.addColorStop(0,fade(a[4],.6));G.addColorStop(1,fade(a[4],0));c.save();c.globalCompositeOperation='screen';c.fillStyle=G;c.fillRect(g[0]-R,g[1]-R,2*R,2*R);c.restore()}}
 for(let j=0;j<16;j++){const x=(r()-.5)*2,z=-r()*.8,y=amp+.12+r()*.35+.03*sin(t+j),p=proj(x,y,z);T.ball(p[0],p[1],(.006+r()*.014),j===5?'coral':'pearl')}},
veil(c,T,a,k,t,px,m,night,w){},
drop(c,T,a,k,t,px){const r=rng(21);c.save();for(let j=0;j<9;j++){const x=(r()-.5)*1.5,y=-.5+r()*.5;T.glint(x,y,.005+r()*.012,.35+.6*sin(t*.7+j*2))}c.restore()},
}
let LIT=2.2
