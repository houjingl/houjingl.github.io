import qr from 'qrcode-generator'

function rng(seed) {
  return () => (seed = seed * 16807 % 2147483647) / 2147483647
}
function sheet(size) {
  const c=document.createElement('canvas')
  c.width=c.height=size
  return c.getContext('2d')
}
const path=(ctx, pts)=>{
  ctx.beginPath()
  pts.forEach(([x,y],i)=>i ? ctx.lineTo(x,y) : ctx.moveTo(x,y))
  ctx.stroke()
}
function pad(c,x,y,r,fill){
  c.fillStyle=fill
  c.beginPath(); c.arc(x,y,r,0,2*Math.PI);c.fill()
}
function gradient(c,coords,colors){
  const brush=c.createLinearGradient(...coords)
  colors.forEach((v,i)=>brush.addColorStop(i/(colors.length-1),v))
  return brush
}

export function lidTexture(){
  const size=1536,c=sheet(size),random=rng(32)
  c.fillStyle=gradient(c,[0,0,size,size],['#798693','#404853','#242b34','#3c4450','#171c24'])
  c.fillRect(0,0,size,size)
  for(let i=0;i<31000;i++){
    c.globalAlpha=random()*.115
    c.fillStyle=i%2?'#ffffff':'#000000'
    c.fillRect(random()*1920-380,random()*size,random()*550+40,random()*1.7)
  }
  c.globalAlpha=1
  c.strokeStyle='#d7e1ef50';c.lineWidth=2
  c.beginPath();c.roundRect(29,29,1478,1478,42);c.stroke()
  pad(c,137,137,44,'#bbcad8')
  pad(c,136,133,44,gradient(c,[100,92,166,180],['#0b1017','#394554']))
  pad(c,136,133,29,'#12171d')
  // Laser marking, with a subtle dark recess along the upper edge.
  const mark=(text,font,x,y,anchor='center')=>{
    c.font=font;c.textAlign=anchor
    c.fillStyle='#10141a';c.fillText(text,x-2,y-4)
    c.fillStyle=gradient(c,[x-270,y-170,x+350,y+155],['#acbac6','#f0f2f3','#aebabf'])
    c.fillText(text,x,y)
  }
  c.save()
  c.translate(768,736);c.transform(1,0,-.12,1,0,0)
  c.letterSpacing='-25px'
  mark('JH','700 445px Space, sans-serif',-17,0)
  c.restore()
  c.letterSpacing='9px'
  mark('JH-4A48','600 107px Space, sans-serif',768,953)
  c.letterSpacing='8px'
  mark('REV A0','54px monospace',768,1062)
  c.letterSpacing='4px'
  mark('2026','56px monospace',106,1415,'left')
  const code=qr(0,'M')
  code.addData('https://www.linkedin.com/in/jerry-jingling-hou/');code.make()
  const side=code.getModuleCount(),cell=7,origin=size-100-side*cell
  c.fillStyle='#c6ced1'
  c.fillRect(origin-4*cell,origin-4*cell,(side+8)*cell,(side+8)*cell)
  c.fillStyle='#192128'
  for(let i=0;i<side;i++)for(let j=0;j<side;j++)if(code.isDark(i,j))c.fillRect(origin+j*cell,origin+i*cell,cell,cell)
  return c.canvas
}

export function substrateTexture(bottom=false){
  const c=sheet(1536),rand=rng(19)
  c.fillStyle='#102d29';c.fillRect(0,0,1536,1536)
  c.strokeStyle='#548578';c.lineWidth=3;c.strokeRect(16,16,1504,1504)
  for(let dir=0;dir<4;dir++){
    for(let i=0;i<116;i++){
      const x=77+i*12,dx=(768-x)*.3, y=50+rand()*102
      c.lineWidth=3
      c.strokeStyle=i%5===0?'#916444':i%2?'#2f5c4e':'#244b43'
      path(c,[[x,y],[x,y+38],[x+dx,y+38+Math.abs(dx)],[x+dx,575]])
      pad(c,x,y,5,i%5?'#69806a':'#ebb678')
      pad(c,x,y,2.2,'#111c23')
    }
    for(let j=0;j<7;j++){
      if(j===3) continue
      for(let i=0;i<8;i++){
        const x=125+j*192+i*16
        c.fillStyle='#b27242';c.fillRect(x,23,10,18)
        c.fillStyle='#f4c790';c.fillRect(x,23,10,7)
      }
    }
    pad(c,58,58,21,'#e8b372');pad(c,58,58,12,'#533825')
    c.translate(1536,0);c.rotate(Math.PI/2)
  }
  if(bottom){
    for(let x=0;x<23;x++)for(let z=0;z<23;z++){
      if(x>7&&x<15&&z>7&&z<15)continue
      pad(c,768+60.48*(x-11),768+60.48*(z-11),23,'#cc9965')
    }
  }
  c.fillStyle='#efca83';c.beginPath();c.moveTo(97,97);c.lineTo(161,97);c.lineTo(97,161);c.fill()
  return c.canvas
}
export function dieTexture(){
  const c=sheet(768),rand=rng(113)
  c.fillStyle='#151e2b';c.fillRect(0,0,768,768)
  for(let row=0;row<6;row++)for(let col=0;col<6;col++){
    const x=col*124+14,y=row*124+14
    c.fillStyle=['#365968','#895736','#3c5372','#886f5a','#274253'][Math.floor(rand()*5)]
    c.fillRect(x,y,117,117)
    for(let j=0;j<22;j++){
      c.fillStyle=j%5?'#0e1b29aa':'#c1b8a360';c.fillRect(x+3,y+j*5+4,107,2)
    }
    c.fillStyle='#c88654';c.fillRect(x+119,y,2,121)
  }
  return c.canvas
}
