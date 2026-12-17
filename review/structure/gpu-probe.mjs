import {chromium} from 'playwright'
for(const args of [[],['--enable-gpu','--use-angle=vulkan'],['--use-gl=egl'],['--enable-gpu','--ignore-gpu-blocklist','--use-angle=gl-egl']]){
 try{
 const b=await chromium.launch({args,headless:true})
 const p=await b.newPage()
 const r=await p.evaluate(()=>{const g=document.createElement('canvas').getContext('webgl2');const d=g.getExtension('WEBGL_debug_renderer_info');return g.getParameter(d.UNMASKED_RENDERER_WEBGL)})
 console.log(JSON.stringify(args),r);await b.close()
 }catch(e){console.log(JSON.stringify(args),'fail',e.message.slice(0,80))}
}
