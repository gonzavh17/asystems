import './contact'
const buttons=document.querySelectorAll<HTMLButtonElement>('.options button')
const query=matchMedia('(prefers-reduced-motion: reduce)')
const journey=document.querySelector<HTMLElement>('.journey')!
let selected=0
let scene:ReturnType<typeof import('./pre-spatial').mount>|undefined
function select(i:number){
 selected=i
 buttons.forEach((button,k)=>{
 button.setAttribute('aria-pressed',String(i===k))
 document.getElementById('desc'+k)!.hidden=i!==k
 })
 scene?.choose(i)
}
buttons.forEach((b,i)=>{
 b.onclick=()=>select(i)
 b.onfocus=()=>{
  const section=document.getElementById('servicios')!
  if(b.matches(':focus-visible')&&section.getBoundingClientRect().top>innerHeight*.12)
   section.scrollIntoView({behavior:'instant'})
  select(i)
 }
 b.onpointerenter=e=>{if(e.pointerType==='mouse')select(i)}
 b.onkeydown=e=>{
 if(['ArrowUp','ArrowDown'].includes(e.key)){
 e.preventDefault()
 buttons[(i+(e.key==='ArrowUp'?4:1))%5].focus()
 }
 }
})
async function start(){
 scene?.dispose();scene=undefined
 journey.classList.toggle('static',query.matches||navigator.hardwareConcurrency<=2)
 if(journey.classList.contains('static'))return
 try{
 const {mount}=await import('./pre-spatial')
 if(!query.matches&&!scene){scene=mount(journey);scene.choose(selected)}
 }catch{journey.classList.remove('enhanced');journey.classList.add('static')}
}
query.onchange=start
addEventListener('pagehide',e=>{if(!e.persisted)scene?.dispose()})
start()
document.querySelectorAll<HTMLElement>('nav a,.actions .primary').forEach(link=>{
 link.onpointermove=e=>{
 if(query.matches||e.pointerType!=='mouse')return
 const box=link.getBoundingClientRect()
 const x=e.clientX-box.left,y=e.clientY-box.top
 link.style.setProperty('--origin',x+'px')
 link.style.setProperty('--mx',(x-box.width/2)*.038+'px')
 link.style.setProperty('--my',(y-box.height/2)*.095+'px')
 }
 link.onpointerleave=()=>{link.style.removeProperty('--mx');link.style.removeProperty('--my')}
})
// Browser scroll restoration runs after deferred modules during a reload.
addEventListener('pageshow',event=>{
 if(event.persisted||location.hash!=='#servicios')return
 requestAnimationFrame(()=>{
  if(scrollY<2)document.getElementById('servicios')!.scrollIntoView({behavior:'instant'})
 })
})
