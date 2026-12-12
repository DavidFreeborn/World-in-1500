import * as T from 'three'

// A second fixed shadow projection for the surrounding architecture. The
// main tower's close-range map keeps its full texel density. Re-project
// only when the sun changes. The plan is fixed in local metres so orbiting
// the camera never moves the light's sampling grid.
export function precinctLight(id,own,small){
 const [x,z,radius]={
   pisa:[41,108,212],delhi:[30,65,178],chichen:[8,62,258],giza:[150,-286,729]
 }[id]
 const n=small?1024:2048
 const depth=new T.DepthTexture(n,n,T.UnsignedIntType)
 depth.compareFunction=T.LessEqualCompare
 depth.magFilter=depth.minFilter=T.LinearFilter
 const target=own(new T.WebGLRenderTarget(n,n,{depthTexture:depth,generateMipmaps:false}))
 const light=new T.OrthographicCamera(-radius,radius,radius,-radius,.1,4*radius)
 const origin=new T.Vector3(x,15,z)
 const depthOnly=own(new T.MeshDepthMaterial({side:T.DoubleSide,colorWrite:false}))
 const shadowScene=new T.Scene(),projection=new T.Matrix4()
 const u={precinctMap:{value:depth},lightMatrix:{value:projection},lightPixel:{value:2*radius/n}}
 function add(object){
    const caster=new T.Mesh(object.geometry,depthOnly)
    caster.matrixAutoUpdate=false
    caster.matrix.copy(object.matrixWorld)
    caster.matrixWorldNeedsUpdate=true
    shadowScene.add(caster)
 }
 function render(renderer,sun){
    light.position.copy(origin).addScaledVector(sun,radius*2)
    light.lookAt(origin)
    light.updateMatrixWorld()
    projection.multiplyMatrices(light.projectionMatrix,light.matrixWorldInverse)
    const restore=renderer.getRenderTarget()
    const dirty=renderer.shadowMap.needsUpdate
    renderer.shadowMap.needsUpdate=false
    try{
       renderer.setRenderTarget(target)
       renderer.render(shadowScene,light)
    }finally{
       renderer.setRenderTarget(restore)
       renderer.shadowMap.needsUpdate=dirty
    }
 }
 function shade(shader,ground=false){
    Object.assign(shader.uniforms,u)
    const vary='centroid varying vec3 lightPoint;\n'
    shader.vertexShader=vary+'uniform mat4 lightMatrix;uniform float lightPixel;\n'+
      shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        vec4 worldPt=modelMatrix*vec4(position,1.);
        ${ground?'':'worldPt.xyz+=mat3(modelMatrix)*normal*(lightPixel*.92);'}
        lightPoint=(lightMatrix*worldPt).xyz*.5+.5;
      `)
    shader.fragmentShader=vary+'uniform highp sampler2DShadow precinctMap;\n'+
      shader.fragmentShader.replace('#include <lights_fragment_end>',`
        #include <lights_fragment_end>
        vec2 lightEdge=abs(lightPoint.xy-.5);
        float scale=1./float(textureSize(precinctMap,0).x);
        vec3 pLight=lightPoint-vec3(0.,0.,.29*scale);
        vec2 su=scale*vec2(.48,.21);
        vec2 sv=vec2(-su.y,su.x);
        float visible=.25*(texture(precinctMap,pLight+vec3(su,0.))+
          texture(precinctMap,pLight-vec3(su,0.))+
          texture(precinctMap,pLight+vec3(sv,0.))+
          texture(precinctMap,pLight-vec3(sv,0.)));
        float shade=(1.-smoothstep(.468,.498,max(lightEdge.x,lightEdge.y)))*(1.-visible);
        reflectedLight.directDiffuse*=1.-.94*shade${ground?'*nearby':''};
        reflectedLight.directSpecular*=1.-.97*shade${ground?'*nearby':''};
      `)
 }
 return {add,render,shade}
}
