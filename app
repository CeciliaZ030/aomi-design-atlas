const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const names=['Philosophy','Color','Typography','Material','Geometry','Motion','Voice','Applications'],id=i=>names[i].toLowerCase(),no=i=>'0'+(i+1)
$('nav').innerHTML=names.map((n,i)=>'<a href="#'+id(i)+'">'+n+'</a>').join('')
function lum(h){return h.slice(1).match(/../g).reduce((s,x,i)=>{let v=parseInt(x,16)/255;return s+[.2126,.7152,.0722][i]*(v<.04045?v/12.92:((v+.055)/1.055)**2.4)},0)}
function contrast(a,b){return (max(lum(a),lum(b))+.05)/(min(lum(a),lum(b))+.05)}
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
// A paused study holds still, so it draws only for a second after something could have changed it.
let last=0,awake=3000
const wake=()=>awake=performance.now()+1000
for(const x of['pointermove','pointerdown','pointerup','click','input','keydown','scroll','resize','load'])addEventListener(x,wake,{passive:true,capture:true})
function frame(now){if(now-last>32&&(!paused||now<awake)){if(!paused)t+=min(.08,(now-last)*.001);last=now;draws.forEach(f=>f())}requestAnimationFrame(frame)}
requestAnimationFrame(frame)
const colors=['Cosmic black','Midnight cobalt','Orbital blue','Atmospheric cyan','Powder blush','Signal coral','Antique pearl']
const sets={Original:'1C171D 233D69 416CA3 82B5D1 E6B7AE E87868 F4E3D9',Warm:'241E20 303F60 506F99 94B8CB EBC0AF DE7965 F6EADF'}
const tokens={palette:{},surface:{light:'#FBF8F3',dark:'#1C171D',raised:'#FFFDFA'},semantic:{positive:'#1C6A49',warning:'#8A4F0C',critical:'#A63244',action:'#233D69'},type:{display:'PT Serif',interface:'Geist',data:'Geist Mono'},motion:{fast:'120ms',base:'180ms',slow:'240ms',breath:'4800ms'}}
for(let key in sets)tokens.palette[key.toLowerCase()]=Object.fromEntries(sets[key].split(' ').map((v,i)=>[colors[i].toLowerCase().replace(' ','-'),'#'+v]))
const tokenCSS=':root {\n'+Object.entries({...tokens,...tokens.palette}).filter(([k])=>k!=='palette').flatMap(([group,o])=>Object.entries(o).map(([k,v])=>'  --aomi-'+group+'-'+k+': '+v+';')).join('\n')+'\n}'
const glyphs=GLYPHS,productCSS=PRODUCT
const glyph=(k,word)=>'<li>'+glyphs[k]+'<span>'+word+'</span></li>'
const tabs=(key,arr)=>'<div class="tabs" id="'+key+'">'+arr.map((n,i)=>'<button aria-pressed="'+(!i)+'">'+n+'</button>').join('')+'</div>'
function select(key,fn){let group=all('#'+key+' button');group.forEach((b,i)=>b.onclick=()=>{group.forEach(n=>n.setAttribute('aria-pressed',n===b));fn(i)});group[0].onclick()}
function chapter(i,desc,html){$('article').insertAdjacentHTML('beforeend','<section id="'+id(i)+'" aria-labelledby="'+id(i)+'-title"><div class="head"><h2 id="'+id(i)+'-title">'+names[i]+'</h2><p class="lead">'+desc+'</p></div>'+html+'</section>')}
$('article').insertAdjacentHTML('beforeend',`<section id="philosophy" aria-labelledby="philosophy-title">
<div class="wide"><img src="@art-keyboard.jpg@" alt="Two hands in pearl and lace cuffs rest on a glowing keyboard, high above Earth"><h2 id="philosophy-title">Philosophy</h2></div>
<p class="lead open">A hand rests on a keyboard above Earth. The distance between a fingertip and a planet is the distance between a decision and its reach.</p>
<div class="essay"><div>${tabs('lens',['Brand','Product'])}<h3 id="expression"></h3><p id="principle" class="lead"></p></div>
<figure><img id="lensImage" alt=""><figcaption class="note" id="lensNote"></figcaption></figure></div>
<div class="rules">${[['Human intent','Start with the person’s words. Let them edit the amount, destination and limits before any funds move.'],['Machine precision','Keep dates, units and fees visible. A trader can inspect every route while a first-time user can read the outcome.'],['Trust through clarity','Name the permission being requested. Distinguish a simulation from a signed instruction and a confirmed result.']].map(([a,b])=>'<div><h4>'+a+'</h4><p>'+b+'</p></div>').join('')}</div></section>`)
select('lens',i=>{
 $('#expression').innerHTML=i?'Humanist <em>Futurism</em>':'Orbital <em>Romanticism</em>'
 $('#principle').textContent=i?'Translate lace into fine paths, pearls into points of focus and the horizon into space to think. Keep the numbers steady as the interface responds.':'Pair early CGI geometry with the restraint of a Japanese electronics catalog. Give each composition one intimate detail and one impossible shift in scale.'
 $('#lensNote').textContent=i?'The working product. Lace has become a fine thread through the steps, and the horizon a quote running out.':'Aomi’s own artwork. A small gesture, an enormous scene, one light source.'
 $('#lensImage').src=i?'@still-chat.jpg@':'@art-bubbles.jpg@'
 $('#lensImage').alt=i?'Aomi Chat: a quoted swap beside its transaction review':'Two hands in lace cuffs cradle glowing bubbles over dark water'
})
chapter(1,'Cobalt gives the world depth. Pearl warms the surface. Coral draws the eye to a single event. Money that moves gets its own labeled colors.',
`<div class="row between">${tabs('palette',['Original','Warm'])}<span class="note">Press a color to copy it</span></div><div id="swatches"></div>
<div class="shares"><span>60% blue</span><span>25% warm</span><span>10% dark</span><span>5%</span></div>
<div class="surface"><div>${tabs('theme',['Light','Dark'])}<div id="contrast"><p>Available balance</p><div class="display">2,480.50 USDC</div><span class="mono"></span></div></div>
<div><ul class="roles">${[['#233D69','Action'],['#416CA3','Progress, focus'],['#1C6A49','Confirmed'],['#8A4F0C','Needs care'],['#A63244','Failed, leaves your wallet']].map(([h,n])=>'<li><i style="background:'+h+'"></i>'+n+'<span class="mono">'+contrast(h,tokens.surface.light).toFixed(2)+' to 1</span></li>').join('')}</ul>
<div class="row links"><button data-file="json">Brand tokens, JSON</button><button data-file="css">Brand tokens, CSS</button><a href="registry.html#color">Every product token</a></div></div></div>`)
let pal=0,dark=0
function palette(){
 let hex=Object.values(tokens.palette[pal?'warm':'original'])
 const cell=j=>'<button style="background:'+hex[j]+';color:'+(j<3?'#fff':'#1c171d')+'"><span>'+colors[j]+'</span><span class="mono">'+hex[j]+'</span></button>'
 $('#swatches').innerHTML=[[1,2,3],[6,4],[0],[5]].map((g,k)=>'<div'+(k>1?' class="slim"':'')+(k===0?' style="flex-direction:row"':'')+'>'+g.map(cell).join('')+'</div>').join('')
 const order=[1,2,3,6,4,0,5]
 all('#swatches button').forEach((b,i)=>b.onclick=()=>copy(hex[order[i]]))
 let fg=dark?hex[6]:hex[1],bg=dark?hex[0]:tokens.surface.light
 let el=$('#contrast');el.style.background=bg;el.style.color=fg
 let ratio=contrast(bg,fg)
 $('#contrast .mono').textContent=fg+' on '+bg+', '+ratio.toFixed(2)+' to 1'
}
select('palette',i=>{pal=i;palette()});select('theme',i=>{dark=i;palette()})
chapter(2,'The serif gives a question a human voice. Geist keeps instructions clear. Monospaced figures hold their place when a quote changes.',
`<div class="row between">${tabs('family',['PT Serif','Geist','Geist Mono'])}<label class="note">Size<input aria-label="Type size" id="size" type="range" min="16" max="118"><output></output></label></div>
<div class="spec"><div contenteditable="plaintext-only" spellcheck="false" role="textbox" aria-label="Editable type sample" id="sample"></div></div><div class="row between note"><span>Click the line to edit it</span><button id="reset" class="outline">Reset</button></div>
<ul class="voices">${[['Editorial','<span style="font:400 clamp(30px,3.4vw,52px)/1.1 var(--serif);letter-spacing:-.03em">What should happen <span style="white-space:nowrap">on-chain?</span></span>','PT Serif, regular. Opens a page, a sheet or a decision. Never bold, never below 20 px.'],['Utility','<span style="font:500 18px/1.4 var(--sans)">Send 2 transactions</span>','Geist, 400 and 500. Everything you press or read to act. Sentence case, no spaced capitals.'],['Data','<span style="font:500 clamp(22px,2vw,30px)/1.3 var(--data);letter-spacing:-.05em">+1,748.20 USDC</span>','Geist Mono, tabular. Only amounts, rates, addresses and hashes, so a changing digit never moves the line.']].map(([a,b,c])=>'<li><h4>'+a+'</h4><div>'+b+'</div><p>'+c+'</p></li>').join('')}</ul>`)
let samples=['Human intent. Machine precision.','Review your request','1,240.08 USDC'],fi=0,edits=[...samples]
$('#sample').oninput=e=>edits[fi]=e.target.innerText
$('#size').oninput=()=>{$('#sample').style.fontSize=$('output').textContent=$('#size').value+'px'}
function setFont(i){fi=i;$('#sample').innerText=edits[i];$('#sample').style.fontFamily=['PT','Geist','Mono'][i];$('#sample').style.letterSpacing=['-.035em','-.03em','-.07em'][i];$('#size').value=(innerWidth<650?[40,34,26]:[88,64,56])[i];$('#size').oninput()}
select('family',setFont);$('#reset').onclick=()=>{edits[fi]=samples[fi];setFont(fi)}
const materials=['Pearl','Lace','Chrome','Glass','Silk','Paper'],primitives=['Pearl','Thread','Orbit','Veil','Ripple','Horizon']
const mcopy=['A cool shadow and a warm reflected edge give a small sphere weight. Use a single pearl as a point of focus.','Loop fine threads around open space. Let the silhouette stay readable even when the weave becomes intricate.','A sharp horizon splits dark cobalt from bright ivory. Keep chrome away from small text and price changes.','Use a fine rim and a faint tint to imply depth. Place important text on a solid surface.','Layer translucent curves in one direction. A small phase shift gives each fold its own rhythm.','A warm ground and fine grain soften the interface. Leave text and numbers free of texture.']
const gcopy=['One point marks the decision that belongs to the person.','Trace a possible path between two points.','Independent paths around a common center.','A boundary around what you allow, one layer at a time.','A change travelling outward after it is sent.','Open space between now and what may come.']
function lab(key,arr,i,desc,slider,flip,after=''){
 chapter(i,desc,`<div class="lab${flip?' flip':''}"><div class="study"><canvas id="${key}Art" role="img"></canvas><button aria-label="Pause motion" class="pause"></button></div><div class="panel">${tabs(key,arr)}<h3></h3><p></p><div class="inuse" hidden></div><label>${slider}<input type="range" min="0" max="100" value="55" aria-label="${slider}"></label></div></div>${after}`)
}
lab('matter',materials,3,'Borrow the sheen of a pearl, the open spaces of lace and the warmth of paper. Turn the light and watch how each surface answers.','Light angle',0,
 `<div class="plate"><div><h3>Light comes from inside</h3><p>Glass, pearl and water glow because something behind them does. Keep one source per picture, and let haze carry it.</p></div><img src="@art-helmet.jpg@" loading="lazy" alt="A figure in a pale cape, a glass sphere around the head bending coral light"></div>`)
const uses=[['pearl','Pearl','Intent. Something you asked for that has not happened yet.',[['pearl-open','Asked'],['pearl-held','Waiting for you'],['pearl-set','Done']]],['thread','Thread','Connection. One step and the next, a wallet and a chat.',[['thread-loose','Not connected'],['thread-joined','Connected']]],['orbit','Orbit','Intelligence. Aomi at work, or the route it chose.',[['orbit-still','Working']]],['veil','Veil','Protection. More layers, more covered by a guard.',[['veil-0','No coverage'],['veil-2','Limited'],['veil-3','Full']]],['ripple','Ripple','Execution. Leaving for the chain, and whether it landed.',[['ripple-sending','Sending'],['ripple-landed','Confirmed'],['ripple-broken','Failed']]],['horizon','Horizon','Possibility. The time an offer has left.',[['horizon-full','Fresh quote'],['horizon-low','Expires soon'],['horizon-gone','Expired']]]]
lab('forms',primitives,4,'Six forms carry the cinematic world into the product. Each keeps one meaning at every size, from a poster to a 16 pixel mark beside a word.','Spread',1,
 '<ul class="sum">'+uses.map(u=>'<li>'+glyphs[u[3].at(-1)[0]]+'<h4>'+u[1]+'</h4><p>'+u[2]+'</p></li>').join('')+'</ul>')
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
function renderLab(key,arr,copy,render,use){
 let el=$('#'+key+'Art'),panel=el.parentNode.nextElementSibling,index=0
 select(key,i=>{index=i;el.setAttribute('aria-label',arr[i]+' study');panel.querySelector('h3').textContent=arr[i];panel.querySelector('p').textContent=copy[i]
  if(use){let box=panel.querySelector('.inuse');box.hidden=false;box.innerHTML='<p>In the product</p><ul>'+use[i].map(([k,w])=>glyph(k,w)).join('')+'</ul>'}})
 draw(el,(c,w,h,t)=>{let k=min(w/490,h/420);c.translate(w/2,h/2);c.scale(k,k);render(c,index,panel.querySelector('input').value/100,t)})
}
renderLab('matter',materials,mcopy,material);renderLab('forms',primitives,gcopy,form,uses.map(u=>u[3]))
const states=['Intent','Routing','Simulation','Review','Submitted','Confirmed','Interrupted']
const descriptions=['A single point follows the request. No money moves.','Threads fan out to compare routes. Avoid implying a venue has been chosen.','Two paths show how the estimate differs from the minimum.','Movement stops here. A decision belongs to the person signing.','One ripple repeats while the network processes the request.','The signal settles. Pair it with the actual amount and an inspectable receipt.','The path breaks at the affected step. Explain what changed and give a safe next action.']
lab('moves',states,5,'Use movement to explain what changed. Keep the text visible when motion pauses. An animation never decides whether a transaction succeeded.','Playback speed',0,
 `<div class="timing"><div class="row between"><h3>Three speeds, one curve</h3><button class="outline" id="play">Play</button></div><div class="speeds">${[['Fast','120 ms','Hover and press'],['Base','180 ms','Menus and switches'],['Slow','240 ms','Sheets and panels']].map(([a,b,c])=>'<div><h4>'+a+' <span class="mono">'+b+'</span></h4><i style="--speed:'+b.replace(' ','')+'"></i><p class="note">'+c+'</p></div>').join('')}</div></div>`)
$('#play').onclick=()=>$('.timing').classList.toggle('go')
const inuse=[[['pearl-open','Waiting for your input']],[['orbit-still','Working']],[['veil-3','Simulation passed']],[['pearl-held','Waiting for your signature']],[['ripple-sending','Submitted; confirming']],[['ripple-landed','Confirmed']],[['ripple-broken','Failed on chain']]]
renderLab('moves',states,descriptions,(c,i,v,t)=>{
 const a=t*(.4+1.8*v)
 if(i===0||i===1||i===4)return form(c,[0,1,0,0,4][i],.64,a)
 if(i===2){for(let d of [-1,1]){c.beginPath();c.moveTo(-174,0);c.bezierCurveTo(10,0,10,d*80,174,d*80);stroke(c,d===1?'#ffb49d':'white',2);ball(c,174,d*80,12,d===1?1:0)}ball(c,-174,0,18)}
 else if(i===6){for(let d of [-1,1]){c.beginPath();c.moveTo(d*15,0);c.lineTo(d*160,0);stroke(c,'#fff',2);ball(c,d*26,0,9,1)}}
 else {ball(c,0,0,46,i===3?1:0);orbitLine(c,83,83,0);if(i===5)orbitLine(c,93,93,0)}
},inuse)
chapter(6,'Sound like a person who knows exactly what happened. Put the amount first, name the uncertainty and give one clear next step.',
`<div class="said"><div>${tabs('tone',['Estimate','Permission','Expired quote','Declined','Pending'])}<div class="pair"><p id="before"></p><h3 id="after"></h3></div><div class="row between"><p id="why" class="note"></p><button class="outline" id="copy">Copy example</button></div></div><img src="@art-threshold.jpg@" loading="lazy" alt="A raised hand in a lace sleeve, framed by a doorway of light above coral clouds"></div>
<div class="words"><h3>Words the product already uses</h3><dl>${[['Before you sign','Ready to submit'],['In your wallet','Approve in your wallet'],['On its way','Submitted; confirming'],['It landed','Confirmed'],['You said no','Request rejected'],['Your wallet said no','Your wallet refused the request · nothing was sent'],['It reverted','Failed on chain'],['Too late','Request expired'],['History, never sent','Not sent'],['Guard coverage','Full coverage, Limited coverage, No guard coverage']].map(([a,b])=>'<div><dt>'+a+'</dt><dd>'+b+'</dd></div>').join('')}</dl></div>`)
select('tone',i=>{
 let [a,b,d]=[['Get the best rate.','You’d receive about 99.60 USDC. The quote is valid for 30 seconds.','Explain how long an estimate applies.'],['Approve access to continue.','Allow this contract to spend up to 100 USDC for this swap?','Show the spending limit and identify the contract in the review.'],['Oops, try again.','The quote expired. Get a new estimate before you sign.','Make recovery specific.'],['Transaction failed.','You declined the request. Nothing was submitted.','Respect a deliberate choice.'],['All done!','Your swap was submitted. We’re waiting for network confirmation.','A submission is only one step toward settlement.']][i]
 $('#before').textContent=a;$('#after').textContent=b;$('#why').textContent=d
})
$('#copy').onclick=()=>copy($('#after').textContent)
chapter(7,'The same request in three interfaces. Try each one, then compare the essential review with a trader’s expanded view.',
`<div class="row between">${tabs('direction',['Editorial','Instrument','Living canvas'])}<span class="note">Interactive demo. No wallet, no funds.</span></div>
<div class="demo"><canvas id="waves" aria-hidden="true"></canvas><div class="window"></div></div>
<div class="doors"><a href="registry.html"><img src="@still-registry.jpg@" loading="lazy" alt=""><h3>Component registry</h3><p>Aomi’s own components, live, in production’s tokens and in this Atlas’s.</p></a><a href="chat.html"><img src="@still-chat.jpg@" loading="lazy" alt=""><h3>Chat, assembled</h3><p>A whole conversation built from those parts, on synthetic data.</p></a></div>
<div class="row between galleryHead"><h3>After Sleep <em>studies</em></h3><span class="note">Stills from PHASE, Aomi’s game</span></div>
<div class="gallery">${['Observatory','Pool','Cathedral'].map((n,i)=>'<button data-plate="'+i+'"><img loading="lazy" alt="'+n+'" src="'+['@p2.jpg@','@p5.jpg@','@p6.jpg@'][i]+'"><span>The '+n+'</span></button>').join('')}</div>
<dialog id="plate" aria-label="Study"><button class="close" aria-label="Close">×</button><img alt=""><p></p></dialog>`)
$('article').insertAdjacentHTML('beforeend','<div class="shore" role="img" aria-label="A figure in white looks across coral water to a lit cloud"></div>')
let direction=2,step=0,amount=100,pro=false,expired=false
const win=$('.window')
function demo(){
 let usdc=amount,eth=(usdc/2500).toFixed(6),out=(amount*.996).toFixed(2)
 $('.demo').className='demo mode'+direction
 const buttons=(a,b)=>'<div class="actions"><button class="primary" id="next">'+a+'</button>'+(b?'<button id="back">'+b+'</button>':'')+'</div>'
 function lines(arr){return arr.map(([a,b])=>'<div class="data"><span>'+a+'</span><strong>'+b+'</strong></div>').join('')}
 let summary=lines([['You send',eth+' ETH'],['Estimated receipt',out+' USDC'],['Minimum receipt',(out*.995).toFixed(2)+' USDC'],['Network fee (est.)','$0.12 in ETH']])
 let detail=lines([['Network','Base'],['Path','ETH → USDC'],['Reference price','$2,500 / ETH'],['Slippage limit','0.50%'],['Spending approval','None required']])
 win.innerHTML='<span class="note">Illustration, '+['request','simulation','signature','submission','result','declined'][step]+'</span>'+
 [`<h3>${['What would you like to do?','Prepare a swap','What’s your next move?'][direction]}</h3><form><label>Swap $<input required type="number" min="1" max="100000" step=".01" aria-label="Dollar amount" value="${amount}"> of ETH to USDC</label><button class="primary">Simulate swap</button></form>`,
 `<h3>Review the swap</h3>${summary}<button class="expand" id="detail" aria-expanded="${pro}">${pro?'− Hide':'+ Show'} execution details</button>${pro?detail:''}<p>${expired?'Quote expired. Review a fresh estimate before continuing.':'If the swap fails, you may still pay network fees.'}</p>${buttons(expired?'Refresh quote':'Review signature','Edit amount')}${expired?'':'<button id="expire">Simulate expired quote</button>'}`,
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
$('#contents .list').innerHTML='<a href="#cover">Cover</a>'+$('nav').innerHTML+'<a href="registry.html">Component registry</a><a href="chat.html">Chat mock</a>'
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
 if(i===current)return;current=i;all('nav a').forEach((a,j)=>{a.classList.toggle('active',j===i);if(i===j){a.setAttribute('aria-current','location');$('nav').scrollLeft=a.offsetLeft-innerWidth/2+a.offsetWidth/2}else a.removeAttribute('aria-current')})
}
addEventListener('scroll',track,{passive:true});track()
all('#matter button')[1].click()
all('#forms button')[2].click()
all('#moves button')[1].click()
