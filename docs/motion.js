// Metres, Y up. The neutral right-handed demonstrator faces -Z.
import {Vector3 as V, MathUtils} from './vendor/three.module.min.js'
const v = (...args) => new V(...args)
const rad = MathUtils.degToRad
export const marks = [0, .29, .55, .76, 1]
export const phaseAt = t => marks.findLastIndex((n,i)=>i===0 || t >= (n+marks[i-1])/2)

// Keys: shoulder yaw, pelvis yaw, pelvis height, lateral shift, grip XYZ,
// racket shaft direction, free hand XYZ. Extra keys shape the drop and finish.
const ready = [0,0,.94,0,.08,1.02,-.44,.13,.66,-.75,-.12,1.16,-.5]
const set = [67,32,.885,.14,.51,1.21,.38,.14,.76,.66,.34,1.35,-.48]
const deep = [54,27,.835,.13,.62,.79,.30,-.02,-.29,1,.32,1.24,-.52]
const back = [-78,-47,.86,-.1,-.41,1.12,.35,-.24,.76,.63,-.41,1.2,.43]
const high = [14,2,1,0,.38,1.88,-.21,.21,1,-.05,-.14,1.31,-.32]
export const swings = {
 forehand:[ready,set,deep,
  [5,-13,.93,-.02,.61,1.04,-.57,.93,.12,-.29,-.46,1.31,-.36],
  [-36,-26,.977,-.11,.22,1.54,-.67,-.87,.5,-.06,-.48,1.2,-.23],
  [-61,-30,.96,-.09,-.34,1.59,-.38,-.42,.18,.94,-.44,1.4,-.35],ready],
 backhand:[ready,back,
  [-60,-33,.825,-.1,-.54,.81,.16,-.34,-.3,.9],
  [-26,-4,.92,.01,-.41,1.03,-.55,-1,.13,-.24],
  [24,20,.98,.1,.03,1.52,-.58,.78,.55,-.25],
  [58,28,.99,.09,.4,1.62,-.35,.63,.13,.84],ready],
 serve:[[42,42,.98,0,.33,1.1,-.35,-.24,.1,-1,.23,1.11,-.59],
  [73,49,.82,.05,.52,1.65,.26,-.4,.85,.28,.11,2.03,-.34],
  [56,35,.96,.01,.31,1.72,.24,-.58,-.78,.29,-.18,1.93,-.32],
  [8,1,1.12,-.06,.33,2.24,-.43,-.08,.98,-.17,-.29,1.46,-.36],
  [-28,-14,1.025,-.08,.49,1.76,-.69,-.38,-.39,-.84,-.45,1.18,-.3],
  [-40,-28,.91,-.11,-.18,.89,-.45,-.65,-.63,.42,-.57,1.09,-.11],ready],
 slice:[ready,[-74,-41,.92,-.11,-.32,1.45,.2,-.12,.84,.55,-.39,1.61,.31],
  [-64,-40,.89,-.09,-.48,1.31,.02,-.45,.5,.75,-.58,1.44,.24],
  [-49,-29,.87,.01,-.41,.99,-.6,-.95,.18,-.27,-.47,1.38,.46],
  [-40,-23,.89,.06,-.18,.91,-.79,-.68,.1,-.69,-.65,1.41,.49],
  [-26,-13,.93,.08,.26,1.15,-.79,-.22,.46,-.85,-.81,1.5,.21],ready],
 fhVolley:[ready,[44,22,.92,.03,.51,1.32,-.14,.34,.92,.08,-.08,1.35,-.55],
  [38,19,.9,.06,.6,1.24,-.25,.48,.88,.04,-.23,1.35,-.52],
  [29,14,.88,.09,.64,1.12,-.43,.8,.6,-.18,-.4,1.31,-.4],
  [25,10,.89,.11,.62,1.06,-.53,.78,.53,-.31,-.52,1.22,-.22],
  [20,6,.9,.12,.55,1.04,-.62,.61,.53,-.57,-.56,1.2,-.15],ready],
 bhVolley:[ready,[-47,-21,.92,-.04,-.22,1.35,-.3,-.46,.86,.11,-.32,1.5,-.28],
  [-47,-21,.91,-.06,-.35,1.26,-.37,-.55,.8,.02,-.47,1.44,-.08],
  [-38,-18,.89,-.09,-.48,1.13,-.54,-.74,.66,-.13,-.52,1.38,.27],
  [-30,-11,.89,-.11,-.45,1.08,-.61,-.72,.59,-.32,-.67,1.33,.31],
  [-26,-6,.9,-.12,-.43,1.06,-.69,-.55,.55,-.61,-.81,1.29,.29],ready],
 overhead:[ready,[59,40,.93,.03,.5,1.61,.28,-.15,.93,.35,.04,2,-.39],
  [48,34,.958,.01,.31,1.68,.23,-.49,-.86,.28,-.13,1.96,-.43],
  [high[0],2,1.014,0,.38,2.15,-.51,-.16,.97,-.27,-.29,1.27,-.35],
  [-18,-15,.98,-.04,.41,1.7,-.72,-.4,-.53,-.76,-.42,1.17,-.18],
  [-40,-22,.89,-.1,-.12,.85,-.46,-.7,-.5,.36,-.55,1.21,-.21],ready],
 drop:[ready,set,[51,25,.88,.08,.52,1.17,.09,.46,.54,.68,.22,1.33,-.42],
  [28,12,.86,-.03,.56,.93,-.4,.93,.22,-.26,-.31,1.26,-.41],
  [24,9,.87,-.07,.51,.87,-.49,.82,.24,-.51,-.45,1.24,-.41],
  [17,7,.89,-.08,.44,.91,-.58,.64,.32,-.68,-.52,1.18,-.29],ready]
}
const times=[0,.29,.412,.55,.65,.76,1]
function sample(keys,t){
 const i=Math.min(5,times.findLastIndex(n=>n<=t))
 const f=(t-times[i])/(times[i+1]-times[i])
 return keys[i].map((a,j)=>{
  const b=keys[i+1][j]??a, p=keys[i-1]?.[j]??a, q=keys[i+2]?.[j]??b
  return a+.5*f*(b-p+f*(2*p-5*a+4*b-q+f*(3*(a-b)+q-p)))
 })
}
// Two-bone solver keeps the elbow and knee in their anatomical bend planes.
function hinge(base,end,pole,a,b){
 const direction=end.clone().sub(base)
 const d=MathUtils.clamp(direction.length(),Math.abs(a-b)+.001,a+b-.001)
 direction.normalize()
 end.copy(base).addScaledVector(direction,d)
 const along=(a*a-b*b+d*d)/(2*d)
 const bend=pole.addScaledVector(direction,-direction.dot(pole)).normalize()
 return base.clone().addScaledVector(direction,along).addScaledVector(bend,Math.sqrt(Math.max(0,a*a-along*along)))
}
export function pose(id,t){
 const k=sample(swings[id],t), yaw=rad(k[0]), hip=rad(k[1])
 const sky=['overhead','serve'].includes(id)
 const turn=v(Math.cos(yaw),0,Math.sin(yaw)), waist=v(Math.cos(hip),0,Math.sin(hip))
 const upward=sky?Math.max(0,1-Math.abs(t-.55)*6):0
 const pelvis=v(k[3],k[2],0), neck=pelvis.clone().add(v(.045*Math.sin(yaw)-upward*.085,.532,-.105+upward*.10))
 const hand=v(...k.slice(4,7)),shaft=v(...k.slice(7,10)).normalize()
 const jump=id==='serve'?Math.max(0,k[2]-.99):0
 const tilt=sky?-.13*Math.sin(Math.PI*Math.min(t/.45,1))+.14*upward:.04*Math.sin(yaw)
 const body={pelvis,neck,yaw,hip,turn,waist,shaft,tilt,look:sky?Math.max(0,Math.sin(Math.PI*(t-.06)/.73))*1.1:0}
 for(const sign of [1,-1]){
  const right=sign===1
  const shoulder=neck.clone().addScaledVector(turn,.196*sign)
  shoulder.y+=tilt*sign
  const grip=right?hand:id==='backhand'?hand.clone().addScaledVector(shaft,.112):v(...k.slice(10,13))
  const elbow=hinge(shoulder,grip,v(.56*sign,-1,.64),.325,.386)
  const joint=pelvis.clone().addScaledVector(waist,.113*sign)
  const step=Math.sin(t*Math.PI), front=Math.sign(k[1])
  let x=sign*(.345+.11*step),z=sign*(id==='backhand'||id==='slice'||id==='bhVolley'?-.23:.22)*step
  if(sky){x=sign*(.29-.15*step);z=sign*.29*Math.sin(Math.PI*Math.min(1,t*1.42))}
  if(id.includes('Volley')||id==='drop')z-=.11*step
  const ankle=v(x,.11+jump,z)
  const knee=hinge(joint,ankle,v(.42*sign+.7*Math.sin(hip),0,-1),.455,.455)
  body[right?'r':'l']={shoulder,elbow,grip,joint,knee,ankle}
 }
 body.center=hand.clone().addScaledVector(shaft,.46)
 body.face=v(0,id==='drop'?.64:id==='slice'?.35:id.includes('Volley')?.18:sky?-.22:-.065,-1)
 body.face.addScaledVector(shaft,-body.face.dot(shaft)).normalize()
 return body
}
export function ballAt(id,t,contact){
 const d=t-.55,b=contact.clone()
 if(id==='serve'&&d<0){
  if(t<.13)return pose(id,t).l.grip.clone().add(v(0,.07,0))
  const start=pose(id,.13).l.grip, f=(t-.13)/.42
  return start.lerp(b,f).add(v(0,3.6*f*(1-f),0))
 }
 if(id==='overhead'&&d<0)return b.add(v(-d,.8*-d-6*d,-3*Math.abs(d)))
 const drop=id==='drop'
 b.x+=d*(d>0?-.72:.3)
 b.z-=Math.abs(d)*(d<0?5:drop?3.6:9)
 b.y+=d<0?(id.includes('Volley')?-1:2)*d-2*d*d:((id==='serve'||id==='overhead'?-2.5:drop?2.05:1.7)*d-4*d*d)
 if(b.y<.034)b.y=.034+(.034-b.y)*.68
 return b
}
