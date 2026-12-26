// Written by scripts/scenes.py. Change the sketch, not this file.
SETS.push((()=>{
const LOW=`float land(vec2 p,float from){float m=smoothstep(from,from+7.,p.y);return dunes(p*vec2(.62,.8)+vec2(3.,2.))*1.15*m+.10*m-.30;}`
const FIELD=`vec3 shade(vec3 p,vec3 n,vec3 rd,float id){if(id<1.5)return sand(p,n,rd);if(id<2.5)return asPearl(n);if(id<3.5)return asCoral(n,rd);if(id<4.5)return asChrome(n);return asGlass(n,rd);}`
const SCENES={
infinity:LOW+`vec2 map(vec3 p){return un(vec2((p.y-land(p.xz,16.))*.7,1.),vec2(balls(p),2.));}`+FIELD+`vec3 img(vec2 uv,vec2 P,vec2 q){begin();WATER=1.;vec3 c=scene(P);return c;}`,
agree:LOW+`vec2 map(vec3 p){return vec2((p.y-land(p.xz,17.))*.7,1.);}`+FIELD+`
// Seven clear discs stand in the water like suns that have not agreed yet. The pearl is the part they share.
vec3 discs(vec3 o,vec3 d,vec3 c,float lim,float wide){float s=(11.-o.z)/d.z;if(s<0.||s>lim)return c;vec2 p=(o+d*s).xy-vec2(0.,1.95);float e=s*1.5/(R.y*LENS_)*wide,all=1.,g=.5+.5*cos(t*.30),far=.10+1.75*pow(1.-g,1.2),r=2.95;vec2 m=vec2(0.);float ln=0.,li=0.;
 for(int j=0;j<7;j++){float f=float(j),a=f/7.*TAU+t*(mod(f,2.)>.5?.10:.15),w=far*(.72+.28*sin(t*.35+f*2.1));vec2 q=vec2(w*cos(a)*1.55,w*sin(a)*.62);m+=q/7.;float k=length(p-q)-r;all*=1.-smoothstep(0.,e,k);ln=max(ln,(1.-smoothstep(.006,.006+e,abs(k)))*.92);li+=(1.-smoothstep(0.,e,k))*(.012+.075*smoothstep(-r*.55,0.,k));}
 c=mix(c,vec3(.97,.90,.89),min(li,.6));vec2 v=(p-m)/(r*1.02);if(all>0.&&dot(v,v)<1.)c=mix(c,pearl(v,t*.13),all);return mix(c,vec3(1.,.985,.96),min(1.,pageLines*(ln)));}
vec3 img(vec2 uv,vec2 P,vec2 q){begin();WATER=1.;vec3 d=ray(P),c=scene(P);float w=d.y<-.0005?-EYE.y/d.y:1e5;vec2 h=trace(EYE,d,50.,90);c=discs(EYE,d,c,min(h.x<0.?1e4:h.x,w),1.);if(EYE.z+d.z*w<11.){vec3 p=EYE+d*w,n=still3(p,w);n=normalize(vec3(n.x*.45,n.y,n.z*.55));vec3 z=discs(p,reflect(d,n),c,1e4,3.2);c=mix(c,z,.50);}return c;}`,
turning:LOW+`vec2 map(vec3 p){float g=dunes(p.xz*vec2(.62,.8)+vec2(9.4,4.))*mix(.30,1.5,smoothstep(9.,17.,p.z))-.30;return un(vec2((p.y-g)*.66,1.),vec2(balls(p),2.));}`+FIELD+`vec3 img(vec2 uv,vec2 P,vec2 q){begin();return scene(P);}`,
moon:LOW+`vec2 map(vec3 p){float m=smoothstep(4.5,9.5,abs(p.x+.6)-(p.z-9.)*.10)*smoothstep(8.,12.,p.z)*smoothstep(22.,16.,p.z);float g=dunes(p.xz*vec2(.7,.8)+vec2(2.,6.))*1.5*m+.25*m-.30;return un(vec2((p.y-g)*.66,1.),vec2(balls(p),2.));}`+FIELD+`vec3 img(vec2 uv,vec2 P,vec2 q){begin();WATER=1.;return scene(P);}`,
point:LOW+`vec2 map(vec3 p){return un(vec2((p.y-land(p.xz,19.))*.7,1.),vec2(balls(p),2.));}`+FIELD+`vec3 img(vec2 uv,vec2 P,vec2 q){begin();WATER=1.;return scene(P);}`,
ground:`float hill(vec2 p){float a=sin(p.x*.62+p.y*.30+t*.10),b=sin(-p.x*.62+p.y*.30-t*.08+.8);return .52*(a+b)*smoothstep(1.,7.,p.y+abs(p.x)*.25)+.55*smoothstep(12.,26.,p.y);}
vec2 map(vec3 p){return un(vec2((p.y-hill(p.xz))*.72,1.),vec2(balls(p),4.));}
vec3 shade(vec3 p,vec3 n,vec3 rd,float id){if(id>1.5)return asChrome(n);vec3 c=lit3(SAND,SHADE,p,n,rd);float d=length(p-EYE),k=hair(p.z*3.4);return mix(c,vec3(1.,.985,.96),min(1.,pageLines*(k*.85*exp(-max(d-4.,0.)*.055))));}
vec3 img(vec2 uv,vec2 P,vec2 q){begin();HAZE=.030;return scene(P);}`,
passage:LOW+`vec2 map(vec3 p){return un(vec2((p.y-land(p.xz,15.)-.0)*.7,1.),vec2(balls(p),2.));}`+FIELD+`vec3 img(vec2 uv,vec2 P,vec2 q){begin();WATER=1.;return scene(P);}`,
span:LOW+`vec2 map(vec3 p){vec2 h=vec2((p.y-land(p.xz,15.))*.7,1.);h=un(h,vec2(length(p-B[0].xyz)-B[0].w,2.));return un(h,vec2(length(p-B[1].xyz)-B[1].w,3.));}`+FIELD+`vec3 img(vec2 uv,vec2 P,vec2 q){begin();WATER=1.;return scene(P);}`,
}
const {sin,cos,PI,hypot,min,max}=Math,TAU=PI*2,clamp=x=>max(0,min(1,x)),mixn=(a,b,f)=>a+(b-a)*f
const span=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n)),each=(n,f)=>Array.from({length:n},(_,i)=>f(i/n))
const tilt=([x,y,z],ax,ay)=>{let s=sin(ay),k=cos(ay);[x,z]=[k*x+s*z,k*z-s*x];s=sin(ax);k=cos(ax);return[x,k*y-s*z,s*y+k*z]}
// Lines in the world. Each entry gives lines, balls, and how the camera stands. mirror draws them again in the water.
const FORMS={
infinity(t){const S=13.6,O=[0,3.75,10],A=.385,W=.078,ay=.34*sin(t*.17),ax=-.30+.08*sin(t*.13),mid=u=>{const s=sin(u),q=1+s*s;return[A*cos(u)/q,A*1.12*s*cos(u)/q,.12*s]},at=(u,d)=>{const p=mid(u),e=.001,b=mid(u-e),f=mid(u+e),X=f[0]-b[0],Y=f[1]-b[1],l=hypot(X,Y),w=u/2+t*.2,q=tilt([p[0]-Y/l*d*cos(w),p[1]+X/l*d*cos(w),p[2]+d*sin(w)],ax,ay);return[O[0]+q[0]*S,O[1]+q[1]*S,O[2]+q[2]*S]}
 return{lines:[...each(6,f=>span(420,u=>at(u*TAU,W*sin(7.5*u*TAU+f*TAU)))),...[-1,1].map(d=>span(260,u=>at(u*TAU,d*W*.74)))],balls:[[...at(t*.22+.5,0),.56]],mirror:.42}},
turning(t){const O=[1.7,3.95,10];return{lines:span(17,f=>{const R=.95+3.6*f,b=t*.34-f*2.5;return span(150,v=>{const q=tilt([R*cos(v*TAU),R*sin(v*TAU),0],.92*sin(b)-.30,.80*cos(b*.7));return[O[0]+q[0],O[1]+q[1],O[2]+q[2]]})}),balls:[[...O,.72],[-3.9,.62,8.6,.34]]}},
moon(t){const O=[.2,2.3,18],S=17.5,n=15,g=.45-.35*cos(t*.2),i=.98-.30*g,R=.40-.125*g,d=g*R*sin(i);return{lines:[-1,1].flatMap(m=>each(n,f=>{const b=f*TAU+t*.05,C=cos(b),s=sin(b);return span(260,v=>{const u=v*TAU,x=R*cos(u)*cos(i),y=d+R*sin(u),q=tilt([C*x-s*y,s*x+C*y,m*R*cos(u)*sin(i)],-.35,.12*sin(t*.11));return[O[0]+q[0]*S,O[1]+q[1]*S,O[2]+q[2]*S]})})),balls:[[-4.1,.40,7.4,.58]],mirror:.34,front:1}},
point(t){const O=[0,0,8.2],q=2.55,h=q*(.52+.26*cos(t*.25)),rot=.5+.25*sin(t*.14),P=[-h*sin(rot),h*cos(rot)];return{lines:each(17,f=>{const b=f*TAU+t*.05,x=q*cos(b),y=q*sin(b),r=hypot(x-P[0],y-P[1]);return span(150,v=>{const X=x+r*cos(v*TAU),Z=y+r*sin(v*TAU);return[O[0]+X*1.25,.02+.03*sin(X*1.7+t*.7)*cos(Z*1.3),O[2]+Z*1.25]})}),balls:[[O[0]+P[0]*1.25,.52,O[2]+P[1]*1.25,.74]]}},
ground(t){return{lines:[],balls:[[2.0,3.75+.06*sin(t*.3),10.5,2.35]]}},
passage(t){const n=17;return{lines:each(n,f=>{const i=f*n,z=3.0+i*1.12,a=i*.42-t*.32,X=.55*sin(i*.24+t*.13)*f*1.4,R=2.85;return span(320,v=>{const q=tilt([R*cos(v*TAU),R*sin(v*TAU),0],0,.62*sin(a));return[X+q[0],.55+q[1],z+q[2]]})}),balls:[[.55*sin(17*.24+t*.13)*1.2,1.15,24,1.75]],mirror:.40,water:1}},
span(t){const A=[-5.4,.62,8.2],E=[5.0,.62,10.8],W=.62,at=(x,d)=>{const e=sin(x*PI),w=x*PI*2.0+t*.16;return[mixn(A[0],E[0],x),mixn(A[1]+.25,E[1]+.25,x)+e*(2.35+.85*sin(x*TAU*1.0-t*.2))+d*e**.6*cos(w),mixn(A[2],E[2],x)+d*e**.6*sin(w)]};return{lines:[...[-1,1].flatMap(m=>each(5,f=>span(380,x=>at(x,W*sin(x*TAU*6*m+f*TAU+m*t*.08))))),...[-1,1].map(m=>span(220,x=>at(x,m*W*1.14)))],balls:[[...A,.72],[...E,.72]],mirror:.42}},
agree(){return{lines:[],balls:[]}},
}
const LIST=[
['infinity','1. Infinity over water','The lace loop at the size of weather. One pearl keeps travelling along it.',[0,1.35,-.6],[0,2.75,10],.96],
['agree','2. Agreement at the horizon','Seven glass suns drift. Where all of them overlap, the pearl appears.',[0,1.35,-1.6],[0,2.05,10],1.0],
['ground','3. Crossed ground','Two waves cross and become the land. Chrome hangs above it with its own horizon.',[-.4,2.0,-2.4],[.2,2.25,9],1.0],
['moon','4. Woven moon','The two-way sphere rises behind the shore. You can see the sky through it.',[0,1.45,-1.],[.1,3.0,12],.98],
['passage','5. Passage','Half circles stand in the water. The reflection completes them.',[0,1.25,-1.2],[0,1.35,10],.88],
['point','6. Shared point','Rings on the water, all passing through one pearl.',[0,3.7,-1.6],[0,.95,8.6],1.0],
['turning','7. Turning circles','An instrument with no parts, only circles, each a moment behind the last.',[-.2,1.75,-1.6],[.1,2.95,10],1.0],
['span','8. Span','From one shore of the request to the other. White threads hold the two ends.',[0,1.5,-1.2],[0,2.25,10],.98],
]

return{world:0,keep:["infinity", "agree", "ground", "moon", "passage", "point", "turning", "span"],SCENES,FORMS,LIST}})())
