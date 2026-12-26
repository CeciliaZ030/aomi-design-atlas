// The scenes: order on the wall, hours and the few settings each one has.
// Scenes arrive from scenes-*.js. In saved data and in the mock page a scene is called scene/<id>, because some elements share its short name.
const HANG=['barrel','meet','agree','zip','moon','archive','drop','press','infinity','span','inside','turning','beads','point','lock','passage','ground','spiral']
const SCENE_LIST=(()=>{
 const all=SETS.flatMap(s=>s.LIST.filter(l=>s.keep.includes(l[0])).map(([id,name,text,from,to,focal])=>({id,key:'scene/'+id,name:name.replace(/^([A-Z][a-z]* )?\d+\.\s*/,''),text,from,to,focal,glsl:s.SCENES[id],form:s.FORMS[id],world:s.world})))
 const list=HANG.map(id=>all.find(s=>s.id===id)).filter(Boolean),rest=all.filter(s=>!HANG.includes(s.id));rest.forEach((s,i)=>list.splice(Math.round((i+1)*all.length/(rest.length+1)),0,s))
 for(const s of list)s.lined=s.form(12).lines.length>0||/pageLines\*/.test(s.glsl);return list})()
const SCENE=Object.fromEntries(SCENE_LIST.map(s=>[s.key,s]))
// Evening is the picture as drawn and has no colors here. Order: high sky, low sky, horizon, land in light, land in shade, then a tint for everything else.
const HOURS={
 day:{name:'Day',H:[[.225,.420,.665],[.420,.600,.810],[.850,.720,.690],[.870,.715,.690],[.330,.480,.690],[1.10,1.12,1.13]],sky:'#3a6ba8,#6b99cf 45%,#cfb0ac 58%,#4f7fb8 64%,#3a6ba8'},
 evening:{name:'Evening',sky:'#2f5383,#4a74a6 45%,#b9959c 58%,#38608f 64%,#2f5383'},
 night:{name:'Night',H:[[.140,.258,.440],[.220,.370,.570],[.600,.500,.530],[.600,.510,.550],[.160,.280,.460],[.80,.86,.94]],sky:'#284870,#3a6394 45%,#947f8a 58%,#305380 64%,#284870'},
}
// What shows before a scene is drawn, or without a graphics card: its evening still, or the plain sky of its hour.
const under=key=>{const l=looks[key],still=STILLS[key.slice(6)],sky=`linear-gradient(${HOURS[l.hour].sky})`;return l.hour==='evening'&&still?`url(${still}) center/cover,${sky}`:sky}
// How far a tall frame steps back, for scenes wider than most. One is not at all.
const BACK={'scene/span':.72}
const DIALS=[['glow','Glow',0,.32],['grain','Film grain',0,1.1],['speed','Speed',0,2],['lines','Lines',0,2]]
const sceneStart=()=>({hour:'evening',glow:.16,grain:.55,speed:1,lines:1})
let looks=Object.fromEntries(SCENE_LIST.map(s=>[s.key,sceneStart()]))
// Take saved looks, and skip anything unknown or out of range.
function keepLooks(saved){for(const k in saved||{}){if(!SCENE[k]||!saved[k])continue;const q=saved[k];if(HOURS[q.hour])looks[k].hour=q.hour;for(const[d,,lo,hi]of DIALS)if(Number.isFinite(q[d]))looks[k][d]=max(lo,min(hi,q[d]))}}
