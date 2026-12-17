import {settings,defaults,change,type Settings} from './spatial'

const ranges: [Exclude<keyof Settings,'enabled'|'parallax'|'objects'|'legacy'>,string,number,number,number][]=[
 ['horizontal','Amplitud X',0,1,.01],['vertical','Amplitud Y',0,1,.01],
 ['speed','Interpolación',1,14,.1],['scroll','Influencia en transición',0,1,.01],
 ['intensity','Intensidad global',0,1.6,.01],['travel','Recorrido de cámara',0,1.4,.01],
 ['rotation','Rotación (°)',0,4,.1],['stiffness','Rigidez',40,210,1],
 ['damping','Amortiguación',10,42,1],['sensitivity','Sensibilidad',.2,2,.05],
 ['light','Respuesta de luz',0,1.8,.05],['type','Texto (px)',0,72,.1],
 ['float','Flotación de Core',0,1.6,.05],['deformation','Deformación de Flow',0,1.6,.05],
 ['surface','Ondas al tocar',0,1.5,.05],['core','Intensidad de Core',0,1.5,.05],
 ['flow','Intensidad de Flow',0,1.5,.01],
 // Structure · Cómo trabajamos
 ['structure','Parallax de Structure',0,1.8,.05],['separation','Separación de capas',0,2,.05],
 ['magnet','Rigidez magnética',40,320,1],['friction','Amortiguación de capas',8,48,.5],
 ['hover','Flotación de capas',0,2,.05],['material','Cobalto interno',0,1.6,.05],
 ['framing','Encuadre (escala)',.6,1.3,.01],['timing','Duración de transición',.6,1.4,.01],
 ['reach','Intensidad de interacción',0,2,.05]
]
const builtins:Record<string,Settings>={
 'Escena completa':{...defaults},
 'Three.js Journey':{...defaults,type:0,horizontal:.5,vertical:.5,speed:5},
 'Anterior (órbita)':{...defaults,legacy:true,type:2.4,core:.7,flow:1},
 Subtle:{...defaults,intensity:.55,travel:.5,rotation:1,type:1.2,float:.65,surface:.65,damping:24},
 Balanced:{...defaults,legacy:true,type:2.4,core:.7,flow:1},
 Immersive:{...defaults,intensity:1.28,travel:1.07,rotation:2.6,core:.9,flow:1.12,light:1.15,type:64,surface:1.2,damping:22}
}
const key='asystems.spatial.v1'
export function install(){
 const host=document.createElement('div')
 host.id='spatial-dev'
 const ui=host.attachShadow({mode:'open'})
 ui.innerHTML=`<style>
 :host{position:fixed;right:14px;bottom:14px;z-index:500;font:500 14px Satoshi,Arial,sans-serif;color:#111318}
 :host([left]){left:14px;right:auto}
 details{background:#fff;border:1px solid #d2dbea;border-radius:16px;box-shadow:0 12px 42px #17244522}
 summary{padding:12px 18px;cursor:pointer;font-weight:700}
 section{padding:0 16px 12px;max-height:73svh;overflow:auto;width:min(300px,80vw)}
 label,div{display:flex;align-items:center;justify-content:space-between;gap:6px;margin:8px 0}
 input,button,select{font:inherit;min-width:0;accent-color:#304ffe}
 input[type=range]{width:90px;cursor:ew-resize}
 output{min-width:33px;text-align:right;font-variant-numeric:tabular-nums}
 button,select,input[type=text]{background:#f5f7fa;color:#111318;border:1px solid #d6ddeb;border-radius:8px;padding:8px}
 button{cursor:pointer}select,input[type=text]{flex:1}button:hover{color:#304ffe}
 footer{font-size:12px;color:#384e75}a{color:#2443db}
 h4{margin:16px 0 4px;font-size:13px;letter-spacing:.04em;text-transform:uppercase;color:#384e75}
 </style><details><summary>Movimiento</summary><section>
 <div><label>Movimiento adicional<input type="checkbox" checked></label><button id="dock" aria-label="Cambiar de lado" title="Cambiar de lado">⇄</button></div>
 <div><select aria-label="Preset"></select><button id="reset">Restablecer</button></div>
 <label>Parallax de cámara<input id="parallax" type="checkbox"></label>
 <label>Interacción con objetos<input id="objects" type="checkbox"></label>
 <main></main><div><input type="text" maxlength="42" placeholder="Nombre del ajuste" aria-label="Nombre del ajuste"><button id="save">Guardar</button></div>
 <div><a href="/studio-before/">Ver versión anterior</a><button id="export">Exportar JSON</button></div>
 <footer aria-live="polite"></footer></section></details>`
 document.body.append(host)
 const select=ui.querySelector('select')!,toggle=ui.querySelector('input')!
 const note=ui.querySelector('footer')!,name=ui.querySelector<HTMLInputElement>('input[type=text]')!
 const controls=new Map<string,HTMLInputElement>()
 const saved=new Map<string,Settings>()
 try{for(const [n,v] of JSON.parse(localStorage.getItem(key)||'[]'))saved.set(n,v)}catch{note.textContent='Guardado local no disponible.'}
 function options(){
 select.replaceChildren(new Option("Personalizado",""),...[...Object.keys(builtins),...saved.keys()].map(n=>new Option(n,n)))
 }
 ui.querySelector('#dock')!.addEventListener('click',()=>host.toggleAttribute('left'))
 function render(label=''){
 select.value=label
 toggle.checked=settings.enabled
 for(const key of ['parallax','objects'] as const){
  const box=ui.querySelector<HTMLInputElement>('#'+key)!
  box.checked=settings[key]
  box.onchange=()=>{settings[key]=box.checked;render()}
 }
 for(const [k] of ranges){
 const input=controls.get(k)!
 input.closest('label')!.style.display=(['travel','rotation','stiffness','damping'].includes(k)?!settings.legacy:['horizontal','vertical','speed','scroll'].includes(k)&&settings.legacy)?'none':'flex'
 input.value=String(settings[k]);input.nextElementSibling!.textContent=input.value
 }
 document.body.toggleAttribute('data-still',!settings.enabled)
 window.dispatchEvent(new Event(change))
 }
 for(const [k,title,min,max,step] of ranges){
 const label=document.createElement('label'),slider=document.createElement('input')
 const text=document.createElement('span');text.textContent=title;text.style.flex='1'
 Object.assign(slider,{type:'range',min,max,step})
 controls.set(k,slider)
 slider.oninput=()=>{settings[k]=slider.valueAsNumber;render()}
 label.append(text,slider,document.createElement('output'))
 if(k==='structure'){
  const title=document.createElement('h4');title.textContent='Structure'
  ui.querySelector('main')!.append(title)
 }
 ui.querySelector('main')!.append(label)
 }
 function load(n:string){
 const config=saved.get(n)??builtins[n]
 Object.assign(settings,defaults,config)
 render(n)
 }
 toggle.onchange=()=>{settings.enabled=toggle.checked;render(select.value)}
 select.onchange=()=>{if(select.value)load(select.value)}
 ui.querySelector('#reset')!.addEventListener('click',()=>{load('Escena completa');note.textContent='Valores iniciales restaurados.'})
 ui.querySelector('#save')!.addEventListener('click',()=>{
 const n=name.value.trim()
 if(!n||Object.hasOwn(builtins,n)){note.textContent='Elegí un nombre distinto a los iniciales.';return}
 saved.set(n,{...settings});options();select.value=n
 try{localStorage.setItem(key,JSON.stringify([...saved]));note.textContent='Guardado en este navegador.'}
 catch{note.textContent='Disponible solo durante esta sesión.'}
 })
 ui.querySelector('#export')!.addEventListener('click',()=>{
 const a=document.createElement('a')
 a.download='asystems-motion.json'
 a.href=URL.createObjectURL(new Blob([JSON.stringify(settings,null,2)],{type:'application/json'}))
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
 })
 options();render('Escena completa')
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)note.textContent='Movimiento reducido activo en el sistema.'
}
