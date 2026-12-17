import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const dir='review/motion/',url='http://localhost:4321/'
const b=await chromium.launch({args:['--enable-unsafe-swiftshader']})
for(const [width,height] of [[390,844],[1152,720]]){
 const phone=width===390,size={width,height}
 const p=await b.newPage({viewport:size,recordVideo:{dir,size},hasTouch:phone,isMobile:phone})
 p.on('pageerror',e=>console.error(e))
 p.on('console',m=>{if(m.type()==='error')console.error(m.text())})
 await p.goto(url)
 await p.waitForSelector('.enhanced')
 const c=await p.context().newCDPSession(p)
 async function drag(x,y,dx,dy){
 const touch=(type,a,b)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:a,y:b}]})
 if(phone)await touch('touchStart',x,y)
 else{await p.mouse.move(x,y);await p.mouse.down()}
 for(let i=1;i<=12;i++){
 const a=x+dx*i/12,d=y+dy*i/12
 if(phone)await touch('touchMove',a,d)
 else await p.mouse.move(a,d)
 await p.waitForTimeout(24)
 }
 if(phone)await touch('touchEnd')
 else await p.mouse.up()
 }
 await p.waitForTimeout(1080)
 const grip=await p.locator('.grip').boundingBox()
 const x=grip.x+grip.width*.5,y=grip.y+grip.height*.5
 await drag(x,y,-width*.21,phone?0:95)
 await p.waitForTimeout(800)
 const end=await p.locator('#servicios').evaluate(e=>e.offsetTop)
 await p.evaluate(async end=>{
 const start=performance.now()
 await new Promise(resolve=>{
 function frame(now){
 const t=Math.min(1,(now-start)/4400)
 scrollTo({top:t*end,behavior:'instant'})
 if(t<1)requestAnimationFrame(frame);else resolve()
 }
 requestAnimationFrame(frame)
 })
 },end)
 await p.waitForTimeout(500)
 await drag(width*.21,height*.15,width*.55,0)
 await p.waitForTimeout(430)
 for(const i of [1,2,3,4]){
 const btn=p.locator('.options button').nth(i)
 if(phone)await btn.tap();else await btn.hover()
 await p.waitForTimeout(790)
 assert.equal(await btn.getAttribute('aria-pressed'),'true')
 }
 if(phone){
 await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}))
 await p.waitForTimeout(300)
 await drag(x,y,0,-200)
 assert(await p.evaluate(()=>scrollY>50))
 }
 const v=p.video();await p.close();await v.saveAs(dir+width+'.webm');await v.delete()
}
await b.close()
