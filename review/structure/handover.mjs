// Ribbon to five strips: frames around the switch must match. Motion is frozen with the dev toggle.
import {chromium} from 'playwright'
const b=await chromium.launch({args:['--enable-gpu','--use-angle=vulkan']})
for(const [w,h] of [[1440,900],[390,844]]){
const p=await b.newPage({viewport:{width:w,height:h}})
await p.goto('http://localhost:4322/studio/?panel');await p.waitForSelector('.enhanced');await p.waitForTimeout(800)
const panel=p.locator('#spatial-dev');await panel.locator('summary').click()
await panel.locator('input[type=checkbox]').first().uncheck();await panel.locator('summary').click()
await p.addStyleTag({content:'main section>*:not(.stream):not(.stage){visibility:hidden!important}#servicios::before{display:none}#spatial-dev,astro-dev-toolbar{display:none!important}'})
const s=await p.evaluate(()=>document.querySelector('#servicios').offsetTop)
for(const d of (process.env.D||"-1,0,1,2,6").split(",").map(Number)){
 await p.evaluate(y=>scrollTo({top:y,behavior:'instant'}),s+d);await p.waitForTimeout(500)
 await p.screenshot({path:`review/structure/after/hand-${w}-${d}.png`,clip:{x:0,y:0,width:w,height:h*.6}})
}
await p.close()
}
await b.close()
