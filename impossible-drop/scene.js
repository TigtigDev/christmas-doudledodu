import * as T from './three.js'

function studio(){
  const canvas=document.createElement('canvas')
  canvas.width=1024
  canvas.height=512
  const c=canvas.getContext('2d')
  const sky=c.createLinearGradient(0,0,0,512)
  ;['#fff','#263855','#050919','#8bb1ef','#08081c'].forEach((color,i)=>sky.addColorStop(i/4,color))
  c.fillStyle=sky
  c.fillRect(0,0,1024,512)
  for(const [x,y,w,h,color] of [[0,85,1024,36,'white'],[60,160,80,150,'#8defff'],[310,128,50,175,'white'],[470,175,180,35,'white'],[710,180,65,140,'#ffb566'],[890,160,45,165,'white'],[0,342,1024,20,'#fff']]){
    c.fillStyle=color
    c.fillRect(x,y,w,h)
  }
  const texture=new T.CanvasTexture(canvas)
  texture.mapping=T.EquirectangularReflectionMapping
  texture.colorSpace=T.SRGBColorSpace
  return texture
}

// Une seule géométrie par matériau et par pièce mobile.
function batchParts(group,gem){
  const batches=new Map()
  for(const mesh of [...group.children]){
    if(!mesh.isMesh || mesh===gem)continue
    mesh.updateMatrix()
    const geo=mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry
    geo.applyMatrix4(mesh.matrix)
    if(!batches.has(mesh.material))batches.set(mesh.material,[])
    batches.get(mesh.material).push(geo)
    group.remove(mesh)
  }
  for(const [material,parts] of batches){
    const geometry=new T.BufferGeometry()
    for(const key of ['position','normal']){
      const data=new Float32Array(parts.reduce((n,g)=>n+g.attributes[key].array.length,0))
      let offset=0
      for(const part of parts){
        const arr=part.attributes[key].array
        data.set(arr,offset)
        offset+=arr.length
      }
      geometry.setAttribute(key,new T.BufferAttribute(data,3))
    }
    group.add(new T.Mesh(geometry,material))
  }
}

export function render(stage,state,fallback){
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true})
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(36,1,.1,50)
  scene.environment=studio()
  scene.environmentIntensity=2
  renderer.setPixelRatio(Math.min(1.25,devicePixelRatio))
  stage.append(renderer.domElement)
  const resize=new ResizeObserver(()=>{
    const w=stage.clientWidth,h=stage.clientHeight
    if(!w || !h)return
    renderer.setSize(w,h,false)
    camera.aspect=w/h
    camera.position.set(0,.29,1).multiplyScalar(Math.max(6.85,7.45/camera.aspect))
    camera.lookAt(0,-.17,0)
    camera.updateProjectionMatrix()
  })
  resize.observe(stage)
  for(const [x,y,z,power,color] of [[4,6,3,3,0xffffff],[-4,2,-3,5,0xa7eeff],[-3,1,4,1,0xffddb4]]){
    const light=new T.DirectionalLight(color,power)
    light.position.set(x,y,z)
    scene.add(light)
  }
  const metal=(color,roughness=.21)=>new T.MeshStandardMaterial({color,roughness,metalness:.89})
  const gold=metal(0xffb946),steel=metal(0x536078),dark=metal(0x121728,.32)
  const shell=new T.MeshPhysicalMaterial({metalness:.77,roughness:.19,clearcoat:1,iridescenceIOR:1.75})
  // Bandes réfléchies dans le métal poli, orientées en espace caméra.
  for(const material of [shell,steel,gold]){
    material.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 ray=reflect(-normalize(vViewPosition),normal);
        float axis=ray.y+.33*ray.x;
        float stripe=pow(abs(sin(axis*5.+.8)),12.);
        float rim=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
        vec3 tint=diffuseColor.rgb;
        if(tint.b>tint.g*2. && tint.r>.12 && tint.r<.23) {
          tint=.5+.5*cos(vec3(0.,2.,4.)+axis*6.+ray.x*2.);
          outgoingLight=mix(outgoingLight,tint,.62);
        }
        outgoingLight*=.12+.6*smoothstep(-.4,.85,axis);
        outgoingLight+=stripe*(tint*1.35+.09)+rim*(tint+.3);
        #include <opaque_fragment>
      `)
    }
  }
  const neon=new T.MeshBasicMaterial()
  const chest=new T.Group(),lid=new T.Group()
  scene.add(chest)
  chest.add(lid)
  lid.position.set(0,.2,-.91)
  // Les coordonnées indiquent la position du coffre fermé.
  function part(parent,geometry,mat,x,y,z){
    const mesh=new T.Mesh(geometry,mat)
    mesh.position.set(x,y,z)
    if(parent===lid)mesh.position.sub(lid.position)
    parent.add(mesh)
    return mesh
  }
  function block(parent,mat,x,y,z,w,h,d,cut=.06,arch=false){
    const a=arch?d/2:w/2,b=h/2
    const r=Math.min(cut,a*.7,b*.8),top=arch?b*1.1:r
    const shape=new T.Shape()
    shape.moveTo(-a+r,-b)
    for(const [u,v] of [[a-r,-b],[a,-b+r],[a,b-top],[a-top,b],[-a+top,b],[-a,b-top],[-a,-b+r]])shape.lineTo(u,v)
    const bevel=Math.min(.032,w/5,h/5,d/5)
    const geo=new T.ExtrudeGeometry(shape,{depth:arch?w:d,bevelThickness:bevel,bevelSize:bevel,bevelSegments:1})
    geo.center()
    if(arch)geo.rotateY(Math.PI/2)
    return part(parent,geo,mat,x,y,z)
  }
  block(chest,dark,0,-.415,0,3.04,1.08,1.81,.16)
  block(chest,gold,0,-.89,0,3.08,.12,1.89)
  block(chest,neon,0,.15,0,3.12,.052,1.94)
  block(chest,gold,0,.055,0,3.17,.105,1.97)
  block(chest,neon,0,.13,0,2.93,.1,1.8)
  block(lid,shell,0,.565,0,3.04,.68,1.87,.04,true)
  block(lid,gold,0,.26,0,3.16,.09,1.96)
  for(const sign of [-1,1]){
    for(const face of [-1,1]){
      block(chest,shell,.65*sign,-.415,.92*face,1.14,.72,.07,.13)
      block(chest,neon,.66*sign,-.72,.97*face,.7,.021,.022)
      block(chest,steel,1.39*sign,-.405,.85*face,.26,.88,.25)
      block(chest,gold,1.39*sign,-.83,.85*face,.36,.32,.34,.09)
    }
    const panel=block(chest,shell,1.53*sign,-.4,0,1.29,.71,.06,.12)
    panel.rotation.y=Math.PI/2
    block(lid,steel,1.29*sign,.6,0,.26,.74,1.98,.05,true)
    block(lid,gold,1.46*sign,.59,0,.055,.74,1.99,.05,true)
    block(lid,neon,1.11*sign,.59,0,.035,.72,1.96,.05,true)
  }
  block(lid,steel,0,.59,0,.44,.74,1.98,.05,true)
  block(chest,gold,0,-.42,.97,.23,.77,.1)
  for(const [r,z,mat] of [[.5,1.06,dark],[.445,1.14,gold],[.35,1.21,steel],[.29,1.25,dark],[.22,1.28,neon],[.183,1.3,shell]]){
    const geo=new T.CylinderGeometry(r*.94,r,.12,8)
    geo.rotateY(Math.PI/8).rotateX(Math.PI/2)
    part(lid,geo,mat,0,.15,z)
  }
  const gem=part(lid,new T.OctahedronGeometry(.16),neon,0,.15,1.36)
  gem.scale.y=1.35
  batchParts(chest,gem)
  batchParts(lid,gem)
  const glow=new T.PointLight(0xffcc66,0,4)
  glow.position.y=.6
  chest.add(glow)
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const cracks=new T.Group()
  chest.add(cracks)
  for(const sign of [-1,1]){
    const points=[[.35,-.18],[.5,-.32],[.72,-.29],[.65,-.48],[.94,-.66]]
    cracks.add(new T.Line(new T.BufferGeometry().setFromPoints(
      points.map(([x,y])=>new T.Vector3(sign*x,y,1.01))
    ),new T.LineBasicMaterial({color:0xfff3bd})))
  }
  const colors=[0x00c779,0x087dff,0xa633ed,0xe90a32,0xffac20,0x7545ff,0x23193c,0x160f22]
  let last=0,opening=0,level,slowFrames=0
  function frame(time){
    if(document.hidden || state.paused)return
    if(level!==state.level){
      level=state.level
      shell.color.set(colors[level])
      shell.iridescence=level===5?1:0
      if(level===5 || level===6)shell.needsUpdate=true
      steel.color.set(level===5?0xa369f9:level===7?0xffba39:0x536078)
      neon.color.set([0x5fffc9,0x60deff,0xd18aff,0xff7266,0xffed91,0xff9aff,0xca97ff,0xffdd66][level])
      gem.visible=level>=5
      cracks.visible=level===6
    }
    const age=(time-state.hit)/340
    const kick=reduced.matches||age<0||age>1?0:Math.sin(age*Math.PI*2)*(1-age)*(.085+level*.01)
    if(level===7)neon.color.setHSL(reduced.matches?.12:time*.0009%1,1,.7)
    camera.zoom=1+kick*.22
    camera.updateProjectionMatrix()
    // Réduire la résolution interne si le téléphone peine à suivre.
    if(time-last>29 && time-last<500)slowFrames++
    else slowFrames=Math.max(0,slowFrames-1)
    if(slowFrames>=12 && renderer.getPixelRatio()>1){
      renderer.setPixelRatio(1)
    }
    const step=Math.min(80,time-last)/800
    last=time
    opening=reduced.matches?Number(state.open):T.MathUtils.clamp(opening+(state.open?step:-step),0,1)
    lid.rotation.x=-1.87*T.MathUtils.smoothstep(opening,0,1)
    glow.intensity=opening*8
    chest.scale.setScalar(1-.17*opening)
    chest.scale.y*=1-kick
    chest.rotation.y=state.angle+kick*.65+(reduced.matches?0:.19*Math.sin(time*.00085))
    chest.position.y=kick*.53-.51*opening+(reduced.matches?0:.055*Math.sin(time*.002))
    renderer.render(scene,camera)
  }
  renderer.domElement.addEventListener('webglcontextlost',()=>{
    renderer.setAnimationLoop(null)
    resize.disconnect()
    fallback()
  })
  renderer.setAnimationLoop(frame)
}
