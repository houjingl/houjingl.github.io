import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

// Plan view of the teaching model. All XY layouts use normalized coordinates.
export const sheets=['seal','m4','m3','m2','m1','gates','silicon']
export const thickness=[.058,.085,.085,.085,.085,.073,.245]
export const vias=[]
for(let i=-4;i<=4;i++){
 for(let j=-4;j<=4;j++){
  if(Math.abs(i)===4||Math.abs(j)===4||(i+j)%3===0)vias.push([i*.1,j*.1])
 }
}
function face(){
 const surface=document.createElement('canvas')
 surface.width=surface.height=768
 const c=surface.getContext('2d')
 c.scale(768,768)
 c.translate(.5,.5)
 return c
}
function fill(c,base,x=-.5,y=-.5,w=1,h=1){
 c.fillStyle=base
 c.fillRect(x,y,w,h)
}
function stroke(c,pts,ink,width){
 c.lineWidth=width
 c.strokeStyle=ink
 c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()
}
function track(c,level){
 const pass=level===0
 fill(c,pass?'#1b3548':'#19222b')
 c.save()
 if(level%2)c.rotate(Math.PI/2)
 const copper=c.createLinearGradient(-.5,-.5,.48,.28)
 const stops=pass?['#40627a','#7dabc2','#2d4c63']:['#8e4c2b','#f8be82','#a95e36']
 stops.forEach((color,i)=>copper.addColorStop(i/2,color))
 for(let i=-4;i<=4;i++){
  const x=i/10
  for(let lane=-4;lane<=4;lane++){
   const dx=x+lane*.009,side=(i+level)%2?1:-1
   const y=(((i+5)*7+level*3)%8-4)*.087
   const pts=[[dx,-.46],[dx,y-.15],[dx+side*.035,y-.115],[dx+side*.035,y+.06],[dx,y+.095],[dx,.46]]
   stroke(c,pts,copper,lane===0?.005:.0028)
   for(const end of [-.46,.46])fill(c,'#f8cc9c',dx-.002,end,.005,.009)
  }
 }
 c.restore()
 for(const [x,y] of vias){
  fill(c,'#1a2026',x-.024,y-.024,.048,.048)
  fill(c,pass?'#b5cad3':'#db935c',x-.018,y-.018,.036,.036)
  fill(c,pass?'#819faf':'#6c4027',x-.011,y-.011,.022,.022)
 }
 if(pass){
  fill(c,'#0e243a88')
  for(let i=0;i<4;i++){
   for(let j=-8;j<=8;j++)fill(c,'#ebba87',j*.051-.015,-.466,.03,.032)
   c.rotate(Math.PI/2)
  }
 }
 c.strokeStyle=pass?'#b9edff':'#eeae71';c.lineWidth=.004;c.strokeRect(-.478,-.478,.956,.956)
}
export function dieMaps(){
 const images={}
 sheets.forEach((name,i)=>{
  const c=face()
  if(i<=4)track(c,i)
  if(i===5){
   fill(c,'#142a3b')
   for(let x=-4;x<=4;x++){
    for(let z=-3;z<=3;z++){
     fill(c,'#315366',x*.103-.046,z*.128-.05,.092,.1)
     for(let j=-2;j<=2;j++)fill(c,'#84b7c0',x*.103-.045,z*.128+j*.017-.002,.09,.004)
     fill(c,'#ac6f4b',x*.103-.007,z*.128-.054,.014,.108)
    }
   }
  }
  if(i===6){
   const crystal=c.createLinearGradient(-.5,.5,.47,-.49)
   ;['#142539','#51647b','#97b0bb','#344f76','#203249','#55687c'].forEach((t,j)=>crystal.addColorStop(j/5,t))
   fill(c,crystal)
   for(let x=-12;x<=12;x++){
    for(let z=-12;z<=12;z++){
     fill(c,(x*z)%3?'#091c3538':'#1829406a',x*.04-.019,z*.04-.019,.038,.038)
     fill(c,'#b1e3f350',x*.04-.014,z*.04-.014,.028,.0014)
    }
   }
   c.strokeStyle='#bbd5ef';c.lineWidth=.003;c.strokeRect(-.48,-.48,.96,.96)
  }
  images[name]=c.canvas
 })
 return images
}

// One draw per component family; the via columns always meet both adjacent sheets.
export function dieModel(model,finish,highlights){
 const core=new T.Group()
 model.add(core)
 const planes=sheets.map((name,i)=>{
  const node=new T.Group()
  const side=i===0?0x668fa9:i===6?0x516883:0x363e47
  const geom=new RoundedBoxGeometry(1,thickness[i],1,2,.006)
  node.add(new T.Mesh(geom,finish(6+i,side,.57,name)))
  if(i>=1&&i<=4){
   const bevel=new T.Mesh(new T.BoxGeometry(1.001,.018,1.001),finish(6+i,0xd08f58,.64))
   bevel.position.y=.013;node.add(bevel)
  }
  core.add(node);return node
 })
 const links=[1,2,3].map(i=>{
  const mesh=new T.InstancedMesh(new T.CylinderGeometry(.008,.01,1,10),finish(13,0xc47743,.49),vias.length)
  vias.forEach(([x,z],j)=>mesh.setMatrixAt(j,new T.Matrix4().makeTranslation(x,0,z)))
  core.add(mesh)
  return mesh
 })
 const gates=planes[5]
 function tile(w,h,d,y,offsets,hex){
  const mesh=new T.InstancedMesh(new T.BoxGeometry(w,h,d),finish(11,hex,.55),63*offsets.length)
  let n=0
  for(let x=-4;x<=4;x++)for(let z=-3;z<=3;z++)for(const offset of offsets){
   mesh.setMatrixAt(n++,new T.Matrix4().makeTranslation(x*.103+offset,y,z*.128))
  }
  gates.add(mesh)
 }
 tile(.03,.11,.075,.088,[-.028,.028],0x799fa9)
 tile(.016,.17,.105,.125,[0],0xd58549)
 tile(.012,.06,.03,.167,[-.028,.028],0xe3b378)
 return pose=>{
  core.visible=!!pose&&pose.reveal>.06
  if(!core.visible)return
  const {width,heights,focus,detail,via}=pose
  core.scale.set(width,1,width)
  planes.forEach((node,i)=>{
   node.position.y=heights[i]
   node.scale.y=.075+.925*detail
   node.visible=heights[i]<8
   highlights[6+i].value=focus[i]*.85
  })
  highlights[13].value=via*.28
  links.forEach((mesh,j)=>{
   const hi=heights[j+1],lo=heights[j+2]
   mesh.scale.y=(hi-lo)*pose.linkScale[j]
   mesh.visible=hi<7&&detail>.12&&mesh.scale.y>.01
   mesh.position.y=lo+mesh.scale.y/2
  })
 }
}
