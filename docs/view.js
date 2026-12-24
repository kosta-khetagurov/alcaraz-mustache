import * as T from 'three'
import {OrbitControls} from './vendor/OrbitControls.js'
import {pose,ballAt} from './motion.js'

const vec=(...a)=>new T.Vector3(...a), up=vec(0,1,0)
const lemon=0xd3fc3d
function group(parent){const g=new T.Group();parent.add(g);return g}
function material(color,roughness=.64){return new T.MeshStandardMaterial({color,roughness})}
function mesh(parent,geo,mat,x=0,y=0,z=0){
 const m=new T.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m)
 m.castShadow=m.receiveShadow=true
 return m
}
const sphere=new T.SphereGeometry(1,32,22)
function oval(parent,mat,w,h,d,...pos){
 const m=mesh(parent,sphere,mat,...pos);m.scale.set(w,h,d);return m
}
function tube(parent,points,r,mat,closed=false,segments=32){
 return mesh(parent,new T.TubeGeometry(new T.CatmullRomCurve3(points,closed),segments,r,8,closed),mat)
}
// Cross sections run along local Y. Each row gives height, X radius and Z radius.
function shape(parent,mat,rows){
 const g=new T.LatheGeometry(rows.map(([y,r])=>new T.Vector2(r,y)),32)
 const attr=g.attributes.position
 for(let i=0;i<attr.count;i++){
  const [y,r,depth=r,offset=0]=rows[i%rows.length]
  attr.setZ(i,attr.getZ(i)*depth/r+offset)
 }
 g.computeVertexNormals()
 return mesh(parent,g,mat)
}
function follow(obj,a,b,stretch=true){
 obj.position.copy(a)
 const axis=b.clone().sub(a)
 if(stretch)obj.scale.y=axis.length()
 obj.quaternion.setFromUnitVectors(up,axis.normalize())
}
function rod(parent,r,mat){
 return mesh(parent,new T.CylinderGeometry(r,r,1,12).translate(0,.5,0),mat)
}
function makeRacket(parent){
 const racket=group(parent), frame=material(0x172236,.29), edge=material(lemon)
 const line=new T.LineBasicMaterial({color:0xb8cad5,transparent:true,opacity:.76})
 mesh(racket,new T.CylinderGeometry(.017,.019,.205,18),material(0xeeeeea),0,.034)
 for(let i=0;i<14;i++)mesh(racket,new T.TorusGeometry(.0185,.00095,6,20),material(0xb6bac1),0,-.057+i*.014).rotation.x=Math.PI/2
 mesh(racket,new T.CylinderGeometry(.021,.022,.016,16),frame,0,-.07)
 for(const sign of [1,-1]){
  const arm=tube(racket,[vec(0,.13),vec(.023*sign,.222),vec(.102*sign,.352)],.011,frame)
  arm.scale.z=1.16
  tube(racket,[vec(.009*sign,.172,-.011),vec(.033*sign,.239,-.011),vec(.071*sign,.305,-.011)],.003,edge)
 }
 const points=[],strings=[]
 for(let i=0;i<64;i++){
  const theta=i/32*Math.PI;points.push(vec(.127*Math.sin(theta),.46+.165*Math.cos(theta),0))
 }
 tube(racket,points,.0105,frame,true,80)
 for(const z of [-.01,.01])tube(racket,points.map(p=>p.clone().add(vec(0,0,z))),.0025,edge,true,80)
 for(let i=-10;i<=10;i++){
  const x=i/11,y=Math.sqrt(1-x*x)
  strings.push(vec(.127*x,.46-.165*y),vec(.127*x,.46+.165*y),vec(-.127*y,.46+.165*x),vec(.127*y,.46+.165*x))
 }
 racket.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(strings),line))
 return racket
}
function athlete(scene){
 const root=group(scene),white=material(0xf4f6ff),body=material(0xc2cddd,.45),dark=material(0x16243a),shade=material(0x33476a),stripe=material(0xb5c5d7),accent=material(lemon)
 const chest=group(root),head=group(root),shorts=group(root),racket=makeRacket(root)
 shape(chest,white,[[-.07,.185,.129],[0,.194,.135],[.04,.189,.136],[.055,.195,.138],[.07,.188,.134],[.14,.169,.122],[.22,.175,.119],[.35,.215,.146,-.014],[.42,.232,.146,-.017],[.49,.234,.127],[.543,.203,.102],[.59,.099,.085],[.597,.055]])
 for(const side of [-1,1]){
  tube(chest,[vec(side*.207,.47,-.054),vec(side*.166,.27,-.043),vec(side*.167,.12,-.05),vec(side*.181,.021,-.043)],.004,stripe)
  tube(chest,[vec(side*.072,.57,-.06),vec(side*.136,.53,-.091),vec(side*.194,.493,-.08)],.004,stripe)
 }
 oval(chest,dark,.098,.028,.092,0,.57,0)
 oval(chest,body,.076,.128,.078,0,.614,0)
 tube(chest,[vec(-.096,.386,-.153),vec(-.132,.40,-.14),vec(-.141,.416,-.131)],.008,dark)
 shape(head,body,[[-.114,.035,.056,-.044],[-.093,.071,.092,-.022],[-.047,.088,.104,-.009],[.002,.094,.112],[.064,.096,.105,.008],[.104,.082,.091,.011],[.136,.051,.06,.014],[.146,.001,.001,.014]])
 for(const s of [-1,1])oval(head,body,.015,.031,.019,s*.091,-.021,.005)
 shape(head,white,[[.022,.099,.115],[.029,.102,.116],[.063,.102,.115,.005],[.065,.096,.111,.005]])
 oval(head,white,.102,.085,.118,0,.08,.014)
 oval(head,white,.122,.014,.093,0,.045,-.102).rotation.x=-.14
 oval(shorts,dark,.197,.162,.143,0,-.051,.002)
 const limbs=[]
 for(const side of [1,-1]){
  const upper=group(root),lower=group(root),palm=group(root)
  oval(upper,body,.069,.58,.073,0,.49)
  shape(upper,white,[[-.241,.014],[-.205,.062],[-.1,.092],[.04,.101],[.32,.093],[.55,.088],[.58,.07]])
  shape(upper,stripe,[[.522,.089],[.555,.089]])
  oval(lower,body,.054,.145,.054,0,0)
  shape(lower,body,[[0,.052],[.17,.061],[.29,.058],[.64,.038],[.82,.033],[1,.03]])
  shape(lower,side===1?accent:white,[[.57,.046],[.59,.048],[.79,.043],[.8,.037]])
  oval(palm,body,.045,.072,.041)
  for(let i=-2;i<2;i++)oval(palm,body,.034,.011,.022,0,i*.021+.01,-.025)
  oval(palm,body,.024,.046,.018,.026*side,.015,-.014).rotation.z=.55*side
  const thigh=group(root),calf=group(root),shoe=group(root)
  shape(thigh,body,[[.15,.102],[.38,.109],[.65,.088],[.95,.063],[1,.059]])
  shape(thigh,dark,[[-.07,.106],[.08,.13],[.31,.132],[.56,.123],[.62,.128],[.649,.122],[.65,.084]])
  tube(thigh,[vec(.12*side,.15,-.029),vec(.128*side,.31,-.023),vec(.122*side,.59,-.023)],.006,shade)
  shape(thigh,shade,[[.603,.129],[.624,.131]])
  oval(calf,body,.065,.16,.067,0,0)
  shape(calf,body,[[0,.06],[.21,.068,.073,.009],[.36,.061,.067,.01],[.75,.038],[1,.041]])
  shape(calf,white,[[.54,.058],[.56,.059],[.62,.056],[.78,.048],[1.04,.047]])
  shape(calf,dark,[[.585,.059],[.61,.058]])
  oval(shoe,dark,.076,.038,.152,0,-.072,-.041)
  oval(shoe,white,.078,.041,.156,0,-.063,-.042)
  oval(shoe,white,.073,.056,.132,0,-.042,-.055)
  oval(shoe,stripe,.065,.067,.079,0,-.016,.011)
  tube(shoe,[vec(.063*side,-.033,.041),vec(.075*side,-.047,-.056),vec(.064*side,-.027,-.103)],.009,accent)
  for(let j=0;j<4;j++)tube(shoe,[vec(-.035,-.009,-.038-.015*j),vec(0,.016,-.039-.015*j),vec(.035,-.009,-.038-.015*j)],.004,white)
  limbs.push({side,upper,lower,palm,thigh,calf,shoe})
 }
 const joints=group(root),axes=group(root)
 const dot=new T.MeshBasicMaterial({color:lemon,depthTest:false})
 const nodes=Array.from({length:12},()=>oval(joints,dot,.022,.022,.022))
 const bars=[lemon,0x5fe5ff].map(color=>rod(axes,.007,new T.MeshBasicMaterial({color,depthTest:false})))
 for(const obj of [...nodes,...bars])obj.renderOrder=5
 function update(p){
  follow(chest,p.pelvis,p.neck,false)
  chest.rotateY(-p.yaw);chest.rotateZ(p.tilt*.65)
  shorts.position.copy(p.pelvis);shorts.rotation.y=-p.hip
  head.position.copy(p.neck).add(vec(0,.215,-.038))
  head.rotation.set(.18+p.yaw*.04-p.look,-p.yaw*.36-.33,-.05,'YXZ')
  for(const [i,l] of limbs.entries()){
   const a=i===0?p.r:p.l
   follow(l.upper,a.shoulder,a.elbow);follow(l.lower,a.elbow,a.grip)
   l.palm.position.copy(a.grip);l.palm.quaternion.setFromUnitVectors(up,i===0?p.shaft:a.grip.clone().sub(a.elbow).normalize())
   follow(l.thigh,a.joint,a.knee);follow(l.calf,a.knee,a.ankle)
   l.shoe.position.copy(a.ankle);l.shoe.rotation.y=-.37*l.side-.58*p.hip
   ;[a.shoulder,a.elbow,a.grip,a.joint,a.knee,a.ankle].forEach((point,j)=>nodes[6*i+j].position.copy(point))
  }
  follow(bars[0],p.l.shoulder.clone().addScaledVector(p.turn,-.15),p.r.shoulder.clone().addScaledVector(p.turn,.15))
  follow(bars[1],p.l.joint.clone().addScaledVector(p.waist,-.2),p.r.joint.clone().addScaledVector(p.waist,.2))
  racket.position.copy(p.r.grip)
  racket.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(p.shaft.clone().cross(p.face),p.shaft,p.face))
 }
 return {update,joints,axes}
}

function court(scene){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=512
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='#2b5487';ctx.fillRect(0,0,512,512)
 for(let i=0;i<23000;i++){
  ctx.fillStyle=i%2?'#ffffff0a':'#101c320f'
  ctx.fillRect(Math.random()*512,Math.random()*512,2,2)
 }
 ctx.strokeStyle='#91b6de25';ctx.strokeRect(0,0,512,512)
 const tex=new T.CanvasTexture(canvas);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(48,48);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
 const floor=mesh(scene,new T.PlaneGeometry(36,36),new T.MeshStandardMaterial({map:tex}))
 floor.rotation.x=-Math.PI/2;floor.castShadow=false
 const white=material(0xc6def1)
 function line(x,z,w,h){
  const m=mesh(scene,new T.PlaneGeometry(w,h),white,x,.002,z)
  m.rotation.x=-Math.PI/2;m.castShadow=false
 }
 line(0,.85,10.98,.048);line(0,.745,.045,.21)
 for(const x of [-5.48,-4.11,4.11,5.48])line(x,-7,.047,15.7)
 line(0,-4.65,8.24,.05);line(0,-8,.05,6.7)
 // Beyond the baseline, keep the practice area subdued from the front.
 for(const x of [-4.11,4.11])line(x,4.8,.045,7.9)
 line(0,5.5,8.24,.047)
 const ambient=new T.HemisphereLight(0xe4f1ff,0x89a7d2,1.63)
 scene.add(ambient)
 const key=new T.DirectionalLight(0xfff5e5,2.25)
 key.position.set(3.5,6,-3);key.castShadow=true;key.shadow.mapSize.set(1536,1536)
 Object.assign(key.shadow.camera,{near:.5,far:17,left:-3,right:3,bottom:-3,top:3})
 key.shadow.bias=-.0003;key.shadow.normalBias=.012;key.shadow.radius=3
 scene.add(key)
 const rim=new T.DirectionalLight(0xaddfff,2.4);rim.position.set(-2,3,4);scene.add(rim)
 const shadow=document.createElement('canvas');shadow.width=shadow.height=128
 const pen=shadow.getContext('2d'),g=pen.createRadialGradient(64,64,0,64,64,64)
 g.addColorStop(0,'#0712289c');g.addColorStop(.5,'#07122855');g.addColorStop(1,'#07122800')
 pen.fillStyle=g;pen.fillRect(0,0,128,128)
 const s=mesh(scene,new T.PlaneGeometry(2.25,.97),new T.MeshBasicMaterial({map:new T.CanvasTexture(shadow),transparent:true,depthWrite:false}),0,.006,0)
 s.rotation.x=-Math.PI/2;s.castShadow=false
}
function trail(path,id){
 while(path.children.length){
  const m=path.children[0];path.remove(m);m.geometry.dispose();m.material.dispose()
 }
 const points=Array.from({length:110},(_,i)=>pose(id,.277+.486*i/109).center)
 const curve=new T.CatmullRomCurve3(points)
 for(const [width,opacity] of [[.032,.055],[.018,.14],[.006,1]]){
  const mat=new T.MeshBasicMaterial({color:lemon,transparent:true,opacity,depthWrite:false})
  const geo=new T.TubeGeometry(curve,128,width,8,false)
  const count=geo.attributes.position.count,colors=[]
  for(let i=0;i<count;i++){
   const f=Math.min(1,Math.sin(i/count*Math.PI)*1.8)
   colors.push(.12+.88*f,.32+.68*f,.92*f+.08)
  }
  mat.vertexColors=true
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  const m=mesh(path,geo,mat);m.castShadow=false
 }
 for(const u of [.25,.82]){
  const m=mesh(path,new T.ConeGeometry(.031,.084,16),new T.MeshBasicMaterial({color:lemon}))
  m.position.copy(curve.getPoint(u));m.quaternion.setFromUnitVectors(up,curve.getTangent(u))
 }
}
export function createViewer(host,changeAngle){
 const scene=new T.Scene(),renderer=new T.WebGLRenderer({alpha:true,antialias:true})
 renderer.setPixelRatio(Math.min(devicePixelRatio,2))
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 host.append(renderer.domElement)
 scene.fog=new T.FogExp2(0x091528,.102)
 court(scene)
 const camera=new T.PerspectiveCamera(27,1,.05,55)
 const orbit=new OrbitControls(camera,renderer.domElement)
 orbit.enablePan=false;orbit.maxPolarAngle=Math.PI/2-.035
 const model=athlete(scene),path=group(scene),ball=group(scene)
 oval(ball,new T.MeshBasicMaterial({color:0xe1ff39}),.036,.036,.036)
 const seam=Array.from({length:48},(_,i)=>{
  const a=i*Math.PI/24,b=.65*Math.sin(2*a)
  return vec(Math.cos(a)*Math.cos(b),Math.sin(a)*Math.cos(b),Math.sin(b)).multiplyScalar(.036)
 })
 tube(ball,seam,.0019,new T.MeshBasicMaterial({color:0xffffff}),true,60)
 let id,contact,current,angle='free',width,height,base,layer={path:true,joints:false,axes:false,labels:true}
 const tag=document.querySelector('#callout')
 function draw(){
  if(!current||!width)return
  renderer.render(scene,camera)
  const pt=current.anchor.clone().project(camera),x=(pt.x+1)*width/2,y=(1-pt.y)*height/2
  tag.hidden=!layer.labels||x<12||x>width-12||y<12||y>height-12
  tag.style.left=x+'px';tag.style.top=y+'px'
  tag.classList.toggle('left',x>width/2)
  tag.classList.toggle('below',y<95)
 }
 function preset(view){
  angle=view
  const tall=['serve','overhead'].includes(id)
  const side=['backhand','bhVolley','slice'].includes(id)?-1:1
  orbit.target.set(.16*side,tall?1.38:.96,0)
  const position={free:[-.42*side,.245,-1],front:[0,.12,-1],side:[side,.16,-.01],rear:[0,.16,1],top:[0,1,.001]}
  camera.position.fromArray(position[view]).setLength(base).add(orbit.target)
  orbit.update();changeAngle(view);draw()
 }
 function resize(){
  if(!host.clientWidth||!host.clientHeight)return
  const old=base
  width=host.clientWidth;height=host.clientHeight
  camera.aspect=width/height;camera.updateProjectionMatrix()
  renderer.setSize(width,height,false)
  base=Math.max(['serve','overhead'].includes(id)?7.37:5.19,5.95/camera.aspect)
  orbit.minDistance=base*.43;orbit.maxDistance=base*2
  if(old)camera.position.sub(orbit.target).multiplyScalar(base/old).add(orbit.target)
  orbit.update();draw()
 }
 orbit.addEventListener('change',draw)
 renderer.domElement.addEventListener('pointermove',e=>{if(e.buttons===1){angle='free';changeAngle(angle)}})
 new ResizeObserver(resize).observe(host)
 function show(t,phase){
  const p=pose(id,t);model.update(p)
  ball.position.copy(ballAt(id,t,contact));ball.rotation.x=t*14
  const anchor=[p.r.grip,p.r.shoulder,p.center,p.r.grip,p.l.knee][phase]
  current={anchor};draw()
 }
 return {
  select(name){id=name;const p=pose(id,.55);contact=p.center.clone().addScaledVector(p.face,.036);trail(path,id);resize();preset('free')},
  preset,show,
  zoom(factor){camera.position.sub(orbit.target).multiplyScalar(factor).add(orbit.target);orbit.update()},
  layers(state){layer=state;path.visible=state.path;model.joints.visible=state.joints;model.axes.visible=state.axes;draw()}
 }
}
