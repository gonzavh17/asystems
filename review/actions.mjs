import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const errors=[]
for(const webgl of [true,false]){
const b=await chromium.launch({args:[webgl?'--enable-unsafe-swiftshader':'--disable-webgl']})
for(const width of [390,1440]){
for(const id of ['core','flow','bloom']){
const p=await b.newPage({viewport:{width,height:width===390?844:900},hasTouch:true,permissions:['clipboard-read','clipboard-write']})
p.on('pageerror',e=>errors.push(e.message))
p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
p.on('request',r=>{if(!r.url().startsWith('http://localhost'))errors.push(r.url())})
p.setDefaultTimeout(6000)
await p.goto('http://localhost:4321/'+id+'/')
await p.evaluate(()=>document.fonts.ready)
if(webgl)await p.waitForSelector('.stage.live')
else assert(await p.locator('.stage svg').isVisible())
const file='review/'+id+width
if(webgl){
console.log(id,width,await p.evaluate(()=>[performance.getEntriesByType('resource').reduce((s,r)=>s+r.transferSize,0)+performance.getEntriesByType('navigation')[0].transferSize,performance.getEntriesByType('navigation')[0].loadEventEnd]))
await p.mouse.move(200,300)
await p.mouse.wheel(0,345)
await p.waitForTimeout(430)
await p.screenshot({path:file+'-scroll.png'})
await p.screenshot({path:file+'-full.png',fullPage:true})
}
await p.emulateMedia({reducedMotion:'reduce'})
await p.evaluate(()=>window.scrollTo(0,0))
await p.locator('.actions a').tap()
await p.locator('summary').last().tap()
assert(await p.locator('details').last().evaluate(e=>e.open))
assert.equal(await p.locator('.hero').evaluate(e=>e.style.getPropertyValue('--p')),'0')
await p.locator('#contacto button').focus()
await p.keyboard.press('Enter')
await p.locator('#copy').click()
await p.getByText(/Consulta copiada/).waitFor()
assert.match(await p.locator('aside').innerText(),/copiada/)
await p.keyboard.press('Escape')
assert(await p.locator('dialog').isHidden())
await p.locator('footer a').last().click()
if(width===390)await p.locator('#toggle').tap()
await p.locator('nav a').nth(1).click()
assert(p.url().endsWith('#proceso'))
if(id==='bloom'){await p.locator('.steps button').last().click();assert.match(await p.locator('output').innerText(),/02/)}
await p.close()
}}
await b.close()
}
console.log(errors)
assert.equal(errors.length,0)
