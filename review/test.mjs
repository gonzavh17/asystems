import {chromium} from 'playwright'
const b=await chromium.launch({args:['--enable-unsafe-swiftshader']})
for(const [width,height] of [[390,844],[1440,900],[360,800],[430,932],[768,1024],[1280,720],[1920,1080]]){
const p=await b.newPage({viewport:{width,height},hasTouch:true})
p.on('pageerror',console.error)
p.on('console',m=>{if(m.type()==='error')console.log(m.text())})
p.on('request',r=>{if(!r.url().startsWith('http://localhost'))console.log(r.url())})
for(const id of ['core','flow','bloom']){
await p.goto('http://localhost:4321/'+id+'/')
await p.evaluate(()=>document.fonts.ready)
await p.waitForSelector('.stage.live',{timeout:7000})
await p.screenshot({path:'review/'+id+width+'.png'})
console.log(id,width,await p.evaluate(()=>[document.body.scrollWidth,document.querySelector('.primary').getBoundingClientRect().bottom,performance.getEntriesByType('resource').reduce((s,r)=>s+r.transferSize,0)+performance.getEntriesByType('navigation')[0].transferSize,performance.getEntriesByType('navigation')[0].loadEventEnd]))
}
await p.close()}
await b.close()
