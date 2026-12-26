// Pictures drawn on the graphics card. Each entry returns a color for one pixel.
// uv is 0 to 1 across the frame. P is centered, one unit per frame height. q is P moved and scaled to the subject.
// C holds the six colors in use: deep, mid, air, warm, accent, light. D holds the other half of the day.
// k holds the element's own three sliders, 0 to 1.
const GL_HEAD=`#version 300 es
precision highp float;
uniform vec2 R,at;uniform float t,lit,grain,glow,size,night,show;uniform vec3 C[6],D[6];uniform vec3 k;uniform sampler2D picA,picB;uniform float picR;
out vec4 result;
const float PI=3.14159265,TAU=6.2831853;
const vec3 MILK=vec3(.973,.957,.925),FOAM=vec3(.824,.902,.875),ROSE=vec3(.894,.776,.769),APRICOT=vec3(.902,.627,.502),STEEL=vec3(.525,.671,.784),CREAM=vec3(.965,.851,.714),INK=vec3(.137,.239,.412);
#define DEEP C[0]
#define MID C[1]
#define AIR C[2]
#define WARM C[3]
#define ACCENT C[4]
#define LIGHT C[5]
float sq(float x){return x*x;}
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float hash(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float noise(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float noise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+1.),f.x),f.y),f.z);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*noise(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.1;a*=.5;}return s;}
float fbm(vec3 p){return .5*noise(p)+.26*noise(p*2.03+7.)+.14*noise(p*4.1+3.)+.07*noise(p*8.3)+.03*noise(p*17.1);}
vec2 turn(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(c*p.x+s*p.y,c*p.y-s*p.x);}
vec2 toward(){return vec2(cos(lit),sin(lit));}
float disc(float d){float e=fwidth(d)+1e-5;return 1.-smoothstep(-e,e,d);}
// Air. y runs from the horizon, 0, to the top, 1.
vec3 air(vec3 c[6],float y){vec3 a=mix(c[2],c[1],smoothstep(.02,.42,y));a=mix(a,c[0],smoothstep(.3,1.05,y));return mix(a,c[3],exp(-max(y,0.)*7.5)*.95);}
vec3 stars(vec2 p,float amount){
 vec3 s=vec3(0.);for(int i=0;i<3;i++){float n=i==0?16.:i==1?34.:70.;vec2 x=p*n,j=floor(x),f=fract(x)-.5;float h=hash(j+float(i)*31.),lim=i==0?.93:i==1?.90:.86;
 if(h<lim)continue;float m=(h-lim)/(1.-lim),e=hash(j+7.);vec2 o=(vec2(hash(j+3.),hash(j+5.))-.5)*.6;
 s+=(.25+1.9*pow(m,4.))*smoothstep(.02+.09*m,.0,length(f-o))*(.7+.3*sin(t*(.6+2.*e)+e*90.))*mix(LIGHT,e<.15?ACCENT:AIR,.35);}
 return s*amount;}
vec3 cloud(vec3 c[6],vec3 base,vec2 p,float much){
 vec2 x=vec2(p.x,p.y*2.6)*1.5+vec2(t*.012,0.);float f=fbm(x+fbm(x*1.7+3.)*.7),th=mix(.74,.42,much),a=smoothstep(th,th+.16,f);
 float l=smoothstep(-.12,.2,f-fbm(x+toward()*.16+fbm(x*1.7+3.)*.7));return mix(base,mix(mix(c[1],c[3],.45),c[5],l),a*.9);}
// A pearl has no mirror. Milk, sea green, rose, apricot and steel lie in layers without edges, inside a warm rim.
vec3 lay(vec3 c,vec3 j,vec2 d,vec2 s,float m){return mix(c,j,m*exp(-dot(d*d,s)));}
vec3 pearl(vec2 e,float spin,float lustre){
 float z=sqrt(max(0.,1.-dot(e,e))),q=1.-z;vec3 g=vec3(e,z)+vec3(spin,0.,spin*.4);float w=noise(g*1.5+4.)-.5,w2=noise(g*2.7+11.)-.5;
 vec2 l=toward(),p=turn(e,lit-2.2)+vec2(w2,w)*(.22+.5*lustre);p.y-=.16*p.x*p.x;
 vec3 foam=mix(FOAM,AIR,.3),apr=mix(APRICOT,ACCENT,.45),steel=mix(STEEL,MID,.4),c=mix(mix(ROSE,MILK,.35),MILK,smoothstep(-.35,.55,p.y));float s=.55+.6*lustre;
 c=lay(c,CREAM,p-vec2(-.62,-.02),vec2(9.,1.6),.75*s);c=lay(c,CREAM,p-vec2(.42,.70),vec2(1.5,13.),.7*s);
 c=lay(c,foam,p-vec2(-.02,.16),vec2(1.1,13.),.98*s);c=lay(c,AIR,p-vec2(.62,.12),vec2(5.,8.),.6*s);
 c=lay(c,ROSE,p-vec2(0.,-.26),vec2(1.2,10.),.85*s);c=lay(c,apr,p-vec2(.16,-.55),vec2(1.7,20.),min(1.,.98*s));
 c=lay(c,steel,p-vec2(.14,-.82),vec2(1.5,20.),min(1.,.98*s));c=lay(c,steel,p-vec2(.86,-.12),vec2(14.,4.),.5*s);
 c=mix(c,CREAM,smoothstep(.55,.95,q)*.75);
 vec2 h=e-l*.52;c+=LIGHT*(.18*exp(-dot(h,h)*5.)+.30*exp(-dot(h,h)*30.));
 c*=mix(1.,.52+.62*smoothstep(-.9,.7,dot(e,l)),.25+.6*night);
 c+=mix(CREAM,WARM,.5)*pow(q,4.)*.34;return c;}
float isolines(float f,float cell,float gap,float width){
 float w=max(fwidth(f),1e-6),l=log2(max(w*gap/cell,1.)),j=floor(l),b=l-j,s=cell*exp2(j);
 float a0=abs(fract(f/s+.5)-.5)*s/w,a1=abs(fract(f/s*.5+.5)-.5)*s*2./w,h=.3+1.4*width;
 return mix(1.-smoothstep(h,h+1.,a0),1.-smoothstep(h,h+1.,a1),smoothstep(.25,1.,b));}
// Water that keeps a sky. y runs down from the horizon.
vec3 water(vec3 c[6],vec2 p,float y,float chop,float sunx){
 float d=1./(y+.035),a=fbm(vec2(p.x*d*.9,d*2.1-t*.35)),b=noise(vec2(p.x*d*2.6+9.,d*6.-t*.8));
 float n=(a-.47)*1.5+(b-.5)*.55,r=clamp(y*1.25+n*chop*(.12+y*.75),0.,1.2);
 vec3 s=air(c,r);s=mix(s,c[0]*.82,smoothstep(.0,.7,y)*.42);
 float path=exp(-sq((p.x-sunx)*(5.-3.*min(y*1.6,1.)))),fine=noise(vec2(p.x*d*9.+3.,d*22.-t*1.1))-.5,g=smoothstep(.10,.38,n*.75+fine*.75-.22*y)*path*(1.-.45*smoothstep(.1,.8,y));s+=mix(c[3],c[5],.6)*g*(.5+glow);
 float gl=smoothstep(.965,1.,hash(floor(vec2(p.x*d*34.,d*46.-t*.5))))*smoothstep(.02,.35,n)*(.5+.5*sin(t*3.+hash(floor(vec2(p.x*d*34.,d*46.-t*.5))+4.)*60.));
 return s+c[5]*gl*(.35+path)*glow*1.4;}
`
const GL_TAIL=`
void main(){float s=min(R.y,R.x*.92);vec2 uv=gl_FragCoord.xy/R,P=(gl_FragCoord.xy-.5*R)/s,q=(P-at)/size;
 vec3 c=img(uv,P,q);
 // Film: a soft shoulder, then grain that is strongest in the middle tones and shows the same at every size.
 c=mix(c,1.-exp(-c*1.75),smoothstep(.72,1.35,max(c.r,max(c.g,c.b)))*.6);
 float l=clamp(dot(c,vec3(.3,.6,.1)),0.,1.),g=hash(floor(gl_FragCoord.xy*show)+floor(t*14.)*17.)+hash(floor(gl_FragCoord.xy*show*.5)+floor(t*14.)*5.)-1.;
 c+=g*grain*.17*(.45+2.2*l*(1.-l));result=vec4(c,1.);}`
const SHADERS={
horizon:`vec3 img(vec2 uv,vec2 P,vec2 q){
 float r=mix(5.5,1.15,k.x),top=-.02+.10*(size-1.)+at.y,x=P.x-at.x*.6;vec2 c0=vec2(0.,top-r);float d=length(vec2(x,P.y)-c0)-r;
 float sun=exp(-sq((x-mix(-.9,.9,k.z))*1.15));
 vec3 space=mix(mix(DEEP*.42,INK*.35,.4),DEEP,exp(-max(d,0.)*4.5));space=mix(mix(mix(AIR,MID,smoothstep(.0,.5,d)),DEEP,smoothstep(.45,1.1,d)),space,night);space+=stars(P+3.,.25+.85*night)*smoothstep(.02,.3,d);
 space+=mix(MID,AIR,.5)*exp(-max(d,0.)*15.)*.75+mix(WARM,ACCENT,.35)*exp(-max(d,0.)*(9.-4.*sun))*sun*.95;
 float y=max(-d,0.),z=1./(y*1.6+.10);vec2 g=vec2(x*z*1.3+t*.012,z*1.9+t*.018);
 float f=fbm(g*1.25+fbm(g*.8)*1.3),f2=fbm(g*5.),a=smoothstep(mix(.66,.40,k.y),.86,f*.72+f2*.34);
 vec3 sea=mix(MID,mix(mix(MID,DEEP,.35),DEEP,night),smoothstep(.0,.55,y));sea=mix(sea,AIR,exp(-y*17.)*.95);sea=mix(sea,mix(WARM,LIGHT,.35),exp(-y*13.)*sun*.85);
 vec3 cl=mix(mix(MID,LIGHT,.55),mix(ACCENT,LIGHT,.45),clamp(sun*1.2*exp(-y*2.3)+.35*f2,0.,1.));sea=mix(sea,cl,a*(.85-.35*y));
 float cell=hash(floor(gl_FragCoord.xy*show*.5));sea+=mix(ACCENT,LIGHT,.5)*smoothstep(.93,1.,cell)*a*glow*.95*(.6+.4*sin(t*2.+cell*400.));
 vec3 c=mix(space,sea,disc(d));return c+mix(LIGHT,WARM,sun*.6)*exp(-abs(d)*90.)*(.45+.5*sun);}`,
seam:`vec3 img(vec2 uv,vec2 P,vec2 q){
 float h=mix(.34,.66,k.x),y=(uv.y-h)/(1.-h),sx=at.x+.0;vec2 s=vec2(sx,mix(.04,.42,k.z));vec2 v=vec2(P.x,(uv.y-h)*R.y/min(R.y,R.x*.92));
 if(y>0.){vec3 c=air(C,y*.92);c=cloud(C,c,v+vec2(1.,.0),.55);float d=length(v-s),r=.085*size;c+=stars(P,night)*smoothstep(.1,.5,y);
  c+=mix(WARM,LIGHT,.5)*exp(-d*5.5)*.5*(.4+glow);return mix(c,mix(LIGHT,vec3(1.),.4),disc(d-r));}
 float w=(h-uv.y)/h;vec3 c=water(D,P,w*.9,mix(.15,1.1,k.y),sx);c+=stars(vec2(P.x+.05*sin(w*40.+t),w),(1.-night)*1.)*smoothstep(.12,.6,w)*.9;
 return mix(c,LIGHT,exp(-w*150.)*.8);}`,
haze:`vec3 img(vec2 uv,vec2 P,vec2 q){
 vec2 p=turn(q,lit-1.9)*mix(.7,1.9,k.x);p+=.55*k.y*vec2(fbm(p*1.1+t*.045),fbm(p*1.3+4.-t*.035))-.27*k.y;
 float y=p.y+.5+.12*sin(p.x*2.3+t*.16)+.05*sin(p.x*5.-t*.11);
 vec3 c=mix(LIGHT,WARM,smoothstep(.98,.70,y));c=mix(c,mix(WARM,ACCENT,.6),smoothstep(.76,.60,y)*(.35+.65*k.z));c=mix(c,AIR,smoothstep(.62,.46,y));c=mix(c,MID,smoothstep(.48,.28,y));c=mix(c,DEEP,smoothstep(.32,-.12,y));
 float f=fbm(vec2(p.x*1.5,p.y*7.)+t*.03);c=mix(c,LIGHT,smoothstep(.56,.86,f)*.38);return c+LIGHT*exp(-sq((y-.66)*9.))*.13*glow;}`,
moonwater:`vec3 img(vec2 uv,vec2 P,vec2 q){
 float h=.56,y=(uv.y-h)/(1.-h);vec2 v=vec2(P.x,(uv.y-h)*R.y/min(R.y,R.x*.92)),m=vec2(at.x,mix(.10,.32,k.z));
 if(y>0.){vec3 c=air(C,y);c=cloud(C,c,v+3.,.32);c+=stars(P+1.,.35+night);float r=.095*size;vec2 e=(v-m)/r;float d=length(e);
  c+=mix(AIR,LIGHT,.5)*(.42*exp(-max(d-1.,0.)*1.1)+.16*exp(-max(d-1.,0.)*.3))*(.4+glow)*step(1.,d);c+=LIGHT*.35*exp(-sq((d-2.1)*28.))+LIGHT*.18*exp(-sq((d-2.7)*36.));
  vec3 n=vec3(e,sqrt(max(0.,1.-d*d)));float sea=fbm(n*2.1+5.),pit=noise(n*9.);vec3 s=mix(mix(MILK,LIGHT,.6),mix(AIR,WARM,.35),smoothstep(.4,.6,sea)*.8)*(.88+.2*pit)*(.4+.75*smoothstep(-.5,.6,dot(e,toward())));
  return mix(c,s,disc((d-1.)*r));}
 float w=(h-uv.y)/h;vec3 c=water(C,P,w,mix(.3,1.5,k.x),at.x);
 vec2 g=vec2(P.x/(w+.06)*9.,8./(w+.06)-t*.4);vec2 j=floor(g),f=fract(g)-.5;float hh=hash(j),s=smoothstep(1.-.35*k.y,1.,hh);
 float tw=pow(.5+.5*sin(t*(1.+2.*hash(j+3.))+hh*90.),4.),star=exp(-abs(f.x)*13.)*exp(-abs(f.y)*30.)+exp(-abs(f.x)*30.)*exp(-abs(f.y)*13.);
 c+=mix(LIGHT,WARM,hash(j+9.)*.6)*s*tw*star*glow*2.6*smoothstep(0.,.1,w);return c+LIGHT*exp(-w*120.)*.25;}`,
planet:`vec3 img(vec2 uv,vec2 P,vec2 q){
 float a=clamp((uv.x-.1)*1.1+(uv.y-.5)*.45,0.,1.);vec3 c=mix(LIGHT,mix(LIGHT,WARM,.75),smoothstep(0.,.42,a));c=mix(c,mix(AIR,WARM,.35),smoothstep(.25,.62,a));c=mix(c,MID,smoothstep(.45,.85,a));c=mix(c,DEEP,smoothstep(.72,1.15,a));
 vec3 n=mix(air(C,uv.y*.9+.1),DEEP,.25);c=mix(c,n,night);c+=stars(P,.25+.9*night)*smoothstep(.2,.7,a+night);
 float hz=uv.y-(.13+.05*(1.-sq(uv.x*2.-1.4))),y=max(-hz,0.);float f=fbm(vec2(uv.x*7./(y*5.+.3)+t*.01,1.6/(y+.05)));
 vec3 sea=mix(mix(AIR,LIGHT,.5),mix(MID,DEEP,.55),smoothstep(0.,.045,y)*.9);sea+=(f-.5)*.24*exp(-y*6.);c+=mix(WARM,LIGHT,.5)*exp(-abs(hz)*26.)*.55*k.y;c=mix(c,sea,smoothstep(-.004,.006,-hz)*step(.02,k.y));
 float d=length(q)/.25;c+=mix(LIGHT,WARM,.4)*exp(-max(d-1.,0.)*3.2)*.38*glow;
 return mix(c,pearl(q/.25,t*.05,k.x),disc((d-1.)*.25));}`,
tidepearl:`vec3 img(vec2 uv,vec2 P,vec2 q){
 float h=.36,sc=R.y/min(R.y,R.x*.92);vec2 v=vec2(P.x-at.x,(uv.y-h)*sc);float r=.34*size,cy=mix(r*.85,-r*.35,k.x);
 if(v.y>0.){vec3 c=cloud(C,air(C,(uv.y-h)/(1.-h)*.95),v+5.,.45);c+=stars(P,night*1.1)*smoothstep(.1,.4,v.y);vec2 e=(v-vec2(0.,cy))/r;float d=length(e);c+=mix(WARM,LIGHT,.55)*exp(-max(d-1.,0.)*3.)*.42*glow;
  return mix(c,mix(pearl(e,t*.03,k.y),WARM,.30*exp(-v.y*9.)),disc((d-1.)*r));}
 float w=-v.y,z=1./(w+.05),n=fbm(vec2(P.x*z*.7,z*1.6-t*.3))-.47,b=noise(vec2(P.x*z*2.,z*5.-t*.7))-.5;float bend=(n*.16+b*.10)*(.25+1.6*k.z);
 vec3 c=water(C,P,w/(h*sc),.25+.8*k.z,at.x);vec2 e=(vec2(v.x+bend*.35*(w+.12),w*1.12+bend*w)-vec2(0.,cy))/r;float d=length(e);
 c=mix(c,mix(pearl(e,t*.03,k.y),MID,.28+.3*w),(1.-smoothstep(.96,1.03,d))*.86*exp(-w*1.9));return c+LIGHT*exp(-w*130.)*.5;}`,
drop:`vec3 img(vec2 uv,vec2 P,vec2 q){
 vec3 c=mix(WARM,ACCENT,smoothstep(.1,1.,uv.y));c=mix(c,air(C,uv.y*.9),.18+.62*night);c=mix(c,LIGHT,exp(-sq((uv.y-.24)*6.))*.42);float hz=.17;
 float sd=length(P-vec2(at.x+.34,-.18));c+=LIGHT*(exp(-sd*8.)*.55*glow);c=mix(c,LIGHT,disc(sd-.055)*(1.-night*.35));
 if(uv.y<hz)c=mix(c,water(C,P,(hz-uv.y)/hz,.5,at.x+.34),.92);
 q=turn(q-vec2(0.,.62),.035*sin(t*.7)*(.3+k.z*1.5))+vec2(0.,.62);
 float str=smoothstep(.0011,.0004,abs(q.x)-.0006)*step(.24,q.y);c=mix(c,LIGHT,str*.9);
 vec2 e=q-vec2(0.,-.06);float neck=mix(.55,1.25,k.x),y=e.y/.21,w=y<0.?sqrt(max(0.,1.-y*y)):pow(max(0.,1.-y/(1.5*neck)),1.55)*(1.+1.55*y/(1.5*neck));w*=.21;
 float inside=smoothstep(.002,-.002,abs(e.x)-w)*step(-.21,e.y)*step(e.y,.315*neck);
 if(inside>0.){float x=e.x/max(w,1e-3),z=sqrt(max(0.,1.-x*x)),yy=clamp(y,-1.,1.4);vec2 b=vec2(x*(1.1-.5*z)*.8,-yy*.62);float lens=.5+b.y*.72+.04*sin(x*3.+t*.6);
  vec3 g=lens>.5?cloud(D,air(D,(lens-.5)*2.),b*1.4+2.,.5):water(D,b,(.5-lens)*2.,.5,.1);g+=stars(b*1.3+1.,1.-night)*step(.52,lens);g+=LIGHT*exp(-abs(lens-.5)*40.)*.5;
  float rim=pow(1.-z*sqrt(max(0.,1.-sq(min(yy,0.)))),1.6);g=mix(g,g*.55+DEEP*.25,rim*.7);g+=AIR*pow(rim,3.)*.8;vec2 hl=vec2(x,yy)-toward()*vec2(.62,.5);g+=LIGHT*(exp(-dot(hl,hl)*26.)*.9+exp(-dot(hl,hl)*5.)*.18);
  c=mix(c,g,inside);}
 return c;}`,
giant:`vec3 img(vec2 uv,vec2 P,vec2 q){
 vec3 c=mix(air(C,uv.y*.95+.05),DEEP,.15);c=cloud(C,c,P+vec2(0.,.8),.22);c+=stars(P+2.,.25+night);
 q=turn(q,mix(-.55,.55,k.z));float r=.235,squash=mix(.09,.42,k.x),d=length(q)/r;vec2 l=turn(toward(),mix(-.55,.55,k.z));
 vec2 g=vec2(q.x,q.y/squash);float rr=length(g)/r,band=smoothstep(1.28,1.31,rr)*(1.-smoothstep(2.25,2.28,rr));
 float gaps=(.42+.58*noise(vec2(rr*34.,1.)))*(.55+.45*noise(vec2(rr*90.,5.)))*smoothstep(.0,.02,abs(rr-1.93)-.02);float ang=atan(g.y,g.x);
 float dust=.86+.14*noise(vec2(ang*30.+t*.4,rr*60.));vec3 rc=mix(mix(WARM,LIGHT,.7),mix(ACCENT,WARM,.4),smoothstep(.3,.8,noise(vec2(rr*13.,3.))))*(.8+.3*dust);
 float shade=1.-.75*smoothstep(1.02,.90,length(vec2(dot(g/r,vec2(-l.y,l.x)),0.)))*step(dot(g,l),0.)*.9;float ra=band*gaps*(.62+.38*k.y);
 c=mix(c,rc*shade,ra*step(0.,q.y));
 if(d<1.02){vec2 e=q/r;float z=sqrt(max(0.,1.-dot(e,e))),lat=e.y+z*squash*.6;float lon=atan(e.x,z)+t*.06;float w=.05*sin(lon*4.+lat*9.)+.05*fbm(vec2(lon*3.,lat*9.));
  float b=noise(vec2((lat+w)*8.,2.))*.6+noise(vec2((lat+w)*23.,lon*.4))*.4;vec3 s=mix(mix(ACCENT,WARM,.35),mix(LIGHT,WARM,.35),smoothstep(.25,.72,b));s=mix(s,mix(AIR,MID,.35),smoothstep(.60,.78,noise(vec2((lat+w)*13.,9.)))*.6);
  float day=smoothstep(-.35,.75,dot(e,l)*.8+z*.42);s=mix(mix(DEEP,s,.2)*.75,s*1.06,day);s*=1.-.42*exp(-sq((e.y+squash*1.05+.02)*9.))*day;s+=mix(WARM,LIGHT,.4)*pow(1.-z,3.)*.55*day;
  c=mix(c,s,disc((d-1.)*r));}
 c+=WARM*exp(-max(d-1.,0.)*4.)*.16*glow*step(1.,d);return mix(c,rc*shade,ra*step(q.y,0.));}`,
gate:`vec3 img(vec2 uv,vec2 P,vec2 q){
 float h=.27,sc=R.y/min(R.y,R.x*.92);vec3 c;float fy=(uv.y-h)*sc;vec2 g0=vec2(P.x-at.x,fy),g=g0;float w=-fy;bool wet=fy<0.;
 if(wet){float z=1./(w+.05),n=fbm(vec2(P.x*z*.8,z*1.5-t*.3))-.47;g=vec2(g0.x+n*.12*(w+.08)*(.4+k.z),w*1.05+n*w*.5);c=water(C,P,w/(h*sc),.35+.5*k.z,at.x);}
 else{c=cloud(C,air(C,(uv.y-h)/(1.-h)),P+vec2(4.,.2),.42);c+=stars(P,night)*smoothstep(.1,.4,fy);}
 float r=.27*size;vec2 e=(g-vec2(0.,r*1.18))/r;float d=length(e);vec3 b=c;
 for(int i=0;i<4;i++){float j=float(i),hh=.045*size,yy=g.y-hh*(3.-j)*.62,ww=r*(.62+.20*j);float s=step(abs(g.x),ww)*step(0.,yy)*step(yy,hh*.62);vec3 st=mix(mix(MID,LIGHT,.55),mix(WARM,LIGHT,.5),smoothstep(-1.,1.,g.x/ww*toward().x*2.));st*=.80+.2*smoothstep(.0,.7,yy/(hh*.62));st=mix(st,mix(DEEP,st,.45),night*.75);b=mix(b,mix(st,LIGHT,smoothstep(hh*.52,hh*.60,yy)*.8),s);}
 float rim=disc((d-1.)*r)*(1.-disc((d-.80)*r));vec3 rc=mix(mix(MID,AIR,.4),LIGHT,.35+.55*smoothstep(-.8,.8,dot(e,toward())));rc=mix(rc,mix(DEEP,MID,.7),night*.65);
 float a=atan(e.y,e.x),gl=0.;for(int i=0;i<5;i++){float u=float(i)*TAU/5.;float dd=abs(d-(.90+.065*sin(a*24.+u+t*.12*(k.y*3.))));gl=max(gl,1.-smoothstep(.3,1.4,dd/fwidth(d)));}
 gl=max(gl,1.-smoothstep(.5,1.6,abs(d-.985)/fwidth(d)));gl=max(gl,1.-smoothstep(.5,1.6,abs(d-.815)/fwidth(d)));rc=mix(rc,mix(INK,LIGHT,night),gl*.75);b=mix(b,rc,rim);
 if(d<.82){vec2 x=e/.8;float bend=x.y+.10*x.y*dot(x,x);vec3 s;if(bend>-.12)s=cloud(D,air(D,(bend+.12)*.85),x*.8+7.,.45)+stars(x*.6,1.-night)*step(.05,bend);else s=water(D,x*.6,(-.12-bend)*.9,.5,.12);
  float sd=length(x-vec2(.2,.16+.1*k.x));s+=mix(D[3],D[5],.5)*exp(-sd*4.)*.5*glow;s=mix(s,D[5],disc(sd-.10));s+=LIGHT*exp(-abs(bend+.12)*55.)*.45;s=mix(s,s*.55,smoothstep(.75,1.02,length(x))*.6);b=mix(b,s,disc((d-.80)*r));}
 if(!wet)b+=mix(D[3],LIGHT,.5)*exp(-max(d-1.,0.)*5.)*.20*glow*step(1.,d);
 return wet?mix(c,b,.72*exp(-w*1.2))+LIGHT*exp(-w*140.)*.4:b;}`,
dial:`vec3 img(vec2 uv,vec2 P,vec2 q){
 vec3 c=cloud(C,air(C,uv.y*.95+.03),P+vec2(9.,.1),.35);c+=stars(P,night);q.y/=mix(1.,.55,k.z);float d=length(q)/.36;
 c+=WARM*exp(-max(d-1.,0.)*4.)*.24*glow*step(1.,d);if(d>1.02)return c;vec2 e=q/.36;
 vec3 rim=mix(mix(WARM,LIGHT,.62),LIGHT,smoothstep(-.8,.8,dot(e,toward())));rim=mix(rim,mix(MID,AIR,.45),night*.85);
 float y=e.y/.8+.03*sin(e.x*5.+t*.4)*k.x;vec3 s=mix(D[0],D[1],smoothstep(-.95,-.35,y));s=mix(s,mix(D[2],AIR,.5),smoothstep(-.5,-.12,y));s=mix(s,ACCENT,smoothstep(-.2,.02,y));s=mix(s,mix(ACCENT,WARM,.75),smoothstep(.0,.30,y));s=mix(s,mix(AIR,LIGHT,.25),smoothstep(.26,.6,y));s=mix(s,MID,smoothstep(.55,1.,y));
 float f=fbm(vec2(e.x*2.+t*.03,e.y*13.));s=mix(s,mix(WARM,LIGHT,.6),smoothstep(.5,.8,f)*.5);s+=LIGHT*exp(-length(e)*4.2)*.75*glow;s=mix(s,mix(LIGHT,vec3(1.),.3),disc(length(e)-.27));
 vec3 b=mix(rim,s,disc((d-.80)*.36));b=mix(b,b*.72,exp(-sq((d-.80)*26.))*.6);return mix(c,b,disc((d-1.)*.36));}`,
silk:`vec3 img(vec2 uv,vec2 P,vec2 q){
 vec2 p=turn(q,mix(-.9,.9,k.z))*mix(1.1,3.,k.x);float w=0.,a=1.;vec2 x=p;float amp=.35+.85*k.y;
 for(int i=0;i<4;i++){float j=float(i);x+=amp*.33*vec2(sin(x.y*1.7+t*.22+j*1.9),cos(x.x*1.3-t*.17+j*2.3));}
 float h=sin(x.x*2.6+x.y*.9)*.6+sin(x.x*5.3-x.y*1.4+1.)*.25;vec2 g=vec2(dFdx(h),dFdy(h))*min(R.y,R.x*.92)/size/mix(1.1,3.,k.x);vec3 n=normalize(vec3(-g*.42,1.));
 vec3 l=normalize(vec3(toward()*.9,.62));float df=max(dot(n,l),0.),sp=pow(max(dot(reflect(-l,n),vec3(0,0,1)),0.),12.),fr=pow(1.-n.z,1.8);
 float zone=smoothstep(-.7,.9,x.y*.4+x.x*.18+.25*sin(t*.1));vec3 cloth=mix(mix(MID,AIR,df),mix(WARM,LIGHT,.45*df),zone);
 vec3 c=mix(mix(DEEP,cloth,.42),cloth,smoothstep(.12,.72,df));c=mix(c,mix(ACCENT,WARM,.4),fr*.38*zone);c+=LIGHT*sp*(.18+.5*glow);c+=mix(AIR,LIGHT,.5)*fr*.16;
 return c*(.985+.03*sin(gl_FragCoord.y*show*2.1+h*30.));}`,
veil:`vec3 img(vec2 uv,vec2 P,vec2 q){
 vec3 c=air(C,uv.y*.8+.02);c=cloud(C,c,P+2.,.3)+stars(P,night);vec2 b=(P-vec2(at.x,-.05))/(.17*size);float bd=length(b);c+=mix(WARM,LIGHT,.6)*exp(-max(bd-1.,0.)*1.3)*.6*glow;c=mix(c,pearl(b,t*.04,.7),disc((bd-1.)*.17));
 float fl=.12;if(uv.y<fl)c=mix(water(C,P,(fl-uv.y)/fl,.3,at.x),WARM,.2);
 float half_=.5*R.x/min(R.y,R.x*.92),open=mix(.06,.72,k.x)*half_*(1.+.03*sin(t*.4));
 for(int L=0;L<2;L++){float ly=float(L);for(int S=0;S<2;S++){float s=S==0?-1.:1.,x=(P.x-at.x)*s;float y=uv.y,tie=.40+.05*ly,gather=exp(-sq((y-tie)*3.6));float sw=.018*sin(y*5.+t*.8+ly*2.+s);
  float edge=open*(.62+.38*ly)*1.0+gather*open*.62+-open*(.575*(y-tie+sqrt(sq(y-tie)+.02))+.125*(tie-y+sqrt(sq(y-tie)+.02)))+sw;if(L==0&&k.y<.02)continue;
  float u=(x-edge)/(half_*1.7-edge),al=smoothstep(0.,.004,x-edge);if(al<=0.)continue;float fold=u*mix(11.,26.,k.z)+.5*sin(y*3.+ly)+gather*1.2;float hh=sin(fold*TAU*.5),dh=cos(fold*TAU*.5)*s;
  float light_=.5+.5*dh*sign(toward().x+.001)*.9;vec3 lo=mix(mix(MID,WARM,.45),mix(DEEP,MID,.8),night),hi=mix(mix(WARM,LIGHT,.72),mix(AIR,LIGHT,.25),night);vec3 cl=mix(lo,hi,smoothstep(.05,.95,light_));cl+=LIGHT*pow(max(hh,0.),6.)*.12;
  float lx=fold*.5,ly2=y*18.;vec2 cell=fract(vec2(lx*2.,ly2))-.5;float ros=length(cell),pet=abs(cos(atan(cell.y,cell.x)*4.));float lace=(1.-smoothstep(.02,.05,abs(ros-.30*pet-.08)))*.35;cl=mix(cl,LIGHT,lace*(1.-ly*.6)*.6);
  float hem=1.-smoothstep(.010,.014,x-edge);cl=mix(cl,LIGHT,hem*.85);float th=mix(.70,.93,1.-k.y)-.22*(1.-ly)*(1.-smoothstep(-.2,.7,hh));if(L==0)th*=.72;c=mix(c,cl,al*th);}}
 return c;}`,
contours:`float land(vec2 x){return .62*noise(x*.42+vec2(0.,t*.015))+.30*noise(x*.95+4.)+.09*noise(x*2.1+8.);}
vec3 img(vec2 uv,vec2 P,vec2 q){
 float tall=mix(.35,1.5,k.x);vec3 o=vec3(0.,1.12+.5*k.x,t*.05),r=normalize(vec3(P.x-at.x*.4,P.y-.16-at.y,1.05/size));float s=.4,ds=.05,h=0.;bool hit=false;vec3 x;
 for(int i=0;i<110;i++){x=o+r*s;h=x.y-land(x.xz)*tall;if(h<0.){hit=true;break;}ds=max(h*.5,.006*s);s+=ds;if(s>16.)break;}
 float hz=clamp((P.y-.16-at.y+.03)*1.5,0.,1.);vec3 sky=cloud(C,air(C,hz),P+6.,.35)+stars(P,night)*smoothstep(.05,.3,hz);vec2 m=P-vec2(at.x+.28,.31+at.y*.5);float md=length(m);sky+=mix(WARM,LIGHT,.6)*exp(-md*7.)*.4*glow;sky=mix(sky,LIGHT,disc(md-.05));if(!hit)return sky;float lo=s-ds,hi=s;for(int i=0;i<9;i++){float m2=(lo+hi)*.5;x=o+r*m2;if(x.y<land(x.xz)*tall)hi=m2;else lo=m2;}s=hi;x=o+r*s;
 float f=land(x.xz)*tall,e=.03;vec3 n=normalize(vec3(land(x.xz-vec2(e,0))-land(x.xz+vec2(e,0)),2.*e/tall,land(x.xz-vec2(0,e))-land(x.xz+vec2(0,e))));
 float l=clamp(dot(n,normalize(vec3(toward().x,.75,-.2+toward().y*.5)))*.9+.1,0.,1.);
 vec3 day=mix(mix(MID,WARM,.55),mix(WARM,LIGHT,.55),l),dark=mix(DEEP*.62,mix(DEEP,MID,.62),l);vec3 c=mix(day,dark,night);c=mix(c,mix(ACCENT,WARM,.5),(1.-night)*.35*smoothstep(.3,.9,f/tall));
 float line=isolines(f,mix(.09,.018,k.y)*tall,6.,.25+.35*(1.-l)*(1.-night));float pulse=exp(-sq((fract(f/tall*2.2-t*.07)-.5)*13.));
 vec3 lc=mix(mix(INK,DEEP,.4),mix(LIGHT,AIR,.25),night);c=mix(c,lc,line*mix(.55,.62+.38*pulse,night));c+=mix(ACCENT,LIGHT,.5)*line*pulse*glow*(.25+night*.75)*k.z*1.6;
 float gl=smoothstep(.985,1.,hash(floor(x.xz*70.)))*smoothstep(.3,.0,length(fract(x.xz*70.)-.5))*(.5+.5*sin(t*2.+hash(floor(x.xz*70.)+2.)*50.));c+=LIGHT*gl*.5*glow*night;return mix(c,mix(sky,WARM,.15),1.-exp(-sq(s*.115)));}`,
ripple:`vec3 img(vec2 uv,vec2 P,vec2 q){
 vec2 e=vec2(q.x,q.y/mix(.95,.34,k.z));float d=length(e),h=0.,g=0.,n=mix(18.,60.,k.x);for(int i=0;i<3;i++){float a=fract(t*.085+float(i)/3.),r=a*1.25,b=exp(-sq((d-r)*mix(9.,5.,a)))*(1.-a);h+=sin((d-r)*n)*b;g+=cos((d-r)*n)*b*n*.022;}
 vec2 dir=e/max(d,1e-3);float wn=fbm(P*3.+t*.12)-.5;vec2 s=dir*g*(.4+1.3*k.y)+vec2(wn)*.22;
 float y=clamp(uv.y*.85+.08+s.y*.6+s.x*toward().x*.22,0.,1.15);vec3 c=mix(DEEP,air(C,y),.86);c=cloud(C,c,P*.8+s*.5+3.,.4);c=mix(c,D[1],.16*smoothstep(.2,.9,1.-uv.y));
 float sp=max(dot(s,toward()),0.);c+=LIGHT*smoothstep(.22,.75,sp)*(.35+.8*glow);c=mix(c,DEEP,smoothstep(.1,.8,-dot(s,toward()))*.45);
 float bob=.018*sin(t*1.1);vec2 b=(q-vec2(0.,.035+bob))/.055;float bd=length(b);vec2 rf=(q-vec2(s.x*.03,-.05-bob+s.y*.05))/vec2(.055,.050);c=mix(c,mix(ACCENT,DEEP,.35),(1.-smoothstep(.8,1.05,length(rf)))*.6);
 vec3 co=ACCENT*(.55+.62*smoothstep(-1.,.8,dot(b,toward())));co+=LIGHT*exp(-dot(b-toward()*.45,b-toward()*.45)*14.)*.75+WARM*pow(min(bd,1.),6.)*.3;return mix(c,co,disc((bd-1.)*.055));}`,
film:`vec3 img(vec2 uv,vec2 P,vec2 q){
 vec3 c=mix(air(C,uv.y*.95),DEEP,.12);c+=stars(P,night);float rows=1.+floor(k.x*2.99);q=turn(q,mix(-.35,.35,k.z));float H=.86/rows;
 float ry=(q.y+.43)/H,row=floor(ry);if(row<0.||row>=rows)return c;float y=fract(ry)-.5,x=q.x;float curve=mix(0.,1.3,k.y);x=curve>.01?tan(clamp(x*curve*.8,-1.4,1.4))/curve/.8:x;x+=t*.035*(mod(row,2.)<.5?1.:-1.)+row*.37;
 float W=H*1.42,j=floor(x/W),u=fract(x/W)-.5;float shade=1.-.45*smoothstep(.35,1.1,abs(q.x*curve));vec3 stock=mix(mix(WARM,LIGHT,.62),mix(DEEP,MID,.75),night);
 vec2 hole=vec2((fract(x/W*8.)-.5)*W/8.,(abs(y)-.435)*H);vec2 hb=abs(hole)-vec2(W/8.*.24,H*.018);float hd=length(max(hb,0.))+min(max(hb.x,hb.y),0.)-H*.006;stock=mix(stock,c,disc(hd));
 vec2 f=abs(vec2(u*W,y*H))-vec2(W*.455,H*.375)+H*.045;float fd=length(max(f,0.))+min(max(f.x,f.y),0.)-H*.045;
 float hs=hash(vec2(j,row*7.+3.)),ph=hs*TAU;vec2 v=vec2(u*1.42,y);bool alt=hs>.62;vec3 a[6];for(int i=0;i<6;i++)a[i]=alt?D[i]:C[i];
 float hz=-.06+.10*sin(ph);vec3 s;if(v.y>hz){s=cloud(a,air(a,(v.y-hz)*1.7),v*1.2+hs*20.,.55);s=mix(s,mix(WARM,ACCENT,.4),(alt?.1:.42)*exp(-(v.y-hz)*5.));float sd=length(v-vec2(.32*cos(ph),hz+.13+.08*sin(ph*2.)));s+=mix(WARM,LIGHT,.5)*exp(-sd*7.)*.6*glow;s=mix(s,LIGHT,disc(sd-.05));}else s=water(a,v,(hz-v.y)*1.7,.6,.32*cos(ph));
 s+=LIGHT*.06;vec3 z=mix(stock,s,disc(fd));z=mix(z,LIGHT,exp(-abs(fd)/H*70.)*.4);return mix(c,z*shade,1.-smoothstep(.475-fwidth(q.y/H),.475,abs(y)));}`,
scene:`vec3 grade(vec3 c){float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,.55+.9*k.y);vec3 tint=mix(mix(DEEP,MID,.5),mix(WARM,LIGHT,.5),l);return mix(c,mix(c*(.75+.5*tint),tint,.35),k.z*.8);}
vec3 img(vec2 uv,vec2 P,vec2 q){
 float a=R.x/R.y;vec2 z=a>picR?vec2(1.,picR/a):vec2(a/picR,1.);float push=1.05+.03*sin(t*.09);vec2 x=(uv-.5)*z/(push*max(size,.95))+.5+vec2(.012*sin(t*.07)-at.x*.10*(1.-z.x),.008*cos(t*.06));x=clamp(x,.002,.998);
 float seam=mix(-.08,1.08,k.x),w=.004*sin(uv.x*46.+t*1.7)+.003*sin(uv.x*19.-t),d=uv.y-seam+w;vec2 y=x;float rip=(noise(vec2(uv.x*8.,uv.y*60.-t*1.2))-.5)*.010*exp(-abs(d)*16.);y.x+=rip;
 vec3 up=texture(picA,x).rgb,dn=texture(picB,y).rgb;vec3 c=grade(mix(dn,up,smoothstep(-.001,.001,d)));float on=step(.001,k.x)*step(k.x,.999);c+=LIGHT*(exp(-abs(d)*260.)*.75+exp(-abs(d)*22.)*.14*glow)*on;
 float l=dot(c,vec3(.3,.6,.1));c+=LIGHT*smoothstep(.82,1.,l)*.12*glow*(.6+.4*sin(t*1.3+P.x*9.));return c;}`,
ground:`vec3 img(vec2 uv,vec2 P,vec2 q){
 float a=dot(P,toward())*.75+.5;vec3 c=mix(mix(MID,DEEP,.45),MID,smoothstep(-.1,.5,a));c=mix(c,mix(AIR,WARM,.35),smoothstep(.55,1.15,a)*.9);c=mix(c,WARM,smoothstep(.85,1.35,a));vec3 n=mix(DEEP*.8,mix(DEEP,MID,.7),smoothstep(0.,1.2,a));n=mix(n,WARM,smoothstep(1.,1.6,a)*.5);
 c=mix(c,n,night);c+=mix(AIR,LIGHT,.5)*exp(-dot(q,q)*7.)*.26*glow;float f=fbm(P*vec2(1.2,3.)+t*.02);c=mix(c,LIGHT,smoothstep(.55,.9,f)*.10);return c+stars(P,.18+night*.8);}`,
}
