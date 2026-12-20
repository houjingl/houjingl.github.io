const TAU = 2*Math.PI, duration = 12;
const {sin,cos,sqrt,abs,min,max,floor} = Math;
function smooth(a,b,x){
 const u=min(1,max(0,(x-a)/(b-a)));
 return u*u*(3-2*u);
}
function shape(t){return smooth(5.6,7.4,t)-smooth(9.4,11.2,t)}

// A torus knot with a moving light wave, paired with a bevelled JH monogram.
function makeCloud(rings, strands){
 let seed=408;
 function random(){seed=seed*16807%2147483647;return seed/2147483647}
 const points=[];
 for(let i=0;i<rings;i++){
  const u=i/rings*TAU, a=u*2+.24, r=2.03+.83*cos(3*u);
  const x=r*cos(a),y=r*sin(a),z=sin(3*u)*1.18;
  const dx=-2.49*sin(3*u)*cos(a)-2*r*sin(a);
  const dy=-2.49*sin(3*u)*sin(a)+2*r*cos(a), dz=3.54*cos(3*u);
  const n=sqrt(dx*dx+dy*dy), tilt=dz/sqrt(n*n+dz*dz);
  for(let j=0;j<strands;j++){
   const v=j/strands*TAU, dust=random()<.105;
   const w=(.55+.13*sin(u*3+.8))*(dust?1+random()**2*1.65:1);
   const wx=-dy/n*w, wy=dx/n*w;
   const phase=v+u*3+.28*sin(u*6);
   const q=random(), s=random(), edge=random(), h=(edge-.5)*.64;
   let X,Y;
   if(q<.20){X=-.72+h;Y=-1.85+s*2.55}
   else if(q<.43){X=-1.72+(1+h)*cos(s*Math.PI);Y=.7+(1+h)*sin(s*Math.PI)}
   else if(q<.66){X=.58+h;Y=3.84*s-1.85}
   else if(q<.89){X=2.46+h;Y=3.84*s-1.85}
   else {X=.9+1.24*s;Y=h}
   const Z=(random()-.5)*.55;
   const scatter=dust?random()**3*.68:0;
   X+=.09-Y*.105+scatter*cos(v);Y+=scatter*sin(v);
   const spark=dust?.12+random()*.36:.5+random()*.5;
   points.push(x,y,z,wx,wy,tilt,sqrt(1-tilt*tilt)*w,cos(phase),sin(phase),
    X,Y,Z,cos(2*u),sin(2*u),spark,random()*2-1,abs(h)>.296||abs(Z)>.25?1:.46);
  }
 }
 return new Float32Array(points);
}

function drawCloud(field,N,points,t,yaw,pitch,hoverX,hoverY,hover,opening=0,clock=t){
 field.fill(0);
 const phase=t*TAU/duration, m=shape(clock), k=1-m;
 const burst=4*m*k, angle=phase+.22*sin(phase*2);
 const ca=cos(angle),sa=sin(angle),roll=.7*sin(phase)+phase;
 const cr=cos(roll),sr=sin(roll);
 const ax=.38*cos(phase*2)*k+pitch*(1-.65*m)+.075*m*cos(phase*4);
 const ay=.52*sin(phase)*k+yaw*(1-.65*m)+.15*m*sin(phase*4);
 const cx=cos(ax),sx=sin(ax),cy=cos(ay),sy=sin(ay);
 const wave=phase*3, cw=cos(wave),sw=sin(wave);
 const scale=N/8.25, power=scale*scale*23000/points.length;
 const offset=burst*1.36+opening*1.9;
 for(let p=0;p<points.length;p+=17){
  const c=points[p+7]*ca-points[p+8]*sa,s=points[p+8]*ca+points[p+7]*sa;
  const x=points[p]+points[p+3]*c-points[p+4]*points[p+5]*s;
  const y=points[p+1]+points[p+4]*c+points[p+3]*points[p+5]*s;
  const z=points[p+2]+points[p+6]*s;
  const f=points[p+15],u=points[p+12],v=points[p+13];
  const cosBurst=points[p+7],sinBurst=points[p+8];
  const X=k*(cr*x-sr*y)+m*points[p+9]+offset*(f*u-v+.55*cosBurst);
  const Y=k*(sr*x+cr*y)+m*points[p+10]+offset*(f*v+u+.55*sinBurst);
  const Z=k*z+m*points[p+11]+offset*f;
  const depth=Z*cx-Y*sx, d=depth*cy-X*sy, lens=14/(14-d);
  let a=(X*cy+depth*sy)*lens,b=(Y*cx+Z*sx)*lens;
  const dx=a-hoverX,dy=b-hoverY;
  const repulse=hover*max(0,1-(dx*dx+dy*dy)*.81)**3;
  a+=dx*repulse*1.22;b+=dy*repulse*1.22;
  const px=N*.5+a*scale, py=N*.5+b*scale;
  if(px<1||px>=N-1||py<1||py>=N-1)continue;
  const ix=floor(px),iy=floor(py),fx=px-ix,fy=py-iy,index=iy*N+ix;
  const light=max(0,u*cw+v*sw);
  const glint=light**14;
  const rim=.54+.75*abs(c)**6;
  const front=.75+.215*d;
  const shine=k*rim*(.46+front*front+glint*1.9)+m*points[p+16]*(.58+.65*(.5+.5*(a*cw+b*sw)/3));
  const energy=power*points[p+14]*shine*(1+burst*.56+repulse)*(1-opening*.88);
  field[index]+=energy*(1-fx)*(1-fy); field[index+1]+=energy*fx*(1-fy);
  field[index+N]+=energy*(1-fx)*fy;field[index+N+1]+=energy*fx*fy;
 }
}
function palette(){
 const lut=new Uint32Array(4096);
 for(let i=0;i<lut.length;i++){
  const r=min(235,i*.41),g=min(245,i*.92),b=min(255,i*1.5);
  lut[i]=(255<<24)|(b<<16)|(g<<8)|r;
 }
 return lut;
}
function paint(field,pixels,lut){
 for(let i=0;i<field.length;i++)pixels[i]=lut[min(4095,field[i]|0)];
}
