import './contact'
document.querySelectorAll('details').forEach((d,i)=>d.ontoggle=()=>{
 if(d.open)document.body.style.setProperty('--choice',String(i))
})
const stage=document.querySelector<HTMLElement>('.stage')!
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const hero=document.querySelector<HTMLElement>('.hero')!
const render=()=>{hero.style.setProperty('--p',String(motion.matches?0:Math.min(1,scrollY/hero.offsetHeight)))}
addEventListener('scroll',render,{passive:true})
motion.onchange=render
render()
if(document.createElement('canvas').getContext('webgl2')){
 import('./scene').then(({mount})=>mount(stage,motion)).catch(()=>stage.classList.remove('live'))
}
const steps=document.querySelector('.steps')
if(steps){
 const items=[...document.querySelectorAll('li')]
 let current=0
 const select=(n:number)=>{
 current=(n+items.length)%items.length
 items.forEach((el,i)=>el.hidden=i!==current)
 steps.querySelector('output')!.value='0'+(current+1)+' / 05'
 }
 steps.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>select(current+(i?1:-1)))
 select(0)
}
