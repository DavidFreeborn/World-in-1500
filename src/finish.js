import * as T from 'three'

// Screen-space contact shading restores shadows lost between stone courses,
// columns, eaves and the ground. Evaluate opposed pairs so slopes cancel.
// Cap the physical radius as well as the pixel radius to avoid dark outlines.
export function finish(renderer,own,small){
 const gl=renderer.getContext()
 const basic=(scene,camera)=>renderer.render(scene,camera)
 basic.prepare=(scene,camera,lights)=>renderer.compileAsync(scene,camera,lights)
 if(small||!renderer.extensions.has('EXT_color_buffer_float')||
   !gl.getInternalformatParameter(gl.RENDERBUFFER,gl.RGBA16F,gl.SAMPLES).includes(4))return basic
 const target=own(new T.WebGLRenderTarget(1,1,{
   type:T.HalfFloatType,samples:4,depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType)
 }))
 const quad=new T.Scene(),fixed=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const size=new T.Vector2(),u={
  frame:{value:target.texture},zBuffer:{value:target.depthTexture},
  inverseSize:{value:new T.Vector2()},planes:{value:new T.Vector2()},fade:{value:new T.Vector2()},metres:{value:.001}
 }
 const m=own(new T.ShaderMaterial({
   uniforms:u,depthTest:false,depthWrite:false,
   vertexShader:`
     varying vec2 vUv;
     void main(){ vUv=uv;gl_Position=vec4(position.xy,0.,1.); }
   `,
   fragmentShader:`
     uniform vec2 inverseSize,planes,fade;
     uniform sampler2D frame,zBuffer;
     uniform float metres;
     varying vec2 vUv;
     float metric(vec2 p){
       float z=texture2D(zBuffer,p).r;
       return planes.x/(1.-z*planes.y);
     }
     // Use the neighbour on the same surface to estimate its tangent.
     // A silhouette should not leave a dark band on the distant ground.
     float slope(vec2 axis,float z){
       float a=metric(vUv+axis)-z,b=z-metric(vUv-axis);
       return abs(a)<abs(b)?a:b;
     }
     float horizon(vec2 delta,float z,float radius,vec3 normal){
       vec2 p=vUv+delta*inverseSize;
       float dh=(z-metric(p))/radius;
       float rise=dot(normal,vec3(normalize(delta),dh));
       float reach=1.-smoothstep(1.45,4.,abs(dh));
       return max(0.,rise*inversesqrt(1.+dh*dh)-.07)*reach;
     }
     void main(){
       vec3 colour=texture2D(frame,vUv).rgb;
       gl_FragColor=vec4(colour,1.);
       if(texture2D(zBuffer,vUv).r<.9999999){
         float z=metric(vUv),stepMetres=metres*z;
         float blend=1.-smoothstep(fade.x,fade.y,z);
         vec2 axis=vec2(.809017,.587785);
         vec3 normal=normalize(vec3(slope(vec2(inverseSize.x,0.),z),
                                    slope(vec2(0.,inverseSize.y),z),stepMetres));
         float shadow=0.;
         if(blend>0.)for(int i=0;i<6;i++){
           float t=(float(i)+1.)*.166667;
           float width=1.6+min(18.,1.44/stepMetres)*t*t;
           vec2 o=axis*width;
           float d=width*stepMetres;
           shadow+=horizon(o,z,d,normal)+horizon(-o,z,d,normal);
           axis=mat2(.36236,-.93204,.93204,.36236)*axis;
         }
         colour*=max(.52,1.-.124*shadow*blend);
         colour*=vec3(.984,1.,1.026);
         gl_FragColor=vec4(colour,1.);
         #include <tonemapping_fragment>
         gl_FragColor.rgb=mix(colour,gl_FragColor.rgb,smoothstep(0.,.43,blend));
       }
       #include <colorspace_fragment>
     }`
 }))
 quad.add(new T.Mesh(own(new T.PlaneGeometry(2,2)),m))
 let direct=false
 draw.setArea=area=>{direct=area>2250000}
 function draw(scene,camera){
   renderer.getDrawingBufferSize(size)
   if(direct)return basic(scene,camera)
   target.setSize(size.x,size.y)
   u.inverseSize.value.set(1/size.x,1/size.y)
   u.planes.value.set(camera.near,1-camera.near/camera.far)
   const {near,far}=scene.fog
   u.fade.value.set(near+(far-near)*.105,near+(far-near)*.72)
   u.metres.value=2*Math.tan(camera.fov*Math.PI/360)/size.y
   renderer.setRenderTarget(target)
   renderer.render(scene,camera)
   const stats={...renderer.info.render}
   renderer.setRenderTarget(null)
   renderer.render(quad,fixed)
   renderer.info.render.calls+=stats.calls
   renderer.info.render.triangles+=stats.triangles
 }
 draw.prepare=(scene,camera,lights)=>{
    renderer.getDrawingBufferSize(size)
    // Compile against the target used by the first draw. Compiling for the
    // canvas here would build a second set of shaders with tone mapping.
    if(!direct)renderer.setRenderTarget(target)
    try{return renderer.compileAsync(scene,camera,lights)}
    finally{renderer.setRenderTarget(null)}
 }
 return draw
}
