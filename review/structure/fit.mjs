import {chromium} from 'playwright'
const b=await chromium.launch()
for(const [w,h] of [[1920,1080],[1440,900],[1280,720],[1366,768],[768,1024],[390,844],[360,740],[360,640]]){
 const p=await b.newPage({viewport:{width:w,height:h}})
 await p.goto('http://localhost:4322/studio/');await p.waitForTimeout(300)
 console.log(w,h,JSON.stringify(await p.evaluate(()=>{const s=document.querySelector('#proceso'),m=s.querySelector('.method');return {section:s.offsetHeight,scroll:s.scrollHeight,method:m.offsetHeight,vh:innerHeight}})))
 await p.close()
}
await b.close()
