// Touch on the sculpture: a vertical swipe scrolls natively, a sideways swipe does not.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({args:['--enable-gpu','--use-angle=vulkan']})
const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
await p.goto('http://localhost:4321/');await p.waitForSelector('.enhanced');await p.waitForTimeout(800)
await p.evaluate(()=>scrollTo({top:document.querySelector('#proceso').getBoundingClientRect().top+scrollY,behavior:'instant'}))
await p.waitForTimeout(900)
const cdp=await p.context().newCDPSession(p)
const swipe=async pts=>{for(const [i,[x,y]] of pts.entries())await cdp.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[{x,y}]}),await p.waitForTimeout(16);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})}
const y0=await p.evaluate(()=>scrollY)
await swipe([[300,150],[300,190],[300,240],[300,300],[300,360]])
await p.waitForTimeout(500)
const y1=await p.evaluate(()=>scrollY)
assert(y1<y0-60,'vertical swipe on the sculpture scrolls the page ('+y0+' → '+y1+')')
await p.evaluate(y=>scrollTo({top:y,behavior:'instant'}),y0);await p.waitForTimeout(500)
await swipe([[120,200],[160,202],[210,203],[260,204],[300,205]])
await p.waitForTimeout(400)
assert.equal(await p.evaluate(()=>scrollY),y0,'sideways swipe keeps the scroll position')
console.log('touch ok',y0,y1)
// Keyboard focus ring on a stage.
const d=await b.newPage({viewport:{width:1440,height:900}})
await d.goto('http://localhost:4321/');await d.waitForSelector('.enhanced');await d.waitForTimeout(600)
await d.evaluate(()=>scrollTo({top:document.querySelector('#proceso').getBoundingClientRect().top+scrollY,behavior:'instant'}))
await d.waitForTimeout(900)
await d.locator('.stages button').nth(0).focus();await d.keyboard.press('ArrowDown')
await d.waitForTimeout(900)
await d.screenshot({path:'review/structure/after/focus.png',clip:{x:700,y:330,width:700,height:440}})
await b.close()
