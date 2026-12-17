import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({args:['--enable-unsafe-swiftshader']})
const dir='review/motion/'
for(const [width,height] of [[390,844],[1440,900]]){
 const page=await b.newPage({viewport:{width,height},hasTouch:width<500,isMobile:width<500})
 page.on('pageerror',console.error)
 page.on('console',m=>{if(m.type()==='error')console.error(m.text())})
 page.on('request',r=>{if(!r.url().startsWith('http://localhost'))console.log(r.url())})
 await page.goto('http://localhost:4321/')
 await page.waitForSelector('.enhanced',{timeout:5500})
 await page.evaluate(()=>document.fonts.ready)
 const end=await page.evaluate(()=>document.querySelector('#servicios').offsetTop)
 console.log(width,end)
 for(let i=0;i<=10;i++){
 await page.evaluate(y=>scrollTo({top:y,behavior:'instant'}),end*i/10)
 await page.waitForTimeout(220)
 await page.screenshot({path:dir+width+'-'+String(i*10).padStart(3,'0')+'.png'})
 }
 for(let i=1;i<5;i++){
 let btn=page.locator('.options button').nth(i)
 if(width<500)await btn.tap();else await btn.focus()
 await page.waitForTimeout(780)
 assert.equal(await btn.getAttribute('aria-pressed'),'true')
 await page.screenshot({path:dir+width+'-service'+i+'.png'})
 }
 await page.close()
}
await b.close()
