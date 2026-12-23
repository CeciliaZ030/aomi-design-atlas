const PI=Math.PI,TAU=PI*2,{sin,cos,exp,sqrt,pow,abs,max,min}=Math
function rng(seed){return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)}
function paint(w,h,f){let c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c}
function clamp(t){return max(0,min(1,t))}
function mix(a,b,f){return a+(b-a)*f}
function pearl(type,N=420){
 return paint(N,N,(c,w,h)=>{
 let img=c.createImageData(w,h),d=img.data,r=rng(44)
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
 let x=(i+.5)*2/w-1,y=(j+.5)*2/h-1,q=x*x+y*y
 if(q>1)continue
 let z=sqrt(1-q),k=(j*w+i)*4,
 a=-.56*x-.73*y+.36*z,l=clamp(.62+a*.79),b=.6*x+.8*y,
 edge=pow(1-z,2),shine=exp(-((x+.36)**2+(y+.54)**2)*12),hot=exp(-((x+.39)**2+(y+.54)**2)*155),
 band=.5+.5*sin(z*12+x*3+y*4),caustic=exp(-((y-.65+x*.32)**2)*28)*(.4+.6*z),
 f=sin(6*z+3*y+2*x),noise=(r()-.5)*10
 let rgb=type==1?[177+76*l,42+86*l,37+56*l]:type==2?[17+l*84,33+l*107,66+l*116]:[49+194*l,82+149*l,139+71*l]
 for(let m=0;m<3;m++){
 let v=rgb[m]
 if(type===0){
 v+= [17,18,29][m]*band+[21,-6,-13][m]*f
 v=mix(v,[255,158,128][m],caustic*.82)
 let g=exp(-((b-.25)**2)*19)
 v=mix(v,[249,206,204][m],g*.68)
 v=mix(v,[174,219,244][m],exp(-((y+.2-x*.34)**2)*29)*.37)
 }
 v=mix(v,[255,241,211][m],edge*.98)
 v+=shine*(type?76:49)+hot*170+noise+exp(-((x-.68)**2+(y-.54)**2)*90)*40
 d[k+m]=v
 }
 d[k+3]=255*clamp((1-q)*w*.27)
 }
 c.putImageData(img,0,0)
 })
}
const pearls=[pearl(0,940),pearl(1),pearl(2)]
function ball(c,x,y,r,k=0){c.drawImage(pearls[k],x-r,y-r,2*r,2*r)}
function stroke(c,col,w=1){c.strokeStyle=col;c.lineWidth=w;c.stroke()}
function circle(c,x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
function spark(c,x,y,r){
 c.save();c.translate(x,y);c.fillStyle='#fffdf1';c.beginPath()
 for(let j=0;j<4;j++){c.rotate(PI/2);c.moveTo(0,0);c.lineTo(0,-r);c.quadraticCurveTo(.045*r,-.06*r,r,0);c.lineTo(0,0)}
 c.fill();c.restore()
}
const grain=paint(220,220,(c,w,h)=>{let d=c.createImageData(w,h),r=rng(7);for(let i=0;i<d.data.length;i+=4){d.data[i]=d.data[i+1]=d.data[i+2]=r()>.5?255:0;d.data[i+3]=r()*25}c.putImageData(d,0,0)})
document.documentElement.style.setProperty('--grain','url('+grain.toDataURL()+')')
function sky(w,h){
 let r=rng(908),W=Math.round(min(2050,w)),H=Math.round(W*h/w)
 return paint(W,H,(c,w,h)=>{
 let mat=new Float32Array(65536);for(let i=0;i<mat.length;i++)mat[i]=r()
 function n(x,y){let i=x|0,j=y|0,u=x-i,v=y-j,f=(a,b)=>mat[(a&255)+((b&255)<<8)];return mix(mix(f(i,j),f(i+1,j),u),mix(f(i,j+1),f(i+1,j+1),u),v)}
 let im=c.createImageData(w,h)
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
 let u=i/w,v=j/h,e=v-.813-.174*(u-.77)**2
 let a=clamp((u-.16)*1.04+.53*v-.158),b=clamp((u-.38)*1.41+.51*v-.18),k=4*(j*w+i)
 let t=abs(e)*33,L=n(u*6,t)*.39+n(22*u,t*4)*.27+n(u*88,t*12)*.215+n(316*u,t*40)*.125
 let light=exp(-abs(e)*14),cloud=clamp((L-.42)*4)*light
 for(let m=0;m<3;m++){
 let col=mix([250,245,234][m],[239,191,177][m],a)
 col=mix(col,[53,100,160][m],b*(1-light*.91))
 col+=light*[24,30,33][m]+cloud*(e<0?20:52)
 if(e>0)col=mix(col,[25,67,125][m]+(L-.5)*77,clamp(1-exp(-e*23))*.95)
 im.data[k+m]=col
 }
 im.data[k+3]=255
 }
 c.putImageData(im,0,0)
 for(let j=0;j<2400;j++){
 let x=r()*w,y=r()*h;c.globalAlpha=r()*.86;circle(c,x,y,r()**4*1.35+.28,'white')
 }
 c.globalAlpha=1
 })
}
let space,tilt=0,goal=0,extra=0
// The cover's sentence sends a pearl along the front of the ring; app moves it, this draws its thread and its two stops.
const flight={on:false,near:0,glow:0,u:null,done:0,pulse:null}
function cover(c,w,h,t){
 if(!space||space.w!==w||space.h!==h)space={w,h,img:sky(w*1.2,h*1.2)}
 c.drawImage(space.img,0,0,w,h)
 let phone=w<740,s=phone?min(w/470,h/800):min(w/1440,h/765)
 tilt+=(goal-tilt)*.075
 let ox=w*(phone?.6:.706),oy=(phone?h-s*207:h*.475)+s*sin(.45*t)*6
 c.save();c.translate(ox,oy);c.scale(s,s)
 let r=rng(5)
 for(let j=0;j<21;j++){let x=r()*983-520,y=r()*665-330;c.globalAlpha=.55+.4*sin(t+j);spark(c,x,y,3+r()**3*11)}c.globalAlpha=1
 function ring(rx,ry,a,b,front,col,lw,dot=false){
 c.save();c.rotate(a+tilt*.16);c.beginPath();c.ellipse(0,0,rx,ry,0,front?0:PI,front?PI:TAU)
 if(dot)c.setLineDash([1,5]);stroke(c,col,lw);c.restore()
 }
 function path(u,x,y,a){let X=x*cos(u),Y=y*sin(u);a+=tilt*.16;return [X*cos(a)-Y*sin(a),X*sin(a)+Y*cos(a)]}
 function sat(u,x,y,a,size,m,front){if((sin(u)>0)==front)ball(c,...path(u,x,y,a),size,m)}
 for(let front of [false,true]){
 if(front){
 let g=c.createRadialGradient(0,0,150,0,0,308);g.addColorStop(0,'#fff5d578');g.addColorStop(1,'#ffe5d900');c.fillStyle=g;c.fillRect(-310,-310,620,620)
 ball(c,0,0,195);spark(c,-73,-101,15)
 }
 let a=-.398+.04*sin(t*.23)
 for(let j=0;j<41;j++)ring(394+j*1.62,80+.95*j,a+j*.0018,0,front,j%7?'#fff7ec77':'#fffaeddb',j%7?.56:1)
 for(let [x,y,b] of [[491,142,a],[340,115,.38],[312,294,-.3],[374,162,-.97],[278,253,0],[570,186,a]]){
 ring(x,y,b,0,front,x===278?'#fff6e1a6':'#fff9eecc',x===491?1.2:.8,x===312||x===570)
 }
 for(let j=0;j<212;j++){
 let u=j*TAU/212+t*.026+extra
 sat(u,465,128,a,2+2.4*(.5+.5*sin(u*8)),0,front)
 }
 sat(2.55+t*.047+extra,491,142,a,43,0,front)
 sat(.44+t*.064+extra,340,115,.38,26,1,front)
 if(!phone)sat(5.79+t*.046+extra,374,162,-.97,15,0,front)
 if(front)for(let j=0;j<5;j++){let u=.3+j*.6;spark(c,...path(u,438,106,a),6+5*sin(j*4+t))}
 }
 let a=-.398+.04*sin(t*.23)
 Object.assign(flight,{x:ox,y:oy,stops:phone?[.74,.64,.5,.42].map(k=>k*PI):[.97,.7,.4,.23].map(k=>k*PI),at:u=>{let [x,y]=path(u,465,128,a);return [ox+s*x,oy+s*y]}})
 flight.glow+=((flight.on||flight.near?1:0)-flight.glow)*.16
 c.restore()
 if(flight.glow>.01)route(c,phone)
}
function route(c,phone){
 let [enter,...stops]=flight.stops
 c.save();c.globalAlpha=flight.glow
 if(flight.u!=null){c.beginPath();for(let k=0;k<=60;k++)c.lineTo(...flight.at(mix(enter,flight.u,k/60)));c.lineCap='round';stroke(c,'#ffffffe6',2.5)}
 c.font='500 13px Geist,Arial,sans-serif';c.textAlign='center';c.textBaseline='middle'
 ;['Check','Sign'].forEach((word,i)=>{
 let [x,y]=flight.at(stops[i]),d=phone?-48:22,past=flight.done>i,wide=c.measureText(word).width+20
 circle(c,x,y,past?7:6,past?'#1c171d':'#fdfcfa');if(!past){c.beginPath();c.arc(x,y,6,0,TAU);stroke(c,'#1c171d',1.5)}
 c.fillStyle=past?'#1c171d':'#fdfcfa';c.beginPath();c.roundRect(x-wide/2,y+d,wide,26,13);c.fill()
 c.fillStyle=past?'#fdfcfa':'#1c171d';c.fillText(word,x,y+d+13.5)
 })
 if(flight.pulse!=null){let [x,y]=flight.at(stops[2]);for(let j=0;j<3;j++){let k=clamp(flight.pulse*1.5-j*.22);if(!k)continue;c.globalAlpha=1-k;c.beginPath();c.arc(x,y,13+k*46,0,TAU);stroke(c,'#fff',2)}}
 c.restore()
}
