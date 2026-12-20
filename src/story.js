import {sections, chapters, names, cursorAt, smooth} from './sequence.js'

const $=s=>document.querySelector(s)
const labels=[
 ['Package','封装'],['About','简介'],['Experience','工作经历'],['Projects','项目'],
 ['Skills','技能'],['Education','教育背景'],['Contact','联系']
]
const tags=['','PV','M4','M3','M2','M1','VIA','FET','Si','']
const indexOfSheet=[0,0,1,2,3,4,3,5,6,0]
export function buildStory({motion,phone,update}){
 const profile=$('#profile'), intro=$('.intro'),stage=$('.stage'),callout=$('.callout'),locator=$('.locator')
 const advance=$('#advance'), nav=[...document.querySelectorAll('nav a')]
 const rows=sections.map(id=>document.getElementById(id))
 const jobs=[...$('#experience').querySelectorAll('article')]
 const stops=sections.map((id,i)=>{
  const a=document.createElement('a')
  a.href='#'+id
  $('#stops').append(a)
  if(i&&i<6)profile.append(rows[i])
  return a
 })
 jobs.forEach((el,i)=>el.dataset.plane='M'+(4-i))
 const landmarks=[rows[1],...jobs,rows[3],rows[4],rows[5],rows[6]]
 let positions,language=0,oldStep=-1,locked=false,scheduled=0,measure=true
 let stageW,stageH
 function measureStops(){
  const header=$('header').getBoundingClientRect()
  const box=stage.getBoundingClientRect()
  const bottom=$('.rail').getBoundingClientRect().top
  stageW=box.width;stageH=box.height
  const shortScreen=phone.matches&&box.left>innerWidth*.3
  const railTop=phone.matches&&!shortScreen?box.top:bottom
  const size=railTop-header.bottom
  const center=(railTop+header.bottom)/2
  const top=el=>el.getBoundingClientRect().top+scrollY
  const atStart=el=>top(el)-header.bottom
  positions=[0,...landmarks.map((el,i)=>{
   if(i===1)return atStart(rows[2])
   if(i>=2&&i<=4)return top(el)+Math.min(el.offsetHeight,size)/2-center
   return atStart(el)
  })]
  positions[9]=document.documentElement.scrollHeight-innerHeight
  for(let i=1;i<positions.length;i++)positions[i]=Math.max(positions[i-1]+1,positions[i])
 }
 function annotate(step){
  const current=chapters[step],end=step===9
  advance.href='#'+sections[end?0:current+1]
  advance.querySelector('span').textContent=step===0?['Scroll to explore','向下滚动'][language]:
   end?['Back to top','返回顶部'][language]:labels[current+1][language]
  advance.setAttribute('aria-label',advance.textContent.trim())
  document.body.classList.toggle('finish',end)
  stops.forEach((a,i)=>{
   a.setAttribute('aria-label',labels[i][language])
   a.classList.toggle('done',i<current)
   if(i===current)a.setAttribute('aria-current','step')
   else a.removeAttribute('aria-current')
  })
  for(const a of nav){
   if(a.hash==='#'+sections[current])a.setAttribute('aria-current','location')
   else a.removeAttribute('aria-current')
  }
  jobs.forEach((el,i)=>el.classList.toggle('active',i+2===step))
  for(let j=1;j<=5;j++){
   const index=[0,1,2,6,7,8][j]
   const label=j===2?['Metal interconnects','金属互连'][language]:names[index][language]
   rows[j].querySelector('b').textContent='0'+(j+1)+' / 06   ·   '+label
  }
  locator.textContent=tags[step]
  locator.hidden=!tags[step]
  callout.style.opacity=tags[step]?'0':'1'
 }
 function sync(){
  scheduled=0
  if(locked)return
  if(measure){measureStops();measure=false}
  const t=cursorAt(positions,scrollY),step=Math.round(t)
  const introFade=smooth((scrollY/positions[1]-.06)/.56)
  intro.style.opacity=1-introFade
  intro.style.transform=motion.matches?'none':'translateY('+(-Math.min(scrollY,positions[1]))+'px)'
  intro.inert=introFade>.95
  if(step!==oldStep)annotate(step)
  update(motion.matches?step:t,step,oldStep)
  oldStep=step
 }
 function queue(){
  if(!scheduled&&!locked)scheduled=requestAnimationFrame(sync)
 }
 function reflow(){measure=true;queue()}
 const observer=new ResizeObserver(reflow)
 ;[stage,profile,...landmarks].forEach(el=>observer.observe(el))
 window.addEventListener('scroll',queue,{passive:true})
 window.addEventListener('resize',reflow)
 window.addEventListener('pageshow',reflow)
 motion.addEventListener('change',reflow)
 document.fonts.ready.then(reflow)
 // Project the right-hand corner of the active sheet into the annotations.
 function locate(state,flat){
  if(locked||oldStep<1||oldStep>8||!state.pose||!stageW||!stageH)return
  const {yaw,pitch,pose,zoom,float}=state
  const {sin,cos,sign,min,max}=Math
  const a=pose.width*.5*sign(cos(yaw)),z=pose.width*.5*sign(sin(yaw))
  const y=oldStep===6?(pose.heights[3]+pose.heights[4])/2:pose.heights[indexOfSheet[oldStep]]
  const dx=a*cos(yaw)+z*sin(yaw),q=z*cos(yaw)-a*sin(yaw)
  const depth=y*sin(pitch)+q*cos(pitch)
  const scale=min(stageW/9.6,stageH/8.65)*zoom*(flat?1:17/(17-depth))
  const h=stageH*.5-(y*cos(pitch)-q*sin(pitch)+float+.38*(1-pose.detail))*scale
  const w=stageW*.5+dx*scale
  locator.style.top=Math.max(23,min(stageH-26,h))+'px'
  locator.style.setProperty('--leader',max(12,stageW*.96-w-31)+'px')
  locator.style.opacity=h<0||h>stageH||w>stageW*.94?0:1
 }
 return {
  locate,
  language(cn){
   language=Number(cn)
   if(oldStep>=0)annotate(oldStep)
   reflow()
  },
  pause(){
   locked=true;locator.hidden=true;intro.inert=false
  },
  resume(){
   locked=false;oldStep=-1;measure=true;sync()
  }
 }
}
