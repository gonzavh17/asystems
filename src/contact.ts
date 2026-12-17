const dialog=document.querySelector('dialog')!
const toggle=document.querySelector<HTMLButtonElement>('#toggle')!
const menu=(open:boolean)=>toggle.setAttribute('aria-expanded',String(open))
toggle.onclick=()=>menu(toggle.getAttribute('aria-expanded')!=='true')
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&toggle.getAttribute('aria-expanded')==='true'){menu(false);toggle.focus()}})
document.querySelectorAll('nav a').forEach(a=>a.addEventListener('click',()=>menu(false)))
document.querySelectorAll('.open').forEach(el=>el.addEventListener('click',()=>{menu(false);dialog.showModal()}))
document.querySelector('#close')!.addEventListener('click',()=>dialog.close())
const draft=document.querySelector('textarea')!
const mail=document.querySelector<HTMLAnchorElement>('#mail')
if(mail){const base=mail.href;mail.onclick=()=>{mail.href=base+'?body='+encodeURIComponent(draft.value)}}
document.querySelector('#copy')!.addEventListener('click',async()=>{
const status=dialog.querySelector('aside')!
try{await navigator.clipboard.writeText(draft.value);status.textContent='Consulta copiada. Pegala en tu correo para enviarla.'}
catch{draft.select();status.textContent='Copiá el texto seleccionado desde tu dispositivo.'}
})
