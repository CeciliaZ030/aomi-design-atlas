// Draws a small still of each scene for the wall. Usage: node scripts/stills.mjs <folder> <hour> <id> [<id> ...]
// Needs playwright-core and Chrome: set PLAYWRIGHT to a folder that has it. Then run python3 scripts/visuals.py.
import {createRequire} from 'module';import {writeFileSync} from 'fs';import {resolve,dirname} from 'path';import {fileURLToPath} from 'url'
const {chromium}=createRequire((process.env.PLAYWRIGHT||process.cwd())+'/')('playwright-core'),[out,hour,...ids]=process.argv.slice(2),page=resolve(dirname(fileURLToPath(import.meta.url)),'../visuals.html')
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--ignore-gpu-blocklist']})
for(const id of ids){const c=await b.newContext({viewport:{width:760,height:430},reducedMotion:'reduce'}),p=await c.newPage();p.on('console',m=>m.type()==='error'&&console.log(id,m.text().slice(0,400)))
 await p.goto('file://'+page+'#scenes/'+id);await p.click(`#hour button[value=${hour}]`)
 const read=()=>p.evaluate(()=>{const a=document.querySelector('#scene canvas'),c=document.createElement('canvas');c.width=640;c.height=360;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(a,0,0,640,360);const d=x.getImageData(320,180,1,1).data;return d[3]?c.toDataURL('image/webp',.72):''})
 await p.waitForTimeout(2500);let u='';for(let i=0;i<40&&!(u=await read());i++)await p.waitForTimeout(400)
 if(u)writeFileSync(`${out}/${id}.webp`,Buffer.from(u.split(',')[1],'base64'));else console.log(id,'not drawn');await c.close()}
await b.close()
