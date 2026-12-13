// Vertical field of view and the range where the home camera moves to
// keep the monument in frame. Long, low buildings can use extra width.
export const fieldOfView=40
// A still is rendered at the widest aspect in each interval. Cropping
// its sides then yields precisely the same perspective as the live view.
export const formats=[
 {min:1.71,suffix:'',width:2140,height:535},
 {min:1.13,suffix:'-square',width:1367,height:800},
 {min:.74,suffix:'-tall',width:903,height:800},
 {min:.54,suffix:'-narrow',width:665,height:900}
]
export const formatFor=ratio=>formats.find(f=>ratio>=f.min-1e-6)||formats.at(-1)
const wide={uxmal:.76,raqchi:.79,sanchi:.85,nanmadol:.9,andria:.87}
const frustum=2*Math.tan(fieldOfView*Math.PI/360)

export function homeAspects(site,distance){
  const natural=site.span/(frustum*distance)
  return {natural,widest:natural/(wide[site.id]??1)}
}

// Adjust the eye offset in place. On narrow screens move back horizontally
// without raising the eye. On wide screens preserve the viewing angle.
export function fitHome(site,aspect,offset){
  aspect=Math.min(aspect,formatFor(aspect).min)
  const {natural}=homeAspects(site,offset.length())
  const factor=Math.max(wide[site.id]??1,natural/aspect)
  if(factor<1)offset.y*=factor
  const limit=offset.length()*factor*1.09
  offset.x*=factor
  offset.z*=factor
  return limit
}
