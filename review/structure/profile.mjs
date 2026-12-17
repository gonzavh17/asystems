// Frame intervals (requestAnimationFrame) on the hardware GPU. Usage: node review/structure/profile.mjs [port]
import {chromium} from 'playwright'
const port=process.argv[2]||'4321'
const b=await chromium.launch({args:['--enable-gpu','--use-angle=vulkan']})
const stats=a=>{a=a.slice().sort((x,y)=>x-y);const q=f=>a[Math.min(a.length-1,Math.floor(a.length*f))];return `n=${a.length} median=${q(.5).toFixed(1)} p95=${q(.95).toFixed(1)} max=${a[a.length-1].toFixed(1)} >25ms=${a.filter(x=>x>25).length}`}
for(const dpr of [1,2]){
for(const route of (port==='4321'?['']:['studio-flow','studio'])){
 const p=await b.newPage({viewport:{width:1440,height:900},deviceScaleFactor:dpr})
 await p.goto(`http://localhost:${port}/${route}${route?'/':''}`);await p.waitForSelector('.enhanced');await p.waitForTimeout(1500)
 const sample=async(fn,steps)=>p.evaluate(async([fn,steps])=>{
  const s=document.querySelector('#servicios').offsetTop,r=document.querySelector('#proceso').getBoundingClientRect().top+scrollY
  const out=[];let last=performance.now()
  for(let i=0;i<steps;i++){
   eval(fn)
   await new Promise(res=>requestAnimationFrame(()=>{const n=performance.now();out.push(n-last);last=n;res()}))
  }
  return out.slice(2)
 },[fn,steps])
 const flow=await sample('scrollTo(0,s*i/90)',90)
 const transition=await sample('scrollTo(0,s+(r-s)*i/90)',90)
 const idle=await sample('0',90)
 let line=`${route} dpr${dpr} | flow ${stats(flow)} | transition ${route!=='studio-flow'?stats(transition):'(n/a: baseline unpins)'} | idle ${stats(idle)}`
 if(route!=='studio-flow'){
  const btn=await p.locator('.stages button').evaluateAll(els=>els.map(e=>{const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}))
  const t0=Date.now();const frames=p.evaluate(()=>new Promise(res=>{const o=[];let l=performance.now();const f=()=>{const n=performance.now();o.push(n-l);l=n;o.length<120?requestAnimationFrame(f):res(o.slice(2))};requestAnimationFrame(f)}))
  for(let i=0;i<30;i++){await p.mouse.move(...btn[i%5]);await p.waitForTimeout(30)}
  line+=` | switching ${stats(await frames)}`
 }
 console.log(line);await p.close()
}}
await b.close()
