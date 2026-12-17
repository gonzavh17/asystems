// One frame of the settled sculpture. Usage: node review/structure/one.mjs <w> <h> <out> [stage]
import {chromium} from 'playwright'
const [w,h,out,stage]=process.argv.slice(2)
const b=await chromium.launch({args:process.env.GL==='soft'?['--enable-unsafe-swiftshader']:['--enable-gpu','--use-angle=vulkan']})
const p=await b.newPage({viewport:{width:+w,height:+h}})
p.on('pageerror',e=>console.log(e.message))
await p.goto(`http://localhost:${process.env.PORT||4322}/studio/`);await p.waitForTimeout(1200)
await p.evaluate(()=>scrollTo({top:document.querySelector('#proceso').getBoundingClientRect().top+scrollY,behavior:'instant'}))
await p.waitForTimeout(1200)
if(stage)await p.locator('.stages button').nth(+stage).click(),await p.waitForTimeout(1500)
await p.screenshot({path:out});await b.close()
