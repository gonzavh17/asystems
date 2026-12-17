import {chromium} from 'playwright'
const b=await chromium.launch({args:['--enable-unsafe-swiftshader']})
const dir='review/studio/'
for(const [width,height] of [[390,844],[1152,720]]){
const size={width,height}
const p=await b.newPage({viewport:size,recordVideo:{dir,size}})
await p.goto('http://localhost:4321/')
await p.waitForSelector('.enhanced')
await p.waitForTimeout(420)
await p.evaluate(async()=>{
const end=document.querySelector('#servicios').offsetTop
const play=async(reverse,duration)=>new Promise(resolve=>{
const start=performance.now()
function next(now){
const t=Math.min(1,(now-start)/duration)
scrollTo({top:end*(reverse?1-t:t),behavior:'instant'})
if(t<1)requestAnimationFrame(next);else resolve()
}
requestAnimationFrame(next)
})
await play(false,5300)
await new Promise(r=>setTimeout(r,500))
document.querySelectorAll('.options button')[2].click()
await new Promise(r=>setTimeout(r,1200))
await play(true,3200)
})
await p.waitForTimeout(450)
const v=p.video();await p.close();await v.saveAs(dir+width+'.webm');await v.delete()
}
await b.close()
