const canvas=document.querySelector('#game'),ctx=canvas.getContext('2d'),$=s=>document.querySelector(s);
const startPanel=$('#startPanel'),resultPanel=$('#resultPanel'),hud=$('.hud');
const themes=[['#5cf2e8','#786bff','#ff6da9'],['#b28aff','#62dfff','#ff78c6'],['#ffe27a','#ff8d65','#77f5df']];
const zoneNames=['SKYLINE','VIOLET HEIGHTS','NEON SUMMIT'];
let W=0,H=0,dpr=1,state='menu',level=0,muted=false,audio=null,last=0,score=0,best=0,player,anchors=[],obstacles=[],particles=[],stars=[],shake=0,hooked=false,anchor=null,ropeLength=0,spawnY=0,worldSpeed=2.2,combo=0,toast=0;
const rand=(a,b)=>a+Math.random()*(b-a),theme=()=>themes[level],clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function resize(){dpr=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;canvas.width=W*dpr;canvas.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);stars=Array.from({length:Math.max(55,Math.floor(W*H/9000))},()=>({x:rand(0,W),y:rand(0,H),r:rand(.6,1.8),a:rand(.2,.8),phase:rand(0,7)}))}
addEventListener('resize',resize);resize();
function sound(freq=420,duration=.1,type='sine',volume=.035){if(muted)return;try{audio??=new(window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume();const o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.setValueAtTime(freq,audio.currentTime);o.frequency.exponentialRampToValueAtTime(Math.max(60,freq*.58),audio.currentTime+duration);g.gain.setValueAtTime(volume,audio.currentTime);g.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+duration);o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+duration)}catch{}}
function reset(){score=0;shake=0;combo=0;hooked=false;anchor=null;worldSpeed=2.15+level*.38;player={x:W/2,y:H*.68,vx:0,vy:0,r:13,trail:[]};anchors=[];obstacles=[];particles=[];spawnY=H*.25;for(let i=0;i<10;i++)makeAnchor(H*.16-i*145);updateHud()}
function makeAnchor(y){const side=W*.22,ledge=W*.10,left=anchors.length%2===0,x=left?side+ledge:W-side-ledge;anchors.push({x,y,r:7,phase:rand(0,7),used:false,left});if(anchors.length%2===0){const kinds=['diamond','hex','bar'];obstacles.push({x:rand(W*.3,W*.7),y:y+rand(55,105),kind:kinds[Math.floor(rand(0,3))],size:rand(15,24),phase:rand(0,7)})}}
function burst(x,y,c,n=10){for(let i=0;i<n;i++){const a=rand(0,Math.PI*2),v=rand(1,4.5);particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rand(18,36),max:36,r:rand(1.5,4),c})}}
function updateHud(){$('#progressText').textContent=Math.floor(score)+' m';$('#progressFill').style.width=(score%100)+'%'}
function start(){reset();state='playing';startPanel.classList.add('hidden');resultPanel.classList.add('hidden');hud.classList.add('show');$('#nextBtn').textContent='REPRENDRE ▶';$('#retryBtn').textContent='RECOMMENCER ↻';sound(560,.13,'triangle')}
function toggleHook(){if(state!=='playing')return;if(hooked){hooked=false;anchor=null;combo=0;player.vy-=1.5;sound(290,.08,'triangle');return}
let chosen=null,dist=Infinity;for(const a of anchors){const dx=a.x-player.x,dy=a.y-player.y,d=Math.hypot(dx,dy),opposite=(player.x<W/2&&a.x>W/2)||(player.x>=W/2&&a.x<W/2);if(opposite&&dy<45&&dy>-Math.min(H*.8,560)&&d<Math.min(W*.98,650)&&d<dist){dist=d;chosen=a}}
if(chosen){anchor=chosen;ropeLength=clamp(dist,110,Math.min(W*.98,650));hooked=true;anchor.used=true;combo++;toast=38;burst(anchor.x,anchor.y,theme()[0],12);sound(690+Math.min(combo,5)*55,.11,'sine',.045)}else{player.vy-=4.5;sound(220,.07,'triangle',.02)}}
function endGame(){if(state!=='playing')return;state='dead';hooked=false;hud.classList.remove('show');best=Math.max(best,Math.floor(score));$('#resultEyebrow').textContent='ASCENSION TERMINÉE';$('#resultTitle').textContent='TU ES TOMBÉ !';$('#resultText').textContent='Hauteur : '+Math.floor(score)+' m  ·  Record : '+best+' m';$('#nextBtn').style.display='none';resultPanel.classList.remove('hidden');sound(145,.3,'sawtooth',.045)}
function pause(){if(state==='playing'){state='paused';hooked=false;anchor=null;$('#resultEyebrow').textContent='PETITE PAUSE';$('#resultTitle').textContent='PAUSE';$('#resultText').textContent='Prêt à reprendre ton ascension ?';$('#nextBtn').textContent='REPRENDRE ▶';$('#nextBtn').style.display='inline-block';$('#retryBtn').textContent='RECOMMENCER ↻';resultPanel.classList.remove('hidden')}else if(state==='paused'){state='playing';resultPanel.classList.add('hidden')}}
function draw(t){
ctx.save();
ctx.fillStyle='#eeeae1';ctx.fillRect(0,0,W,H);
const side=W*.19,ledge=W*.105;
ctx.fillStyle='#77736d';ctx.fillRect(0,0,side,H);ctx.fillRect(W-side,0,side,H);
ctx.fillStyle='#918b82';
for(let y=-30;y<H+50;y+=48){
 ctx.fillRect(0,y,side-3,44);ctx.fillRect(W-side+3,y+22,side-3,44);
}
ctx.strokeStyle='#5e5a54';ctx.lineWidth=2;
for(let y=-30;y<H+50;y+=48){ctx.beginPath();ctx.moveTo(0,y+44);ctx.lineTo(side,y+44);ctx.moveTo(W-side,y+66);ctx.lineTo(W,y+66);ctx.stroke()}
ctx.fillStyle='#77736d';
for(const an of anchors){const yy=an.y-18;if(an.left)ctx.fillRect(side-1,yy,ledge+1,36);else ctx.fillRect(W-side-ledge,yy,ledge+1,36)}
ctx.fillStyle='#a49d92';
for(const an of anchors){const yy=an.y-18;if(an.left)ctx.fillRect(side-1,yy,ledge,5);else ctx.fillRect(W-side-ledge,yy,ledge,5)}
ctx.fillStyle='#f8f6f0';ctx.fillRect(side+ledge,0,W-2*(side+ledge),H);
ctx.strokeStyle='#d5d0c6';ctx.lineWidth=1;
for(let y=0;y<H;y+=64){ctx.beginPath();ctx.moveTo(side+ledge,y);ctx.lineTo(W-side-ledge,y);ctx.stroke()}
for(const ob of obstacles){
 ctx.save();ctx.translate(ob.x,ob.y);ctx.rotate(Math.sin(t*.001+ob.phase)*.08);
 ctx.fillStyle='#77736d';ctx.strokeStyle='#514d47';ctx.lineWidth=2;ctx.beginPath();
 if(ob.kind==='diamond'){ctx.moveTo(0,-ob.size);ctx.lineTo(ob.size,0);ctx.lineTo(0,ob.size);ctx.lineTo(-ob.size,0)}
 else if(ob.kind==='hex'){for(let k=0;k<6;k++){const a=k*Math.PI/3,x=Math.cos(a)*ob.size,y=Math.sin(a)*ob.size;k?ctx.lineTo(x,y):ctx.moveTo(x,y)}}
 else{ctx.rect(-ob.size*1.35,-ob.size*.45,ob.size*2.7,ob.size*.9)}
 ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()
}
for(const an of anchors){ctx.fillStyle='#4f4b45';ctx.beginPath();ctx.arc(an.x,an.y,5,0,Math.PI*2);ctx.fill();ctx.fillStyle='#e7e1d7';ctx.beginPath();ctx.arc(an.x,an.y,2,0,Math.PI*2);ctx.fill()}
if(hooked&&anchor){ctx.strokeStyle='#292722';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(player.x,player.y);ctx.lineTo(anchor.x,anchor.y);ctx.stroke()}
ctx.fillStyle='#d94b43';ctx.strokeStyle='#7d2925';ctx.lineWidth=2;
ctx.fillRect(player.x-13,player.y-13,26,26);ctx.strokeRect(player.x-13,player.y-13,26,26);
ctx.fillStyle='#fff';ctx.fillRect(player.x-7,player.y-4,5,6);ctx.fillRect(player.x+3,player.y-4,5,6);
ctx.fillStyle='#302622';ctx.fillRect(player.x-5,player.y+5,10,2);
ctx.restore()
}
function update(dt){if(state!=='playing')return;worldSpeed=Math.min(4.4,2.15+score*.0012+level*.38);
if(hooked&&anchor){player.vy+=.19*dt;player.vx*=Math.pow(.999,dt);player.vy*=Math.pow(.999,dt)}else{player.vy+=.23*dt;player.vx*=Math.pow(.995,dt)}
player.x+=player.vx*dt;player.y+=(player.vy-worldSpeed*.22)*dt;
if(hooked&&anchor){const dx=player.x-anchor.x,dy=player.y-anchor.y,len=Math.hypot(dx,dy)||1;player.x=anchor.x+dx/len*ropeLength;player.y=anchor.y+dy/len*ropeLength;const radial=(player.vx*dx+player.vy*dy)/(len*len);player.vx-=radial*dx;player.vy-=radial*dy}
const side=W*.22;if(player.x<side+player.r||player.x>W-side-player.r){shake=9;burst(player.x,player.y,'#ff648f',16);endGame();return}
if(player.y<H*.43){const lift=H*.43-player.y;player.y=H*.43;score+=lift*.085;for(const an of anchors)an.y+=lift;for(const ob of obstacles)ob.y+=lift;spawnY+=lift;while(spawnY> -80){makeAnchor(spawnY);spawnY-=rand(130,190)}updateHud()}
for(let i=anchors.length-1;i>=0;i--)if(anchors[i].y>H+65)anchors.splice(i,1);for(let i=obstacles.length-1;i>=0;i--){const ob=obstacles[i];if(ob.y>H+60){obstacles.splice(i,1);continue}if(Math.hypot(player.x-ob.x,player.y-ob.y)<player.r+ob.size*.72){burst(player.x,player.y,'#ff648f',18);endGame();return}}
if(player.y>H+35){endGame();return}player.trail.push({x:player.x,y:player.y});if(player.trail.length>10)player.trail.shift()}
function frame(t){const dt=Math.min(2.2,(t-last)/16.67||1);last=t;draw(t);update(dt);requestAnimationFrame(frame)}requestAnimationFrame(frame);
function input(e){if(e)e.preventDefault();toggleHook()}
canvas.addEventListener('pointerdown',input);addEventListener('keydown',e=>{if(['Space','ArrowUp','KeyW'].includes(e.code)){e.preventDefault();if(!e.repeat)toggleHook()}if(e.code==='KeyP'||e.code==='Escape')pause()});
$('#startBtn').addEventListener('click',start);$('#retryBtn').addEventListener('click',start);$('#nextBtn').addEventListener('click',()=>{if(state==='paused'){pause();return}start()});
document.querySelectorAll('.level').forEach(btn=>btn.addEventListener('click',()=>{level=Number(btn.dataset.level);syncLevels()}));
function syncLevels(){document.querySelectorAll('.level').forEach(btn=>btn.classList.toggle('selected',Number(btn.dataset.level)===level));$('#levelLabel').textContent='ZONE 0'+(level+1);$('#levelTitle').textContent=zoneNames[level]}
$('#soundBtn').addEventListener('click',()=>{muted=!muted;$('#soundBtn').textContent=muted?'♪':'♫';$('#soundBtn').setAttribute('aria-label',muted?'Activer le son':'Couper le son');if(!muted)sound(600,.08)});
syncLevels();reset();
