// Core and Flow against the frozen baseline route. Ambient motion is paused with the dev toggle
// so both routes render deterministic frames. Usage: node review/structure/regress.mjs
import {chromium} from 'playwright'
import {execFileSync} from 'node:child_process'
const b=await chromium.launch({args:['--enable-gpu','--use-angle=vulkan']})
const out='review/structure/regress/';execFileSync('mkdir',['-p',out])
for(const [w,h] of [[1440,900],[1920,1080],[768,1024],[390,844],[360,740]]){
 const row=[]
 for(const t of [0,.25,.5,.75,1]){
  const shots=[]
  for(const route of ['studio-flow','studio']){
   const p=await b.newPage({viewport:{width:w,height:h}})
   await p.goto('http://localhost:4322/'+route+'/?panel');await p.waitForSelector('.enhanced');await p.waitForTimeout(1400)
   await p.addStyleTag({content:'astro-dev-toolbar{display:none!important}'})
   const panel=p.locator('#spatial-dev');await panel.locator('summary').click()
   await panel.locator('input[type=checkbox]').first().uncheck();await panel.locator('summary').click()
   await p.evaluate(()=>document.getElementById('spatial-dev').style.display='none')
   await p.evaluate(t=>scrollTo({top:document.querySelector('#servicios').offsetTop*t,behavior:'instant'}),t)
   await p.waitForTimeout(700)
   const f=`${out}${route}-${w}-${t}.png`;await p.screenshot({path:f});shots.push(f);await p.close()
  }
  let rmse='?'
  try{execFileSync('magick',['compare','-metric','RMSE',...shots,'null:'],{stdio:'pipe'})}catch(e){rmse=String(e.stderr).split(' ')[1]}
  rmse=rmse==='?'?'(0)':rmse
  row.push(`p=${t} ${rmse}`)
 }
 console.log(w,h,row.join('  '))
}
await b.close()
