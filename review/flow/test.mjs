import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({args:['--enable-unsafe-swiftshader']})
for(const width of [1440,390,360]){
 const p=await b.newPage({viewport:{width,height:width===1440?900:width===390?844:800},hasTouch:width<500})
 p.on('pageerror',console.error)
 await p.goto('http://localhost:4321/#servicios')
 await p.waitForSelector('.enhanced')
 await p.waitForTimeout(750)
 const snap=async n=>p.screenshot({path:'review/flow/'+width+n+'.jpg'})
 await snap('start')
 const items=p.locator('.options button')
 for(const i of [1,2,3,4,2,0,3]){
 const link=items.nth(i)
 if(width>500)await link.hover();else await link.tap()
 await p.waitForTimeout(90)
 assert.equal(await link.getAttribute('aria-pressed'),'true')
 }
 await p.waitForTimeout(650);await snap('end')
 const top=()=>p.locator('.service-name').first().evaluate(e=>e.getBoundingClientRect().y)
 const y=await top()
 await items.first().focus()
 await p.keyboard.press('ArrowDown')
 await p.waitForTimeout(135)
 console.log(width,y,await top())
 await p.emulateMedia({reducedMotion:'reduce'})
 await p.waitForSelector('.static')
 await p.locator('#servicios').evaluate(e=>e.scrollIntoView({behavior:'instant'}))
 await snap('still')
 await p.close()
}
await b.close()
