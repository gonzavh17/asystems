import {chromium} from 'playwright'
const b=await chromium.launch({args:['--disable-webgl']})
for(const id of ['core','flow','bloom']){
const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true})
await p.goto('http://localhost:4321/'+id+'/')
await p.evaluate(()=>document.fonts.ready)
console.log(id,await p.evaluate(()=>[performance.getEntriesByType('resource').reduce((s,r)=>s+r.transferSize,0)+performance.getEntriesByType('navigation')[0].transferSize,performance.getEntriesByType('navigation')[0].loadEventEnd,document.querySelector('.actions').scrollWidth]))
await p.close()
}
await b.close()
