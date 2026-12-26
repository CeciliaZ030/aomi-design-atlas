const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)],safe=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';')
const theme=new URLSearchParams(location.search).get('theme');if(/^(light|dark)$/.test(theme)){document.documentElement.dataset.theme=theme;$$('header a[href*=".html"]').forEach(a=>{const u=new URL(a.href);u.searchParams.set('theme',theme);a.href=u.href})}
let now='chrome',here=SCENE_LIST[0].key,page=null,mode='desktop'
const ROLES=['Deep','Mid','Air','Warm','Accent','Light']
const COMMON=[['size','Size',.5,1.8],['x','Left and right',-.7,.7],['y','Up and down',-.4,.4],['speed','Speed',0,3],['light','Light angle',0,1],['glow','Glow',0,1.5],['grain','Grain',0,1.2]]
// Ready-made pages. Each entry is a section kind and the element in it.
const PAGES={
 Scenes:[['hero',either('scene/barrel','planet')],['proof'],['split',either('scene/lock','scene/ground','sphere')],['path',either('scene/span','wave')],['audience',either('scene/archive','scene/turning','agree')],['close',either('scene/meet','scene/moon','chrome')]],
 Chrome:[['hero','chrome'],['proof'],['path','wave'],['split','sphere'],['audience','agree'],['close','tidepearl']],
 Planet:[['hero','planet'],['proof'],['split','turning'],['seam','tidepearl'],['path','wave'],['close','chrome']],
 Line:[['hero','infinity'],['proof'],['trio',['sphere','point','crossed']],['split','pearl'],['install','glass'],['close','agree']],
}
page=copyOf(PAGES.Scenes)
// Pictures come and go. A saved page keeps its sections, and a picture that is gone becomes its nearest neighbour.
const GONE={giant:'planet',ripple:'orbit'},known=(v,start)=>typeof v==='string'&&itemOf(v)?v:GONE[v]||start
const mend=p=>p.filter(x=>Array.isArray(x)&&Object.hasOwn(KINDS,x[0])).map(([k,v])=>{const s=KINDS[k].start;return s===undefined?[k]:Array.isArray(s)?[k,s.map((d,i)=>known(v?.[i],d))]:[k,known(v,s)]})
const pack=()=>({state,looks,page,now,here})
try{const s=JSON.parse(localStorage.getItem(STORE));if(s){for(const id in s.state||{})if(byId[id])state[id]={...state[id],...s.state[id]};keepLooks(s.looks);if(SCENE[s.here])here=s.here;if(byId[s.now])now=s.now;if(Array.isArray(s.page)&&(s.looks||JSON.stringify(s.page)!==JSON.stringify(PAGES.Chrome)))page=mend(s.page)}}catch{}
let saving;const store=()=>{clearTimeout(saving);try{localStorage.setItem(STORE,JSON.stringify(pack()))}catch{}},save=()=>{clearTimeout(saving);saving=setTimeout(store,250)};addEventListener('pagehide',store)
let undo=[];const mark=()=>{undo.push(JSON.stringify(pack()));if(undo.length>60)undo.shift();$('#undo').disabled=false}
const redraw=()=>{for(const v of views.values())v.dirty=true;wake()}
let telling;const tell=s=>{$('#notice').textContent=s;clearTimeout(telling);telling=setTimeout(()=>$('#notice').textContent='',2200)}

// ---- Elements
const strip=(p,m)=>`linear-gradient(${p[m][0]},${p[m][1]} 35%,${p[m][2]} 62%,${p[m][3]} 88%)`
function panel(){
 const e=byId[now],s=state[now],a=colorsOf(s)
 $('#name').textContent=e.name;$('#text').textContent=e.text;$('#from').textContent=e.from;$('#fits').textContent=e.fits;$('#caption').textContent=e.name
 $$('#mode button').forEach(b=>b.setAttribute('aria-pressed',b.value===s.mode))
 $('#palettes').innerHTML=PALETTES.map((p,i)=>`<button value="${i}" aria-pressed="${i===s.p&&!s.own[s.mode]}" title="${p.name}, ${p.hour}"><i style="background:${strip(p,s.mode)}"></i><span>${p.name}</span></button>`).join('')
 $('#colors').innerHTML=ROLES.map((r,i)=>`<label><input type="color" id="color${i}" value="${a[i]}"><span>${r}</span></label>`).join('')
 const row=(id,label,v,lo,hi)=>`<label class="slide"><span>${label}</span><b>${Math.round((v-lo)/(hi-lo)*100)}</b><input type="range" id="${id}" min="0" max="100" step="1" value="${(v-lo)/(hi-lo)*100}" style="--at:${(v-lo)/(hi-lo)*100}%"></label>`
 $('#own').innerHTML=e.k.map((n,i)=>row('own'+i,n,s.k[i],0,1)).join('');$('#shared').innerHTML=COMMON.map(([k,n,lo,hi])=>row('all-'+k,n,s[k],lo,hi)).join('')
 $$('#sheet button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.id===now))}
function choose(id,scroll){now=id;show($('#stage canvas'),id);panel();save();if(scroll)$('#studio').scrollIntoView({behavior:reduced.matches?'auto':'smooth',block:'start'})}
function sheet(){$('#sheet').innerHTML=FAMILIES.map((f,i)=>`<h3>${f}</h3><div class="grid">${ELEMENTS.filter(e=>e.f===i).map(e=>`<button data-id="${e.id}"><span class="frame" style="background:${strip(PALETTES[e.s[0]],e.s[1])}"><canvas></canvas></span><b>${e.name}</b><small>${e.from}</small></button>`).join('')}</div>`).join('')
 $$('#sheet button').forEach(b=>{show($('canvas',b),b.dataset.id,{small:true});b.onclick=()=>choose(b.dataset.id,true)})}
$('#mode').onclick=e=>{const m=e.target.value;if(!m)return;mark();state[now].mode=m;panel();redraw();save()}
$('#palettes').onclick=e=>{const b=e.target.closest('button');if(!b)return;mark();const s=state[now];s.p=+b.value;s.own={day:null,night:null};panel();redraw();save()}
let holding=false;const hold=()=>{if(!holding){mark();holding=true}};addEventListener('change',()=>holding=false)
$('#panel').addEventListener('input',e=>{const el=e.target,s=state[now];if(el.type==='color'){hold();const own=s.own[s.mode]||(s.own[s.mode]=[...PALETTES[s.p][s.mode]]);own[+el.id.slice(5)]=el.value;$$('#palettes button').forEach(b=>b.setAttribute('aria-pressed',false))}
 else if(el.type==='range'){hold();const v=el.value/100;el.style.setProperty('--at',el.value+'%');el.previousElementSibling.textContent=Math.round(el.value);if(el.id.startsWith('own'))s.k[+el.id.slice(3)]=v;else{const[k,,lo,hi]=COMMON.find(c=>'all-'+c[0]===el.id);s[k]=lo+(hi-lo)*v}}else return;redraw();save()})
$('#reset').onclick=()=>{mark();state[now]=fresh(byId[now]);panel();redraw();save()}
$('#undo').onclick=()=>{const u=undo.pop();if(!u)return;({state,looks,page,now,here}=JSON.parse(u));$('#undo').disabled=!undo.length;choose(now);pick(here);build();redraw();save()}
$('#spread').onclick=()=>{mark();const s=state[now];for(const e of ELEMENTS)Object.assign(state[e.id],{p:s.p,own:copyOf(s.own),grain:s.grain,glow:s.glow});panel();redraw();save();tell('Colors, grain and glow now match on every element')}
$$('.pause').forEach(b=>b.onclick=()=>{paused=!paused;pausing();wake()});function pausing(){$$('.pause').forEach(b=>{b.className='pause'+(paused?' play':'');b.setAttribute('aria-label',paused?'Play motion':'Pause motion')})}pausing()
// Full view. The rest of the page steps out of reach until it closes, and focus goes back where it was.
const STAGES={scenes:['#scene','#whole'],elements:['#stage','#alone']}
function full(on){const s=STAGES[view]||STAGES.scenes,box=$(s[0]);document.body.classList.toggle('full',on);$$('.stage').forEach(b=>b.classList.toggle('wide',on&&b===box));for(const e of[$('header'),...$$('#scenes>:not(#scene),#panel,.title,.bar,#sheet')])e.inert=on;$(on?s[0]+' .leave':s[1]).focus({preventScroll:true});wake()}
$('#alone').onclick=$('#whole').onclick=()=>full(true);$$('.leave').forEach(b=>b.onclick=()=>full(false))
$$('[data-all]').forEach(b=>b.onclick=()=>{mark();for(const e of ELEMENTS){const m=b.dataset.all==='mixed'?e.s[1]:b.dataset.all;state[e.id].mode=m;}const all=b.closest('#page');if(all){for(const s of SCENE_LIST)looks[s.key].hour=b.dataset.all==='mixed'?'evening':b.dataset.all;dials()}panel();redraw();save();tell(b.dataset.all==='mixed'?(all?'Each picture has its own hour':'Each element has its own hour'):(all?'Every picture is set to ':'Every element is set to ')+b.dataset.all)})
// Settings travel as text, so a tuned set can be kept, sent and pasted back.
$('#settings').onclick=()=>{$('#code').value=JSON.stringify({elements:state,scenes:looks,page},null,1);$('#trade').showModal()}
$('#copy').onclick=async()=>{try{await navigator.clipboard.writeText($('#code').value);tell('Settings copied')}catch{$('#code').select();tell('Press Ctrl or Cmd and C to copy')}}
$('#apply').onclick=()=>{try{const x=JSON.parse($('#code').value),next=copyOf(state),hex=/^#[0-9a-f]{6}$/i;for(const id in x.elements||{}){const q=x.elements[id];if(!byId[id])continue;if(!PALETTES[q.p]||!/^(day|night)$/.test(q.mode)||q.k?.length!==3||!q.k.every(Number.isFinite)||COMMON.some(([k])=>!Number.isFinite(q[k]))||['day','night'].some(m=>q.own?.[m]&&(q.own[m].length!==6||!q.own[m].every(h=>hex.test(h)))))throw 0;next[id]={...next[id],...q,own:{day:null,night:null,...q.own}}}
 if(x.page&&!(Array.isArray(x.page)&&x.page.every(s=>Array.isArray(s)&&Object.hasOwn(KINDS,s[0]))))throw 0;mark();state=next;keepLooks(x.scenes);if(x.page)page=mend(x.page);dials();panel();build();redraw();save();$('#trade').close();tell('Settings applied')}catch{tell('That text is not a complete set of settings')}}
$('#trade .close').onclick=()=>$('#trade').close();$('#trade').onclick=e=>{if(e.target===$('#trade'))$('#trade').close()}
addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('full'))full(false);const d0={ArrowRight:1,ArrowLeft:-1}[e.key];if(!d0||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)||e.metaKey||e.ctrlKey||e.altKey||$('#trade').open)return;if(view==='scenes'){const n=SCENE_LIST.length;pick(SCENE_LIST[(SCENE_LIST.indexOf(SCENE[here])+d0+n)%n].key)}if(view!=='elements')return;const i=ELEMENTS.findIndex(x=>x.id===now),d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d)choose(ELEMENTS[(i+d+ELEMENTS.length)%ELEMENTS.length].id)})
// Moving the pointer over the large picture leans it.
$('#stage').onpointermove=e=>{const v=views.get($('#stage canvas')),b=$('#stage').getBoundingClientRect();v.m=[(e.clientX-b.left)/b.width-.5,(e.clientY-b.top)/b.height-.5]}

// ---- Scenes
$('#hour').innerHTML=Object.entries(HOURS).map(([k,h])=>`<button value="${k}">${h.name}</button>`).join('')
$('#wall').innerHTML=SCENE_LIST.map(s=>`<a href="#scenes/${s.id}" data-id="${s.key}"><canvas></canvas><span>${safe(s.name)}</span></a>`).join('')
$$('#wall a').forEach(a=>{const c=$('canvas',a),live=on=>()=>{const v=views.get(c);if(v)v.live=on;wake()};show(c,a.dataset.id,{small:true});c.setAttribute('aria-hidden',true)
 a.onpointerenter=a.onfocus=live(true);a.onpointerleave=a.onblur=live(false);a.onclick=e=>{if(e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();pick(a.dataset.id);$('#scene').scrollIntoView({behavior:reduced.matches?'auto':'smooth',block:'start'})}})
const touch=key=>{for(const[el,v]of views)if(v.id===key){v.dirty=true;el.style.background=under(key)}wake()}
function dials(){
 const s=SCENE[here],l=looks[here];$$('#hour button').forEach(b=>b.setAttribute('aria-pressed',b.value===l.hour))
 $('#knobs').innerHTML=DIALS.filter(d=>d[0]!=='lines'||s.lined).map(([k,n,lo,hi])=>{const v=Math.round((l[k]-lo)/(hi-lo)*100);return `<label class="slide"><span>${n}</span><b>${v}</b><input type="range" id="scene-${k}" min="0" max="100" value="${v}" style="--at:${v}%"></label>`}).join('')}
function pick(key,link=true){
 here=key;const s=SCENE[key],c=$('#scene canvas');if(views.get(c)?.id!==key)show(c,key)
 $('#title').textContent=s.name;$('#words').textContent=s.text;$$('#wall a').forEach(a=>a.dataset.id===key?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));dials();save()
 if(link&&view==='scenes')history.replaceState(null,'','#scenes/'+s.id)}
$('#hour').onclick=e=>{const h=e.target.value;if(!h)return;looks[here].hour=h;dials();touch(here);save()}
$('#knobs').oninput=e=>{const el=e.target,[k,,lo,hi]=DIALS.find(d=>'scene-'+d[0]===el.id);looks[here][k]=lo+(hi-lo)*el.value/100;el.style.setProperty('--at',el.value+'%');el.previousElementSibling.textContent=el.value;if(k!=='speed')touch(here);save()}
$('#again').onclick=()=>{looks[here]=sceneStart();dials();touch(here);save()}

// ---- Mock page
const options=id=>`<optgroup label="Scenes">${SCENE_LIST.map(s=>`<option value="${s.key}"${s.key===id?' selected':''}>${safe(s.name)}</option>`).join('')}</optgroup>`+FAMILIES.map((f,i)=>`<optgroup label="${f}">${ELEMENTS.filter(e=>e.f===i).map(e=>`<option value="${e.id}"${e.id===id?' selected':''}>${e.name}</option>`).join('')}</optgroup>`).join('')
function build(){
 const box=$('#mock');$$('canvas',box).forEach(drop)
 box.innerHTML=page.map(([kind,v],i)=>{const ids=[v??[]].flat();return `<section class="k-${kind}" data-i="${i}"><div class="edit"><b>${KINDS[kind].name}</b>${ids.map((id,j)=>`<select id="slot-${i}-${j}" aria-label="Picture ${j+1} in ${KINDS[kind].name}">${options(id)}</select>`).join('')}${ids.length===1?`<button data-do="tune">Tune</button>`:''}<button data-do="up" aria-label="Move up"${i?'':' disabled'}>↑</button><button data-do="down" aria-label="Move down"${i<page.length-1?'':' disabled'}>↓</button><button data-do="cut" aria-label="Remove section">×</button></div>${KINDS[kind].html(ids)}</section>`}).join('')
 $$('canvas',box).forEach(el=>{const s=el.closest('section'),[kind,v]=page[+s.dataset.i],n=+el.dataset.n,id=[v].flat()[n],o=typeof KINDS[kind].slot==='function'?KINDS[kind].slot(id):KINDS[kind].slot;show(el,id,o||{})})
 $$('select',box).forEach(q=>q.onchange=()=>{const[,i,j]=q.id.split('-').map(Number);mark();if(Array.isArray(page[i][1]))page[i][1][j]=q.value;else page[i][1]=q.value;build();save()})
 $$('.audience li button',box).forEach(b=>b.onclick=()=>$$('li',b.closest('ul')).forEach(l=>l.classList.toggle('open',l===b.parentNode)))
 $$('#presets button').forEach(b=>b.setAttribute('aria-pressed',JSON.stringify(PAGES[b.value])===JSON.stringify(page)))}
$('#mock').addEventListener('click',e=>{if(e.target.closest('a'))e.preventDefault();const b=e.target.closest('[data-do]');if(!b)return;const i=+b.closest('section').dataset.i,d=b.dataset.do;if(d==='tune'){const id=page[i][1];if(SCENE[id]){go('scenes');pick(id);scrollTo(0,0)}else{go('elements');choose(id,true)}return}mark();if(d==='cut')page.splice(i,1);else{const j=i+(d==='up'?-1:1);[page[i],page[j]]=[page[j],page[i]]}build();save();if(d!=='cut')$(`[data-i="${i+(d==='up'?-1:1)}"]`).scrollIntoView({block:'nearest'})})
$('#presets').innerHTML=Object.keys(PAGES).map(n=>`<button value="${n}">${n}</button>`).join('');$('#presets').onclick=e=>{if(!PAGES[e.target.value])return;mark();page=copyOf(PAGES[e.target.value]);build();save()}
$('#add').innerHTML='<option value="">Add a section</option>'+Object.entries(KINDS).map(([k,v])=>`<option value="${k}">${v.name}</option>`).join('');$('#add').onchange=e=>{const k=e.target.value;if(!k)return;mark();const s=[k];if(KINDS[k].start)s.push(copyOf(KINDS[k].start));let i=page.length;if(page[i-1]?.[0]==='close')i--;page.splice(i,0,s);e.target.value='';build();save();$(`#mock [data-i="${i}"]`).scrollIntoView({behavior:reduced.matches?'auto':'smooth',block:'center'})}
$('#width').onclick=e=>{if(!e.target.value)return;mode=e.target.value;$('#mock').className=mode;$$('#width button').forEach(b=>b.setAttribute('aria-pressed',b.value===mode));redraw()}
$('#tools').onclick=()=>{const off=document.body.classList.toggle('plain');$('#tools').textContent=off?'Show tools':'Hide tools'}
let view='scenes';const VIEWS=['scenes','elements','page']
function go(v,push=true){if(document.body.classList.contains('full'))full(false);view=v;for(const x of VIEWS)$('#'+x).hidden=x!==v;$$('#views a').forEach(a=>a.hash==='#'+v?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));if(push&&location.hash!=='#'+v)history.pushState(null,'','#'+v);wake()}
// #scenes/<id> opens a scene, #<id> an element. A plain tab name opens the tab as it was left.
const route=()=>{const h=decodeURIComponent(location.hash.slice(1)),[a,b]=h.split('/');if(byId[h]){go('elements',false);choose(h)}else{go(VIEWS.includes(a)?a:'scenes',false);if(view==='scenes')pick(SCENE['scene/'+b]?'scene/'+b:here,!!b||!h||!VIEWS.includes(a))}scrollTo(0,0)};addEventListener('hashchange',route);addEventListener('popstate',route)
const COUNT='No,One,Two,Three,Four,Five,Six,Seven,Eight,Nine,Ten,Eleven,Twelve,Thirteen,Fourteen,Fifteen,Sixteen,Seventeen,Eighteen,Nineteen,Twenty'.split(','),say=n=>COUNT[n]||String(n)
$('#tally').textContent=`${say(ELEMENTS.length)} moving pieces. ${say(ELEMENTS.filter(e=>e.f===0).length)} are bodies of light, and ${say(ELEMENTS.filter(e=>e.f===1).length).toLowerCase()} are lines with one rule each.`
sheet();choose(now);build();route();requestAnimationFrame(frame)
