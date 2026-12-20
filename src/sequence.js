// Heights are in the same world units as the package. The exploded die is
// deliberately enlarged to show each sheet and its connections.
export const names = [
 ['Package','封装'],['Passivation','钝化层'],
 ['Metal 4','金属层 4'],['Metal 3','金属层 3'],['Metal 2','金属层 2'],['Metal 1','金属层 1'],
 ['Vias','通孔'],['Transistors','晶体管'],['Silicon substrate','硅基底'],['Package','封装']
]
export const sections=['top','about','experience','projects','skills','education','connect']
export const chapters=[0,1,2,2,2,2,3,4,5,6]
export const closed=[.24,.22,.20,.18,.16,.14,.10]
const peeled=[1.12,.39,.16,-.07,-.30,-.56,-.84]
const full=[2.98,1.85,.85,-.15,-1.15,-2.05,-2.38]
// [position, pitch, yaw, zoom, package travel, die width, sheet elevations]
const poses=[
 [0,.86,-.54,1,0,2.93,closed],
 [.42,.30,-.38,.88,.23,2.93,closed],
 [.75,.37,-.26,.94,.78,4.25,[.94,.32,.16,0,-.16,-.34,-.58]],
 [1,.52,-.31,1,1,5.36,peeled],
 [2,.25,-.52,.94,1,5.14,[3.32,1.92,.46,-.41,-1.28,-2.08,-2.4]],
 [3,.25,-.35,.94,1,5.14,[3.2,2.31,1.02,-.42,-1.28,-2.08,-2.4]],
 [4,.24,-.19,.94,1,5.14,[3.17,2.32,1.48,.14,-1.28,-2.08,-2.4]],
 [5,.24,-.42,.94,1,5.14,[3.16,2.36,1.56,.7,-.65,-2.08,-2.4]],
 [6,.18,-.53,1,1,5.12,[9.4,8.26,7.15,1.43,-1.17,-2.31,-2.64]],
 [7,.5,-.36,1.1,1,5.18,[13,12,11,10,8,.04,-.49]],
 [8,.68,-.55,1.03,1,5.54,[16,15,14,13,12,10,-.16]],
 [8.42,.24,-.77,.84,1,5.1,full],
 [8.76,.28,-.81,.86,.25,2.93,closed],
 [9,.83,-.54,1,0,2.93,closed]
]
export const clamp01=x=>Math.max(0,Math.min(1,x))
export function smooth(x){
 const p=clamp01(x)
 return p*p*(3-2*p)
}
const mix=(a,b,k)=>a+(b-a)*k
export function sample(scroll){
 const t=Math.min(9,Math.max(0,scroll))
 const i=poses.findIndex((p,j)=>j>0&&p[0]>=t)
 const a=poses[i-1],b=poses[i],k=smooth((t-a[0])/(b[0]-a[0]))
 const read=j=>mix(a[j],b[j],k)
 const heights=a[6].map((h,j)=>mix(h,b[6][j],k))
 const reveal=read(4)
 const detail=smooth((reveal-.23)/.55)
 const focus=heights.map((_,j)=>smooth(1-Math.abs((j>=5?j+2:j+1)-t)))
 const linkScale=[1-smooth((t-5.04)/.48),1-smooth((t-5.13)/.5),1-smooth((t-6.1)/.42)]
 return {t,pitch:read(1),yaw:read(2),zoom:read(3),reveal,detail,width:read(5),heights,focus,linkScale,
   via:smooth(1-Math.abs(t-6)),offsets:[12,9,0,-8,-10,-12].map(v=>v*reveal)}
}

// Map real section positions (including wrapped CV text) to the keyframes.
// Plateau near a stop so scrolling a few more lines doesn't hide its layer.
export function cursorAt(stops,scroll){
 const end=stops.length-1
 if(scroll<=stops[0])return 0
 if(scroll>=stops[end])return end
 const j=stops.findIndex(x=>x>scroll)
 const u=(scroll-stops[j-1])/(stops[j]-stops[j-1])
 const hold=j===1?0:.09
 return j-1+clamp01((u-hold)/(1-hold-(j===end?0:.09)))
}
