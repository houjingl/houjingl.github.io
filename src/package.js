import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {lidTexture,substrateTexture,dieTexture} from './surfaces.js'
import {dieMaps,dieModel} from './wafer.js'

export const parts=[
 ['Heat spreader','金属顶盖','The brushed lid spreads heat from the die across a larger area. Turn it face up to inspect the laser markings.','拉丝金属顶盖把晶粒的热量扩散到更大面积。俯视可查看激光刻字。'],
 ['Thermal interface','导热层','A thin layer fills microscopic gaps between the die and the lid to improve heat transfer.','薄薄的导热材料填补晶粒与顶盖之间的微小空隙，改善热传导。'],
 ['Silicon die','硅晶粒','The silicon carries the circuits. A stylized floorplan is shown here to make their layout visible.','电路集成在硅晶粒内。这里用示意性的平面布局展示内部结构。'],
 ['Microbumps','微凸点','These small contacts connect the die to the package substrate.','微小的金属触点将晶粒与封装基板相连。'],
 ['Substrate','封装基板','Copper traces fan out from the fine pitch of the die to the wider spacing of the solder balls.','铜走线把密集的晶粒触点引向间距更大的焊球阵列。'],
 ['Solder balls','焊球阵列','The ball grid array connects the package to a circuit board. Flip the model over to see the contacts.','球栅阵列将封装连接到电路板。翻转模型即可查看底部触点。']
]
export const gaps=[2.35,1.21,.36,-.49,-1.24,-2.38]
export function surfaces(){
 return {lid:lidTexture(),top:substrateTexture(),bottom:substrateTexture(true),die:dieTexture(),...dieMaps()}
}

// All part dimensions share the same coordinate system, including the low-power renderer.
export const boxes=[
 // layer, width, thickness, y, corner radius, finish, face
 [0,4.78,.21,.765,.085,0x788491,'lid'],
 [0,5.03,.21,.563,.074,0x475361],
 [0,5.12,.064,.449,.029,0xadb4ba],
 [0,5.02,.062,.392,.028,0x313943],
 [0,4.98,.065,.336,.022,0x945d3c],
 [1,2.82,.045,.281,.018,0xaab5bd],
 [2,2.93,.125,.196,.023,0x68788c,'die'],
 [2,2.94,.03,.12,.012,0xc88654],
 [4,6,.145,-.075,.055,0x183c35,'top'],
 [4,5.98,.026,-.155,.011,0xba8050],
 [4,6,.084,-.206,.027,0x162f31,'bottom']
]
export function contacts(n,pitch,skip){
 const positions=[]
 for(let x=-n;x<=n;x++)for(let z=-n;z<=n;z++){
  if(Math.abs(x)<skip&&Math.abs(z)<skip)continue
  positions.push([x*pitch,z*pitch])
 }
 return positions
}
export function components(){
 const list=[]
 for(let side=0;side<4;side++){
  const s=side%2===0?1:-1,axis=side<2
  for(let i=-11;i<=11;i++){
   if([0,4,8].includes(Math.abs(i)))continue
   const a=i*.207,b=s*2.733
   list.push([axis?a:b,axis?b:a,axis])
  }
 }
 return list
}

// Analytic studio lights: the bright strips reflect in the actual bevel normals.
const vertex=`
 varying vec3 n;
 varying vec3 localN;
 varying vec3 positionV;
 varying vec2 tex;
 void main(){
   vec4 p=vec4(position,1.);
   #ifdef USE_INSTANCING
     p=instanceMatrix*p;
   #endif
   vec4 vp=modelViewMatrix*p;
   positionV=vp.xyz;
   n=normalMatrix*normal;
   localN=normal;
   tex=uv;
   gl_Position=projectionMatrix*vp;
 }`
const fragment=`
 varying vec3 n;
 varying vec3 localN;
 varying vec3 positionV;
 varying vec2 tex;
 uniform vec3 pigment;
 uniform float focus;
 uniform sampler2D sheet;
 uniform float face;
 uniform float polish;
 uniform float lift;
 float rect(vec3 r, vec3 L, vec2 size) {
   vec3 u=normalize(cross(vec3(0.,1.,0.),L));
   vec3 v=cross(L,u);
   vec2 q=abs(vec2(dot(r,u),dot(r,v)))/size;
   return smoothstep(.15,.5,dot(r,L))*(1.-smoothstep(.28,1.2,max(q.x,q.y)));
 }
 void main(){
   vec3 N=normalize(n);
   vec3 V=normalize(-positionV);
   vec3 R=reflect(-V,N);
   float edge=pow(1.-clamp(dot(N,V),0.,1.),3.);
   float diffuse=.47+.45*max(0.,dot(N,normalize(vec3(-.6,1.,.38))))+.16*max(0.,N.z);
   vec3 base=pigment*diffuse;
   float mapped=step(.999,localN.y*sign(face))*step(.5,abs(face));
   vec3 art=texture2D(sheet,tex).rgb;
   if(mapped>.5){
     base=art*(.77+.36*max(0.,N.y));
     if(face==2.){
       float sweep=dot(tex,vec2(.9,-.39))+.54*N.x-.33*V.x;
       base+=.13*exp(-pow(abs(sweep+.04)*4.3,2.))*vec3(.85,.95,1.);
     }
     if(abs(face)==1.)base*=mix(.58,1.,smoothstep(.39,.47,max(abs(tex.x-.5),abs(tex.y-.5)))+lift*.36);
   }
   vec3 strip=vec3(.96,.98,1.)*rect(R,normalize(vec3(-.72,.62,.5)),vec2(.15,.95))
    +vec3(.65,.82,1.)*rect(R,normalize(vec3(.86,.5,-.3)),vec2(.25,.82))
    +vec3(.94,.92,.88)*rect(R,normalize(vec3(.15,1.,-.62)),vec2(.9,.12))
    +vec3(.69,.77,.91)*rect(R,normalize(vec3(.46,-.42,.89)),vec2(.8,.09));
   vec3 light=strip*mix(polish,.095,mapped);
   vec3 rim=vec3(.58,.76,1.)*(.05+polish*.45)*edge;
   vec3 color=base+light+rim+focus*vec3(.075,.29,.47)*(.53+edge);
   if(face==3.)color+=focus*vec3(.09,.6,.94)*(1.-smoothstep(.004,.021,min(min(tex.x,tex.y),min(1.-tex.x,1.-tex.y))));
   gl_FragColor=vec4(color,1.);
 }`

export function makeRenderer(canvas, maps) {
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'})
 if(!gl)return null
 const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true})
 renderer.setClearColor(0,0)
 const scene=new T.Scene(), model=new T.Group(), camera=new T.PerspectiveCamera(24,1,.1,100)
 camera.position.z=17
 scene.add(model)
 const groups=parts.map(()=>new T.Group())
 model.add(...groups)
 const textures={}
 for(const [name,source] of Object.entries(maps)){
  const tex=textures[name]=new T.CanvasTexture(source)
  tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy())
 }
 const highlights=Array.from({length:14},()=>({value:0})),lift={value:0}
 function finish(layer,hex,polish,face){
  const pigment=new T.Color(hex).convertLinearToSRGB()
  const sign=face==='bottom'?-1:face==='lid'?2:!face?0:layer>=6?3:1
  return new T.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,
   uniforms:{pigment:{value:pigment},polish:{value:polish},face:{value:sign},
    sheet:{value:textures[face]||textures.top},focus:highlights[layer],lift}})
 }
 for(const [layer,w,h,y,r,col,face] of boxes){
  const mesh=new T.Mesh(new RoundedBoxGeometry(w,h,w,3,r),finish(layer,col,layer===4?.21:.65,face))
  mesh.position.y=y;groups[layer].add(mesh)
 }
 function batch(layer,geometry,material,points){
  const mesh=new T.InstancedMesh(geometry,material,points.length)
  points.forEach(([x,y,z],i)=>mesh.setMatrixAt(i,new T.Matrix4().makeTranslation(x,y,z)))
  groups[layer].add(mesh)
 }
 const low=matchMedia('(max-width:820px),(max-width:1100px) and (orientation:portrait)').matches
 for(const [layer,n,step,skip,y,r] of [[5,11,.23625,4,-.348,.104],[3,9,.146,0,.052,.052]]){
  const coords=contacts(n,step,skip).map(([x,z])=>[x,y,z])
  batch(layer,new T.SphereGeometry(r,low?8:14,low?6:10),finish(layer,layer===5?0x858f9e:0xc88654,.92),coords)
 }
 for(const vertical of [true,false]){
  const chips=components().filter(c=>c[2]===vertical)
  function smd(w,d,h,y,col,offsets,polish){
   const geom=new RoundedBoxGeometry(vertical?w:d,h,vertical?d:w,1,.009)
   batch(4,geom,finish(4,col,polish),chips.flatMap(([x,z])=>offsets.map(k=>[x+(vertical?0:k),y,z+(vertical?k:0)])))
  }
  smd(.122,.294,.017,.008,0xbe8855,[0],.25)
  smd(.098,.17,.076,.052,0x382e27,[0],.12)
  smd(.105,.062,.083,.055,0xb6b5ab,[-.099,.099],.68)
 }
 const mask=new T.Mesh(new T.PlaneGeometry(5.26,5.26),new T.MeshBasicMaterial({color:0,transparent:true,depthWrite:false}))
 mask.rotation.x=-Math.PI/2;mask.position.y=.002;groups[4].add(mask)
 const poseDie=dieModel(model,finish,highlights)
 return {
  resize(w,h,dpr){
   renderer.setPixelRatio(dpr);renderer.setSize(w,h,false)
   camera.aspect=w/h
  },
  draw(state){
   const {yaw,pitch,spread,zoom,float,focus,aspect,inspect,pose}=state
   const span=Math.max(9.6/aspect,inspect?11.25:8.65)
   camera.fov=2*Math.atan(span/(34*zoom))*180/Math.PI
   camera.updateProjectionMatrix()
   model.rotation.set(pitch,yaw,0,'XYZ')
   model.position.y=float+(inspect?.35:.38)-.38*(pose?.detail||0)
   poseDie(pose)
   groups.forEach((g,i)=>{
    g.position.y=pose?pose.offsets[i]:spread*gaps[i]
    g.visible=!pose||(i===2?pose.reveal<=.06:pose.reveal<.94)
    highlights[i].value=focus[i]
   })
   lift.value=pose?pose.reveal:spread
   mask.material.opacity=.66*Math.max(0,1-lift.value*3)
   renderer.render(scene,camera)
  }
 }
}
