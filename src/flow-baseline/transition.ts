import {follow,Axis,settings as tune,change} from '../spatial'
import {WebGLRenderer,Scene,Group,Mesh,PerspectiveCamera,Vector2,LatheGeometry,PlaneGeometry,ShaderMaterial,FrontSide,BackSide,Vector4} from 'three'
import {motion as cfg,Spring} from '../motion'
import {material} from '../optics'

const smooth=(lo:number,hi:number,p:number)=>{
 const t=Math.min(1,Math.max(0,(p-lo)/(hi-lo)))
 return t*t*(3-2*t)
}
// The same closed latitude loops describe a sphere and the thin elliptical
// sections of a twisted band. The two poles stretch beyond the viewport.
function cobalt(){
 return new ShaderMaterial({side:BackSide,uniforms:{
 deform:{value:1},clock:{value:0},liquid:{value:0},weights:{value:new Vector4()},
 impulses:{value:[new Vector4(),new Vector4(),new Vector4()]},
 morph:{value:0},span:{value:1},shape:{value:new Vector4()},phase:{value:0},light:{value:0}},
 vertexShader:`
 uniform float morph,span,phase;
 uniform vec4 shape,weights,impulses[3];
 uniform float clock,liquid,deform;
 varying float along;
 float pulse(float x,vec4 source){
 float age=clock-source.y;
 float dist=abs(x-source.x);
 float front=dist-age*${cfg.ripple.speed};
 return source.z*sin(26.*front+1.57)*exp(-age*${cfg.ripple.decay}-36.*front*front);
 }
 varying vec3 eye,n;
 varying float across;
 vec3 surface(vec2 t){
 float u=t.x*2.-1.,a=t.y*6.2831853;
 float m=morph;
 float r=cos(1.5707963*u);
 float h=cos(a),d=sin(a);
 if(m==0.&&liquid==0.)return .86*vec3(sin(u*1.5707963),r*h,r*d);
 float theta=u*shape.y+phase;
 float curve=shape.x*sin(theta)+.068*sin(2.*theta-phase);
 // Broad breath, travelling impulse, folding facets, clocked trains, nested waves.
 curve+=.024*sin(theta+clock*.85);
 curve+=weights.y*.072*(abs(sin(theta*1.5))-.5);
 curve+=weights.z*.059*sin(theta*1.65-clock*2.4);
 curve+=weights.w*(.047*sin(12.*u-clock*1.3)+.024*sin(20.*u+clock*1.7));
 float wake=0.;
 for(int j=0;j<3;j++)if(impulses[j].z>0.)wake+=pulse(u,impulses[j]);
 curve=mix(shape.x*sin(theta),curve,deform)+wake;
 
 float twist=shape.z*u+.48+phase*.35+1.2*wake+.065*sin(clock+theta);
 twist+=weights.y*.235*atan(2.2*sin(3.*theta+sin(clock*.9)));
 twist+=weights.w*.17*cos(13.*u+clock);
 float flatten=smoothstep(.15,.93,m);
 float radius=mix(.86*r,shape.w*pow(max(.00001,r),.18),flatten);
 radius*=1.+liquid*(.072*sin(5.*u+clock*2.)+.045*cos(7.*u-clock*1.8)*h);
 float y=radius*h, z=radius*d*mix(1.,.045,m);
 float b=mix(shape.z*u+.48+phase*.35,twist,deform)*m;
 return vec3(mix(.86,span,m)*mix(sin(u*1.5707963),u,flatten),
 y*cos(b)-z*sin(b)+curve*flatten+.065*liquid*sin(4.*u+clock),
 y*sin(b)+z*cos(b)+.18*cos(u*4.)*m);
 }
 void main(){
 vec2 t=uv;along=t.x;
 vec3 p=surface(t);
 vec2 e=vec2(.0005,0.);
 vec3 dx=surface(t+e)-p,dy=surface(t+e.yx)-p;
 n=normalMatrix*normalize(cross(dx,dy));
 across=cos(t.y*6.2831853);
 vec4 v=modelViewMatrix*vec4(p,1.);
 eye=-v.xyz;gl_Position=projectionMatrix*v;
 }`,
 fragmentShader:`
 varying vec3 eye,n;
 varying float across;
 uniform float morph,light,clock,liquid;
 uniform vec4 weights;
 varying float along;
 void main(){
 vec3 N=normalize(n),V=normalize(eye);
 if(dot(N,V)<0.)N=-N;
 vec3 R=reflect(-V,N);
 float rim=pow(1.-max(dot(N,V),0.),2.7);
 float key=dot(N,normalize(vec3(-.52,.78,.42)))*.5+.5;
 float gloss=pow(max(0.,dot(R,normalize(vec3(-.52+light,.66,.55)))),16.);
 float strip=smoothstep(.89,1.,cos(R.x*8.+R.y*2.+light))*smoothstep(-.5,.56,R.y);
 vec3 ball=mix(vec3(.012,.024,.38),vec3(.18,.34,1.),key*key)+.73*gloss+.13*strip+rim*vec3(.31,.64,1.);
 float reflection=smoothstep(.74,1.,cos(6.*R.y+2.*R.x+light));
 ball+=vec3(.08,.11,.17)*reflection*(.22+liquid*.54)+.05*liquid*gloss;
 if(morph<=.06){gl_FragColor=vec4(ball,1.);return;}
 float wave=.5+.5*cos(3.7*across+2.7*R.y+light);
 vec3 band=mix(vec3(.045,.13,.9),vec3(.82,.94,1.),.81*wave+.15*key);
 band+=.28*pow(wave,6.)+.08*strip+.045*pow(.5+.5*cos(across*185.),9.);
 band+=weights.x*vec3(.29,.32,.22)*pow(.5+.5*cos(11.*along-clock*2.8),14.);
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
 const rig=new Group()
 scene.add(shells,rig)
 rig.add(cam)
 let following=false
 const paints=[material(0,true),material(1,true),material(2,true)]
 for(const paint of paints)paint.side=FrontSide
 const rings:Mesh<LatheGeometry,ShaderMaterial>[]=[]
 for(const sign of [-1,1]){
 for(const [r,h,y,k,round] of [[1.33,.31,.48,0,.56],[1.32,.084,.07,2,.45],[1.26,.029,-.065,1,.44],[1.22,.062,-.19,2,.6]]){
 const points=[]
 const resolution=software?16:48
 for(let i=0;i<=resolution;i++){
 const a=i*2*Math.PI/resolution
 const soft=(x:number)=>Math.sign(x)*Math.pow(Math.abs(x),round)
 points.push(new Vector2(r+.32*soft(Math.cos(a)),h*soft(Math.sin(a))))
 }
 const ring=new Mesh(new LatheGeometry(points,software?56:narrow?80:128),paints[k])
 ring.userData={sign,y};shells.add(ring);rings.push(ring)
 }}
 const shader=cobalt(),u=shader.uniforms
 const core=new Mesh(new PlaneGeometry(1,1,software?72:narrow?112:192,software?28:narrow?40:64),shader)
 core.frustumCulled=false;scene.add(core)
 // Amplitude, spatial frequency, twist and semi-width.
 const profiles=cfg.flowProfiles.map(v=>new Vector4(v[0],v[1],v[2],v[3]))
 const weights=profiles.map((_,i)=>new Vector4(+(i===1),+(i===2),+(i===3),+(i===4)))
 u.shape.value.copy(profiles[0])
 const grip=journey.querySelector<HTMLButtonElement>('.grip')!
 const stream=journey.querySelector<HTMLElement>('.stream')!
 const yaw=new Spring(),pitch=new Spring(),lampX=new Axis(),lampY=new Axis(),lift=new Spring()
 let pointer=-1,startX=0,startY=0,atX=0,atY=0,priorX=0,priorY=0,stamp=0
 let lastAction=0,wake=0,latest=-10,age=0,started=-1,scrolling=true
 let timer=0,index=0,phase=0,frame=0,last=0,visible=true
 let w=0,h=0,end=1,phone=false,rest=0,p=0,quality=1,slow=0
 const opts=new AbortController(),events={signal:opts.signal,passive:true}
 function request(){if(timer){clearTimeout(timer);timer=0}if(visible&&!document.hidden&&!frame)frame=requestAnimationFrame(draw)}
 function scroll(){
 p=Math.min(1,Math.max(0,scrollY/end))
 scrolling=true
 lastAction=age
 if(p>.12&&pointer!==-1)release()
 grip.disabled=p>.18||!tune.enabled||!tune.objects
 grip.style.pointerEvents=grip.disabled?'none':'auto' 
 const fade=smooth(0,phone?.285:.20,p)
 offer.style.opacity=String(1-fade)
 offer.style.transform='translateY('+(-fade*50)+'px)'
 catalog.style.opacity=String(smooth(.8,.976,p))
 // The ribbon can pass behind the first service, then fades before the next rows.
 const safe=Math.min(h,end-scrollY+h*(phone?.39:.46))
 el.style.setProperty('--safe',Math.max(h*(phone?.39:.46),safe)+'px')
 shadow.style.opacity=String(1-smooth(.03,.31,p))
 el.style.setProperty('--light',(78-28*smooth(0,.33,p))+'%')
 request()
 }
 function resize(){
 w=el.clientWidth;h=el.clientHeight;phone=w<=930&&h>520
 end=services.offsetTop
 const bottom=offer.getBoundingClientRect().bottom+scrollY+50*smooth(0,phone?.285:.20,p)
 grip.style.setProperty('--grip-height',Math.max(0,h-bottom-28)+'px')
 rest=phone?Math.min(.82,(bottom/h+1)*.5):.515
 quality=Math.min(devicePixelRatio,phone?1.65:1.35,Math.sqrt((software?cfg.softwarePixels:cfg.pixels)/(w*h)))
 renderer.setPixelRatio(quality);renderer.setSize(w,h,false)
 scroll()
 }
 function draw(time:number){
 frame=0
 if(!visible||document.hidden)return
 const idle=1-smooth(0,.24,p)
 if(started<0)started=time
 const elapsed=time-last
 const interacting=following||(tune.legacy&&tune.parallax&&(lampX.moving||lampY.moving))||pointer>=0||yaw.moving||pitch.moving||age-latest<cfg.ripple.life||Math.abs(phase-cfg.flowProfiles[index][4])>.01
 const interval=1000/(software?cfg.softwareFPS:cfg.idleFPS)
 if(!scrolling&&!interacting&&elapsed<interval-2){timer=window.setTimeout(request,interval-elapsed-2);return}
 if(scrolling&&elapsed>45&&elapsed<125&&++slow===8&&quality>.8){
 quality*=.82
 renderer.setPixelRatio(quality)
 }
 const dt=Math.min(.1,elapsed*.001)
 scrolling=false;last=time;age+=dt
 const enabled=Number(tune.enabled)
 const assembling=enabled*(1-smooth(.03,cfg.assembly,(time-started)*.001))*idle
 const flow=smooth(.74,.99,p)
 const gain=enabled*tune.intensity
 const influence=gain*(idle*tune.core+flow*tune.flow)
 const seconds=elapsed>250?1/60:elapsed*.001
 const legacy=tune.legacy&&tune.parallax
 const weight=idle*tune.core+flow*tune.flow+(1-idle-flow)*tune.scroll
 const amount=tune.parallax&&!legacy?gain*weight*tune.sensitivity:0
 following=follow(rig.position,lampX.target,lampY.target,seconds,amount)
 const x=legacy?Math.tanh(2*lampX.step(seconds)*tune.sensitivity)*influence:0
 const y=legacy?Math.tanh(2*lampY.step(seconds)*tune.sensitivity)*influence:0
 // Use the camera's damped displacement for every visual layer.
 if(!legacy){
  const reach=Math.min(tune.type,w*.036)
  const panX=-Math.tanh(2.65*rig.position.x)*reach
  const panY=Math.tanh(3.6*rig.position.y)*Math.min(h*.034,reach*.7)
  journey.style.setProperty('--sx',panX.toFixed(2)+'px')
  journey.style.setProperty('--sy',panY.toFixed(2)+'px')
 }
 const lx=(legacy?x:rig.position.x)*tune.light
 const ly=(legacy?y:-rig.position.y)*tune.light
 if(legacy){
  journey.style.setProperty('--sx',(Math.tanh(x)*tune.type).toFixed(2)+'px')
  journey.style.setProperty('--sy',(Math.tanh(y)*tune.type*.65).toFixed(2)+'px')
 }
 const physics=pointer>=0?cfg.hold:cfg.release
 const tilt=pitch.step(dt,physics),turn=yaw.step(dt,physics)
 const clock=age*cfg.idleRate
 lift.target=cfg.field*Math.sin(clock)+.014*Math.sin(clock*1.72)+.028*Math.abs(turn)
 const floating=tune.float*enabled
 const drift=idle*floating*lift.step(dt,cfg.suspension)
 const ease=enabled?1-Math.exp(-dt/cfg.flowBlend):1
 phase+=(cfg.flowProfiles[index][4]-phase)*ease
 u.shape.value.lerp(profiles[index],ease)
 u.weights.value.lerp(weights[index],ease)
 u.clock.value=enabled*age
 u.deform.value=enabled*tune.deformation
 for(let i=0;i<3;i++)if(!enabled||age-u.impulses.value[i].y>cfg.ripple.life)u.impulses.value[i].z=0
 const center=smooth(phone?.06:.105,.37,p),split=smooth(.22,.65,p)
 const m=smooth(cfg.liquid.start,cfg.liquid.end,p),reveal=smooth(.69,1,p)
 u.liquid.value=smooth(.30,.53,p)*(1-smooth(.56,.8,p))
 const scale=phone?Math.min(w/h*1.14,(1-rest)*2.05):Math.min(.96,w/h*.56)
 const zoom=scale+(1.33-scale)*center
 const z=phone?scale+(Math.min(.77,w/h*1.7)-scale)*center:zoom
 // Leave room for the wider camera sweep at the right edge of Core.
 const margin=phone||legacy?0:idle*Math.min(1,tune.type/52)
 const magnification=(z+(1-z)*smooth(.53,.94,p))*(1-.067*margin)
 cam.fov=32-2.4*Math.sin(p*Math.PI)+idle*(.85*turn+.3*y)
 // Local depth and framing belong to scroll. Only the comparison mode
 // orbits the origin, which would otherwise cancel the inverse movement.
 const distance=2.5/(Math.tan(cam.fov*Math.PI/360)*magnification)
 if(legacy){
  const orbit=tune.travel*(1-.4*flow)
  const azimuth=Math.tanh(x)*orbit/distance
  const elevation=Math.tanh(y)*orbit*.68/distance
  cam.position.set(distance*Math.sin(azimuth)*Math.cos(elevation),
   -distance*Math.sin(elevation),distance*Math.cos(azimuth)*Math.cos(elevation))
  cam.lookAt(0,0,0)
  cam.rotateZ(Math.tanh(x)*tune.rotation*Math.PI/180*(1-.78*flow))
 }else{
  cam.position.set(0,0,distance)
  cam.rotation.set(0,0,0)
 }
 const cx=.5+(phone?0:.245)*(1-center)-.016*margin
 const cy=rest+(.5-rest)*center-(phone?.193:.139)*reveal-.225*drift
 cam.setViewOffset(w,h,(.5-cx)*w,(.5-cy)*h,w,h)
 shells.rotation.set(.43-.27*split+drift+tilt*idle,turn*.35*idle,-.52+.58*center+.68*drift+turn*idle)
 for(let i=0;i<3;i++)paints[i].uniforms.lamp.value.set(lx*.47+turn*.24+drift*2,-ly*.45+tilt*.2)
 if(idle>0){
 shadow.style.transform='translateX('+(-lx*4+turn*2)+'%) scale('+(1-drift*1.8-assembling*.09)+')'
 shadow.style.opacity=String((.91-drift*2.3)*(1-smooth(.03,.31,p)))
 }
 for(let i=0;i<8;i++){
 const ring=rings[i],j=i%4
 ring.position.y=ring.userData.sign*(.64+ring.userData.y+idle*floating*(.012*Math.sin(clock*1.4+j*.65)+.009*Math.sin(clock*1.25-j*.46)+
 .013*lift.speed*(j+1)) + assembling*(.16-j*.035)+
 (5.4-j*.17)*smooth(.22+j*.023,.63+j*.018,p))
 }
 shells.visible=p<.68
 u.morph.value=m;u.span.value=(phone?3.8:3.22)*w/h
 u.phase.value=phase+.29*x*tune.deformation+.45*(1-reveal)
 u.light.value=drift*3+lx*.53-ly*.24+.12*phase+.13*turn
 core.rotation.x=y*.10*m*tune.deformation
 core.scale.y=1-(legacy?0:.12)*reveal
 renderer.render(scene,cam)
 const ambient=enabled&&(idle>0||p>.3)&&(!software||age-lastAction<cfg.softwareRest)
 if(ambient||interacting||following)request()
 }
 function release(){
 const id=pointer
 pointer=-1
 yaw.target=pitch.target=0
 if(id>=0&&grip.hasPointerCapture(id))grip.releasePointerCapture(id)
 request()
 }
 function grab(e:PointerEvent){
 if(!tune.enabled||!tune.objects||!e.isPrimary||e.button!==0||pointer!==-1)return
 pointer=e.pointerId
 grip.setPointerCapture(pointer)
 startX=e.clientX;startY=e.clientY;atX=yaw.value;atY=pitch.value
 request()
 }
 function move(e:PointerEvent){
 if(!visible||!e.isPrimary||!tune.enabled)return
 if(e.pointerType==='mouse'&&tune.parallax){
  if(e.target instanceof Element&&e.target.closest('#spatial-dev'))return
  lampX.target=e.clientX/w-.5
  lampY.target=e.clientY/h-.5
 }
 if(pointer===e.pointerId){
 const distance=Math.max(135,Math.min(w,h)*.33)
 yaw.target=cfg.dragAngle*Math.tanh((e.clientX-startX)/distance+atX/cfg.dragAngle)
 pitch.target=cfg.dragTilt*Math.tanh((e.clientY-startY)/distance+atY/cfg.dragTilt)
 }
 request()
 }
 function disturb(e:PointerEvent){
 if(!tune.enabled||!tune.objects||(!tune.legacy&&e.type==="pointermove"&&!e.buttons)||p<.77||!e.isPrimary)return
 const speed=stamp?Math.hypot(e.clientX-priorX,e.clientY-priorY)/Math.max(8,e.timeStamp-stamp):.32
 priorX=e.clientX;priorY=e.clientY;stamp=e.timeStamp
 if(e.type==='pointermove'&&(age-latest<cfg.ripple.interval||speed<.05))return
 const amplitude=e.type==='pointerdown'?1:Math.min(1,.19+speed*.62)
 const pos=(e.clientX/w-.5)*5/(phone?3.8:3.22)
 u.impulses.value[wake].set(pos,age,amplitude*cfg.ripple.strength*tune.surface,0)
 latest=age;wake=(wake+1)%3;request()
 }
 grip.addEventListener('pointerdown',grab,events)
 grip.addEventListener('lostpointercapture',release,events)
 for(const event of ['pointercancel','pointerup'])grip.addEventListener(event,release,events)
 grip.addEventListener('click',e=>{if(!e.detail){yaw.speed=3;pitch.speed=-1.2;request()}},events)
 stream.addEventListener('pointerdown',disturb,events)
 stream.addEventListener('pointermove',disturb,events)
 function neutral(){lampX.target=lampY.target=0;request()}

 addEventListener('blur',()=>{release();neutral()},events)
 addEventListener(change,()=>{
 journey.style.removeProperty('--sx');journey.style.removeProperty('--sy')
 if(!tune.parallax||!tune.enabled||tune.legacy)rig.position.set(0,0,0)
 if(!tune.enabled||!tune.objects){for(const ripple of u.impulses.value)ripple.z=0;release();yaw.value=pitch.value=yaw.speed=pitch.speed=0}
 scroll()
 },events)
 function dispose(){
 opts.abort();clearTimeout(timer);cancelAnimationFrame(frame);observer.disconnect();sizes.disconnect()
 for(const ring of rings)ring.geometry.dispose()
 for(const paint of paints)paint.dispose()
 core.geometry.dispose();shader.dispose();renderer.dispose();canvas.remove()
 journey.classList.remove('enhanced')
 journey.style.removeProperty('--sx');journey.style.removeProperty('--sy')
 offer.removeAttribute('style');catalog.removeAttribute('style');shadow.removeAttribute('style')
 }
 const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;request()})
 const sizes=new ResizeObserver(resize)
 observer.observe(el);sizes.observe(el);sizes.observe(offer)
 addEventListener('scroll',scroll,events)
 addEventListener('pointermove',move,events)
 document.documentElement.addEventListener('pointerleave',neutral,events)
 document.addEventListener('visibilitychange',request,events)
 canvas.addEventListener('webglcontextlost',dispose,events)
 journey.classList.add('enhanced');resize()
 if(location.hash==='#servicios'&&Math.abs(scrollY-end)<3)scroll()
 return {choose(i:number){if(index!==i){
 index=i;lastAction=age;request()
 }},dispose}
}
