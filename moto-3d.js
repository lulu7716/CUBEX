import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

const canvas = document.getElementById('world3d');
if (canvas) {
  const renderer = new THREE.WebGLRenderer({canvas, antialias:true, powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.7));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x9dbdca);
  scene.fog = new THREE.Fog(0x9dbdca, 48, 205);
  const camera = new THREE.PerspectiveCamera(68, innerWidth/innerHeight, .1, 300);
  camera.position.set(0, 5.2, 10.8);
  camera.lookAt(0, 1, -8);

  scene.add(new THREE.HemisphereLight(0xdceeff, 0x58604d, 2.0));
  const sun = new THREE.DirectionalLight(0xffe1b5, 3.1);
  sun.position.set(-18, 30, 12); sun.castShadow = true;
  sun.shadow.mapSize.set(2048,2048);
  sun.shadow.camera.left=-35; sun.shadow.camera.right=35;
  sun.shadow.camera.top=35; sun.shadow.camera.bottom=-35;
  scene.add(sun);

  const mat=(color,roughness=.8,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
  const roadTexCanvas=document.createElement('canvas');roadTexCanvas.width=512;roadTexCanvas.height=512;const roadTexCtx=roadTexCanvas.getContext('2d');roadTexCtx.fillStyle='#343b40';roadTexCtx.fillRect(0,0,512,512);for(let i=0;i<9500;i++){const v=70+Math.random()*65;roadTexCtx.fillStyle='rgba('+v+','+v+','+(v+3)+','+(Math.random()*.16)+')';roadTexCtx.fillRect(Math.random()*512,Math.random()*512,1+Math.random()*3,1+Math.random()*2);}const roadTexture=new THREE.CanvasTexture(roadTexCanvas);roadTexture.wrapS=roadTexture.wrapT=THREE.RepeatWrapping;roadTexture.repeat.set(2,24);roadTexture.colorSpace=THREE.SRGBColorSpace;const asphalt=new THREE.MeshStandardMaterial({color:0xffffff,map:roadTexture,roughness:.98}), concrete=mat(0x85877f), white=mat(0xe9e5d8), dark=mat(0x10171c,.72), rubber=mat(0x090d11), chrome=mat(0x9da9ad,.28,.8);
  const road=new THREE.Mesh(new THREE.PlaneGeometry(15,260),asphalt); road.rotation.x=-Math.PI/2; road.position.set(0,-.08,-85); road.receiveShadow=true; scene.add(road);
  const shoulderL=new THREE.Mesh(new THREE.PlaneGeometry(5,260),concrete); shoulderL.rotation.x=-Math.PI/2; shoulderL.position.set(-10,-.1,-85); scene.add(shoulderL);
  const shoulderR=shoulderL.clone(); shoulderR.position.x=10; scene.add(shoulderR);
  for (const x of [-7.48,7.48]) { const line=new THREE.Mesh(new THREE.BoxGeometry(.13,.025,260),white); line.position.set(x,.01,-85); scene.add(line); }
  const laneMarks=[];
  // Filets lumineux latéraux : accentuent la sensation de vitesse sans gêner la visibilité.
  const speedStreaks=[];const streakMat=new THREE.MeshBasicMaterial({color:0xc9dce0,transparent:true,opacity:.32});
  for(let i=0;i<22;i++){const s=new THREE.Mesh(new THREE.BoxGeometry(.035,.025,randLen(i)),streakMat);s.position.set(i%2?7.1:-7.1,.08,-(i*11+4));scene.add(s);speedStreaks.push(s);}
  function randLen(i){return 1.8+(i%4)*.65;}
  for(const x of [-2.5,2.5]) for(let i=0;i<32;i++){const m=new THREE.Mesh(new THREE.BoxGeometry(.12,.025,2.8),white);m.position.set(x,.02,-i*8);scene.add(m);laneMarks.push(m);}

  const city=[];
  function building(x,z,w,h,d,seed){
    const group=new THREE.Group(); group.position.set(x,0,z);
    const colors=[0x777e7d,0x9a9588,0x697579,0xb0a18d,0x858b86];
    const body=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(colors[seed%colors.length],.92));
    body.position.y=h/2; body.castShadow=true;body.receiveShadow=true;group.add(body);
    const roof=new THREE.Mesh(new THREE.BoxGeometry(w+.22,.22,d+.22),mat(0x414b4d));roof.position.y=h+.06;group.add(roof);
    const windowMat=mat(0x344c59,.35,.15);
    for(let y=1.5;y<h-1;y+=2.1) for(let xx=-w/2+.8;xx<w/2-.4;xx+=1.35){
      const win=new THREE.Mesh(new THREE.BoxGeometry(.68,.95,.055),windowMat);
      win.position.set(xx,y,d/2+.035);group.add(win);
      const sill=new THREE.Mesh(new THREE.BoxGeometry(.76,.08,.09),chrome);sill.position.set(xx,y-.53,d/2+.07);group.add(sill);
    }
    const base=new THREE.Mesh(new THREE.BoxGeometry(w+.1,1.1,d+.1),mat(0x454b4b));base.position.y=.55;base.position.z=.01;group.add(base);
    scene.add(group);city.push({group,z});
  }
  for(let i=0;i<18;i++){const z=-18-i*10;building(-12-(i%3)*1.5,z,4+(i%3),8+(i*7%12),5,i);building(12+(i%2)*1.7,z-4,4.5+(i%3),9+(i*5%13),5,i+2);}
  // Sidewalk barriers, lamp posts and road furniture
  const roadside=[];
  for(let i=0;i<24;i++) for(const side of [-1,1]){
    const z=-i*12-8, x=side*8.15;
    const pole=new THREE.Mesh(new THREE.CylinderGeometry(.07,.1,5.2,8),mat(0x343d40));pole.position.set(x,2.6,z);pole.castShadow=true;scene.add(pole);
    const arm=new THREE.Mesh(new THREE.BoxGeometry(1.3,.09,.1),mat(0x343d40));arm.position.set(x-side*.55,5.05,z);scene.add(arm);
    const lamp=new THREE.Mesh(new THREE.BoxGeometry(.5,.16,.35),mat(0xffe5b0,.3));lamp.position.set(x-side*1.1,4.98,z);scene.add(lamp);
    roadside.push({items:[pole,arm,lamp],z});
  }

  // Ligne d'arrivée en damier, placée au loin puis rapprochée pendant le niveau.
  const finishGate=new THREE.Group();
  const finishDark=mat(0x17232a),finishLight=mat(0xf4eee0),finishFrame=mat(0xd5a64e,.45,.35);
  const finishPostL=new THREE.Mesh(new THREE.BoxGeometry(.22,4.4,.22),finishFrame);finishPostL.position.set(-7,2.2,0);finishGate.add(finishPostL);
  const finishPostR=finishPostL.clone();finishPostR.position.x=7;finishGate.add(finishPostR);
  const finishTop=new THREE.Mesh(new THREE.BoxGeometry(14,.25,.25),finishFrame);finishTop.position.y=4.4;finishGate.add(finishTop);
  for(let x=-6.3;x<6.4;x+=.9)for(let y=0;y<2.8;y+=.7){const tile=new THREE.Mesh(new THREE.BoxGeometry(.9,.7,.08),((Math.round((x+6.3)/.9)+Math.round(y/.7))%2)?finishDark:finishLight);tile.position.set(x,y+.12,0);finishGate.add(tile);}
  const finishSign=new THREE.Mesh(new THREE.BoxGeometry(3.2,.65,.16),finishFrame);finishSign.position.set(0,3.8,0);finishGate.add(finishSign);
  scene.add(finishGate);
  // Décors propres aux environnements : glissières, arbres et reliefs.
  const highwayDecor=new THREE.Group(),forestDecor=new THREE.Group(),mountainDecor=new THREE.Group();
  const railMat=mat(0x9aa9ad,.4,.65),treeMat=mat(0x315d43),trunkMat=mat(0x76513a),rockMat=mat(0x777e7c);
  for(const side of [-1,1]){
    for(let i=0;i<18;i++){
      const z=-i*14-8,x=side*8.6;
      const rail=new THREE.Mesh(new THREE.BoxGeometry(.16,.42,14),railMat);rail.position.set(x,.85,z);highwayDecor.add(rail);
      const post=new THREE.Mesh(new THREE.BoxGeometry(.18,.95,.18),railMat);post.position.set(x,.48,z);highwayDecor.add(post);
      const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.13,.2,1.8,7),trunkMat);trunk.position.set(side*(10.5+(i%2)),.9,z-2);forestDecor.add(trunk);
      const crown=new THREE.Mesh(new THREE.ConeGeometry(1.05,2.7,7),treeMat);crown.position.set(trunk.position.x,2.7,z-2);forestDecor.add(crown);
      const peak=new THREE.Mesh(new THREE.ConeGeometry(5+(i%3),10+(i%4)*2,5),rockMat);peak.position.set(side*(15+(i%3)*2),4,z-6);mountainDecor.add(peak);
    }
  }
  scene.add(highwayDecor,forestDecor,mountainDecor);
  const levelThemes=[
    {sky:0x9dbdca,fog:0x9dbdca,night:false,city:true,highway:false,forest:false,mountain:false},
    {sky:0xb8c9cd,fog:0xb8c9cd,night:false,city:false,highway:true,forest:false,mountain:false},
    {sky:0xb5c9a9,fog:0xb5c9a9,night:false,city:false,highway:false,forest:true,mountain:false},
    {sky:0x91aab8,fog:0x91aab8,night:false,city:false,highway:false,forest:false,mountain:true},
    {sky:0x101b31,fog:0x101b31,night:true,city:true,highway:true,forest:false,mountain:false}
  ];
  let visualLevel=-1;
  function setLevelTheme(level){
    const idx=(Math.max(1,level)-1)%levelThemes.length;if(idx===visualLevel)return;visualLevel=idx;
    const t=levelThemes[idx];scene.background.setHex(t.sky);scene.fog.color.setHex(t.fog);
    sun.intensity=t.night ? .55 : 3.1;sun.color.setHex(t.night?0x829acb:0xffe1b5);
    city.forEach(item=>item.group.visible=t.city);highwayDecor.visible=t.highway;forestDecor.visible=t.forest;mountainDecor.visible=t.mountain;
    roadside.forEach(item=>item.items.forEach((obj,i)=>obj.visible=!t.night&&idx===0));
  }
  function wheel(parent,x,y,z,r=.43){
    const w=new THREE.Mesh(new THREE.CylinderGeometry(r,r,.22,24),rubber);w.rotation.z=Math.PI/2;w.position.set(x,y,z);w.castShadow=true;parent.add(w);
    const hub=new THREE.Mesh(new THREE.CylinderGeometry(r*.55,r*.55,.235,20),chrome);hub.rotation.z=Math.PI/2;hub.position.copy(w.position);parent.add(hub);
    const disc=new THREE.Mesh(new THREE.CylinderGeometry(r*.28,r*.28,.245,20),mat(0x566168,.4,.7));disc.rotation.z=Math.PI/2;disc.position.copy(w.position);parent.add(disc);
    return w;
  }
  function makeBike(color=0xe75a3f){
    const root=new THREE.Group();
    const frame=mat(0x252f35,.55,.65), paint=mat(color,.32,.55), seat=mat(0x171b1e), glass=mat(0x182b36,.18,.35);
    wheel(root,0,.47,.85,.48);wheel(root,0,.47,-.72,.43);
    const chassis=new THREE.Mesh(new THREE.BoxGeometry(.34,.35,1.35),frame);chassis.position.set(0,.92,.05);chassis.castShadow=true;root.add(chassis);
    const engine=new THREE.Mesh(new THREE.BoxGeometry(.62,.55,.62),mat(0x596267,.38,.8));engine.position.set(0,.78,.08);engine.castShadow=true;root.add(engine);
    const tank=new THREE.Mesh(new THREE.SphereGeometry(.48,24,16),paint);tank.scale.set(.72,.68,1.05);tank.position.set(0,1.28,-.05);tank.castShadow=true;root.add(tank);
    const tail=new THREE.Mesh(new THREE.BoxGeometry(.5,.23,.7),paint);tail.position.set(0,1.17,.72);tail.castShadow=true;root.add(tail);
    // Carénages latéraux fins : davantage de relief sans changer la silhouette générale.
    for(const side of [-1,1]){
      const fairing=new THREE.Mesh(new THREE.SphereGeometry(.34,20,14),paint);
      fairing.scale.set(.34,.82,1.18);fairing.position.set(side*.27,1.02,-.02);fairing.castShadow=true;root.add(fairing);
      const vent=new THREE.Mesh(new THREE.BoxGeometry(.025,.19,.34),mat(0x303a40,.55,.35));
      vent.position.set(side*.385,1.03,-.08);vent.rotation.x=-.18;root.add(vent);
      const indicator=new THREE.Mesh(new THREE.BoxGeometry(.12,.07,.12),mat(0xffc15b,.35));
      indicator.position.set(side*.34,1.08,-.72);root.add(indicator);
    }
    const frontFender=new THREE.Mesh(new THREE.SphereGeometry(.34,20,12),paint);
    frontFender.scale.set(.55,.18,1.05);frontFender.position.set(0,.84,-.73);root.add(frontFender);
    const rearLight=new THREE.Mesh(new THREE.BoxGeometry(.28,.08,.07),mat(0xe94b3f,.3));
    rearLight.position.set(0,1.24,1.09);root.add(rearLight);
    const seatMesh=new THREE.Mesh(new THREE.BoxGeometry(.52,.17,.75),seat);seatMesh.position.set(0,1.42,.43);root.add(seatMesh);
    const fork=new THREE.Mesh(new THREE.CylinderGeometry(.065,.08,.9,12),chrome);fork.position.set(0,.91,-.65);fork.rotation.x=-.17;root.add(fork);
    const handle=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,1.0,12),chrome);handle.rotation.z=Math.PI/2;handle.position.set(0,1.55,-.65);root.add(handle);
    const exhaust=new THREE.Mesh(new THREE.CylinderGeometry(.09,.12,.95,12),chrome);exhaust.rotation.x=Math.PI/2;exhaust.position.set(.32,.68,.45);root.add(exhaust);
    // Rider: dark riding suit, gloves, boots and full-face helmet
    const suit=mat(0x171e25,.72), jacket=mat(0x252d35,.65), helmet=mat(0x202a32,.22,.5), visor=mat(0x5d8793,.17,.6);
    const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.29,.62,5,12),jacket);torso.position.set(0,2.0,.13);torso.rotation.x=-.35;torso.castShadow=true;root.add(torso);
    const head=new THREE.Mesh(new THREE.SphereGeometry(.29,24,16),helmet);head.position.set(0,2.55,-.24);head.castShadow=true;root.add(head);
    const face=new THREE.Mesh(new THREE.SphereGeometry(.205,20,14),visor);face.scale.set(1,.68,.4);face.position.set(0,2.56,-.48);root.add(face);
    for(const side of [-1,1]){
      const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.105,.62,4,10),jacket);arm.position.set(side*.34,1.83,-.35);arm.rotation.x=-.95;arm.rotation.z=side*.28;arm.castShadow=true;root.add(arm);
      const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.13,.58,4,10),suit);leg.position.set(side*.25,1.05,.48);leg.rotation.x=.8;leg.rotation.z=side*.18;root.add(leg);
      const boot=new THREE.Mesh(new THREE.BoxGeometry(.22,.2,.4),dark);boot.position.set(side*.27,.69,.65);root.add(boot);
    }
    const light=new THREE.Mesh(new THREE.SphereGeometry(.13,16,12),mat(0xfff1c2,.2));light.position.set(0,1.12,-.84);root.add(light);
    root.scale.setScalar(1.05);scene.add(root);return root;
  }
  const bike=makeBike();
  // La peinture suit la moto équipée dans le garage.
  bike.userData.paintMaterials=bike.children.filter(m=>m.material&&m.material.color&&m.material.color.getHex()===0xe75a3f).map(m=>m.material);

  function makeCar(color=0x47798a, reverse=false){
    const group=new THREE.Group(), bodyMat=mat(color,.34,.45), windowMat=mat(0x263e49,.2,.5);
    const lower=new THREE.Mesh(new THREE.BoxGeometry(1.9,.65,3.8),bodyMat);lower.position.y=.72;lower.castShadow=true;group.add(lower);
    const cabin=new THREE.Mesh(new THREE.BoxGeometry(1.55,.72,1.9),bodyMat);cabin.position.set(0,1.35,-.1);cabin.castShadow=true;group.add(cabin);
    for(const side of [-1,1]){const glassMesh=new THREE.Mesh(new THREE.BoxGeometry(.035,.48,1.5),windowMat);glassMesh.position.set(side*.79,1.37,-.1);group.add(glassMesh);}
    const front=new THREE.Mesh(new THREE.BoxGeometry(1.25,.42,.04),windowMat);front.position.set(0,1.38,-1.06);group.add(front);
    for(const x of [-.7,.7])for(const z of [-1.25,1.25]){const tire=new THREE.Mesh(new THREE.CylinderGeometry(.34,.34,.2,16),rubber);tire.rotation.z=Math.PI/2;tire.position.set(x,.42,z);group.add(tire);}
    const lights=mat(reverse?0xffe6a8:0xe64c43,.3);for(const x of [-.65,.65]){const l=new THREE.Mesh(new THREE.BoxGeometry(.35,.17,.08),lights);l.position.set(x,.8,reverse?-1.94:1.94);group.add(l);}
    scene.add(group);return group;
  }
  function makeCrate(){const g=new THREE.Group(),wood=mat(0x95633a,.92),edge=mat(0x5d3b25);const b=new THREE.Mesh(new THREE.BoxGeometry(1.45,1.35,1.35),wood);b.position.y=.68;b.castShadow=true;g.add(b);for(let y=.12;y<1.3;y+=.38){const slat=new THREE.Mesh(new THREE.BoxGeometry(1.48,.08,1.39),edge);slat.position.y=y;g.add(slat);}scene.add(g);return g;}
  function makeCone(){const g=new THREE.Group(),orange=mat(0xf07836),ivory=mat(0xf0e6d3);const base=new THREE.Mesh(new THREE.BoxGeometry(.8,.12,.8),orange);base.position.y=.06;g.add(base);const cone=new THREE.Mesh(new THREE.CylinderGeometry(.08,.32,.78,12),orange);cone.position.y=.5;g.add(cone);const band=new THREE.Mesh(new THREE.CylinderGeometry(.18,.23,.13,12),ivory);band.position.y=.48;g.add(band);scene.add(g);return g;}
  const obstacleModels=new Map();
  function modelFor(o,key){let m=obstacleModels.get(key);if(m)return m;if(o==='coin'){m=new THREE.Group();const c=new THREE.Mesh(new THREE.CylinderGeometry(.36,.36,.1,24),mat(0xffc928,.22,.65));c.rotation.x=Math.PI/2;m.add(c);scene.add(m);}else if(o==='wood')m=makeCrate();else if(o==='cone')m=makeCone();else if(o==='barrier'){m=new THREE.Group();const beam=new THREE.Mesh(new THREE.BoxGeometry(2.1,.38,.35),mat(0xe9e1d1));beam.position.y=.82;m.add(beam);for(let k=-2;k<=2;k++){const stripe=new THREE.Mesh(new THREE.BoxGeometry(.27,.4,.37),mat(0xc94d3b));stripe.position.set(k*.4,.82,0);stripe.rotation.z=-.42;m.add(stripe);}for(const x of [-.8,.8]){const leg=new THREE.Mesh(new THREE.BoxGeometry(.18,.75,.22),mat(0x465357));leg.position.set(x,.38,0);m.add(leg);}scene.add(m);}else m=makeCar(o==='oncoming'?0xb64c3e:0x47798a,o==='oncoming');obstacleModels.set(key,m);return m;}

  let latest=null, clock=0;
  window.renderMoto3D=(state)=>{latest=state;};
  function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
  addEventListener('resize',resize);resize();
  function animate(){
    requestAnimationFrame(animate);
    const st=latest||{frame:0,lane:0,jump:0,speed:6,roadOffset:0,objects:[],active:false,level:1,levelProgress:0};
    const dt=Math.min(.05,renderer.info?1/60:1/60);clock+=dt;
    const fast=Math.max(0,Math.min(1,(st.speed||6)/12));setLevelTheme(st.level||1);const progress=Math.max(0,st.levelProgress||0);finishGate.visible=(!!st.active&&progress>=4300)||progress>=5050;finishGate.position.z=-700+progress*(702.3/5000);
    if(bike.userData.paintMaterials&&Number.isFinite(st.paintColor))bike.userData.paintMaterials.forEach(material=>material.color.setHex(st.paintColor));
    bike.position.set((st.lane||0)*2.5,Math.max(0,(st.jump||0)*.055),2.3);
    bike.rotation.z=THREE.MathUtils.lerp(bike.rotation.z,-(st.lane||0)*.09,.12);
    bike.rotation.y=Math.sin(clock*10)*.012*fast;
    // Tout le décor avance dans le même sens, à la même vitesse que la ligne d'arrivée.
    // La moto reste au premier plan : la route défile sous elle comme un tapis roulant.
    const worldFlow=Math.max(0,(st.speed||6))*.01334;
    roadTexture.offset.y=(roadTexture.offset.y-worldFlow*.018)%1;
    for(const m of laneMarks){m.position.z+=worldFlow;if(m.position.z>5)m.position.z-=256;}
    for(const s of speedStreaks){s.position.z+=worldFlow*1.12;if(s.position.z>5)s.position.z-=250;s.material.opacity=.16+fast*.28;}
    for(const item of roadside){for(const obj of item.items)obj.position.z+=worldFlow;if(item.items[0].position.z>8){for(const obj of item.items)obj.position.z-=288;}}
    // Recycle every environment set, including the level-2 highway rails and trees.
    for(const b of city){b.group.position.z+=worldFlow;if(b.group.position.z>12)b.group.position.z-=260;}
    for(const decor of [highwayDecor,forestDecor,mountainDecor]){
      for(const obj of decor.children){obj.position.z+=worldFlow;if(obj.position.z>12)obj.position.z-=260;}
    }
    const live=st.objects||[], seen=new Set();
    live.forEach((o,i)=>{const key=i+':'+o.type;seen.add(key);const m=modelFor(o.type,key);m.visible=true;const z=2.3-(o.z-120)*.075;m.position.set((o.lane||0)*2.5,0,z);if(o.type==='coin'){m.position.y=1.1;m.rotation.y=clock*2.5;}else if(o.type==='oncoming')m.rotation.y=Math.PI;});
    for(const [key,m] of obstacleModels){if(!seen.has(key))m.visible=false;}
    // Camera gently follows lateral movement, keeping the horizon stable.
    camera.position.x=THREE.MathUtils.lerp(camera.position.x,(st.lane||0)*.55,.055);
    camera.lookAt((st.lane||0)*.22,1.15,-11);
    renderer.render(scene,camera);
  }
  animate();
}
