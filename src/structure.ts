// STRUCTURE · the Flow ribbon resolves into five machined layers.
// One mesh (one draw call) holds the five layers. Every vertex is evaluated twice:
// as a strip of the ribbon (exact copy of transition.ts surface() at morph 1) and as
// a superellipsoid slab. Scroll drives the blend, so the change is reversible and
// continuous. Materials, reflections and shadows are analytic: no textures or images.
import {Matrix3,Matrix4,Mesh,BufferGeometry,BufferAttribute,ShaderMaterial,Vector4,Vector3,Vector2,Quaternion,Euler,PlaneGeometry,BackSide,type IUniform,type PerspectiveCamera} from 'three'
import {motion as cfg,Spring} from './motion'
import {settings as tune} from './spatial'

const S=cfg.structure,R=cfg.ring
// Split value at which the strip mesh replaces the cut ribbon.
const HANDOVER=.12
// Share of each slab's rows spent on each rounded end.
const CAP=.22
const clamp=(x:number)=>Math.min(1,Math.max(0,x))
const smooth=(lo:number,hi:number,x:number)=>{const t=clamp((x-lo)/(hi-lo));return t*t*(3-2*t)}

const vertex=`
uniform vec4 shape,weights,impulses[3];
uniform float clock,deform,phase,span;
uniform vec4 stage[5],place[5],dims[5],bend[5];
uniform vec3 eye;
attribute float layer;
varying vec3 vN,vV,sP,sE;
varying float vAcross,vAlong,vLayer;
int K;
float spow(float x,float e){return sign(x)*pow(max(abs(x),1e-6),e);}
float pulse(float x,vec4 source){
 float age=clock-source.y;
 float dist=abs(x-source.x);
 float front=dist-age*${cfg.ripple.speed};
 return source.z*sin(26.*front+1.57)*exp(-age*${cfg.ripple.decay}-36.*front*front);
}
// Centre line, twist and half width of the ribbon: surface() in transition.ts at morph 1.
void ribbon(float u,out float curve,out float twist,out float radius){
 float r=cos(1.5707963*u);
 float theta=u*shape.y+phase;
 float c=shape.x*sin(theta)+.068*sin(2.*theta-phase);
 c+=.024*sin(theta+clock*.85);
 c+=weights.y*.072*(abs(sin(theta*1.5))-.5);
 c+=weights.z*.059*sin(theta*1.65-clock*2.4);
 c+=weights.w*(.047*sin(12.*u-clock*1.3)+.024*sin(20.*u+clock*1.7));
 float wake=0.;
 for(int j=0;j<3;j++)if(impulses[j].z>0.)wake+=pulse(u,impulses[j]);
 curve=mix(shape.x*sin(theta),c,deform)+wake;
 float tw=shape.z*u+.48+phase*.35+1.2*wake+.065*sin(clock+theta);
 tw+=weights.y*.235*atan(2.2*sin(3.*theta+sin(clock*.9)));
 tw+=weights.w*.17*cos(13.*u+clock);
 twist=mix(shape.z*u+.48+phase*.35,tw,deform);
 radius=shape.w*pow(max(.00001,r),.18);
}
// Ribbon strip k, separating into a stream and turning about its own axis.
vec3 stream(vec2 t,out float across){
 vec4 st=stage[K];
 float u=t.x*2.-1.,A=t.y*6.2831853,ca=cos(A),sa=sin(A);
 float curve,twist,radius;ribbon(u,curve,twist,radius);
 float s=st.x,rho=st.y,g=st.z;
 // A fifth of the ribbon's width. At s=0 the five strips tile the band exactly.
 // The ribbon has already opened thin cuts (slit uniform) when this mesh takes over at
 // s=${HANDOVER}, so strips never overlap. They spread only after the hand-over.
 float ck=.8-.4*float(K),hw=.2*(1.-.45*s),yc=ck*(1.+.3*smoothstep(${HANDOVER},1.,s));
 across=yc+hw*ca;
 float zz=mix(.045*sqrt(max(0.,1.-across*across))*clamp(sa*40.,-1.,1.),.1*spow(sa,.85),smoothstep(${HANDOVER},.45,s));
 float dy=radius*hw*ca,dz=radius*zz;
 float cr=cos(rho),sr=sin(rho);
 float py=dy*cr-dz*sr,pz=dy*sr+dz*cr;
 float b=twist*(1.-g),Y=radius*yc+py;
 // Straightening also gathers the streams inward before they turn.
 return vec3(u*mix(span,1.05,g*g*(3.-2.*g)),Y*cos(b)-pz*sin(b)+curve*(1.-g),Y*sin(b)+pz*cos(b)+.18*cos(u*4.)*(1.-g));
}
float sinc(float a){return abs(a)<1e-3?1.-a*a/6.:sin(a)/a;}
// Snap float noise to zero so the parametric seam rows agree (no overlapping strips).
float sg(float x){return abs(x)<1e-5?0.:sign(x);}
// Machined slab: a rounded-rectangle prism grown by a small sphere (Minkowski sum).
// The outward normal of every point is exactly the sphere direction n.
// The long faces get evenly spaced rows (span) so the slab can bend into a ring
// segment; the rounded ends (caps) keep the sphere parametrisation for the bevels.
vec3 slab(vec2 t,vec4 dm,out vec3 n){
 float u=t.x*2.-1.,au=abs(u),A=t.y*6.2831853,c=${1-CAP};
 float ph=au<=c?0.:sign(u)*(au-c)/(1.-c)*1.5707963,lin=au<=c?u/c:sign(u);
 // Exact poles: float cos(pi/2) is not zero and would leave the end faces open.
 n=au>.9999?vec3(sign(u),0.,0.):vec3(sin(ph),-cos(ph)*sin(A),cos(ph)*cos(A));
 float r=${S.bevel},rc=max(dm.w-r,0.);
 vec2 m=n.xz;float lm=length(m);m=lm>1e-5?m/lm:vec2(0.);
 return vec3((dm.x-r-rc)*lin+rc*m.x,(dm.z-r)*sg(n.y),(dm.y-r-rc)*sg(n.z)+rc*m.y)+r*n;
}
void main(){
 K=int(layer+.5);
 vec2 t=uv;
 vec4 pl=place[K],dm=dims[K];
 float m=stage[K].w,across,dummy;
 vec3 F=stream(t,across);
 float e=.0007,back=t.x>.999?-1.:1.;
 // Both parametrisations wind inward, so the outward normal is -cross(du, dv) everywhere.
 vec3 nF=-cross((stream(t+vec2(e*back,0.),dummy)-F)*back,stream(t+vec2(0.,e),dummy)-F);
 vec3 n,S=slab(t,dm,n);
 // Ring segment: bend the slab about a vertical axis at z=-1/kappa. Arc length along
 // x and every cross-section are kept, so faces, bevels and the inlay stay true.
 // Written with sinc so kappa=0 is exactly the straight slab.
 float kap=bend[K].x,th=kap*S.x,ct=cos(th),st=sin(th),hh=.5*th;
 vec3 B=vec3(S.x*sinc(th)+S.z*st,S.y,S.z*ct-S.x*sin(hh)*sinc(hh));
 // Normal: inverse transpose of the bend Jacobian, Rot(th)*diag(1+kappa z,1,1).
 vec3 qn=normalize(vec3(n.x/(1.+kap*S.z),n.y,n.z));
 vec3 nB=vec3(qn.x*ct+qn.z*st,qn.y,-qn.x*st+qn.z*ct);
 float cy=cos(pl.w),sy=sin(pl.w);
 vec3 W=vec3(B.x*cy+B.z*sy,B.y,-B.x*sy+B.z*cy)+pl.xyz;
 vec3 nW=vec3(nB.x*cy+nB.z*sy,nB.y,-nB.x*sy+nB.z*cy);
 nF=dot(nF,nF)>1e-20?normalize(nF):nW;
 vec3 p=mix(F,W,m),nl=normalize(mix(nF,nW,m)+1e-6);
 vAcross=across;vAlong=t.x;vLayer=layer;
 sP=S;
 vec3 o=eye-pl.xyz;
 // View direction unbent back into slab space, where the fragment shades.
 vec3 dB=vec3(o.x*cy-o.z*sy,o.y,o.x*sy+o.z*cy)-B;
 sE=S+vec3(dB.x*ct-dB.z*st,dB.y,dB.x*st+dB.z*ct);
 vN=normalMatrix*nl;
 vec4 mv=modelViewMatrix*vec4(p,1.);
 vV=-mv.xyz;gl_Position=projectionMatrix*mv;
}`

const fragment=`
uniform vec4 look[5],gaps[5],dims[5],place[5],bend[5],weights,ringLight;
uniform mat3 toView;
uniform vec2 lamp;
uniform float light,clock,material;
varying vec3 vN,vV,sP,sE;
varying float vAcross,vAlong,vLayer;
// Procedural white studio: a bright ceiling, a crystal horizon and soft boxes.
vec3 studio(vec3 R){
 vec3 c=mix(vec3(.70,.76,.88),vec3(1.,1.006,1.02),smoothstep(-.4,.8,R.y));
 c=mix(c,vec3(.84,.9,1.),.42*exp(-pow((R.y+.16)*8.,2.)));
 return c;
}
// Gradient of the rounded box distance: flat faces stay perfectly flat.
vec3 boxNormal(vec3 P,vec4 dm,vec3 fallback){
 float r=${S.bevel},rc=max(dm.w-r,0.);
 vec2 h=vec2(dm.x,dm.y)-r-rc,c=clamp(P.xz,-h,h),d=P.xz-c;
 float l=length(d);
 vec2 inner=l>rc?c+d*(rc/l):P.xz;
 vec3 g=P-vec3(inner.x,clamp(P.y,-(dm.z-r),dm.z-r),inner.y);
 return dot(g,g)>1e-9?normalize(g):fallback;
}
void main(){
 int k=int(vLayer+.5);
 vec4 lk=look[k],gp=gaps[k],dm=dims[k];
 vec3 N=normalize(vN),V=normalize(vV);
 if(dot(N,V)<0.)N=-N;
 vec3 R=reflect(-V,N);
 float nv=max(dot(N,V),0.);
 // Liquid state: the ribbon finish from transition.ts, so the hand-over is seamless.
 float key=dot(N,normalize(vec3(-.52,.78,.42)))*.5+.5;
 float strip=smoothstep(.89,1.,cos(R.x*8.+R.y*2.+light))*smoothstep(-.5,.56,R.y);
 float across=clamp(vAcross,-1.,1.);
 float wave=.5+.5*cos(3.7*across+2.7*R.y+light);
 vec3 band=mix(vec3(.045,.13,.9),vec3(.82,.94,1.),.81*wave+.15*key);
 band+=.28*pow(wave,6.)+.08*strip+.045*pow(.5+.5*cos(across*185.),9.);
 band+=weights.x*vec3(.29,.32,.22)*pow(.5+.5*cos(11.*vAlong-clock*2.8),14.);
 band=mix(band,vec3(.95,.99,1.),smoothstep(.92,.998,abs(across)));
 if(lk.x<.002){gl_FragColor=vec4(band,1.);return;}

 vec4 pl=place[k];
 float cy=cos(pl.w),sy=sin(pl.w);
 vec3 P=sP,Vs=normalize(sE-sP);
 vec3 vertexN=normalize(vec3(0.,1.,0.));
 vec3 Ns=boxNormal(P,dm,vertexN);
 vec4 bd=bend[k];
 float bth=bd.x*P.x,ct=cos(bth),st=sin(bth);
 vec3 qn=normalize(vec3(Ns.x/(1.+bd.x*P.z),Ns.y,Ns.z));
 vec3 Nb=vec3(qn.x*ct+qn.z*st,qn.y,-qn.x*st+qn.z*ct);
 N=normalize(toView*vec3(Nb.x*cy+Nb.z*sy,Nb.y,-Nb.x*sy+Nb.z*cy));
 // Silhouette slivers whose exact normal faces away would otherwise speckle the edge.
 if(dot(N,V)<-.04&&lk.x>.98)discard;
 if(dot(N,V)<0.){N=-N;Ns=-Ns;}
 R=reflect(-V,N);nv=max(dot(N,V),0.);
 key=dot(N,normalize(vec3(-.52,.78,.42)))*.5+.5;
 float chosen=lk.z;
 vec3 env=studio(R);
 float F=.04+.96*pow(1.-nv,5.);
 float glint=pow(max(0.,dot(R,normalize(vec3(-.55+lamp.x*.4,.65+lamp.y*.3,.55)))),19.);
 float soft=smoothstep(.84,.99,cos(9.*R.x+2.*R.y+light+1.3*chosen))*smoothstep(-.6,.55,R.y);
 float box=smoothstep(.78,.98,dot(R,normalize(vec3(.54-lamp.x*.3,.68,.42))));
 float edge=pow(1.-nv,3.);
 float yN=abs(P.y)/dm.z,yAA=fwidth(yN)+.002;
 float side=1.-smoothstep(.3,.7,abs(Ns.y));
 // Internal sheet, evaluated outside branches so screen derivatives stay valid.
 vec3 d=refract(-Vs,Ns,.67);
 float th=-P.y/(abs(d.y)>1e-4?d.y:1e-4);
 vec3 H=P+d*max(th,0.);
 vec2 qd=abs(H.xz)-vec2(dm.x*.8,dm.y*.74)+.1;
 float sd=length(max(qd,0.))+min(max(qd.x,qd.y),0.)-.1,sAA=fwidth(sd)+.004;
 // Machined bevels catch the soft boxes.
 float bevel=smoothstep(.25,.55,abs(Ns.y))*(1.-smoothstep(.82,.97,abs(Ns.y)));
 // Cobalt joint band at both ends of each ring segment, and the light pulse that
 // travels around the ring through the joints.
 float endD=dm.x-abs(P.x),jAA=fwidth(endD)+.002;
 float joint=(1.-smoothstep(${R.joint}-jAA,${R.joint}+jAA,endD))*bd.y;
 float dA=mod(pl.w+bth-ringLight.x+3.1415927,6.2831853)-3.1415927;
 float flash=ringLight.y*exp(-dA*dA/${(R.pulse.width**2).toFixed(4)});
 float line=0.;
 vec3 cobalt=mix(vec3(.015,.026,.37),vec3(.16,.33,1.),key*key)+glint*.6+edge*vec3(.35,.75,1.)*.5+.14*soft;
 vec3 col;
 if(lk.y<.5){
  // White ceramic with a machined cobalt inlay around the waist.
  float L=dot(N,normalize(vec3(-.47,.86,.55)))*.5+.5;
  col=mix(vec3(.52,.61,.79),vec3(1.,1.012,1.035),smoothstep(.02,.87,L));
  col+=.09*soft+.14*glint+.05*edge+.12*box;
  // Up-facing ceramic sits a touch cooler so the lit bevels outline the form.
  col*=mix(1.,.945,smoothstep(.6,.95,Ns.y));
  col=mix(col,env,F*.5)+bevel*.1;
  float w=.085+.09*chosen;
  float inlay=side*(1.-smoothstep(w-yAA,w+yAA,yN))*material;
  col=mix(col,cobalt+chosen*vec3(.04,.1,.32),clamp(inlay,0.,1.));
  line=clamp(inlay,0.,1.);
 }else{
  // Optical glass: refract into the slab and meet the internal cobalt sheet.
  vec3 dv=refract(-V,N,.67);
  vec3 behind=mix(vec3(.86,.9,.985),vec3(1.,1.,1.02),smoothstep(-.6,.5,dv.y));
  float reach=step(0.,th)*exp(-max(th,0.)*.8);
  float sheet=(1.-smoothstep(-sAA,sAA,sd))*reach;
  float lw=.5+.5*sin(H.x*5.2+H.z*3.4+clock*.55+1.4*sin(H.z*6.3-H.x*2.-clock*.7));
  float ring=exp(-abs(sd)*38.)*reach;
  vec3 liquid=mix(vec3(.012,.04,.56),vec3(.17,.34,1.),lw)+.42*pow(lw,9.);
  float amount=clamp(sheet*material*(.74+.26*chosen+.3*ringLight.z),0.,1.);
  line=ring*material;
  vec3 trans=mix(behind,liquid,amount*.95);
  trans+=ring*material*(.18+.3*chosen)*vec3(.45,.65,1.);
  // Refraction rim: the dark blue edge of thick optical glass.
  trans=mix(trans,vec3(.2,.29,.6),pow(1.-nv,1.7)*.72);
  float Fg=.05+.95*pow(1.-nv,4.);
  col=mix(trans,env,clamp(Fg,0.,1.))+glint*.9+soft*.32+box*.14+bevel*.34;
 }
 // Contact occlusion and a cobalt bounce inside each magnetic gap.
 float up=smoothstep(.4,.9,Ns.y),down=smoothstep(.4,.9,-Ns.y);
 float near=smoothstep(.55,1.,yN)*side;
 float occ=up*.3*exp(-gp.x/.09)+down*(.1+.28*exp(-gp.y/.09))
  +near*.16*(P.y>0.?exp(-gp.x/.12):exp(-gp.y/.12));
 occ+=bd.y*.3*(1.-smoothstep(0.,.08,endD))*exp(-bd.z/.025)*(1.-joint);
 col*=1.-occ;
 vec3 seam=mix(vec3(.01,.02,.3),vec3(.1,.22,.82),key*key)+glint*.5+edge*vec3(.2,.45,1.)*.3;
 col=mix(col,seam+ringLight.z*vec3(.06,.16,.55),joint);
 // The pulse: a white-blue glint in the joint, a halo on the faces beside it, and a
 // trace along the cobalt inlay so the light visibly travels from joint to joint.
 float halo=(1.-smoothstep(0.,.16,endD))*bd.y;
 col+=flash*(joint*vec3(.85,.93,1.)*1.6+halo*vec3(.25,.42,1.)*.35+line*vec3(.45,.65,1.)*.9);
 col+=ringLight.z*halo*vec3(.06,.12,.4)*.5;
 col+=(down*.3+near*.06)*vec3(.02,.06,.4)*exp(-gp.y/.14)*material;
 gl_FragColor=vec4(mix(band,col,lk.x),1.);
}`

const floorVertex=`varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`
const floorFragment=`uniform float shadow,spread;uniform vec2 offset;varying vec2 q;
void main(){
 vec2 c=(q-offset)/vec2(1.2,.9)/spread;
 float a=exp(-dot(c,c)*2.)*.32+exp(-dot(c,c)*8.)*.16;
 gl_FragColor=vec4(vec3(.27,.38,.68),a*shadow);
}`

export type Forge=ReturnType<typeof createForge>

// shared: the ribbon's uniforms, so both meshes follow the same clock and service shape.
export function createForge(shared:Record<string,IUniform>,{software=false,narrow=false}){
 const along=software?48:narrow?80:112,around=software?24:narrow?36:48
 const row=along+1,count=row*(around+1)
 const uv=new Float32Array(count*5*2),layer=new Float32Array(count*5),index:number[]=[]
 for(let k=0;k<5;k++){
  const base=k*count
  for(let j=0;j<=around;j++)for(let i=0;i<=along;i++){
   const n=base+j*row+i
   uv[n*2]=i/along;uv[n*2+1]=j/around;layer[n]=k
  }
  for(let j=0;j<around;j++)for(let i=0;i<along;i++){
   const a=base+j*row+i,b=a+1,c=a+row,d=c+1
   index.push(a,b,d,a,d,c)
  }
 }
 const geometry=new BufferGeometry()
 geometry.setAttribute('position',new BufferAttribute(new Float32Array(count*5*3),3))
 geometry.setAttribute('uv',new BufferAttribute(uv,2))
 geometry.setAttribute('layer',new BufferAttribute(layer,1))
 geometry.setIndex(index)
 const vec=()=>Array.from({length:5},()=>new Vector4())
 const uniforms={
  shape:shared.shape,weights:shared.weights,impulses:shared.impulses,clock:shared.clock,
  deform:shared.deform,phase:shared.phase,span:shared.span,light:shared.light,
  stage:{value:vec()},place:{value:vec()},dims:{value:vec()},look:{value:vec()},gaps:{value:vec()},bend:{value:vec()},
  ringLight:{value:new Vector4()},
  eye:{value:new Vector3()},lamp:{value:new Vector2()},material:{value:1},toView:{value:new Matrix3()}
 }
 // The (u, around) parametrisation winds inward, like the ribbon: draw back sides only.
 const shader=new ShaderMaterial({side:BackSide,uniforms,vertexShader:vertex,fragmentShader:fragment})
 const mesh=new Mesh(geometry,shader)
 mesh.frustumCulled=false;mesh.visible=false
 const modelView=new Matrix4()
 mesh.onBeforeRender=(_r,_s,camera)=>{
  modelView.multiplyMatrices(camera.matrixWorldInverse,mesh.matrixWorld)
  uniforms.toView.value.getNormalMatrix(modelView)
 }
 const floorUniforms={shadow:{value:0},spread:{value:1},offset:{value:new Vector2()}}
 const floor=new Mesh(new PlaneGeometry(5,4),new ShaderMaterial({uniforms:floorUniforms,vertexShader:floorVertex,fragmentShader:floorFragment,transparent:true,depthWrite:false}))
 floor.rotation.x=-Math.PI/2
 mesh.add(floor)

 // Rest stack, centred on the origin, top layer first.
 const rest:number[]=[]
 let bottom=0
 {
  const thick=S.layers.map(l=>l[3])
  let y=(thick.reduce((a,b)=>a+2*b,0)+4*S.gap)/2
  for(const t of thick){rest.push(y-t);y-=2*t+S.gap}
  floor.position.y=bottom=y-.5
 }
 S.layers.forEach((l,k)=>uniforms.dims.value[k].set(l[1],l[2],l[3],S.corner))
 // Ring segment size: the centre-line arc of 72° and a square-ish cross-section.
 const arc=R.radius*Math.PI/5
 const springs=Array.from({length:5},()=>({x:new Spring(),y:new Spring(),z:new Spring(),yaw:new Spring()}))
 const physics=S.mass.map(()=>({stiffness:0,damping:0}))
 const turn=new Spring(),cursor=new Spring()
 const turnPhysics={stiffness:60,damping:13.5}
 const axes=['x','y','z','yaw'] as const
 const start=new Quaternion(),end=new Quaternion(),euler=new Euler(),inverse=new Quaternion(),round=new Quaternion()
 const attention=new Spring(),attend={stiffness:40,damping:11}
 let rq=0,ringTarget=0,ring=0,closed=0,spin=0,time=0,flashAt=-9,flashed=false
 const right=new Vector3(),point=new Vector3(),eye=new Vector3()
 let q=0,active=0,primed=false,settle=0,pose=0,moving=false,snap=true,target=0,calm=0,drop=0,split=0

 return {
  mesh,
  get settle(){return settle},
  get moving(){return moving},
  // Camera anchor for the current progress: share of blend and screen position.
  anchor(phone:boolean){
   const a=phone?S.phone:S.desktop
   return {t:pose,ty:drop,x:a.x,y:a.y}
  },
  select(i:number){active=i},
  // Contact button hover or focus: 0 or 1.
  attend(v:number){
   if(v>attention.target&&closed>.98&&time-flashAt>1.2)flashAt=time
   attention.target=v
  },
  get ring(){return ring},
  // Light pulse running along the joints, for the echo and tests.
  get flash(){return uniforms.ringLight.value.y},
  drag(amount:number){turn.target=amount},
  look(x:number){cursor.target=x},
  // Scroll progress with a little mass. Call before the camera is framed.
  advance(raw:number,ringRaw:number,dt:number,enabled:boolean){
   const k=enabled?-Math.expm1(-dt*S.follow):1
   if(!primed){q=raw;rq=ringRaw;primed=true}
   else{q+=(raw-q)*k;rq+=(ringRaw-rq)*k}
   if(Math.abs(raw-q)<1e-4)q=raw
   if(Math.abs(ringRaw-rq)<1e-4)rq=ringRaw
   target=raw;ringTarget=ringRaw
   ring=smooth(.06,.8,clamp(rq/Math.max(.3,tune.timing)))
   const e=clamp(q*1.08/Math.max(.3,tune.timing))
   pose=smooth(.28,.8,e);drop=smooth(.04,.4,e);settle=smooth(.78,1,e);calm=smooth(0,.16,e)
   split=smooth(.03,.22,e)
   shared.slit.value=split<HANDOVER?split:0
   return q
  },
  get pose(){return pose},
  get calm(){return calm},
  update(o:{dt:number,enabled:boolean,phone:boolean,aspect:number,view:number,
   clock:number,lamp:Vector2,ribbon:Mesh,camera:PerspectiveCamera}){
   const e=clamp(q*1.08/Math.max(.3,tune.timing))
   const visible=split>=HANDOVER
   mesh.visible=visible
   o.ribbon.visible=!visible
   if(!visible){moving=Math.abs(target-q)>0;snap=true;return}
   time+=o.dt
   const u=uniforms
   const enabled=Number(o.enabled)
   // Global pose: from the ribbon's frame to a three-quarter product view.
   const a=o.phone?S.phone:S.desktop
   let scale=tune.framing*Math.min(a.height*o.view/2.35,a.width*o.view*o.aspect/1.75)
   const tTurn=turn.step(o.dt,turnPhysics),tCursor=cursor.step(o.dt,turnPhysics)
   euler.set(S.pose.pitch,S.pose.yaw+(tTurn+tCursor*.16*tune.reach)*settle,S.pose.roll)
   end.setFromEuler(euler)
   start.copy(o.ribbon.quaternion)
   mesh.quaternion.slerpQuaternions(start,end,pose)
   // Contact: the stack opens into a ring, then the whole piece tilts to the ring's pose.
   const re=clamp(rq/Math.max(.3,tune.timing))
   const leave=smooth(0,.14,re)
   const att=attention.step(o.dt,attend)
   if(ring>0){
    const ra=o.phone?R.phone:R.desktop
    const fit=tune.framing*Math.min(ra.height*o.view/1.25,ra.width*o.view*o.aspect/2.3)
    scale+=(fit-scale)*ring
    euler.set(R.pose.pitch+.05*att,R.pose.yaw+tCursor*.12*tune.reach,R.pose.roll)
    round.setFromEuler(euler)
    mesh.quaternion.slerp(round,ring)
   }
   const sy=o.ribbon.scale.y
   mesh.scale.set(1+(scale-1)*pose,sy+(scale-sy)*pose,1+(scale-1)*pose)
   const hover=tune.hover*enabled
   mesh.position.set(0,.025*hover*Math.sin(o.clock*.7)*settle,0)
   // Magnetic close: the radial gap shrinks slowly, then accelerates into contact.
   const shut=clamp((re-.62)/.26)
   const gap=R.gap*(1-Math.pow(shut,2.2))+.04*att
   closed=smooth(.84,.93,re)
   // Turn the finished ring slowly; wrap without a visible jump.
   if(closed>=1&&o.enabled){
    spin+=o.dt*R.spin*hover
    if(spin>Math.PI){spin-=2*Math.PI;for(const sp of springs){sp.yaw.value-=2*Math.PI;sp.yaw.target-=2*Math.PI}}
   }
   // One pulse when the ring closes; scrolling away and back re-arms it.
   if(closed>.98&&!flashed){flashed=true;if(o.enabled)flashAt=time}
   if(closed<.5)flashed=false
   const since=time-flashAt
   u.ringLight.value.set(R.pulse.start+spin+since*R.pulse.speed,since<R.pulse.life?Math.exp(-since*R.pulse.decay)*closed:0,att*closed,0)
   // Screen right expressed in the sculpture's horizontal plane.
   inverse.copy(end).invert()
   right.set(1,0,.32).applyQuaternion(inverse);right.y=0;right.normalize()
   for(let k=0;k<5;k++){
    // Cascade from the top layer: separate, straighten, turn, then condense.
    const lag=k*.025
    const straight=smooth(.06+lag*.4,.34+lag*.4,e)
    const rho=Math.PI/2*smooth(.18+lag,.42+lag,e)
    const compress=smooth(.26+lag,.55+lag,e)
    u.stage.value[k].set(Math.max(split,HANDOVER),rho,straight,compress)
    // Exploded view for the active stage; neighbours make room.
    const d=k-active,sep=tune.separation*settle*enabled*(1-leave),ex=S.explode
    const near=d===0?0:Math.exp(-(Math.abs(d)-1)*.7)
    const slide=d===0?ex.slide*sep:-ex.spread*near*sep
    const lift=d===0?0:-Math.sign(d)*ex.lift*near*sep
    const bob=hover*settle*.014*Math.sin(o.clock*1.05+k*1.1)*(1-leave)
    const sp=springs[k],m=S.mass[k]
    // Ring: fan the yaw out to 72° steps, slide out along it, drop to one plane
    // (only once apart, so layers never cross), bend and close. Top layer leads.
    const rl=k*.035
    const turnK=smooth(.04+rl,.42+rl,re),outK=smooth(.06+rl,.42+rl,re)
    const downK=smooth(.34+rl*.6,.6+rl*.6,re),bendK=smooth(.18+rl,.58+rl,re),formK=smooth(.16+rl,.6+rl,re)
    const stackYaw=(k-2)*S.fan+(d===0?ex.yaw*sep:0)
    const yaw=stackYaw+((k-2)*Math.PI*2/5+spin-stackYaw)*turnK
    const radius=(R.radius+gap)*outK
    const L=S.layers[k],ringHalf=R.height[L[0]]
    const breathe=.016*att*(k%2?1:-1)
    sp.x.target=right.x*slide+Math.sin(yaw)*radius
    sp.z.target=right.z*slide+Math.cos(yaw)*radius
    sp.y.target=(rest[k]+lift+bob)*(1-downK)+breathe*closed
    sp.yaw.target=yaw
    u.dims.value[k].set(L[1]+(arc-L[1])*formK,L[2]+(R.width-L[2])*formK,L[3]+(ringHalf-L[3])*formK,S.corner+(S.bevel+.001-S.corner)*formK)
    u.bend.value[k].set(bendK/R.radius,closed,gap,0)
    physics[k].stiffness=tune.magnet/m;physics[k].damping=tune.friction/m
    if(!o.enabled||snap)for(const key of axes){sp[key].value=sp[key].target;sp[key].speed=0}
    u.place.value[k].set(sp.x.step(o.dt,physics[k]),sp.y.step(o.dt,physics[k]),sp.z.step(o.dt,physics[k]),sp.yaw.step(o.dt,physics[k]))
    const solid=smooth(.34+lag,.7+lag*.6,e)
    const glow=d===0?settle*(1-leave):0
    const prev=u.look.value[k].z
    u.look.value[k].set(solid,S.layers[k][0],prev+(glow-prev)*-Math.expm1(-o.dt*(o.enabled?6:60)),0)
   }
   snap=false
   // Gaps between neighbouring faces drive contact occlusion.
   const p=u.place.value,L=S.layers
   for(let k=0;k<5;k++){
    const above=k>0?p[k-1].y-L[k-1][3]-p[k].y-L[k][3]:9
    const below=k<4?p[k].y-L[k][3]-p[k+1].y-L[k+1][3]:9
    const blend=u.stage.value[k].w*(1-smooth(.2,.45,re))
    u.gaps.value[k].set(9+(Math.max(0,above)-9)*blend,9+(Math.max(0,below)-9)*blend,0,0)
   }
   moving=Math.abs(target-q)>1e-4||Math.abs(ringTarget-rq)>1e-4||turn.moving||cursor.moving||attention.moving||u.ringLight.value.y>.002
   for(const s of springs)moving||=s.x.moving||s.y.moving||s.z.moving||s.yaw.moving
   u.material.value=tune.material
   u.lamp.value.copy(o.lamp)
   floorUniforms.shadow.value=smooth(.55,1,e)
   floor.position.y=bottom+(-R.height[0]-.5-bottom)*ring
   floorUniforms.spread.value=1+.15*Math.abs(Math.sin(o.clock*.7))*hover*.3
   const ap=u.place.value[active]
   floorUniforms.offset.value.set(ap.x*.4*(1-leave),-ap.z*.4*(1-leave))
   // Camera position in the sculpture's space, for refraction inside each slab.
   o.camera.updateMatrixWorld();mesh.updateMatrixWorld()
   o.camera.getWorldPosition(eye);mesh.worldToLocal(eye)
   u.eye.value.copy(eye)
  },
  // Nearest layer under a viewport point, or -1.
  pick(x:number,y:number,w:number,h:number,camera:PerspectiveCamera){
   if(settle<.5||ring>.05)return -1
   let best=-1,distance=Infinity
   for(let k=0;k<5;k++){
    const p=uniforms.place.value[k]
    point.set(p.x,p.y,p.z).applyMatrix4(mesh.matrixWorld).project(camera)
    const sx=(point.x+1)*w/2,sy=(1-point.y)*h/2
    point.set(p.x+S.layers[k][1],p.y,p.z).applyMatrix4(mesh.matrixWorld).project(camera)
    const reach=Math.abs((point.x+1)*w/2-sx)*1.5+30
    const d=Math.abs(y-sy)
    if(Math.abs(x-sx)<reach&&d<distance){distance=d;best=k}
   }
   return distance<h*.12?best:-1
  },
  dispose(){geometry.dispose();shader.dispose();floor.geometry.dispose();(floor.material as ShaderMaterial).dispose()}
 }
}
