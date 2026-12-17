import './contact'
const buttons=document.querySelectorAll<HTMLButtonElement>('.options button')
const query=matchMedia('(prefers-reduced-motion: reduce)')
const journey=document.querySelector<HTMLElement>('.journey')!
let selected=0
let scene:ReturnType<typeof import('./transition').mount>|undefined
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
// Cómo trabajamos: one stage open at a time, mirrored by a layer of the sculpture.
const stages=[...document.querySelectorAll<HTMLButtonElement>('.stages button')]
const slabs=document.querySelectorAll('.monolith .slab')
let stage=0
function showStage(i:number){
 stage=i
 stages.forEach((button,k)=>{
  button.setAttribute('aria-pressed',String(i===k))
  document.getElementById('step'+k)!.hidden=i!==k
 })
 slabs.forEach(slab=>slab.classList.toggle('active',Number((slab as HTMLElement).dataset.layer)===i))
 scene?.stage(i)
 journey.dispatchEvent(new CustomEvent('asystems:selected',{detail:i}))
}
stages.forEach((b,i)=>{
 b.onclick=()=>showStage(i)
 b.onfocus=()=>showStage(i)
 b.onpointerenter=e=>{if(e.pointerType==="mouse")showStage(i)}
 b.onkeydown=e=>{
  const step={ArrowUp:-1,ArrowLeft:-1,ArrowDown:1,ArrowRight:1}[e.key]
  if(step){e.preventDefault();stages[(i+step+5)%5].focus()}
  else if(e.key==='Home'||e.key==='End'){e.preventDefault();stages[e.key==='Home'?0:4].focus()}
 }
})
journey.addEventListener("asystems:stage",e=>showStage((e as CustomEvent<number>).detail))
showStage(0)
// The journey background keeps the proportions it had before Structure joined it.
const chapter=()=>{
 const services=document.getElementById('servicios')!
 journey.style.setProperty('--chapter',services.offsetTop+services.offsetHeight+'px')
}
new ResizeObserver(chapter).observe(journey)
async function start(){
 scene?.dispose();scene=undefined
 journey.classList.toggle('static',query.matches||navigator.hardwareConcurrency<=2)
 if(journey.classList.contains('static'))return
 try{
 const {mount}=await import('./transition')
 if(!query.matches&&!scene){scene=mount(journey);scene.choose(selected);scene.stage(stage)}
 }catch{journey.classList.remove('enhanced');journey.classList.add('static')}
}
query.onchange=start
addEventListener('pagehide',e=>{if(!e.persisted)scene?.dispose()})
start()
// Tuning panel: development only, and only on request (?panel), so it never shows by default.
if(import.meta.env.DEV&&new URLSearchParams(location.search).has('panel'))import('./spatial-panel').then(panel=>panel.install())
// Browser scroll restoration runs after deferred modules during a reload.
addEventListener('pageshow',event=>{
 if(event.persisted||location.hash!=='#servicios')return
 requestAnimationFrame(()=>{
  if(scrollY<2)document.getElementById('servicios')!.scrollIntoView({behavior:'instant'})
 })
})
