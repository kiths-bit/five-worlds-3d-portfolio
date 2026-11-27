import * as THREE from 'three';

const canvas=document.querySelector('.scene-canvas');
const page=document.body.dataset.scene;
if(canvas){
  let renderer;
  try{renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});}catch(e){console.warn('WebGL is unavailable in this browser.',e);}
  if(renderer){
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.7));
    renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);
    renderer.outputColorSpace=THREE.SRGBColorSpace;
    renderer.toneMapping=THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure=1.18;
    renderer.shadowMap.enabled=true;
    renderer.shadowMap.type=THREE.PCFSoftShadowMap;
    const scene=new THREE.Scene();
    const camera=new THREE.PerspectiveCamera(34,1,.1,100);
    const root=new THREE.Group();scene.add(root);
    scene.add(new THREE.HemisphereLight(0xe6e4ff,0x251c1c,2.1));
    const key=new THREE.DirectionalLight(0xffe7c1,4);key.position.set(-4,7,6);key.castShadow=true;scene.add(key);
    const rim=new THREE.PointLight(0x9971ff,55,18);rim.position.set(4,2,2);scene.add(rim);
    const fill=new THREE.PointLight(0x86d8d3,24,14);fill.position.set(-4,-1,-3);scene.add(fill);
    const clock=new THREE.Clock();
    const animated=[];
    let targetX=0,targetY=0,dragging=false,lastX=0,lastY=0,spinX=0,spinY=0,scroll=0;
    const mats=[];
    const mat=(color,roughness=.45,metalness=0,extra={})=>new THREE.MeshStandardMaterial({color,roughness,metalness,...extra});
    const physical=(color,roughness=.18,metalness=.1,extra={})=>new THREE.MeshPhysicalMaterial({color,roughness,metalness,clearcoat:.8,clearcoatRoughness:.14,...extra});
    const mesh=(geo,material,parent=root)=>{const m=new THREE.Mesh(geo,material);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;};
    const box=(w,h,d,material,parent=root)=>mesh(new THREE.BoxGeometry(w,h,d),material,parent);
    const sphere=(r,material,parent=root,detail=48)=>mesh(new THREE.SphereGeometry(r,detail,detail),material,parent);
    const addStars=(count=1300,radius=24)=>{const pos=new Float32Array(count*3),sizes=new Float32Array(count);for(let i=0;i<count;i++){pos[i*3]=(Math.random()-.5)*radius;pos[i*3+1]=(Math.random()-.5)*radius;pos[i*3+2]=(Math.random()-.5)*radius;sizes[i]=Math.random()}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));const p=new THREE.Points(g,new THREE.PointsMaterial({color:0xe7ddff,size:.035,transparent:true,opacity:.85,sizeAttenuation:true}));scene.add(p);animated.push({obj:p,kind:'stars'});return p;};

    function roundedShape(w,h,r){const s=new THREE.Shape();s.moveTo(-w/2+r,-h/2);s.lineTo(w/2-r,-h/2);s.quadraticCurveTo(w/2,-h/2,w/2,-h/2+r);s.lineTo(w/2,h/2-r);s.quadraticCurveTo(w/2,h/2,w/2-r,h/2);s.lineTo(-w/2+r,h/2);s.quadraticCurveTo(-w/2,h/2,-w/2,h/2-r);s.lineTo(-w/2,-h/2+r);s.quadraticCurveTo(-w/2,-h/2,-w/2+r,-h/2);return s;}
    function makeBottle(){
      root.position.set(.1,-.08,0);root.rotation.set(.03,-.28,0);camera.position.set(0,.12,7.7);
      const glass=physical(0xe4d3b3,.12,.05,{transparent:true,opacity:.64,transmission:.28,ior:1.42,thickness:.8});
      const bodyGeo=new THREE.ExtrudeGeometry(roundedShape(2.18,3.18,.42),{depth:.74,bevelEnabled:true,bevelSegments:8,steps:1,bevelSize:.1,bevelThickness:.12,curveSegments:12});bodyGeo.center();
      const body=mesh(bodyGeo,glass);body.position.y=-.13;body.userData.isBottle=true;mats.push({kind:'bottle',obj:body});
      const liquid=mesh(new THREE.ExtrudeGeometry(roundedShape(1.72,1.62,.28),{depth:.48,bevelEnabled:true,bevelSegments:5,bevelSize:.06,bevelThickness:.06}),physical(0xc39a59,.16,.02,{transparent:true,opacity:.77,transmission:.08}));liquid.position.set(0,-.73,.02);liquid.userData.isLiquid=true;mats.push({kind:'liquid',obj:liquid});
      const neck=mesh(new THREE.CylinderGeometry(.36,.4,.42,48),physical(0xb9a476,.2,.68));neck.position.y=1.75;
      const ring=mesh(new THREE.TorusGeometry(.33,.045,12,56),physical(0xe1c982,.2,.78));ring.position.y=1.55;ring.rotation.x=Math.PI/2;
      const cap=mesh(new THREE.CylinderGeometry(.37,.39,.78,64,1,false),physical(0x2b2926,.22,.55));cap.position.y=2.28;
      const capBand=mesh(new THREE.CylinderGeometry(.392,.392,.08,64),physical(0xd1b77b,.2,.72));capBand.position.y=1.91;
      const label=mesh(new THREE.PlaneGeometry(1.22,.7),new THREE.MeshStandardMaterial({color:0xe9e1d1,roughness:.84}));label.position.set(0,-.08,.435);
      const labelText=mesh(new THREE.PlaneGeometry(.88,.22),new THREE.MeshBasicMaterial({color:0x433c32}));labelText.position.set(0,-.08,.443);
      const pedestal=mesh(new THREE.CylinderGeometry(1.6,1.72,.22,80),physical(0x39332e,.27,.55));pedestal.position.y=-2.12;
      const pedestalTop=mesh(new THREE.CylinderGeometry(1.55,1.55,.025,80),physical(0xb9a477,.2,.72));pedestalTop.position.y=-1.99;
      const halo=mesh(new THREE.TorusGeometry(2.18,.008,8,160),new THREE.MeshBasicMaterial({color:0xd9c394,transparent:true,opacity:.58}));halo.position.y=-1.91;halo.rotation.x=Math.PI/2;
      const dustGeo=new THREE.BufferGeometry(),dust=new Float32Array(360*3);for(let i=0;i<360;i++){dust[i*3]=(Math.random()-.5)*5;dust[i*3+1]=(Math.random()-.5)*5;dust[i*3+2]=(Math.random()-.5)*2;}dustGeo.setAttribute('position',new THREE.BufferAttribute(dust,3));const dustObj=new THREE.Points(dustGeo,new THREE.PointsMaterial({color:0xf3d79c,size:.018,transparent:true,opacity:.65}));root.add(dustObj);animated.push({obj:dustObj,kind:'dust'});
    }
    function makeIsland(){
      camera.position.set(0,6.5,10.7);camera.lookAt(0,.2,0);root.rotation.x=-.08;
      const ocean=mesh(new THREE.PlaneGeometry(18,18),mat(0x275c65,.28,.18));ocean.rotation.x=-Math.PI/2;ocean.position.y=-.18;ocean.receiveShadow=true;
      const rings=22,sectors=120,verts=[],colors=[],indices=[];
      for(let j=0;j<=rings;j++){const r=j/rings;for(let i=0;i<sectors;i++){const a=i/sectors*Math.PI*2;const wav=.035*Math.sin(a*7)+.025*Math.cos(a*11);const rr=r*(1+wav);const x=rr*4.35*Math.cos(a),z=rr*3.12*Math.sin(a);const coast=Math.max(0,1-r);const hill=Math.max(0,(.74-r)/.74);const ridge=Math.pow(Math.max(0,Math.sin(a*3+1)*Math.cos(a*2)),2);const y=-.12+hill*(.32+1.25*ridge)+Math.max(0,Math.sin(a*5+r*8))*.025;verts.push(x,y,z);let c;if(r>.88)c=new THREE.Color(0xd1bd8b);else if(r>.77)c=new THREE.Color(0xe1cf9f);else{c=new THREE.Color().setHSL(.27+ridge*.035,.25+ridge*.1,.27+hill*.17);}colors.push(c.r,c.g,c.b);}}
      for(let j=0;j<rings;j++)for(let i=0;i<sectors;i++){const a=j*sectors+i,b=j*sectors+(i+1)%sectors,c=(j+1)*sectors+(i+1)%sectors,d=(j+1)*sectors+i;indices.push(a,b,d,b,c,d);}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));g.setIndex(indices);g.computeVertexNormals();mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.96,side:THREE.DoubleSide}));
      for(let i=0;i<11;i++){const r=.31+i*.047;const contour=mesh(new THREE.TorusGeometry(r*4.15,.008,5,120),new THREE.MeshBasicMaterial({color:0xe8d9b1,transparent:true,opacity:.34}));contour.rotation.x=Math.PI/2;contour.scale.set(1,.7,1);contour.position.y=.27+(1-r)*.52;}
      const trunkMat=mat(0x66513c,.9),leafMats=[mat(0x344f43,.9),mat(0x64734b,.95),mat(0x879167,.95)];
      for(let i=0;i<62;i++){const a=Math.random()*Math.PI*2,r=.18+Math.random()*.55,x=Math.cos(a)*r*3.35,z=Math.sin(a)*r*2.34;const height=.3+Math.random()*.4;const trunk=mesh(new THREE.CylinderGeometry(.022,.04,height,6),trunkMat);trunk.position.set(x,.22+height/2,z);const crown=mesh(new THREE.ConeGeometry(.13+Math.random()*.06,.42+Math.random()*.22,7),leafMats[i%3]);crown.position.set(x,.42+height,z);}
      const tower=mesh(new THREE.CylinderGeometry(.12,.18,.78,18),physical(0xece2ca,.5,.03));tower.position.set(1.2,.91,-.58);const roof=mesh(new THREE.ConeGeometry(.17,.22,18),physical(0xc56f4a,.34,.1));roof.position.set(1.2,1.4,-.58);const lamp=mesh(new THREE.SphereGeometry(.065,12,12),new THREE.MeshBasicMaterial({color:0xffd696}));lamp.position.set(1.2,1.14,-.58);
      const sun=new THREE.DirectionalLight(0xffd39d,5);sun.position.set(-3,7,-5);scene.add(sun);
      addStars(100,28);
    }
    function makeSculpture(){
      camera.position.set(0,.25,8.5);root.position.set(.45,0,0);
      const dark=physical(0x1d1c1e,.22,.68),coral=physical(0xdf7555,.2,.18),brass=physical(0xd0b46e,.23,.74),chalk=physical(0xe5ded0,.31,.08);
      const knot=mesh(new THREE.TorusKnotGeometry(1.02,.32,230,28,2,5),coral);knot.position.set(.1,.25,0);animated.push({obj:knot,kind:'knot'});
      const orbit=mesh(new THREE.TorusGeometry(2.45,.018,8,180),brass);orbit.rotation.set(.9,.24,.38);const orbit2=mesh(new THREE.TorusGeometry(2.9,.012,6,180),chalk);orbit2.rotation.set(.25,-.4,1.0);
      const block=mesh(new THREE.IcosahedronGeometry(.63,1),dark);block.position.set(-1.5,-.75,.25);block.rotation.set(.3,.6,.2);animated.push({obj:block,kind:'block'});
      const sphereObj=sphere(.45,brass);sphereObj.position.set(1.55,1.18,-.45);animated.push({obj:sphereObj,kind:'float'});
      const base=mesh(new THREE.CylinderGeometry(2.7,2.95,.25,80),physical(0x262222,.32,.58));base.position.y=-2.04;
      for(let i=0;i<34;i++){const a=i/34*Math.PI*2;const dot=sphere(.024,brass);dot.position.set(Math.cos(a)*2.18,-1.89,Math.sin(a)*2.18);}
      addStars(220,22);
    }
    function planetTexture(base,land){const c=document.createElement('canvas');c.width=1024;c.height=512;const x=c.getContext('2d');const gr=x.createLinearGradient(0,0,0,512);gr.addColorStop(0,'#1b1c2d');gr.addColorStop(.25,base);gr.addColorStop(.7,land);gr.addColorStop(1,'#201a2d');x.fillStyle=gr;x.fillRect(0,0,1024,512);for(let i=0;i<130;i++){x.globalAlpha=.06+Math.random()*.14;x.fillStyle=Math.random()>.5?'#fff0d2':'#332944';x.beginPath();const y=Math.random()*512;x.ellipse(Math.random()*1024,y,70+Math.random()*240,3+Math.random()*13,(Math.random()-.5)*.18,0,Math.PI*2);x.fill()}x.globalAlpha=1;return new THREE.CanvasTexture(c);}
    function makePlanet(){
      camera.position.set(0,.35,8.8);addStars(2200,38);
      const tex=planetTexture('#b77561','#7d465d');const globe=sphere(1.72,new THREE.MeshStandardMaterial({map:tex,roughness:.82,metalness:.02}));globe.userData.isPlanet=true;animated.push({obj:globe,kind:'planet'});mats.push({kind:'planet',obj:globe});
      const atmo=sphere(1.82,new THREE.MeshBasicMaterial({color:0xc688bc,transparent:true,opacity:.14,side:THREE.BackSide,blending:THREE.AdditiveBlending}));
      const ring=mesh(new THREE.TorusGeometry(2.48,.075,10,160),physical(0xb5a2b9,.3,.42,{transparent:true,opacity:.68,side:THREE.DoubleSide}));ring.rotation.set(1.23,.1,-.16);ring.userData.isRing=true;mats.push({kind:'ring',obj:ring});
      const moon=sphere(.22,physical(0x8795b0,.7,.04));moon.position.set(2.4,.75,-.1);animated.push({obj:moon,kind:'moon'});
      const orbit=mesh(new THREE.TorusGeometry(3.35,.008,5,180),new THREE.MeshBasicMaterial({color:0x9b91c5,transparent:true,opacity:.33}));orbit.rotation.set(1.18,.3,0);
    }
    function makeRoom(){
      camera.position.set(6.3,4.2,8.6);camera.lookAt(0,1.35,0);root.rotation.y=-.22;
      const wallMat=mat(0xd8cbb3,.94),floorMat=mat(0x947d63,.76),wood=mat(0x604d3d,.62),linen=physical(0xb9967e,.88,.0),cream=physical(0xd9cdb8,.85,.0),dark=mat(0x3e3933,.72),glass=new THREE.MeshPhysicalMaterial({color:0xdde4dc,roughness:.12,metalness:.1,transparent:true,opacity:.52,transmission:.15});
      const floor=box(8,.16,7,floorMat);floor.position.set(0,0,0);
      const back=box(8,5,.18,wallMat);back.position.set(0,2.5,-3.45);
      const side=box(.18,5,7,wallMat);side.position.set(-3.9,2.5,0);
      const trim=box(8,.08,.22,wood);trim.position.set(0,.16,-3.31);
      const windowFrame=box(2.1,3,.12,wood);windowFrame.position.set(1.7,2.6,-3.28);
      const windowGlass=box(1.82,2.72,.06,glass);windowGlass.position.set(1.7,2.6,-3.2);
      const mullionV=box(.045,2.8,.08,cream);mullionV.position.set(1.7,2.6,-3.14);const mullionH=box(1.9,.045,.08,cream);mullionH.position.set(1.7,2.6,-3.14);
      // A three-piece sofa gives the room a readable scale.
      const sofa=new THREE.Group();root.add(sofa);const seat=box(2.38,.36,.84,linen,sofa);seat.position.set(0,.74,.1);const backCushion=box(2.34,.88,.28,cream,sofa);backCushion.position.set(0,1.3,-.24);for(const sideX of [-1.25,1.25]){const arm=box(.28,.66,.88,linen,sofa);arm.position.set(sideX,1,.12);const foot=mesh(new THREE.CylinderGeometry(.055,.06,.36,12),dark,sofa);foot.position.set(sideX*.78,.37,.33);}sofa.position.set(-.55,0,.85);
      const rug=box(3.7,.035,2.3,mat(0xc5b69a,.95));rug.position.set(-.1,.12,.9);
      const table=mesh(new THREE.CylinderGeometry(.58,.64,.13,64),wood);table.position.set(1.15,.57,.83);for(let i=0;i<3;i++){const a=i*Math.PI*2/3;const leg=mesh(new THREE.CylinderGeometry(.035,.045,.88,10),dark);leg.position.set(1.15+Math.cos(a)*.42,.16,.83+Math.sin(a)*.42);}
      const vase=mesh(new THREE.CylinderGeometry(.12,.2,.48,24),physical(0x9e7456,.3,.04));vase.position.set(1.06,.88,.83);const plantStem=mesh(new THREE.CylinderGeometry(.018,.018,.72,8),mat(0x4c6145,.8));plantStem.position.set(1.06,1.45,.83);for(let i=0;i<6;i++){const leaf=mesh(new THREE.SphereGeometry(.12,16,10),mat(0x65784e,.76));leaf.scale.set(.5,1.8,.45);leaf.position.set(1.06+(i%2?-.16:.17),1.55+i*.07,.83+(i%3)*.035);leaf.rotation.z=(i%2?-.7:.7);}
      const light=new THREE.PointLight(0xffd39a,110,12);light.position.set(1.8,3.8,-2.7);scene.add(light);
      const sun=new THREE.DirectionalLight(0xffe0b0,3.2);sun.position.set(4,6,-4);scene.add(sun);
      mats.push({kind:'roomwalls',obj:back},{kind:'roomfloor',obj:floor},{kind:'sofa',obj:seat},{kind:'window',obj:windowGlass});
    }
    if(page==='home')makeSculpture();
    if(page==='serein')makeBottle();
    if(page==='isola')makeIsland();
    if(page==='morrow')makeSculpture();
    if(page==='orbit')makePlanet();
    if(page==='casa')makeRoom();
    if(page==='serein')spinY=-.28;
    if(page==='isola')spinX=-.08;
    if(page==='casa')spinY=-.22;

    function resize(){const w=canvas.clientWidth||canvas.parentElement.clientWidth,h=canvas.clientHeight||canvas.parentElement.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
    new ResizeObserver(resize).observe(canvas.parentElement||canvas);resize();
    canvas.addEventListener('pointerdown',e=>{dragging=true;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(e.pointerId);});
    canvas.addEventListener('pointermove',e=>{const r=canvas.getBoundingClientRect();const nx=(e.clientX-r.left)/r.width-.5,ny=(e.clientY-r.top)/r.height-.5;if(dragging){spinY+=(e.clientX-lastX)*.009;spinX+=(e.clientY-lastY)*.006;lastX=e.clientX;lastY=e.clientY;}else{targetY=nx*.22;targetX=-ny*.1;}});
    const release=()=>dragging=false;canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',release);canvas.addEventListener('pointerleave',release);
    addEventListener('scroll',()=>{scroll=Math.min(1,scrollY/(innerHeight*1.25));},{passive:true});
    function animate(){requestAnimationFrame(animate);const t=clock.getElapsedTime();const scrollTurn=page==='serein'?scroll*.46:0;root.rotation.y+=(spinY+targetY+scrollTurn-root.rotation.y)*.045;root.rotation.x+=(spinX+targetX-root.rotation.x)*.045;
      for(const item of animated){const o=item.obj;if(item.kind==='stars'){o.rotation.y=t*.008;}if(item.kind==='dust'){o.rotation.y=t*.035;o.position.y=Math.sin(t*.4)*.045;}if(item.kind==='knot'){o.rotation.x=t*.12;o.rotation.y=t*.18;}if(item.kind==='block'){o.rotation.y=t*.18;o.rotation.z=t*.1;}if(item.kind==='float'){o.position.y=1.18+Math.sin(t*.7)*.16;}if(item.kind==='planet'){o.rotation.y=t*.045;}if(item.kind==='moon'){const a=t*.18;o.position.set(Math.cos(a)*2.55,.6+Math.sin(a*.7)*.5,Math.sin(a)*1.7);} }
      if(page==='serein'){root.position.y=-.08+Math.sin(t*.55)*.045;}
      if(page==='isola'){root.rotation.y+=Math.sin(t*.12)*.0005;}
      if(page==='morrow'){root.rotation.y+=Math.sin(t*.25)*.001;}
      if(page==='orbit'){root.rotation.y+=.0015;}
      if(page==='casa'){root.rotation.y+=Math.sin(t*.17)*.0008;}
      renderer.render(scene,camera);
    }animate();
    window.setScenePalette=(name)=>{
      if(page==='serein'){
        const pal={stone:[0xe4d3b3,0xc39a59],amber:[0xe5b36f,0xd3883e],moss:[0xb3c0a0,0x809065]}[name];if(pal){for(const m of mats){if(m.kind==='bottle')m.obj.material.color.setHex(pal[0]);if(m.kind==='liquid')m.obj.material.color.setHex(pal[1]);}}
      }
      if(page==='casa'){
        const pal={linen:[0xd8cbb3,0x947d63,0xb9967e],chalk:[0xe8e4d9,0xada898,0xc9c5b9],olive:[0xa6a78a,0x716d56,0x979477]}[name];if(pal){for(const m of mats){if(m.kind==='roomwalls')m.obj.material.color.setHex(pal[0]);if(m.kind==='roomfloor')m.obj.material.color.setHex(pal[1]);if(m.kind==='sofa')m.obj.material.color.setHex(pal[2]);}}
      }
      if(page==='orbit'){
        const pal={kepler:[0xb77561,0x7d465d,0xd4b2ef],vesper:[0x4a92a1,0x53737d,0x83d7e4],sable:[0xc49a56,0x765133,0xe6c47b]}[name];if(pal){const tex=planetTexture('#'+pal[0].toString(16),'#'+pal[1].toString(16));for(const m of mats){if(m.kind==='planet'){m.obj.material.map=tex;m.obj.material.needsUpdate=true;}if(m.kind==='ring')m.obj.material.color.setHex(pal[2]);}}
      }
    };
  }
}
const progress=document.querySelector('.progress-line');if(progress)addEventListener('scroll',()=>{const max=document.documentElement.scrollHeight-innerHeight;progress.style.width=`${max>0?scrollY/max*100:0}%`;},{passive:true});
document.querySelectorAll('[data-palette]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-palette]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));window.setScenePalette?.(b.dataset.palette);}));
document.querySelectorAll('[data-planet]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-planet]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));window.setScenePalette?.(b.dataset.planet);const title=document.querySelector('[data-planet-name]');const copy=document.querySelector('[data-planet-copy]');const info={kepler:['KEPLER—09 B','A copper dusk catches across long mineral clouds. This warm sub-Neptune circles a quiet orange star every 148 days.'],vesper:['VESPER—02','A deep ocean world with a thin cyan atmosphere and a slow, blue twilight. Its surface is imagined beneath a canopy of cloud.'],sable:['SABLE—11','An iron-rich desert planet, rimmed by pale gold dust and a broad, broken ring. The archive marks it as a possible future habitat.']}[b.dataset.planet];if(title)title.textContent=info[0];if(copy)copy.textContent=info[1];}));
document.querySelectorAll('[data-place]').forEach(b=>b.addEventListener('click',()=>{const story=document.querySelector('[data-isola-copy]');if(story)story.textContent='Cala Luma is a crescent of pale sand under the old watchtower. Arrive before noon, follow the thyme path down to the water, and stay until the limestone turns amber.';}));
