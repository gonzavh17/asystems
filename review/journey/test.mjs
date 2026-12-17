import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {follow} from '../../src/spatial.ts'
for(const hz of [30,60,120]){
 const v={x:0,y:0}
 for(let i=0;i<hz;i++)follow(v,.5,-.5,1/hz,1)
 assert(Math.abs(v.x-.25*(1-Math.exp(-5)))<1e-10&&v.x===v.y)
 console.log(hz,v.x)
}
const b=await chromium.launch({args:['--enable-unsafe-swiftshader']})
for(const width of [1440,390,360]){
const height=width===1440?900:width===390?844:800
const p=await b.newPage({viewport:{width,height},hasTouch:width<500})
p.setDefaultTimeout(7000)
p.on('pageerror',console.error)
await p.goto('http://localhost:4321/?panel')
await p.waitForSelector('.enhanced')
await p.waitForTimeout(950)
assert.equal(await p.locator('#spatial-dev').count(),0)
const snap=async n=>{await p.waitForTimeout(600);await p.screenshot({path:'review/journey/'+width+n+'.jpg'})}
await snap('hero')
const pos=()=>p.evaluate(()=>[...document.querySelectorAll('h1,nav,.options button span,.actions a')].map(el=>el.getBoundingClientRect().x))
const initial=await pos()
await p.mouse.move(width-12,50);await snap('edge')
assert.deepEqual(await pos(),initial)
if(width<500){
 const session=await p.context().newCDPSession(p)
 for(const y of [660,620,550,470,360,0])await session.send('Input.dispatchTouchEvent',{type:y===660?'touchStart':y?'touchMove':'touchEnd',touchPoints:y?[{x:170,y}]:[]})
 await p.waitForTimeout(350);assert(await p.evaluate(()=>scrollY>0))
}
for(const t of [.5,1,.6,0,1]){
 await p.evaluate(t=>scrollTo({top:document.querySelector('#servicios').offsetTop*t,behavior:'instant'}),t)
 await snap('p'+t)
}
if(width<500)await p.locator('.options button').last().tap()
else await p.locator('.options button').last().focus()
await snap('chosen')
assert.deepEqual(await pos(),initial)
await p.locator('.explanation button').click()
assert(await p.locator('dialog').isVisible())
await p.keyboard.press('Escape')
await p.emulateMedia({reducedMotion:'reduce'})
await p.waitForSelector('.journey.static')
assert.equal(await p.locator('canvas').count(),0)
console.log(width,'ok');await p.close()
}
const p=await b.newPage()
await p.goto('http://localhost:4322/studio/?panel')
const panel=p.locator('#spatial-dev')
await panel.locator('summary').click()
const sel=panel.locator('select')
assert.equal(await sel.inputValue(),'Three.js Journey')
await sel.selectOption('Anterior (órbita)')
await sel.selectOption('Three.js Journey')
for(const id of ['objects','parallax'])await panel.locator('#'+id).uncheck()
await panel.locator('#reset').click()
assert(await panel.locator('#parallax').isChecked())
console.log('panel ok')
await b.close()
