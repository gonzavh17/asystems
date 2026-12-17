// QA captures for Structure. Usage: node review/structure/shots.mjs <route> <outdir> [port]
import {chromium} from 'playwright'
const [route='studio',out='review/structure/after',port='4322']=process.argv.slice(2)
const b=await chromium.launch({args:process.env.GL==='soft'?['--enable-unsafe-swiftshader']:['--enable-gpu','--use-angle=vulkan']})
const sizes=[[1440,900],[390,844],[360,740],[768,1024],[1920,1080]]
for(const [width,height] of sizes){
 const p=await b.newPage({viewport:{width,height},hasTouch:width<800})
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>m.type()==='error'&&errors.push(m.text()))
 await p.goto(`http://localhost:${port}/${route}/`);await p.waitForTimeout(1500)
 const marks=await p.evaluate(()=>{const s=document.querySelector('#servicios'),r=document.querySelector('#proceso');return {s:s.offsetTop,r:r.getBoundingClientRect().top+scrollY}})
 const stops={hero:0,flow:marks.s,mid:marks.s+(marks.r-marks.s)*.35,late:marks.s+(marks.r-marks.s)*.7,structure:marks.r}
 for(const [name,y] of Object.entries(stops)){
  await p.evaluate(y=>scrollTo({top:y,behavior:'instant'}),y);await p.waitForTimeout(900)
  await p.screenshot({path:`${out}/${width}-${name}.jpg`,quality:80})
 }
 console.log(width,height,JSON.stringify(marks),errors.length?errors:'no errors')
 await p.close()
}
await b.close()
