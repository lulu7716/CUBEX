const canvas=document.querySelector('#game'),ctx=canvas.getContext('2d');
const $=s=>document.querySelector(s);
const startPanel=$('#startPanel'),resultPanel=$('#resultPanel'),hud=$('.hud');
const themes=[['#5cf2e8','#786bff','#ff6da9'],['#b28aff','#62dfff','#ff78c6'],['#ffe27a','#ff8d65','#77f5df']];
let W=0,H=0,dpr=1,state='menu',level=0,muted=false,audio=null,last=0,elapsed=0,score=0,best=0,camera=0,player,anchors=[],walls=[],particles=[],stars=[],shake=0,hooked=false,anchor=null,spawnY=0,worldSpeed=2.2;
const rand=(a,b)=>a+Math.random()*(b-a),theme=()=>themes[level];
function resize(){dpr=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;canvas.width=W*dpr;canvas.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);stars=Array.from({length:90},()=>({x:rand(0,W),y:rand(0,H),r:rand(.6,1.8),a:rand(.2,.8)}))}
addEventListener('resize',resize);resize();
function sound(freq=420,duration=.1,type='sine',volume=.035){if(muted)return;try{audio??=new(window.AudioContext||window.webkitAudioContext)();audio.resume();const o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.setValueAtTime(freq,audio.currentTime);o.frequency.exponentialRampToValueAtTime(Math.max(60,freq*.6),audio.currentTime+duration);g.gain.setValueAtTime(volume,audio.currentTime);g.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+duration);o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+duration)}catch{}}
function reset(){camera=0;elapsed=0;score=0;shake=0;hooked=false;anchor=null;worldSpeed=2.2+level*.32;player={x:W/2,y:H*.68,vx:0,vy:0,r:13,trail:[]};anchors=[];walls=[];particles=[];spawnY=H*.25;for(let i=0;i<8;i++)makeAnchor(H*.2-i*155)}
function makeAnchor(y){const side=Math.random()<.5?0:1;anchors.push({x:side?W*.73:W*.27,y,x0:side?W*.73:W*.27,r:8,used:false});}
function burst(x,y,c,n=10){for(let i=0;i<n;i++){let a=rand(0,Math.PI*2),v=rand(1,4);particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rand(18,34),max:34,r:rand(1.5,4),c})}}
function updateHud(){const pct=Math.min(100,Math.floor(score%100));$('#progressText').textContent=Math.floor(score)+' m';$('#progressFill').style.width=pct+'%'}
function start(){reset();state='playing';startPanel.classList.add('hidden');resultPanel.classList.add('hidden');hud.classList.add('show');sound(560,.13,'triangle')}
function toggleHook(){if(state!=='playing')return;if(hooked){hooked=false;anchor=null;sound(300,.09,'triangle');return}let bestA=null,dist=Infinity;for(const a of anchors){const d=Math.hypot(a.x-player.x,a.y-player.y);if(d<Math.min(W*.53,300)&&d<dist&&a.y<player.y+30){dist=d;bestA=a}}if(bestA){anchor=bestA;hooked=true;sound(720,.1,'sine',.05);burst(anchor.x,anchor.y,theme()[0],8)}else{player.vy-=5;sound(260,.07,'triangle',.02)}}
function endGame(){state='dead';hooked=false;hud.classList.remove('show');best=Math.max(best,Math.floor(score));$('#resultEyebrow').textContent='ASCENSION TERMINÉE';$('#resultTitle').textContent='TU ES TOMBÉ !';$('#resultText').textContent='Hauteur : '+Math.floor(score)+' m · Record : '+best+' m';$('#nextBtn').style.display='none';resultPanel.classList.remove('hidden');sound(145,.3,'sawtooth',.045)}
function draw(){const [a,b,c]=theme();ctx.fillStyle='#080a19';ctx.fillRect(0,0,W,H);const g=ctx.createRadialGradient(W/2,H*.5,5,W/2,H*.5,W*.8);g.addColorStop(0,'#1b2147');g.addColorStop(1,'#080a19');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
for(const s of stars){ctx.globalAlpha=s.a;ctx.fillStyle='#d9faff';ctx.fillRect(s.x,s.y,s.r,s.r)}ctx.globalAlpha=1;
ctx.fillStyle='#ff5f8c18';ctx.fillRect(0,0,W*.11,H);ctx.fillRect(W*.89,0,W*.11,H);
ctx.strokeStyle='#7d8bd51a';ctx.lineWidth=1;for(let x=W*.11;x<W*.9;x+=38){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke()}
ctx.shadowColor=a;ctx.shadowBlur=16;ctx.strokeStyle=a;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(W*.11,0);ctx.lineTo(W*.11,H);ctx.moveTo(W*.89,0);ctx.lineTo(W*.89,H);ctx.stroke();ctx.shadowBlur=0;
for(const an of anchors){ctx.save();ctx.translate(an.x,an.y);ctx.shadowColor=a;ctx.shadowBlur=18;ctx.fillStyle='#10172e';ctx.strokeStyle=a;ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,an.r,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle=a;ctx.beginPath();ctx.arc(0,0,3,0,Math.PI*2);ctx.fill();ctx.restore()}
if(hooked&&anchor){ctx.strokeStyle=a;ctx.lineWidth=3;ctx.shadowColor=a;ctx.shadowBlur=12;ctx.beginPath();ctx.moveTo(player.x,player.y);ctx.lineTo(anchor.x,anchor.y);ctx.stroke();ctx.shadowBlur=0}
for(let i=0;i<player.trail.length;i++){const p=player.trail[i];ctx.globalAlpha=(i/player.trail.length)*.22;ctx.fillStyle=a;ctx.beginPath();ctx.arc(p.x,p.y,player.r*(i/player.trail.length),0,Math.PI*2);ctx.fill()}ctx.globalAlpha=1;
ctx.save();ctx.translate(player.x,player.y);ctx.rotate(elapsed*.05);ctx.shadowColor=a;ctx.shadowBlur=24;const q=ctx.createLinearGradient(-14,-14,14,14);q.addColorStop(0,'#fff');q.addColorStop(.4,a);q.addColorStop(1,b);ctx.fillStyle=q;ctx.fillRect(-13,-13,26,26);ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.strokeRect(-13,-13,26,26);ctx.shadowBlur=0;ctx.fillStyle='#10172e';ctx.fillRect(-7,-3,4,5);ctx.fillRect(4,-3,4,5);ctx.restore();
for(let i=particles.length-1;i>=0;i--){let p=particles[i];p.x+=p.vx;p.y+=p.vy;p.vy+=.035;p.life--;if(p.life<=0){particles.splice(i,1);continue}ctx.globalAlpha=p.life/p.max;ctx.fillStyle=p.c;ctx.shadowColor=p.c;ctx.shadowBlur=8;ctx.fillRect(p.x,p.y,p.r,p.r)}ctx.globalAlpha=1;ctx.shadowBlur=0;
}
function update(dt){if(state!=='playing')return;elapsed+=dt;const a=theme()[0];if(hooked&&anchor){const dx=player.x-anchor.x,dy=player.y-anchor.y,len=Math.hypot(dx,dy)||1;const rope=Math.max(65,Math.min(190,len));let tx=anchor.x+dx/len*rope,ty=anchor.y+dy/len*rope;player.vx+=(tx-player.x)*.012*dt;player.vy+=(ty-player.y)*.012*dt;player.vx*=.993;player.vy*=.993;player.vy+=.12*dt}else{player.vy+=.22*dt;player.vx*=.995}
player.x+=player.vx*dt;player.y+=player.vy*dt;player.y-=worldSpeed*dt*.3;
if(player.x<W*.11+player.r||player.x>W*.89-player.r){shake=7;burst(player.x,player.y,'#ff648f',15);endGame();return}
if(player.y<H*.42){const lift=H*.42-player.y;player.y=H*.42;camera+=lift;score+=lift*.08;for(const an of anchors)an.y+=lift;spawnY+=lift;while(spawnY> -100){makeAnchor(spawnY);spawnY-=rand(130,190)}}
for(let i=anchors.length-1;i>=0;i--){if(anchors[i].y>H+70){anchors.splice(i,1)}}
if(player.y>H+35){endGame();return}player.trail.push({x:player.x,y:player.y});if(player.trail.length>9)player.trail.shift();worldSpeed=Math.min(4.5,2.2+score*.0015);updateHud()}
function frame(t){const dt=Math.min(2.2,(t-last)/16.67||1);last=t;draw();update(dt);requestAnimationFrame(frame)}requestAnimationFrame(frame);
function input(e){if(e)e.preventDefault();toggleHook()}
canvas.addEventListener('pointerdown',input);addEventListener('keydown',e=>{if(['Space','ArrowUp','KeyW'].includes(e.code)){e.preventDefault();toggleHook()}if(e.code==='KeyP'&&state==='playing'){state='paused';$('#resultEyebrow').textContent='PAUSE';$('#resultTitle').textContent='PAUSE';$('#resultText').textContent='Appuie sur P pour reprendre.';$('#nextBtn').style.display='none';resultPanel.classList.remove('hidden')}})
$('#startBtn').addEventListener('click',start);$('#retryBtn').addEventListener('click',start);$('#nextBtn').addEventListener('click',start);
document.querySelectorAll('.level').forEach(btn=>btn.addEventListener('click',()=>{level=Number(btn.dataset.level);syncLevels()}));
function syncLevels(){document.querySelectorAll('.level').forEach(btn=>btn.classList.toggle('selected',Number(btn.dataset.level)===level));$('#levelLabel').textContent='ZONE 0'+(level+1);$('#levelTitle').textContent=['SKYLINE','VIOLET HEIGHTS','NEON SUMMIT'][level]}
$('#soundBtn').addEventListener('click',()=>{muted=!muted;$('#soundBtn').textContent=muted?'♪':'♫';if(!muted)sound(600,.08)});
syncLevels();reset();
