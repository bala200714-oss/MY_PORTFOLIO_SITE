import('three').then((THREE) => {
  const canvas=document.getElementById('world-canvas'); if(!canvas)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let renderer;try{renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});}catch(e){document.body.classList.add('webgl-fallback');return;}
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,innerWidth<700?1.25:1.8));renderer.setSize(innerWidth,innerHeight,false);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  const scene=new THREE.Scene();scene.background=null;scene.fog=new THREE.FogExp2(0xf7f4ed,.008);
  const camera=new THREE.PerspectiveCamera(42,innerWidth/innerHeight,.1,180);camera.position.set(0,1.1,14);camera.lookAt(0,0,-3);
  const ambient=new THREE.HemisphereLight(0xffffff,0xb5a28b,2.1);scene.add(ambient);
  const key=new THREE.DirectionalLight(0xfff4e7,3.1);key.position.set(-7,11,8);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.camera.left=-22;key.shadow.camera.right=22;key.shadow.camera.top=18;key.shadow.camera.bottom=-18;key.shadow.bias=-.00025;scene.add(key);
  const orange=new THREE.PointLight(0xff7a3c,85,32,1.7);orange.position.set(5,3,0);scene.add(orange);
  const fill=new THREE.PointLight(0xffffff,45,45,1.8);fill.position.set(-6,4,-25);scene.add(fill);
  const world=new THREE.Group();scene.add(world);
  const mat=(color,rough=.45,metal=0,extra={})=>new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal,...extra});
  const ivory=mat(0xf4eee3,.82),wall=mat(0xf0ebe1,.88),oak=mat(0x75452b,.36),oakLight=mat(0xa56b43,.3),darkWood=mat(0x432a1e,.34),brass=mat(0xc18b3c,.22,.82),paper=mat(0xfffdf7,.92),orangeMat=mat(0xe9652d,.32,.18);
  const floorMat=mat(0xe5ddd0,.5,.05), marble=mat(0xfaf7f0,.24,.12);
  // Procedural high-resolution material maps add natural wood grain, leather pores and paper fibres.
  const makeSurfaceTexture=(kind)=>{
    const c=document.createElement('canvas');c.width=1024;c.height=1024;const x=c.getContext('2d');
    if(kind==='wood'){
      const g=x.createLinearGradient(0,0,1024,0);g.addColorStop(0,'#70432b');g.addColorStop(.25,'#a66d49');g.addColorStop(.55,'#805033');g.addColorStop(.82,'#b17a50');g.addColorStop(1,'#5d3825');x.fillStyle=g;x.fillRect(0,0,1024,1024);
      for(let i=0;i<240;i++){const y=Math.random()*1024,amp=2+Math.random()*12,phase=Math.random()*6.28;x.beginPath();x.moveTo(0,y);for(let xx=0;xx<=1024;xx+=16)x.lineTo(xx,y+Math.sin(xx*.012+phase)*amp+Math.sin(xx*.003+phase)*amp*.6);x.strokeStyle=`rgba(${Math.random()>.5?'42,22,12':'235,178,128'},${.025+Math.random()*.085})`;x.lineWidth=.5+Math.random()*2.2;x.stroke();}
      for(let i=0;i<12;i++){const xx=Math.random()*1024,yy=Math.random()*1024;x.strokeStyle='rgba(48,25,13,.18)';x.lineWidth=2;x.beginPath();x.ellipse(xx,yy,12+Math.random()*28,3+Math.random()*7,Math.random(),0,Math.PI*2);x.stroke();}
    } else if(kind==='leather'){
      x.fillStyle='#79452b';x.fillRect(0,0,1024,1024);for(let i=0;i<28000;i++){const v=Math.random()>.5?255:20;x.fillStyle=`rgba(${v},${v*.72},${v*.48},${Math.random()*.12})`;x.fillRect(Math.random()*1024,Math.random()*1024,1+Math.random()*2,1+Math.random()*2);} 
    } else {
      x.fillStyle='#fffdf7';x.fillRect(0,0,1024,1024);for(let y=8;y<1024;y+=5){x.fillStyle=`rgba(126,108,83,${.025+Math.random()*.025})`;x.fillRect(0,y,1024,1);}for(let i=0;i<18000;i++){x.fillStyle=`rgba(115,97,72,${Math.random()*.045})`;x.fillRect(Math.random()*1024,Math.random()*1024,1,1);}
    }
    const texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.SRGBColorSpace;texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.anisotropy=8;return texture;
  };
  const woodMap=makeSurfaceTexture('wood'),leatherMap=makeSurfaceTexture('leather'),paperMap=makeSurfaceTexture('paper');
  oak.map=woodMap;oak.bumpMap=woodMap;oak.bumpScale=.055;oak.needsUpdate=true;
  oakLight.map=woodMap;oakLight.bumpMap=woodMap;oakLight.bumpScale=.035;oakLight.needsUpdate=true;
  darkWood.map=leatherMap;darkWood.bumpMap=leatherMap;darkWood.bumpScale=.025;darkWood.needsUpdate=true;
  paper.map=paperMap;paper.bumpMap=paperMap;paper.bumpScale=.012;paper.needsUpdate=true;
  const addMesh=(geo,material,parent=world,pos=[0,0,0],rot=[0,0,0],shadow=true)=>{const m=new THREE.Mesh(geo,material);m.position.set(...pos);m.rotation.set(...rot);m.castShadow=shadow;m.receiveShadow=true;parent.add(m);return m;};
  // Subtle floating dust, kept warm and sparse for the light theme.
  const count=innerWidth<700?650:1450,positions=new Float32Array(count*3),colors=new Float32Array(count*3);
  for(let i=0;i<count;i++){positions[i*3]=(Math.random()-.5)*48;positions[i*3+1]=(Math.random()-.4)*24;positions[i*3+2]=8-Math.random()*95;const o=Math.random()>.48;colors[i*3]=o?1:.75;colors[i*3+1]=o?.38:.68;colors[i*3+2]=o?.16:.52;}
  const dustGeo=new THREE.BufferGeometry();dustGeo.setAttribute('position',new THREE.BufferAttribute(positions,3));dustGeo.setAttribute('color',new THREE.BufferAttribute(colors,3));const dust=new THREE.Points(dustGeo,new THREE.PointsMaterial({size:.035,vertexColors:true,transparent:true,opacity:.46,depthWrite:false}));world.add(dust);

  // A detailed hardcover book: stacked page block, rounded-looking cover, spine, gold foil and page grooves.
  const book=new THREE.Group();book.position.set(-4.5,-1.0,-7.5);book.rotation.set(.08,-.25,-.08);world.add(book);
  addMesh(new THREE.BoxGeometry(3.6,.32,2.55),paper,book,[0,.05,0]);
  for(let i=0;i<13;i++){const line=addMesh(new THREE.BoxGeometry(3.45,.008,2.43),mat(i%2?0xe6dfd4:0xfaf8f1,.9),book,[0,.11+i*.014,0], [0,0,0],false);}
  const back=addMesh(new THREE.BoxGeometry(3.78,.16,2.7),darkWood,book,[0,-.13,0]);
  const spine=addMesh(new THREE.BoxGeometry(.24,.34,2.72),oak,book,[-1.86,.02,0]);
  const hinge=new THREE.Group();hinge.position.set(-1.72,.16,0);book.add(hinge);
  addMesh(new THREE.BoxGeometry(3.55,.16,2.72),oak,hinge,[1.78,0,0]);
  addMesh(new THREE.BoxGeometry(3.28,.018,2.45),darkWood,hinge,[1.78,.09,0], [0,0,0],false);
  // Gold foil cover title is represented by raised metal bars and a medallion, avoiding unreadable 3D text.
  const foil=new THREE.MeshStandardMaterial({color:0xd9ad63,metalness:.85,roughness:.2});
  addMesh(new THREE.BoxGeometry(1.6,.018,.025),foil,hinge,[1.78,.105,-.7], [0,0,0],false);
  addMesh(new THREE.BoxGeometry(1.15,.018,.025),foil,hinge,[1.78,.105,.7], [0,0,0],false);
  const medallion=addMesh(new THREE.CylinderGeometry(.25,.25,.035,48),brass,hinge,[1.78,.11,0],[Math.PI/2,0,0],false);
  const bookShadow=addMesh(new THREE.PlaneGeometry(5.6,4.1),new THREE.ShadowMaterial({opacity:.22}),world,[-4.5,-1.32,-7.5],[-Math.PI/2,0,0],false);

  // Cloud gate: soft volumetric-looking puffs made from layered lit spheres; they part on scroll.
  const cloudGroup=new THREE.Group();cloudGroup.position.set(0,1.2,-18);world.add(cloudGroup);
  const cloudMat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,transparent:true,opacity:.74,depthWrite:false});
  const cloudPuffs=[];
  for(let i=0;i<22;i++){const side=i%2?1:-1,rad=.7+Math.random()*.9;const puff=addMesh(new THREE.SphereGeometry(rad,20,14),cloudMat,cloudGroup,[side*(1.2+Math.random()*2.7),(Math.random()-.5)*2.8,(Math.random()-.5)*1.1]);puff.scale.set(1.3,.72,.58);cloudPuffs.push({mesh:puff,side,baseX:puff.position.x,phase:Math.random()*6.28});}

  // House interior: a real floor/wall shell, warm recessed lights and three detailed wooden doors.
  const house=new THREE.Group();house.position.set(0,0,-34);world.add(house);
  addMesh(new THREE.BoxGeometry(15,.28,20),floorMat,house,[0,-2.5,0]);
  addMesh(new THREE.BoxGeometry(15,8,.28),wall,house,[0,1.5,-9.8]);
  addMesh(new THREE.BoxGeometry(.28,8,20),wall,house,[-7.35,1.5,0]);
  addMesh(new THREE.BoxGeometry(.28,8,20),wall,house,[7.35,1.5,0]);
  const ceiling=addMesh(new THREE.BoxGeometry(15,.18,20),ivory,house,[0,5.45,0]);
  // corridor runner and skirting.
  addMesh(new THREE.BoxGeometry(3.8,.035,17),mat(0xe9dfd0,.8),house,[0,-2.32,.2], [0,0,0],false);
  for(const x of [-7.18,7.18])addMesh(new THREE.BoxGeometry(.18,.3,19),oakLight,house,[x,-2.28,0]);
  const doorGroups=[];
  const makeDoor=(x,z,label)=>{
    const g=new THREE.Group();g.position.set(x,-2.34,z);house.add(g);
    const frame=addMesh(new THREE.BoxGeometry(2.65,4.55,.32),oakLight,g,[0,2.27,-.05]);
    addMesh(new THREE.BoxGeometry(2.32,4.2,.2),darkWood,g,[0,2.25,.14]);
    const slab=new THREE.Group();slab.position.set(-1.04,2.24,.27);g.add(slab);
    addMesh(new THREE.BoxGeometry(2.08,4.1,.16),oak,slab,[1.04,0,0]);
    // Recessed raised panels with bevel-like layered molding.
    for(const [yy,hh] of [[.95,1.42],[-1.15,1.25]]){
      addMesh(new THREE.BoxGeometry(1.35,hh,.055),darkWood,slab,[1.04,yy,.105]);
      addMesh(new THREE.BoxGeometry(1.22,hh-.13,.035),oakLight,slab,[1.04,yy,.14]);
      addMesh(new THREE.BoxGeometry(1.1,hh-.25,.025),oak,slab,[1.04,yy,.165]);
    }
    const knob=addMesh(new THREE.SphereGeometry(.105,24,16),brass,slab,[1.78,-.05,.24]);
    addMesh(new THREE.CylinderGeometry(.07,.07,.07,20),brass,slab,[1.67,-.05,.22],[Math.PI/2,0,0]);
    for(const hy of [-1.5,0,1.5])addMesh(new THREE.BoxGeometry(.07,.28,.11),brass,slab,[.1,hy,.16]);
    const sign=addMesh(new THREE.BoxGeometry(.72,.25,.035),brass,g,[0,4.1,.2]);
    g.userData={slab,label,closed:0,open:0};doorGroups.push(g);return g;
  };
  makeDoor(-4.6,-3.2,'education-panel');makeDoor(0,-5.5,'craft-panel');makeDoor(4.6,-3.2,'future-panel');
  // Warm sconces and practical point lights illuminate wood grain and trim.
  for(const x of [-5.8,-1.2,1.2,5.8]){addMesh(new THREE.BoxGeometry(.22,.55,.18),brass,house,[x,3.4,-7.9]);const l=new THREE.PointLight(0xffc27c,18,8,2);l.position.set(x,3.5,-7.1);house.add(l);}
  // Exit arch and corridor depth beyond the rooms.
  const exit=new THREE.Group();exit.position.set(0,-1.2,-51);world.add(exit);
  const archMat=mat(0xe8dfd2,.34,.12);addMesh(new THREE.BoxGeometry(7,.45,.5),archMat,exit,[0,3.2,0]);addMesh(new THREE.BoxGeometry(.45,6.5,.5),archMat,exit,[-3.25,0,0]);addMesh(new THREE.BoxGeometry(.45,6.5,.5),archMat,exit,[3.25,0,0]);
  const exitGlow=new THREE.PointLight(0xffa16c,100,20,1.6);exitGlow.position.set(0,1.3,-3);exit.add(exitGlow);

  // Small brass details and physically-lit wall/floor bevels create believable material response.
  const trims=[];for(let i=0;i<8;i++){const z=-10-i*5;const beam=addMesh(new THREE.BoxGeometry(14,.06,.06),brass,world,[0,-2.3,z],[0,0,0],false);trims.push(beam);}

  // Pointer raycasting lets the actual 3D door leaves open the corresponding information panel.
  const raycaster=new THREE.Raycaster(),mouse=new THREE.Vector2(),clickables=doorGroups.map(d=>d.userData.slab);
  canvas.addEventListener('click',e=>{const rect=canvas.getBoundingClientRect();mouse.x=((e.clientX-rect.left)/rect.width)*2-1;mouse.y=-((e.clientY-rect.top)/rect.height)*2+1;raycaster.setFromCamera(mouse,camera);const hits=raycaster.intersectObjects(clickables,true);if(hits.length){let obj=hits[0].object;while(obj&&!clickables.includes(obj))obj=obj.parent;if(obj){const door=doorGroups.find(d=>d.userData.slab===obj);if(door){door.userData.open=door.userData.open>.5?0:1;document.dispatchEvent(new CustomEvent('portfolio:open-panel',{detail:door.userData.label}));}}}});
  canvas.style.pointerEvents='auto';canvas.style.cursor='default';
  let px=0,py=0,tx=0,ty=0,progress=0;addEventListener('pointermove',e=>{tx=(e.clientX/innerWidth-.5)*2;ty=(e.clientY/innerHeight-.5)*2;},{passive:true});
  const getProgress=()=>{const max=document.documentElement.scrollHeight-innerHeight;return max>0?Math.min(1,Math.max(0,scrollY/max)):0;};progress=getProgress();addEventListener('scroll',()=>{progress=getProgress();},{passive:true});
  const clock=new THREE.Clock();let raf=0;
  const render=()=>{raf=requestAnimationFrame(render);const t=clock.getElapsedTime();px+=(tx-px)*.035;py+=(ty-py)*.035;const p=progress;
    // Travel through a sequence: book -> cloud gate -> house -> exit arch.
    const targetZ=14-p*66;camera.position.z+=(targetZ-camera.position.z)*.035;camera.position.x+=(Math.sin(p*Math.PI*3)*.65+px*.38-camera.position.x)*.035;camera.position.y+=(1.15+Math.sin(p*Math.PI*2)*.32-py*.22-camera.position.y)*.035;camera.lookAt(camera.position.x*.16,.1+Math.sin(p*Math.PI*2)*.22,camera.position.z-8.8);
    book.rotation.y=-.22+Math.sin(t*.35)*.035;book.position.y=-1+Math.sin(t*.8)*.08;const open=Math.max(0,Math.min(1,(p-.055)/.13));hinge.rotation.z=-open*2.2;
    cloudPuffs.forEach(c=>{const gate=Math.max(0,Math.min(1,(p-.19)/.14));c.mesh.position.x=c.baseX+c.side*gate*3.8+Math.sin(t*.55+c.phase)*.12;c.mesh.position.y+=Math.sin(t*.65+c.phase)*.0018;});
    doorGroups.forEach((d,i)=>{const phase=Math.max(0,Math.min(1,(p-.34)/.12));d.userData.slab.rotation.y=-(phase*.82+d.userData.open*.95);});
    dust.rotation.y=t*.004+px*.015;orange.position.x=5+px*2.5;orange.position.y=3-py*1.2;exitGlow.intensity=75+Math.sin(t*1.2)*18;
    renderer.render(scene,camera);
  };
  if(reduced)renderer.render(scene,camera);else render();
  addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio||1,innerWidth<700?1.25:1.8));renderer.setSize(innerWidth,innerHeight,false);},{passive:true});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelAnimationFrame(raf);else if(!reduced)render();});
}).catch(e=>{console.error('3D world failed to initialize',e);document.body.classList.add('webgl-fallback');});
