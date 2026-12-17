// Structure regression checks. Run with `npm run dev -- --port 4322` (or set BASE).
// node review/structure/test.mjs
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const BASE=process.env.BASE||'http://localhost:4322'
const gpu=process.env.GL==='soft'?['--enable-unsafe-swiftshader']:['--enable-gpu','--use-angle=vulkan']
const b=await chromium.launch({args:gpu})
const expanded=p=>p.evaluate(()=>[...document.querySelectorAll('.stages button')].findIndex(b=>b.getAttribute('aria-pressed')==='true'))
const visibleStep=p=>p.evaluate(()=>[...document.querySelectorAll('.notes p')].findIndex(p=>!p.hidden))
const toProcess=p=>p.evaluate(()=>scrollTo({top:document.querySelector('#proceso').getBoundingClientRect().top+scrollY,behavior:'instant'}))
for(const [width,height] of [[1440,900],[1920,1080],[768,1024],[390,844],[360,740]]){
 const touch=width<800
 const p=await b.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch})
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>m.type()==='error'&&errors.push(m.text()))
 await p.goto(BASE+'/studio/');await p.waitForSelector('.enhanced');await p.waitForTimeout(900)
 // Core and Flow controls stay where they were.
 const fixed=()=>p.evaluate(()=>[...document.querySelectorAll('.actions a,.actions button,.options button,.stages button')].map(e=>Math.round(e.getBoundingClientRect().x)))
 const before=await fixed()
 await toProcess(p);await p.waitForTimeout(1300)
 // Keyboard: focus opens the stage, arrows move between stages.
 await p.locator('.stages button').first().focus()
 await p.keyboard.press(touch?'ArrowRight':'ArrowDown');await p.keyboard.press(touch?'ArrowRight':'ArrowDown')
 assert.equal(await expanded(p),2,'arrow keys');assert.equal(await visibleStep(p),2)
 assert.equal(await p.evaluate(()=>document.activeElement.closest('li')===document.querySelectorAll('.stages li')[2]),true)
 await p.keyboard.press('End');assert.equal(await expanded(p),4,'End key')
 // Rapid switching through every stage.
 const boxes=await p.locator('.stages button').evaluateAll(els=>els.map(e=>{const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}))
 for(let i=0;i<20;i++){
  const [x,y]=boxes[i%5]
  if(touch)await p.touchscreen.tap(x,y);else await p.mouse.move(x,y)
  await p.waitForTimeout(25)
 }
 assert.equal(await expanded(p),4,'rapid switching ends on the last stage')
 await p.waitForTimeout(1200)
 // Pointer or tap on the sculpture selects a layer; the top region maps to an upper layer.
 const hit=await p.locator('.forge-hit').boundingBox()
 const top=touch?[width/2,hit.y+hit.height*.2]:[hit.x+hit.width*.5,hit.y+hit.height*.28]
 if(touch)await p.touchscreen.tap(...top);else{await p.mouse.move(...top);await p.waitForTimeout(60);await p.mouse.move(top[0]+2,top[1]);await p.waitForTimeout(300)}
 const picked=await expanded(p)
 assert(picked<=1,'sculpture pick near the top selects layer 1 or 2, got '+(picked+1))
 // Horizontal drag turns the sculpture without scrolling the page.
 const y0=await p.evaluate(()=>scrollY)
 await p.mouse.move(hit.x+hit.width*.4,hit.y+hit.height*.6);await p.mouse.down()
 for(let i=1;i<=8;i++)await p.mouse.move(hit.x+hit.width*.4+i*25,hit.y+hit.height*.6)
 await p.mouse.up()
 assert.equal(await p.evaluate(()=>scrollY),y0,'drag keeps the scroll position')
 // Rapid and reverse scrolling across the transformation.
 const [s,r]=await p.evaluate(()=>[document.querySelector('#servicios').offsetTop,document.querySelector('#proceso').getBoundingClientRect().top+scrollY])
 for(const t of [0,1,.2,.9,.5,0,1,.35,.65,1])await p.evaluate(y=>scrollTo({top:y,behavior:'instant'}),s+(r-s)*t),await p.waitForTimeout(40)
 for(let y=r;y>s;y-=37)await p.mouse.wheel(0,-37)
 await p.waitForTimeout(500)
 await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await p.waitForTimeout(500)
 assert.deepEqual(await fixed(),before,'controls are stationary')
 assert.deepEqual(errors,[],'console errors')
 // The proceso section fits the viewport so the sculpture never pins over its text.
 const fit=await p.evaluate(()=>{const s=document.querySelector('#proceso');return s.scrollHeight<=innerHeight+2})
 assert(fit,'process section fits '+width+'x'+height)
 console.log(width,height,'ok')
 await p.close()
}
// Reduced motion and WebGL fallback keep a composed, usable section.
for(const [name,opts,args] of [['reduced',{reducedMotion:'reduce'},gpu],['no-webgl',{},['--disable-webgl','--disable-webgl2']]]){
 const browser=name==='reduced'?b:await chromium.launch({args})
 const p=await browser.newPage({viewport:{width:390,height:844},...opts})
 const errors=[];p.on('pageerror',e=>errors.push(e.message))
 await p.goto(BASE+'/studio/');await p.waitForTimeout(1200)
 assert.equal(await p.locator('canvas').count(),0,name+' has no canvas')
 await toProcess(p);await p.waitForTimeout(400)
 assert(await p.locator('.monolith svg').isVisible(),name+' shows the vector sculpture')
 await p.locator('.stages button').nth(3).click({force:true})
 assert.equal(await expanded(p),3)
 assert.equal(await p.locator('.monolith .slab.active').getAttribute('data-layer'),'3')
 await p.screenshot({path:'review/structure/after/'+name+'.jpg',quality:80})
 assert.deepEqual(errors,[])
 console.log(name,'ok')
 if(browser!==b)await browser.close()
}
await b.close()
