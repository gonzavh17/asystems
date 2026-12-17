import {chromium} from 'playwright'
const b=await chromium.launch({args:['--enable-unsafe-swiftshader']})
for(const id of process.argv.slice(2)){
 const p=await b.newPage({viewport:{width:1200,height:750},ignoreHTTPSErrors:true})
 p.on('pageerror',e=>console.log(e.message))
 p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,140))})
 await p.goto(id==='ref'?'https://threejs-journey.com/resources/codrops/threejs-scroll-based-animation/':'http://localhost:4321/'+(id==='flow'?'#servicios':''),{waitUntil:'domcontentloaded',timeout:40000})
 await p.waitForTimeout(1800)
 console.log(id,await p.title(),await p.locator('canvas').count())
 const snap=async n=>p.screenshot({path:'review/journey/'+id+n+'.jpg',quality:88})
 const point=async(x,y)=>p.mouse.move(600+x*550,375+y*340)
 for(const [n,x,y] of [['center',0,0],['left',-1,0],['right',1,0],['top',0,-1],['bottom',0,1],['diag',1,-1]]){
 await point(0,0);await p.waitForTimeout(550);await point(x,y);await p.waitForTimeout(740);await snap(n)
 }
 for(let i=0;i<40;i++){await point(Math.cos(i*.157),Math.sin(i*.157));await p.waitForTimeout(35)}
 await snap('circle')
 for(let i=0;i<8;i++)await point(i%2?1:-1,i%2?1:-1)
 await snap('fast');await p.mouse.move(-5,-5);await p.waitForTimeout(1050);await snap('leave')
 await p.close()
}
await b.close()
