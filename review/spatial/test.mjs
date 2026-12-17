import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({args:['--enable-unsafe-swiftshader']})
const errors=[]
const url='http://localhost:4322/studio/?panel'
const dir='review/spatial/'
for(const [width,height] of [[1440,900],[390,844],[1920,1000],[360,800],[430,932],[768,1024],[1280,720],[1920,1080]]){
const p=await b.newPage({viewport:{width,height},hasTouch:width<900})
p.setDefaultTimeout(8000)
p.on('pageerror',e=>{errors.push(e.message);console.log(e)})
p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,300))})
await p.goto(url)
await p.waitForSelector('.enhanced')
await p.evaluate(()=>document.fonts.ready)
const snap=async name=>{await p.waitForTimeout(430);await p.screenshot({path:dir+width+'x'+height+'-'+name+'.png'})}
const jump=async fraction=>p.evaluate(f=>scrollTo({top:document.querySelector('#servicios').offsetTop*f,behavior:'instant'}),fraction)
if(width===1440){
 const panel=p.locator('#spatial-dev')
 await panel.locator('summary').click()
 await snap('panel')
 const select=panel.locator('select')
 for(const name of ['Subtle','Balanced','Immersive'])await select.selectOption(name)
 await panel.locator('input[type=text]').fill('Prueba de cámara')
 await panel.locator('#save').click()
 const download=p.waitForEvent('download')
 await panel.locator('#export').click()
 const file=await download
 await file.saveAs(dir+'export.json')
 await panel.locator('#reset').click()
 assert.equal(await select.inputValue(),'Balanced')
 await panel.locator('input[type=checkbox]').uncheck()
 assert(await p.locator('body[data-still]').count())
 await panel.locator('input[type=checkbox]').check()
 await p.reload();await p.waitForSelector('.enhanced')
 await panel.locator('summary').click()
 await select.selectOption('Prueba de cámara')
 await panel.locator('summary').click()
}
await p.waitForTimeout(1050)
const position=()=>p.evaluate(()=>Array.from(document.querySelectorAll('header a,header button,.actions a,.actions button,.options button')).map(e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]}))
const before=await position()
await p.mouse.move(width*.96,height*.16)
await snap('core')
assert.deepEqual(await position(),before)
const end=await p.locator('#servicios').evaluate(e=>e.offsetTop)
console.log(width,height,end,await p.evaluate(()=>[document.body.scrollWidth,document.querySelector('.actions a').getBoundingClientRect().right]))
if(width===1440||width===390){
 for(const i of [.15,.35,.55,.73,.84,.93]){await jump(i);await snap(String(i))}
}
await jump(1)
await p.waitForTimeout(600)
const services=await position()
if(width<900)await p.locator('.options button').nth(3).tap();else await p.locator('.options button').nth(3).hover()
await snap('flow')
assert.deepEqual(await position(),services)
await jump(1.17)
await snap('exit')
await p.close()
}
await b.close()
console.log('errors',errors)
