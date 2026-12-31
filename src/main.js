import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

const testMode=new URLSearchParams(location.search).has('test');
const root=document.querySelector('#game');
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x10172d);
scene.fog=new THREE.Fog(0x10172d,34,88);
const camera=new THREE.PerspectiveCamera(68,innerWidth/innerHeight,.1,140);
const renderer=new THREE.WebGLRenderer({antialias:!testMode,powerPreference:testMode?'low-power':'high-performance'});
renderer.setPixelRatio(testMode?1:Math.min(devicePixelRatio,2));
renderer.setSize(testMode?640:innerWidth,testMode?480:innerHeight);
renderer.shadowMap.enabled=!testMode;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;
root.prepend(renderer.domElement);

scene.background=new THREE.Color(0x9bc9e8);
scene.add(new THREE.HemisphereLight(0xdff4ff,0x718a75,2.6));
const sun=new THREE.DirectionalLight(0xfff1d2,3.1);
sun.position.set(-12,30,12);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);scene.add(sun);
const fill=new THREE.PointLight(0x35dcca,28,38);fill.position.set(0,8,0);scene.add(fill);
const mat=(color,roughness=.58,metalness=.12)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
function box(x,y,z,sx,sy,sz,color,emissive=0){
 const m=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),new THREE.MeshStandardMaterial({color,roughness:.48,metalness:.16,emissive,emissiveIntensity:.7}));
 m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);return m;
}
const floor= new THREE.Mesh(new THREE.PlaneGeometry(48,48),mat(0x25365d));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
const grid=new THREE.GridHelper(48,48,0x6a9bc9,0x34496e);grid.position.y=.018;scene.add(grid);
for(let i=-1;i<=1;i+=2){box(i*23,2,0,1,4,48,0x354c7c);box(0,2,i*23,48,4,1,0x354c7c);}
for(let i=0;i<16;i++){
 const a=i*Math.PI/8,x=Math.cos(a)*20,z=Math.sin(a)*20;
 const p=box(x,.35,z,2.2,.7,2.2,[0x315b89,0x3e9b9b,0x7355a6,0x9a5c85][i%4]);
 const cap=new THREE.Mesh(new THREE.BoxGeometry(2.24,.08,2.24),new THREE.MeshBasicMaterial({color:[0x48e8d1,0x70a7ff,0xc58cff,0xffa66d][i%4]}));cap.position.set(x,.75,z);scene.add(cap);
}
const centerPlatform=box(0,.35,0,7,.7,7,0x344e80);
const beacon=new THREE.Mesh(new THREE.TorusGeometry(2.8,.1,12,72),new THREE.MeshStandardMaterial({color:0x50f0d4,emissive:0x18a995,emissiveIntensity:1.6}));
beacon.rotation.x=Math.PI/2;beacon.position.y=.76;scene.add(beacon);
const pillars=[];
for(let i=0;i<8;i++){const a=i*Math.PI/4,x=Math.cos(a)*12,z=Math.sin(a)*12;const p=box(x,1.6,z,2.2,3.2,2.2,[0x4168a5,0x329d9a,0x7355a6,0x9a5c85][i%4]);pillars.push(p);}
// Ramps and platforms already placed in the arena give the player routes to explore.
const ramps=[];
function makeRamp(x,z,rotation=0,color=0x48cbbb){
 const group=new THREE.Group();
 const slope=new THREE.Mesh(new THREE.BoxGeometry(4,.28,5),mat(color,.42,.18));slope.rotation.x=-.32;slope.position.y=.85;slope.castShadow=true;slope.receiveShadow=true;group.add(slope);
 const sideMat=mat(0x263e68);
 for(const side of [-1,1]){const rail=new THREE.Mesh(new THREE.BoxGeometry(.18,.48,5),sideMat);rail.position.set(side*1.95,.85,0);rail.rotation.x=-.32;rail.castShadow=true;group.add(rail);}
 group.position.set(x,0,z);group.rotation.y=rotation;scene.add(group);ramps.push({group,halfWidth:2,halfLength:2.5,centerY:.85,slope:.32});return group;
}
makeRamp(-9,-7,.45,0x4acbbb);makeRamp(10,8,-2.4,0x719aff);makeRamp(0,-14,0,0xb17bff);
const platform=box(0,3,-17,9,.6,5,0x394f83);
const platformGlow=box(0,3.34,-17,8.7,.08,4.7,0x55dfcf,0x1d7b70);

const arenaGroup=new THREE.Group();
for(const child of [...scene.children]){
 if(!child.isLight){scene.remove(child);arenaGroup.add(child);}
}
scene.add(arenaGroup);

const player=new THREE.Group();arenaGroup.add(player);
if(new URLSearchParams(location.search).has('test')){
 Object.defineProperty(window,'__CUBEX_TEST__',{value:Object.freeze({
  getPlayerPosition:()=>({x:player.position.x,y:player.position.y,z:player.position.z}),
  getControlDiagnostics:()=>({lobbyMode,w:keys.has('KeyW'),a:keys.has('KeyA'),moving:isMoving,yaw,forward:{x:-Math.sin(yaw),z:-Math.cos(yaw)}}),
  getSecretState:()=>({doorOpen:secretDoorOpen,skinUnlocked:secretSkinUnlocked}),
  getDrinkDiagnostics:()=>({visible:drinkCup.visible,active:performance.now()<drinkUntil,drink:servedDrinkName,armRotation:armPivots[1].rotation.x}),
  getSkinDiagnostics:()=>({owned:[...ownedSkins],equipped:selectedSkin,secretRevealed:secretSkinUnlocked,coins:starCount}),
  getLobbyLandmarks:()=>({stairs:treehouseStairs.length,boutique:Boolean(boutiqueBuilding),toys:Boolean(toysBuilding),treehouseZ:treehouse.position.z,wheelRotation:ferrisWheel.rotation.z}),
  getSecretDiagnostics:()=>{const prompt=document.querySelector('#secretInteract');return {lobbyMode,secretRoomMode,player:{x:player.position.x,y:player.position.y,z:player.position.z},bush:{x:secretBush.position.x,z:secretBush.position.z},distance:Math.hypot(player.position.x-secretBush.position.x,player.position.z-secretBush.position.z),plush:{x:secretPassage.position.x+plush.position.x,z:secretPassage.position.z+plush.position.z},plushDistance:Math.hypot(player.position.x-(secretPassage.position.x+plush.position.x),player.position.z-(secretPassage.position.z+plush.position.z)),promptVisible:Boolean(prompt&&!prompt.classList.contains('hidden')&&getComputedStyle(prompt).display!=='none'),promptClass:prompt?.className,skinUnlocked:secretSkinUnlocked,doorOpen:secretDoorOpen};}
 })});
}
const nameCanvas=document.createElement('canvas');nameCanvas.width=512;nameCanvas.height=128;
const nameContext=nameCanvas.getContext('2d');
const nameTexture=new THREE.CanvasTexture(nameCanvas);nameTexture.colorSpace=THREE.SRGBColorSpace;
const nameSprite=new THREE.Sprite(new THREE.SpriteMaterial({map:nameTexture,transparent:true,depthTest:false}));
nameSprite.position.set(0,3.05,0);nameSprite.scale.set(2.35,.59,1);nameSprite.renderOrder=20;player.add(nameSprite);
function drawPlayerName(value){
 nameContext.clearRect(0,0,512,128);nameContext.fillStyle='rgba(5,18,42,.82)';
 nameContext.beginPath();nameContext.roundRect(16,18,480,92,28);nameContext.fill();
 nameContext.strokeStyle='#65f5e2';nameContext.lineWidth=5;nameContext.stroke();
 nameContext.font='bold 48px Arial';nameContext.textAlign='center';nameContext.textBaseline='middle';
 nameContext.shadowColor='#36e9dc';nameContext.shadowBlur=12;nameContext.fillStyle='#ffffff';
 nameContext.fillText(value,256,66,440);nameContext.shadowBlur=0;nameTexture.needsUpdate=true;
}
// Personnage humain stylisé en blocs, dans l'esprit des avatars Roblox.
const skin=mat(0xe6b58c,.82,0),shirt=mat(0x397be8,.72,0),pants=mat(0x263b68,.78,0),shoes=mat(0x202633,.8,0),hair=mat(0x34251f,.9,0),face=mat(0x202633,.7,0);
function robotPart(parent,geometry,material,x,y,z){const mesh=new THREE.Mesh(geometry,material);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;}
const body=robotPart(player,new THREE.BoxGeometry(.78,.92,.42),shirt,0,1.05,0);
const neck=robotPart(player,new THREE.BoxGeometry(.22,.18,.22),skin,0,1.58,0);
const head=robotPart(player,new THREE.BoxGeometry(.62,.62,.58),skin,0,1.98,0);
const hairCap=robotPart(player,new THREE.BoxGeometry(.66,.16,.62),hair,0,2.29,.015);
robotPart(player,new THREE.BoxGeometry(.12,.07,.035),face,-.14,2.02,-.302);
robotPart(player,new THREE.BoxGeometry(.12,.07,.035),face,.14,2.02,-.302);
robotPart(player,new THREE.BoxGeometry(.22,.045,.035),face,0,1.84,-.302);
const chestCore=robotPart(player,new THREE.BoxGeometry(.16,.16,.035),mat(0xffd45c,.5,0),0,1.12,-.225);
const armPivots=[],legPivots=[];
for(const side of [-1,1]){
 const arm=new THREE.Group();arm.position.set(side*.48,1.43,0);player.add(arm);armPivots.push(arm);
 robotPart(arm,new THREE.BoxGeometry(.28,.72,.3),skin,0,-.34,0);
 const hand=robotPart(arm,new THREE.BoxGeometry(.27,.22,.28),skin,0,-.77,0);
 const leg=new THREE.Group();leg.position.set(side*.2,.62,0);player.add(leg);legPivots.push(leg);
 robotPart(leg,new THREE.BoxGeometry(.32,.68,.34),pants,0,-.29,0);
 robotPart(leg,new THREE.BoxGeometry(.36,.2,.48),shoes,0,-.68,-.06);
}
// Gobelet virtuel servi au bar : il apparaît dans la main pendant l'animation.
let drinkUntil=0;
let servedDrinkName='';
const drinkCup=new THREE.Group();
const cupBody=new THREE.Mesh(new THREE.CylinderGeometry(.13,.105,.34,14,1,true),new THREE.MeshStandardMaterial({color:0x8be9ef,metalness:.18,roughness:.22,transparent:true,opacity:.88}));
cupBody.position.y=-.98;drinkCup.add(cupBody);
const cupBottom=new THREE.Mesh(new THREE.CylinderGeometry(.105,.105,.035,14),new THREE.MeshStandardMaterial({color:0xd9fbff,metalness:.12,roughness:.25}));
cupBottom.position.y=-1.16;drinkCup.add(cupBottom);
const cupRim=new THREE.Mesh(new THREE.TorusGeometry(.13,.018,8,18),new THREE.MeshStandardMaterial({color:0xe9ffff,metalness:.2,roughness:.2}));
cupRim.rotation.x=Math.PI/2;cupRim.position.y=-.81;drinkCup.add(cupRim);
const cupStraw=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,.25,8),new THREE.MeshStandardMaterial({color:0xffd66e,roughness:.4}));
cupStraw.position.set(.045,-.69,0);cupStraw.rotation.z=-.12;drinkCup.add(cupStraw);
drinkCup.visible=false;armPivots[1].add(drinkCup);
const playerRing=new THREE.Mesh(new THREE.TorusGeometry(.62,.045,8,32),new THREE.MeshBasicMaterial({color:0x56f4d5}));playerRing.rotation.x=Math.PI/2;playerRing.position.y=.08;player.add(playerRing);

const lobbyGroup=new THREE.Group();scene.add(lobbyGroup);
function lobbyMaterial(color,roughness=.85){return new THREE.MeshStandardMaterial({color,roughness});}
function lobbyTree(x,z,scale=1){
 const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.22*scale,.32*scale,2.1*scale,7),lobbyMaterial(0xb78b67));
 trunk.position.set(x,1.05*scale,z);trunk.castShadow=true;lobbyGroup.add(trunk);
 for(let i=0;i<3;i++){
  const crown=new THREE.Mesh(new THREE.IcosahedronGeometry((1.25-i*.12)*scale,1),lobbyMaterial([0x65b98c,0x8bcf9d,0x4e9f82][i]));
  crown.position.set(x,(2.25+i*.55)*scale,z);crown.castShadow=true;lobbyGroup.add(crown);
 }
}
const skyStarsGeometry=new THREE.BufferGeometry();
const skyStarPositions=[];
for(let i=0;i<220;i++){
 const a=i*12.9898,b=i*78.233;
 skyStarPositions.push(Math.sin(a)*42,17+(Math.sin(a+b)*.5+.5)*22,Math.cos(b)*42);
}
skyStarsGeometry.setAttribute('position',new THREE.Float32BufferAttribute(skyStarPositions,3));
const skyStars=new THREE.Points(skyStarsGeometry,new THREE.PointsMaterial({color:0xc9e6ff,size:.14,transparent:true,opacity:.82,sizeAttenuation:true}));
lobbyGroup.add(skyStars);
const lobbyMoon=new THREE.Mesh(new THREE.SphereGeometry(2.1,24,18),new THREE.MeshStandardMaterial({color:0xd9eaff,emissive:0x789bc9,emissiveIntensity:.75,roughness:.7}));
lobbyMoon.position.set(-25,25,-32);lobbyMoon.visible=false;lobbyGroup.add(lobbyMoon);
const moonGlow=new THREE.PointLight(0x9bbdff,18,42);moonGlow.position.set(-25,24,-29);moonGlow.visible=false;lobbyGroup.add(moonGlow);
skyStars.visible=false;
const lobbyGround=new THREE.Mesh(new THREE.PlaneGeometry(90,90),lobbyMaterial(0xe9dfca));lobbyGround.rotation.x=-Math.PI/2;lobbyGround.position.y=-.05;lobbyGround.receiveShadow=true;lobbyGroup.add(lobbyGround);
// Aucun grand chemin rectiligne : la place reste ouverte et continue.
// Pas de croisement artificiel au sol.
const plaza=new THREE.Mesh(new THREE.CircleGeometry(10,48),lobbyMaterial(0xfaf1e2));plaza.rotation.x=-Math.PI/2;plaza.position.y=.018;lobbyGroup.add(plaza);
for(let i=0;i<5;i++){const a=i*2.399,rad=25+(i%3)*3;lobbyTree(Math.cos(a)*rad,Math.sin(a)*rad,.68+(i%2)*.1);}
for(let i=0;i<6;i++){const a=i*Math.PI/3,flower=new THREE.Mesh(new THREE.SphereGeometry(.16,8,6),lobbyMaterial(i%2?0xffd76d:0xff91bd));flower.position.set(Math.cos(a)*10,.2,Math.sin(a)*10);lobbyGroup.add(flower);}
// Massifs bas et pierres décoratives : ils enrichissent les abords sans gêner les déplacements.
const lobbyShrubs=[];
for(let i=0;i<4;i++){
 const a=i*Math.PI/2,rad=14.2,x=Math.cos(a)*rad,z=Math.sin(a)*rad;
 const shrub=new THREE.Group();shrub.position.set(x,0,z);
 const base=new THREE.Mesh(new THREE.IcosahedronGeometry(.72+(i%3)*.1,1),lobbyMaterial([0x397d50,0x478d55,0x568f62][i%3]));
 base.scale.set(1.25,.72,1);base.position.y=.48;base.castShadow=true;shrub.add(base);
 for(let j=0;j<3;j++){
  const leaf=new THREE.Mesh(new THREE.IcosahedronGeometry(.34,1),lobbyMaterial(j%2?0x69ad69:0x79bd70));
  leaf.position.set((j-1)*.38,.78+(j%2)*.12,(j%2?-.18:.18));leaf.castShadow=true;shrub.add(leaf);
 }
 lobbyGroup.add(shrub);lobbyShrubs.push({group:shrub,phase:i*.7});
}
for(let i=0;i<4;i++){
 const a=i*Math.PI/2,rad=11.8;
 const stone=new THREE.Mesh(new THREE.DodecahedronGeometry(.22+(i%3)*.045,0),lobbyMaterial(0xb6b9a2));
 stone.position.set(Math.cos(a)*rad,.12,Math.sin(a)*rad);stone.scale.y=.55;stone.rotation.y=a;lobbyGroup.add(stone);
}
const cabin=new THREE.Group();cabin.position.set(-14,0,-13);lobbyGroup.add(cabin);
const cabinWood=new THREE.MeshStandardMaterial({color:0xe9c99e,metalness:0,roughness:.92});
const cabinWalls=[
 new THREE.Mesh(new THREE.BoxGeometry(9,4.2,.22),cabinWood),
 new THREE.Mesh(new THREE.BoxGeometry(9,4.2,.22),cabinWood),
 new THREE.Mesh(new THREE.BoxGeometry(.22,4.2,7),cabinWood),
 new THREE.Mesh(new THREE.BoxGeometry(.22,4.2,2.6),cabinWood),
 new THREE.Mesh(new THREE.BoxGeometry(.22,4.2,2.6),cabinWood)
];
cabinWalls[0].position.set(0,2.1,3.39);cabinWalls[1].position.set(0,2.1,-3.39);cabinWalls[2].position.set(4.39,2.1,0);cabinWalls[3].position.set(-4.39,2.1,2.2);cabinWalls[4].position.set(-4.39,2.1,-2.2);
cabinWalls.forEach(w=>{w.castShadow=true;w.receiveShadow=true;cabin.add(w);});
const secretDoorPivot=new THREE.Group();secretDoorPivot.position.set(-4.48,0,-.9);cabin.add(secretDoorPivot);
const secretDoor=new THREE.Mesh(new THREE.BoxGeometry(.14,2.45,1.65),new THREE.MeshStandardMaterial({color:0x314b65,metalness:.52,roughness:.34}));secretDoor.position.set(0,1.23,.82);secretDoor.castShadow=true;secretDoorPivot.add(secretDoor);
const secretDoorHandle=new THREE.Mesh(new THREE.SphereGeometry(.09,10,8),lobbyMaterial(0xd8b66d));secretDoorHandle.position.set(-.1,1.2,1.38);secretDoorPivot.add(secretDoorHandle);
let secretDoorOpen=false,secretRoomMode=false;
const cabinRoof=new THREE.Mesh(new THREE.ConeGeometry(7.2,3.8,4),new THREE.MeshStandardMaterial({color:0xb96e4d,metalness:0,roughness:.9}));cabinRoof.rotation.y=Math.PI/4;cabinRoof.position.y=5.8;cabinRoof.castShadow=true;cabin.add(cabinRoof);
const cabinDoor=new THREE.Mesh(new THREE.BoxGeometry(1.35,2.5,.15),new THREE.MeshStandardMaterial({color:0x8a583e,metalness:0,roughness:.85}));cabinDoor.position.set(0,1.25,3.58);cabin.add(cabinDoor);
const cabinWindowMat=new THREE.MeshStandardMaterial({color:0x9fd9e7,roughness:.25,metalness:0});
for(const x of [-2.7,2.7]){const win=new THREE.Mesh(new THREE.BoxGeometry(1.5,1.25,.12),cabinWindowMat);win.position.set(x,2.55,3.6);cabin.add(win);}

// Entrée secrète invisible : aucune porte, aucun buisson ni indice visuel.
const secretBush=new THREE.Group();
secretBush.position.set(cabin.position.x-5.25,0,cabin.position.z-.9);
lobbyGroup.add(secretBush);
secretBush.visible=false;
// Grand chalet futuriste du bar, séparé de la petite cabane.
const chalet=new THREE.Group();chalet.position.set(14,0,-13);lobbyGroup.add(chalet);
const chaletFrame=lobbyMaterial(0xf0d4ad);
const chaletGlass=new THREE.MeshStandardMaterial({color:0x9fd9e7,metalness:0,roughness:.22,transparent:true,opacity:.48});
const chaletBase=new THREE.Mesh(new THREE.BoxGeometry(12,.45,9),lobbyMaterial(0xd8b78f));chaletBase.position.y=.22;chalet.add(chaletBase);
const chaletBack=new THREE.Mesh(new THREE.BoxGeometry(12,4.6,.3),chaletFrame);chaletBack.position.set(0,2.5,-4.35);chalet.add(chaletBack);
for(const x of [-5.85,5.85]){const side=new THREE.Mesh(new THREE.BoxGeometry(.3,4.6,8.7),chaletFrame);side.position.set(x,2.5,0);chalet.add(side);}
for(const x of [-4.45,4.45]){const front=new THREE.Mesh(new THREE.BoxGeometry(3.1,4.6,.3),chaletFrame);front.position.set(x,2.5,4.35);chalet.add(front);}
for(const x of [-2.5,2.5]){const pane=new THREE.Mesh(new THREE.BoxGeometry(3.5,3.5,.12),chaletGlass);pane.position.set(x,2.65,4.18);chalet.add(pane);}
const chaletRoof=new THREE.Mesh(new THREE.ConeGeometry(9.2,2.4,4),new THREE.MeshStandardMaterial({color:0xc87856,metalness:0,roughness:.9}));chaletRoof.rotation.y=Math.PI/4;chaletRoof.position.y=5.45;chalet.add(chaletRoof);
const barSign=new THREE.Mesh(new THREE.BoxGeometry(4.2,.72,.16),new THREE.MeshStandardMaterial({color:0x173b4c,emissive:0x22bdb5,emissiveIntensity:1.2,metalness:.3}));barSign.position.set(0,4.15,4.58);chalet.add(barSign);
const barLight=new THREE.PointLight(0x4cebdc,18,18);barLight.position.set(0,3.5,2.2);chalet.add(barLight);
// Chalet aménagé : comptoir, étagères de boissons, tabourets, tables et serveur.
const barWood=lobbyMaterial(0x9a6948),barMetal=lobbyMaterial(0xd8b78f),barGlow=lobbyMaterial(0xf2d9a8);
const barCounter=new THREE.Mesh(new THREE.BoxGeometry(7.4,1.25,1.05),barWood);barCounter.position.set(0,.82,-1.15);barCounter.castShadow=true;chalet.add(barCounter);
const counterTop=new THREE.Mesh(new THREE.BoxGeometry(7.65,.16,1.2),barMetal);counterTop.position.set(0,1.53,-1.15);chalet.add(counterTop);
const counterStrip=new THREE.Mesh(new THREE.BoxGeometry(7.3,.09,.06),barGlow);counterStrip.position.set(0,1.12,-.59);chalet.add(counterStrip);
const shelf=new THREE.Mesh(new THREE.BoxGeometry(5.8,1.7,.22),barWood);shelf.position.set(0,3.15,-4.08);chalet.add(shelf);
for(let row=0;row<2;row++)for(let col=0;col<6;col++){const bottle=new THREE.Mesh(new THREE.CylinderGeometry(.11,.14,.52,10),lobbyMaterial([0x55d6ce,0xffbd69,0x9b8cff,0x7bb5ff][(row+col)%4]));bottle.position.set(-2.35+col*.94,2.65+row*.65,-3.91);chalet.add(bottle);}
function addBarStool(x,z){const g=new THREE.Group();g.position.set(x,0,z);chalet.add(g);const stem=new THREE.Mesh(new THREE.CylinderGeometry(.09,.13,.72,12),barMetal);stem.position.y=.43;g.add(stem);const foot=new THREE.Mesh(new THREE.CylinderGeometry(.34,.34,.1,16),barMetal);foot.position.y=.09;g.add(foot);const seat=new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,.18,16),barWood);seat.position.y=.86;seat.castShadow=true;g.add(seat);}
for(const x of [-2.7,-.9,.9,2.7])addBarStool(x,.05);
function addBarTable(x,z){const g=new THREE.Group();g.position.set(x,0,z);chalet.add(g);const leg=new THREE.Mesh(new THREE.CylinderGeometry(.12,.18,.9,12),barMetal);leg.position.y=.48;g.add(leg);const top=new THREE.Mesh(new THREE.CylinderGeometry(.95,.95,.16,24),barWood);top.position.y=.98;top.castShadow=true;g.add(top);for(const a of [0,Math.PI]){const chair=new THREE.Group();chair.position.set(Math.cos(a)*1.3,0,Math.sin(a)*1.3);chair.rotation.y=-a;g.add(chair);const seat=new THREE.Mesh(new THREE.BoxGeometry(.78,.16,.78),barWood);seat.position.y=.52;chair.add(seat);const back=new THREE.Mesh(new THREE.BoxGeometry(.78,.9,.14),barMetal);back.position.set(0,1,.34);chair.add(back);for(const [cx,cz] of [[-.28,-.28],[.28,-.28],[-.28,.28],[.28,.28]]){const l=new THREE.Mesh(new THREE.BoxGeometry(.09,.5,.09),barMetal);l.position.set(cx,.25,cz);chair.add(l);}}}
addBarTable(-3.9,2.35);addBarTable(3.9,2.35);
const bartender=new THREE.Group();bartender.position.set(0,0,-2.35);chalet.add(bartender);
const bartenderSkin=lobbyMaterial(0xe4b28e),bartenderCoat=lobbyMaterial(0x1e5262),bartenderHair=lobbyMaterial(0x302a35);
const bartenderBody=new THREE.Mesh(new THREE.BoxGeometry(.72,1.05,.42),bartenderCoat);bartenderBody.position.y=1.2;bartenderBody.castShadow=true;bartender.add(bartenderBody);
const bartenderHead=new THREE.Mesh(new THREE.SphereGeometry(.38,16,12),bartenderSkin);bartenderHead.position.y=2.02;bartenderHead.castShadow=true;bartender.add(bartenderHead);
const bartenderCap=new THREE.Mesh(new THREE.SphereGeometry(.39,16,10,0,Math.PI*2,0,Math.PI*.52),bartenderHair);bartenderCap.position.y=2.12;bartender.add(bartenderCap);
for(const x of [-.13,.13]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.035,8,6),lobbyMaterial(0x17263b));eye.position.set(x,2.04,.34);bartender.add(eye);}
const menuBoard=new THREE.Mesh(new THREE.BoxGeometry(2.6,1.15,.12),barMetal);menuBoard.position.set(0,3.15,-4.13);chalet.add(menuBoard);
const menuAccent=new THREE.Mesh(new THREE.BoxGeometry(2.2,.06,.04),barGlow);menuAccent.position.set(0,3.45,-4.04);chalet.add(menuAccent);
function makeLobbySign(parent,label,accent,width=4.8){
 const canvas=document.createElement('canvas');canvas.width=768;canvas.height=192;
 const ctx=canvas.getContext('2d');ctx.fillStyle='#10243b';ctx.fillRect(0,0,768,192);
 ctx.strokeStyle='#'+accent.toString(16).padStart(6,'0');ctx.lineWidth=12;ctx.strokeRect(8,8,752,176);
 ctx.font='900 72px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff';ctx.shadowColor='#'+accent.toString(16).padStart(6,'0');ctx.shadowBlur=20;ctx.fillText(label,384,100,660);
 const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
 const panel=new THREE.Mesh(new THREE.PlaneGeometry(width,1.2),new THREE.MeshBasicMaterial({map:texture,transparent:true}));
 panel.position.set(0,3.45,3.18);parent.add(panel);return panel;
}
const barSignText=makeLobbySign(chalet,'BAR CUBEX',0x22bdb5,4.2);barSignText.position.set(0,4.15,4.68);
function makeLobbyShop(x,z,label,accent){
 const group=new THREE.Group();group.position.set(x,0,z);lobbyGroup.add(group);
 const frame=lobbyMaterial(0x263e5a);frame.metalness=.42;frame.roughness=.38;
 const glass=new THREE.MeshStandardMaterial({color:accent,metalness:.18,roughness:.2,transparent:true,opacity:.48,emissive:accent,emissiveIntensity:.3});
 const base=new THREE.Mesh(new THREE.BoxGeometry(8,.42,6.6),lobbyMaterial(0x263c58));base.position.y=.21;group.add(base);
 const back=new THREE.Mesh(new THREE.BoxGeometry(8,4.2,.25),frame);back.position.set(0,2.3,-3.15);group.add(back);
 for(const side of [-1,1]){const wall=new THREE.Mesh(new THREE.BoxGeometry(.25,4.2,6.2),frame);wall.position.set(side*3.88,2.3,0);group.add(wall);}
 for(const side of [-1,1]){const post=new THREE.Mesh(new THREE.BoxGeometry(.22,4.2,.25),frame);post.position.set(side*1.95,2.3,3.15);group.add(post);}
 const lintel=new THREE.Mesh(new THREE.BoxGeometry(4.1,.35,.28),frame);lintel.position.set(0,4.22,3.15);group.add(lintel);
 for(const side of [-1,1]){const pane=new THREE.Mesh(new THREE.BoxGeometry(1.45,2.4,.08),glass);pane.position.set(side*2.75,2.45,3.04);group.add(pane);}
 const roof=new THREE.Mesh(new THREE.BoxGeometry(8.5,.5,7),new THREE.MeshStandardMaterial({color:0x1b2f4b,metalness:.58,roughness:.3}));roof.position.y=4.55;group.add(roof);
 const door=new THREE.Mesh(new THREE.BoxGeometry(1.6,2.8,.16),new THREE.MeshStandardMaterial({color:0x172b43,metalness:.35,roughness:.3,emissive:accent,emissiveIntensity:.12}));door.position.set(0,1.55,3.2);group.add(door);
 const sign=makeLobbySign(group,label,accent,5.1);sign.position.y=5.35;
 const glow=new THREE.PointLight(accent,12,15);glow.position.set(0,3.2,1.4);group.add(glow);
 return group;
}
// Refonte architecturale : cadres flottants, vitrages lumineux et enseignes holographiques.
function addNeoFacade(building,{width,depth,height,accent,label}){
 const alloy=new THREE.MeshStandardMaterial({color:0x172b49,metalness:.82,roughness:.22});
 const glass=new THREE.MeshStandardMaterial({color:accent,emissive:accent,emissiveIntensity:.42,metalness:.28,roughness:.18,transparent:true,opacity:.22});
 const glow=new THREE.MeshStandardMaterial({color:accent,emissive:accent,emissiveIntensity:2.1,metalness:.3,roughness:.2});
 const crown=new THREE.Mesh(new THREE.BoxGeometry(width+1.15,.28,depth+1.05),alloy);crown.position.set(0,height+.18,0);building.add(crown);
 const roofGlow=new THREE.Mesh(new THREE.BoxGeometry(width+.55,.075,depth+.45),glow);roofGlow.position.set(0,height+.34,0);building.add(roofGlow);
 for(const x of [-width/2,width/2]){
  const pylon=new THREE.Mesh(new THREE.BoxGeometry(.24,height,.28),alloy);pylon.position.set(x,height/2,depth/2);building.add(pylon);
  const lightbar=new THREE.Mesh(new THREE.BoxGeometry(.075,height-.35,.09),glow);lightbar.position.set(x,height/2,depth/2+.17);building.add(lightbar);
  const fin=new THREE.Mesh(new THREE.BoxGeometry(.62,.12,depth+.5),glow);fin.position.set(x*.92,height*.72,0);building.add(fin);
 }
 const lintel=new THREE.Mesh(new THREE.BoxGeometry(width*.56,.18,.16),glow);lintel.position.set(0,height-.15,depth/2+.22);building.add(lintel);
 const canopy=new THREE.Mesh(new THREE.BoxGeometry(width*.7,.16,1.15),glass);canopy.position.set(0,2.7,depth/2+.55);building.add(canopy);
 const sign=makeLobbySign(building,label,accent,height+.9);sign.position.set(0,height+.82,depth/2+.28);
 const lamp=new THREE.PointLight(accent,22,22);lamp.position.set(0,height-.4,depth/2+1.5);building.add(lamp);
}
// Façade traditionnelle, sans éléments holographiques.


  // Bâtiments classiques : murs, fenêtres et toits visibles.
  cabinWalls.forEach(w=>w.visible=true);cabinRoof.visible=true;cabinDoor.visible=true;
  chaletBase.visible=true;chaletBack.visible=true;chaletRoof.visible=true;
  for(const o of chalet.children){if(o.geometry?.type==='BoxGeometry')o.visible=true;}
  
const boutiqueBuilding=new THREE.Group();boutiqueBuilding.visible=false;
const toysBuilding=makeLobbyShop(16.3,13.3,'MAISON DES JOUEURS',0xffc56d);toysBuilding.visible=false;

const treehouse=new THREE.Group();treehouse.position.set(16.5,0,21.4);lobbyGroup.add(treehouse);
const treehouseTrunk=new THREE.Mesh(new THREE.CylinderGeometry(.72,1.05,8.5,12),lobbyMaterial(0xb78b67));treehouseTrunk.position.set(0,4.1,-.25);treehouseTrunk.castShadow=true;treehouse.add(treehouseTrunk);
for(let i=0;i<2;i++){const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(2.2-i*.18,1),lobbyMaterial([0x267d79,0x369b91][i]));crown.position.set((i?1:-1)*1.1,7.25+i*.5,-.2);crown.castShadow=true;treehouse.add(crown);}
const treehouseDeck=new THREE.Mesh(new THREE.CylinderGeometry(4.1,4.35,.42,48),lobbyMaterial(0xf0dfc9));treehouseDeck.position.set(0,4.25,0);treehouseDeck.castShadow=true;treehouse.add(treehouseDeck);
const treehouseHouse=new THREE.Mesh(new THREE.SphereGeometry(1,40,24,0,Math.PI*2,0,Math.PI*.56),new THREE.MeshPhysicalMaterial({color:0xf4eadc,metalness:.28,roughness:.2,clearcoat:1}));treehouseHouse.scale.set(3.2,3.2,2.8);treehouseHouse.position.set(0,6.15,-.65);treehouseHouse.castShadow=true;treehouse.add(treehouseHouse);
const treehouseRoof=new THREE.Mesh(new THREE.SphereGeometry(1,40,20,0,Math.PI*2,0,Math.PI/2),new THREE.MeshStandardMaterial({color:0x65cfc2,metalness:.28,roughness:.24}));treehouseRoof.scale.set(4.2,1.35,3.7);treehouseRoof.rotation.y=Math.PI/4;treehouseRoof.position.set(0,8.25,-.65);treehouse.add(treehouseRoof);
const treehouseDoor=new THREE.Mesh(new THREE.BoxGeometry(1.1,2.2,.12),lobbyMaterial(0x172b43));treehouseDoor.position.set(0,5.95,1.63);treehouse.add(treehouseDoor);
const treehouseWindows=new THREE.MeshStandardMaterial({color:0x8ce9e5,emissive:0x287b83,emissiveIntensity:.65,metalness:.25,roughness:.22});
for(const x of [-1.65,1.65]){const pane=new THREE.Mesh(new THREE.BoxGeometry(1.05,1.05,.08),treehouseWindows);pane.position.set(x,6.55,1.65);treehouse.add(pane);}
for(const x of [-3.35,3.35]){const rail=new THREE.Mesh(new THREE.BoxGeometry(.16,.85,6.1),lobbyMaterial(0x9ab5bd));rail.position.set(x,4.88,0);treehouse.add(rail);}
for(const z of [-2.9,2.9]){const rail=new THREE.Mesh(new THREE.BoxGeometry(6.7,.85,.16),lobbyMaterial(0x9ab5bd));rail.position.set(0,4.88,z);treehouse.add(rail);}
const treehouseStairs=[];
for(let i=0;i<9;i++){const step=new THREE.Mesh(new THREE.BoxGeometry(3,.5,.9),lobbyMaterial(i%2?0x8a6547:0x76563e));step.position.set(0,(i+1)*.5-.25,8.1-i*.9);step.castShadow=true;step.receiveShadow=true;treehouse.add(step);treehouseStairs.push(step);}
for(const x of [-1.55,1.55]){const rail=new THREE.Mesh(new THREE.BoxGeometry(.13,.5,8.5),lobbyMaterial(0x9ab5bd));rail.position.set(x,2.45,4.05);rail.rotation.x=-.38;treehouse.add(rail);}
const treehouseLamp=new THREE.PointLight(0xffc56d,8,12);treehouseLamp.position.set(0,6.1,2.4);treehouse.add(treehouseLamp);

const ferrisGround=new THREE.Group();ferrisGround.position.set(27,0,-28);ferrisGround.scale.setScalar(.68);lobbyGroup.add(ferrisGround);
const ferrisBase=new THREE.Mesh(new THREE.CylinderGeometry(5.2,5.7,.45,32),lobbyMaterial(0xf0e3d1));ferrisBase.position.y=.23;ferrisGround.add(ferrisBase);
const ferrisWheel=new THREE.Group();ferrisGround.add(ferrisWheel);
const ferrisRadius=6.2,ferrisCenterY=7.6;
const ferrisRing=new THREE.Mesh(new THREE.TorusGeometry(ferrisRadius,.2,12,72),new THREE.MeshStandardMaterial({color:0xd9a66c,metalness:0,roughness:.75}));ferrisRing.position.y=ferrisCenterY;ferrisWheel.add(ferrisRing);
const ferrisHub=new THREE.Mesh(new THREE.CylinderGeometry(.65,.65,.9,16),new THREE.MeshStandardMaterial({color:0xd9eaff,metalness:.7,roughness:.22,emissive:0x427b9d,emissiveIntensity:.6}));ferrisHub.rotation.x=Math.PI/2;ferrisHub.position.set(0,ferrisCenterY,0);ferrisWheel.add(ferrisHub);
for(let i=0;i<12;i++){const a=i*Math.PI/6;const spoke=new THREE.Mesh(new THREE.CylinderGeometry(.055,.055,ferrisRadius,8),lobbyMaterial(0x9ab7c8));spoke.position.set(Math.cos(a)*ferrisRadius/2,ferrisCenterY+Math.sin(a)*ferrisRadius/2,0);spoke.rotation.z=a-Math.PI/2;ferrisWheel.add(spoke);}
for(let i=0;i<8;i++){const a=i*Math.PI/4;const gondola=new THREE.Group();gondola.position.set(Math.cos(a)*ferrisRadius,ferrisCenterY+Math.sin(a)*ferrisRadius,.12);const seat=new THREE.Mesh(new THREE.BoxGeometry(1.05,.72,.82),new THREE.MeshStandardMaterial({color:[0xffbd69,0x6edfcf,0x9b83ed,0x79aef5][i%4],metalness:.2,roughness:.35,emissive:[0x7d4217,0x146e62,0x493276,0x244d7d][i%4],emissiveIntensity:.4}));seat.position.y=-.55;gondola.add(seat);const canopy=new THREE.Mesh(new THREE.BoxGeometry(1.2,.16,1),lobbyMaterial(0xe4edf7));canopy.position.y=-.08;gondola.add(canopy);const hanger=new THREE.Mesh(new THREE.BoxGeometry(.08,.72,.08),lobbyMaterial(0xb9cbd7));hanger.position.y=-.12;gondola.add(hanger);ferrisWheel.add(gondola);}
for(const side of [-1,1]){const support=new THREE.Mesh(new THREE.BoxGeometry(.28,8.5,.32),lobbyMaterial(0xf2e5d2));support.position.set(side*2.8,3.8,-.25);support.rotation.z=side*.34;ferrisGround.add(support);}
const ferrisSign=makeLobbySign(ferrisGround,'GRANDE RONDE',0xffc56d,6.2);ferrisSign.position.set(0,1.25,2.9);
const ferrisLight=new THREE.PointLight(0x79e8dc,15,20);ferrisLight.position.set(0,7.6,1.4);ferrisGround.add(ferrisLight);

/* Salle secrète isolée sous la carte principale : on y entre par téléportation. */
const secretPassage=new THREE.Group();
secretPassage.position.set(0,-45,0);
lobbyGroup.add(secretPassage);
const secretRoomMat=lobbyMaterial(0x252b46),secretWallMat=lobbyMaterial(0x414568);
const secretFloor=new THREE.Mesh(new THREE.BoxGeometry(13,.3,11),secretRoomMat);
secretFloor.position.set(0,.0,0);secretFloor.receiveShadow=true;secretPassage.add(secretFloor);
const secretRoomWalls=[
 [0,2.1,-5.35,13,.35,.3],[0,2.1,5.35,13,.35,.3],
 [-6.35,2.1,0,.3,.35,11],[6.35,2.1,0,.3,.35,11]
];
for(const [x,y,z,w,h,d] of secretRoomWalls){const wall=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),secretWallMat);wall.position.set(x,y,z);wall.castShadow=true;wall.receiveShadow=true;secretPassage.add(wall);}
const secretCeiling=new THREE.Mesh(new THREE.BoxGeometry(13,.3,11),secretWallMat);secretCeiling.position.y=4.2;secretPassage.add(secretCeiling);
const secretGlow=new THREE.PointLight(0xb78aff,5,14);secretGlow.position.set(0,3.2,0);secretPassage.add(secretGlow);
const secretRoomLight=new THREE.PointLight(0x73e8dc,2.5,10);secretRoomLight.position.set(-4,2.7,-2.5);secretPassage.add(secretRoomLight);
const secretRug=new THREE.Mesh(new THREE.BoxGeometry(5,.08,3.3),lobbyMaterial(0x7662a7));secretRug.position.set(0,.2,0);secretPassage.add(secretRug);
const secretShelf=new THREE.Mesh(new THREE.BoxGeometry(3,.22,.55),lobbyMaterial(0x805b49));secretShelf.position.set(-4,1.35,-3.9);secretPassage.add(secretShelf);
for(let i=0;i<4;i++){const book=new THREE.Mesh(new THREE.BoxGeometry(.38,.75,.42),lobbyMaterial([0x67cbbd,0xe6b36b,0xb58be5,0xe88d9c][i]));book.position.set(-5.05+i*.68,1.82,-3.9);secretPassage.add(book);}
const plush=new THREE.Group();plush.position.set(0,.2,-.25);secretPassage.add(plush);
const plushBody=new THREE.Mesh(new THREE.SphereGeometry(.55,18,14),lobbyMaterial(0xc58a63));plushBody.scale.set(.95,1.05,.78);plushBody.position.y=.6;plush.add(plushBody);
const plushHead=new THREE.Mesh(new THREE.SphereGeometry(.44,18,14),lobbyMaterial(0xd39a70));plushHead.position.y=1.42;plush.add(plushHead);
for(const x of [-.31,.31]){const ear=new THREE.Mesh(new THREE.SphereGeometry(.17,12,10),lobbyMaterial(0xb97b59));ear.position.set(x,1.77,0);plush.add(ear);}
const plushEyeMat=new THREE.MeshBasicMaterial({color:0x30212a});
for(const x of [-.14,.14]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.04,8,6),plushEyeMat);eye.position.set(x,1.45,.39);plush.add(eye);}
const plushCushion=new THREE.Mesh(new THREE.CylinderGeometry(.9,.9,.2,24),lobbyMaterial(0x8c79b6));plushCushion.position.y=.18;plush.add(plushCushion);
const plushSparkle=new THREE.Mesh(new THREE.OctahedronGeometry(.16,0),new THREE.MeshStandardMaterial({color:0xffe6a1,emissive:0xffc45b,emissiveIntensity:1.8,roughness:.25}));plushSparkle.position.set(0,2.15,0);plush.add(plushSparkle);
const plushSparkleLight=new THREE.PointLight(0xffd98a,1.8,4);plushSparkleLight.position.set(0,2.1,.15);plush.add(plushSparkleLight);
// Visiteurs factices du prototype : ils donnent de la vie au salon sans être présentés comme de vrais joueurs connectés.
const lobbyVisitors=[];
const visitorColors=[0xff8a65,0x8d7cff,0xffd166,0x55c9a5,0x65a9ff,0xf17cc4];
for(let i=0;i<0;i++){
 const visitor=new THREE.Group();
 const shirtMat=lobbyMaterial(visitorColors[i],.58);
 const visitorSkin=lobbyMaterial([0xf0c6a2,0xb98261,0xe6b58c][i%3],.8);
 const visitorHair=lobbyMaterial([0x3c2b28,0x27354d,0x65452f][i%3],.9);
 const torso=new THREE.Mesh(new THREE.BoxGeometry(.72,.86,.4),shirtMat);torso.position.y=1.02;torso.castShadow=true;visitor.add(torso);
 const head=new THREE.Mesh(new THREE.BoxGeometry(.56,.56,.52),visitorSkin);head.position.y=1.78;head.castShadow=true;visitor.add(head);
 const cap=new THREE.Mesh(new THREE.BoxGeometry(.6,.15,.55),visitorHair);cap.position.set(0,2.08,0);visitor.add(cap);
 for(const side of [-1,1]){
  const arm=new THREE.Mesh(new THREE.BoxGeometry(.2,.62,.22),visitorSkin);arm.position.set(side*.47,1.08,0);arm.castShadow=true;visitor.add(arm);
  const leg=new THREE.Mesh(new THREE.BoxGeometry(.25,.58,.28),lobbyMaterial(0x263957));leg.position.set(side*.18,.34,0);leg.castShadow=true;visitor.add(leg);
 }
 const marker=new THREE.Mesh(new THREE.TorusGeometry(.48,.035,7,24),new THREE.MeshBasicMaterial({color:visitorColors[i]}));marker.rotation.x=-Math.PI/2;marker.position.y=.04;visitor.add(marker);
 const angle=i*Math.PI/3,radius=7.1+(i%2)*2.1;
 visitor.position.set(Math.cos(angle)*radius,0,Math.sin(angle)*radius+5);
 lobbyGroup.add(visitor);
 lobbyVisitors.push({group:visitor,angle,radius,phase:i*1.7,baseY:0});
}
const fountain=new THREE.Group();fountain.position.set(0,0,-2);lobbyGroup.add(fountain);
const fountainBasin=new THREE.Mesh(new THREE.CylinderGeometry(4.2,4.5,.7,32),new THREE.MeshStandardMaterial({color:0xe6d6c1,metalness:.48,roughness:.3}));fountainBasin.position.y=.35;fountainBasin.castShadow=true;fountain.add(fountainBasin);
const fountainWater=new THREE.Mesh(new THREE.CylinderGeometry(3.85,3.85,.12,32),new THREE.MeshStandardMaterial({color:0x79d9d4,metalness:.22,roughness:.18,emissive:0x368f8a,emissiveIntensity:.22}));fountainWater.position.y=.75;fountain.add(fountainWater);
const fountainPillar=new THREE.Mesh(new THREE.CylinderGeometry(.55,.8,2.1,12),new THREE.MeshStandardMaterial({color:0xf2e5d2,metalness:.58,roughness:.22}));fountainPillar.position.y=1.65;fountain.add(fountainPillar);
const fountainOrb=new THREE.Mesh(new THREE.SphereGeometry(.55,16,12),new THREE.MeshStandardMaterial({color:0xffc5b8,emissive:0xff8d9f,emissiveIntensity:.65,metalness:.18,roughness:.2}));fountainOrb.position.y=2.9;fountain.add(fountainOrb);
// Anneaux lumineux intégrés au sol : la place devient un véritable hub sci-fi.
for(const [radius,tube,color] of [[5.15,.095,0x62cfc4],[6.05,.045,0xffa0b3],[8.6,.055,0xd7b77d]]){
 const ring=new THREE.Mesh(new THREE.TorusGeometry(radius,tube,8,96),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.82}));
 ring.rotation.x=Math.PI/2;ring.position.y=.075;fountain.add(ring);
}
const hubPylons=[];
for(let i=0;i<8;i++){
 const a=i*Math.PI/4,x=Math.cos(a)*11.8,z=-2+Math.sin(a)*11.8;
 const pylon=new THREE.Group();pylon.position.set(x,0,z);lobbyGroup.add(pylon);
 const body=new THREE.Mesh(new THREE.CylinderGeometry(.28,.42,3.8,6),new THREE.MeshStandardMaterial({color:0xf0e3d1,metalness:.62,roughness:.24}));body.position.y=1.9;pylon.add(body);
 const band=new THREE.Mesh(new THREE.TorusGeometry(.34,.075,8,24),new THREE.MeshBasicMaterial({color:i%2?0xff9db2:0x63d2c7}));band.rotation.x=Math.PI/2;band.position.y=2.65;pylon.add(band);
 const cap=new THREE.Mesh(new THREE.OctahedronGeometry(.38,0),new THREE.MeshStandardMaterial({color:0xffe0a0,emissive:0xffbd70,emissiveIntensity:.55,metalness:.42}));cap.position.y=3.95;pylon.add(cap);
 const light=new THREE.PointLight(i%2?0xff9db2:0x63d2c7,2.2,7);light.position.y=3.2;pylon.add(light);
 hubPylons.push({group:pylon,phase:i*.7});
}
const fountainDrops=[];
for(let i=0;i<12;i++){
 const drop=new THREE.Mesh(new THREE.SphereGeometry(.095+(i%3)*.025,8,6),new THREE.MeshStandardMaterial({color:0xffe8df,emissive:0x74cfc7,emissiveIntensity:.35,roughness:.2,metalness:.15}));
 const phase=i*Math.PI*2/12;
 drop.position.set(Math.cos(phase)*(.9+(i%3)*.22),1.9+(i%4)*.22,Math.sin(phase)*(.9+(i%3)*.22));
 fountain.add(drop);fountainDrops.push({mesh:drop,phase,level:1.9+(i%4)*.22,radius:.9+(i%3)*.22,speed:1.2+(i%4)*.12});
}
for(const [x,z] of [[-7,-18],[7,-18],[-7,18],[7,18]]){const pole=new THREE.Mesh(new THREE.CylinderGeometry(.09,.13,4,8),lobbyMaterial(0xd8c6ad));pole.position.set(x,2,z);lobbyGroup.add(pole);const lamp=new THREE.Mesh(new THREE.SphereGeometry(.3,10,8),new THREE.MeshStandardMaterial({color:0xffe6a3,emissive:0xffc86a,emissiveIntensity:1.2}));lamp.position.set(x,4.1,z);lobbyGroup.add(lamp);}
lobbyGroup.add(player);
// Petite île rectangulaire compacte, avec bord en terre et pavage en dalles de pierre.
const islandBase=new THREE.Mesh(new THREE.BoxGeometry(48,3.2,38),new THREE.MeshStandardMaterial({color:0x806d5d,roughness:1}));
islandBase.position.set(0,-1.85,0);islandBase.receiveShadow=true;lobbyGroup.add(islandBase);
const islandEdge=new THREE.Mesh(new THREE.BoxGeometry(47.7,.28,37.7),new THREE.MeshStandardMaterial({color:0x9a8b7b,roughness:1}));
islandEdge.position.set(0,-.12,0);islandEdge.receiveShadow=true;lobbyGroup.add(islandEdge);
const stoneMaterials=[0xb9b8b2,0xc6c3bc,0xaead a5,0xd0cbc1].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:1}));
for(let ix=0;ix<24;ix++)for(let iz=0;iz<19;iz++){
 const tile=new THREE.Mesh(new THREE.BoxGeometry(1.92,.12,1.92),stoneMaterials[(ix*7+iz*3)%stoneMaterials.length]);
 tile.position.set(-23.04+ix*2,-.01,-18.04+iz*2);tile.receiveShadow=true;lobbyGroup.add(tile);
}
// Petites îles voisines, visibles au loin comme d'autres salons.
const neighborIslands=[];
for(const [x,z,scale] of [[-34,-25,.42],[34,-25,.42],[-36,25,.36],[36,25,.36]]){
 const island=new THREE.Group();island.position.set(x,-.8,z);island.scale.setScalar(scale);lobbyGroup.add(island);
 const land=new THREE.Mesh(new THREE.BoxGeometry(27,2,20),new THREE.MeshStandardMaterial({color:0x92785d,roughness:1}));land.position.y=-.8;island.add(land);
 const top=new THREE.Mesh(new THREE.BoxGeometry(26.7,.2,19.7),new THREE.MeshStandardMaterial({color:0xbdbab1,roughness:1}));top.position.y=.3;island.add(top);
 neighborIslands.push(island);
}
// Panneau TV traversable : la zone centrale déclenche le choix des deux modes.
const gameTv=new THREE.Group();gameTv.position.set(0,0,7.2);lobbyGroup.add(gameTv);
const tvFrame=new THREE.Mesh(new THREE.BoxGeometry(12,5.2,.42),new THREE.MeshStandardMaterial({color:0x6d513b,roughness:.62}));tvFrame.position.y=3.65;gameTv.add(tvFrame);
const tvTrim=new THREE.Mesh(new THREE.BoxGeometry(12.28,5.48,.16),new THREE.MeshStandardMaterial({color:0xe6c18a,metalness:.18,roughness:.48}));tvTrim.position.set(0,3.65,-.22);gameTv.add(tvTrim);
const tvTopSign=new THREE.Mesh(new THREE.BoxGeometry(5.4,.62,.22),new THREE.MeshStandardMaterial({color:0x557b59,roughness:.7}));tvTopSign.position.set(0,6.52,0);gameTv.add(tvTopSign);
const tvGlow=new THREE.Mesh(new THREE.BoxGeometry(11.45,.09,.08),new THREE.MeshBasicMaterial({color:0xf5d58b}));tvGlow.position.set(0,6.25,.25);gameTv.add(tvGlow);
const tvScreen=new THREE.Mesh(new THREE.PlaneGeometry(11.25,4.45),new THREE.MeshBasicMaterial({color:0x314d60}));tvScreen.position.set(0,3.68,.23);gameTv.add(tvScreen);
const tvCanvas=document.createElement('canvas');tvCanvas.width=1024;tvCanvas.height=400;
const tvctx=tvCanvas.getContext('2d');tvctx.fillStyle='#e7c98f';tvctx.fillRect(0,0,1024,400);
tvctx.fillStyle='#315b50';tvctx.font='bold 54px Arial';tvctx.fillText('CUBEX  •  CHOISIS TON JEU',42,72);
tvctx.fillStyle='#fff8e9';tvctx.fillRect(35,105,455,250);tvctx.fillRect(534,105,455,250);
tvctx.fillStyle='#7fae80';tvctx.fillRect(35,105,455,120);tvctx.fillStyle='#d18c69';tvctx.fillRect(534,105,455,120);
tvctx.fillStyle='#294536';tvctx.font='bold 43px Arial';tvctx.fillText('SURVIVANTS',65,290);
tvctx.fillStyle='#744532';tvctx.fillText('ÉQUIPES',565,290);
tvctx.font='26px Arial';tvctx.fillStyle='#594d3e';tvctx.fillText('Chacun pour soi',65,330);tvctx.fillText('3 équipes • 30 joueurs',565,330);
tvScreen.material.map=new THREE.CanvasTexture(tvCanvas);tvScreen.material.color.set(0xffffff);tvScreen.material.needsUpdate=true;
const tvLegMat=new THREE.MeshStandardMaterial({color:0x795b43,roughness:.9});
for(const x of [-4.7,4.7]){const leg=new THREE.Mesh(new THREE.BoxGeometry(.32,2.4,.34),tvLegMat);leg.position.set(x,1.15,0);gameTv.add(leg);}
let tvTriggerOpen=false;
arenaGroup.visible=false;lobbyGroup.visible=true;
lobbyGroup.scale.setScalar(.2);
lobbyGround.visible=false;
ferrisGround.visible=false;
treehouse.visible=false;
cabin.visible=false;chalet.visible=false;
scene.background=new THREE.Color(0xb9d9ed);scene.fog=new THREE.Fog(0xc8dfeb,90,190);
root.classList.add('lobby-active');
player.position.set(0,0,13);camera.position.set(0,1.55,4.15);camera.lookAt(0,.65,0);

const pickups=[];
for(let i=0;i<15;i++){const a=i*2.399,r=5+(i%4)*2.5;const orb=new THREE.Mesh(new THREE.IcosahedronGeometry(.42,1),new THREE.MeshStandardMaterial({color:0x66f5dc,emissive:0x19bca2,emissiveIntensity:1.5,metalness:.25,roughness:.25}));orb.position.set(Math.cos(a)*r,.95+(i%3)*.35,Math.sin(a)*r);orb.castShadow=true;arenaGroup.add(orb);pickups.push({mesh:orb,baseY:orb.position.y,phase:i});}

// Six floating training drones can be tagged by any blaster.
const targets=[];
for(let i=0;i<6;i++){
 const g=new THREE.Group();
 const core=new THREE.Mesh(new THREE.IcosahedronGeometry(.72,1),new THREE.MeshStandardMaterial({color:[0xffa45b,0x7b9cff,0xe18aff][i%3],emissive:[0x8c3d12,0x253f9c,0x672b91][i%3],emissiveIntensity:.9,metalness:.35,roughness:.25}));
 core.castShadow=true;g.add(core);
 const halo=new THREE.Mesh(new THREE.TorusGeometry(1,.055,8,36),new THREE.MeshBasicMaterial({color:0xffffff}));halo.rotation.x=Math.PI/2;g.add(halo);
 const light=new THREE.PointLight(0x70eaff,4,5);g.add(light);
 g.position.set(Math.cos(i*Math.PI/3)*14,2.1+(i%2)*1.3,Math.sin(i*Math.PI/3)*14);arenaGroup.add(g);
 targets.push({group:g,core,base:g.position.clone(),phase:i,active:true,hp:2});
}
const hazards=[];
for(let i=0;i<4;i++){const h=new THREE.Mesh(new THREE.BoxGeometry(2.1,.55,2.1),new THREE.MeshStandardMaterial({color:0xffa34f,emissive:0x8c3d12,emissiveIntensity:.65}));h.position.set((i%2?1:-1)*8,.45,(i<2?1:-1)*8);h.castShadow=true;arenaGroup.add(h);hazards.push({mesh:h,phase:i});}

const keys=new Set(),touchKeys=new Set(),built=[];
let started=false,paused=false,ended=false,score=0,targetScore=0,timeLeft=120,yaw=0,pitch=.12,velocityY=0,grounded=true,invuln=0;
let weapon=0,selectedWeapon=0,selectedGrenade=0,selectedBonus='shield',selectedSkin=0,grenadesLeft=3,shieldActive=false,bonusSpeed=1,lastShot=0,blockCount=5,rampCount=3,walkClock=0,isMoving=false;
let best=0;try{best=Number(localStorage.getItem('cubex-best')||0)||0;}catch{}
const scoreEl=document.querySelector('#score'),timerEl=document.querySelector('#timer'),bestEl=document.querySelector('#best'),targetEl=document.querySelector('#targets');bestEl.textContent=best;
const pauseOverlay=document.querySelector('#pauseOverlay'),intro=document.querySelector('#intro'),end=document.querySelector('#end');
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const PLAYER_RADIUS=.48;
function rectsOverlap(a,b,padding=.12){
 const axes=[
  [Math.cos(a.angle||0),Math.sin(a.angle||0)],
  [-Math.sin(a.angle||0),Math.cos(a.angle||0)],
  [Math.cos(b.angle||0),Math.sin(b.angle||0)],
  [-Math.sin(b.angle||0),Math.cos(b.angle||0)]
 ];
 const dx=b.x-a.x,dz=b.z-a.z;
 for(const [ax,az] of axes){
  const ra=Math.abs(ax*Math.cos(a.angle||0)+az*Math.sin(a.angle||0))*a.halfX+
   Math.abs(-ax*Math.sin(a.angle||0)+az*Math.cos(a.angle||0))*a.halfZ;
  const rb=Math.abs(ax*Math.cos(b.angle||0)+az*Math.sin(b.angle||0))*b.halfX+
   Math.abs(-ax*Math.sin(b.angle||0)+az*Math.cos(b.angle||0))*b.halfZ;
  if(Math.abs(dx*ax+dz*az)>=ra+rb+padding)return false;
 }
 return true;
}
function rampFootprint(ramp){
 return {x:ramp.group.position.x,z:ramp.group.position.z,
  halfX:ramp.halfWidth,halfZ:ramp.halfLength,angle:ramp.group.rotation.y};
}
function occupiedBuildRects(){
 return [
  ...pillars.map(p=>({x:p.position.x,z:p.position.z,halfX:1.1,halfZ:1.1})),
  {x:centerPlatform.position.x,z:centerPlatform.position.z,halfX:3.5,halfZ:3.5},
  {x:platform.position.x,z:platform.position.z,halfX:4.5,halfZ:2.5},
  ...ramps.map(rampFootprint),
  ...hazards.map(h=>({x:h.mesh.position.x,z:h.mesh.position.z,halfX:1.05,halfZ:1.05})),
  ...built.filter(o=>o.userData.solid).map(o=>({x:o.position.x,z:o.position.z,halfX:o.userData.solid.halfX,halfZ:o.userData.solid.halfZ}))
 ];
}
function canPlacePiece(x,z,halfX,halfZ,angle=0){
 const candidate={x,z,halfX,halfZ,angle};
 const c=Math.cos(angle),s=Math.sin(angle);
 const extentX=Math.abs(c)*halfX+Math.abs(s)*halfZ;
 const extentZ=Math.abs(s)*halfX+Math.abs(c)*halfZ;
 if(Math.abs(x)+extentX>21.5||Math.abs(z)+extentZ>21.5)return false;
 const dx=player.position.x-x,dz=player.position.z-z;
 const localX=Math.cos(angle)*dx-Math.sin(angle)*dz;
 const localZ=Math.sin(angle)*dx+Math.cos(angle)*dz;
 const nearX=clamp(localX,-halfX,halfX),nearZ=clamp(localZ,-halfZ,halfZ);
 const gapX=localX-nearX,gapZ=localZ-nearZ;
 if(gapX*gapX+gapZ*gapZ<(PLAYER_RADIUS+.3)*(PLAYER_RADIUS+.3))return false;
 return !occupiedBuildRects().some(rect=>rectsOverlap(candidate,rect,.18));
}
function playerBlockedAt(x,z){
 const lobbySolids=lobbyMode?[
  {x:-14,z:-9.61,halfX:4.5,halfZ:.13,topY:4.2},
  {x:-14,z:-16.39,halfX:4.5,halfZ:.13,topY:4.2},
  {x:-9.61,z:-13,halfX:.13,halfZ:3.5,topY:4.2},
  {x:-18.39,z:-14.9,halfX:.13,halfZ:1.3,topY:4.2},
  {x:-18.39,z:-11.1,halfX:.13,halfZ:1.3,topY:4.2},
  {x:14,z:-17.35,halfX:5.85,halfZ:.15,topY:4.6},
  {x:8.15,z:-13,halfX:.15,halfZ:4.35,topY:4.6},
  {x:19.85,z:-13,halfX:.15,halfZ:4.35,topY:4.6},
  {x:9.55,z:-8.65,halfX:1.55,halfZ:.15,topY:4.6},
  {x:18.45,z:-8.65,halfX:1.55,halfZ:.15,topY:4.6},
  ...(secretRoomMode?[
   {x:0,z:-50.35,halfX:6.5,halfZ:.2,topY:-40.5},
   {x:0,z:-39.65,halfX:6.5,halfZ:.2,topY:-40.5},
   {x:-6.35,z:-45,halfX:.2,halfZ:5.5,topY:-40.5},
   {x:6.35,z:-45,halfX:.2,halfZ:5.5,topY:-40.5}
  ]:[])
 ]:[
  ...pillars.map(p=>({x:p.position.x,z:p.position.z,halfX:1.1,halfZ:1.1,topY:3.2})),
  {x:centerPlatform.position.x,z:centerPlatform.position.z,halfX:3.5,halfZ:3.5,topY:.7},
  {x:platform.position.x,z:platform.position.z,halfX:4.5,halfZ:2.5,topY:3.3},
  ...hazards.map(h=>({x:h.mesh.position.x,z:h.mesh.position.z,halfX:1.05,halfZ:1.05,topY:1.0})),
  ...built.filter(o=>o.userData.solid).map(o=>({x:o.position.x,z:o.position.z,halfX:o.userData.solid.halfX,halfZ:o.userData.solid.halfZ,topY:o.userData.solid.topY}))
 ];
 for(const solid of lobbySolids){
  if(player.position.y>=solid.topY-.05)continue;
  const closestX=clamp(x,solid.x-solid.halfX,solid.x+solid.halfX);
  const closestZ=clamp(z,solid.z-solid.halfZ,solid.z+solid.halfZ);
  const dx=x-closestX,dz=z-closestZ;
  if(dx*dx+dz*dz<PLAYER_RADIUS*PLAYER_RADIUS)return true;
 }
 if(!lobbyMode){
  for(const ramp of ramps){
   if(player.position.y>1.05||player.position.y+1.75<.59)continue;
   const dx=x-ramp.group.position.x,dz=z-ramp.group.position.z;
   const c=Math.cos(ramp.group.rotation.y),sn=Math.sin(ramp.group.rotation.y);
   const lx=c*dx-sn*dz,lz=sn*dx+c*dz;
   if(Math.abs(lz)<=ramp.halfLength+PLAYER_RADIUS&&Math.abs(Math.abs(lx)-1.55)<.08+PLAYER_RADIUS)return true;
  }
 }
 return false;
}
const updateHud=()=>{scoreEl.textContent=score+' / 15';timerEl.textContent=Math.ceil(timeLeft);targetEl.textContent=targetScore+' / 6';document.querySelector('#buildCount').textContent=blockCount+' blocs · '+rampCount+' rampes';};
function finish(won){ended=true;document.exitPointerLock?.();document.querySelector('#endTitle').textContent=won?'ARÈNE VALIDÉE !':'TEMPS ÉCOULÉ';document.querySelector('#endText').textContent=won?'Tous les cubes récupérés ! Drones touchés : '+targetScore+'/6.':'Cubes : '+score+'/15 · Drones touchés : '+targetScore+'/6. Retente ta chance !';end.classList.remove('hidden');}
function disposeObject3D(object){
 object.traverse(child=>{
  if(child.geometry)child.geometry.dispose();
  if(child.material){const materials=Array.isArray(child.material)?child.material:[child.material];materials.forEach(material=>material.dispose());}
 });
}
function removeProjectile(projectile){projectile.mesh.parent?.remove(projectile.mesh);projectile.mesh.geometry.dispose();}
function removeGrenade(grenade){grenade.mesh.parent?.remove(grenade.mesh);grenade.mesh.geometry.dispose();grenade.mesh.material.dispose();}
function reset(){
 score=0;targetScore=0;timeLeft=120;ended=false;paused=false;started=true;lastShot=0;lastBuild=0;keys.clear();touchKeys.clear();player.position.set(0,0,18);yaw=0;pitch=.12;velocityY=0;grounded=true;invuln=0;isMoving=false;walkClock=0;blockCount=5;rampCount=3;
 pickups.forEach(p=>p.mesh.visible=true);targets.forEach(t=>{t.active=true;t.hp=2;t.group.visible=true;t.core.material.emissiveIntensity=.9;t.core.scale.setScalar(1);});projectiles.forEach(removeProjectile);projectiles.length=0;grenadeProjectiles.forEach(removeGrenade);grenadeProjectiles.length=0;
 built.forEach(o=>{o.parent?.remove(o);disposeObject3D(o);const rampIndex=ramps.findIndex(r=>r.group===o);if(rampIndex>=0)ramps.splice(rampIndex,1);});built.length=0;weapon=0;setWeapon(0);updateHud();end.classList.add('hidden');pauseOverlay.classList.add('hidden');intro.classList.add('hidden');
}
const secretSkinKey='cubex-secret-plush-skin-v1';
let secretSkinUnlocked=false;try{secretSkinUnlocked=localStorage.getItem(secretSkinKey)==='yes';}catch{}
const ownedSkinsKey='cubex-owned-skins-v1';
const equippedSkinKey='cubex-equipped-skin-v1';
const skinPrices=[0,100,200,300,400,500,600,700,800,3000];
let ownedSkins=new Set([0]);
try{const stored=JSON.parse(localStorage.getItem(ownedSkinsKey)||'[0]');if(Array.isArray(stored))stored.forEach(i=>{if(Number.isInteger(i)&&i>=0&&(i<=8||(i===9&&secretSkinUnlocked)))ownedSkins.add(i);});}catch{}
selectedSkin=0;
try{const saved=Number(localStorage.getItem(equippedSkinKey));if(ownedSkins.has(saved))selectedSkin=saved;}catch{}
const persistOwnedSkins=()=>{try{localStorage.setItem(ownedSkinsKey,JSON.stringify([...ownedSkins]));}catch{}};
const persistEquippedSkin=()=>{try{localStorage.setItem(equippedSkinKey,String(selectedSkin));}catch{}};
const skinPalettes=[
 {name:'EXPLORATEUR',skin:0xe6b58c,shirt:0x397be8,pants:0x263b68,shoes:0x202633,hair:0x34251f,accent:0xffd45c,ring:0x56f4d5},
 {name:'NÉON',skin:0xf0c7a2,shirt:0xff7a45,pants:0x49316f,shoes:0x202633,hair:0x252044,accent:0x69f5e1,ring:0xffa45b},
 {name:'AVENTURIER',skin:0x9b6244,shirt:0x39a879,pants:0x76512e,shoes:0x242b2a,hair:0x211b19,accent:0xffdf75,ring:0x8df0a6},
 {name:'ASTRONAUTE',skin:0xe8c5a5,shirt:0xd9e6f2,pants:0x52647c,shoes:0x243044,hair:0x5d6b7c,accent:0x6fe7ff,ring:0x9feaff},
 {name:'SAMOURAÏ PIXEL',skin:0xd9a77d,shirt:0xb72d45,pants:0x30283f,shoes:0x201c2b,hair:0x171421,accent:0xffc15c,ring:0xff6f88},
 {name:'BOTANISTE',skin:0xe7bd98,shirt:0x5b9c68,pants:0x365a43,shoes:0x493a2b,hair:0x493326,accent:0xc9f08b,ring:0x7de0a0},
 {name:'GLACIAL',skin:0xc8e7ed,shirt:0x4ca9c8,pants:0x315c86,shoes:0x1d3858,hair:0xe4f7ff,accent:0x9ff5ff,ring:0x68dfff},
 {name:'ASTRAL',skin:0xc9b7e9,shirt:0x7652b8,pants:0x392b64,shoes:0x211a40,hair:0xe1c7ff,accent:0xffa9e8,ring:0xb69aff},
 {name:'PIRATE DES CUBES',skin:0xb97f59,shirt:0x9a583b,pants:0x303b52,shoes:0x29242a,hair:0x30201b,accent:0xf2c66d,ring:0xd59b55},
 {name:'GARDIEN DE LA PELUCHE',skin:0xf2d0b1,shirt:0x9d73d8,pants:0x362b56,shoes:0xf3d9a1,hair:0xeee1ff,accent:0xffc7ef,ring:0xe2aaff}
];
function applySkin(index){
 if(!ownedSkins.has(index))return false;
 selectedSkin=index;const palette=skinPalettes[selectedSkin];
 skin.color.setHex(palette.skin);shirt.color.setHex(palette.shirt);pants.color.setHex(palette.pants);
 shoes.color.setHex(palette.shoes);hair.color.setHex(palette.hair);
 chestCore.material.color.setHex(palette.accent);playerRing.material.color.setHex(palette.ring);
 persistEquippedSkin();return true;
}
applySkin(selectedSkin);
document.querySelector('#lobbySkinName').textContent=skinPalettes[selectedSkin].name;
document.querySelectorAll('[data-pick-skin]').forEach(b=>b.addEventListener('click',()=>{
 const index=Number(b.dataset.pickSkin);if(!ownedSkins.has(index))return;
 selectedSkin=index;applySkin(selectedSkin);
 document.querySelectorAll('[data-pick-skin]').forEach(x=>x.classList.toggle('active',x===b));
}));
document.querySelectorAll('[data-pick-weapon]').forEach(b=>b.addEventListener('click',()=>{selectedWeapon=Number(b.dataset.pickWeapon);document.querySelectorAll('[data-pick-weapon]').forEach(x=>x.classList.toggle('active',x===b));}));
document.querySelectorAll('[data-pick-grenade]').forEach(b=>b.addEventListener('click',()=>{selectedGrenade=Number(b.dataset.pickGrenade);document.querySelectorAll('[data-pick-grenade]').forEach(x=>x.classList.toggle('active',x===b));}));
document.querySelectorAll('[data-pick-bonus]').forEach(b=>b.addEventListener('click',()=>{selectedBonus=b.dataset.pickBonus;document.querySelectorAll('[data-pick-bonus]').forEach(x=>x.classList.toggle('active',x===b));}));

function interactSecret(){
 if(!lobbyMode)return;
 if(secretRoomMode){secretRoomMode=false;secretDoorOpen=false;keys.clear();touchKeys.clear();velocityY=0;grounded=true;player.position.set(secretBush.position.x+2.7,0,secretBush.position.z+1.5);yaw=Math.PI;return;}
 const nearSecret=Math.hypot(player.position.x-secretBush.position.x,player.position.z-secretBush.position.z)<2.15;
 const nearCabin=Math.hypot(player.position.x+14,player.position.z+9.1)<2.6;
 const nearBar=Math.hypot(player.position.x-14,player.position.z+8.2)<2.6;
 const nearTreehouse=treehouseDeckUnlocked&&Math.hypot(player.position.x-16.5,player.position.z-21.4)<3.2;
 if(nearSecret){secretDoorOpen=true;secretRoomMode=true;keys.clear();touchKeys.clear();velocityY=0;grounded=true;player.position.set(0,-44.7,3.65);yaw=0;pitch=.12;return;}
 if(nearCabin||nearBar||nearTreehouse){const panel=document.querySelector('#interiorPanel');const title=document.querySelector('#interiorTitle');const desc=document.querySelector('#interiorDescription');const kind=nearCabin?'CABANE CUBEX':nearBar?'BAR CUBEX':'CABANE DANS LES ARBRES';title.textContent=kind;desc.textContent=nearCabin?'Un refuge calme, caché dans le salon.':nearBar?'Installe-toi au comptoir et découvre la carte des boissons.':'Un petit refuge perché au-dessus du salon.';panel.classList.remove('hidden');document.exitPointerLock?.();}
}
document.querySelector('#secretInteract')?.addEventListener('click',interactSecret);
document.querySelector('#interiorClose')?.addEventListener('click',()=>document.querySelector('#interiorPanel').classList.add('hidden'));
document.addEventListener('keydown',e=>{if(e.code==='Escape')document.querySelector('#interiorPanel')?.classList.add('hidden');});
const landing=document.querySelector('#landing');
const modePanel=document.querySelector('#modePanel');
const wheelPanel=document.querySelector('#wheelPanel');
const shopPanel=document.querySelector('#shopPanel');
const skinsPanel=document.querySelector('#skinsPanel');
const streakPanel=document.querySelector('#streakPanel');
const barPanel=document.querySelector('#barPanel');
let lobbyMode=true;
let treehouseDeckUnlocked=false;
const closeLobbyPanels=()=>[modePanel,wheelPanel,shopPanel,skinsPanel,streakPanel,barPanel].forEach(panel=>panel.classList.add('hidden'));
document.querySelector('#playOpen').addEventListener('click',()=>{closeLobbyPanels();modePanel.classList.remove('hidden');});
document.querySelector('#modeBack').addEventListener('click',()=>modePanel.classList.add('hidden'));
document.querySelector('#soloStart').addEventListener('click',()=>{modePanel.classList.add('hidden');landing.classList.add('hidden');intro.classList.remove('hidden');});
document.querySelector('#multiStart').addEventListener('click',()=>{
 document.querySelector('#multiNotice').textContent='Match prévu : 3 équipes de 10 (30 joueurs). Le matchmaking et les serveurs partagés sont encore à connecter.';
});
document.querySelector('#shopOpen').addEventListener('click',()=>{closeLobbyPanels();shopPanel.classList.remove('hidden');renderShop();});
document.querySelector('#barOpen').addEventListener('click',()=>{closeLobbyPanels();barPanel.classList.remove('hidden');document.querySelector('#barStatus').textContent='TES PIÈCES : '+starCount+' ✦';});
document.querySelector('#barBack').addEventListener('click',()=>barPanel.classList.add('hidden'));
document.querySelector('#shopBack').addEventListener('click',()=>shopPanel.classList.add('hidden'));
document.querySelector('#skinsOpen').addEventListener('click',()=>{closeLobbyPanels();skinsPanel.classList.remove('hidden');renderOwnedSkins();});
document.querySelector('#skinsBack').addEventListener('click',()=>skinsPanel.classList.add('hidden'));
function renderShop(){
 const host=document.querySelector('#skinStoreItems'),balance=document.querySelector('#shopBalance');
 if(!host||!balance)return;
 balance.textContent=String(starCount);refreshStarDisplays();host.replaceChildren();
 skinPalettes.forEach((palette,index)=>{
  if(index===9&&!secretSkinUnlocked)return;
  const card=document.createElement('article');card.className='skin-store-card';
  const swatch=document.createElement('div');swatch.className='skin-swatch';swatch.style.backgroundColor='#'+palette.shirt.toString(16).padStart(6,'0');
  const name=document.createElement('b');name.textContent=palette.name;
  const detail=document.createElement('small');detail.textContent=index===0?'Skin de départ':index===9?'Skin secret révélé':'Apparence permanente';
  const action=document.createElement('button');action.dataset.skinBuy=String(index);const owned=ownedSkins.has(index);
  action.textContent=owned?(selectedSkin===index?'ÉQUIPÉ':'DÉJÀ DÉBLOQUÉ'):skinPrices[index].toLocaleString('fr-FR')+' ✦ · DÉBLOQUER';
  action.disabled=owned;
  action.addEventListener('click',()=>{
   if(ownedSkins.has(index))return;
   if(index===9&&!secretSkinUnlocked){document.querySelector('#shopStatus').textContent='Trouve d’abord le passage secret dans le salon.';return;}
   const price=skinPrices[index];
   if(starCount<price){document.querySelector('#shopStatus').textContent='Il te manque '+(price-starCount).toLocaleString('fr-FR')+' étoiles pour ce skin.';return;}
   starCount-=price;ownedSkins.add(index);persistOwnedSkins();applySkin(index);refreshStarDisplays();
   document.querySelector('#lobbySkinName').textContent=palette.name;
   document.querySelector('#shopStatus').textContent='✨ '+palette.name+' débloqué et équipé !';
   renderShop();renderOwnedSkins();document.querySelector('#shopStatus').textContent='✨ '+palette.name+' débloqué et équipé ! Il te reste '+starCount+' ✦.';
  });
  card.append(swatch,name,detail,action);host.append(card);
 });
 document.querySelector('#shopStatus').textContent='TES ÉTOILES : '+starCount+' ✦ · Les skins débloqués restent à toi sur cet appareil.';
}
function renderOwnedSkins(){
 const host=document.querySelector('#ownedSkinItems'),balance=document.querySelector('#skinsBalance');
 if(!host||!balance)return;
 balance.textContent=String(starCount);refreshStarDisplays();host.replaceChildren();
 [...ownedSkins].sort((a,b)=>a-b).forEach(index=>{
  const button=document.createElement('button');button.type='button';button.dataset.lobbySkin=String(index);
  button.classList.toggle('active',selectedSkin===index);button.textContent=skinPalettes[index].name;
  const detail=document.createElement('small');detail.textContent=selectedSkin===index?'Équipé':'Toucher pour équiper';button.append(detail);
  button.addEventListener('click',()=>{
   applySkin(index);document.querySelector('#lobbySkinName').textContent=skinPalettes[index].name;
   renderOwnedSkins();document.querySelector('#skinsStatus').textContent=skinPalettes[index].name+' est maintenant équipé.';
  });
  host.append(button);
 });
 document.querySelector('#skinsStatus').textContent='SKINS DÉBLOQUÉS : '+ownedSkins.size+' / 10';
}
document.querySelector('#wheelOpen').addEventListener('click',()=>{closeLobbyPanels();wheelPanel.classList.remove('hidden');});
document.querySelector('#wheelBack').addEventListener('click',()=>wheelPanel.classList.add('hidden'));
const dateNow=new Date();
const localDay=[dateNow.getFullYear(),String(dateNow.getMonth()+1).padStart(2,'0'),String(dateNow.getDate()).padStart(2,'0')].join('-');
const dailyBonusKey='cubex-daily-bonus-day';
let dailyBonusAvailable=false;
try{dailyBonusAvailable=localStorage.getItem(dailyBonusKey)!==localDay;}catch{dailyBonusAvailable=true;}
const wheelStatus=document.querySelector('#wheelStatus');
const spinButton=document.querySelector('#spinWheel');
if(!dailyBonusAvailable){wheelStatus.textContent='Ton bonus de 50 étoiles a déjà été récupéré aujourd’hui.';spinButton.disabled=true;spinButton.textContent='BONUS RÉCUPÉRÉ';}
spinButton.addEventListener('click',()=>{
 if(!dailyBonusAvailable)return;
 dailyBonusAvailable=false;spinButton.disabled=true;spinButton.textContent='BONUS RÉCUPÉRÉ';
 try{localStorage.setItem(dailyBonusKey,localDay);}catch{}
 starCount+=50;try{localStorage.setItem(starsKey,String(starCount));}catch{}refreshStarDisplays();
 wheelStatus.textContent='Bravo ! Tu as reçu exactement 50 étoiles. Nouveau solde : '+starCount+' ✦.';
 document.querySelector('#prizeWheel').classList.add('spinning');
});
const streakOpen=document.querySelector('#streakOpen');
const streakBack=document.querySelector('#streakBack');
const claimStreak=document.querySelector('#claimStreak');
const streakStatus=document.querySelector('#streakStatus');
const streakBalance=document.querySelector('#streakBalance');
const streakDayCards=[...document.querySelectorAll('.streak-day')];
const streakRewards=[25,35,50,65,80,100,150];
const streakKey='cubex-login-streak-v1';
const starsKey='cubex-stars-v1';
const dateKey=date=>{const d=new Date(date);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');};
const dayOrdinal=key=>{const [y,m,d]=key.split('-').map(Number);return Math.floor(Date.UTC(y,m-1,d)/86400000);};
let streakData={lastDay:'',count:0};
let starCount=0;
try{streakData=JSON.parse(localStorage.getItem(streakKey)||'{"lastDay":"","count":0}');if(!streakData||typeof streakData!=='object')streakData={lastDay:'',count:0};}catch{}
try{starCount=Math.max(0,Number(localStorage.getItem(starsKey)||0)||0);}catch{}
function refreshStarDisplays(){
 const value=String(starCount);
 ['lobbyStars','shopBalance','skinsBalance','streakBalance'].forEach(id=>{const el=document.getElementById(id);if(el)el.textContent=value;});
}
refreshStarDisplays();
const todayKey=dateKey(new Date());
const claimedToday=streakData.lastDay===todayKey;
const daysSinceClaim=streakData.lastDay?dayOrdinal(todayKey)-dayOrdinal(streakData.lastDay):999;
const displayStreak=claimedToday?Math.max(1,streakData.count):daysSinceClaim===1?Math.max(0,streakData.count):0;
function renderStreak(){
 const nextDay=Math.min(7,(displayStreak%7)+1);
 claimStreak.disabled=claimedToday;
 claimStreak.textContent=claimedToday?'RÉCOMPENSE RÉCUPÉRÉE ✓':'RÉCUPÉRER MA RÉCOMPENSE';
 streakBalance.textContent=String(starCount);
 streakStatus.textContent=claimedToday?'Récompense du jour déjà récupérée ! Ta série est à '+streakData.count+' jour(s).':displayStreak>0?'Ta série est à '+displayStreak+' jour(s). Jour '+nextDay+' prêt à récupérer !':'Connecte-toi aujourd’hui pour commencer ta série de 7 jours.';
 streakDayCards.forEach((card,index)=>{card.classList.toggle('claimed',index<displayStreak);card.classList.toggle('current',!claimedToday&&index===nextDay-1);});
}
streakOpen.addEventListener('click',()=>{closeLobbyPanels();streakPanel.classList.remove('hidden');renderStreak();});
streakBack.addEventListener('click',()=>streakPanel.classList.add('hidden'));
document.querySelectorAll('[data-drink]').forEach(button=>button.addEventListener('click',()=>{
 const price=Number(button.dataset.price),status=document.querySelector('#barStatus');
 if(starCount<price){status.textContent='Pas assez de pièces pour cette boisson. Gagne des étoiles dans le jeu !';return;}
 starCount-=price;refreshStarDisplays();servedDrinkName=button.dataset.drink;drinkUntil=performance.now()+2600;
 try{localStorage.setItem(starsKey,String(starCount));}catch{}
 status.textContent='🥤 '+servedDrinkName+' servi ! Ton personnage le tient quelques instants. Il te reste '+starCount+' ✦.';
}));
claimStreak.addEventListener('click',()=>{
 if(claimedToday)return;
 const nextCount=daysSinceClaim===1?Math.max(0,streakData.count)+1:1;
 const reward=streakRewards[(nextCount-1)%7];
 streakData={lastDay:todayKey,count:nextCount};
 starCount+=reward;refreshStarDisplays();
 try{localStorage.setItem(streakKey,JSON.stringify(streakData));localStorage.setItem(starsKey,String(starCount));}catch{}
 streakStatus.textContent='Bien joué ! Tu as gagné '+reward+' étoiles. Reviens demain pour continuer ta série.';
 streakBalance.textContent=String(starCount);
 streakDayCards.forEach((card,index)=>{card.classList.toggle('claimed',index<Math.min(7,nextCount));card.classList.remove('current');});
 claimStreak.disabled=true;claimStreak.textContent='RÉCOMPENSE RÉCUPÉRÉE ✓';
});

const chatPseudoKey='cubex-chat-pseudo-v1';
const pseudoAdjectives=['Cosmique','Biscuit','Turbo','Pixel','Galactique','Pistache','Fantôme','Zigzag','Météore','Patate'];
const pseudoNouns=['Pookie','Cornichon','Lama','Chaussette','Dragon','Nouille','Pingouin','Comète','Patapouf','Robot'];
const makeRandomPseudo=()=>pseudoAdjectives[Math.floor(Math.random()*pseudoAdjectives.length)]+pseudoNouns[Math.floor(Math.random()*pseudoNouns.length)]+Math.floor(10+Math.random()*90);
let chatPseudo=makeRandomPseudo();
try{
 const savedPseudo=localStorage.getItem(chatPseudoKey);
 if(savedPseudo&&savedPseudo.trim())chatPseudo=savedPseudo.trim().slice(0,16);
 else localStorage.setItem(chatPseudoKey,chatPseudo);
}catch{}
const chatPseudoLabel=document.querySelector('#chatPseudo');
if(chatPseudoLabel)chatPseudoLabel.textContent=chatPseudo;
drawPlayerName(chatPseudo);
document.querySelector('#chatName')?.addEventListener('click',()=>{
 const entered=window.prompt('Choisis ton pseudo (16 caractères maximum) :',chatPseudo);
 if(entered===null)return;
 const clean=entered.trim().replace(/[<>]/g,'').replace(/\s+/g,' ').slice(0,16);
 if(!clean){window.alert('Le pseudo ne peut pas être vide.');return;}
 chatPseudo=clean;
 if(chatPseudoLabel)chatPseudoLabel.textContent=chatPseudo;
 drawPlayerName(chatPseudo);
 try{localStorage.setItem(chatPseudoKey,chatPseudo);}catch{}
});
document.querySelector('#chatForm').addEventListener('submit',event=>{
 event.preventDefault();
 const input=document.querySelector('#chatInput');
 const value=input.value.trim();
 if(!value)return;
 const line=document.createElement('p');
 const author=document.createElement('b');
 author.textContent=chatPseudo;
 line.append(author,document.createTextNode(' '+value));
 const messages=document.querySelector('#chatMessages');
 messages.append(line);messages.scrollTop=messages.scrollHeight;input.value='';
});
document.querySelectorAll('[data-lobby-key]').forEach(button=>{
 const key=button.dataset.lobbyKey;
 button.addEventListener('pointerdown',event=>{event.preventDefault();button.setPointerCapture?.(event.pointerId);touchKeys.add(key);});
 ['pointerup','pointercancel','pointerleave'].forEach(type=>button.addEventListener(type,()=>touchKeys.delete(key)));
});

function beginGame(){
 lobbyMode=false;arenaGroup.add(player);arenaGroup.visible=true;lobbyGroup.visible=false;landing.classList.add('hidden');root.classList.remove('lobby-active');scene.background=new THREE.Color(0x10172d);scene.fog=new THREE.Fog(0x10172d,34,88);
 reset();applySkin(selectedSkin);shieldActive=selectedBonus==='shield';bonusSpeed=selectedBonus==='speed'?1.18:1;grenadesLeft=selectedBonus==='extra'?4:3;
 document.querySelector('#grenadeStatus').textContent='GRENADES : '+grenadesLeft;setWeapon(selectedWeapon);renderer.domElement.requestPointerLock?.();
}
document.querySelector('#start').addEventListener('click',beginGame);
document.querySelector('#backToLobby').addEventListener('click',()=>{intro.classList.add('hidden');landing.classList.remove('hidden');});
document.querySelector('#restart').addEventListener('click',beginGame);
document.querySelector('#endToLobby').addEventListener('click',()=>document.querySelector('#quit').click());
function setPause(v){if(!started||ended)return;paused=v;pauseOverlay.classList.toggle('hidden',!paused);if(paused){keys.clear();touchKeys.clear();document.exitPointerLock?.();}}
document.querySelector('#pause').addEventListener('click',()=>setPause(true));
document.querySelector('#resume').addEventListener('click',()=>{setPause(false);renderer.domElement.requestPointerLock?.();});
document.querySelector('#quit').addEventListener('click',()=>{started=false;paused=false;lobbyMode=true;keys.clear();touchKeys.clear();pauseOverlay.classList.add('hidden');end.classList.add('hidden');arenaGroup.remove(player);lobbyGroup.add(player);arenaGroup.visible=false;lobbyGroup.visible=true;player.position.set(0,0,13);yaw=0;pitch=.12;scene.background=new THREE.Color(0xf5dfc7);scene.fog=new THREE.Fog(0xf5dfc7,75,165);root.classList.add('lobby-active');landing.classList.remove('hidden');});
document.addEventListener('keydown',e=>{
 if(e.code==='Escape'&&lobbyMode){document.exitPointerLock?.();return;}
 if(e.code==='Escape'&&started&&!ended){setPause(!paused);return;}
 if(lobbyMode){if(e.code==='KeyE'&&!e.repeat)interactSecret();keys.add(e.code);if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();return;}
 if(!started||paused||ended){keys.clear();return;}
 keys.add(e.code);
 if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();
 if(e.code==='Digit1')setWeapon(0);if(e.code==='Digit2')setWeapon(1);if(e.code==='Digit3')setWeapon(2);if(e.code==='KeyG'&&!e.repeat)throwGrenade();
 if(e.code==='KeyB'&&!e.repeat)buildPiece('block');if(e.code==='KeyV'&&!e.repeat)buildPiece('ramp');
});
document.addEventListener('keyup',e=>keys.delete(e.code));
renderer.domElement.addEventListener('click',()=>{if(lobbyMode){renderer.domElement.requestPointerLock?.();return;}if(started&&!ended&&!paused){renderer.domElement.requestPointerLock?.();if(document.pointerLockElement===renderer.domElement)fire();}});
document.addEventListener('mousemove',e=>{if(document.pointerLockElement===renderer.domElement){yaw-=e.movementX*.0025;pitch=clamp(pitch-e.movementY*.0018,-.25,.65);}});
document.querySelectorAll('[data-key]').forEach(btn=>{const k=btn.dataset.key;btn.addEventListener('pointerdown',e=>{e.preventDefault();btn.setPointerCapture?.(e.pointerId);touchKeys.add(k);});['pointerup','pointercancel','pointerleave'].forEach(ev=>btn.addEventListener(ev,()=>touchKeys.delete(k)));});
document.querySelectorAll('[data-lobby-key]').forEach(btn=>{const k=btn.dataset.lobbyKey;btn.addEventListener('pointerdown',e=>{e.preventDefault();btn.setPointerCapture?.(e.pointerId);touchKeys.add(k);});['pointerup','pointercancel','pointerleave'].forEach(ev=>btn.addEventListener(ev,()=>touchKeys.delete(k)));});
const jumpBtn=document.querySelector('#jump');jumpBtn.addEventListener('pointerdown',e=>{e.preventDefault();jumpBtn.setPointerCapture?.(e.pointerId);touchKeys.add('Space');});['pointerup','pointercancel','pointerleave'].forEach(ev=>jumpBtn.addEventListener(ev,()=>touchKeys.delete('Space')));
const touchLook=document.querySelector('#touchLook');let lookPointer=null,lastTouchX=0,lastTouchY=0;
touchLook.addEventListener('pointerdown',e=>{e.preventDefault();lookPointer=e.pointerId;lastTouchX=e.clientX;lastTouchY=e.clientY;touchLook.setPointerCapture(e.pointerId);});
touchLook.addEventListener('pointermove',e=>{if(e.pointerId!==lookPointer)return;yaw-=(e.clientX-lastTouchX)*.006;pitch=clamp(pitch-(e.clientY-lastTouchY)*.004,-.25,.65);lastTouchX=e.clientX;lastTouchY=e.clientY;});
['pointerup','pointercancel'].forEach(ev=>touchLook.addEventListener(ev,()=>lookPointer=null));

function setWeapon(n){weapon=n;document.querySelectorAll('.weapon').forEach(b=>b.classList.toggle('active',Number(b.dataset.weapon)===n));}
document.querySelectorAll('.weapon').forEach(b=>b.addEventListener('click',()=>setWeapon(Number(b.dataset.weapon))));
function buildPiece(type){
 if(!started||paused||ended)return;
 if(type==='block'&&blockCount<=0||type==='ramp'&&rampCount<=0)return;
 const forward=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));
 const pos=player.position.clone().addScaledVector(forward,3.4);pos.y=type==='block'?.95:.2;
 const halfX=type==='block'?1.2:1.6;
 const halfZ=type==='block'?1.2:2.2;
 if(!canPlacePiece(pos.x,pos.z,halfX,halfZ,type==='ramp'?yaw:0))return;
 let obj;
 if(type==='block'){
  obj=new THREE.Mesh(new THREE.BoxGeometry(2.4,1.9,2.4),new THREE.MeshStandardMaterial({color:0x48bdb2,roughness:.42,metalness:.18,emissive:0x123e42,emissiveIntensity:.45}));
  obj.position.copy(pos);obj.castShadow=true;obj.receiveShadow=true;
  obj.userData.solid={halfX:1.2,halfZ:1.2,topY:1.9};blockCount--;
 }else{
  obj=new THREE.Group();
  const deck=new THREE.Mesh(new THREE.BoxGeometry(3.2,.25,4.4),new THREE.MeshStandardMaterial({color:0x6b8fff,roughness:.42,metalness:.2,emissive:0x192c75,emissiveIntensity:.4}));
  deck.rotation.x=-.35;deck.position.y=.8;deck.castShadow=true;deck.receiveShadow=true;obj.add(deck);
  for(const s of [-1,1]){const rail=new THREE.Mesh(new THREE.BoxGeometry(.16,.42,4.4),mat(0x293f79));rail.position.set(s*1.55,.8,0);rail.rotation.x=-.35;obj.add(rail);}
  obj.position.copy(pos);obj.rotation.y=yaw;ramps.push({group:obj,halfWidth:1.6,halfLength:2.2,centerY:.8,slope:.35});rampCount--;
 }
 arenaGroup.add(obj);built.push(obj);updateHud();
}
document.querySelector('#buildBlock').addEventListener('click',()=>buildPiece('block'));
document.querySelector('#buildRamp').addEventListener('click',()=>buildPiece('ramp'));
document.querySelector('#blockTouch').addEventListener('pointerdown',e=>{e.preventDefault();buildPiece('block');});
document.querySelector('#rampTouch').addEventListener('pointerdown',e=>{e.preventDefault();buildPiece('ramp');});
document.querySelector('#fireTouch').addEventListener('pointerdown',e=>{e.preventDefault();fire();});document.querySelector('#grenadeTouch').addEventListener('pointerdown',e=>{e.preventDefault();throwGrenade();});

const projectileMat=[0x57f5dd,0x83aaff,0xffb66b].map(c=>new THREE.MeshBasicMaterial({color:c}));
const projectiles=[],grenadeProjectiles=[];
const weaponStats=[{cooldown:180,speed:38,damage:1},{cooldown:520,speed:28,damage:2},{cooldown:760,speed:23,damage:3}];
function throwGrenade(){
 if(!started||paused||ended||grenadesLeft<=0)return;
 grenadesLeft--;document.querySelector('#grenadeStatus').textContent='GRENADES : '+grenadesLeft;
 camera.updateMatrixWorld();const dir=new THREE.Vector3();camera.getWorldDirection(dir);
 const mesh=new THREE.Mesh(new THREE.SphereGeometry(.24,14,12),new THREE.MeshStandardMaterial({color:[0x52e6d0,0x8baaff,0xffad5c][selectedGrenade],emissive:[0x167d70,0x304f9a,0x8a4218][selectedGrenade],emissiveIntensity:1.2,metalness:.25,roughness:.3}));
 mesh.position.copy(camera.position).addScaledVector(dir,1.1);arenaGroup.add(mesh);
 grenadeProjectiles.push({mesh,velocity:dir.multiplyScalar(13).add(new THREE.Vector3(0,5.5,0)),fuse:1.15,type:selectedGrenade});
}
function updateGrenades(dt){
 for(let i=grenadeProjectiles.length-1;i>=0;i--){
  const g=grenadeProjectiles[i];g.velocity.y-=12*dt;g.mesh.position.addScaledVector(g.velocity,dt);
  if(g.mesh.position.y<.25){g.mesh.position.y=.25;g.velocity.y=Math.abs(g.velocity.y)*.32;g.velocity.x*=.72;g.velocity.z*=.72;}
  g.fuse-=dt;
  if(g.fuse<=0){
   const radius=[4.2,6.2,3.2][g.type],damage=[1,1,2][g.type];
   targets.forEach(target=>{if(target.active&&target.group.position.distanceTo(g.mesh.position)<radius){target.hp-=damage;target.core.material.emissiveIntensity=target.hp>0?1.8:.9;if(target.hp<=0){target.active=false;target.group.visible=false;targetScore++;}}});
   const effectColor=[0x52e6d0,0x8baaff,0xffad5c][g.type];
   const rings=g.type===1?[.68,1]:[1];
   const effects=rings.map(scale=>{
    const ring=new THREE.Mesh(new THREE.TorusGeometry(radius*scale,.09,8,48),new THREE.MeshBasicMaterial({color:effectColor,transparent:true,opacity:g.type===2?.95:.8}));
    ring.rotation.x=Math.PI/2;ring.position.copy(g.mesh.position);arenaGroup.add(ring);return ring;
   });
   if(g.type===2){
    const pulse=new THREE.Mesh(new THREE.SphereGeometry(.35,12,10),new THREE.MeshBasicMaterial({color:effectColor,transparent:true,opacity:.55,wireframe:true}));
    pulse.position.copy(g.mesh.position);arenaGroup.add(pulse);effects.push(pulse);
   }
   setTimeout(()=>effects.forEach(effect=>{effect.parent?.remove(effect);effect.geometry.dispose();effect.material.dispose();}),220);
   removeGrenade(g);grenadeProjectiles.splice(i,1);updateHud();
  }
 }
}
function fire(){
 if(!started||paused||ended)return;
 const now=performance.now(),stats=weaponStats[weapon];if(now-lastShot<stats.cooldown)return;lastShot=now;
 camera.updateMatrixWorld();const dir=new THREE.Vector3();camera.getWorldDirection(dir);
 const start=camera.position.clone().addScaledVector(dir,1.15);
 const orb=new THREE.Mesh(new THREE.SphereGeometry(weapon===2?.22:weapon===1?.18:.12,12,10),projectileMat[weapon]);orb.position.copy(start);arenaGroup.add(orb);
 projectiles.push({mesh:orb,dir:dir.clone(),speed:stats.speed,life:1.25,damage:stats.damage,weapon});
 const flash=new THREE.PointLight([0x57f5dd,0x83aaff,0xffb66b][weapon],3,4);flash.position.copy(start);arenaGroup.add(flash);setTimeout(()=>flash.parent?.remove(flash),70);
 // Les projectiles touchent réellement les drones pendant leur déplacement.
}
function distanceToSegment(point,start,end){
 const segment=end.clone().sub(start),lengthSq=segment.lengthSq();
 const u=lengthSq?clamp(point.clone().sub(start).dot(segment)/lengthSq,0,1):0;
 return point.distanceTo(start.addScaledVector(segment,u));
}
function updateProjectiles(dt){
 for(let i=projectiles.length-1;i>=0;i--){
  const p=projectiles[i],previous=p.mesh.position.clone();
  p.mesh.position.addScaledVector(p.dir,p.speed*dt);p.life-=dt;
  let hit=false;
  for(const target of targets){
   if(!target.active)continue;
   if(distanceToSegment(target.group.position,previous,p.mesh.position)<.86){
    target.hp-=p.damage;target.core.material.emissiveIntensity=target.hp>0?1.8:.9;
    target.core.scale.setScalar(target.hp>0?.82:1);
    if(target.hp<=0){target.active=false;target.group.visible=false;targetScore++;}
    updateHud();hit=true;break;
   }
  }
  if(hit){removeProjectile(p);projectiles.splice(i,1);continue;}
  if(p.life<=0||Math.abs(p.mesh.position.x)>24||Math.abs(p.mesh.position.z)>24){removeProjectile(p);projectiles.splice(i,1);}
 }
}
const clock=new THREE.Clock();
function animate(now){
 requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04),t=now*.001;
 beacon.rotation.z+=dt*.32;ferrisWheel.rotation.z+=dt*.085;gameTv.position.y=Math.sin(t*1.35)*.045;tvGlow.material.opacity=.65+Math.sin(t*2.4)*.3;platformGlow.material.emissiveIntensity=.45+Math.sin(t*2)*.2;fountainOrb.position.y=2.9+Math.sin(t*2.2)*.12;fountain.rotation.y+=dt*.12;fountainDrops.forEach(d=>{const a=d.phase+t*d.speed;d.mesh.position.x=Math.cos(a)*d.radius;d.mesh.position.z=Math.sin(a)*d.radius;d.mesh.position.y=d.level+Math.sin(t*3+d.phase)*.28;d.mesh.scale.y=.8+Math.abs(Math.sin(t*3+d.phase))*.7;});plush.position.y=.18+Math.sin(t*2.1)*.035;plush.rotation.y=Math.sin(t*1.1)*.1;plushSparkle.rotation.y+=dt*1.8;plushSparkle.rotation.x=Math.sin(t*1.7)*.18;

 pickups.forEach(p=>{if(p.mesh.visible){p.mesh.rotation.y+=dt*1.6;p.mesh.position.y=p.baseY+Math.sin(t*2.3+p.phase)*.16;}});
 targets.forEach(o=>{if(o.active){o.group.position.x=o.base.x+Math.sin(t*.75+o.phase)*1.5;o.group.position.y=o.base.y+Math.sin(t*1.8+o.phase)*.35;o.group.position.z=o.base.z+Math.cos(t*.75+o.phase)*1.5;o.group.rotation.y+=dt*.9;}});
 hazards.forEach(h=>{h.mesh.position.x=Math.sin(t*.8+h.phase*1.7)*10;h.mesh.rotation.y+=dt*.8;});
 if(lobbyMode){
  const atTv=Math.abs(player.position.x)<3.2&&player.position.z<8.2&&player.position.z>5.2&&player.position.y<2;
  if(atTv&&!tvTriggerOpen&&modePanel.classList.contains('hidden')){tvTriggerOpen=true;closeLobbyPanels();modePanel.classList.remove('hidden');document.exitPointerLock?.();}
  if(!atTv)tvTriggerOpen=false;
 }
 walkClock+=dt*(isMoving?10:2);const swing=isMoving?Math.sin(walkClock)*.58:0;legPivots[0].rotation.x=swing;legPivots[1].rotation.x=-swing;armPivots[0].rotation.x=-swing*.65;const drinking=now<drinkUntil;armPivots[1].rotation.x=drinking?1.18:swing*.65;drinkCup.visible=drinking;body.position.y=.98+(isMoving?Math.abs(Math.sin(walkClock))*.035:0);chestCore.material.emissiveIntensity=1.4+Math.sin(t*3)*.35;
 if(lobbyMode){
  const entranceX=secretBush.position.x,entranceZ=secretBush.position.z;
  const nearSecret=Math.hypot(player.position.x-entranceX,player.position.z-entranceZ)<2.15;
  const nearExit=secretRoomMode&&Math.hypot(player.position.x,player.position.z-3.65)<2.3;
  const nearCabin=Math.hypot(player.position.x-(-14),player.position.z-(-9.1))<2.6;
  const nearBar=Math.hypot(player.position.x-14,player.position.z-(-8.2))<2.6;
  const nearTreehouse=treehouseDeckUnlocked&&Math.hypot(player.position.x-16.5,player.position.z-21.4)<3.2;
  const prompt=document.querySelector('#secretInteract');
  if(prompt){const show=secretRoomMode?nearExit:nearSecret||nearCabin||nearBar||nearTreehouse;prompt.classList.toggle('hidden',!show);prompt.textContent=secretRoomMode?'SORTIR · E':nearSecret?'DÉCOUVRIR · E':nearCabin?'ENTRER DANS LA CABANE · E':nearBar?'ENTRER AU BAR · E': 'ENTRER DANS LA CABANE · E';}
 const forward=Number(keys.has('KeyW')||keys.has('KeyZ')||keys.has('ArrowUp')||touchKeys.has('KeyW'))-Number(keys.has('KeyS')||keys.has('ArrowDown')||touchKeys.has('KeyS'));
  const side=Number(keys.has('KeyD')||keys.has('ArrowRight')||touchKeys.has('KeyD'))-Number(keys.has('KeyA')||keys.has('KeyQ')||keys.has('ArrowLeft')||touchKeys.has('KeyA'));
  const dir=new THREE.Vector3(side,0,-forward);
  isMoving=dir.lengthSq()>0;
  if(isMoving){
   dir.normalize().applyAxisAngle(new THREE.Vector3(0,1,0),yaw);
   const step=dt*8, nextX=clamp(player.position.x+dir.x*step,-39,39),nextZ=clamp(player.position.z+dir.z*step,-39,39);
   if(!playerBlockedAt(nextX,player.position.z))player.position.x=nextX;
   if(!playerBlockedAt(player.position.x,nextZ))player.position.z=nextZ;
   player.rotation.y=Math.atan2(dir.x,-dir.z);
  }
  if((keys.has('Space')||touchKeys.has('Space'))&&grounded){velocityY=7.2;grounded=false;}
  velocityY-=18*dt;player.position.y+=velocityY*dt;
  let lobbyFloor=secretRoomMode?-44.7:0;
  const stairX=Math.abs(player.position.x-treehouse.position.x),stairZ=player.position.z-treehouse.position.z;
  if(stairX<=1.62&&stairZ>=.1&&stairZ<=8.55){const stepIndex=clamp(Math.floor((8.55-stairZ)/.9),0,8);lobbyFloor=Math.max(lobbyFloor,(stepIndex+1)*.5);}
  if(stairX<=1.62&&stairZ>=.1&&stairZ<=.95)treehouseDeckUnlocked=true;
  if(treehouseDeckUnlocked&&(stairX>3.75||stairZ< -3.25||stairZ>3.25))treehouseDeckUnlocked=false;
  if(treehouseDeckUnlocked&&stairX<=3.75&&stairZ>=-3.25&&stairZ<=3.25)lobbyFloor=Math.max(lobbyFloor,4.475);
  if(player.position.y<=lobbyFloor){player.position.y=lobbyFloor;velocityY=0;grounded=true;}else grounded=false;
 }
 if(started&&!ended&&!paused){
  timeLeft-=dt;if(timeLeft<=0){timeLeft=0;updateHud();finish(false);}
  const forward=Number(keys.has('KeyW')||keys.has('KeyZ')||keys.has('ArrowUp')||touchKeys.has('KeyW'))-Number(keys.has('KeyS')||keys.has('ArrowDown')||touchKeys.has('KeyS'));
  const side=Number(keys.has('KeyD')||keys.has('ArrowRight')||touchKeys.has('KeyD'))-Number(keys.has('KeyA')||keys.has('KeyQ')||keys.has('ArrowLeft')||touchKeys.has('KeyA'));
  const dir=new THREE.Vector3(side,0,-forward);
  isMoving=dir.lengthSq()>0;
  if(isMoving){
   dir.normalize().applyAxisAngle(new THREE.Vector3(0,1,0),yaw);
   const step=dt*7*bonusSpeed;
   const nextX=clamp(player.position.x+dir.x*step,-21.5,21.5);
   const nextZ=clamp(player.position.z+dir.z*step,-21.5,21.5);
   if(!playerBlockedAt(nextX,nextZ)){
    player.position.x=nextX;player.position.z=nextZ;
   }else{
    // Resolve the strongest movement axis first, then slide along the free axis.
    const tryX=()=>{if(!playerBlockedAt(nextX,player.position.z))player.position.x=nextX;};
    const tryZ=()=>{if(!playerBlockedAt(player.position.x,nextZ))player.position.z=nextZ;};
    if(Math.abs(dir.x)>=Math.abs(dir.z)){tryX();tryZ();}else{tryZ();tryX();}
   }
   player.rotation.y=Math.atan2(dir.x,-dir.z);
  }
  if((keys.has('Space')||touchKeys.has('Space'))&&grounded){velocityY=7.2;grounded=false;}
  velocityY-=18*dt;player.position.y+=velocityY*dt;
  let supportY=0;
  // Walkable ramp surfaces: transform the player position into each ramp's local space.
  for(const ramp of ramps){
   const dx=player.position.x-ramp.group.position.x,dz=player.position.z-ramp.group.position.z;
   const c=Math.cos(ramp.group.rotation.y),sn=Math.sin(ramp.group.rotation.y);
   const lx=c*dx-sn*dz,lz=sn*dx+c*dz;
   if(Math.abs(lx)<=ramp.halfWidth&&Math.abs(lz)<=ramp.halfLength){
    const top=ramp.centerY+Math.sin(ramp.slope)*lz;
    if(velocityY<=0&&player.position.y<=top+.38&&player.position.y>=top-1.25)supportY=Math.max(supportY,top);
   }
  }
  // The central platform, raised platform and built blocks can be landed on.
  if(velocityY<=0&&Math.abs(player.position.x)<=3.5&&Math.abs(player.position.z)<=3.5&&player.position.y<=.72&&player.position.y>=-.15)supportY=Math.max(supportY,.7);
  if(velocityY<=0&&Math.abs(player.position.x)<=4.5&&Math.abs(player.position.z+17)<=2.5&&player.position.y<=3.32&&player.position.y>=2.05)supportY=Math.max(supportY,3.3);
  built.forEach(o=>{
   if(velocityY<=0&&o.userData.solid&&Math.abs(player.position.x-o.position.x)<=o.userData.solid.halfX&&Math.abs(player.position.z-o.position.z)<=o.userData.solid.halfZ&&player.position.y<=o.userData.solid.topY+.38&&player.position.y>=o.userData.solid.topY-1.25){
    supportY=Math.max(supportY,o.userData.solid.topY);
   }
  });
  if(player.position.y<=supportY){player.position.y=supportY;velocityY=0;grounded=true;}
  else if(player.position.y<0){player.position.y=0;velocityY=0;grounded=true;}
  else grounded=false;
  player.position.x=clamp(player.position.x,-21.5,21.5);player.position.z=clamp(player.position.z,-21.5,21.5);
  invuln=Math.max(0,invuln-dt);
  hazards.forEach(h=>{
   if(player.position.y>=1.1)return;
   const hx=h.mesh.position.x,hz=h.mesh.position.z,half=1.05;
   const closestX=clamp(player.position.x,hx-half,hx+half);
   const closestZ=clamp(player.position.z,hz-half,hz+half);
   let dx=player.position.x-closestX,dz=player.position.z-closestZ;
   let distanceSq=dx*dx+dz*dz;
   if(distanceSq>=PLAYER_RADIUS*PLAYER_RADIUS)return;
   if(distanceSq>1e-8){
    const distance=Math.sqrt(distanceSq),push=(PLAYER_RADIUS-distance)/distance;
    player.position.x+=dx*push;player.position.z+=dz*push;
   }else{
    const toLeft=Math.abs(player.position.x-(hx-half)),toRight=Math.abs(hx+half-player.position.x);
    const toBack=Math.abs(player.position.z-(hz-half)),toFront=Math.abs(hz+half-player.position.z);
    const nearest=Math.min(toLeft,toRight,toBack,toFront);
    if(nearest===toLeft)player.position.x=hx-half-PLAYER_RADIUS;
    else if(nearest===toRight)player.position.x=hx+half+PLAYER_RADIUS;
    else if(nearest===toBack)player.position.z=hz-half-PLAYER_RADIUS;
    else player.position.z=hz+half+PLAYER_RADIUS;
   }
   if(invuln<=0){
    if(shieldActive){shieldActive=false;invuln=1.1;}
    else{invuln=1;body.material.color.setHex(0xffc15c);setTimeout(()=>body.material.color.setHex(skinPalettes[selectedSkin].shirt),220);}
   }
  });
  pickups.forEach(p=>{if(p.mesh.visible&&player.position.distanceTo(p.mesh.position)<1.35){p.mesh.visible=false;score++;if(score>best){best=score;bestEl.textContent=best;try{localStorage.setItem('cubex-best',String(best));}catch{}}updateHud();if(score===15)finish(true);}});
  if(keys.has('KeyB')&&now-lastBuild>240){buildPiece('block');lastBuild=now;}if(keys.has('KeyV')&&now-lastBuild>240){buildPiece('ramp');lastBuild=now;}
  updateHud();updateProjectiles(dt);updateGrenades(dt);
 }
 const behind=new THREE.Vector3(Math.sin(yaw)*1.65,1.05+pitch*.6,Math.cos(yaw)*1.65);
 camera.position.lerp(new THREE.Vector3(player.position.x+behind.x,player.position.y+behind.y,player.position.z+behind.z),.12);
 camera.lookAt(player.position.x-Math.sin(yaw)*14,player.position.y+.3,player.position.z-Math.cos(yaw)*2.8);
 renderer.render(scene,camera);
}
let lastBuild=0;
player.position.set(0,0,18);requestAnimationFrame(animate);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
