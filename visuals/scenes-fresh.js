// Written by scripts/scenes.py. Change the sketch, not this file.
SETS.push((()=>{

// Shared by the six rooms: a studio to reflect, soft porcelain, and plain blue air with no horizon in it.
const KIT=`
vec3 KEYL=vec3(-.5,.7,-.5);
vec3 studio(vec3 r){float y=r.y*.85+r.x*-.28;vec3 c=mix(vec3(.12,.21,.36),vec3(.25,.41,.64),smoothstep(-.9,-.15,y));c=mix(c,vec3(.58,.72,.90),smoothstep(-.10,.30,y));c=mix(c,vec3(1.,.985,.96),min(1.,pageLines*(smoothstep(.34,.52,y)*smoothstep(1.,.74,y))));return c+vec3(.42,.20,.15)*exp(-sq((y+.10)*9.));}
vec3 clay(vec3 a,vec3 sh,vec3 p,vec3 n,vec3 rd){float s=shadow(p+n*.02),d=clamp(dot(n,SUN)*.6+.4,0.,1.)*mix(.32,1.,s),o=occ(p,n);vec3 c=mix(sh,a,smoothstep(.03,.88,d))*mix(.62,1.,o);vec3 h=reflect(rd,n);return c+cream*pow(max(dot(h,SUN),0.),26.)*.22*s+vec3(.40,.52,.70)*pow(1.-max(dot(n,-rd),0.),4.)*.22;}
vec3 dim(vec3 c,vec3 a,float d,float k){return mix(c,a,1.-exp(-max(d,0.)*k));}
`
const SCENES={
zip:KIT+`
const float A=-.52,PI_=.62;
float g(float y){return .52*log(1.+exp((y-.25)*2.4))/2.4;}
float dg(float y){return .52/(1.+exp(-(y-.25)*2.4));}
// One side of the zip. x is the distance from its own edge, y runs along that edge.
vec3 side(vec2 p,float s){float k=dg(p.y),u=s*p.x-g(p.y),w=1./sqrt(1.+k*k);return vec3(u*w,p.y+u*k*w*w,k);}
float tooth(vec3 q,float s){float y=q.y+t*.16+(s>0.?PI_*.5:0.),v=(fract(y/PI_)-.5)*PI_;vec2 e=vec2(q.x,v);float a=length(e-vec2(-.05,0.))-.155,b=max(abs(v)-mix(.075,.12,smoothstep(.05,.4,q.x)),abs(q.x-.20)-.24);float d=smin(a,b,.09);vec2 w=vec2(d+.05,abs(q.z+.05)-.20+.05);return min(max(w.x,w.y),0.)+length(max(w,0.))-.05;}
float cloth(vec2 q){return .16*sin(q.x*1.05-.5+.35*sin(q.y*.5))*smoothstep(.5,2.6,q.x);}
vec2 map(vec3 p){p.xy=turn(p.xy,A);vec2 r=vec2(1e3,0.);for(int i=0;i<2;i++){float s=i==0?-1.:1.;vec3 q=side(p.xy,s);float z=p.z-cloth(q.xy);r=un(r,vec2(tooth(vec3(q.xy,p.z),s)*.8,3.));r=un(r,vec2(max(abs(z-.05)-.045,.16-q.x)*.8,1.));r=un(r,vec2((length(vec2(q.x-.50,p.z+.02))-.10)*.8,1.5));}return un(r,vec2(balls(p),2.));}
vec3 shade(vec3 p,vec3 n,vec3 rd,float id){if(id>2.5)return mix(studio(reflect(rd,n)),clay(vec3(.93,.92,.94),vec3(.40,.53,.74),p,n,rd),.42);if(id>1.8)return asPearl(n);vec2 w=turn(p.xy,A);vec3 q=side(w,w.x>0.?1.:-1.);float y=q.y+t*.16;
 vec3 a=mix(vec3(.31,.49,.74),vec3(.22,.38,.62),smoothstep(.4,4.5,q.x));a*=.94+.06*sin(y*TAU/.155*1.)*smoothstep(3.6,.4,q.x);if(id>1.2)a=vec3(.42,.59,.82)*(.92+.08*sin((y+q.x)*50.));vec3 c=clay(a,a*vec3(.42,.52,.66),p,n,rd);float st=min(abs(q.x-.86),abs(q.x-1.02));c=mix(c,vec3(1.,.985,.96),min(1.,pageLines*((1.-smoothstep(.010,.022,st))*smoothstep(.30,.36,abs(fract(y/.31)-.5)+.14)*.75)));return c;}
vec3 img(vec2 uv,vec2 P,vec2 q){begin();SUN=normalize(vec3(-.75,.45,-.62));vec3 d=ray(P);vec2 h=trace(EYE,d,30.,150);vec3 e=EYE+d*(1.6-EYE.z)/d.z;vec2 w=turn(e.xy,A);float k=length((w-vec2(0.,.6))*vec2(1.2,.55));vec3 c=mix(vec3(1.,.90,.85),vec3(.90,.68,.65),smoothstep(.2,1.8,k));c=mix(c,vec3(.50,.60,.79),smoothstep(1.5,4.,k));
 if(h.x>0.){vec3 p=EYE+d*h.x,n=normal(p,.0012*h.x);c=shade(p,n,d,h.y);vec2 z=turn(p.xy,A);float s=side(z,z.x>0.?1.:-1.).x;c+=vec3(.95,.62,.54)*exp(-s*2.6)*smoothstep(-.3,1.6,z.y)*.24*(h.y>1.8&&h.y<2.5?0.:1.);}return c*(1.-.20*dot(P,P));}`,
archive:KIT+`
const float RR=3.95,N=18.,H=1.32,M=9.,CH=.66,UP=.98;float PX;bool AO=false;
vec3 cell(vec3 p){float a=atan(p.y,p.x);return vec3(floor(a/TAU*N),floor(p.z/H),a);}
float open_(vec2 c){float v=c.y-M*c.x/N-t*.10,w=mod(v+M*.5,M)-M*.5;return UP*smoothstep(1.05,.12,abs(w))+.07*hash(c+40.);}
// The key's own space: x and z across its face, y up from its foot. The face looks into the tower.
vec3 key(vec3 p,vec3 c,float e){float a=c.z-(c.x+.5)*TAU/N,r=length(p.xy);return vec3(r*sin(a),RR+CH-e-r*cos(a),p.z-(c.y+.5)*H);}
// A keycap: a wide foot, sides that lean in, soft corners and a face dished for a fingertip.
float cap(vec3 l){float k=clamp(l.y/CH,0.,1.);vec2 q=l.xz/(1.-.27*k*(1.25-.25*k));float top=CH-.075*max(0.,1.-dot(l.xz,l.xz)*3.4);vec3 b=vec3(.625,top*.5,.605);vec3 d=vec3(abs(q)-b.xz+.15,0.);float side=length(max(d.xy,0.))+min(max(d.x,d.y),0.)-.15;vec2 g=vec2(side,abs(l.y-top*.5)-top*.5)+.07;return (length(max(g,0.))+min(max(g.x,g.y),0.)-.07)*.74;}
vec2 map(vec3 p){float r=length(p.xy);vec3 c=cell(p);float e=open_(c.xy);vec3 l=key(p,c,e);vec2 h=vec2(cap(l),1.);
 // Under a raised key: a cross-shaped stem, and the switch it rises from.
 vec3 m=vec3(l.x,l.y+e,l.z);float st=min(box(l+vec3(0.,.55,0.),vec3(.20,.62,.07),.02),box(l+vec3(0.,.55,0.),vec3(.07,.62,.20),.02));h=un(h,vec2(st,2.));h=un(h,vec2(box(m-vec3(0.,.02,0.),vec3(.40-.10*clamp(m.y+.1,0.,.3),.22,.40-.10*clamp(m.y+.1,0.,.3)),.05),4.));
 h=un(h,vec2(RR+CH+.08-r,3.));float ha=PI/N,a=c.z-(c.x+.5)*TAU/N,b=min(r*(ha-abs(a)),H*.5-abs(p.z-(c.y+.5)*H))+.035,in_=RR-UP-.12;if(AO)h.x+=0.;else if(r>in_)h.x=min(h.x,max(b,.03));else h.x=min(h.x,in_+.04-r);if(p.z>15.6)h=vec2(max(15.7-p.z,.0)+.5,0.);return un(h,vec2(balls(p),5.));}
// Letters drawn as single strokes, two units tall: ABCDEFGHJKLMNPQRSTUVWXYZ. I and O are left out, because alone on a key they read as a line and a circle.
float sg(vec2 q,vec2 a,vec2 b){q-=a;b-=a;return length(q-b*clamp(dot(q,b)/dot(b,b),0.,1.));}
float ar(vec2 q,vec2 c,float r,vec2 m,vec2 w){q-=c;q=vec2(abs(q.x*m.y-q.y*m.x),dot(q,m));return w.y*q.x>w.x*q.y?length(q-w*r):abs(length(q)-r);}
float letter(vec2 q,float h,float e){const float S=.150;q/=S;if(max(abs(q.x),abs(q.y))>1.4)return 0.;int k=int(h*27.);float d=9.;if(k==0)d=min(sg(q,vec2(-0.75,-1.),vec2(0.,1.)),min(sg(q,vec2(0.75,-1.),vec2(0.,1.)),sg(q,vec2(-0.47,-0.3),vec2(0.47,-0.3))));else if(k==1)d=min(sg(q,vec2(-0.55,-1.),vec2(-0.55,1.)),min(sg(q,vec2(-0.55,1.),vec2(0.05,1.)),min(sg(q,vec2(-0.55,0.03),vec2(0.05,0.03)),min(sg(q,vec2(-0.55,-1.),vec2(0.05,-1.)),min(ar(q,vec2(0.0500,0.5150),0.4850,vec2(1.0000,0.0000),vec2(1.0000,0.0000)),ar(q,vec2(0.0500,-0.4850),0.5150,vec2(1.0000,0.0000),vec2(1.0000,0.0000)))))));else if(k==2)d=ar(q,vec2(0.1000,0.0000),1.0000,vec2(-1.0000,0.0000),vec2(0.7431,-0.6691));else if(k==3)d=min(sg(q,vec2(-0.65,-1.),vec2(-0.65,1.)),min(sg(q,vec2(-0.65,1.),vec2(-0.25,1.)),min(sg(q,vec2(-0.65,-1.),vec2(-0.25,-1.)),ar(q,vec2(-0.2500,0.0000),1.0000,vec2(1.0000,0.0000),vec2(1.0000,0.0000)))));else if(k==4)d=min(sg(q,vec2(-0.5,-1.),vec2(-0.5,1.)),min(sg(q,vec2(-0.5,1.),vec2(0.55,1.)),min(sg(q,vec2(-0.5,0.),vec2(0.42,0.)),sg(q,vec2(-0.5,-1.),vec2(0.55,-1.)))));else if(k==5)d=min(sg(q,vec2(-0.5,-1.),vec2(-0.5,1.)),min(sg(q,vec2(-0.5,1.),vec2(0.55,1.)),sg(q,vec2(-0.5,0.),vec2(0.42,0.))));else if(k==6)d=min(ar(q,vec2(0.0000,0.0000),1.0000,vec2(-0.9272,-0.3746),vec2(0.3746,-0.9272)),sg(q,vec2(1.,-0.02),vec2(0.3,-0.02)));else if(k==7)d=min(sg(q,vec2(-0.65,-1.),vec2(-0.65,1.)),min(sg(q,vec2(0.65,-1.),vec2(0.65,1.)),sg(q,vec2(-0.65,0.),vec2(0.65,0.))));else if(k==8)d=min(sg(q,vec2(0.4,1.),vec2(0.4,-0.48)),ar(q,vec2(-0.1200,-0.4800),0.5200,vec2(-0.0872,-0.9962),vec2(0.9962,0.0872)));else if(k==9)d=min(sg(q,vec2(-0.55,-1.),vec2(-0.55,1.)),min(sg(q,vec2(0.6,1.),vec2(-0.55,-0.2)),sg(q,vec2(-0.12,0.2),vec2(0.65,-1.))));else if(k==10)d=min(sg(q,vec2(-0.45,1.),vec2(-0.45,-1.)),sg(q,vec2(-0.45,-1.),vec2(0.55,-1.)));else if(k==11)d=min(sg(q,vec2(-0.8,-1.),vec2(-0.8,1.)),min(sg(q,vec2(0.8,-1.),vec2(0.8,1.)),min(sg(q,vec2(-0.8,1.),vec2(0.,-0.35)),sg(q,vec2(0.8,1.),vec2(0.,-0.35)))));else if(k==12)d=min(sg(q,vec2(-0.65,-1.),vec2(-0.65,1.)),min(sg(q,vec2(0.65,-1.),vec2(0.65,1.)),sg(q,vec2(-0.65,1.),vec2(0.65,-1.))));else if(k==13)d=min(sg(q,vec2(-0.5,-1.),vec2(-0.5,1.)),min(sg(q,vec2(-0.5,1.),vec2(0.05,1.)),min(sg(q,vec2(-0.5,-0.1),vec2(0.05,-0.1)),ar(q,vec2(0.0500,0.4500),0.5500,vec2(1.0000,0.0000),vec2(1.0000,0.0000)))));else if(k==14)d=min(ar(q,vec2(0.0000,0.0000),1.0000,vec2(1.0000,0.0000),vec2(0.0000,-1.0000)),sg(q,vec2(0.35,-0.4),vec2(0.95,-1.02)));else if(k==15)d=min(sg(q,vec2(-0.5,-1.),vec2(-0.5,1.)),min(sg(q,vec2(-0.5,1.),vec2(0.05,1.)),min(sg(q,vec2(-0.5,-0.1),vec2(0.05,-0.1)),min(ar(q,vec2(0.0500,0.4500),0.5500,vec2(1.0000,0.0000),vec2(1.0000,0.0000)),sg(q,vec2(0.05,-0.1),vec2(0.62,-1.))))));else if(k==16)d=min(ar(q,vec2(0.0000,0.5000),0.5000,vec2(-0.8660,0.5000),vec2(0.8480,-0.5299)),ar(q,vec2(0.0000,-0.5000),0.5000,vec2(0.8660,-0.5000),vec2(0.8480,-0.5299)));else if(k==17)d=min(sg(q,vec2(0.,-1.),vec2(0.,1.)),sg(q,vec2(-0.72,1.),vec2(0.72,1.)));else if(k==18)d=min(sg(q,vec2(-0.62,1.),vec2(-0.62,-0.38)),min(sg(q,vec2(0.62,1.),vec2(0.62,-0.38)),ar(q,vec2(0.0000,-0.3800),0.6200,vec2(0.0000,-1.0000),vec2(1.0000,0.0000))));else if(k==19)d=min(sg(q,vec2(-0.75,1.),vec2(0.,-1.)),sg(q,vec2(0.75,1.),vec2(0.,-1.)));else if(k==20)d=min(sg(q,vec2(-1.05,1.),vec2(-0.55,-1.)),min(sg(q,vec2(-0.55,-1.),vec2(0.,0.7)),min(sg(q,vec2(1.05,1.),vec2(0.55,-1.)),sg(q,vec2(0.55,-1.),vec2(0.,0.7)))));else if(k==21)d=min(sg(q,vec2(-0.68,1.),vec2(0.68,-1.)),sg(q,vec2(-0.68,-1.),vec2(0.68,1.)));else if(k==22)d=min(sg(q,vec2(-0.7,1.),vec2(0.,0.02)),min(sg(q,vec2(0.7,1.),vec2(0.,0.02)),sg(q,vec2(0.,0.02),vec2(0.,-1.))));else if(k==23)d=min(sg(q,vec2(-0.6,1.),vec2(0.6,1.)),min(sg(q,vec2(0.6,1.),vec2(-0.6,-1.)),sg(q,vec2(-0.6,-1.),vec2(0.6,-1.))));d*=S;return (1.-smoothstep(.0145-e*.5,.0145+e,d))*min(1.,.030/e);}
// Each letter is turned by quarters so that it stands up for you, wherever its key sits in the ring.
vec2 stand(vec3 l,float x){float a=(x+.5)*TAU/N;vec2 k=vec2(cos(a),sin(a));if(abs(k.y)>=abs(k.x))return k.y<0.?l.xz:-l.xz;return k.x>0.?vec2(-l.z,l.x):vec2(l.z,-l.x);}
vec3 shade(vec3 p,vec3 n,vec3 rd,float id){if(id>4.5){vec3 v=asPearl(n);return v*mix(vec3(.66,.74,.90),vec3(1.03),smoothstep(-.9,.5,dot(n,normalize(vec3(-.4,.5,-.6)))))+vec3(1.,.80,.74)*pow(1.-max(dot(n,-rd),0.),3.)*.16;}
 AO=true;float o=occ(p,n),up=smoothstep(0.,15.,p.z);AO=false;if(id>3.5)return vec3(.20,.32,.52)*mix(.5,1.15,o);if(id>2.5)return vec3(.13,.23,.39)*mix(.6,1.,o);if(id>1.5)return vec3(.76,.57,.57)*mix(.55,1.1,o);
 vec3 c=cell(p);float ex=open_(c.xy),e=smoothstep(.12,.85,ex),h=hash(c.xy+7.);vec3 l=key(p,c,ex);vec3 a=mix(mix(vec3(.27,.43,.67),vec3(.36,.53,.77),h),vec3(.95,.94,.96),e);bool co=mod(c.x*5.+c.y*7.,53.)<1.;if(co)a=vec3(.95,.68,.62);
 float in_=dot(n,normalize(vec3(-p.xy,0.))),face=smoothstep(.72,.95,in_),d=clamp(.30+.50*n.z+.38*dot(n,normalize(vec3(-p.xy,3.))),0.,1.);
 a*=mix(mix(vec3(.74,.80,.90),vec3(.90,.95,1.04),e),vec3(1.05,1.05,1.04)-.09*e,face);vec3 v=a*mix(vec3(.40,.50,.68),vec3(1.10,1.05,1.02),d*(.60+.55*up))*mix(.42,1.,o)*(1.+.30*e);
 // Light catches the rounded edge, and settles in the dish.
 float lip=smoothstep(.35,.70,in_)*(1.-smoothstep(.80,.97,in_))*smoothstep(CH*.6,CH*.9,l.y);v+=mix(SB,cream,.5)*lip*.20;v+=cream*pow(max(dot(reflect(rd,n),normalize(vec3(-.25,.3,.9))),0.),14.)*.16*(1.-.75*e);
 float far=length(p-EYE);v=mix(v,e>.5||co?vec3(.30,.42,.62):vec3(.93,.95,1.),letter(stand(l,c.x),hash(c.xy+31.),max(far*PX*1.2,.005))*.88*face*exp(-max(far-5.,0.)*.12));return v+vec3(.95,.72,.66)*max(n.z,0.)*.20*up;}
vec3 lit_(vec3 d,float s,float id){vec3 p=EYE+d*s;return dim(shade(p,normal(p,.001*s+.0008),d,id),vec3(.56,.66,.84),s-3.,.028);}
vec3 img(vec2 uv,vec2 P,vec2 q){begin();PX=1./(min(R.y,R.x*.92)*LENS_);vec3 d=ray(P);
 vec3 e=EYE+d*(15.6-EYE.z)/d.z;float r=length(e.xy);vec3 sky=mix(vec3(1.,.96,.92),vec3(.62,.75,.92),smoothstep(.0,3.3,length(e.xy-vec2(-.8,-.8))));sky=mix(sky,vec3(.93,.72,.68),smoothstep(2.5,4.,r)*.8);
 // An edge the ray just misses keeps a share of the pixel, so edges stay smooth.
 float s=.02,hit=-1.,id=0.,ec=0.,es=0.,ei=0.,ph=1e3,ps=0.,pi_=0.;for(int i=0;i<190;i++){vec3 p=EYE+d*s;vec2 h=map(p);if(h.y>.5&&h.x<.0009*s+.0003){hit=s;id=h.y;break;}if(h.x>ph&&pi_>.5&&ph<PX*ps){float k=1.-ph/(PX*ps);if(k>ec){ec=k;es=ps;ei=pi_;}}ph=h.x;ps=s;pi_=h.y;s+=h.x;if(s>40.)break;}
 vec3 c=hit>0.?lit_(d,hit,id):sky;if(ec>.02&&(hit<0.||hit-es>.05))c=mix(c,lit_(d,es,ei),ec);
 vec3 o=proj(vec3(0.,0.,15.6));return c+vec3(1.,.86,.80)*exp(-length(P-o.xy)*4.2)*.26*(id>4.5?.25:1.);}`,
beads:KIT+`
const float W=.80,G=7.5;
float edge(float r){return 4.+3.2*sin(r*.42-t*.12)+1.1*sin(r*.93+1.+t*.12);}
float seat(float i,float n){return i*W+G*smoothstep(-1.1,1.1,i-n);}
float soro(vec3 l){vec3 k=vec3(.392,.49,.49);float a=length(l/k),b=length(l/(k*k));return max(a*(a-1.)/max(b,1e-3),-.2)*.9;}
vec4 row(vec3 p,float r){float n=edge(r),y=p.y-r,best=1e3,id=0.;for(int k=0;k<4;k++){float i=k==0?min(floor(p.x/W+.5),floor(n)-1.):k==1?max(floor((p.x-G)/W+.5),floor(n)+2.):floor(n)+float(k-2);float d=soro(vec3(p.x-seat(i,n),y,p.z));if(d<best){best=d;id=i;}}return vec4(best,id,n,length(vec2(y,p.z))-.028);}
vec2 map(vec3 p){float r=floor(p.y+.5);vec4 a=row(p,r);float s=p.y>r?1.:-1.;vec2 h=un(vec2(a.x,1.),vec2(a.w,3.));h.x=min(h.x,max(length(vec2(.5-abs(p.y-r),max(abs(p.z)-.5,0.)))+.04,.04));return h;}
vec3 shade(vec3 p,vec3 n,vec3 rd,float id){if(id>2.5)return vec3(1.,.985,.96);float r=floor(p.y+.5);vec4 a=row(p,r);float m=smoothstep(-.7,.7,a.y-a.z),u=hash(vec2(r,a.y));if(abs(r-3.)<.1&&abs(a.y-2.)<.1)return asCoral(n,rd);vec3 k=mix(mix(vec3(.33,.51,.77),vec3(.46,.63,.86),u),vec3(.96,.94,.94),(1.-m)*.92);vec3 c=clay(k,k*vec3(.45,.54,.70),p,n,rd);vec3 w=asPearl(n);c=mix(c,w,mix(.55,.10,m));return c+studio(reflect(rd,n))*.10;}
vec3 img(vec2 uv,vec2 P,vec2 q){begin();SUN=normalize(vec3(-.55,.62,-.55));vec3 d=ray(P);vec2 h=trace(EYE,d,45.,150);vec3 air_=mix(vec3(.20,.35,.56),vec3(.43,.57,.77),smoothstep(-.5,.55,P.x+P.y*.4));vec3 c=air_;if(h.x>0.){vec3 p=EYE+d*h.x;c=dim(shade(p,normal(p,.001*h.x+.0006),d,h.y),air_,h.x-5.,.050);}return c;}`,
meet:KIT+`
float drops(vec3 p){float d=length(p-B[0].xyz)-B[0].w;for(int i=1;i<4;i++)d=smin(d,length(p-B[i].xyz)-B[i].w,.85);return d;}
vec2 map(vec3 p){return vec2(drops(p),4.);}
vec3 grad(vec3 p){vec2 k=vec2(1.,-1.);float e=.002;return normalize(k.xyy*drops(p+k.xyy*e)+k.yyx*drops(p+k.yyx*e)+k.yxy*drops(p+k.yxy*e)+k.xxx*drops(p+k.xxx*e));}
vec3 wall(vec2 x){vec3 c=mix(vec3(.17,.31,.53),vec3(.50,.66,.87),smoothstep(-4.5,4.5,x.y+x.x*.5));c=mix(c,vec3(.93,.70,.66),exp(-dot(x-vec2(4.4,-2.6),x-vec2(4.4,-2.6))*.24)*.85);return c+vec3(.5,.55,.6)*exp(-dot(x-vec2(-3.,3.5),x-vec2(-3.,3.5))*.05)*.36;}
vec3 shade(vec3 p,vec3 n,vec3 rd,float id){return SB;}
vec3 img(vec2 uv,vec2 P,vec2 q){begin();vec3 d=ray(P),o=EYE,n=vec3(0.),r=d;vec2 h=trace(EYE,d,14.,90);float in_=0.,f=0.,g=0.,thick=0.;if(h.x>0.){in_=1.;vec3 p=EYE+d*h.x;n=grad(p);vec3 e=refract(d,n,1./1.30);float s=.06;for(int i=0;i<40;i++){float k=-drops(p+e*s);if(k<.002)break;s+=max(k,.01);}thick=s;o=p+e*s;vec3 m=-grad(o);r=refract(e,m,1.30);if(dot(r,r)<.1)r=reflect(e,m);f=pow(1.-max(dot(n,-d),0.),3.);vec3 k=reflect(d,n);g=max(dot(k,normalize(vec3(-.5,.62,-.60))),0.);}
 r.z=max(r.z,.12);vec2 x=o.xy+r.xy/r.z*(11.-o.z);x*=.52;vec3 c=wall(x);float l=x.x*.42+x.y*.42;c=mix(c,vec3(1.,.985,.96),min(1.,pageLines*(hair(l*3.2)*mix(.50,.95,in_))));
 if(in_>.5){c=mix(c*vec3(.93,.97,1.03),vec3(.80,.89,1.),f*.62);c=mix(c,vec3(.17,.30,.51),smoothstep(.10,.34,f)*smoothstep(.75,.36,f)*.50);c+=cream*(smoothstep(.955,.975,g)*.62+pow(g,8.)*.16);vec3 v=n;c+=vec3(.95,.62,.55)*pow(max(dot(n,normalize(vec3(.6,-.66,-.15))),0.),7.)*.40;}return c;}`,
inside:KIT+`
float ff(vec3 p){p.z+=t*.22;return cos(p.x)+cos(p.y)+cos(p.z);}
vec2 map(vec3 p){vec2 h=vec2((ff(p)-.18)*.56,1.);return un(h,vec2(balls(p),2.));}
vec3 shade(vec3 p,vec3 n,vec3 rd,float id){if(id>1.5)return asPearl(n);float o=clamp(map(p+n*.5).x/.28,0.,1.),l=dot(n,SUN)*.5+.5;vec3 c=mix(vec3(.17,.31,.53),vec3(.52,.67,.88),smoothstep(.12,.95,l))*mix(.70,1.,o);c=mix(c,vec3(.93,.90,.92),smoothstep(.75,1.,l)*.38);float z=p.z+t*.22;c=mix(c,vec3(1.,.985,.96),min(1.,pageLines*(hair(z*2.5464791)*smoothstep(.10,.34,sqrt(max(0.,1.-n.z*n.z)))*.55*exp(-max(length(p-EYE)-2.,0.)*.10))));return c+vec3(.35,.45,.6)*pow(1.-max(dot(n,-rd),0.),3.)*.35;}
vec3 img(vec2 uv,vec2 P,vec2 q){begin();SUN=normalize(vec3(-.55,.70,.35));vec3 d=ray(P);vec2 h=trace(EYE,d,55.,160);vec3 a=vec3(.93,.72,.68),c=mix(vec3(.52,.64,.83),a,smoothstep(.94,.995,d.z));if(h.x>0.){vec3 p=EYE+d*h.x;c=shade(p,normal(p,.001*h.x+.001),d,h.y);c=mix(c,mix(vec3(.52,.64,.83),a,smoothstep(9.,34.,h.x)*smoothstep(.93,.985,d.z)),1.-exp(-max(h.x-3.,0.)*.055));}return c;}`,
lock:KIT+`
const float S=1.75,TOP=5.0,LAM=5.;
float ease(){float f=t/18.;return LAM*(floor(f)+smoothstep(.0,.62,fract(f)));}
float cut(float x){return .42*sin(x*TAU/LAM)+.20*sin(2.*x*TAU/LAM+1.);}
float cyl(vec3 p,float r,float a,float b){vec2 w=vec2(length(p.xz)-r,abs(p.y-(a+b)*.5)-(b-a)*.5)+.045;return min(max(w.x,w.y),0.)+length(max(w,0.))-.045;}
vec2 map(vec3 p){float i=floor(p.x+.5),k=cut(i-ease()),L=S-cut(i),y0=k,y1=k+L,y2=y1+1.05;vec3 l=vec3(p.x-i,p.y,p.z);float r=length(l.xz);
 vec2 h=vec2(max(max(-p.z,.385-r),.62-p.y),1.);h=un(h,vec2(max(max(.55-p.z,-1e3),p.y-.7),1.2));
 float tip=(r*.75-(p.y-y0)-.0)*.75;h=un(h,vec2(max(cyl(l,.335,y0-.02,y1-.012),tip),3.));h=un(h,vec2(cyl(l,.335,y1+.012,y2),4.));
 float top=TOP,pt=(top-y2)/6.,a=atan(l.z,l.x)/TAU,s=p.y-y2-a*pt;s=(fract(s/pt+.5)-.5)*pt;float sp=max(length(vec2(r-.255,s))-.036,max(y2-p.y,p.y-top-.05));h=un(h,vec2(sp*.62,5.));
 float ky=cut(p.x-ease());vec2 w=vec2((p.y-ky+.02)*.70,abs(p.z-.0)-.20)+.04;h=un(h,vec2(min(max(w.x,w.y),0.)+length(max(w,0.))-.04,6.));float e=.5-abs(l.x);h.x=min(h.x,e+.12);return h;}
vec3 soft(vec3 a,vec3 sh,vec3 p,vec3 n,vec3 rd){float d=dot(n,SUN)*.55+.45;return mix(sh,a,smoothstep(.05,.92,d))*mix(.72,1.,occ(p,n))+cream*pow(max(dot(reflect(rd,n),SUN),0.),24.)*.25;}
vec3 shade(vec3 p,vec3 n,vec3 rd,float id){float i=floor(p.x+.5),al=smoothstep(.5,.62,fract(t/18.))*smoothstep(1.,.95,fract(t/18.))+.0;if(id>5.5){float e=cut(p.x-ease())-p.y;vec3 c=mix(vec3(.97,.73,.68),vec3(.34,.51,.76),smoothstep(.15,.19,e));c=mix(c,vec3(1.,.985,.96),min(1.,pageLines*(1.-smoothstep(.012,.026,abs(e-.17)))));return soft(c,c*vec3(.55,.60,.74),p,n,rd);}if(id>4.5)return soft(vec3(1.,.985,.96),vec3(.58,.69,.88),p,n,rd);if(id>3.5)return soft(vec3(1.,.98,.97),vec3(.42,.56,.80),p,n,rd);if(id>2.5)return mix(studio(reflect(rd,n)),clay(vec3(.5,.66,.88),vec3(.2,.32,.52),p,n,rd),.12);
 vec3 a=id>1.1?vec3(.17,.29,.48):mix(vec3(.21,.37,.61),vec3(.29,.46,.72),smoothstep(0.,6.,p.y));if(n.z>-.9)a*=.72;vec3 c=clay(a,a*vec3(.55,.62,.74),p,n,rd);float s=abs(p.y-S);c=mix(c,vec3(1.,.985,.96),min(1.,pageLines*((1.-smoothstep(.022,.040,s))*(.35+.65*al)*step(id,1.1))));return c+vec3(.9,.8,.8)*exp(-s*7.)*.22*al*step(id,1.1);}
vec3 img(vec2 uv,vec2 P,vec2 q){begin();SUN=normalize(vec3(-.65,.55,-.75));vec3 d=ray(P);vec2 h=trace(EYE,d,45.,160);vec3 a=vec3(.33,.48,.71),c=a;if(h.x>0.){vec3 p=EYE+d*h.x;c=dim(shade(p,normal(p,.001*h.x+.0006),d,h.y),a,h.x-6.,.075);}return c;}`,
}
const {sin,cos,PI,hypot,min,max}=Math,TAU=PI*2,clamp=x=>max(0,min(1,x))
const FORMS={
zip(t){return{lines:[],balls:[[0,.12,-.42,.80]]}},
archive(t){return{lines:[],balls:[[.95+.12*sin(t*TAU/22),.75+.16*sin(t*TAU/16),6.4,.92],[-1.0+.1*sin(t*TAU/19+1),1.35+.14*sin(t*TAU/14+2),8.6,.36],[-.75+.08*sin(t*TAU/17+3),-1.55+.12*sin(t*TAU/13+4),4.6,.19],[1.5+.1*sin(t*TAU/21+5),-1.2+.12*sin(t*TAU/18),10.5,.30]]}},
beads(){return{lines:[],balls:[]}},
meet(t){const a=.5+.5*cos((t+6)*TAU/24),s=.95+1.35*(1-a);return{lines:[],balls:[[.55-.18*s,-.05+.05*sin(t*TAU/12),0,1.45],[.75+.98*s,.35+.45*s,-.1,.78],[-2.9,1.35+.12*sin(t*TAU/18),.4,.24],[-2.2,-1.6+.1*sin(t*TAU/14+2),.2,.36]]}},
inside(t){return{lines:[],balls:[[.25*sin(t*TAU/26),-.15+.2*sin(t*TAU/18),6.2,.62]]}},
lock(){return{lines:[],balls:[]}},
}
const LIST=[
['zip','The zip','Two sides come together, one tooth at a time. A pearl does the closing.',[0,0,-7.6],[-.55,.15,0],1.02],
['archive','The archive','You look up a tower of keys. They rise in turn and climb to the light. A pearl floats in the space they leave.',[-1.1,-.9,0],[.9,.75,14],.72],
['beads','The count','White rods with no end. The beads cross over one by one, and the count keeps itself.',[-1.2,-2.8,-6.6],[6.0,2.2,0],.95],
['meet','Two drops','A small drop leaves a large one and comes back. The straight lines behind them bend and straighten.',[0,0,-7],[0,0,0],1.18],
['inside','One surface','A single smooth wall with no start and no end. A pearl leads the way through.',[.5,-.35,0],[-.3,.35,9],.62],
['lock','The right key','A lock, cut open. The key slides, and every pin comes to rest on one line.',[-3.2,1.2,-6.0],[2.2,2.35,0],.95],
]

return{world:0,keep:["zip", "archive", "beads", "meet", "inside", "lock"],SCENES,FORMS,LIST}})())
