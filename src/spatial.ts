// Camera travel in world units, rotation in degrees, text in CSS pixels.
export const defaults = {
 enabled:true, intensity:1, travel:.72, rotation:1.7, stiffness:108, damping:21,
 sensitivity:1, light:1, type:52, float:1, deformation:1, surface:1,
 core:1, flow:1.14, parallax:true, objects:true, legacy:false,
 horizontal:.86, vertical:.57, speed:6.5, scroll:.12,
 // Structure (Cómo trabajamos)
 structure:1.1, separation:1, magnet:150, friction:23, hover:1, material:1,
 framing:1, timing:1, reach:1
}
export type Settings=typeof defaults
export const settings={...defaults}

// Exact solution of a unit-mass spring for a piecewise constant target.
// Keep damping near critical even at the extremes of the tuning controls.
export class Axis {
 value=0
 velocity=0
 target=0
 get moving(){return Math.abs(this.velocity)+Math.abs(this.target-this.value)>.00015}
 step(seconds:number){
  const k=settings.stiffness,omega=Math.sqrt(k)
  const a=Math.max(.88*omega,settings.damping/2)
  const d=a*a-k,delta=this.value-this.target,v=this.velocity
  const b=Math.sqrt(Math.abs(d))
  const c=d<0?Math.cos(b*seconds):Math.cosh(b*seconds)
  const s=b<1e-6?seconds:(d<0?Math.sin(b*seconds):Math.sinh(b*seconds))/b
  const decay=Math.exp(-a*seconds)
  this.value=this.target+decay*(c*delta+s*(v+a*delta))
  this.velocity=decay*(c*v-s*(k*delta+a*v))
  return this.value
 }
}
export const change='asystems:motion'

// The cursor is normalized to [-.5, .5]. This layer never rotates the camera.
export function follow(position:{x:number,y:number},x:number,y:number,dt:number,gain:number){
 const alpha=-Math.expm1(-settings.speed*dt)
 const dx=x*gain*settings.horizontal-position.x
 const dy=-y*gain*settings.vertical-position.y
 position.x+=dx*alpha
 position.y+=dy*alpha
 return Math.abs(dx)+Math.abs(dy)>.0001
}
