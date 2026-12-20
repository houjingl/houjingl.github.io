'use strict';
const $ = selector => document.querySelector(selector);
const art=$('.art'), canvas=$('canvas'), ctx=canvas.getContext('2d',{alpha:false});
const play=$('#play'), seek=$('input'), readout=$('output');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const buffer=document.createElement('canvas'), source=buffer.getContext('2d');
const halo=document.createElement('canvas'), glow=halo.getContext('2d');
const lut=palette();
let N,points,field,frame,pixels,clock=0,orbit=0,age=0,previous=0,raf=0;
let playing=!reduce.matches, visible=true, drag=null, skipped=false, scrubbing=false;
let yaw=0,pitch=0,targetYaw=0,targetPitch=0,hover=0,over=false,x=0,y=0;

function resize(){
 const side=art.clientWidth;
 const size=min(820,max(480,Math.round(side*min(devicePixelRatio,1.6))));
 if(N===size)return;
 N=size;
 canvas.width=canvas.height=buffer.width=buffer.height=N;
 halo.width=halo.height=Math.round(N/5);
 frame=source.createImageData(N,N);
 pixels=new Uint32Array(frame.data.buffer);
 field=new Float32Array(N*N);
 points=side<430?makeCloud(372,64):makeCloud(460,72);
 request();
}
function render(){
 const start=reduce.matches?0:1-smooth(0,1.25,age);
 drawCloud(field,N,points,orbit,yaw,pitch,x,y,hover,start,clock);
 paint(field,pixels,lut);
 source.putImageData(frame,0,0);
 glow.drawImage(buffer,0,0,halo.width,halo.height);
 ctx.drawImage(buffer,0,0);
 ctx.save();
 ctx.globalCompositeOperation='lighter';
 ctx.filter='blur('+Math.round(N*.011)+'px)';
 ctx.drawImage(halo,0,0,N,N);
 ctx.restore();
 seek.value=clock;
 seek.style.setProperty('--position',clock/duration*100+'%');
 const time=String(floor(clock)).padStart(2,'0')+' / 12';
 if(readout.textContent!==time)readout.textContent=time;
}
function request(){
 if(!raf&&visible&&!document.hidden)raf=requestAnimationFrame(tick);
}
function tick(now){
 raf=0;
 const dt=previous?min((now-previous)*.001,.06):0;
 previous=now;
 if(playing&&!scrubbing&&!drag){
  age+=dt;clock=(clock+dt)%duration;orbit=(orbit+dt)%duration;
 }
 const ease=reduce.matches||!playing?1:1-Math.exp(-dt*9);
 yaw+=(targetYaw-yaw)*ease;
 pitch+=(targetPitch-pitch)*ease;
 const goal=over&&playing&&!reduce.matches&&!drag?1:0;
 hover+=(goal-hover)*ease;
 render();
 if(playing&&!scrubbing&&!drag)request();
 else previous=0;
}
function setPlaying(value){
 playing=value;
 play.classList.toggle('stopped',!value);
 play.title=value?'Pause animation':'Play animation';
 play.setAttribute('aria-label',play.title);
 if(!playing)age=2;
 previous=0;
 request();
}
play.onclick=()=>setPlaying(!playing);
reduce.addEventListener('change',()=>setPlaying(!reduce.matches));
seek.onpointerdown=()=>{scrubbing=true};
function endSeek(){scrubbing=false;request()}
seek.onchange=endSeek;
seek.onpointerup=endSeek;
seek.onpointercancel=endSeek;
seek.onblur=endSeek;
seek.oninput=()=>{
 age=2;clock=orbit=Number(seek.value);request();
};
art.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return;
 art.setPointerCapture(e.pointerId);
 drag={x:e.clientX,y:e.clientY,a:yaw,b:pitch,id:e.pointerId};
 skipped=false;
};
art.onpointermove=e=>{
 if(!e.isPrimary)return;
 const rect=art.getBoundingClientRect();
 x=((e.clientX-rect.left)/rect.width-.5)*8.25;
 y=((e.clientY-rect.top)/rect.height-.5)*8.25;
 over=true;
 if(drag){
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(Math.hypot(dx,dy)>5)skipped=true;
  if(skipped){
   targetYaw=yaw=drag.a+dx*4/rect.width;
   targetPitch=pitch=drag.b-dy*4/rect.height;
   age=2;hover=0;request();
  }
 }else if(playing&&!reduce.matches){
  targetYaw=x*.085;targetPitch=-y*.07;
 }
};
function release(e){
 if(!drag||drag.id!==e.pointerId)return;
 drag=null;over=false;
 if(playing){targetPitch=targetYaw=0}
 request();
}
art.onpointerup=release;
art.onpointercancel=release;
art.onlostpointercapture=release;
art.onpointerleave=()=>{over=false;if(!drag&&playing)targetYaw=targetPitch=0};
art.onclick=e=>{
 if(skipped&&e.detail){skipped=false;return}
 age=2;targetYaw=targetPitch=0;over=false;
 if(!playing){
  clock=shape(clock)>.5?0:8;
  yaw=pitch=0;
 }else if(clock<5.6||clock>=11.2)clock=5.6;
 else if(clock>=7.4&&clock<=9.4)clock=9.4;
 else clock=16.8-clock;
 request();
};
function refresh(){
 previous=0;
 if(document.hidden||!visible){cancelAnimationFrame(raf);raf=0}
 else request();
}
document.addEventListener('visibilitychange',refresh);
resize();
setPlaying(playing);
new ResizeObserver(resize).observe(art);
new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;refresh()}).observe(art);
const reveal=new IntersectionObserver(entries=>{
 for(const entry of entries)if(entry.isIntersecting){
  entry.target.classList.remove('pending');
  reveal.unobserve(entry.target);
 }
},{threshold:.06});
for(const row of document.querySelectorAll('.row')){
 row.classList.add('pending');
 reveal.observe(row);
 row.onfocusin=()=>row.classList.remove('pending');
}
