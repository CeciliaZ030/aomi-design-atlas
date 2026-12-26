// Written by scripts/scenes.py. Change the sketch, not this file.
SETS.push((()=>{
const CRISP=`
// One ray per pixel, with smooth edges. A ray that just misses a body keeps a share of it. Id 0 marks a safe step, not a surface.
float PX,HIT;
vec3 at3(vec3 d,float s,float id){vec3 p=EYE+d*s;return min(veilfog(shade(p,normal(p,.0009*s+.0009),d,id),d,s),vec3(1.06));}
vec3 crisp(vec2 P){PX=1./(min(R.y,R.x*.92)*LENS_);vec3 d=ray(P);float s=.02,hit=-1.,id=0.,es=-1.,ec=0.,eid=0.,ph=1e3,ps=0.,pid=0.;
 for(int i=0;i<170;i++){vec2 h=map(EYE+d*s);if(h.y>.5&&h.x<min(.0011,PX*.4)*s+.0003){hit=s;id=h.y;break;}if(h.x>ph&&pid>.5){float k=1.-ph/(PX*ps);if(k>ec){ec=k;es=ps;eid=pid;}}ph=h.x;ps=s;pid=h.y;s+=max(h.x,.0004*s);if(s>60.)break;}
 HIT=hit;float w=WATER>.5&&d.y<-.0005?-EYE.y/d.y:1e5;vec3 c;if(w<(hit<0.?1e4:hit))c=veilfog(water3(EYE+d*w,d,w),d,w);else c=hit<0.?back(d):at3(d,hit,id);
 if(ec>.02&&es<w&&(hit<0.||hit-es>.03))c=mix(c,at3(d,es,eid),ec);return c;}
// The coral is only a thin line of light at the horizon.
void thinband(){SC=mix(SB,vec3(.62,.60,.70),.35);}
vec3 band(vec3 c,vec3 d,float k){return mix(c,vec3(.90,.70,.67),k*exp(-sq((d.y-.012)/.020)));}
`
const KEY=CRISP+`
// A keycap: narrower at the top, soft edges, a shallow dish. b is how far the skirt goes down.
float cap(vec3 p,float w,float h,float b){float k=clamp(p.y/h,0.,1.);p.xz/=1.-.20*k*k*(1.6-.6*k);float r=length(p.xz)/w,top=h-.050*(1.-smoothstep(0.,.95,r));return box(p-vec3(0.,(top-b)*.5,0.),vec3(w,(top+b)*.5,w),min(.10,w*.3))*.80;}
// Small marks on the caps. They are our own forms: a circle, two circles, a wave, a line, a dot.
float mark(vec2 q,float h,float e){float k=floor(h*7.),d;if(k<1.)d=abs(length(q)-.12);else if(k<2.)d=min(abs(length(q-vec2(.05,0.))-.09),abs(length(q+vec2(.05,0.))-.09));else if(k<3.)d=max(abs(q.y-.045*sin(q.x*26.))*.75,abs(q.x)-.17);else if(k<4.)d=max(abs(q.y),abs(q.x)-.12);else if(k<5.)d=length(q)-.018;else return 0.;return (1.-smoothstep(.010-e*.5,.010+e,d))*min(1.,.022/e);}
vec3 capshade(vec3 a,vec3 p,vec3 n,vec3 rd,vec2 q,float up,float h,float ink){float face=smoothstep(.80,.97,up);a*=mix(.90,1.035,face);vec3 c=lit3(a,a*mix(vec3(.52,.62,.82),vec3(.72,.75,.84),smoothstep(.55,.85,a.r)),p,n,rd);float far=length(p-EYE);c=mix(c,ink>.5?vec3(1.,.985,.96):vec3(.25,.38,.58),mark(q,h,max(far*PX*1.1,.004))*.80*exp(-max(far-4.,0.)*.12)*smoothstep(.7,.9,up));vec3 r=reflect(rd,n);
 // A soft edge of light runs where the face turns into the skirt.
 float lip=smoothstep(.45,.75,up)*(1.-smoothstep(.80,.95,up));return c+mix(SB,cream,.4)*lip*.12+mix(SB,SC,.5)*.16*pow(1.-max(dot(n,-rd),0.),3.)+cream*pow(max(dot(r,normalize(vec3(-.5,.62,.25))),0.),28.)*.20;}
`
const SCENES={
barrel:KEY+`
const float X0=-1.1,RR=3.55;
// The sheet of keys lies flat on the right. On the left it follows a circle, so it rises and folds over like surf.
vec3 roll(vec3 p,out float a){float R=RR;a=0.;if(p.x<X0||p.y>R){a=atan(X0-p.x,R-p.y);if(a<0.)a+=TAU;return vec3(X0-R*a,R-length(vec2(X0-p.x,R-p.y)),p.z);}return p;}
vec2 at2(vec3 s){return vec2(floor(s.x),floor(s.z+.5*mod(floor(s.x),2.)));}
vec2 map(vec3 p){float a;vec3 s=roll(p,a);vec2 c=at2(s);float ac=(X0-(c.x+.5))/RR,end=smoothstep(2.35,3.75,ac+.22*sin(c.y*.9)+.12*sin(c.y*2.3)),h=hash(c+3.),gone=step(1.-end*.92,hash(c+11.));
 float right=smoothstep(4.,9.,c.x+1.5*sin(c.y*.6));gone=max(gone,step(1.-right*.9,hash(c+17.)));if(c.y>30.||c.y<-7.||ac>4.25||c.x>10.)gone=1.;
 vec3 l=vec3(fract(s.x)-.5,s.y,fract(s.z+.5*mod(c.x,2.))-.5);float lift=.10*h+.07*sin(c.x*.8+c.y*.7-t*.7)+end*(hash(c+7.)*1.1-.10);l.y-=lift-.12;
 // Past the crest the keys come loose. Each loose key is a whole cap with a closed foot.
 float w=mix(.455,.35,end),top=.62+1.05*end;vec2 e=.5-abs(l.xz);vec2 r=vec2(max(min(e.x,e.y),0.)*.8+.07,0.);if(s.y>top+.08)r.x=max(r.x,s.y-top);if(s.y<-.7)r.x=max(r.x,-.62-s.y);
 if(gone<.5)r=un(r,vec2(cap(l,w,.44,mix(.50,.05,smoothstep(.0,.35,end))),1.));if(ac<2.35&&c.x<4.)r=un(r,vec2(abs(s.y+.42)-.10,1.));r.x*=.78;
 if(p.x>=X0&&p.y<=RR&&p.y>.95)r=vec2(max(min(p.y-.80,max(RR-p.y,.30)),.12),0.);
 for(int i=0;i<12;i++){if(i==10)continue;float f=float(i);vec3 o=vec3(-1.9+hash(f+vec2(1.,2.))*4.6,2.3+hash(f+vec2(3.,1.))*2.6+.12*sin(t*.4+f*2.),2.6+hash(f+vec2(5.,2.))*9.);float b=length(p-o)-(.07+.20*pow(hash(f+vec2(9.,4.)),2.));if(b<r.x)r=vec2(b,2.);}return un(r,vec2(balls(p),2.));}
vec3 shade(vec3 p,vec3 n,vec3 rd,float id){if(id>1.5)return asPearl(n);float a;vec3 s=roll(p,a);vec2 c=at2(s);float h=hash(c+21.),u=clamp((X0+1.6-s.x)/6.,0.,1.);vec3 blue=mix(vec3(.46,.61,.80),vec3(.235,.400,.640),smoothstep(.1,1.,u)),k=mix(mix(vec3(.90,.86,.86),vec3(.74,.77,.86),hash(c+2.)),blue,smoothstep(.0,.6,u+h*.5-.25));float dg=abs(fract((c.x*.9+c.y)*.0833)-.5);if(dg<.05||h>.965)k=mix(vec3(.80,.60,.58),vec3(.86,.68,.64),hash(c+4.));vec2 q=vec2(fract(s.x)-.5,fract(s.z+.5*mod(c.x,2.))-.5);float up=a>0.?dot(n,normalize(vec3(X0-p.x,RR-p.y,0.))):n.y;return capshade(k,p,n,rd,q,up,hash(c+31.),step(.4,u));}
vec3 img(vec2 uv,vec2 P,vec2 q){begin();SC=mix(SB,SC,.55);WATER=1.;HAZE=.030;SUN=normalize(vec3(.45,.16,1.));vec3 d=ray(P);vec3 c=crisp(P);if(d.y>-.03&&d.x>-.2&&HIT<0.)c=band(c,d,.62);return c;}`,
press:KEY+`
vec2 K0=vec2(0.,8.);const float BEAT=6.;
// Every six seconds the pearl touches one key. The key goes down, and three crests leave it.
float tau(){return mod(t-9.4,BEAT);}
float wave(float r){float y=0.;for(int i=0;i<4;i++){float k=tau()+float(i)*BEAT,x=2.15*k+1.7*smoothstep(0.,.5,k)-r;y+=sin(x*1.40)*smoothstep(0.,1.4,x)*exp(-max(x-1.,0.)*.13);}return y*smoothstep(.8,2.3,r)*exp(-r*.030);}
float rise(vec2 c){float r=length(c-K0),k=tau();if(r<.6)return .20-.32*smoothstep(0.,.14,k)*(1.-smoothstep(1.4,3.,k));return .46*wave(r)-.05+.05*hash(c+3.);}
vec2 map(vec3 p){vec2 c=floor(p.xz+.5);vec3 l=vec3(p.x-c.x,p.y-rise(c),p.z-c.y);vec2 e=.5-abs(l.xz),r=vec2(max(min(e.x,e.y),0.)*.9+.07,0.);if(p.y>1.15)r.x=max(r.x,p.y-1.08);r=un(r,vec2(cap(l,.455,.50,1.2),1.));r=un(r,vec2(p.y+.85,1.));return un(vec2(r.x*.84,r.y),vec2(balls(p),2.));}
vec3 shade(vec3 p,vec3 n,vec3 rd,float id){if(id>1.5)return asPearl(n);vec2 c=floor(p.xz+.5);float r=length(c-K0),h=hash(c+21.),v=wave(r)*exp(r*.02);vec3 k=mix(vec3(.215,.375,.610),vec3(.40,.56,.78),smoothstep(-.45,.35,v+.16*(h-.5)));k=mix(k,vec3(.93,.90,.90),smoothstep(.36,.70,v+.12*(h-.5)));if(r<.6)k=vec3(.97,.70,.65);vec3 s=capshade(k,p,n,rd,p.xz-c,n.y,r<.6?.05:hash(c+31.),r<.6?1.:step(v,.36));float b=exp(-tau()*.9);return s+vec3(1.,.74,.68)*exp(-r*1.1)*(.10+.24*b)*step(.6,r)+vec3(.10,.06,.05)*step(r,.6)*(.5+b);}
vec3 img(vec2 uv,vec2 P,vec2 q){begin();thinband();HAZE=.030;SUN=normalize(vec3(-.8,.50,.25));vec3 d=ray(P),c=crisp(P);
 // The keyboard fades out just before the horizon, so the sky starts there.
 vec3 e=d+vec3(0.,.092,0.);return mix(c,band(grade(SA,SB,SC,e.y),e,.9),smoothstep(-.042,-.010,e.y));}`,
spiral:KEY+`
// One path. It leaves the water at the front, turns inward and climbs around the pearl. The keys travel along it.
const int NK=45;const float PACE=.10;vec4 K[NK];vec2 G[NK];
void path(){float f=fract(t*PACE),a=-2.30,r=8.;for(int i=-1;i<NK;i++){float n=float(i)+f;r=2.95+5.4*exp(-(a+2.30)*1.15)-.055*max(a,0.);float da=1.02/r;if(i<0){a+=da*f;continue;}float up=max(a+1.15,0.),y=-.36+.10*smoothstep(-2.3,-1.2,a)+.47*(sqrt(up*up+.12)-.346)+.025*sin(t*.7+a*3.);
  float slope=5.4*1.15*exp(-(a+2.30)*1.15)/r;K[i]=vec4(.9+r*cos(a),y-.6*(1.-smoothstep(0.,2.,n)),10.+r*sin(a),a+atan(slope));G[i]=vec2(.455*(1.-smoothstep(float(NK)-4.,float(NK)-1.2,n)),n);a+=da;}}
vec4 near(vec3 p){float b=1e4;int j=0;for(int i=0;i<NK;i++){vec3 e=p-K[i].xyz;float g=dot(e,e);if(g<b&&G[i].x>.03){b=g;j=i;}}vec3 e=p-K[j].xyz;float c=cos(K[j].w),s=sin(K[j].w);return vec4(c*e.x+s*e.z,e.y,c*e.z-s*e.x,float(j));}
vec2 map(vec3 p){if(p.y>7.2)return vec2(p.y-6.4,0.);vec4 l=near(p);float w=G[int(l.w)].x,g=length(l.xyz)-.95,k=w/.455;vec2 h=vec2(g>.25?g:cap(l.xyz,w,.44*k,.10*k)*.9,1.);return un(h,vec2(balls(p),2.));}
vec3 shade(vec3 p,vec3 n,vec3 rd,float id){if(id>1.7)return asPearl(n);vec4 l=near(p);float m=G[int(l.w)].y,u=m/float(NK),id2=mod(l.w-floor(t*PACE)+900.,900.);vec3 k=mix(vec3(.36,.53,.76),vec3(.93,.90,.90),smoothstep(.15,.80,u));if(mod(id2,11.)<.5)k=vec3(.86,.65,.62);return capshade(k,p,n,rd,l.xz,n.y,hash(vec2(id2,31.)),step(u,.48));}
vec3 img(vec2 uv,vec2 P,vec2 q){begin();path();WATER=1.;SUN=normalize(vec3(-.75,.50,-.25));thinband();vec3 d=ray(P);vec3 c=crisp(P);return HIT<0.?band(c,d,.85):c;}`,
drop:CRISP+`
// The surface is overhead. One point of it has come down and become a drop.
const float ROOF=6.7;
float body(vec3 p){float r0=B[0].w;vec3 e=(p-B[0].xyz)/r0;float y=e.y,r=length(e.xz),w=pow(max(0.,1.-y/1.8),1.55)*(1.+1.55*y/1.8);return(y<0.?length(e)-1.:max((r-w)*.62,y-1.8))*r0;}
float roofy(float r){return ROOF-.92/(r+.36);}
vec2 map(vec3 p){vec2 k=p.xz-B[0].xz;float r=length(k),sl=.92/sq(r+.36),d=(roofy(r)-p.y)/sqrt(1.+sl*sl);float tip=B[0].y+1.8*B[0].w;float neck=max(r-.020-.05*exp(-abs(p.y-tip-.25)*6.)*0.,abs(p.y-tip-.15)-.55);d=smin(d*.86,neck,.10);float b=body(p);vec2 h=vec2(smin(d,b,.05),b<d?4.:3.);return un(h,vec2(length(p-B[1].xyz)-B[1].w,2.));}
float ruled(float f,float w){return(1.-smoothstep(.5,1.4,abs(fract(f)-.5)/max(w,1e-4)))*(1.-smoothstep(.12,.40,w));}
// The other hour, turned over. Its sky is below, its sea is above, and its small sun sits low on the right.
vec3 hour(vec2 b,float z){float y=b.y+.055*sin(b.x*3.1+t*.45)+.02*sin(b.x*7.-t*.3);float dn=max(-y,0.),up=max(y,0.);
 vec3 sky=mix(vec3(.97,.80,.75),vec3(.66,.76,.88),smoothstep(.0,.17,dn));sky=mix(sky,vec3(.36,.55,.80),smoothstep(.10,.46,dn));sky=mix(sky,vec3(.215,.390,.650),smoothstep(.42,.95,dn));
 vec3 sea=mix(vec3(.60,.62,.76),vec3(.24,.41,.65),smoothstep(.0,.20,up));sea=mix(sea,vec3(.125,.255,.460),smoothstep(.15,.85,up));
 float d=1./(up+.09),n=fbm(vec2(b.x*d*.7+2.,d*7.+t*.22));sea+=cream*smoothstep(.56,.74,n)*smoothstep(.02,.06,up)*(1.-smoothstep(.10,.30,up))*.45;
 vec3 c=mix(sky,sea,smoothstep(-.010,.010,y));vec2 s=b-vec2(.40,-.42);float sl=length(s);c+=vec3(1.,.90,.80)*exp(-sl*6.5)*.34*step(y,0.);c=mix(c,vec3(1.,.97,.92),min(1.,pageLines*((1.-smoothstep(.062,.072,sl)))));
 return c+vec3(1.,.93,.86)*(exp(-abs(y)*20.)*.34+exp(-abs(y)*90.)*.42);}
vec3 glassy(vec3 p,vec3 n,vec3 rd){float z=clamp(-dot(n,rd),0.,1.);vec2 e=vec2(dot(n,CR),dot(n,CU)),b=vec2(dot(p-B[0].xyz,CR),dot(p-B[0].xyz,CU))/B[0].w;float f=1.-z;
 vec2 m=mix(b,e,.35)*(1.+.35*f*f);vec3 c=hour(m,z);c=mix(c,vec3(.13,.27,.49),smoothstep(.45,.95,f)*.60);
 // A fine bright rim, then two reflections of the light behind.
 c+=vec3(.72,.84,1.)*pow(f,4.)*.80;c+=cream*pow(f,8.)*.35;vec2 g=e-vec2(-.46,.36);c+=cream*(exp(-dot(g,g)*70.)*.95+exp(-dot(g,g)*9.)*.20);vec2 g2=e-vec2(.62,-.60);c+=vec3(1.,.84,.78)*exp(-dot(g2,g2)*16.)*.22;return c;}
vec3 shade(vec3 p,vec3 n,vec3 rd,float id){if(id>3.5&&p.y<B[0].y+1.8*B[0].w)return glassy(p,n,rd);if(id<2.5&&id>1.5)return asPearl(n);
 float r=length(p.xz-B[0].xz),D=length(p-EYE);vec3 L=B[1].xyz-p;float l=length(L);L/=l;vec3 c=mix(vec3(.190,.335,.555),vec3(.36,.52,.75),smoothstep(-.55,.75,dot(n,L)));c+=vec3(1.,.88,.82)*(.42/(1.+l*l*.35))*clamp(dot(n,L)*.6+.4,0.,1.);
 vec3 h=reflect(rd,n);c+=cream*(pow(max(dot(h,L),0.),26.)*.50+pow(max(dot(h,L),0.),5.)*.08);c+=vec3(.70,.82,1.)*pow(1.-max(dot(n,-rd),0.),4.)*.20;
 // White rings mark how far the surface has been pulled down.
 float q=2.1*log(r+.10)*2.-t*.10,wd=PX*D/max(abs(dot(n,rd)),.05)*4.2/(r+.10)*.75;return mix(c,vec3(1.,.985,.96),min(1.,pageLines*(ruled(q,wd)*.62*smoothstep(.10,.5,r))));}
vec3 img(vec2 uv,vec2 P,vec2 q){begin();thinband();HAZE=.045;SUN=normalize(vec3(-.5,.6,-1.));vec3 d=ray(P),c=crisp(P);bool clear_=HIT<0.||HIT>9.9;
 // Far away the surface is flat, so it is read directly and runs all the way to the horizon.
 if(HIT<0.){c=grade(SA,SB,SC,0.);if(d.y>.002){float s=(ROOF-EYE.y)/d.y;c=veilfog(shade(EYE+d*s,vec3(0.,-1.,0.),d,3.),d,s);}else c=mix(c,SA*1.12,smoothstep(0.,-.45,d.y));}
 if(clear_)c=band(c,d,.62);
 vec3 o=B[1].xyz-EYE;float k=dot(o,d),m=length(o-d*k)/B[1].w;c+=vec3(1.,.90,.86)*exp(-max(m-1.,0.)*1.5)*.24*step(1.,m)*(clear_?1.:0.);
 vec3 o2=B[0].xyz-EYE;float k2=dot(o2,d),m2=length(o2-d*k2)/B[0].w;if(clear_)c+=vec3(.50,.68,.95)*exp(-max(m2-1.,0.)*2.6)*.16;return c;}`,
}
const {sin,cos,PI,hypot,min,max}=Math,TAU=PI*2,clamp=x=>max(0,min(1,x)),mixn=(a,b,f)=>a+(b-a)*f
const span=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n)),each=(n,f)=>Array.from({length:n},(_,i)=>f(i/n))
const tilt=([x,y,z],ax,ay)=>{let s=sin(ay),k=cos(ay);[x,z]=[k*x+s*z,k*z-s*x];s=sin(ax);k=cos(ax);return[x,k*y-s*z,s*y+k*z]}

const FORMS={
barrel(t){return{lines:[],balls:[[3.1,1.9+.06*sin(t*.3),27,2.5]]}},
press(t){const k=(((t-9.4)%6)+6)%6,dip=k<3?-.32*min(1,k/.14)*(1-clamp((k-.35)/1.6)):0,lift=k<.2?0:k<3.4?1-(1-(k-.2)/3.2)**3:1-clamp((k-5.1)/.9)**2.2;return{lines:[],balls:[[0,1.04+dip*(1-lift)+1.25*lift,8,.36]]}},
spiral(t){return{lines:[],balls:[[.9,3.0+.06*sin(t*.35),10,1.66]]}},
drop(t){return{lines:[],balls:[[.30,1.95+.03*sin(t*.5),6,1.18],[-2.6,4.95+.05*sin(t*.3),9,.76]]}},
}
const LIST=[
['barrel','The barrel','You stand inside the wave. The keyboard rises on the left and folds over your head.',[1.75,1.55,-2.6],[-.15,2.35,8],.74],
['press','One press','A pearl touches one coral key. Rings cross the whole keyboard.',[-1.0,6.3,-1.2],[.1,1.95,8.6],.98],
['spiral','The climb','Keys leave the water in one line. They climb around a pearl.',[0,2.75,-1.9],[.3,2.62,10],1.0],
['drop','Before it falls','The surface above has come down to one point. The drop holds a brighter hour, upside down.',[.1,1.15,.0],[.0,2.55,6],.98],
]

return{world:0,keep:["barrel", "press", "spiral", "drop"],SCENES,FORMS,LIST}})())
