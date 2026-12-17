// Transition sweep: N frames from Services to Structure. Usage: node review/structure/sweep.mjs <width> <height> [route] [frames]
import {chromium} from 'playwright'
const [w=1440,h=900,route='studio',n=8]=process.argv.slice(2)
const b=await chromium.launch({args:process.env.GL==='soft'?['--enable-unsafe-swiftshader']:['--enable-gpu','--use-angle=vulkan']})
const p=await b.newPage({viewport:{width:+w,height:+h}})
const errors=[];p.on('pageerror',e=>errors.push(e.message))
await p.goto(`http://localhost:${process.env.PORT||4322}/${route}/`);await p.waitForTimeout(1500)
const [s,r]=await p.evaluate(()=>[document.querySelector('#servicios').offsetTop,document.querySelector('#proceso').getBoundingClientRect().top+scrollY])
for(let i=0;i<=n;i++){
 await p.evaluate(y=>scrollTo({top:y,behavior:'instant'}),s+(r-s)*i/n);await p.waitForTimeout(700)
 await p.screenshot({path:`review/structure/sweep/${w}-${i}.jpg`,quality:70})
}
console.log(errors.length?errors.slice(0,2):'no errors');await b.close()
