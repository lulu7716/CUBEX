import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

const root = document.querySelector('#game');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x10172d);
scene.fog = new THREE.Fog(0x10172d, 24, 58);
const camera = new THREE.PerspectiveCamera(68, innerWidth / innerHeight, 0.1, 120);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
root.prepend(renderer.domElement);

scene.add(new THREE.HemisphereLight(0x9bcaff, 0x18203c, 2.0));
const sun = new THREE.DirectionalLight(0xffffff, 2.2);
sun.position.set(-8, 15, 9); sun.castShadow = true; sun.shadow.mapSize.set(1024,1024); scene.add(sun);

const mat = (color, roughness=.65, metalness=.05) => new THREE.MeshStandardMaterial({color, roughness, metalness});
const floorMat = mat(0x25365d);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(44,44), floorMat);
floor.rotation.x = -Math.PI/2; floor.receiveShadow = true; scene.add(floor);
const grid = new THREE.GridHelper(44,44,0x5577a9,0x34496e); grid.position.y=.015; scene.add(grid);

function box(x,y,z,sx,sy,sz,color,emissive=0){
  const m = new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz), new THREE.MeshStandardMaterial({color,roughness:.48,metalness:.12,emissive,emissiveIntensity:.65}));
  m.position.set(x,y,z); m.castShadow=true; m.receiveShadow=true; scene.add(m); return m;
}
for(let i=-1;i<=1;i+=2){
  box(i*21,2,0,1,4,44,0x354c7c);
  box(0,2,i*21,44,4,1,0x354c7c);
}
for(let i=0;i<8;i++){
  const a=i*Math.PI/4, x=Math.cos(a)*11, z=Math.sin(a)*11;
  box(x,1.1,z,2.4,2.2,2.4,[0x4368a5,0x3e9b9b,0x7355a6,0x9a5c85][i%4]);
}
box(0,.35,0,6,.7,6,0x344e80);
const beacon = new THREE.Mesh(new THREE.TorusGeometry(2.4,.09,10,64),new THREE.MeshStandardMaterial({color:0x50f0d4,emissive:0x18a995,emissiveIntensity:1.4}));
beacon.rotation.x=Math.PI/2; beacon.position.y=.76; scene.add(beacon);

const player = new THREE.Group(); scene.add(player);
const body = new THREE.Mesh(new THREE.BoxGeometry(.85,1.15,.62),new THREE.MeshStandardMaterial({color:0x58d9d0,roughness:.4,metalness:.2}));
body.position.y=.95; body.castShadow=true; player.add(body);
const head = new THREE.Mesh(new THREE.SphereGeometry(.38,20,16),mat(0xe8f5ff));
head.position.y=1.75; head.castShadow=true; player.add(head);
const visor = new THREE.Mesh(new THREE.BoxGeometry(.48,.16,.08),new THREE.MeshBasicMaterial({color:0x263e72}));
visor.position.set(0,1.78,-.34); player.add(visor);
const ring = new THREE.Mesh(new THREE.TorusGeometry(.62,.045,8,32),new THREE.MeshBasicMaterial({color:0x56f4d5}));
ring.rotation.x=Math.PI/2; ring.position.y=.08; player.add(ring);

const pickups=[];
for(let i=0;i<15;i++){
  const angle=i*2.399, radius=5+(i%4)*2.5;
  const orb=new THREE.Mesh(new THREE.IcosahedronGeometry(.42,1),new THREE.MeshStandardMaterial({color:0x66f5dc,emissive:0x19bca2,emissiveIntensity:1.5,metalness:.25,roughness:.25}));
  orb.position.set(Math.cos(angle)*radius,.95+(i%3)*.35,Math.sin(angle)*radius);
  orb.castShadow=true; scene.add(orb); pickups.push({mesh:orb,baseY:orb.position.y,phase:i});
}
const hazards=[];
for(let i=0;i<4;i++){
  const h=new THREE.Mesh(new THREE.BoxGeometry(2.1,.55,2.1),new THREE.MeshStandardMaterial({color:0xffa34f,emissive:0x8c3d12,emissiveIntensity:.65}));
  h.position.set((i%2?1:-1)*8,.45,(i<2?1:-1)*8); h.castShadow=true; scene.add(h); hazards.push({mesh:h,phase:i});
}
const keys=new Set(), touchKeys=new Set();
let started=false, paused=false, ended=false, score=0, timeLeft=90, last=0, yaw=0, pitch=.12, velocityY=0, grounded=true, invuln=0;
let best=0; try{best=Number(localStorage.getItem('cubex-best')||0)||0;}catch{}
const scoreEl=document.querySelector('#score'), timerEl=document.querySelector('#timer'), bestEl=document.querySelector('#best');
bestEl.textContent=best;
const pauseOverlay=document.querySelector('#pauseOverlay');
const intro=document.querySelector('#intro'), end=document.querySelector('#end');
const startBtn=document.querySelector('#start'), restartBtn=document.querySelector('#restart');
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function updateHud(){scoreEl.textContent=score+' / 15';timerEl.textContent=Math.ceil(timeLeft);}
function finish(won){ended=true;document.exitPointerLock?.();document.querySelector('#endTitle').textContent=won?'ARÈNE VALIDÉE !':'TEMPS ÉCOULÉ';document.querySelector('#endText').textContent=won?'Tu as récupéré tous les cubes. Excellent parcours !':'Tu as récupéré '+score+' cube(s). Retente ta chance !';end.classList.remove('hidden');}
function reset(){
  score=0;timeLeft=90;ended=false;paused=false;started=true;player.position.set(0,0,16);yaw=0;pitch=.12;velocityY=0;grounded=true;
  pickups.forEach(p=>{p.mesh.visible=true});updateHud();end.classList.add('hidden');pauseOverlay.classList.add('hidden');intro.classList.add('hidden');
}
startBtn.addEventListener('click',()=>{reset();renderer.domElement.requestPointerLock?.();});
restartBtn.addEventListener('click',()=>{reset();renderer.domElement.requestPointerLock?.();});
function setPause(value){if(!started||ended)return;paused=value;pauseOverlay.classList.toggle('hidden',!paused);if(paused)document.exitPointerLock?.();}
document.querySelector('#pause').addEventListener('click',()=>setPause(true));
document.querySelector('#resume').addEventListener('click',()=>{setPause(false);renderer.domElement.requestPointerLock?.();});
document.querySelector('#quit').addEventListener('click',()=>{started=false;paused=false;pauseOverlay.classList.add('hidden');end.classList.add('hidden');intro.classList.remove('hidden');});
document.addEventListener('keydown',e=>{if(e.code==='Escape'&&started&&!ended)setPause(!paused);keys.add(e.code);if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();});
document.addEventListener('keyup',e=>keys.delete(e.code));
renderer.domElement.addEventListener('click',()=>{if(started&&!ended)renderer.domElement.requestPointerLock?.();});
document.addEventListener('mousemove',e=>{if(document.pointerLockElement===renderer.domElement){yaw-=e.movementX*.0025;pitch=clamp(pitch-e.movementY*.0018,-.25,.65);}});
document.querySelectorAll('[data-key]').forEach(btn=>{
  const k=btn.dataset.key;
  btn.addEventListener('pointerdown',e=>{e.preventDefault();touchKeys.add(k);});
  ['pointerup','pointercancel','pointerleave'].forEach(ev=>btn.addEventListener(ev,()=>touchKeys.delete(k)));
});
const jumpBtn=document.querySelector('#jump');
jumpBtn.addEventListener('pointerdown',e=>{e.preventDefault();touchKeys.add('Space');});
['pointerup','pointercancel','pointerleave'].forEach(ev=>jumpBtn.addEventListener(ev,()=>touchKeys.delete('Space')));


// Commande tactile : glisser dans la zone droite pour orienter la caméra.
const touchLook=document.querySelector('#touchLook');let lookPointer=null,lastTouchX=0,lastTouchY=0;
touchLook.addEventListener('pointerdown',e=>{lookPointer=e.pointerId;lastTouchX=e.clientX;lastTouchY=e.clientY;touchLook.setPointerCapture(e.pointerId);});
touchLook.addEventListener('pointermove',e=>{if(e.pointerId!==lookPointer)return;yaw-=(e.clientX-lastTouchX)*.006;pitch=clamp(pitch-(e.clientY-lastTouchY)*.004,-.25,.65);lastTouchX=e.clientX;lastTouchY=e.clientY;});
['pointerup','pointercancel'].forEach(ev=>touchLook.addEventListener(ev,()=>lookPointer=null));

const clock=new THREE.Clock();
function animate(now){
  requestAnimationFrame(animate);
  const dt=Math.min(clock.getDelta(),.04);
  const t=now*.001;
  beacon.rotation.z+=dt*.35;
  pickups.forEach(p=>{if(p.mesh.visible){p.mesh.rotation.y+=dt*1.6;p.mesh.position.y=p.baseY+Math.sin(t*2.3+p.phase)*.16;}});
  hazards.forEach(h=>{h.mesh.position.x=Math.sin(t*.8+h.phase*1.7)*10;h.mesh.rotation.y+=dt*.8;});
  if(started&&!ended&&!paused){
    timeLeft-=dt;if(timeLeft<=0){timeLeft=0;updateHud();finish(false);}
    const forward=Number(keys.has('KeyW')||keys.has('KeyZ')||keys.has('ArrowUp')||touchKeys.has('KeyW'))-Number(keys.has('KeyS')||keys.has('ArrowDown')||touchKeys.has('KeyS'));
    const side=Number(keys.has('KeyD')||keys.has('ArrowRight')||touchKeys.has('KeyD'))-Number(keys.has('KeyA')||keys.has('KeyQ')||keys.has('ArrowLeft')||touchKeys.has('KeyA'));
    const dir=new THREE.Vector3(side,0,-forward);
    if(dir.lengthSq()>0){dir.normalize().applyAxisAngle(new THREE.Vector3(0,1,0),yaw);player.position.addScaledVector(dir,dt*7);player.rotation.y=Math.atan2(dir.x,-dir.z);}
    const wantsJump=keys.has('Space')||touchKeys.has('Space');
    if(wantsJump&&grounded){velocityY=7.2;grounded=false;}
    velocityY-=18*dt;player.position.y+=velocityY*dt;
    if(player.position.y<0){player.position.y=0;velocityY=0;grounded=true;}
    player.position.x=clamp(player.position.x,-19.5,19.5);player.position.z=clamp(player.position.z,-19.5,19.5);
    invuln=Math.max(0,invuln-dt);
    hazards.forEach(h=>{if(invuln<=0&&Math.abs(player.position.x-h.mesh.position.x)<1.35&&Math.abs(player.position.z-h.mesh.position.z)<1.35){player.position.x+=(player.position.x-h.mesh.position.x)*.16;player.position.z+=(player.position.z-h.mesh.position.z)*.16;invuln=1.0;body.material.color.setHex(0xffc15c);setTimeout(()=>body.material.color.setHex(0x58d9d0),220);}});
    pickups.forEach(p=>{if(p.mesh.visible&&player.position.distanceTo(p.mesh.position)<1.35){p.mesh.visible=false;score++;if(score>best){best=score;bestEl.textContent=best;try{localStorage.setItem('cubex-best',String(best));}catch{}}updateHud();if(score===15)finish(true);}});
    updateHud();
  }
  const behind=new THREE.Vector3(Math.sin(yaw)*8,4.7+pitch*3,Math.cos(yaw)*8);
  camera.position.lerp(new THREE.Vector3(player.position.x+behind.x,player.position.y+behind.y,player.position.z+behind.z),.12);
  camera.lookAt(player.position.x,player.position.y+1.1,player.position.z);
  renderer.render(scene,camera);
}
player.position.set(0,0,16);
requestAnimationFrame(animate);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
