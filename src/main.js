const canvas=document.querySelector('#world');
const ctx=canvas.getContext('2d',{alpha:true});
const palette=[...document.querySelectorAll('.swatch')];
const modes=[...document.querySelectorAll('.mode')];
const sizeInput=document.querySelector('#size');
const sizeValue=document.querySelector('#sizeValue');
const clearBtn=document.querySelector('#clearBtn');
const undoBtn=document.querySelector('#undoBtn');
const saveBtn=document.querySelector('#saveBtn');
const toast=document.querySelector('#toast');
let width=0,height=0,dpr=1,color='#ff6fae',mode='ribbon',brush=22,drawing=false,lastPoint=null,activeStroke=null;
const strokes=[],blobs=[],particles=[];
const pointer={x:-1000,y:-1000,down:false};
let lastFrame=0,toastTimer=0,soundOn=true,audioContext=null,lastSfxAt=0;
const rand=(a,b)=>a+Math.random()*(b-a);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function resize(){
 dpr=Math.min(window.devicePixelRatio||1,2);width=innerWidth;height=innerHeight;
 canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
 canvas.style.width=width+'px';canvas.style.height=height+'px';ctx.setTransform(dpr,0,0,dpr,0,0);
}
window.addEventListener('resize',resize);resize();
function showToast(message){
 toast.textContent=message;toast.classList.add('show');clearTimeout(toastTimer);
 toastTimer=setTimeout(()=>toast.classList.remove('show'),1500);
}
function hexRgb(hex){const n=parseInt(hex.slice(1),16);return[(n>>16)&255,(n>>8)&255,n&255]}
function rgba(hex,a){const [r,g,b]=hexRgb(hex);return `rgba(${r},${g},${b},${a})`}
function ensureAudio(){
 if(!soundOn)return null;
 try{audioContext??=new(window.AudioContext||window.webkitAudioContext)();if(audioContext.state==='suspended')audioContext.resume();return audioContext}catch{return null}
}
function playSfx(kind='tap'){
 const ac=ensureAudio();if(!ac)return;
 const now=ac.currentTime;
 if(kind==='trail'&&now-lastSfxAt<.095)return;
 lastSfxAt=now;
 const osc=ac.createOscillator(),gain=ac.createGain(),filter=ac.createBiquadFilter();
 const settings=kind==='squish'?{wave:'triangle',from:190,to:78,duration:.19,volume:.075}:kind==='pop'?{wave:'sine',from:610,to:210,duration:.16,volume:.09}:kind==='spark'?{wave:'sine',from:980,to:520,duration:.11,volume:.035}:{wave:'sine',from:420,to:330,duration:.09,volume:.025};
 osc.type=settings.wave;osc.frequency.setValueAtTime(settings.from,now);osc.frequency.exponentialRampToValueAtTime(settings.to,now+settings.duration);
 filter.type='lowpass';filter.frequency.value=kind==='squish'?900:2200;
 gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(settings.volume,now+.012);gain.gain.exponentialRampToValueAtTime(.0001,now+settings.duration);
 osc.connect(filter);filter.connect(gain);gain.connect(ac.destination);osc.start(now);osc.stop(now+settings.duration+.02);
}
function pointFromEvent(e){const r=canvas.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top,t:performance.now()}}
function begin(e){
 if(e.button!==undefined&&e.button!==0)return;
 e.preventDefault();canvas.setPointerCapture?.(e.pointerId);drawing=true;pointer.down=true;
 const p=pointFromEvent(e);lastPoint=p;
 playSfx(mode==='squish'?'squish':mode==='spark'?'spark':'tap');
 if(mode==='ribbon'){activeStroke={color,points:[{x:p.x,y:p.y,t:p.t}],width:brush};strokes.push(activeStroke);if(strokes.length>36)strokes.shift()}
 else if(mode==='squish'){spawnBlob(p.x,p.y,brush*rand(1.05,1.8),color,rand(-1.8,1.8),rand(-1.8,1.8))}
 else spawnParticles(p.x,p.y,color,12);
}
function move(e){
 const p=pointFromEvent(e);pointer.x=p.x;pointer.y=p.y;
 if(!drawing)return;e.preventDefault();
 if(mode==='ribbon'&&activeStroke){
  const dx=p.x-lastPoint.x,dy=p.y-lastPoint.y,d=Math.hypot(dx,dy);
  const steps=Math.max(1,Math.ceil(d/7));
  for(let i=1;i<=steps;i++){const t=i/steps;activeStroke.points.push({x:lastPoint.x+dx*t,y:lastPoint.y+dy*t,t:p.t});}
  if(activeStroke.points.length>900)activeStroke.points.splice(0,200);
 }else if(mode==='squish'){
  const dx=p.x-lastPoint.x,dy=p.y-lastPoint.y,d=Math.hypot(dx,dy);
  if(d>brush*.65){playSfx('squish');const n=Math.min(5,Math.ceil(d/(brush*.65)));for(let i=1;i<=n;i++){const t=i/n;spawnBlob(lastPoint.x+dx*t,lastPoint.y+dy*t,brush*rand(.55,1.05),color,dx*.035,dy*.035)}}
 }else{
  const d=Math.hypot(p.x-lastPoint.x,p.y-lastPoint.y);if(d>8){spawnParticles(p.x,p.y,color,Math.min(7,Math.floor(d/8)));playSfx('spark');}
 }
 lastPoint=p;
}
function end(){drawing=false;pointer.down=false;activeStroke=null;lastPoint=null}
canvas.addEventListener('pointerdown',begin);canvas.addEventListener('pointermove',move);
canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',end);canvas.addEventListener('lostpointercapture',end);
function spawnBlob(x,y,r,c,vx=0,vy=0){blobs.push({x,y,r,c,vx,vy,phase:rand(0,6.28),life:1,spin:rand(-.03,.03),press:0});if(blobs.length>95)blobs.shift()}
function spawnParticles(x,y,c,count){
 for(let i=0;i<count;i++){const a=rand(0,Math.PI*2),speed=rand(.5,3.8);particles.push({x,y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,r:rand(1.5,4),c,life:rand(35,75),max:75});}
 if(particles.length>500)particles.splice(0,particles.length-500);
}
function drawRibbon(stroke,time){
 const pts=stroke.points;if(!pts.length)return;
 if(pts.length===1){const p=pts[0];ctx.beginPath();ctx.fillStyle=stroke.color;ctx.arc(p.x,p.y,stroke.width*.5,0,Math.PI*2);ctx.fill();return}
 ctx.lineCap='round';ctx.lineJoin='round';
 const width=stroke.width;
 for(let pass=0;pass<3;pass++){
  ctx.beginPath();
  for(let i=0;i<pts.length;i++){
   const p=pts[i],wave=Math.sin(time*.0018+i*.13)*Math.min(3,width*.1);
   const x=p.x+(pass-1)*wave,y=p.y+(pass-1)*wave*.65;
   if(i===0)ctx.moveTo(x,y);else{const prev=pts[i-1];ctx.quadraticCurveTo(prev.x,prev.y,(prev.x+x)/2,(prev.y+y)/2)}
  }
  const alpha=pass===0?.18:pass===1?.36:.9;
  ctx.strokeStyle=rgba(stroke.color,alpha);ctx.lineWidth=pass===0?width*1.6:pass===1?width*1.18:width*.78;
  ctx.shadowColor=stroke.color;ctx.shadowBlur=pass===2?13:5;ctx.stroke();
 }
 ctx.shadowBlur=0;
 const tail=pts[pts.length-1];const glow=ctx.createRadialGradient(tail.x,tail.y,1,tail.x,tail.y,width*1.6);
 glow.addColorStop(0,rgba(stroke.color,.35));glow.addColorStop(1,rgba(stroke.color,0));
 ctx.fillStyle=glow;ctx.beginPath();ctx.arc(tail.x,tail.y,width*1.6,0,Math.PI*2);ctx.fill();
}
function drawBlob(b,time){
 const pulse=1+Math.sin(time*.004+b.phase)*.055;
 const r=b.r*pulse;
 const press=b.press||0;
 ctx.save();ctx.translate(b.x,b.y);ctx.rotate(b.phase*.1);ctx.scale(1+press*.28,1-press*.38);
 ctx.shadowColor=b.c;ctx.shadowBlur=17;
 const g=ctx.createRadialGradient(-r*.34,-r*.4,r*.08,0,0,r*1.25);
 g.addColorStop(0,'#ffffff');g.addColorStop(.17,rgba(b.c,.98));g.addColorStop(.78,rgba(b.c,.88));g.addColorStop(1,rgba(b.c,.38));
 ctx.fillStyle=g;ctx.beginPath();
 for(let i=0;i<=36;i++){const a=i/36*Math.PI*2;const wobble=1+Math.sin(a*3+b.phase+time*.002)*.07+Math.cos(a*5-b.phase)*.035;const x=Math.cos(a)*r*wobble,y=Math.sin(a)*r*wobble;if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)}
 ctx.closePath();ctx.fill();
 ctx.shadowBlur=0;ctx.fillStyle='#ffffff55';ctx.beginPath();ctx.ellipse(-r*.27,-r*.32,r*.22,r*.11,-.6,0,Math.PI*2);ctx.fill();ctx.restore();
}
function drawParticles(){
 for(const p of particles){ctx.globalAlpha=clamp(p.life/p.max,0,1);ctx.fillStyle=p.c;ctx.shadowColor=p.c;ctx.shadowBlur=9;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill()}
 ctx.globalAlpha=1;ctx.shadowBlur=0;
}
function update(dt,time){
 for(let i=blobs.length-1;i>=0;i--){
  const b=blobs[i];b.x+=b.vx*dt;b.y+=b.vy*dt;b.vx*=Math.pow(.985,dt);b.vy*=Math.pow(.985,dt);b.phase+=b.spin*dt;
  const dx=pointer.x-b.x,dy=pointer.y-b.y,dist=Math.hypot(dx,dy),reach=b.r+brush*1.1;
  const targetPress=pointer.down&&mode==='squish'&&dist<reach?clamp(1-dist/reach,0,1):0;
  b.press+=(targetPress-b.press)*Math.min(1,.22*dt);
  if(targetPress>.05&&dist>0){const force=targetPress*.22;b.vx-=dx/dist*force*dt;b.vy-=dy/dist*force*dt;}
  b.vy+=.018*dt;b.life-=.00055*dt;
  if(b.x<b.r||b.x>width-b.r)b.vx*=-.82;if(b.y<b.r||b.y>height-b.r)b.vy*=-.8;
  b.x=clamp(b.x,b.r,width-b.r);b.y=clamp(b.y,b.r,height-b.r);
  if(b.life<=0)blobs.splice(i,1);
 }
 for(let i=particles.length-1;i>=0;i--){const p=particles[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.985;p.vy*=.985;p.life-=dt;if(p.life<=0)particles.splice(i,1)}
}
function draw(time){
 const dt=Math.min(2,(time-lastFrame)/16.67||1);lastFrame=time;
 ctx.clearRect(0,0,width,height);
 // Subtle ambient color pools keep the canvas alive even before the first gesture.
 const bg=ctx.createRadialGradient(width*.47,height*.53,10,width*.47,height*.53,Math.max(width,height)*.58);
 bg.addColorStop(0,'rgba(151,117,218,.08)');bg.addColorStop(1,'rgba(23,20,45,0)');ctx.fillStyle=bg;ctx.fillRect(0,0,width,height);
 update(dt,time);
 for(const s of strokes)drawRibbon(s,time);
 for(const b of blobs)drawBlob(b,time);
 drawParticles();
 if(pointer.x>-100){ctx.beginPath();ctx.arc(pointer.x,pointer.y,brush*.5,0,Math.PI*2);ctx.strokeStyle=pointer.down?'#ffffffaa':'#ffffff55';ctx.lineWidth=1;ctx.stroke()}
 requestAnimationFrame(draw);
}
requestAnimationFrame(draw);
palette.forEach(btn=>btn.addEventListener('click',()=>{
 color=btn.dataset.color;palette.forEach(x=>{const on=x===btn;x.classList.toggle('active',on);x.setAttribute('aria-pressed',String(on))});
}));
modes.forEach(btn=>btn.addEventListener('click',()=>{
 mode=btn.dataset.mode;modes.forEach(x=>{const on=x===btn;x.classList.toggle('active',on);x.setAttribute('aria-pressed',String(on))});
 showToast(mode==='ribbon'?'Rubans fluides activés':mode==='squish'?'Mode squishy activé':'Poussière magique activée');
}));
sizeInput.addEventListener('input',()=>{brush=Number(sizeInput.value);sizeValue.value=brush<18?'S':brush<30?'M':'L'});
clearBtn.addEventListener('click',()=>{strokes.length=0;blobs.length=0;particles.length=0;showToast('La toile est toute propre ✨')});
undoBtn.addEventListener('click',()=>{if(mode==='ribbon'&&strokes.length)strokes.pop();else if(mode==='squish'&&blobs.length)blobs.splice(Math.max(0,blobs.length-8),Math.min(8,blobs.length));else if(particles.length)particles.splice(Math.max(0,particles.length-24),Math.min(24,particles.length));else if(strokes.length)strokes.pop();showToast('Dernier geste annulé ↶')});
saveBtn.addEventListener('click',()=>{const link=document.createElement('a');link.download='squishy-flow-dessin.png';link.href=canvas.toDataURL('image/png');link.click();showToast('Ton dessin est enregistré ✨')});
const soundButton=document.querySelector('#soundBtn');
soundButton.textContent='♫';soundButton.style.color='#9cf0d8';
soundButton.addEventListener('click',()=>{
 soundOn=!soundOn;soundButton.textContent=soundOn?'♫':'♪';soundButton.style.color=soundOn?'#9cf0d8':'#e8dfff';
 soundButton.setAttribute('aria-label',soundOn?'Couper les sons':'Activer les sons');
 if(soundOn){playSfx('pop');showToast('Sons activés · touche la toile !')}else showToast('Mode silencieux');
});
window.addEventListener('keydown',e=>{if(e.key==='Escape'){strokes.length=0;blobs.length=0;particles.length=0;showToast('Toile nettoyée')}});