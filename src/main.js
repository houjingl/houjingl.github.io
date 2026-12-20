import {parts, surfaces, makeRenderer} from './package.js'
import {software} from './software.js'
import {prepareLanguage} from './language.js'
import {buildStory} from './story.js'
import {sample} from './sequence.js'

const $=sel=>document.querySelector(sel)
const stage=$('.stage'), range=$('#spread'), dialog=$('#cv')
let canvas=$('#chip')
const motion=matchMedia('(prefers-reduced-motion:reduce)')
const phone=matchMedia('(max-width:820px),(max-width:1100px) and (orientation:portrait)')
const translate=prepareLanguage()
let paused=motion.matches, cn=false, sound=false, audio, selected=0, view=0
let renderer, visible=true, last=0, frame=0, elapsed=0, dprLimit=2
const start={pitch:.86,yaw:-.54,zoom:1}
const state={...start, inspect:false, spread:0, float:0, time:0, pose:null, focus:parts.map(()=>0)}
const target={...start,spread:0}
const pointers=new Map()
let pinch,previousPinch,px=0,py=0
const clamp=(x,min,max)=>Math.max(min,Math.min(max,x))
const tr=(en,zh)=>cn?zh:en
let returnY=0,flat=false,storyTime=0
const story=buildStory({motion,phone,update(t,step,oldStep){
 if(state.inspect)return
 if(t!==storyTime&&!pointers.size){
  Object.assign(target,start)
  if(oldStep>=0&&step!==oldStep&&sound)tone(620-step*33)
 }
 storyTime=t
 wake()
}})
const layerButtons=parts.map((_,id)=>{
 const button=document.createElement('button')
 button.onclick=()=>select(id)
 $('#layers').append(button)
 return button
})

function tone(freq=510){
 if(!sound||!window.AudioContext)return
 audio??=new AudioContext()
 if(audio.state==='suspended')audio.resume()
 const osc=audio.createOscillator(),vol=audio.createGain(),now=audio.currentTime
 osc.frequency.setValueAtTime(freq,now)
 osc.frequency.exponentialRampToValueAtTime(freq*.69,now+.11)
 vol.gain.setValueAtTime(.0001,now)
 vol.gain.exponentialRampToValueAtTime(.045,now+.008)
 vol.gain.exponentialRampToValueAtTime(.0001,now+.145)
 osc.connect(vol).connect(audio.destination);osc.start(now);osc.stop(now+.15)
}
function tool(sel,icon,title){
 const el=$(sel)
 el.querySelector('use').setAttribute('href','#'+icon)
 el.title=title
 el.setAttribute('aria-label',title)
}
function updateLabels(){
 translate(cn)
 story.language(cn)
 tool('#playback',paused?'play':'pause',paused?tr('Play motion','播放动画'):tr('Pause motion','暂停动画'))
 tool('#audio',sound?'sound':'silent',sound?tr('Mute sound','关闭音效'):tr('Enable sound','开启音效'))
 $('#audio').setAttribute('aria-pressed',String(sound))
 $('#view').textContent=[tr('Top view','俯视'),tr('Underside','底面'),tr('3D view','立体视角')][view]
 canvas.setAttribute('aria-label',tr('Drag or use arrow keys to rotate. Plus and minus to zoom. Home to reset.','拖动或按方向键旋转，加减键缩放，Home 键复位。'))
 range.setAttribute('aria-label',tr('Layer separation','层间距离'))
 layerButtons.forEach((el,id)=>{
  el.innerHTML='<span>0'+(id+1)+'</span>'+parts[id][Number(cn)]
  el.setAttribute('aria-pressed',String(selected===id))
 })
 $('#info').textContent=parts[selected][2+Number(cn)]
}
function wake(){
 if(renderer&&!frame&&visible&&!document.hidden)frame=requestAnimationFrame(paint)
}
function paint(time){
 frame=0
 const dt=last?Math.min((time-last)*.001,.05):.016
 last=time
 const resting=paused||pointers.size||view!==0
 if(!resting)elapsed+=dt
 const amount=motion.matches||pointers.size?1:1-Math.exp(-dt*9)
 let distance=0
 function approach(key,value,obj=state){
  obj[key]+=(value-obj[key])*amount
  distance+=Math.abs(obj[key]-value)
 }
 approach('time',state.inspect?0:storyTime)
 const pose=state.pose=state.inspect?null:sample(state.time)
 const action=pose?.reveal||0
 const yaw=target.yaw+((pose?.yaw??start.yaw)-start.yaw)
 const pitch=target.pitch+((pose?.pitch??start.pitch)-start.pitch)
 approach('yaw',yaw+(resting?0:(state.inspect?.05:.086-action*.052)*Math.sin(elapsed*.47)))
 approach('pitch',clamp(pitch,-Math.PI/2,Math.PI/2)+(resting||state.inspect?0:.033*(1-action)*Math.sin(elapsed*.74)))
 approach('float',resting||state.inspect?0:.057*(1-action)*Math.sin(elapsed*1.21))
 approach('zoom',target.zoom*(pose?.zoom??1))
 approach('spread',target.spread)
 parts.forEach((_,i)=>approach(i,state.inspect&&selected===i&&target.spread>.04?1:0,state.focus))
 renderer.draw(state)
 story.locate(state,flat)
 if(!resting||distance>.0002)wake()
 else last=0
}
function resize(){
 const w=canvas.clientWidth,h=canvas.clientHeight
 if(!renderer||!w||!h)return
 state.aspect=w/h
 renderer.resize(w,h,Math.min(devicePixelRatio,dprLimit,phone.matches?1.6:2,Math.sqrt(1550000/(w*h))))
 wake()
}
function setSpread(value){
 range.value=value
 target.spread=value/100
 $('output').value=value+'%'
 wake()
}
function resetCamera(){
 view=0
 Object.assign(target,start)
 if(state.inspect)target.pitch=.31
 $('#playback').hidden=false
 updateLabels();wake()
}
function toggleExplorer(on){
 if(on===state.inspect)return
 if(on){returnY=scrollY;story.pause()}
 state.inspect=on;selected=0
 document.body.classList.toggle('inspect',on)
 $('.intro').hidden=on;$('.panel').hidden=!on;$('.stageTools').hidden=!on
 setSpread(on?100:0);resetCamera();resize();tone(on?480:310)
 window.scrollTo({top:on?0:returnY,behavior:'instant'})
 if(!on){story.resume();state.time=storyTime}
 const item=on?$('#closePanel'):$('#inspect')
 item.focus({preventScroll:true})
}
function select(id){
 selected=id
 setSpread(100)
 resetCamera()
 target.pitch=id===5?-.38:.31
 target.yaw=-.48
 tone(690-id*55)
}
function zoom(amount){
 target.zoom=clamp(amount,.6,2.45);wake()
}
function spin(dx,dy){
 const gain=4.4/Math.min(canvas.clientWidth,canvas.clientHeight)
 target.yaw+=dx*gain
 target.pitch=clamp(target.pitch+dy*gain,-Math.PI/2,Math.PI/2)
 if(view!==0){view=0;$('#playback').hidden=false;updateLabels()}
 wake()
}
function distance(){
 const [p,q]=[...pointers.values()]
 return Math.hypot(p.x-q.x,p.y-q.y)
}
function bindCanvas(){
 canvas.onpointerdown=e=>{
  if(e.button!==0||pointers.size>=2)return
  canvas.setPointerCapture(e.pointerId)
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
  if(pointers.size===1){
   target.yaw=state.yaw-((state.pose?.yaw??start.yaw)-start.yaw)
   target.pitch=state.pitch-((state.pose?.pitch??start.pitch)-start.pitch)
   px=e.clientX;py=e.clientY
  }else{pinch=Math.max(1,distance());previousPinch=target.zoom}
  wake()
 }
 canvas.onpointermove=e=>{
  if(!pointers.has(e.pointerId))return
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
  if(pointers.size===2)zoom(previousPinch*distance()/pinch)
  else spin(e.clientX-px,e.clientY-py)
  px=e.clientX;py=e.clientY
 }
 canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=e=>{
  pointers.delete(e.pointerId)
  if(pointers.size===1){const [p]=pointers.values();px=p.x;py=p.y}
  wake()
 }
 canvas.ondblclick=resetCamera
 canvas.onkeydown=e=>{
  const keys={ArrowUp:()=>spin(0,16),ArrowDown:()=>spin(0,-16),ArrowLeft:()=>spin(-16,0),ArrowRight:()=>spin(16,0),
   Home:resetCamera,'+':()=>zoom(target.zoom+.12),'=':()=>zoom(target.zoom+.12),'-':()=>zoom(target.zoom-.12)}
  if(e.ctrlKey||e.metaKey||!Object.hasOwn(keys,e.key))return
  e.preventDefault();keys[e.key]()
 }
}
$('#inspect').onclick=()=>toggleExplorer(true)
document.querySelector('header').addEventListener('click',e=>{
 if(state.inspect&&e.target.closest('a[href^="#"]'))toggleExplorer(false)
})
$('#closePanel').onclick=()=>toggleExplorer(false)
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&state.inspect&&!dialog.open)toggleExplorer(false)
})
range.oninput=()=>setSpread(+range.value)
range.onchange=()=>tone(380+Number(range.value))
$('#view').onclick=()=>{
 view=(view+1)%3
 target.yaw=view?0:start.yaw
 target.pitch=[.31,Math.PI/2,-Math.PI/2][view]
 $('#playback').hidden=view!==0
 if(view)setSpread(0)
 else setSpread(100)
 target.zoom=view?(phone.matches?1.12:1.22):1
 updateLabels();wake();tone(650)
}
$('#zoomIn').onclick=()=>zoom(target.zoom+.18)
$('#zoomOut').onclick=()=>zoom(target.zoom-.18)
$('#reset').onclick=()=>{resetCamera();setSpread(0);selected=0;updateLabels();tone(240)}
$('#playback').onclick=()=>{
 paused=!paused
 updateLabels();wake()
}
$('#audio').onclick=()=>{sound=!sound;updateLabels();tone()}
$('#language').onclick=()=>{cn=!cn;updateLabels()}
$('#resume').onclick=()=>{
 const holder=$('#cv .profile')
 holder.replaceChildren(...Array.from($('#profile').children,c=>c.cloneNode(true)))
 holder.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'))
 holder.querySelectorAll('[data-plane]').forEach(el=>el.removeAttribute('data-plane'))
 dialog.showModal();dialog.scrollTop=0
}
$('#dismiss').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
$('#print').onclick=()=>window.print()
motion.onchange=()=>{paused=motion.matches;wake();updateLabels()}
new ResizeObserver(resize).observe(stage)
new IntersectionObserver(([entry])=>{
 visible=entry.isIntersecting
 if(visible)wake()
}).observe(stage)
document.addEventListener('visibilitychange',wake)
updateLabels()

async function init(){
 await document.fonts.load('700 32px Space')
 const images=surfaces()
 function fallback(){
  const next=canvas.cloneNode(false)
  canvas.replaceWith(next);canvas=next
  renderer=software(canvas,images);dprLimit=1.5;flat=true
  bindCanvas();resize()
 }
 try{renderer=makeRenderer(canvas,images)}catch{renderer=null}
 if(!renderer){fallback();return}
 canvas.addEventListener('webglcontextlost',fallback,{once:true})
 bindCanvas();resize()
}
init()
