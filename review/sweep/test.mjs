import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({args:['--enable-unsafe-swiftshader']})
const dir='review/sweep/'
for(const width of [1440,390,360]){
const size={width,height:width===1440?900:width===390?844:800}
const p=await b.newPage({viewport:size,hasTouch:width<500,recordVideo:width===1440?{dir,size:{width:960,height:600}}:undefined})
p.on('pageerror',console.error)
await p.goto('http://localhost:4321/')
await p.waitForSelector('.enhanced')
const snap=async k=>{await p.waitForTimeout(590);await p.screenshot({path:dir+width+k+'.jpg'});console.log(k,await p.evaluate(()=>['h1','.service-name','.options button','.actions a'].map(s=>Math.round(document.querySelector(s).getBoundingClientRect().x))))}
await p.waitForTimeout(650)
for(const part of ['core','flow']){
if(part==='flow'){await p.locator('.actions a').click();await p.waitForTimeout(1200)}
if(width>500){
 await p.mouse.move(80,120,{steps:8});await snap(part+'a')
 await p.mouse.move(1380,810,{steps:14});await snap(part+'b')
}else await snap(part)
}
for(const i of [0,1,2,3,4]){
 const item=p.locator('.options button').nth(i)
 if(width>500)await item.hover();else await item.tap()
 await p.waitForTimeout(280)
 assert.equal(await item.getAttribute('aria-pressed'),'true')
}
await snap('end')
await p.emulateMedia({reducedMotion:'reduce'})
await p.waitForSelector('.journey.static')
await p.locator('.options button').first().focus()
await p.keyboard.press('ArrowDown')
assert(await p.locator('#desc1').isVisible())
const v=p.video();await p.close();if(v){await v.saveAs(dir+'motion.webm');await v.delete()}
}
await b.close()
