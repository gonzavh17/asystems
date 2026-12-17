// Contact ring: end frames at every size, fallbacks, fast reverse scrolling, no errors.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const port=process.env.PORT||4322,gpu=['--enable-gpu','--use-angle=vulkan']
const b=await chromium.launch({args:gpu})
const end=p=>p.evaluate(()=>scrollTo({top:1e6,behavior:'instant'}))
for(const [w,h] of [[1920,1080],[1440,900],[768,1024],[390,844],[360,740],[844,390]]){
 const p=await b.newPage({viewport:{width:w,height:h}})
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>m.type()==='error'&&errors.push(m.text()))
 await p.goto(`http://localhost:${port}/studio/?panel`);await p.waitForSelector('.enhanced');await p.waitForTimeout(900)
 await p.addStyleTag({content:'astro-dev-toolbar,#spatial-dev{display:none!important}'})
 await end(p);await p.waitForTimeout(1800)
 await p.screenshot({path:`review/ring/end-${w}.png`})
 // Copy inside the viewport, and the call to action reachable.
 const r=await p.evaluate(()=>{const c=document.querySelector('#contacto .call').getBoundingClientRect(),o=document.querySelector('#contacto .open').getBoundingClientRect();return {top:c.top,bottom:c.bottom,right:c.right,btn:o.height,scrollW:document.documentElement.scrollWidth}})
 assert(r.top>=0&&r.bottom<=h,`${w}: contact copy in view ${JSON.stringify(r)}`)
 assert(r.scrollW<=w,`${w}: no horizontal overflow`)
 // Fast reverse to the process section: the stack is back and stages respond again.
 for(let i=0;i<12;i++){await p.mouse.wheel(0,-400);await p.waitForTimeout(10)}
 await p.evaluate(()=>scrollTo({top:document.querySelector('#proceso').getBoundingClientRect().top+scrollY,behavior:'instant'}))
 await p.waitForTimeout(1500)
 await p.screenshot({path:`review/ring/back-${w}.png`})
 assert.equal(errors.length,0,errors.join('\n'))
 console.log(w,h,'ok');await p.close()
}
for(const [name,opts,args] of [['reduced',{reducedMotion:'reduce'},gpu],['no-webgl',{},['--disable-gpu','--disable-webgl','--disable-software-rasterizer']]]){
 for(const [w,h] of [[1440,900],[390,844]]){
  const browser=await chromium.launch({args});const p=await browser.newPage({viewport:{width:w,height:h},...opts})
  await p.goto(`http://localhost:${port}/studio/?panel`);await p.waitForTimeout(1200);await end(p);await p.waitForTimeout(600)
  const s=await p.evaluate(()=>{const t=document.querySelector('#contacto .trace');const r=t.getBoundingClientRect();return {enhanced:!!document.querySelector('.enhanced'),vis:getComputedStyle(t).visibility,w:r.width,top:r.top}})
  assert(!s.enhanced&&s.vis==='visible'&&s.w>100,`${name} ${w}: trace fallback ${JSON.stringify(s)}`)
  await p.screenshot({path:`review/ring/${name}-${w}.png`});console.log(name,w,'ok');await browser.close()
 }
}
await b.close()
