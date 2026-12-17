import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const dir='review/motion/',url='http://localhost:4321/'
const b=await chromium.launch({args:['--enable-unsafe-swiftshader']})
for(const [width,height] of [[390,844],[1440,900]]){
 const p=await b.newPage({viewport:{width,height},hasTouch:width<500})
 p.on('pageerror',console.error)
 await p.goto(url)
 await p.waitForSelector('.enhanced')
 await p.evaluate(()=>document.fonts.ready)
 console.log(width,await p.evaluate(async()=>{
 const end=document.querySelector('#servicios').offsetTop
 const frames=[],frame=()=>new Promise(requestAnimationFrame)
 let last=await frame()
 for(let i=0;i<=42;i++){
 scrollTo({top:end*i/42,behavior:'instant'})
 const now=await frame();frames.push(now-last);last=now
 }
 frames.sort((a,b)=>a-b)
 return {meanFPS:Math.round(10000*43/frames.reduce((a,b)=>a+b))/10,median:frames[21],p95:frames[40],pixels:document.querySelector('canvas').width}
 }))
 for(const fraction of [.25,.92,0,.6,.2,1,0]){
 await p.evaluate(f=>scrollTo({top:document.querySelector('#servicios').offsetTop*f,behavior:'instant'}),fraction)
 await p.waitForTimeout(100)
 }
 await p.screenshot({path:dir+width+'-reverse.png'})
 await p.goto(url+'#servicios')
 await p.reload()
 await p.waitForSelector('.enhanced');await p.waitForTimeout(450)
 console.log('anchor',await p.locator('#servicios').evaluate(e=>e.getBoundingClientRect().top))
 await p.locator('.explanation button').click()
 assert(await p.locator('dialog').isVisible())
 await p.keyboard.press('Escape')
 for(const [w,h] of [[360,800],[430,932],[768,1024],[1280,720],[1920,1080]]){
 if((w<950)!==(width<500))continue
 await p.setViewportSize({width:w,height:h})
 await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}))
 await p.waitForTimeout(350)
 console.log(w,await p.evaluate(()=>[document.body.scrollWidth,document.querySelector('.actions a').getBoundingClientRect().right]))
 await p.screenshot({path:dir+w+'.png'})
 }
 await p.emulateMedia({reducedMotion:'reduce'})
 await p.waitForSelector('.journey:not(.enhanced)')
 await p.locator('.actions a').click()
 await p.locator('.options button').last().click()
 assert(await p.locator('#desc4').isVisible())
 await p.close()
}
await b.close()
const fallback=await chromium.launch({args:['--disable-webgl']})
const page=await fallback.newPage({viewport:{width:390,height:844}})
await page.goto(url)
await page.waitForTimeout(400)
assert(await page.locator('.stage svg').isVisible())
await page.screenshot({path:dir+'fallback.png'})
await fallback.close()
