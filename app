const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const names=['Philosophy','Color','Typography','Material','Geometry','Motion','Voice','Applications'],id=i=>names[i].toLowerCase()
$('nav div').innerHTML=names.map((n,i)=>'<a href="#'+id(i)+'">'+n+'</a>').join('')
let paused=matchMedia('(prefers-reduced-motion: reduce)').matches,t=0,draws=[]
const cosmos=$('#cosmos')
let dragX
cosmos.onpointerdown=e=>{dragX=e.clientX;cosmos.setPointerCapture(e.pointerId)}
cosmos.onpointermove=e=>{goal=e.clientY/innerHeight-.5;if(dragX!=null){extra+=(dragX-e.clientX)*.006;dragX=e.clientX}}
cosmos.onlostpointercapture=()=>dragX=null
function draw(el,fn){
 const c=el.getContext('2d')
 new ResizeObserver(()=>wake()).observe(el)
 draws.push(()=>{let {width:w,height:h,top,bottom}=el.getBoundingClientRect();if(bottom<0||top>innerHeight||!w)return
 let ratio=min(2,devicePixelRatio)
 if(el.width!==Math.round(w*ratio)||el.height!==Math.round(h*ratio)){el.width=Math.round(w*ratio);el.height=Math.round(h*ratio)}
 c.setTransform(ratio,0,0,ratio,0,0);c.clearRect(0,0,w,h);c.save();fn(c,w,h,t);c.restore()
 })
}
draw(cosmos,cover)
// Pages reached from here open in the reader's own light or dark choice.
const chosen=new URLSearchParams(location.search).get('theme')
if(/^(light|dark)$/.test(chosen))addEventListener('click',e=>{let a=e.target.closest('a[href^="registry.html"],a[href^="chat.html"],a[href^="visuals.html"]');if(a){let u=new URL(a.href);u.searchParams.set('theme',chosen);a.href=u.href}},true)
// The sentence on the cover. Its pearl leaves the words, joins the ring, stops at Check and at Sign, settles, and the same conversation opens.
const ask=$('#ask'),bead=$('#pearl'),small=paint(112,112,(c,w)=>c.drawImage(pearls[0],0,0,w,w)).toDataURL()
for(let e of [bead,$('.seed')])e.style.backgroundImage='url('+small+')'
for(const x of['pointerenter','focus'])ask.addEventListener(x,()=>flight.near=1)
for(const x of['pointerleave','blur'])ask.addEventListener(x,()=>flight.near=0)
const ease=k=>k<.5?4*k*k*k:1-pow(2-2*k,3)/2
function land(){flight.on=false;flight.u=null;flight.done=0;ask.classList.remove('gone');bead.style.opacity=0}
addEventListener('pageshow',land)
ask.onclick=e=>{
 // A second press, a new tab or paused motion opens the Chat at once.
 if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||paused||mq.matches||flight.on||!flight.x)return
 e.preventDefault()
 if($('#cover').getBoundingClientRect().bottom>innerHeight)$('#cover').scrollIntoView({block:'end',behavior:'smooth'}) // a short phone
 let box=$('#cover').getBoundingClientRect(),from=$('.seed').getBoundingClientRect(),x0=from.left-box.left+from.width/2,y0=from.top-box.top+from.height/2,start=performance.now()
 let [enter,check,sign,settle]=flight.stops
 // [how long, from, to]: joining the ring, then each leg along it with a rest at the end.
 let legs=[[500,enter,check],[180,check,check],[520,check,sign],[360,sign,sign],[480,sign,settle],[380,settle,settle]]
 flight.on=true;ask.classList.add('gone');bead.style.opacity=1
 requestAnimationFrame(function step(now){
  if(!flight.on)return
  let k=max(0,now-start),x,y,size=26
  awake=performance.now()+1000
  if(k<680){
   let p=ease(k/680),[x1,y1]=flight.at(enter),q=1-p,cx=mix(x0,x1,.35),cy=min(y0,y1)-70
   x=q*q*x0+2*q*p*cx+p*p*x1;y=q*q*y0+2*q*p*cy+p*p*y1;size=mix(from.width,26,p)
  }else{
   k-=680
   let i=0;while(i<5&&k>legs[i][0])k-=legs[i++][0]
   flight.u=mix(legs[i][1],legs[i][2],ease(min(1,k/legs[i][0])));flight.done=i<1?0:i<3?1:i<5?2:3
   if(i===5)flight.pulse=min(1,k/legs[5][0]);else flight.pulse=null
   if(i===5&&k>=legs[5][0]){location.href=ask.href;return}
   [x,y]=flight.at(flight.u)
  }
  bead.style.transform='translate('+(x-size/2)+'px,'+(y-size/2)+'px) scale('+size/26+')'
  requestAnimationFrame(step)
 })
}
// A paused study holds still, so it draws only for a second after something could have changed it.
let last=0,awake=3000
const wake=()=>awake=performance.now()+1000
for(const x of['pointermove','pointerdown','pointerup','click','input','keydown','scroll','resize','load'])addEventListener(x,wake,{passive:true,capture:true})
function frame(now){if(now-last>32&&(!paused||now<awake)){if(!paused)t+=min(.08,(now-last)*.001);last=now;draws.forEach(f=>f())}requestAnimationFrame(frame)}
requestAnimationFrame(frame)
const colors=['Cosmic black','Midnight cobalt','Orbital blue','Atmospheric cyan','Powder blush','Signal coral','Antique pearl']
const sets={Original:'1C171D 233D69 416CA3 82B5D1 E6B7AE E87868 F4E3D9',Warm:'241E20 303F60 506F99 94B8CB EBC0AF DE7965 F6EADF'}
const tokens={palette:{},surface:{light:'#FDFCFA',raised:'#FFFFFF',panel:'#F3F1ED',chosen:'#EDEAE5',line:'#E2DED8',dark:'#141413'},semantic:{positive:'#1C6A49',warning:'#B9770E',critical:'#942A3C',action:'#38333A',focus:'#233D69'},type:{display:'PT Serif',interface:'Geist',data:'Geist Mono'},motion:{feedback:'160ms',transition:'320ms',breath:'4800ms'}}
for(let key in sets)tokens.palette[key.toLowerCase()]=Object.fromEntries(sets[key].split(' ').map((v,i)=>[colors[i].toLowerCase().replace(' ','-'),'#'+v]))
const productCSS=PRODUCT
const tokenCSS=':root {\n'+Object.entries({...tokens,...tokens.palette}).filter(([k])=>k!=='palette').flatMap(([group,o])=>Object.entries(o).map(([k,v])=>'  --aomi-'+group+'-'+k+': '+v+';')).join('\n')+'\n}'
const tabs=(key,arr)=>'<div class="tabs" id="'+key+'">'+arr.map((n,i)=>'<button aria-pressed="'+(!i)+'">'+n+'</button>').join('')+'</div>'
function select(key,fn){let group=all('#'+key+' button');group.forEach((b,i)=>b.onclick=()=>{group.forEach(n=>n.setAttribute('aria-pressed',n===b));fn(i)});group[0].onclick()}
function chapter(i,desc,html){$('article').insertAdjacentHTML('beforeend','<section id="'+id(i)+'"><div class="head"><h2>'+names[i]+'</h2><p>'+desc+'</p></div>'+html+'</section>')}
chapter(0,'A hand rests on a keyboard above Earth. The distance between a fingertip and a planet is the distance between a decision and its reach.',
`<div class="duo"><figure><img src="@hero-clean.jpg@" alt="Pearl cuffs above a glowing keyboard in orbit"><figcaption>Landing artwork</figcaption></figure>
<div class="essay">${tabs('lens',['Brand','Product'])}<h3 id="expression"></h3><p id="principle"></p></div></div>
<div class="rules">${[['Human intent','Start with the person’s words. Let them edit the amount, destination and limits before any funds move.'],['Machine precision','Keep dates, units and fees visible. A trader can inspect every route while a first-time user can read the outcome.'],['Trust through clarity','Name the permission being requested. Distinguish a simulation from a signed instruction and a confirmed result.']].map(([a,b])=>'<div><h4>'+a+'</h4><p>'+b+'</p></div>').join('')}</div>`)
select('lens',i=>{
 $('#expression').innerHTML=i?'Humanist<br><em>Futurism</em>':'Orbital<br><em>Romanticism</em>'
 $('#principle').textContent=i?'Translate lace into fine paths, pearls into points of focus and the horizon into space to think. Keep the numbers steady as the interface responds.':'Pair early CGI geometry with the restraint of a Japanese electronics catalog. Give each composition one intimate detail and one impossible shift in scale.'
 $('.duo figure img').src=i?'@p5.jpg@':'@hero-clean.jpg@'
 $('.duo figure img').alt=i?'PHASE mirror pool with hovering pearls':'Pearl cuffs above a glowing keyboard in orbit'
 $('.duo figcaption').textContent=i?'The Pool, from After Sleep':'Landing artwork'
})
chapter(1,'Cobalt gives the world depth. Pearl warms the surface. Use coral to draw the eye to a single event and reserve distinct, labeled colors for financial outcomes.',
`<div class="row">${tabs('palette',['Original','Warm'])}<span class="hint">Select a swatch to copy its hex value</span></div><div id="swatches"></div>
<div class="row"><small>Surface test</small>${tabs('theme',['Light','Dark'])}</div><div id="contrast"><div><small>Available balance</small><div class="display">2,480.50 USDC</div></div><span class="mono"></span></div>
<div class="row downloads"><button class="outline" data-file="json">Download JSON</button><button class="outline" data-file="css">Download CSS</button><a class="quiet" href="registry.html#tokens">See every product token</a></div>`)
let pal=0,dark=0
function palette(){
 let hex=Object.values(tokens.palette[pal?'warm':'original'])
 $('#swatches').innerHTML=hex.map((h,j)=>'<button style="background:'+h+';color:'+(j<3?'white':'#1c171d')+'"><span>'+colors[j]+'</span><span class="mono">'+h+'</span></button>').join('')
 all('#swatches button').forEach((b,i)=>b.onclick=()=>copy(hex[i]))
 let fg=dark?hex[6]:hex[0],bg=dark?tokens.surface.dark:tokens.surface.light
 let el=$('#contrast');el.style.background=bg;el.style.color=fg
 function lum(h){return h.slice(1).match(/../g).reduce((s,x,i)=>{let v=parseInt(x,16)/255;return s+[.2126,.7152,.0722][i]*(v<.04045?v/12.92:((v+.055)/1.055)**2.4)},0)}
 let ratio=(max(lum(bg),lum(fg))+.05)/(min(lum(bg),lum(fg))+.05)
 $('#contrast .mono').textContent=fg+' on '+bg+', '+ratio.toFixed(2)+':1'
}
select('palette',i=>{pal=i;palette()});select('theme',i=>{dark=i;palette()})
chapter(2,'The serif gives a question a human voice. Geist keeps instructions clear. Monospaced figures hold their place when a quote changes.',
`<div class="row">${tabs('family',['PT Serif','Geist','Geist Mono'])}<label>Size<input aria-label="Type size" id="size" type="range" min="16" max="118"><output></output></label></div>
<div class="spec"><div contenteditable="plaintext-only" spellcheck="false" role="textbox" tabindex="0" aria-label="Editable type sample" id="sample"></div></div><div class="row"><span class="hint">Click the specimen to edit</span><button class="outline" id="reset">Reset</button></div>
<div class="rules"><div><small>Editorial</small><h3>What’s your take?</h3></div><div><small>Interface</small><h4>Review your request</h4><p>You can still edit the amount.</p></div><div><small>Data</small><p class="code">+0.0412 ETH<br>−125.00 USDC</p></div></div>`)
let samples=['Human intent. Machine precision.','Review your request','1,240.08 USDC'],fi=0,edits=[...samples]
$('#sample').oninput=e=>edits[fi]=e.target.innerText
$('#size').oninput=()=>{$('#size').style.setProperty('--at',100*($('#size').value-16)/102+'%');$('#sample').style.fontSize=$('output').textContent=$('#size').value+'px'}
function setFont(i){fi=i;$('#sample').innerText=edits[i];$('#sample').style.fontFamily=['PT','Geist','Mono'][i];$('#size').value=(innerWidth<650?[40,34,26]:[80,64,56])[i];$('#size').oninput()}
select('family',setFont);$('#reset').onclick=()=>{edits[fi]=samples[fi];setFont(fi)}
const materials=['Pearl','Lace','Chrome','Glass','Silk','Paper'],primitives=['Pearl','Thread','Orbit','Veil','Ripple','Horizon']
const mcopy=['A cool shadow and a warm reflected edge give a small sphere weight. Use a single pearl as a point of focus.','Loop fine threads around open space. Let the silhouette stay readable even when the weave becomes intricate.','A sharp horizon splits dark cobalt from bright ivory. Keep chrome away from small text and price changes.','Use a fine rim and a faint tint to imply depth. Place important text on a solid surface.','Layer translucent curves in one direction. A small phase shift gives each fold its own rhythm.','A warm ground and fine grain soften the interface. Leave text and numbers free of texture.']
const gcopy=['Intent · One point marks the decision that belongs to the user.','Connection · Trace a possible route between two points.','Intelligence · Align independent paths around a common goal.','Protection · Draw a boundary around delegated permissions.','Execution · Show a change propagating after submission.','Possibility · Open space between the current state and a forecast.']
function lab(key,arr,i,desc,slider){
 chapter(i,desc,`<div class="lab"><div class="study"><canvas id="${key}Art"></canvas><small><span></span></small><button aria-label="Pause motion" class="pause"></button></div><div class="panel">${tabs(key,arr)}<h3></h3><p></p><label>${slider}<input type="range" min="0" max="100" value="55" aria-label="${slider}"></label></div></div>`)
}
lab('matter',materials,3,'Borrow the sheen of a pearl, the open spaces of lace and the warmth of paper. These are interactive studies in how light changes a surface. <a href="visuals.html#silk"><u>See more in Visuals</u></a>.','Light angle')
lab('forms',primitives,4,'Six forms connect the cinematic world to the product. Reduce each to a clear silhouette before adding depth, color or movement. <a href="visuals.html#armillary"><u>See more in Visuals</u></a>.','Spread')
function weave(c,t,v,k){
 for(let j=0;j<k;j++){
 c.beginPath()
 for(let i=0;i<=400;i++){let x=i/400,a=(x-.5)*6+v,y=sin(a*1.5+j*.032+t)*67+cos(a*.7-j*.064)*32; c.lineTo((x-.5)*860,y)}
 stroke(c,j%8?'#ffefe645':'#fff9edcc',j%8?.72:1.5)
 }
}
let metal=paint(520,520,(c,w)=>{let g=c.createLinearGradient(0,0,0,w);['#1c171d','#416ca3','#82b5d1','#f4e3d9','#fff','#1c171d','#233d69','#416ca3','#e6b7ae','#faf6ee'].forEach((a,i)=>g.addColorStop([0,.21,.36,.42,.44,.451,.56,.74,.94,1][i],a));c.fillStyle=g;c.arc(260,260,259,0,TAU);c.fill();c.globalAlpha=.26;c.drawImage(pearls[0],0,0,w,w)})
function orbitLine(c,x,y,a,col='#fff9e6',d=1){c.beginPath();c.ellipse(0,0,x,y,a,0,TAU);stroke(c,col,d)}
function material(c,i,v,t){
 c.rotate(v-.5)
 if(i===0)ball(c,0,0,145)
 if(i===1){
 for(let j=0;j<82;j++){
 c.beginPath();for(let k=0;k<=540;k++){let a=k*TAU/540,r=100+sin(a*14+j*.069+t*.32)*34+j*.61;c.lineTo(r*cos(a),r*sin(a))}
 stroke(c,j%6?'#fffdea66':'#fff',.7)
 }
 for(let j=0;j<28;j++)ball(c,168*cos(j*TAU/28),168*sin(j*TAU/28),j%2?4:8)
 }
 if(i===2)c.drawImage(metal,-145,-145,290,290)
 if(i===3){
 for(let j=0;j<7;j++){let r=76+8*j;c.save();c.translate(70*sin(j*.5+t*.34),41*cos(j*.5+t*.34));circle(c,0,0,r,'#ffeee919');orbitLine(c,r,r,0,'#fff6e9ab',2);c.restore()}
 }
 if(i===4)weave(c,t*.43,v,235)
 if(i===5)for(let j=0;j<8;j++){c.rotate(.058);c.fillStyle=['#e6b7ae','#f4e3d9','#faf6ee'][j%3];c.shadowColor='#37274555';c.shadowBlur=22;c.fillRect(-136+j*4,-126+j*3,230,220)}
}
function form(c,i,v,t){
 let a=t*.64,r=80+v*80
 if(i===0){for(let j=0;j<6;j++)orbitLine(c,r+j*6,r+j*6,0,'#ffefe956');ball(c,0,0,r*.59+6*sin(a))}
 if(i===1){for(let j=0;j<12;j++){c.beginPath();c.moveTo(-188,54);c.bezierCurveTo(-110,-r-j*8,120,r+sin(a)*64+j*8,188,-57);stroke(c,'#fff4dfac')}ball(c,-188,54,14);ball(c,188,-57,14,1)}
 if(i===2)for(let j=0;j<5;j++){c.rotate(.55);orbitLine(c,172,r*.42,0,'#ffedcbad');ball(c,172*cos(a+j),r*.42*sin(a+j),11,j===0?1:0)}
 if(i===3)for(let j=0;j<60;j++)orbitLine(c,r,70+28*cos(j*.16+a),j*.054,'#ffeddf78')
 if(i===4){for(let j=0;j<13;j++){let k=(j+t*1.1)%13/13;c.globalAlpha=1-k;orbitLine(c,k*r*1.85,k*r*.87,0,'#fff9e9',2)}c.globalAlpha=1;ball(c,0,0,22,1)}
 if(i===5){ball(c,0,-40,r*.64,1);c.fillStyle='#233D69';c.fillRect(-600,0,1200,400);for(let j=0;j<38;j++){c.beginPath();c.moveTo(-600,j*j*.19);c.lineTo(600,j*j*.19);stroke(c,'#fff8eb88',.88)}}
}
function renderLab(key,arr,copy,render){
 let el=$('#'+key+'Art'),panel=el.parentNode.nextElementSibling,index=0
 select(key,i=>{index=i;el.setAttribute('aria-label',arr[i]+' study');el.parentNode.querySelector('span').textContent=panel.querySelector('h3').textContent=arr[i];panel.querySelector('p').textContent=copy[i]})
 draw(el,(c,w,h,t)=>{let k=min(w/490,h/420);c.translate(w/2,h/2);c.scale(k,k);render(c,index,panel.querySelector('input').value/100,t)})
}
renderLab('matter',materials,mcopy,material);renderLab('forms',primitives,gcopy,form)
const states=['Intent','Routing','Simulation','Review','Submitted','Confirmed','Interrupted']
const descriptions=['A single point follows the request. No money moves.','Threads fan out to compare routes. Avoid implying a venue has been chosen.','Two paths show how the estimate differs from the minimum.','Movement stops here. A decision belongs to the person signing.','One ripple repeats while the network processes the request.','The signal settles. Pair it with the actual amount and an inspectable receipt.','The path breaks at the affected step. Explain what changed and give a safe next action.']
lab('moves',states,5,'Use movement to explain what changed. Keep the text visible when motion pauses. An animation never decides whether a transaction succeeded.','Playback speed')
renderLab('moves',states,descriptions,(c,i,v,t)=>{
 const a=t*(.4+1.8*v)
 if(i===0||i===1||i===4)return form(c,[0,1,0,0,4][i],.64,a)
 if(i===2){for(let d of [-1,1]){c.beginPath();c.moveTo(-174,0);c.bezierCurveTo(10,0,10,d*80,174,d*80);stroke(c,d===1?'#ffb49d':'white',2);ball(c,174,d*80,12,d===1?1:0)}ball(c,-174,0,18)}
 else if(i===6){for(let d of [-1,1]){c.beginPath();c.moveTo(d*15,0);c.lineTo(d*160,0);stroke(c,'#fff',2);ball(c,d*26,0,9,1)}}
 else {ball(c,0,0,46,i===3?1:0);orbitLine(c,83,83,0);if(i===5)orbitLine(c,93,93,0)}
})
chapter(6,'Sound like a person who knows exactly what happened. Put the amount first, name the uncertainty and give the user a clear next action.',
`<div class="voice">${tabs('tone',['Estimate','Permission','Expired quote','Declined','Pending'])}<div class="pair"><div><small>Too vague</small><h3 id="before"></h3></div><div><small>Aomi</small><h3 id="after"></h3></div></div><div class="row"><p id="why"></p><button class="outline" id="copy">Copy example</button></div></div>`)
select('tone',i=>{
 let [a,b,d]=[['Get the best rate.','You’d receive about 99.60 USDC. The quote is valid for 30 seconds.','Explain how long an estimate applies.'],['Approve access to continue.','Allow this contract to spend up to 100 USDC for this swap?','Show the spending limit and identify the contract in the review.'],['Oops, try again.','The quote expired. Get a new estimate before you sign.','Make recovery specific.'],['Transaction failed.','You declined the request. Nothing was submitted.','Respect a deliberate choice.'],['All done!','Your swap was submitted. We’re waiting for network confirmation.','A submission is only one step toward settlement.']][i]
 $('#before').textContent=a;$('#after').textContent=b;$('#why').textContent=d
})
$('#copy').onclick=()=>copy($('#after').textContent)
chapter(7,'The same request can start in three different interfaces. Try each approach, then compare the essential review with a trader’s expanded view.',
`<div class="row">${tabs('direction',['Editorial','Instrument','Living canvas'])}<small>A working demo with no wallet</small></div>
<div class="demo"><canvas id="waves"></canvas><div class="window"></div></div>
<div class="row galleryHead"><h3>In the <em>product</em></h3><small>Aomi’s own components with synthetic data</small></div>
<div class="gallery works"><a href="registry.html"><img loading="lazy" alt="The registry, showing transaction review" src="@still-registry.jpg@"><span>Component registry</span></a><a href="chat.html"><img loading="lazy" alt="The mock Chat, with a swap ready to sign" src="@still-chat.jpg@"><span>Mock Chat</span></a></div>
<div class="row galleryHead"><h3>After Sleep <em>studies</em></h3><small>Scenes from the game</small></div>
<div class="gallery">${['Observatory','Pool','Cathedral'].map((n,i)=>'<button data-plate="'+i+'"><img loading="lazy" alt="'+n+'" src="'+['@p2.jpg@','@p5.jpg@','@p6.jpg@'][i]+'"><span>The '+n+'</span></button>').join('')}</div>
<dialog id="plate" aria-label="After Sleep study"><button class="close" aria-label="Close">×</button><img alt=""><p></p></dialog>`)
let direction=2,step=0,amount=100,pro=false,expired=false
const win=$('.window')
function demo(){
 let usdc=amount,eth=(usdc/2500).toFixed(6),out=(amount*.996).toFixed(2)
 $('.demo').className='demo mode'+direction
 const buttons=(a,b)=>'<div class="actions"><button class="primary" id="next">'+a+'</button>'+(b?'<button class="quiet" id="back">'+b+'</button>':'')+'</div>'
 function lines(arr){return arr.map(([a,b])=>'<div class="data"><span>'+a+'</span><strong>'+b+'</strong></div>').join('')}
 let summary=lines([['You send',eth+' ETH'],['Estimated receipt',out+' USDC'],['Minimum receipt',(out*.995).toFixed(2)+' USDC'],['Network fee (est.)','$0.12 in ETH']])
 let detail=lines([['Network','Base'],['Path','ETH → USDC'],['Reference price','$2,500 / ETH'],['Slippage limit','0.50%'],['Spending approval','None required']])
 win.innerHTML='<small>'+['Intent','Simulation','Authorization','Submission','Verification','Declined'][step]+', illustration only</small>'+
 [`<h3>${['What would you like to do?','Prepare a swap','What’s your next move?'][direction]}</h3><form><label>Swap $<input required type="number" min="1" max="100000" step=".01" aria-label="Dollar amount" value="${amount}"> of ETH to USDC</label><button class="primary">Simulate swap</button></form>`,
 `<h3>Review the swap</h3>${summary}<button class="expand" id="detail" aria-expanded="${pro}">${pro?'Hide':'Show'} execution details</button>${pro?detail:''}<p>${expired?'Quote expired. Review a fresh estimate before continuing.':'If the swap fails, you may still pay network fees.'}</p>${buttons(expired?'Refresh quote':'Review signature','Edit amount')}${expired?'':'<button id="expire">Simulate expired quote</button>'}`,
 `<h3>Allow this swap?</h3>${summary}<p>One swap on Base. No ongoing permission. This demo cannot move funds.</p>${buttons('Simulate signing','Decline')}`,
 `<h3>Submitted</h3><p>Waiting for network confirmation. Submitting again could duplicate the swap.</p>${buttons('Simulate confirmation')}`,
 `<h3>Swap confirmed</h3>${lines([['Sent',eth+' ETH'],['Received',out+' USDC'],['Fee','$0.12'],['Example receipt','DEMO-0801']])}${buttons('Start over')}`,
 '<h3>Request declined</h3><p>Nothing was submitted. There’s no fee.</p>'+buttons('Return to review','Start over')][step]
 if(step===0)win.querySelector('form').onsubmit=e=>{e.preventDefault();amount=Number(win.querySelector('input').value);step=1;demo()}
 if($('#detail'))$('#detail').onclick=()=>{pro=!pro;demo()}
 if($('#expire'))$('#expire').onclick=()=>{expired=true;demo()}
 if($('#next'))$('#next').onclick=()=>{if(expired)expired=false;else step=[1,2,3,4,0,1][step];demo()}
 if($('#back'))$('#back').onclick=()=>{expired=false;step=step===2?5:0;demo()}
}
select('direction',i=>{if(win.querySelector("input:valid"))amount=Number(win.querySelector("input").value);direction=i;demo()});all('#direction button')[2].click()
draw($('#waves'),(c,w,h,t)=>{
 if(direction!==2)return
 for(let j=0;j<6;j++){
 c.beginPath()
 let y=x=>h*(.5+.31*sin(x/w*6.28+j*.8+(step===2?0:t*.24))+.05*sin(x/w*14+j))
 for(let x=0;x<=w;x+=3)c.lineTo(x,y(x))
 stroke(c,j%3?'#416ca34d':'#e878685e',1.3)
 let x=w*(step===2?.15:.5+.44*sin(t*.25+j))
 ball(c,x,y(x),7,j%3?0:1)
 }
})
all('[data-plate]').forEach(b=>b.onclick=()=>{let img=b.querySelector('img');$('#plate img').src=img.src;$('#plate img').alt=img.alt;$('#plate p').textContent=['The Observatory. Tilt the rings and keep one horizon level to anchor the scene.','The Pool. Reflect the pearl in moving water to make weightlessness visible.','The Cathedral. Repeat a tiny lace motif at architectural scale.'][+b.dataset.plate];$('#plate').showModal()})
$('#contents .list').innerHTML='<a href="#cover">Cover</a>'+names.map((n,i)=>'<a href="#'+id(i)+'">'+n+'</a>').join('')+'<a href="visuals.html">Visuals</a><a href="registry.html">Component registry</a><a href="chat.html">Mock Chat</a>'
all('[data-open]').forEach(b=>b.onclick=()=>$('#'+b.dataset.open).showModal())
all('dialog').forEach(d=>{d.onclick=e=>{if(e.target===d||e.target.closest('.close,a'))d.close()}})
let timer
function tell(text){clearTimeout(timer);$('#notice').textContent=text;timer=setTimeout(()=>$('#notice').textContent='',2100)}
async function copy(s){
 try{await navigator.clipboard.writeText(s)}catch{let a=document.createElement('textarea');a.value=s;document.body.append(a);a.select();let ok=document.execCommand('copy');a.remove();if(!ok)return prompt('Copy selection',s)}
 tell(s.startsWith('#')?s+' copied':'Example copied')
}
// A hosted copy may only save through its host; a local file saves by itself.
let host;self.claude?.use?.('downloads').then(d=>host=d)
all('[data-file]').forEach(b=>b.onclick=()=>{
 let a=document.createElement('a'),k=b.dataset.file
 a.download='Aomi-'+({css:'Tokens',json:'Tokens',product:'Product-Tokens',svg:'Mark',png:'Orbit'})[k]+'.'+(k==='product'?'css':k)
 let blob=k==='png'?null:new Blob([k==='json'?JSON.stringify(tokens,null,2):k==='css'?tokenCSS:k==='product'?productCSS:$('.identity svg').outerHTML],{type:{svg:'image/svg+xml',json:'application/json',css:'text/css',product:'text/css'}[k]})
 a.href=blob?URL.createObjectURL(blob):cosmos.toDataURL()
 if(host)return (k==='png'?new Promise(r=>cosmos.toBlob(r)):Promise.resolve(blob)).then(data=>host.save({filename:a.download,data})).catch(()=>tell('Not saved'))
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
})
let mq=matchMedia('(prefers-reduced-motion: reduce)')
mq.onchange=()=>{paused=mq.matches;wake();pauseUI()}
function pauseUI(){all('.pause').forEach(b=>{b.classList.toggle('play',paused);b.setAttribute('aria-label',paused?'Play motion':'Pause motion');b.textContent='';b.onclick=()=>{paused=!paused;pauseUI()}})}
pauseUI()
const fillTrack=e=>e.style.setProperty('--at',100*(e.value-e.min)/(e.max-e.min)+'%')
addEventListener('input',e=>e.target.type==='range'&&fillTrack(e.target));all('input[type=range]').forEach(fillTrack)
document.addEventListener('keydown',e=>{
 if(e.target.closest('input,[contenteditable],dialog,button')||e.altKey||e.metaKey||e.ctrlKey)return
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
 e.preventDefault()
 if(heading==null)track()
 const j=heading=max(-1,min(7,(heading??max(current,-1))+(e.key==='ArrowRight'?1:-1)))
 location.hash=j<0?'cover':id(j)
 }
})
let current=-2
// Where the arrow keys are taking the reader, so a second press mid-scroll goes one further.
let heading=null;for(const x of['scrollend','wheel','pointerdown'])addEventListener(x,()=>heading=null,{passive:true})
function track(){
 let i=all('section').findLastIndex(s=>s.getBoundingClientRect().top<=innerHeight*.35)
 if(i===current)return;current=i;$('nav').classList.toggle('on',i>=0);all('nav a[href^="#"]').forEach((a,j)=>{a.classList.toggle('active',j===i);if(i===j){a.setAttribute('aria-current','location');let bar=$('nav div');bar.scrollLeft=a.offsetLeft-bar.offsetLeft-bar.clientWidth/2+a.offsetWidth/2}else a.removeAttribute('aria-current')})
}
addEventListener('scroll',track,{passive:true});track()
all('#matter button')[1].click()
all('#forms button')[2].click()
all('#moves button')[1].click()
