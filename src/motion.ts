// Seconds, radians and scene units. Springs are expressed per unit mass.
export const motion={
 assembly:.96, hover:{stiffness:115,damping:19}, hold:{stiffness:265,damping:26},
 release:{stiffness:62,damping:11.8}, suspension:{stiffness:83,damping:12},
 dragAngle:1.12, dragTilt:.54, field:.024, idleRate:.83,
 ripple:{life:1.65,interval:.088,speed:1.32,decay:2.5,strength:.16},
 liquid:{start:.415,end:.84,viscosity:.18},
  softwareRest:2.4,idleFPS:28, softwareFPS:14, pixels:1750000, softwarePixels:375000,
 // amplitude, frequency, twist, cross section, phase
 // Keep a common winding and nearby phases during fast service changes.
 flowBlend:.36,
 flowProfiles:[
 [.32,5,4.1,.33,0],[.24,5.8,3.6,.38,.34],[.31,4.4,4.9,.29,-.24],
 [.22,6.2,4.5,.31,.48],[.265,5.5,3.9,.34,-.36]
 ],
 // Structure: the ribbon resolves into five machined layers (scene units, top to bottom).
 // kind 0 ceramic, 1 optical glass; half extents x, depth, thickness; bevel exponent.
 structure:{
  layers:[[0,.56,.41,.23],[1,.69,.52,.095],[0,.56,.41,.23],[1,.69,.52,.095],[0,.56,.41,.245]],
  // gap between faces, twist per layer (rad), edge radius, plan corner radius
  gap:.075, fan:.13, bevel:.042, corner:.16,
  pose:{pitch:.25,yaw:-.6,roll:.03},
  // Screen anchor (0-1) and share of the viewport the sculpture may use.
  desktop:{x:.28,y:.52,height:.72,width:.36}, phone:{x:.5,y:.235,height:.38,width:.6},
  follow:9, explode:{slide:.3,lift:.07,yaw:.14,spread:.045},
  mass:[1,.9,1,.9,1.12]
 },
 // CONTACT · the five layers bend into 72° segments and close into one ring.
 ring:{
  // Centre-line radius, half radial width, half height per kind (ceramic, glass).
  radius:.89, width:.17, height:[.19,.19],
  // Radial gap kept open before the magnetic close, and the cobalt joint band.
  gap:.2, joint:.018,
  pose:{pitch:.4,yaw:-.35,roll:.4},
  // Screen column and share of the viewport for the ring (y comes from the section).
  desktop:{x:.29,height:.5,width:.36}, phone:{x:.5,height:.26,width:.74},
  spin:.05, echo:1.14,
  pulse:{speed:3.1,width:.42,start:-.6,decay:.75,life:3}
 },
 profiles:[
 [.32,5,4.1,.33,0],[.22,7.3,-4,.39,1.23],[.33,3.8,5.7,.275,2.46],
 [.18,9,6.3,.31,3.69],[.265,6.6,-6.8,.34,4.92]
 ]
}
export class Spring{
 value=0
 speed=0
 target=0
 get moving(){return Math.abs(this.value-this.target)+Math.abs(this.speed)>.0005}
 step(dt:number,{stiffness,damping}:typeof motion.hover){
 // Subdivide long frames to keep the damped integrator stable.
 const steps=Math.max(1,Math.ceil(dt*120)),h=dt/steps
 for(let i=0;i<steps;i++){
 this.speed+=((this.target-this.value)*stiffness-this.speed*damping)*h
 this.value+=this.speed*h
 }
 return this.value
 }
}
