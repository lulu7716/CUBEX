const canvas=document.querySelector('#game'),ctx=canvas.getContext('2d'),$=s=>document.querySelector(s);
const startPanel=$('#startPanel'),resultPanel=$('#resultPanel'),hud=$('.hud');
const themes=[['#5cf2e8','#786bff','#ff6da9'],['#b28aff','#62dfff','#ff78c6'],['#ffe27a','#ff8d65','#77f5df']];
const zoneNames=['SKYLINE','VIOLET HEIGHTS','NEON SUMMIT'];
let W=0,H=0,dpr=1,state='menu',level=0,muted=false,audio=null,last=0,score=0,best=0,player,anchors=[],particles=[],stars=[],shake=0,hooked=false,anchor=null,ropeLength=0,spawnY=0,worldSpeed=2.2,combo=0,toast=0;
const rand=(a,b)=>a+Math.random()*(b-a),theme=()=>themes[level],clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function resize(){dpr=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;canvas.width=W*dpr;canvas.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);stars=Array.from({length:Math.max(55,Math.floor(W*H/9000))},()=>({x:rand(0,W),y:rand(0,H),r:rand(.6,1.8),a:rand(.2,.8),phase:rand(0,7)}))}
addEventListener('resize',resize);resize();
function sound(freq=420,duration=.1,type='sine',volume=.035){if(muted)return;try{audio??=new(window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume();const o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.setValueAtTime(freq,audio.currentTime);o.frequency.exponentialRampToValueAtTime(Math.max(60,freq*.58),audio.currentTime+duration);g.gain.setValueAtTime(volume,audio.currentTime);g.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+duration);o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+duration)}catch{}}
function reset(){score=0;shake=0;combo=0;hooked=false;anchor=null;worldSpeed=2.15+level*.38;player={x:W/2,y:H*.68,vx:0,vy:0,r:13,trail:[]};anchors=[];particles=[];spawnY=H*.25;for(let i=0;i<9;i++)makeAnchor(H*.16-i*145);updateHud()}
function makeAnchor(y){const margin=Math.min(105,W*.18),x=rand(W*.2,W*.8);anchors.push({x:clamp(x,margin,W-margin),y,r:8,phase:rand(0,7),used:false})}
function burst(x,y,c,n=10){for(let i=0;i<n;i++){const a=rand(0,Math.PI*2),v=rand(1,4.5);particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rand(18,36),max:36,r:rand(1.5,4),c})}}
function updateHud(){$('#progressText').textContent=Math.floor(score)+' m';$('#progressFill').style.width=(score%100)+'%'}
function start(){reset();state='playing';startPanel.classList.add('hidden');resultPanel.classList.add('hidden');hud.classList.add('show');sound(560,.13,'triangle')}
function toggleHook(){if(state!=='playing')return;if(hooked){hooked=false;anchor=null;combo=0;sound(290,.08,'triangle');return}
let chosen=null,dist=Infinity;for(const a of anchors){const dx=a.x-player.x,dy=a.y-player.y,d=Math.hypot(dx,dy);if(d<Math.min(W*.58,310)&&dy<42&&d<dist){dist=d;chosen=a}}
if(chosen){anchor=chosen;ropeLength=clamp(dist,72,235);hooked=true;anchor.used=true;combo++;toast=38;burst(anchor.x,anchor.y,theme()[0],9);sound(690+Math.min(combo,5)*55,.11,'sine',.045)}else{player.vy-=3.4;sound(220,.07,'triangle',.02)}}
function endGame(){if(state!=='playing')return;state='dead';hooked=false;hud.classList.remove('show');best=Math.max(best,Math.floor(score));$('#resultEyebrow').textContent='ASCENSION TERMINÉE';$('#resultTitle').textContent='TU ES TOMBÉ !';$('#resultText').textContent='Hauteur : '+Math.floor(score)+' m  ·  Record : '+best+' m';$('#nextBtn').style.display='none';resultPanel.classList.remove('hidden');sound(145,.3,'sawtooth',.045)}
function pause(){if(state==='playing'){state='paused';hooked=false;anchor=null;$('#resultEyebrow').textContent='PETITE PAUSE';$('#resultTitle').textContent='PAUSE';$('#resultText').textContent='Prêt à reprendre ton ascension ?';$('#nextBtn').textContent='REPRENDRE ▶';$('#nextBtn').style.display='inline-block';$('#retryBtn').textContent='RECOMMENCER ↻';resultPanel.classList.remove('hidden')}else if(state==='paused'){state='playing';resultPanel.classList.add('hidden')}}
function draw(t){const [a,b]=theme();ctx.save();if(shake>.1){ctx.translate(rand(-shake,shake),rand(-shake,shake));shake*=.8}
ctx.fillStyle='#080a19';ctx.fillRect(0,0,W,H);const g=ctx.createRadialGradient(W/2,H*.5,5,W/2,H*.5,W*.8);g.addColorStop(0,level===1?'#29204c':'#1b2147');g.addColorStop(1,'#080a19');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
for(const s of stars){ctx.globalAlpha=s.a*(.65+.35*Math.sin(t*.001+s.phase));ctx.fillStyle='#d9faff';ctx.fillRect(s.x,s.y,s.r,s.r)}ctx.globalAlpha=1;
const side=W*.105;ctx.fillStyle='#ff5f8c13';ctx.fillRect(0,0,side,H);ctx.fillRect(W-side,0,side,H);
ctx.strokeStyle='#7d8bd51a';ctx.lineWidth=1;for(let x=side;x<W-side;x+=38){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke()}
ctx.shadowColor=a;ctx.shadowBlur=17;ctx.strokeStyle=a;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(side,0);ctx.lineTo(side,H);ctx.moveTo(W-side,0);ctx.lineTo(W-side,H);ctx.stroke();ctx.shadowBlur=0;
for(const an of anchors){ctx.save();ctx.translate(an.x,an.y);const pulse=1+Math.sin(t*.006+an.phase)*.12;ctx.scale(pulse,pulse);ctx.shadowColor=an.used?b:a;ctx.shadowBlur=an.used?8:19;ctx.fillStyle='#10172e';ctx.strokeStyle=an.used?b:a;ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,an.r,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle=an.used?b:a;ctx.beginPath();ctx.arc(0,0,3,0,Math.PI*2);ctx.fill();ctx.restore()}
if(hooked&&anchor){ctx.strokeStyle=a;ctx.lineWidth=2.6;ctx.shadowColor=a;ctx.shadowBlur=13;ctx.beginPath();ctx.moveTo(player.x,player.y);ctx.lineTo(anchor.x,anchor.y);ctx.stroke();ctx.shadowBlur=0;ctx.fillStyle='#eaffff';ctx.beginPath();ctx.arc(anchor.x,anchor.y,2,0,Math.PI*2);ctx.fill()}
for(let i=0;i<player.trail.length;i++){const p=player.trail[i],k=(i+1)/player.trail.length;ctx.globalAlpha=k*.2;ctx.fillStyle=a;ctx.beginPath();ctx.arc(p.x,p.y,player.r*k,0,Math.PI*2);ctx.fill()}ctx.globalAlpha=1;
ctx.save();ctx.translate(player.x,player.y);ctx.rotate(Math.atan2(player.vy,player.vx||.001)*.22);ctx.shadowColor=a;ctx.shadowBlur=25;const q=ctx.createLinearGradient(-14,-14,14,14);q.addColorStop(0,'#fff');q.addColorStop(.4,a);q.addColorStop(1,b);ctx.fillStyle=q;ctx.beginPath();ctx.roundRect(-13,-13,26,26,5);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=1.8;ctx.stroke();ctx.shadowBlur=0;ctx.fillStyle='#10172e';ctx.fillRect(-7,-3,4,5);ctx.fillRect(4,-3,4,5);ctx.restore();
for(let i=particles.length-1;i>=0;i--){const p=particles[i];p.x+=p.vx;p.y+=p.vy;p.vy+=.035;p.life--;if(p.life<=0){particles.splice(i,1);continue}ctx.globalAlpha=p.life/p.max;ctx.fillStyle=p.c;ctx.shadowColor=p.c;ctx.shadowBlur=8;ctx.fillRect(p.x,p.y,p.r,p.r)}ctx.globalAlpha=1;ctx.shadowBlur=0;
if(toast>0){toast--;ctx.globalAlpha=Math.min(1,toast/12);ctx.fillStyle=a;ctx.font='700 12px Space Grotesk, sans-serif';ctx.textAlign='center';ctx.fillText('+'+combo+' ACCROCHE'+(combo>1?'S':'')+' !',W/2,H*.19);ctx.globalAlpha=1}
ctx.restore()}
function update(dt){if(state!=='playing')return;const side=W*.105;worldSpeed=Math.min(4.4,2.15+score*.0012+level*.38);
if(hooked&&anchor){const dx=player.x-anchor.x,dy=player.y-anchor.y,len=Math.hypot(dx,dy)||1;const nx=dx/len,ny=dy/len;player.vy+=.19*dt;player.vx*=Math.pow(.999,dt);player.vy*=Math.pow(.999,dt);player.x+=player.vx*dt;player.y+=player.vy*dt;const rx=player.x-anchor.x,ry=player.y-anchor.y,rl=Math.hypot(rx,ry)||1;const correction=(rl-ropeLength);player.x-=rx/rl*correction;player.y-=ry/rl*correction;const radial=(player.vx*rx+player.vy*ry)/(rl*rl);player.vx-=radial*rx;player.vy-=radial*ry;player.vy-=worldSpeed*.22*dt;if(Math.hypot(player.x-anchor.x,player.y-anchor.y)>ropeLength+5){} }
else{player.vy+=.23*dt;player.vx*=Math.pow(.995,dt);player.y+=player.vy*dt;player.x+=player.vx*dt;player.y-=worldSpeed*.22*dt}
if(hooked){player.x+=player.vx*dt;player.y+=player.vy*dt;player.y-=worldSpeed*.22*dt}
if(player.x<side+player.r||player.x>W-side-player.r){shake=9;burst(player.x,player.y,'#ff648f',16);endGame();return}
if(player.y<H*.43){const lift=H*.43-player.y;player.y=H*.43;score+=lift*.085;for(const an of anchors)an.y+=lift;spawnY+=lift;while(spawnY> -80){makeAnchor(spawnY);spawnY-=rand(130,190)}updateHud()}
for(let i=anchors.length-1;i>=0;i--)if(anchors[i].y>H+65)anchors.splice(i,1);
if(player.y>H+35){endGame();return}
player.trail.push({x:player.x,y:player.y});if(player.trail.length>10)player.trail.shift();
}
function frame(t){const dt=Math.min(2.2,(t-last)/16.67||1);last=t;draw(t);update(dt);requestAnimationFrame(frame)}requestAnimationFrame(frame);
function input(e){if(e)e.preventDefault();toggleHook()}
canvas.addEventListener('pointerdown',input);addEventListener('keydown',e=>{if(['Space','ArrowUp','KeyW'].includes(e.code)){e.preventDefault();if(!e.repeat)toggleHook()}if(e.code==='KeyP'||e.code==='Escape')pause()});
$('#startBtn').addEventListener('click',start);$('#retryBtn').addEventListener('click',start);$('#nextBtn').addEventListener('click',()=>{if(state==='paused'){pause();return}start()});
document.querySelectorAll('.level').forEach(btn=>btn.addEventListener('click',()=>{level=Number(btn.dataset.level);syncLevels()}));
function syncLevels(){document.querySelectorAll('.level').forEach(btn=>btn.classList.toggle('selected',Number(btn.dataset.level)===level));$('#levelLabel').textContent='ZONE 0'+(level+1);$('#levelTitle').textContent=zoneNames[level]}
$('#soundBtn').addEventListener('click',()=>{muted=!muted;$('#soundBtn').textContent=muted?'♪':'♫';$('#soundBtn').setAttribute('aria-label',muted?'Activer le son':'Couper le son');if(!muted)sound(600,.08)});
syncLevels();reset();
