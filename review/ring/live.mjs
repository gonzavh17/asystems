// Ambient motion on: the pulse after the ring closes, then button hover and focus.
import {chromium} from 'playwright'
const [w,h]=[+(process.argv[2]||1440),+(process.argv[3]||900)]
const b=await chromium.launch({args:['--enable-gpu','--use-angle=vulkan']})
const p=await b.newPage({viewport:{width:w,height:h}})
const errors=[];p.on('pageerror',e=>errors.push(e.message))
await p.goto(`http://localhost:${process.env.PORT||4322}/studio/?panel`);await p.waitForSelector('.enhanced');await p.waitForTimeout(1000)
await p.addStyleTag({content:'astro-dev-toolbar,#spatial-dev{display:none!important}'})
await p.evaluate(()=>scrollTo({top:document.querySelector('#proceso').getBoundingClientRect().top+scrollY,behavior:'instant'}))
await p.waitForTimeout(800)
await p.mouse.move(w*.6,h*.5)
for(let i=0;i<40;i++){await p.mouse.wheel(0,40);await p.waitForTimeout(16)}
const shots=[]
for(const t of [250,350,350,400]){await p.waitForTimeout(t);const f=`review/ring/live-${w}-${shots.length}.png`;await p.screenshot({path:f});shots.push(f)}
await p.waitForTimeout(1500)
const btn=await p.locator('#contacto .open').boundingBox()
await p.screenshot({path:`review/ring/live-${w}-rest.png`})
await p.mouse.move(btn.x+btn.width/2,btn.y+btn.height/2,{steps:6});await p.waitForTimeout(700)
await p.screenshot({path:`review/ring/live-${w}-hover.png`})
await p.mouse.move(w-20,h*.5);await p.waitForTimeout(900)
await p.locator('#contacto .open').focus();await p.waitForTimeout(700)
await p.screenshot({path:`review/ring/live-${w}-focus.png`})
console.log(errors.length?errors:'no errors')
await b.close()
