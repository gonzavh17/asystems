import {material} from './optics'
import {WebGLRenderer, Scene, PerspectiveCamera, Mesh, Group, Vector2, LatheGeometry, SphereGeometry, PlaneGeometry, BufferGeometry} from 'three'

export function mount(stage:HTMLElement,motion:MediaQueryList){
 const id=document.body.className,flow=id==='flow',bloom=id==='bloom'
 const renderer=new WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'})
 const canvas=renderer.domElement
 stage.append(canvas)
 const scene=new Scene(),root=new Group(),cam=new PerspectiveCamera(32,1,.1,80)
 scene.add(root)
 const mats=Array.from({length:5},(_,i)=>material(i))
 const shapes=new Set<BufferGeometry>()
 function mesh(g:BufferGeometry,kind:number,parent=root){
  shapes.add(g);const m=new Mesh(g,mats[kind]);parent.add(m);return m
 }
 const parts:Group[]=[]
 const mobile=()=>innerWidth<800
 let morph=(p:number)=>{}
 if(flow){
 const g=new PlaneGeometry(1,1,mobile()?155:240,24)
 const {position,uv}=g.attributes
 mesh(g,3).frustumCulled=false
 morph=p=>{
 const aspect=cam.aspect
 for(let i=0;i<position.count;i++){
 const t=uv.getX(i),w=uv.getY(i)-.5
 const phase=t*7.5-.87+p*1.7
 const twist=t*8+p*2.4
 position.setXYZ(i,(t-.5)*6.8*aspect+Math.sin(phase)*.42+w*Math.sin(twist)*.84,
 Math.sin(phase)*(mobile()?1.34:.90)+.25*Math.cos(phase*2)+w*(mobile()?2.24:1.73)*Math.cos(twist),.7*Math.cos(phase)+w*1.4*Math.sin(twist))
 }
 position.needsUpdate=true;g.computeVertexNormals()
 }
 }else if(bloom){
 const g=new PlaneGeometry(1,1,24,42)
 const {position,uv}=g.attributes
 for(let i=0;i<position.count;i++){
 const u=uv.getX(i)*2-1,t=uv.getY(i)
 const w=Math.pow(Math.sin(t*Math.PI),.54)*(.36+.46*t)
 position.setXYZ(i,u*w,.22+t*2.05,.15+.7*Math.sin(t*Math.PI)-.25*t+.29*u*u*w+.45*u*t)
 }
 g.computeVertexNormals()
 for(let i=0;i<18;i++){
 const pivot=new Group(),leaf=new Group()
 pivot.rotation.z=i*Math.PI/9;root.add(pivot);pivot.add(leaf);parts.push(leaf)
 mesh(g,4,leaf)
 if(i%2){leaf.scale.setScalar(.78);leaf.position.z=.16}
 }
 mesh(new SphereGeometry(.48,64,40),1).position.z=.68
 morph=p=>parts.forEach((leaf,i)=>{
 const q=Math.max(0,Math.min(1,p*1.65-i*.031))
 leaf.rotation.x=(i%2?.46:.14)-q*.69
 leaf.rotation.y=.28+q*.82
 leaf.rotation.z=q*.45
 })
 }else{
 mesh(new SphereGeometry(.86,80,48),1)
 for(const sign of [-1,1]){
 const shell=new Group();root.add(shell);parts.push(shell)
 shell.rotation.x=sign<0?Math.PI:0
 function ring(r:number,h:number,y:number,k:number,round:number){
 const path=[]
 for(let i=0;i<=96;i++){
 const a=i*Math.PI/48
 const smooth=(n:number)=>Math.sign(n)*Math.pow(Math.abs(n),round)
 path.push(new Vector2(r+.32*smooth(Math.cos(a)),y+h*smooth(Math.sin(a))))
 }
 mesh(new LatheGeometry(path,128),k,shell)
 }
 ring(1.33,.31,.48,0,.56);ring(1.32,.084,.07,2,.45)
 ring(1.26,.029,-.065,1,.44);ring(1.22,.062,-.19,2,.6)
 }
 morph=p=>parts.forEach((s,i)=>{s.position.y=(i?1:-1)*(.64+.64*p);s.rotation.z=(i?1:-1)*.31*p})
 }
 let active=true,frame=0,px=0,py=0
 const draw=()=>{
 frame=0;if(!active||document.hidden)return
 const p=motion.matches?0:Math.min(1,scrollY/stage.parentElement!.offsetHeight)
 const x=motion.matches?0:px,y=motion.matches?0:py
 cam.position.z=flow?9:bloom?8.75:mobile()?8.8:8.45
 root.rotation.set(flow?0:bloom?.13+y:.42+y+p*.55,x,flow?0:bloom?p*.6:-.52+p*.8)
 morph(p);renderer.render(scene,cam);stage.classList.add('live')
 }
 const update=()=>{if(!frame&&active&&!document.hidden)frame=requestAnimationFrame(draw)}
 function size(){
 const w=stage.clientWidth,h=stage.clientHeight
 renderer.setPixelRatio(Math.min(devicePixelRatio,mobile()?1.65:1.45,Math.sqrt(1550000/(w*h))))
 renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();update()
 }
 const pointer=(e:PointerEvent)=>{if(e.pointerType==='mouse'&&!motion.matches&&active){px=(e.clientX/innerWidth-.5)*.26;py=(e.clientY/innerHeight-.5)*.22;update()}}
 const watch=new IntersectionObserver(([e])=>{active=e.isIntersecting;update()})
 watch.observe(stage)
 const resize=new ResizeObserver(size);resize.observe(stage)
 const events=new AbortController(),opts={signal:events.signal,passive:true}
 addEventListener('scroll',update,opts);addEventListener('pointermove',pointer,opts)
 document.addEventListener('visibilitychange',update,opts);motion.addEventListener('change',update,opts)
 canvas.addEventListener('webglcontextlost',()=>stage.classList.remove('live'),opts)
 canvas.addEventListener('webglcontextrestored',update,opts)
 addEventListener('pagehide',e=>{
 if(e.persisted)return
 events.abort();watch.disconnect();resize.disconnect();cancelAnimationFrame(frame)
 shapes.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());renderer.dispose();canvas.remove()
 },opts)
 size()
}
