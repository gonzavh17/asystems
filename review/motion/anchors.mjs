import {chromium} from 'playwright'
const b=await chromium.launch({args:['--enable-unsafe-swiftshader']})
for(const width of [390,1440]){
const p=await b.newPage({viewport:{width,height:width===390?844:900}})
const url='http://localhost:4321/'
await p.goto(url)
await p.waitForSelector('.enhanced')
await p.goto(url+'#servicios')
await p.reload()
await p.waitForSelector('.enhanced')
await p.waitForTimeout(500)
console.log(width,p.url(),await p.evaluate(()=>[scrollY,document.querySelector('#servicios').getBoundingClientRect().top]))
await p.close()}
await b.close()
