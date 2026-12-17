import {ShaderMaterial, DoubleSide, Vector2} from 'three'
// Analytic softboxes and a curved horizon, all in view space.
export function material(kind:number,lit=false){
 return new ShaderMaterial({side:DoubleSide,defines:lit?{STUDIO:1}:{},uniforms:{lamp:{value:new Vector2()},kind:{value:kind}},
 vertexShader:`
 varying vec3 n,v; varying vec2 st;
 void main(){st=uv;n=normalMatrix*normal;vec4 pos=modelViewMatrix*vec4(position,1.);v=-pos.xyz;gl_Position=projectionMatrix*pos;}`,
 fragmentShader:`
 varying vec3 n,v; varying vec2 st; uniform float kind; uniform vec2 lamp;
 void main(){
 vec3 N=normalize(n)*(gl_FrontFacing?1.:-1.),V=normalize(v), R=reflect(-V,N);
 #ifdef STUDIO
 R=normalize(R+vec3(lamp*.48,0.));
 #endif
 float edge=pow(1.-abs(dot(N,V)),3.);
 float L=dot(N,normalize(vec3(-.47,.86,.55)))*.5+.5;
 float strip=smoothstep(.84,.99,cos(9.*R.x+2.*R.y))*smoothstep(-.6,.55,R.y);
 float glint=pow(max(0.,dot(R,normalize(vec3(-.55,.65,.55)))),19.);
 float horizon=smoothstep(.0,.08,abs(R.y+.18));
 vec3 blue=vec3(.026,.064,.82);
 vec3 c=mix(vec3(.48,.59,.79),vec3(1.,1.015,1.04),smoothstep(.02,.87,L));
 c+=.095*strip+.14*glint+.06*edge;
 if(kind==1.){
 c=mix(vec3(.015,.026,.37),vec3(.16,.33,1.),L*L)+glint*.75+edge*vec3(.35,.75,1.)+.14*strip;
 }else if(kind==2.){
 c=mix(vec3(.09,.22,.64),vec3(.82,.93,1.),.5+.5*sin(11.*R.y+3.*R.x));
 c=mix(c,vec3(.96,.99,1.),edge+.46*strip);
 c*=.66+.34*horizon;c+=glint*.6;
 }else if(kind==3.){
 float a=st.y;
 float wave=.5+.5*cos(6.283*a+2.8*R.y+st.x*6.);
 c=mix(vec3(.04,.12,.91),vec3(.82,.94,1.),wave*.82+.16*L);
 c+=.29*pow(wave,7.)+.16*glint+.14*strip;
 c+=.09*pow(.5+.5*cos(a*360.),12.);
 c=mix(c,vec3(.95,.99,1.),smoothstep(.48,.5,abs(a-.5)));
 }else if(kind==4.){
 c=mix(vec3(.23,.40,.98),c,smoothstep(.0,.68,st.y));
 c*=.88+.12*sin(st.x*3.14);c+=.15*smoothstep(.45,.5,abs(st.x-.5));
 }
 #ifdef STUDIO
 float box=smoothstep(.78,.98,dot(R,normalize(vec3(.54,.68,.42))));
 float bevel=pow(1.-abs(dot(N,V)),5.);
 c+=box*.14+bevel*.055;
 if(kind==0.)c*=.945+.055*smoothstep(-.25,.65,N.y+lamp.y);
 if(kind==2.)c=mix(c,vec3(.94,.98,1.),.32*smoothstep(.94,1.,cos(R.x*12.+R.y*5.)));
 #endif
 gl_FragColor=vec4(c,1.);
 }`})
}
