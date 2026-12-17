// Records wheel scrolling through Services → Structure and back, plus stage switching.
// Output: review/structure/video/<w>.webm (QA only, never shipped).
import {chromium} from 'playwright'
const b=await chromium.launch({args:['--enable-gpu','--use-angle=vulkan']})
for(const [w,h] of [[1440,900],[390,844]]){
 const ctx=await b.newContext({viewport:{width:w,height:h},recordVideo:{dir:'review/structure/video',size:{width:w,height:h}}})
 const p=await ctx.newPage()
 await p.goto('http://localhost:4321/');await p.waitForSelector('.enhanced');await p.waitForTimeout(800)
 await p.evaluate(()=>scrollTo({top:document.querySelector('#servicios').offsetTop-200,behavior:'instant'}))
 await p.mouse.move(w*.6,h*.5);await p.waitForTimeout(600)
 for(let i=0;i<70;i++){await p.mouse.wheel(0,22);await p.waitForTimeout(16)}
 await p.waitForTimeout(900)
 const btn=await p.locator('.stages button').evaluateAll(els=>els.map(e=>{const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}))
 for(const i of [1,2,3,4,2,0]){
  if(w<800)await p.mouse.click(...btn[i]);else await p.mouse.move(...btn[i],{steps:8})
  await p.waitForTimeout(700)
 }
 const hit=await p.locator('.forge-hit').boundingBox()
 await p.mouse.move(hit.x+hit.width*.35,hit.y+hit.height*.55);await p.mouse.down()
 for(let i=0;i<20;i++){await p.mouse.move(hit.x+hit.width*.35+i*12,hit.y+hit.height*.55);await p.waitForTimeout(16)}
 await p.mouse.up();await p.waitForTimeout(1200)
 for(let i=0;i<70;i++){await p.mouse.wheel(0,-22);await p.waitForTimeout(16)}
 await p.waitForTimeout(900)
 const v=p.video();await ctx.close()
 console.log(w,await v.path())
}
await b.close()
