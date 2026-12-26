// Pictures drawn on the graphics card. Each entry returns a color for one pixel.
// uv is 0 to 1 across the frame. P is centered, one unit per frame height. q is P moved and scaled to the subject.
// C holds the six colors in use: deep, mid, air, warm, accent, light. D holds the other half of the day.
// k holds the element's own three sliders, 0 to 1.
const GL_HEAD=`#version 300 es
precision highp float;
uniform vec2 R,at;uniform float t,lit,grain,glow,size,night,show;uniform vec3 C[6],D[6];uniform vec3 k;
out vec4 result;
const float PI=3.14159265,TAU=6.2831853;
const vec3 INK=vec3(.137,.239,.412);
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
// The pearl from the Atlas cover, by the same recipe as art.js. Its colors drift. Changing the palette shifts them from there.
float film=1.;
vec3 pearl(vec2 e,float drift){
 film=.4;vec2 p=turn(e,lit-2.16);float x=p.x,y=-p.y,z=sqrt(max(0.,1.-dot(e,e))),d=.75*sin(drift); // It sways around the original and always comes back.
 
 float l=clamp(.62+.79*(-.56*x-.73*y+.36*z),0.,1.),b=.6*x+.8*y+.07*sin(d+x*2.),edge=sq(1.-z);
 float shine=exp(-(sq(x+.36)+sq(y+.54))*12.),hot=exp(-(sq(x+.39)+sq(y+.54))*155.);
 float band=.5+.5*sin(z*12.+x*3.+y*4.+d),f=sin(6.*z+3.*y+2.*x-d*.7),caustic=exp(-sq(y-.65+x*.32+.05*sin(d*.8+x*2.))*28.)*(.4+.6*z);
 vec3 warm=(WARM-mix(vec3(0.761,0.612,0.624),vec3(0.737,0.592,0.616),night))*.6,acc=(ACCENT-vec3(0.788,0.561,0.533))*.8,cool=(MID-mix(vec3(0.290,0.455,0.651),vec3(0.247,0.404,0.600),night))*.45;
 vec3 c=vec3(49.+194.*l,82.+149.*l,139.+71.*l)/255.+vec3(17,18,29)/255.*band+vec3(21,-6,-13)/255.*f+cool*(1.-l);
 c=mix(c,vec3(1.,.620,.502)+acc,caustic*.82);c=mix(c,vec3(.976,.808,.800)+warm,exp(-sq(b-.25)*19.)*.68);
 c=mix(c,vec3(.682,.859,.957)+cool,exp(-sq(y+.2-x*.34+.05*sin(d*.6))*29.)*.37);c=mix(c,vec3(1.,.945,.827),edge*.98);
 return c+shine*.19+hot*.67+exp(-(sq(x-.68)+sq(y-.54))*90.)*.157;}
// Ground for the line figures. Evening blue, with dusty coral low at one side by day and along the foot by night.
void lamp(inout vec3 c,vec3 col,vec2 uv,vec2 p,float r,float o){c=mix(c,col,o*(1.-smoothstep(0.,1.,length((uv-p)*vec2(1.,.8))/r)));}
vec3 ground(vec2 uv,vec2 P){
 uv+=(toward()-vec2(-.556,.831))*.16;vec3 a=MID,b=MID;
 lamp(a,DEEP,uv,vec2(-.05,.9),.75,1.);lamp(a,mix(WARM,MID,.12),uv,vec2(1.02,.34),.64,.85);lamp(a,ACCENT,uv,vec2(1.16,.16),.48,.8);
 lamp(b,DEEP,uv,vec2(.5,1.25),.80,1.);lamp(b,mix(WARM,MID,.12),uv,vec2(.5,.0),.76,.85);lamp(b,ACCENT,uv,vec2(.5,-.18),.56,.85);lamp(b,mix(WARM,LIGHT,.35),uv,vec2(.5,-.24),.38,.6);
 return mix(a,b,night)+AIR*exp(-dot(P,P)*7.)*.07*glow;}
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
 float l=clamp(dot(c,vec3(.3,.6,.1)),0.,1.),g=hash(floor(gl_FragCoord.xy*max(show,.67))+floor(t*12.)*17.)-.5;
 c+=g*grain*film*.135*(.45+2.2*l*(1.-l));result=vec4(c,1.);}`
const SHADERS={
planet:`vec3 img(vec2 uv,vec2 P,vec2 q){
 float a=clamp((uv.x-.1)*1.1+(uv.y-.5)*.45,0.,1.);vec3 c=mix(LIGHT,mix(LIGHT,WARM,.75),smoothstep(0.,.42,a));c=mix(c,mix(AIR,WARM,.35),smoothstep(.25,.62,a));c=mix(c,MID,smoothstep(.45,.85,a));c=mix(c,DEEP,smoothstep(.72,1.15,a));
 vec3 n=mix(air(C,uv.y*.9+.1),DEEP,.25);c=mix(c,n,night);c+=stars(P,.25+.9*night)*smoothstep(.2,.7,a+night);
 float hz=uv.y-(.13+.05*(1.-sq(uv.x*2.-1.4))),y=max(-hz,0.);float f=fbm(vec2(uv.x*7./(y*5.+.3)+t*.01,1.6/(y+.05)));
 vec3 sea=mix(mix(AIR,LIGHT,.5),mix(MID,DEEP,.55),smoothstep(0.,.045,y)*.9);sea+=(f-.5)*.24*exp(-y*6.);c+=mix(WARM,LIGHT,.5)*exp(-abs(hz)*34.)*.40*k.y;c=mix(c,sea,smoothstep(-.004,.006,-hz)*step(.02,k.y));
 float d=length(q)/.25;c+=mix(LIGHT,WARM,.4)*exp(-max(d-1.,0.)*3.2)*.20*glow;
 return mix(c,pearl(q/.25,t*.22*(.2+k.x*2.)),disc((d-1.)*.25));}`,
tidepearl:`vec3 img(vec2 uv,vec2 P,vec2 q){
 float h=.36,sc=R.y/min(R.y,R.x*.92);vec2 v=vec2(P.x-at.x,(uv.y-h)*sc);float r=.37*size,cy=mix(r*.85,-r*.35,k.x);
 if(v.y>0.){vec3 c=air(C,(uv.y-h)/(1.-h)*.95);c+=stars(P,night*1.1)*smoothstep(.1,.4,v.y);vec2 e=(v-vec2(0.,cy))/r;float d=length(e);c+=mix(WARM,LIGHT,.55)*exp(-max(d-1.,0.)*3.)*.24*glow;
  return mix(c,mix(pearl(e,t*.22*(.2+k.y*2.)),WARM,.22*exp(-v.y*11.)),disc((d-1.)*r));}
 float w=-v.y,z=1./(w+.05),n=fbm(vec2(P.x*z*.7,z*1.6-t*.3))-.47,b=noise(vec2(P.x*z*2.,z*5.-t*.7))-.5;float bend=(n*.16+b*.10)*(.25+1.6*k.z);
 vec3 c=water(C,P,w/(h*sc),.25+.8*k.z,at.x);vec2 e=(vec2(v.x+bend*.35*(w+.12),w*1.12+bend*w)-vec2(0.,cy))/r;float d=length(e);
 c=mix(c,mix(pearl(e,t*.22*(.2+k.y*2.)),MID,.28+.3*w),(1.-smoothstep(.96,1.03,d))*.86*exp(-w*1.9));return c+LIGHT*exp(-w*130.)*.5;}`,
drop:`vec3 img(vec2 uv,vec2 P,vec2 q){
 vec3 c=air(C,uv.y*.95);c=mix(c,LIGHT,exp(-sq((uv.y-.20)*7.))*.22);float hz=.17;
 float sd=length(P-vec2(at.x+.34,-.18));c+=LIGHT*(exp(-sd*8.)*.36*glow);c=mix(c,LIGHT,disc(sd-.055)*(1.-night*.35));
 if(uv.y<hz)c=mix(c,water(C,P,(hz-uv.y)/hz,.5,at.x+.34),.92);
 q=turn(q-vec2(0.,.62),.035*sin(t*.7)*(.3+k.z*1.5))+vec2(0.,.62);
 float str=smoothstep(.0011,.0004,abs(q.x)-.0006)*step(.24,q.y);c=mix(c,LIGHT,str*.9);
 vec2 e=q-vec2(0.,-.06);float neck=mix(.55,1.25,k.x),y=e.y/.21,w=y<0.?sqrt(max(0.,1.-y*y)):pow(max(0.,1.-y/(1.5*neck)),1.55)*(1.+1.55*y/(1.5*neck));w*=.21;
 float inside=smoothstep(.002,-.002,abs(e.x)-w)*step(-.21,e.y)*step(e.y,.315*neck);
 if(inside>0.){float x=e.x/max(w,1e-3),z=sqrt(max(0.,1.-x*x)),yy=clamp(y,-1.,1.4);vec2 b=vec2(x*(1.1-.5*z)*.8,-yy*.62);float lens=.5+b.y*.72+.04*sin(x*3.+t*.6);
  vec3 g=lens>.5?air(D,(lens-.5)*2.):water(D,b,(.5-lens)*2.,.5,.1);g+=stars(b*1.3+1.,1.-night)*step(.52,lens);g+=LIGHT*exp(-abs(lens-.5)*40.)*.5;
  float rim=pow(1.-z*sqrt(max(0.,1.-sq(min(yy,0.)))),1.6);g=mix(g,g*.55+DEEP*.25,rim*.7);g+=AIR*pow(rim,3.)*.8;vec2 hl=vec2(x,yy)-toward()*vec2(.62,.5);g+=LIGHT*(exp(-dot(hl,hl)*26.)*.9+exp(-dot(hl,hl)*5.)*.18);
  c=mix(c,g,inside);}
 return c;}`,
giant:`vec3 img(vec2 uv,vec2 P,vec2 q){
 vec3 c=mix(air(C,uv.y*.95+.05),DEEP,.15);c+=stars(P+2.,.25+night);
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
pearl:`vec3 img(vec2 uv,vec2 P,vec2 q){vec3 c=ground(uv,P);float d=length(q)/.215;return d>1.02?c:mix(c,pearl(q/.215,t*.5*k.z),disc((d-1.)*.215));}`,
chrome:`vec3 img(vec2 uv,vec2 P,vec2 q){
 vec3 c=ground(uv,P);float r=.31,d=length(q)/r;if(d>1.02)return c;vec2 e=turn(q/r,mix(-.5,.5,k.y)+.045*sin(t*.23));
 // A whole landscape in a circle: sky, one bright line, sea. The line is the only sharp thing inside.
 float h=mix(-.5,.62,k.x)+.035*sin(t*.31),y=e.y+(k.z-.5)*.7*sq(e.x)-h,up=y/(1.-h),dn=-y/(1.+h);vec3 ink=mix(vec3(.11,.09,.114),DEEP,.25),mid=mix(MID,AIR,.30),air_=mix(AIR,mix(AIR,LIGHT,.45),night);
 vec3 sky=mix(vec3(1.),mix(WARM,LIGHT,.72),smoothstep(.0,.05,up));sky=mix(sky,air_,smoothstep(.04,.20,up));sky=mix(sky,mid,smoothstep(.18,.55,up));sky=mix(sky,ink,smoothstep(.52,1.05,up)*.85);
 vec3 sea=mix(ink,mix(DEEP,MID,.25),smoothstep(.0,.22,dn));sea=mix(sea,mid,smoothstep(.2,.54,dn));sea=mix(sea,WARM,smoothstep(.5,.9,dn));sea=mix(sea,LIGHT,smoothstep(.86,1.02,dn));
 vec3 s=mix(sea,sky,smoothstep(-1.,1.,y/fwidth(y)));vec3 sheen=pearl(q/r,t*.12);vec2 g=turn(q/r,lit-2.16);sheen-=.19*exp(-dot(g-vec2(-.36,.54),g-vec2(-.36,.54))*12.)+.67*exp(-dot(g-vec2(-.39,.54),g-vec2(-.39,.54))*155.);s=mix(s,sheen,.20);film=.55;s+=LIGHT*exp(-abs(y)*60.)*.10*glow;return mix(c,s,disc((d-1.)*r));}`,
orbit:`vec3 img(vec2 uv,vec2 P,vec2 q){vec3 c=ground(uv,P);float d=length(q)/.135;return d>1.02?c:mix(c,pearl(q/.135,t*.2),disc((d-1.)*.135));}`,
// The pearl shows only where every disc overlaps. vectors.js draws the same discs with the same numbers.
agree:`vec3 img(vec2 uv,vec2 P,vec2 q){
 vec3 c=ground(uv,P);int n=3+int(floor(k.x*8.+.5));float g=.5+.5*cos(t*.32),far=.02+.375*k.y*pow(1.-g,1.2),r=.17+.22*k.z,all=1.;vec2 m=vec2(0.);
 for(int j=0;j<n;j++){float f=float(j),a=f/float(n)*TAU+t*(mod(f,2.)>.5?.11:.17),w=far*(.72+.28*sin(t*.4+f*2.1));vec2 o=w*vec2(cos(a)*1.25,-sin(a));m+=o/float(n);all*=disc((length(q-o)/r-1.)*r);}
 if(all<=0.)return c;return mix(c,pearl((q-m)/(r*1.01),t*.2),all);}`,
ground:`vec3 img(vec2 uv,vec2 P,vec2 q){return ground(uv,P);}`,
}
