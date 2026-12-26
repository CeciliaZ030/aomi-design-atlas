const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)],safe=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';')
const theme=new URLSearchParams(location.search).get('theme');if(/^(light|dark)$/.test(theme)){document.documentElement.dataset.theme=theme;$$('header a[href*=".html"]').forEach(a=>{const u=new URL(a.href);u.searchParams.set('theme',theme);a.href=u.href})}
let now='planet',page=null,mode='desktop'
const ROLES=['Deep','Mid','Air','Warm','Accent','Light']
const COMMON=[['size','Size',.5,1.8],['x','Left and right',-.7,.7],['y','Up and down',-.4,.4],['speed','Speed',0,3],['light','Light angle',0,1],['glow','Glow',0,1.5],['grain','Grain',0,1.2]]
// Ready-made pages. Each entry is a section kind and the element in it.
const PAGES={
 Voyage:[['hero','planet'],['proof'],['split','loom'],['trio',['armillary','veil','ripple']],['seam','seam'],['audience','scene'],['install','contours'],['close','horizon']],
 Shore:[['hero','scene'],['proof'],['seam','tidepearl'],['split','gate'],['band','film'],['trio',['drop','dial','guilloche']],['install','silk'],['close','moonwater']],
 Instrument:[['hero','keys'],['proof'],['steps',['keys','armillary','veil','tidepearl']],['split','dial'],['band','haze'],['audience','loom'],['install','guilloche'],['close','giant']],
}
page=copyOf(PAGES.Voyage)
try{const s=JSON.parse(localStorage.getItem(STORE));if(s){for(const id in s.state||{})if(byId[id])state[id]={...state[id],...s.state[id]};if(Array.isArray(s.page)&&s.page.every(x=>KINDS[x[0]]))page=s.page;if(byId[s.now])now=s.now}}catch{}
let saving;const store=()=>{clearTimeout(saving);try{localStorage.setItem(STORE,JSON.stringify({state,page,now}))}catch{}},save=()=>{clearTimeout(saving);saving=setTimeout(store,250)};addEventListener('pagehide',store)
let undo=[];const mark=()=>{undo.push(JSON.stringify({state,page,now}));if(undo.length>60)undo.shift();$('#undo').disabled=false}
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
 $('#shores').hidden=now!=='scene';if(now==='scene')$('#shores').innerHTML=SHORES.map((n,i)=>`<button value="${i}" aria-pressed="${i===s.shore}"><img alt="" src="${PICS[n+'-day']}"><span>${n[0].toUpperCase()+n.slice(1).replace('-',' ')}</span></button>`).join('')
 $('.palette').hidden=now==='scene'
 const row=(id,label,v,lo,hi)=>`<label class="slide"><span>${label}</span><b>${Math.round((v-lo)/(hi-lo)*100)}</b><input type="range" id="${id}" min="0" max="100" step="1" value="${(v-lo)/(hi-lo)*100}" style="--at:${(v-lo)/(hi-lo)*100}%"></label>`
 $('#own').innerHTML=e.k.map((n,i)=>row('own'+i,n,s.k[i],0,1)).join('');$('#shared').innerHTML=COMMON.filter(([k])=>now!=='scene'||!['light','y'].includes(k)).map(([k,n,lo,hi])=>row('all-'+k,n,s[k],lo,hi)).join('')
 $$('#sheet button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.id===now))}
function choose(id,scroll){now=id;show($('#stage canvas'),id);panel();save();if(scroll)$('#studio').scrollIntoView({behavior:reduced.matches?'auto':'smooth',block:'start'})}
function sheet(){$('#sheet').innerHTML=FAMILIES.map((f,i)=>`<h3>${f}</h3><div class="grid">${ELEMENTS.filter(e=>e.f===i).map(e=>`<button data-id="${e.id}"><span class="frame" style="background:${strip(PALETTES[e.s[0]],e.s[1])}"><canvas></canvas></span><b>${e.name}</b><small>${e.from}</small></button>`).join('')}</div>`).join('')
 $$('#sheet button').forEach(b=>{show($('canvas',b),b.dataset.id,{small:true});b.onclick=()=>choose(b.dataset.id,true)})}
$('#mode').onclick=e=>{const m=e.target.value;if(!m)return;mark();state[now].mode=m;if(now==='scene')state[now].k[0]=m==='day'?0:1;panel();redraw();save()}
$('#palettes').onclick=e=>{const b=e.target.closest('button');if(!b)return;mark();const s=state[now];s.p=+b.value;s.own={day:null,night:null};panel();redraw();save()}
$('#shores').onclick=e=>{const b=e.target.closest('button');if(!b)return;mark();state[now].shore=+b.value;panel();redraw();save()}
let holding=false;const hold=()=>{if(!holding){mark();holding=true}};addEventListener('change',()=>holding=false)
$('#panel').addEventListener('input',e=>{const el=e.target,s=state[now];if(el.type==='color'){hold();const own=s.own[s.mode]||(s.own[s.mode]=[...PALETTES[s.p][s.mode]]);own[+el.id.slice(5)]=el.value;$$('#palettes button').forEach(b=>b.setAttribute('aria-pressed',false))}
 else if(el.type==='range'){hold();const v=el.value/100;el.style.setProperty('--at',el.value+'%');el.previousElementSibling.textContent=Math.round(el.value);if(el.id.startsWith('own'))s.k[+el.id.slice(3)]=v;else{const[k,,lo,hi]=COMMON.find(c=>'all-'+c[0]===el.id);s[k]=lo+(hi-lo)*v}}else return;redraw();save()})
$('#reset').onclick=()=>{mark();state[now]=fresh(byId[now]);panel();redraw();save()}
$('#undo').onclick=()=>{const u=undo.pop();if(!u)return;({state,page,now}=JSON.parse(u));$('#undo').disabled=!undo.length;choose(now);build();redraw();save()}
$('#spread').onclick=()=>{mark();const s=state[now];for(const e of ELEMENTS)Object.assign(state[e.id],{p:s.p,own:copyOf(s.own),grain:s.grain,glow:s.glow});panel();redraw();save();tell('Colors, grain and glow now match on every element')}
$('#pause').onclick=()=>{paused=!paused;pausing();wake()};function pausing(){$('#pause').className='pause'+(paused?' play':'');$('#pause').setAttribute('aria-label',paused?'Play motion':'Pause motion')}pausing()
const full=on=>{document.body.classList.toggle('full',on);if(on)$('#leave').focus();redraw()};$('#alone').onclick=()=>full(true);$('#leave').onclick=()=>full(false)
$$('[data-all]').forEach(b=>b.onclick=()=>{mark();for(const e of ELEMENTS){const m=b.dataset.all==='mixed'?e.s[1]:b.dataset.all;state[e.id].mode=m;if(e.id==='scene')state.scene.k[0]=b.dataset.all==='mixed'?e.s[2][0]:m==='day'?0:1}panel();redraw();save();tell(b.dataset.all==='mixed'?'Each element has its own hour':'Every element is set to '+b.dataset.all)})
// Settings travel as text, so a tuned set can be kept, sent and pasted back.
$('#settings').onclick=()=>{$('#code').value=JSON.stringify({elements:state,page},null,1);$('#trade').showModal()}
$('#copy').onclick=async()=>{try{await navigator.clipboard.writeText($('#code').value);tell('Settings copied')}catch{$('#code').select();tell('Press Ctrl or Cmd and C to copy')}}
$('#apply').onclick=()=>{try{const x=JSON.parse($('#code').value),next=copyOf(state),hex=/^#[0-9a-f]{6}$/i;for(const id in x.elements||{}){const q=x.elements[id];if(!byId[id])continue;if(!PALETTES[q.p]||!/^(day|night)$/.test(q.mode)||q.k?.length!==3||!q.k.every(Number.isFinite)||(id==='scene'&&!SHORES[q.shore])||COMMON.some(([k])=>!Number.isFinite(q[k]))||['day','night'].some(m=>q.own?.[m]&&(q.own[m].length!==6||!q.own[m].every(h=>hex.test(h)))))throw 0;next[id]={...next[id],...q,own:{day:null,night:null,...q.own}}}
 if(x.page&&!x.page.every(([k,v])=>KINDS[k]&&[v??[]].flat().every(i=>byId[i])))throw 0;mark();state=next;if(x.page)page=x.page;panel();build();redraw();save();$('#trade').close();tell('Settings applied')}catch{tell('That text is not a complete set of settings')}}
$('#trade .close').onclick=()=>$('#trade').close();$('#trade').onclick=e=>{if(e.target===$('#trade'))$('#trade').close()}
addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('full'))full(false);if(/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)||e.metaKey||e.ctrlKey||view!=='elements')return;const i=ELEMENTS.findIndex(x=>x.id===now),d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d)choose(ELEMENTS[(i+d+ELEMENTS.length)%ELEMENTS.length].id)})
// Moving the pointer over the large picture leans it.
$('#stage').onpointermove=e=>{const v=views.get($('#stage canvas')),b=$('#stage').getBoundingClientRect();v.m=[(e.clientX-b.left)/b.width-.5,(e.clientY-b.top)/b.height-.5]}

// ---- Mock page
const options=id=>FAMILIES.map((f,i)=>`<optgroup label="${f}">${ELEMENTS.filter(e=>e.f===i).map(e=>`<option value="${e.id}"${e.id===id?' selected':''}>${e.name}</option>`).join('')}</optgroup>`).join('')
function build(){
 const box=$('#mock');$$('canvas',box).forEach(drop)
 box.innerHTML=page.map(([kind,v],i)=>{const ids=[v??[]].flat();return `<section class="k-${kind}" data-i="${i}"><div class="edit"><b>${KINDS[kind].name}</b>${ids.map((id,j)=>`<select id="slot-${i}-${j}" aria-label="Element ${j+1} in ${KINDS[kind].name}">${options(id)}</select>`).join('')}${ids.length===1?`<button data-do="tune">Tune</button>`:''}<button data-do="up" aria-label="Move up"${i?'':' disabled'}>↑</button><button data-do="down" aria-label="Move down"${i<page.length-1?'':' disabled'}>↓</button><button data-do="cut" aria-label="Remove section">×</button></div>${KINDS[kind].html(ids)}</section>`}).join('')
 $$('canvas',box).forEach(el=>{const s=el.closest('section'),[kind,v]=page[+s.dataset.i],n=+el.dataset.n,id=[v].flat()[n],o=typeof KINDS[kind].slot==='function'?KINDS[kind].slot(id):KINDS[kind].slot;show(el,id,o||{})})
 $$('select',box).forEach(q=>q.onchange=()=>{const[,i,j]=q.id.split('-').map(Number);mark();if(Array.isArray(page[i][1]))page[i][1][j]=q.value;else page[i][1]=q.value;build();save()})
 $$('.audience li button',box).forEach(b=>b.onclick=()=>$$('li',b.closest('ul')).forEach(l=>l.classList.toggle('open',l===b.parentNode)))
 $$('#presets button').forEach(b=>b.setAttribute('aria-pressed',JSON.stringify(PAGES[b.value])===JSON.stringify(page)))}
$('#mock').addEventListener('click',e=>{if(e.target.closest('a'))e.preventDefault();const b=e.target.closest('[data-do]');if(!b)return;const i=+b.closest('section').dataset.i,d=b.dataset.do;if(d==='tune'){go('elements');choose(page[i][1],true);return}mark();if(d==='cut')page.splice(i,1);else{const j=i+(d==='up'?-1:1);[page[i],page[j]]=[page[j],page[i]]}build();save();if(d!=='cut')$(`[data-i="${i+(d==='up'?-1:1)}"]`).scrollIntoView({block:'nearest'})})
$('#presets').innerHTML=Object.keys(PAGES).map(n=>`<button value="${n}">${n}</button>`).join('');$('#presets').onclick=e=>{if(!PAGES[e.target.value])return;mark();page=copyOf(PAGES[e.target.value]);build();save()}
$('#add').innerHTML='<option value="">Add a section</option>'+Object.entries(KINDS).map(([k,v])=>`<option value="${k}">${v.name}</option>`).join('');$('#add').onchange=e=>{const k=e.target.value;if(!k)return;mark();const s=[k];if(KINDS[k].start)s.push(copyOf(KINDS[k].start));let i=page.length;if(page[i-1]?.[0]==='close')i--;page.splice(i,0,s);e.target.value='';build();save();$(`#mock [data-i="${i}"]`).scrollIntoView({behavior:reduced.matches?'auto':'smooth',block:'center'})}
$('#width').onclick=e=>{if(!e.target.value)return;mode=e.target.value;$('#mock').className=mode;$$('#width button').forEach(b=>b.setAttribute('aria-pressed',b.value===mode));redraw()}
$('#tools').onclick=()=>{const off=document.body.classList.toggle('plain');$('#tools').textContent=off?'Show tools':'Hide tools'}
let view='elements';function go(v,push=true){view=v;$('#elements').hidden=v!=='elements';$('#page').hidden=v!=='page';$$('#views a').forEach(a=>a.hash==='#'+v?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));if(push&&location.hash!=='#'+v)location.hash=v;wake()}
const route=()=>{const h=location.hash.slice(1);if(byId[h]){go('elements',false);choose(h)}else go(h==='page'?'page':'elements',false);scrollTo(0,0)};addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(h!==view)route()})
sheet();choose(now);build();route();requestAnimationFrame(frame)
