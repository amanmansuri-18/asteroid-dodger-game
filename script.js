(()=>{
const canvas=document.getElementById('game'),ctx=canvas.getContext('2d');
const $=id=>document.getElementById(id);
const W=canvas.width,H=canvas.height;
let state='ready',player,rocks,stars,particles,score,best,shield,elapsed,last,spawnTimer,keys={},sound=true,audio=null,frame=0;
best=Number(localStorage.getItem('novaAsteroidBest')||0);$('best').textContent=String(best).padStart(6,'0');
function initWorld(){
 player={x:W/2,y:H-65,w:32,h:38,speed:6,invuln:0};
 rocks=[];particles=[];score=0;shield=100;elapsed=0;spawnTimer=0;frame=0;
 stars=Array.from({length:95},()=>({x:Math.random()*W,y:Math.random()*H,z:Math.random()*2+0.4}));
 updateHud();
}
function beep(freq=440,duration=.07,type='sine'){
 if(!sound)return;try{audio=audio||new(window.AudioContext||window.webkitAudioContext)();const o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(.045,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+duration);o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+duration)}catch(e){}
}
function updateHud(){
 $('score').textContent=String(Math.floor(score)).padStart(6,'0');$('shieldText').textContent=Math.max(0,Math.ceil(shield))+'%';
 $('time').textContent=String(Math.floor(elapsed/60)).padStart(2,'0')+':'+String(Math.floor(elapsed%60)).padStart(2,'0');
 const level=1+Math.floor(score/500);$('level').textContent=String(level).padStart(2,'0');
 const mult=1+Math.min(2.5,elapsed/45);$('speed').textContent=mult.toFixed(1)+'x';$('speedBar').style.width=(mult/3.5*100)+'%';
 $('rockCount').textContent=rocks.length;
}
function showOverlay(title,msg,button='▶ INITIALIZE MISSION'){
 $('overlayTitle').textContent=title;$('overlayText').textContent=msg;$('startBtn').textContent=button;$('overlay').classList.remove('hidden');
}
function start(){
 initWorld();state='playing';last=performance.now();$('overlay').classList.add('hidden');$('pauseBtn').disabled=false;$('pauseBtn').textContent='Ⅱ PAUSE';$('flightStatus').textContent='ACTIVE';$('flightStatus').style.color='#73ffbd';beep(660,.12);
}
function pause(){
 if(state==='playing'){state='paused';showOverlay('MISSION PAUSED','Your ship is holding position. Resume when ready.','▶ RESUME MISSION');$('pauseBtn').textContent='▶ RESUME';$('flightStatus').textContent='PAUSED';}
 else if(state==='paused'){state='playing';last=performance.now();$('overlay').classList.add('hidden');$('pauseBtn').textContent='Ⅱ PAUSE';$('flightStatus').textContent='ACTIVE';}
}
function endGame(){
 state='over';$('pauseBtn').disabled=true;$('flightStatus').textContent='MISSION FAILED';$('flightStatus').style.color='#ff709d';beep(130,.35,'sawtooth');
 if(score>best){best=Math.floor(score);localStorage.setItem('novaAsteroidBest',best);$('best').textContent=String(best).padStart(6,'0');}
 showOverlay('SHIP DESTROYED',`Final score: ${Math.floor(score)}. You survived for ${Math.floor(elapsed)} seconds. Ready for another run?`,'↻ PLAY AGAIN');
}
function spawnRock(){
 const r=15+Math.random()*23,level=1+Math.floor(score/500);
 rocks.push({x:r+Math.random()*(W-r*2),y:-r,r,vy:(2+Math.random()*1.8+level*.24)*(1+elapsed/100),vx:(Math.random()-.5)*1.5,rot:Math.random()*6,spin:(Math.random()-.5)*.045,shape:Array.from({length:9},()=>.78+Math.random()*.32)});
}
function burst(x,y,color,n=12){for(let i=0;i<n;i++){let a=Math.random()*Math.PI*2,s=Math.random()*4+1;particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:30+Math.random()*20,color})}}
function drawShip(){
 ctx.save();ctx.translate(player.x,player.y);
 ctx.shadowBlur=18;ctx.shadowColor='#4df6ff';ctx.fillStyle='#4df6ff';ctx.strokeStyle='#d8ffff';ctx.lineWidth=2;
 ctx.beginPath();ctx.moveTo(0,-22);ctx.lineTo(17,17);ctx.lineTo(0,10);ctx.lineTo(-17,17);ctx.closePath();ctx.fill();ctx.stroke();
 ctx.fillStyle='#102f50';ctx.beginPath();ctx.ellipse(0,-3,5,9,0,0,Math.PI*2);ctx.fill();
 ctx.fillStyle='#ffae5c';ctx.shadowColor='#ff8b42';ctx.beginPath();ctx.moveTo(-6,16);ctx.lineTo(0,28+Math.random()*8);ctx.lineTo(6,16);ctx.fill();ctx.restore();
}
function drawRock(r){
 ctx.save();ctx.translate(r.x,r.y);ctx.rotate(r.rot);ctx.shadowBlur=10;ctx.shadowColor='#ff6790';ctx.strokeStyle='#ff8ba8';ctx.fillStyle='#45263d';ctx.lineWidth=2;ctx.beginPath();
 r.shape.forEach((v,i)=>{let a=i/r.shape.length*Math.PI*2,x=Math.cos(a)*r.r*v,y=Math.sin(a)*r.r*v;i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.closePath();ctx.fill();ctx.stroke();
 ctx.strokeStyle='#b65a79';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-r.r*.35,-r.r*.2);ctx.lineTo(r.r*.2,r.r*.25);ctx.lineTo(r.r*.42,-r.r*.15);ctx.stroke();ctx.restore();
}
function draw(){
 ctx.clearRect(0,0,W,H);ctx.fillStyle='#050a16';ctx.fillRect(0,0,W,H);
 stars.forEach(s=>{ctx.fillStyle=`rgba(135,215,255,${.25+s.z*.25})`;ctx.fillRect(s.x,s.y,s.z,s.z*2);if(state==='playing'){s.y+=s.z*1.1;if(s.y>H){s.y=0;s.x=Math.random()*W}}});
 ctx.strokeStyle='rgba(77,246,255,.07)';ctx.lineWidth=1;for(let x=0;x<W;x+=50){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke()}
 rocks.forEach(drawRock);particles.forEach(p=>{ctx.globalAlpha=Math.max(0,p.life/50);ctx.fillStyle=p.color;ctx.fillRect(p.x,p.y,3,3);ctx.globalAlpha=1});
 if(player && state!=='over')drawShip();
 if(state==='ready'){ctx.fillStyle='#8ba5b9';ctx.font='14px Orbitron';ctx.textAlign='center';ctx.fillText('AWAITING PILOT INPUT',W/2,H/2)}
}
function update(dt){
 if(state!=='playing')return;
 const step=Math.min(dt/16.67,2);elapsed+=dt/1000;score+=dt*.018;
 const left=keys.ArrowLeft||keys.a||keys.A,right=keys.ArrowRight||keys.d||keys.D;
 if(left)player.x-=player.speed*step;if(right)player.x+=player.speed*step;player.x=Math.max(22,Math.min(W-22,player.x));
 if(player.invuln>0)player.invuln-=step;
 const level=1+Math.floor(score/500);spawnTimer+=dt;
 if(spawnTimer>Math.max(240,850-level*65)){spawnRock();spawnTimer=0}
 rocks.forEach(r=>{r.x+=r.vx*step;r.y+=r.vy*step;r.rot+=r.spin});
 rocks=rocks.filter(r=>r.y<H+r.r);
 for(let i=rocks.length-1;i>=0;i--){let r=rocks[i],dx=r.x-player.x,dy=r.y-player.y;
 if(player.invuln<=0&&Math.hypot(dx,dy)<r.r+15){rocks.splice(i,1);shield-=24;player.invuln=38;burst(player.x,player.y,'#4df6ff',18);beep(190,.1,'square');if(shield<=0){shield=0;updateHud();endGame();return}}
 }
 particles.forEach(p=>{p.x+=p.vx*step;p.y+=p.vy*step;p.life-=step});particles=particles.filter(p=>p.life>0);
 updateHud();if(shield<=0)endGame();
}
function loop(now){let dt=now-(last||now);last=now;update(dt);draw();requestAnimationFrame(loop)}
$('startBtn').addEventListener('click',()=>{if(state==='paused')pause();else start()});
$('pauseBtn').addEventListener('click',pause);$('restartBtn').addEventListener('click',start);
$('soundBtn').addEventListener('click',()=>{sound=!sound;$('soundBtn').textContent=sound?'♪ SOUND ON':'♫ SOUND OFF';if(sound)beep()});
window.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight',' '].includes(e.key))e.preventDefault();keys[e.key]=true;if(e.key===' '&&state==='playing')pause()});
window.addEventListener('keyup',e=>keys[e.key]=false);
function holdButton(id,key){const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();keys[key]=true;b.setPointerCapture(e.pointerId)});['pointerup','pointercancel','lostpointercapture'].forEach(ev=>b.addEventListener(ev,()=>keys[key]=false))}
holdButton('leftBtn','ArrowLeft');holdButton('rightBtn','ArrowRight');
canvas.addEventListener('pointerdown',e=>{if(state!=='playing')return;const rect=canvas.getBoundingClientRect(),x=(e.clientX-rect.left)/rect.width*W;player.x=x});
initWorld();showOverlay('MISSION READY','Pilot your ship through the asteroid field. Survive as long as you can and set a new high score.');requestAnimationFrame(loop);
})();
