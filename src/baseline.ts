import {WebGLRenderer,Scene,Group,Mesh,PerspectiveCamera,Vector2,LatheGeometry,PlaneGeometry,ShaderMaterial,DoubleSide,Vector4} from 'three'
import {material} from './optics'

const smooth=(lo:number,hi:number,p:number)=>{
 const t=Math.min(1,Math.max(0,(p-lo)/(hi-lo)))
 return t*t*(3-2*t)
}
// The same closed latitude loops describe a sphere and the thin elliptical
// sections of a twisted band. The two poles stretch beyond the viewport.
function cobalt(){
 return new ShaderMaterial({side:DoubleSide,uniforms:{
 morph:{value:0},span:{value:1},shape:{value:new Vector4()},phase:{value:0},light:{value:0}},
 vertexShader:`
 uniform float morph,span,phase;
 uniform vec4 shape;
 varying vec3 eye,n;
 varying float across;
 vec3 surface(vec2 t){
 float u=t.x*2.-1.,a=t.y*6.2831853;
 float m=morph;
 float r=cos(1.5707963*u);
 float h=cos(a),d=sin(a);
 float curve=shape.x*sin(u*shape.y+phase)+.08*sin(2.*u*shape.y+phase);
 float twist=shape.z*u+.48+phase*.35;
 float flatten=smoothstep(.15,.93,m);
 float radius=mix(.86*r,shape.w*pow(max(.00001,r),.18),flatten);
 float y=radius*h, z=radius*d*mix(1.,.045,m);
 float b=twist*m;
 return vec3(mix(.86,span,m)*mix(sin(u*1.5707963),u,flatten),
 y*cos(b)-z*sin(b)+curve*flatten,
 y*sin(b)+z*cos(b)+.18*cos(u*4.)*m);
 }
 void main(){
 vec2 t=uv;
 vec3 p=surface(t);
 vec2 e=vec2(.0005,0.);
 vec3 dx=surface(t+e)-surface(t-e),dy=surface(t+e.yx)-surface(t-e.yx);
 n=normalMatrix*normalize(cross(dx,dy));
 across=cos(t.y*6.2831853);
 vec4 v=modelViewMatrix*vec4(p,1.);
 eye=-v.xyz;gl_Position=projectionMatrix*v;
 }`,
 fragmentShader:`
 varying vec3 eye,n;
 varying float across;
 uniform float morph,light;
 void main(){
 vec3 N=normalize(n),V=normalize(eye);
 if(dot(N,V)<0.)N=-N;
 vec3 R=reflect(-V,N);
 float rim=pow(1.-max(dot(N,V),0.),2.7);
 float key=dot(N,normalize(vec3(-.52,.78,.42)))*.5+.5;
 float gloss=pow(max(0.,dot(R,normalize(vec3(-.52+light,.66,.55)))),16.);
 float strip=smoothstep(.89,1.,cos(R.x*8.+R.y*2.+light))*smoothstep(-.5,.56,R.y);
 vec3 ball=mix(vec3(.012,.024,.38),vec3(.18,.34,1.),key*key)+.73*gloss+.13*strip+rim*vec3(.31,.64,1.);
 float wave=.5+.5*cos(3.7*across+2.7*R.y+light);
 vec3 band=mix(vec3(.045,.13,.9),vec3(.82,.94,1.),.81*wave+.15*key);
 band+=.28*pow(wave,6.)+.08*strip+.045*pow(.5+.5*cos(across*185.),9.);
 band=mix(band,vec3(.95,.99,1.),smoothstep(.92,.998,abs(across)));
 gl_FragColor=vec4(mix(ball,band,smoothstep(.06,.96,morph)),1.);
 }`})
}
export function mount(journey:HTMLElement){
 const el=journey.querySelector<HTMLElement>('.viewport')!
 const shadow=el.querySelector<HTMLElement>('.shade')!
 const offer=journey.querySelector<HTMLElement>('.offer')!
 const services=journey.querySelector<HTMLElement>('#servicios')!
 const catalog=journey.querySelector<HTMLElement>('.catalog')!
 const narrow=innerWidth<=930
 const renderer=new WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'})
 const canvas=renderer.domElement
 const gl=renderer.getContext()
 const debug=gl.getExtension('WEBGL_debug_renderer_info')
 const software=debug&&/swiftshader|llvmpipe/i.test(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL))
 el.append(canvas)
 const scene=new Scene(),cam=new PerspectiveCamera(32,1,.1,60),shells=new Group()
 scene.add(shells)
 const paints=[material(0),material(1),material(2)]
 const rings:Mesh<LatheGeometry,ShaderMaterial>[]=[]
 for(const sign of [-1,1]){
 for(const [r,h,y,k,round] of [[1.33,.31,.48,0,.56],[1.32,.084,.07,2,.45],[1.26,.029,-.065,1,.44],[1.22,.062,-.19,2,.6]]){
 const points=[]
 const resolution=software?20:48
 for(let i=0;i<=resolution;i++){
 const a=i*2*Math.PI/resolution
 const soft=(x:number)=>Math.sign(x)*Math.pow(Math.abs(x),round)
 points.push(new Vector2(r+.32*soft(Math.cos(a)),h*soft(Math.sin(a))))
 }
 const ring=new Mesh(new LatheGeometry(points,software?60:narrow?80:128),paints[k])
 ring.userData={sign,y};shells.add(ring);rings.push(ring)
 }}
 const shader=cobalt(),u=shader.uniforms
 const core=new Mesh(new PlaneGeometry(1,1,software?76:narrow?112:192,software?32:narrow?40:64),shader)
 core.frustumCulled=false;scene.add(core)
 // Amplitude, spatial frequency, twist and semi-width.
 const profiles=[new Vector4(.32,5,4.1,.33),new Vector4(.23,7.3,-4,.42),new Vector4(.39,3.8,5.7,.27),new Vector4(.18,9,6.3,.34),new Vector4(.32,6.6,-6.8,.38)]
 u.shape.value.copy(profiles[0])
 let index=0,phase=0,x=0,y=0,tx=0,ty=0,frame=0,last=0,visible=true
 let w=0,h=0,end=1,phone=false,rest=0,p=0,quality=1,slow=0
 const opts=new AbortController(),events={signal:opts.signal,passive:true}
 function request(){if(visible&&!document.hidden&&!frame)frame=requestAnimationFrame(draw)}
 function scroll(){
 p=Math.min(1,Math.max(0,scrollY/end))
 const fade=smooth(0,phone?.31:.25,p)
 offer.style.opacity=String(1-fade)
 offer.style.transform='translateY('+(-fade*50)+'px)'
 catalog.style.opacity=String(smooth(.79,.975,p))
 shadow.style.opacity=String(1-smooth(.03,.31,p))
 el.style.setProperty('--light',(78-28*smooth(0,.33,p))+'%')
 request()
 }
 function resize(){
 w=el.clientWidth;h=el.clientHeight;phone=w<=930&&h>520
 end=services.offsetTop
 const bottom=offer.getBoundingClientRect().bottom+scrollY+50*smooth(0,phone?.31:.25,p)
 rest=phone?Math.min(.82,(bottom/h+1)*.5):.515
 quality=Math.min(devicePixelRatio,phone?1.65:1.35,Math.sqrt((software?420000:1800000)/(w*h)))
 renderer.setPixelRatio(quality);renderer.setSize(w,h,false)
 scroll()
 }
 function draw(time:number){
 frame=0
 if(!visible||document.hidden)return
 const dt=Math.min(100,time-last),idle=1-smooth(0,.24,p)
 if(idle===1&&dt<30&&!software){request();return}
 if(dt>55&&dt<100&&++slow===8&&quality>.8){quality*=.78;renderer.setPixelRatio(quality)}
 last=time
 const ease=1-Math.exp(-dt/145)
 x+=(tx-x)*ease;y+=(ty-y)*ease
 phase+=(index*1.23-phase)*ease
 u.shape.value.lerp(profiles[index],ease)
 const center=smooth(.035,.37,p),split=smooth(.22,.65,p),m=smooth(.425,.845,p),reveal=smooth(.69,1,p)
 const clock=software?0:time*.00065,drift=idle*Math.sin(clock)
 const scale=phone?Math.min(w/h*1.14,(1-rest)*2.05):Math.min(.96,w/h*.56)
 const zoom=scale+(1.33-scale)*center
 const z=phone?scale+(Math.min(.77,w/h*1.7)-scale)*center:zoom
 const magnification=z+(1-z)*smooth(.53,.94,p)
 cam.position.z=8.72/magnification
 const cx=.5+(phone?0:.245)*(1-center)
 const cy=rest+(.5-rest)*center-(phone?.346:.335)*reveal+.006*drift
 cam.setViewOffset(w,h,(.5-cx)*w,(.5-cy)*h,w,h)
 shells.rotation.set(.43-.27*split+.028*drift+y*idle,.09*x*idle,-.52+.58*center+.055*drift+x*idle)
 for(let i=0;i<8;i++){
 const ring=rings[i],j=i%4
 ring.position.y=ring.userData.sign*(.64+ring.userData.y+.018*idle*Math.sin(clock*1.4+j*.58)+
 (5.4-j*.17)*smooth(.22+j*.023,.63+j*.018,p))
 }
 shells.visible=p<.68
 u.morph.value=m;u.span.value=(phone?3.8:3.22)*w/h
 u.phase.value=phase+.48*x+.45*(1-reveal)
 u.light.value=.17*drift+x*.25+.12*phase
 core.rotation.x=y*.28*m
 renderer.render(scene,cam)
 if((idle>0&&!software)||Math.abs(index*1.23-phase)>.001||Math.abs(x-tx)+Math.abs(y-ty)>.001)request()
 }
 function dispose(){
 opts.abort();cancelAnimationFrame(frame);observer.disconnect();sizes.disconnect()
 for(const ring of rings)ring.geometry.dispose()
 for(const paint of paints)paint.dispose()
 core.geometry.dispose();shader.dispose();renderer.dispose();canvas.remove()
 journey.classList.remove('enhanced')
 offer.removeAttribute('style');catalog.removeAttribute('style');shadow.removeAttribute('style')
 }
 const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;request()})
 const sizes=new ResizeObserver(resize)
 observer.observe(el);sizes.observe(el);sizes.observe(offer)
 addEventListener('scroll',scroll,events)
 addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&visible){tx=(e.clientX/w-.5)*.24;ty=(e.clientY/h-.5)*.22;request()}},events)
 document.addEventListener('visibilitychange',request,events)
 canvas.addEventListener('webglcontextlost',dispose,events)
 journey.classList.add('enhanced');resize()
 if(location.hash==='#servicios'&&Math.abs(scrollY-end)<3)scroll()
 return {choose(i:number){index=i;request()},dispose}
}
