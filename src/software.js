import {boxes,components,contacts,gaps} from './package.js'
import {sheets,thickness,vias} from './wafer.js'

// Orthographic projection for computers where the browser cannot create a WebGL context.
export function software(canvas,maps){
 const c=canvas.getContext('2d')
 const smd=components(), spheres=contacts(11,.23625,4), bumps=contacts(9,.146,0)
 const ball=document.createElement('canvas')
 ball.width=ball.height=64
 const b=ball.getContext('2d'),shine=b.createRadialGradient(20,14,1,32,32,32)
 ;['#fff','#a8b6bf','#707985','#242932','#566673'].forEach((v,i)=>shine.addColorStop(i/4,v))
 b.fillStyle=shine;b.beginPath();b.arc(32,32,31,0,Math.PI*2);b.fill()
 return {
  resize(w,h,dpr){canvas.width=w*dpr;canvas.height=h*dpr},
  draw({pitch,yaw,spread,zoom,float,focus,inspect,pose}){
   const {width:w,height:h}=canvas
   const k=zoom*Math.min(w/9.6,h/(inspect?11.25:8.65))
   const C=Math.cos(yaw),S=Math.sin(yaw),a=Math.sin(pitch),b=Math.cos(pitch)
   const up=a>=0
   const project=(x,y,z)=>[w/2+k*(C*x+S*z),h/2-k*(float+(inspect?.35:.38)-.38*(pose?.detail||0)+b*y+a*(S*x-C*z))]
   const path=(points,color,edge,width=1)=>{
    c.beginPath();points.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath()
    if(color){c.fillStyle=color;c.fill()}
    if(edge){c.lineWidth=width;c.strokeStyle=edge;c.stroke()}
   }
   c.clearRect(0,0,w,h)
   function block([id,size,h,y,r,tint,map]){
    if(id<6)y+=pose?pose.offsets[id]:spread*gaps[id]
    const d=size/2,Y=y+(up?1:-1)*h/2
    const pts=[[-d,-d],[d,-d],[d,d],[-d,d]]
    const face=pts.map(([x,z])=>project(x,Y,z))
    const other=pts.map(([x,z])=>project(x,2*y-Y,z))
    const color='#'+tint.toString(16).padStart(6,'0')
    for(let i=0;i<4;i++){
     const j=(i+1)%4,dx=face[j][0]-face[i][0]
     if(dx*b>=0)continue
     const side=[face[i],face[j],other[j],other[i]]
     path(side,color);path(side,i%2?'#0008':'#0003','#b3c8d832')
    }
    path(face,color)
    if(Math.abs(a)>.002){
     c.save()
     c.setTransform(k*C,-k*S*a,k*S,k*C*a,...face[0])
     if(map&&up===(map!=='bottom'))c.drawImage(maps[map],0,0,size,size)
     if(up&&map==='top'){
      for(const [x,z,v] of smd){
       const dx=v?.05:.14,dz=v?.14:.05
       c.fillStyle='#d3bb95';c.fillRect(d+x-dx,d+z-dz,dx*2,dz*2)
       c.fillStyle='#453932';c.fillRect(d+x-dx*.75,d+z-dz*.75,dx*1.5,dz*1.5)
      }
     }
     c.restore()
    }
    const active=id<6?focus[id]>.5:pose.focus[id-6]>.5
    path(face,null,active?'#68cbff':id===0?'#d7e0ec90':'#8ec3c178',Math.max(active?2:1,k*r*.2))
   }
   function drawDie(){
    const indices=sheets.map((_,i)=>i)
    if(up)indices.reverse()
    for(const i of indices){
     const y=pose.heights[i]
     if(y>=8)continue
     if(i>=1&&i<=3&&pose.detail>.12&&pose.linkScale[i-1]>0){
      const lo=pose.heights[i+1]
      for(const [x,z] of vias){
       const at=h=>project(x*pose.width,h,z*pose.width)
       path([at(lo+(y-lo)*pose.linkScale[i-1]),at(lo)],null,pose.via>.5?'#ffb572':'#cc8e5b',Math.max(1,k*.063))
      }
     }
     block([i+6,pose.width,thickness[i]*(.075+.925*pose.detail),y,.02,i===6?0x54637a:0x825730,sheets[i]])
    }
   }
   const order=up?[5,4,3,2,1,0]:[0,1,2,3,4,5]
   for(const id of order){
    if(pose&&id===2&&pose.reveal>.06){drawDie();continue}
    if(pose&&pose.reveal>=.94)continue
    if(id===3||id===5){
     const items=id===3?bumps:spheres, radius=k*(id===3?.052:.104)
     for(const [x,z] of items){
      const [u,v]=project(x,(id===3?.052:-.348)+(pose?pose.offsets[id]:gaps[id]*spread),z)
      c.drawImage(ball,u-radius,v-radius,radius*2,radius*2)
     }
    }else{
     const layers=boxes.filter(row=>row[0]===id)
     if(up)layers.reverse()
     layers.forEach(block)
    }
   }
  }
 }
}
