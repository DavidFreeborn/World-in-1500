// Vertical field of view and the range where the home camera moves to
// keep the monument in frame. Long, low buildings can use extra width.
export const fieldOfView=40
const wide={uxmal:.76,raqchi:.79,sanchi:.85,nanmadol:.9,andria:.87}
const frustum=2*Math.tan(fieldOfView*Math.PI/360)

export function homeAspects(site,distance){
  const natural=site.span/(frustum*distance)
  return {natural,widest:natural/(wide[site.id]??1)}
}

// Adjust the eye offset in place. On narrow screens move back horizontally
// without raising the eye. On wide screens preserve the viewing angle.
export function fitHome(site,aspect,offset){
  const {natural}=homeAspects(site,offset.length())
  const factor=Math.max(wide[site.id]??1,natural/aspect)
  if(factor<1)offset.y*=factor
  const limit=offset.length()*factor*1.09
  offset.x*=factor
  offset.z*=factor
  return limit
}
