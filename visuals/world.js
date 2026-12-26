// Written by scripts/scenes.py. The shared library for scenes, and how white lines are drawn over them.
const SETS=[],WORLDS=[`uniform vec3 camO,camT;uniform float camF,front;uniform vec4 B[8];

// A small world: camera, sky with one sun, sand, still water, and six materials. Each scene gives map(), back() and shade().
vec3 SA,SB,SC,OA,OB,OC,SAND,SHADE,SUN,CR,CU,CF,EYE;float LENS_=1.05,WATER=0.,HAZE=.022;
uniform float pageHour,pageLines,pageTall;uniform vec3 pageH[6];float pageStars=1.;bool pageSet=false;
vec2 map(vec3 p);
void pageMoment(){if(pageHour<.5||pageSet)return;pageSet=true;pageStars=pageH[5].z>1.?0.:1.9;SA=mix(SA,pageH[0],.85);SB=mix(SB,pageH[1],.85);SC=mix(SC,pageH[2],.85);OA=mix(OA,pageH[0],.7);OB=mix(OB,pageH[1],.7);OC=mix(OC,pageH[2],.6);SAND=mix(SAND,pageH[3],.85);SHADE=mix(SHADE,pageH[4],.85);}
vec3 cream=vec3(1.,.945,.875),milk=vec3(.985,.955,.92);
void hours(){SA=vec3(.170,.305,.490);SB=vec3(.285,.450,.650);SC=vec3(.735,.590,.605);OA=vec3(.150,.285,.475);OB=vec3(.350,.510,.710);OC=vec3(.860,.690,.660);SAND=vec3(.800,.610,.610);SHADE=vec3(.205,.330,.520);SUN=normalize(vec3(-.8,.10,1.));}
void camera(vec3 o,vec3 to,float f){EYE=o;CF=normalize(to-o);CR=normalize(cross(vec3(0,1,0),CF));CU=cross(CF,CR);LENS_=f;}
vec3 ray(vec2 P){pageMoment();return normalize(P.x*CR+P.y*CU+LENS_*CF);}
vec3 proj(vec3 p){vec3 d=p-EYE;float z=dot(d,CF);return vec3(vec2(dot(d,CR),dot(d,CU))/z*LENS_,z);}
vec3 grade(vec3 a,vec3 b,vec3 c,float y){y=max(y,0.);vec3 s=mix(c,mix(c,b,.72),smoothstep(.0,.085,y));s=mix(s,b,smoothstep(.05,.22,y));return mix(s,a,smoothstep(.14,.62,y));}
vec3 heaven(vec3 rd){float s=max(dot(rd,SUN),0.);return grade(SA,SB,SC,rd.y)+vec3(.95,.66,.58)*(pow(s,8.)*.11+pow(s,60.)*.12);}
// The other hour, as a lens sees it: turned over, with one bright seam.
vec3 other(vec3 d){float y=d.y;vec3 u=grade(OA,OB,OC,y*1.1),w=mix(mix(OB,OC,.35),OA*.92,smoothstep(.0,.55,-y));float n=fbm(vec2(d.x*5.,y*26.+t*.2));w+=cream*smoothstep(.60,.80,n)*.40*smoothstep(-.02,-.14,y);vec3 c=mix(w,u,smoothstep(-.012,.012,y));return c+cream*(exp(-abs(y)*26.)*.34+exp(-abs(y)*120.)*.30);}
vec2 un(vec2 a,vec2 b){return a.x<b.x?a:b;}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float box(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float dunes(vec2 p){p.x+=1.5*sin(p.y*.29+1.);p.y+=1.2*sin(p.x*.25);float a=.5+.5*sin(p.x*.40+p.y*.20),b=.5+.5*sin(p.x*.83-p.y*.52+2.);return a*a*1.5+b*.38;}
float skin(vec2 p){return .010*sin(p.y*22.+3.*sin(p.x*1.7)+2.*sin(p.y*.9));}
vec2 trace(vec3 o,vec3 d,float far,int n){float s=.02;vec2 h;for(int i=0;i<n;i++){h=map(o+d*s);if(h.x<.0011*s+.0004)return vec2(s,h.y);s+=h.x;if(s>far)break;}return vec2(-1.,0.);}
vec3 normal(vec3 p,float e){vec2 k=vec2(1.,-1.);return normalize(k.xyy*map(p+k.xyy*e).x+k.yyx*map(p+k.yyx*e).x+k.yxy*map(p+k.yxy*e).x+k.xxx*map(p+k.xxx*e).x);}
float shadow(vec3 p){float s=.08,m=1.;for(int i=0;i<18;i++){float h=map(p+SUN*s).x;m=min(m,h*7./s);s+=clamp(h,.09,.9);if(m<.02||s>14.)break;}return smoothstep(0.,1.,m);}
float occ(vec3 p,vec3 n){return clamp(.35+.65*(map(p+n*.12).x/.12*.45+map(p+n*.45).x/.45*.55),0.,1.);}
vec3 veilfog(vec3 c,vec3 rd,float d){return mix(c,grade(SA,SB,SC,abs(rd.y)*.35+.012)+vec3(.95,.66,.58)*pow(max(dot(rd,SUN),0.),9.)*.10,1.-exp(-max(d-3.,0.)*HAZE));}
vec3 asPearl(vec3 n){vec2 e=vec2(dot(n,CR),dot(n,CU));e*=min(1.,.985/max(length(e),1e-4));return pearl(e,t*.13);}
vec3 asGlass(vec3 n,vec3 rd){vec3 k=n-dot(n,rd)*rd;float f=1.-abs(dot(n,rd));vec3 c=other(normalize(rd*vec3(1.,.2,1.)-k*1.15+vec3(.0,.02,.0)));c=mix(c,OA,pow(f,2.)*.35)+mix(OB,cream,.45)*pow(f,3.5)*.70;vec3 h=reflect(rd,n);return c+cream*(pow(max(dot(h,normalize(vec3(-.45,.72,-.55))),0.),46.)*1.0+pow(max(dot(h,normalize(vec3(-.45,.72,-.55))),0.),8.)*.14);}
vec3 lit3(vec3 a,vec3 sh,vec3 p,vec3 n,vec3 rd){float s=shadow(p+n*.02),d=clamp(dot(n,SUN)*.55+.45,0.,1.)*mix(.35,1.,s),o=occ(p,n);vec3 c=mix(sh,a,smoothstep(.05,.85,d));c*=mix(.72,1.,o);c+=SB*.10*max(n.y,0.)*o;return c+vec3(.98,.76,.70)*pow(1.-max(dot(n,-rd),0.),4.)*.20*s;}
vec3 sand(vec3 p,vec3 n,vec3 rd){return lit3(SAND,SHADE,p,n,rd);}
vec3 back(vec3 rd);vec3 shade(vec3 p,vec3 n,vec3 rd,float id);
vec3 look(vec3 o,vec3 d,int steps){vec2 h=trace(o,d,60.,steps);if(h.x<0.)return back(d);vec3 p=o+d*h.x;return veilfog(shade(p,normal(p,.0012*h.x+.0012),d,h.y),d,h.x);}
vec2 swell(vec2 p){vec2 g=vec2(0.);float w=1.5*noise(p*.35+t*.05);vec4 k;for(int i=0;i<7;i++){float f=float(i),q=2.1*pow(1.47,f),a=1.5708+(hash(vec2(f,3.))-.5)*1.5;vec2 d=vec2(cos(a),sin(a));g+=d*cos(dot(p,d)*q+w*(1.+f*.5)+t*(.5+.22*f)+f*2.4)*.021;}return g*(.55+.9*noise(p*.5+9.-t*.04));}
vec3 still3(vec3 p,float d){vec2 g=swell(p.xz)*mix(1.,.16,smoothstep(2.,22.,d));return normalize(vec3(g.x*.55,1.,g.y));}
vec3 water3(vec3 p,vec3 rd,float d){vec3 n=still3(p,d),r=reflect(rd,n);r.y=abs(r.y)+.004;float f=.20+.80*pow(1.-max(dot(n,-rd),0.),3.);vec3 c=mix(mix(OA,SA,.5)*.92,look(p+vec3(0.,.01,0.),r,56),f*.92);
 float path=pow(max(dot(normalize(vec3(r.x,0.,r.z)),normalize(vec3(SUN.x,0.,SUN.z))),0.),90.);return c+vec3(.95,.76,.72)*smoothstep(.02,.075,n.z)*path*.30;}
vec3 scene(vec2 P){pageMoment();vec3 d=ray(P);vec2 h=trace(EYE,d,60.,170);float w=WATER>.5&&d.y<-.0005?-EYE.y/d.y:1e5;if(w<(h.x<0.?1e4:h.x)){vec3 p=EYE+d*w;return veilfog(water3(p,d,w),d,w);}if(h.x<0.)return back(d);vec3 p=EYE+d*h.x;return veilfog(shade(p,normal(p,.0009*h.x+.0009),d,h.y),d,h.x);}
float hair(float f){float w=fwidth(f);return(1.-smoothstep(.25,1.15,abs(fract(f)-.5)/max(w,1e-5)))*(1.-smoothstep(.16,.50,w));}
float line(float d,float w){float e=fwidth(d);return 1.-smoothstep(w,w+e*1.3,abs(d));}
vec3 sparks(vec2 P,vec3 c){vec2 x=P*5.5+7.,j=floor(x),f=fract(x)-.5;float h=hash(j);if(h<.80)return c;f-=(vec2(hash(j+3.),hash(j+5.))-.5)*.7;float m=(h-.80)*5.,a=exp(-abs(f.x)*(90.-40.*m))*exp(-abs(f.y)*14.)+exp(-abs(f.y)*(90.-40.*m))*exp(-abs(f.x)*14.);return c+cream*(a*.7*m+exp(-dot(f,f)*2600.)*.6)*(.7+.3*sin(t+h*90.));}

float balls(vec3 p){float d=1e3;for(int i=0;i<8;i++)if(B[i].w>0.)d=min(d,length(p-B[i].xyz)-B[i].w);return d;}
void begin(){hours();camera(camO,camT,camF);}
vec3 asCoral(vec3 n,vec3 rd){float l=clamp(dot(n,normalize(vec3(-.5,.7,-.4)))*.5+.5,0.,1.);return mix(vec3(.50,.36,.44),vec3(.93,.70,.66),l)+cream*pow(max(dot(reflect(rd,n),normalize(vec3(-.45,.72,-.55))),0.),30.)*.45+vec3(.95,.8,.76)*pow(1.-max(dot(n,-rd),0.),4.)*.4;}
// Our Chrome, as a body in the landscape: a sky, one bright line, a sea.
vec3 asChrome(vec3 n){vec2 e=vec2(dot(n,CR),dot(n,CU));float a=-.10+.04*sin(t*.23);e=turn(e,a);float h=.10+.03*sin(t*.31),y=e.y+.10*sq(e.x)-h,up=y/(1.-h),dn=-y/(1.+h);vec3 ink=vec3(.09,.15,.25);vec3 s=mix(vec3(1.),mix(SC,cream,.55),smoothstep(.0,.05,up));s=mix(s,mix(OB,cream,.28),smoothstep(.04,.22,up));s=mix(s,OB,smoothstep(.18,.55,up));s=mix(s,ink,smoothstep(.5,1.05,up)*.72);vec3 w=mix(ink,OA,smoothstep(.0,.25,dn));w=mix(w,OB,smoothstep(.2,.56,dn));w=mix(w,SC,smoothstep(.5,.9,dn));w=mix(w,cream,smoothstep(.86,1.03,dn));vec3 c=mix(w,s,smoothstep(-.012,.012,y));c=mix(c,pearl(e*.98,t*.12),.14);return c+cream*exp(-abs(y)*42.)*.16;}
vec3 back(vec3 rd){return heaven(rd)+stars(vec2(rd.x/max(rd.z,.1),rd.y)*1.1+4.,.34*pageStars*(1.-pageTall*smoothstep(.40,.58,rd.y)))*smoothstep(.16,.40,rd.y);}
`]
const sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],norm=a=>{const l=Math.sqrt(dot(a,a));return a.map(v=>v/l)}
function lens(o,to,f,W,H){const F=norm(sub(to,o)),X=norm([F[2],0,-F[0]]),U=[F[1]*X[2]-F[2]*X[1],F[2]*X[0]-F[0]*X[2],F[0]*X[1]-F[1]*X[0]],s=min(H,W*.92);return p=>{const d=sub(p,o),z=dot(d,F);return z<.3?null:[W/2+dot(d,X)/z*f*s,H/2-dot(d,U)/z*f*s,z]}}
const hidden=(o,p,balls)=>balls.some(b=>{const d=sub(p,o),L=Math.sqrt(dot(d,d)),u=d.map(v=>v/L),e=sub(b,o),k=dot(e,u);return k<L&&dot(e,e)-k*k<b[3]*b[3]*.985})
function threads(c,o,see,F,W,H,r,t){if(!F.lines.length)return;let lo=1e9,hi=0;const pts=F.lines.map(l=>l.map(p=>{const q=see(p);if(!q)return null;lo=min(lo,q[2]);hi=max(hi,q[2]);return{q,y:p[1],hide:(F.mirror&&p[1]<0)||hidden(o,p,F.balls),m:F.mirror&&p[1]>0?see([p[0],-p[1],p[2]]):null}}))
 const N=10,put=(key,k,wave)=>{const B=Array.from({length:N},()=>new Path2D());for(const l of pts)for(let i=1;i<l.length;i++){const a=l[i-1],b=l[i];if(!a||!b||!a[key]||!b[key]||(key==='q'&&(a.hide||b.hide)))continue;const f=(a.q[2]-lo)/(hi-lo+1e-6),j=min(N-1,Math.floor((1-f)*N)),x=q=>q[0]+(wave?W*.0032*sin(q[1]/H*150+t*1.3+sin(q[1]/H*47-t))*clamp((q[1]/H-.45)*3):0);B[j].moveTo(x(a[key]),a[key][1]);B[j].lineTo(x(b[key]),b[key][1])}
  B.forEach((p,j)=>{const f=j/(N-1);c.strokeStyle=`rgba(255,252,246,${k*(.24+.74*f**1.15)})`;c.lineWidth=r*(.70+.75*f);c.stroke(p)})}
 c.save();c.lineJoin='round';if(F.mirror)put('m',F.mirror,true);put('q',1);c.restore()}
