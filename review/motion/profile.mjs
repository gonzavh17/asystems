import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const dir='review/motion/'+process.argv[2],url='http://localhost:4321/'+process.argv[2]+'/'
const b=await chromium.launch({args:['--enable-unsafe-swiftshader']})
for(const [width,height] of [[390,844],[1440,900]]){
 const p=await b.newPage({viewport:{width,height},hasTouch:width<500})
 p.on('pageerror',console.error)
 await p.goto(url)
 await p.waitForSelector('.enhanced')
 await p.evaluate(()=>document.fonts.ready)
await p.waitForTimeout(1200)
 console.log(width,await p.evaluate(async()=>{
 const end=document.querySelector('#servicios').offsetTop
 const frames=[],frame=()=>new Promise(requestAnimationFrame)
 let last=await frame()
 for(let i=0;i<=42;i++){
 scrollTo({top:end*i/42,behavior:'instant'})
 const now=await frame();frames.push(now-last);last=now
 }
 frames.sort((a,b)=>a-b)
 return {meanFPS:Math.round(10000*43/frames.reduce((a,b)=>a+b))/10,median:frames[21],p95:frames[40],pixels:document.querySelector('canvas').width}
 }))
await p.close()} await b.close()
