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
let width=0,height=0,dpr=1,color='#ff6fae',mode='ribbon',brush=22,drawing=false,lastPoint=null,activeStroke=null,flavor='vanilla',bubbleCluster=false;
const strokes=[],blobs=[],particles=[],bubbles=[];
const flavors={vanilla:'#f6dca8',choco:'#9b6045',banana:'#f6d65d',strawberry:'#ff86ae',blueberry:'#8f83db',pistachio:'#a9c987'};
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
 playSfx(mode==='squish'?'squish':mode==='pop'?'pop':mode==='spark'?'spark':'tap');
 if(mode==='ribbon'){activeStroke={color,points:[{x:p.x,y:p.y,t:p.t}],width:brush};strokes.push(activeStroke);if(strokes.length>36)strokes.shift()}
 else if(mode==='squish'){if(!blobs.some(b=>Math.hypot(b.x-p.x,b.y-p.y)<b.r*1.25))spawnBlob(p.x,p.y,rand(58,88),flavors[flavor],rand(-.8,.8),rand(-.8,.8));}
 else if(mode==='pop'){if(!popBubbleAt(p.x,p.y)){if(bubbleCluster){for(let i=0;i<7;i++){const a=i/7*Math.PI*2,r=rand(17,42);spawnBubble(p.x+Math.cos(a)*rand(20,62),p.y+Math.sin(a)*rand(20,62),color,r);}}else spawnBubble(p.x,p.y,color);}}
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
  const dx=p.x-lastPoint.x,dy=p.y-lastPoint.y;
  if(Math.hypot(dx,dy)>3){for(const b of blobs){const bx=p.x-b.x,by=p.y-b.y,dist=Math.hypot(bx,by);if(dist<b.r*1.35){b.press=Math.max(b.press,.72);b.vx-=dx*.018;b.vy-=dy*.018;playSfx('squish');}}}
 }else if(mode==='pop'){
  if(Math.hypot(p.x-lastPoint.x,p.y-lastPoint.y)>9)popBubbleAt(p.x,p.y);
 }else{
  const d=Math.hypot(p.x-lastPoint.x,p.y-lastPoint.y);if(d>8){spawnParticles(p.x,p.y,color,Math.min(7,Math.floor(d/8)));playSfx('spark');}
 }
 lastPoint=p;
}
function end(){drawing=false;pointer.down=false;activeStroke=null;lastPoint=null}
canvas.addEventListener('pointerdown',begin);canvas.addEventListener('pointermove',move);
canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',end);canvas.addEventListener('lostpointercapture',end);
function spawnBlob(x,y,r,c,vx=0,vy=0){blobs.push({x,y,r,c,vx,vy,phase:rand(0,6.28),life:1,spin:rand(-.03,.03),press:0});if(blobs.length>24)blobs.shift()}
function spawnBubble(x,y,c,customRadius){const r=customRadius||rand(24,46);bubbles.push({x,y,r,c,phase:rand(0,6.28),vx:rand(-.45,.45),vy:rand(-.7,.1),life:1});if(bubbles.length>42)bubbles.shift()}
function popBubbleAt(x,y){let index=-1,best=Infinity;for(let i=0;i<bubbles.length;i++){const b=bubbles[i],d=Math.hypot(b.x-x,b.y-y);if(d<b.r&&d<best){best=d;index=i;}}if(index<0)return false;const first=bubbles[index],targets=[first];if(bubbleCluster){for(let i=0;i<bubbles.length;i++){const b=bubbles[i];if(b!==first&&Math.hypot(b.x-first.x,b.y-first.y)<(first.r+b.r)*.92)targets.push(b);}}for(const b of targets){const at=bubbles.indexOf(b);if(at>=0)bubbles.splice(at,1);spawnParticles(b.x,b.y,b.c,24);spawnParticles(b.x,b.y,'#ffffff',8);}playSfx('pop');return true}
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
 const pulse=1+Math.sin(time*.003+b.phase)*.025,r=b.r*pulse,press=b.press||0;
 ctx.save();ctx.translate(b.x,b.y);ctx.rotate(Math.sin(b.phase)*.035);ctx.scale(1+press*.2,1-press*.28);
 ctx.shadowColor=b.c;ctx.shadowBlur=24;
 const grad=ctx.createRadialGradient(-r*.34,-r*.42,r*.04,0,0,r*1.35);
 grad.addColorStop(0,'#fff9ff');grad.addColorStop(.12,rgba(b.c,1));grad.addColorStop(.62,rgba(b.c,.96));grad.addColorStop(1,rgba(b.c,.58));
 ctx.fillStyle=grad;ctx.beginPath();
 for(let i=0;i<=100;i++){const a=i/100*Math.PI*2,cs=Math.cos(a),sn=Math.sin(a);const shape=(Math.pow(Math.abs(cs),2.8)+Math.pow(Math.abs(sn),2.8))**(-1/2.8);const scallop=1+.035*Math.cos(a*12+b.phase);const x=cs*r*shape*scallop,y=sn*r*.78*shape*scallop;if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)}
 ctx.closePath();ctx.fill();ctx.shadowBlur=0;ctx.strokeStyle='#fff9ff9c';ctx.lineWidth=Math.max(1.5,r*.035);ctx.stroke();
 ctx.setLineDash([3,5]);ctx.strokeStyle='#fff8ff99';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(0,0,r*.78,r*.59,0,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);
 ctx.fillStyle='#ffffff88';ctx.beginPath();ctx.ellipse(-r*.28,-r*.34,r*.24,r*.105,-.5,0,Math.PI*2);ctx.fill();
 ctx.fillStyle='#ffffff35';ctx.beginPath();ctx.ellipse(r*.2,r*.25,r*.18,r*.08,.5,0,Math.PI*2);ctx.fill();ctx.restore();
}
function drawBubble(b,time){
 const r=b.r*(1+Math.sin(time*.004+b.phase)*.035);ctx.save();ctx.translate(b.x,b.y);ctx.shadowColor=b.c;ctx.shadowBlur=18;
 const g=ctx.createRadialGradient(-r*.35,-r*.42,r*.05,0,0,r);
 g.addColorStop(0,'#ffffffdd');g.addColorStop(.18,rgba(b.c,.58));g.addColorStop(.72,rgba(b.c,.2));g.addColorStop(1,rgba(b.c,.48));
 ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;ctx.strokeStyle='#ffffffb8';ctx.lineWidth=2;ctx.stroke();
 ctx.fillStyle='#ffffffc9';ctx.beginPath();ctx.ellipse(-r*.3,-r*.38,r*.22,r*.1,-.55,0,Math.PI*2);ctx.fill();
 ctx.fillStyle='#ffffff55';ctx.beginPath();ctx.arc(r*.28,r*.28,r*.12,0,Math.PI*2);ctx.fill();ctx.restore();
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
  b.vy+=.018*dt;b.life-=.00018*dt;b.press*=Math.pow(.88,dt);
  if(b.x<b.r||b.x>width-b.r)b.vx*=-.82;if(b.y<b.r||b.y>height-b.r)b.vy*=-.8;
  b.x=clamp(b.x,b.r,width-b.r);b.y=clamp(b.y,b.r,height-b.r);
  if(b.life<=0)blobs.splice(i,1);
 }
 for(const b of bubbles){b.x+=b.vx*dt;b.y+=b.vy*dt;b.phase+=.025*dt;if(b.y<b.r+70)b.vy=Math.abs(b.vy)+.18;if(b.x<b.r||b.x>width-b.r)b.vx*=-1;b.life-=.00008*dt;}
 for(let i=bubbles.length-1;i>=0;i--)if(bubbles[i].life<=0)bubbles.splice(i,1);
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
 for(const b of bubbles)drawBubble(b,time);
 drawParticles();
 if(pointer.x>-100){ctx.beginPath();ctx.arc(pointer.x,pointer.y,brush*.5,0,Math.PI*2);ctx.strokeStyle=pointer.down?'#ffffffaa':'#ffffff55';ctx.lineWidth=1;ctx.stroke()}
 requestAnimationFrame(draw);
}
requestAnimationFrame(draw);
document.querySelectorAll('.flavor').forEach(btn=>btn.addEventListener('click',()=>{flavor=btn.dataset.flavor;document.querySelectorAll('.flavor').forEach(x=>{const on=x===btn;x.classList.toggle('active',on);x.setAttribute('aria-pressed',String(on))});showToast('Squishy '+btn.textContent.trim().toLowerCase()+' sélectionné');}));
const bubbleModeBtn=document.querySelector('#bubbleModeBtn');
bubbleModeBtn.addEventListener('click',()=>{bubbleCluster=!bubbleCluster;bubbleModeBtn.setAttribute('aria-pressed',String(bubbleCluster));bubbleModeBtn.innerHTML=`◉ Bulles en grappe <b>${bubbleCluster?'ON':'OFF'}</b>`;showToast(bubbleCluster?'Mode grappes : bulles groupées':'Mode bulles individuelles');});
palette.forEach(btn=>btn.addEventListener('click',()=>{
 color=btn.dataset.color;palette.forEach(x=>{const on=x===btn;x.classList.toggle('active',on);x.setAttribute('aria-pressed',String(on))});
}));
modes.forEach(btn=>btn.addEventListener('click',()=>{
 mode=btn.dataset.mode;modes.forEach(x=>{const on=x===btn;x.classList.toggle('active',on);x.setAttribute('aria-pressed',String(on))});
 showToast(mode==='ribbon'?'Rubans fluides activés':mode==='squish'?'Mode raviolis squishy activé':mode==='pop'?'Bulles à éclater !':'Poussière magique activée');
}));
sizeInput.addEventListener('input',()=>{brush=Number(sizeInput.value);sizeValue.value=brush<18?'S':brush<30?'M':'L'});
clearBtn.addEventListener('click',()=>{strokes.length=0;blobs.length=0;particles.length=0;bubbles.length=0;showToast('La toile est toute propre ✨')});
undoBtn.addEventListener('click',()=>{if(mode==='ribbon'&&strokes.length)strokes.pop();else if(mode==='squish'&&blobs.length)blobs.pop();else if(mode==='pop'&&bubbles.length)bubbles.pop();else if(particles.length)particles.splice(Math.max(0,particles.length-24),Math.min(24,particles.length));else if(strokes.length)strokes.pop();showToast('Dernier geste annulé ↶')});
saveBtn.addEventListener('click',()=>{const link=document.createElement('a');link.download='squishy-flow-dessin.png';link.href=canvas.toDataURL('image/png');link.click();showToast('Ton dessin est enregistré ✨')});
const soundButton=document.querySelector('#soundBtn');
soundButton.textContent='♫';soundButton.style.color='#9cf0d8';
soundButton.addEventListener('click',()=>{
 soundOn=!soundOn;soundButton.textContent=soundOn?'♫':'♪';soundButton.style.color=soundOn?'#9cf0d8':'#e8dfff';
 soundButton.setAttribute('aria-label',soundOn?'Couper les sons':'Activer les sons');
 if(soundOn){playSfx('pop');showToast('Sons activés · touche la toile !')}else showToast('Mode silencieux');
});
window.addEventListener('keydown',e=>{if(e.key==='Escape'){strokes.length=0;blobs.length=0;particles.length=0;bubbles.length=0;showToast('Toile nettoyée')}});