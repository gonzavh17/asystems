// Deterministic frames (ambient motion off through the dev toggle).
// Usage: node review/ring/frame.mjs <w> <h> <outprefix> <stop>... where stop is
// "p" (process top), "end" (page end) or a fraction 0-1 between the two.
import {chromium} from 'playwright'
const [w,h,out,...stops]=process.argv.slice(2)
const b=await chromium.launch({args:['--enable-gpu','--use-angle=vulkan']})
const p=await b.newPage({viewport:{width:+w,height:+h}})
const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>m.type()==='error'&&errors.push(m.text()))
await p.goto(`http://localhost:${process.env.PORT||4322}/studio/?panel`);await p.waitForSelector('.enhanced');await p.waitForTimeout(1200)
await p.addStyleTag({content:'astro-dev-toolbar{display:none!important}'})
if(!process.env.LIVE){
 const panel=p.locator('#spatial-dev');await panel.locator('summary').click()
 await panel.locator('input[type=checkbox]').first().uncheck();await panel.locator('summary').click()
 await p.evaluate(()=>document.getElementById('spatial-dev').style.display='none')
}
for(const s of stops){
 await p.evaluate(s=>{const a=document.querySelector('#proceso').getBoundingClientRect().top+scrollY,e=document.documentElement.scrollHeight-innerHeight
  scrollTo({top:s==='p'?a:s==='end'?e:a+(e-a)*+s,behavior:'instant'})},s)
 await p.waitForTimeout(+(process.env.WAIT||900))
 await p.screenshot({path:`${out}-${s}.png`})
}
console.log(errors.length?errors.join('\n'):'no errors')
await b.close()
