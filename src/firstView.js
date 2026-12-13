import * as T from 'three'

// Orbit the same measured miniature as the comparison chart while the
// full mesh is in transit. Leave the rendered still in place unless
// the reader moves. Both scenes use the viewer's camera and canvas.
export function firstView(parts,site){
 const group=new T.Scene(),surface=new T.ShaderMaterial({
   uniforms:{sun:{value:new T.Vector3().fromArray(site.light).normalize()}},
   vertexColors:true,side:T.DoubleSide,
   vertexShader:`
    varying vec3 pigment;
    uniform vec3 sun;
    void main(){
      float daylight=max(0.,dot(normal,sun));
      pigment=color*(vec3(.48,.465,.47)+.18*normal.y+vec3(.91,.84,.73)*daylight);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
   fragmentShader:`
    varying vec3 pigment;
    void main(){
      gl_FragColor=vec4(pigment,1.);
      #include <colorspace_fragment>
    }`
 })
 for(const {pos,rgb,normal,index} of parts){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.BufferAttribute(pos,3))
   g.setAttribute('normal',new T.BufferAttribute(normal,3,true))
   g.setAttribute('color',new T.BufferAttribute(rgb,3,true))
   g.setIndex(new T.BufferAttribute(index,1))
   group.add(new T.Mesh(g,surface))
 }
 const ground=new T.ShaderMaterial({
   uniforms:{foot:{value:new T.Vector2(site.width,site.height)}},
   depthWrite:false,
   vertexShader:`
    varying vec3 ray;
    void main(){
      ray=vec3(position.xy/projectionMatrix[0][0],-1.);
      ray.y=position.y/projectionMatrix[1][1];
      ray=ray*mat3(viewMatrix);
      gl_Position=vec4(position.xy,1.,1.);
    }`,
   fragmentShader:`
    varying vec3 ray;
    uniform vec2 foot;
    void main(){
      vec3 dir=normalize(ray);
      vec3 air=mix(vec3(.83,.84,.8),vec3(.32,.56,.85),smoothstep(-.02,.66,dir.y));
      vec2 loc=cameraPosition.xz-cameraPosition.y*dir.xz/min(-.001,dir.y);
      float d=length(loc)/(foot.x*.48);
      vec3 earth=mix(vec3(.25,.205,.166),vec3(.53,.448,.38),smoothstep(.3,1.65,d));
      gl_FragColor=vec4(mix(earth,air,smoothstep(-.07,.015,dir.y)),1.);
      #include <colorspace_fragment>
    }`
 })
 const backdrop=new T.Mesh(new T.PlaneGeometry(2,2),ground)
 backdrop.userData.passThrough=true;backdrop.frustumCulled=false;backdrop.renderOrder=1
 group.add(backdrop)
 return {group,dispose(){
    for(const mesh of group.children)mesh.geometry.dispose()
    surface.dispose()
    ground.dispose()
 }}
}
