import {Runner,GROUND,stageLabel,stageResult,RUNWAY_SECONDS,POWER_DURATION} from './engine.mjs';
import {horse,obstacle,pickup} from './sprites.mjs';
import {drawWorld,BILLBOARD_BRANDS} from './world.mjs';
import {champagne,shieldVisibility} from './effects.mjs';
import {ShowSoundboard,createAudioMix,scheduleTone,SYNTH_CUES} from './soundboard.mjs';
const $=id=>document.getElementById(id), canvas=$('game-canvas'),ctx=canvas.getContext('2d',{alpha:false}),stage=$('game-stage'),effects=$('effects-canvas'),fx=effects.getContext('2d');
const load=src=>{const i=new Image();i.src=src;return i;};
const assets={landscape:load('assets/los-angeles.png'),tbpn:load('assets/tbpn-logo-mono.svg'),lucy:load('assets/lucy-logo.webp'),logos:{...Object.fromEntries(BILLBOARD_BRANDS.map(brand=>[brand,load(`assets/${brand}-logo.svg`)])),falcon:load('assets/crowdstrike-falcon.svg')}};
let audioContext,audioMix,resultBounds=null,soundOn=false,sceneTime=0,lastTime=0,accumulator=0,lastUI=0,toastUntil=0,celebrate=-1,overAt=0,lastPhase='idle';
const soundboard=new ShowSoundboard(()=>soundOn,['start','tyler','gong','record','crash','runway'],{requireRouting:true});
const applause=new ShowSoundboard(()=>soundOn,['power'],{requireRouting:true});
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
const coarsePointer=matchMedia('(pointer: coarse)');
let touchUI=coarsePointer.matches;
function setInputMode(touch){
  touchUI=touch;document.documentElement.classList.toggle('touch-ui',touch);
  stage.setAttribute('aria-label',touch
    ? '404 horse runner. Tap to saddle up. Tap for a short jump; hold for a higher, longer jump. Tap SMASH THE GONG when charged to raise a round and refill runway. Use the pause and sound buttons above.'
    : '404 horse runner. Space to saddle up. Tap Space for a short jump; hold for a higher, longer jump. G raises a round when charged and refills runway. P pauses. M mutes.');
  $('pause-button').title=touch?'Pause':'Pause (P)';$('sound-button').title=touch?'Sound':'Sound (M)';
}
setInputMode(touchUI);
coarsePointer.addEventListener('change',e=>setInputMode(e.matches));
window.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')setInputMode(true);}, {passive:true});
function stopClips(){soundboard.stop();applause.stop();}
const voices=new Set();
export const game=new Runner({onEvent:handleEvent});
try{const best=Number(localStorage.getItem('tbpn-derby-best-v1'));if(Number.isFinite(best)&&best>0)game.best=best;soundOn=localStorage.getItem('tbpn-derby-sound')==='on';}catch{}
function resize(){const mobile=matchMedia('(max-width:650px)').matches;canvas.width=mobile?576:960;canvas.height=420;effects.width=canvas.width;effects.height=420;game.width=canvas.width;game.playerX=mobile?48:80;ctx.imageSmoothingEnabled=false;fx.imageSmoothingEnabled=false;if(game.phase==='over')measureResult();}
function measureResult(){const a=stage.getBoundingClientRect(),b=$('result-overlay').querySelector('.modal-card').getBoundingClientRect();resultBounds={x:(b.left-a.left)*effects.width/a.width,y:(b.top-a.top)*effects.height/a.height,w:b.width*effects.width/a.width,h:b.height*effects.height/a.height};}
resize();window.addEventListener('resize',resize);
function unlock(){
  if(!soundOn)return;
  try{
    audioContext ||= new(window.AudioContext||window.webkitAudioContext)();
    if(!audioMix)audioMix=createAudioMix(audioContext);
    soundboard.connect(audioContext,audioMix.input);applause.connect(audioContext,audioMix.input);
    if(audioContext.state==='suspended')void audioContext.resume().catch(()=>{});
  }catch{}
}
function playSynth(cue){
  if(!soundOn||!audioContext||!audioMix)return;
  for(const note of SYNTH_CUES[cue]||[]){
    const oscillator=scheduleTone(audioContext,audioMix.input,note,o=>voices.delete(o));voices.add(oscillator);
  }
}
function stopSynth(){for(const o of voices){try{o.stop();}catch{}}voices.clear();}
function chime(){playSynth('gong');}
function toast(text,duration=2,kind='',detail='',exchange=false){
  const el=$('event-toast');el.textContent=text;el.className='event-toast'+(kind?' power-toast '+kind:'');
  if(detail){const sub=document.createElement('span');sub.className='toast-detail';sub.textContent=detail;el.append(sub);}
  if(exchange){const line=document.createElement('span');line.className='toast-exchange';line.append('LISTED ON ');const logo=document.createElement('img');logo.src='assets/nyse-logo.svg';logo.alt='NYSE';line.append(logo);el.append(line);}
  // A second gong during a visible celebration should flash again, too.
  for(const animation of el.getAnimations()){animation.currentTime=0;animation.play();}
  toastUntil=sceneTime+duration;$('announcer').textContent=text+(detail?' '+detail:'');
}
function handleEvent(e){
  if(e.type==='start'){stopClips();stopSynth();soundboard.play(e.host.rare?'tyler':'start',{priority:true});celebrate=-1;toastUntil=0;$('announcer').textContent=`Playing as ${e.host.short}. Idea stage. ${RUNWAY_SECONDS} seconds of runway.`;}
  if(e.type==='pause'){stopClips();stopSynth();}
  if(e.type==='jump')playSynth('jump');
  if(e.type==='token')playSynth('token');
  if(e.type==='ramp'){toast('RUNWAY EXTENDED!',2.5,'ramp');playSynth('ramp');applause.play('power',{priority:true});}
  if(e.type==='crowdstrike'){toast('AI-NATIVE PROTECTION!',2.5,'crowdstrike');playSynth('crowdstrike');applause.play('power',{priority:true});}
  if(e.type==='gong'){if(!soundboard.play('gong',{priority:true,onError:chime}))chime();if(e.message)toast(e.message,e.ipo?3.5:2.5,'funding',e.ipo?'OVERNIGHT SUCCESS!':'',e.ipo);else $('announcer').textContent='Runway refilled.';}
  if(e.type==='crash'){
    stopClips();stopSynth();
    if(e.newBest)celebrate=sceneTime;
    if(e.obstacle==='Out of runway')soundboard.play('runway',{priority:true});
    else if(e.newBest){soundboard.play('record',{priority:true});playSynth('record');}
    else{soundboard.play('crash',{priority:true});playSynth('crash');}
    overAt=performance.now();try{localStorage.setItem('tbpn-derby-best-v1',String(game.best));}catch{}
    $('announcer').textContent=`${e.obstacle==='Out of runway'?'Out of runway':'End of a generational run'}. Score ${Math.floor(game.score)}. ${touchUI?'Tap':'Press Space'} to try again.`;
  }
  updateUI();
}
function action(){unlock();if(game.phase==='idle'||game.phase==='over'){if(game.phase==='over'&&performance.now()-overAt<450)return;game.start();game.jump();}else if(game.phase==='paused')game.resume();else game.jump();updateUI();}
function updateSound(){
  $('sound-button').setAttribute('aria-pressed',String(soundOn));$('sound-button').setAttribute('aria-label',soundOn?'Mute sound':'Enable sound');
  $('sound-wave').setAttribute('d',soundOn?'M16 9c2 1.5 2 4.5 0 6M19 6c4 3 4 9 0 12':'m17 9 5 6m0-6-5 6');
}
function updateUI(){
  const active=game.phase!=='idle';document.documentElement.classList.toggle('is-playing',active);stage.classList.toggle('active',active);stage.classList.toggle('ended',game.phase==='over');
  $('start-overlay').hidden=active;$('hud').hidden=!active;$('play-controls').hidden=!active;
  $('result-overlay').hidden=game.phase!=='over';$('pause-overlay').hidden=game.phase!=='paused';
  $('score').textContent=String(Math.floor(game.score)).padStart(5,'0');$('tokens').textContent=String(game.tokens).padStart(3,'0');$('best').textContent=String(Math.max(game.best,Math.floor(game.score))).padStart(5,'0');
  $('result-title').textContent=String(Math.floor(game.score)).padStart(5,'0');$('result-eyebrow').textContent=game.newBest?'Generational run!':game.crashReason==='Out of runway'?'Out of runway':'End of a generational run';
  $('result-stage').textContent=stageResult(game.stage);$('result-tokens').textContent=String(game.tokens);$('result-score-label').textContent=game.newBest?'New high score':'Score';
  $('rider-name').textContent=game.host.short;$('funding-stage').textContent=stageLabel(game.stage);
  $('runway-fill').style.transform=`scaleX(${game.runway/RUNWAY_SECONDS})`;$('runway-meter').setAttribute('aria-valuenow',String(Math.ceil(game.runway)));$('runway-status').classList.toggle('low',game.runway<7);$('runway-status').classList.toggle('extended',game.ramp>0);
  const charged=game.charge>=game.gongCost,ready=charged&&game.phase==='running',gongButton=$('gong-button');
  if(ready&&!gongButton.classList.contains('ready'))$('announcer').textContent=`Gong ready. ${touchUI?'Tap SMASH THE GONG':'Press G'} to raise a round and refill runway.`;
  $('gong-charge').textContent=`${game.charge}/${game.gongCost}`;$('gong-charge').hidden=charged;
  gongButton.classList.toggle('ready',ready);
  gongButton.setAttribute('aria-disabled',String(!ready));gongButton.setAttribute('aria-label',ready?'SMASH THE GONG. Raise a round and refill runway.':'SMASH THE GONG. '+game.charge+' of '+game.gongCost+' tokens. Raise a round and refill runway when charged.');
  $('power-status').hidden=(!game.ramp&&!game.shield)||game.phase!=='running';
  $('ramp-status').hidden=game.ramp<=0;$('shield-status').hidden=game.shield<=0;
  for(const [name,remaining,duration] of [['ramp',game.ramp,POWER_DURATION.ramp],['shield',game.shield,POWER_DURATION.crowdstrike]]){const fraction=Math.max(0,Math.min(1,remaining/duration));$(name+'-fill').style.transform=`scaleX(${fraction})`;$(name+'-meter').setAttribute('aria-valuenow',String(Math.round(fraction*100)));}
  const modalOpen=['paused','over'].includes(game.phase);$('hud').inert=modalOpen;$('play-controls').inert=modalOpen;
  if(game.phase!==lastPhase){lastPhase=game.phase;if(game.phase==='paused')$('pause-overlay').querySelector('[role=dialog]').focus({preventScroll:true});if(game.phase==='over'){$('result-overlay').querySelector('[role=dialog]').focus({preventScroll:true});measureResult();}}
  $('event-toast').hidden=sceneTime>toastUntil||game.phase!=='running';
  $('pause-button').setAttribute('aria-label',game.phase==='paused'?'Resume game':'Pause game');
}
for(const id of ['start-button','retry-button','resume-button'])$(id).addEventListener('click',()=>{action();stage.focus({preventScroll:true});});
$('sound-button').addEventListener('click',()=>{soundOn=!soundOn;if(!soundOn){stopClips();stopSynth();}unlock();updateSound();try{localStorage.setItem('tbpn-derby-sound',soundOn?'on':'off');}catch{}stage.focus({preventScroll:true});});
$('pause-button').addEventListener('click',()=>{game.phase==='paused'?game.resume():game.pause();updateUI();if(game.phase==='running')stage.focus({preventScroll:true});});
$('gong-button').addEventListener('click',()=>{unlock();game.gong();stage.focus({preventScroll:true});});
stage.addEventListener('selectstart',e=>e.preventDefault());
stage.addEventListener('dragstart',e=>e.preventDefault());
stage.addEventListener('pointerdown',e=>{if(e.target.closest('button,a'))return;e.preventDefault();stage.setPointerCapture(e.pointerId);action();stage.focus({preventScroll:true});});
stage.addEventListener('pointerup',()=>game.releaseJump());stage.addEventListener('pointercancel',()=>game.releaseJump());
let keys='';
window.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||e.target.matches('input,textarea,select'))return;
  if(['Space','ArrowUp','KeyW'].includes(e.code)){setInputMode(false);if(e.target.closest('button,a')&&e.target!==stage)return;e.preventDefault();if(!e.repeat)action();}
  if(e.code==='Tab'&&['paused','over'].includes(game.phase)){e.preventDefault();$(game.phase==='paused'?'resume-button':'retry-button').focus();return;}
  if(e.repeat)return;
  if(e.code==='KeyG'){unlock();game.gong();}
  if(e.code==='KeyP'||e.code==='Escape'){game.phase==='paused'?game.resume():game.pause();updateUI();}
  if(e.code==='KeyM')$('sound-button').click();
  keys=(keys+e.key.toLowerCase()).slice(-8);
  if(keys.endsWith('mahogany')&&game.phase==='running'){game.party=!game.party;toast('Mahogany');}
});
window.addEventListener('keyup',e=>{if(['Space','ArrowUp','KeyW'].includes(e.code))game.releaseJump();});
window.addEventListener('blur',()=>{game.pause();updateUI();});document.addEventListener('visibilitychange',()=>{if(document.hidden){game.pause();updateUI();}});

function draw(){
  const w=canvas.width;
  ctx.imageSmoothingEnabled=false;
  fx.clearRect(0,0,effects.width,effects.height);
  if(game.phase==='idle')return;
  drawWorld(ctx,game,w,assets,sceneTime);
  if(game.gongWave>0&&game.waveOrigin){
    ctx.save();const elapsed=.85-game.gongWave;
    for(let i=0;i<3;i++){const age=elapsed-i*.07;if(age<0)continue;const radius=80+age*2400;ctx.strokeStyle=i===0?'#e2bb62':'#e7d7a2';ctx.globalAlpha=Math.max(0,game.gongWave/.85-i*.12);ctx.lineWidth=4-i;ctx.beginPath();ctx.arc(game.waveOrigin.x,game.waveOrigin.y,radius,0,Math.PI*2);ctx.stroke();}ctx.restore();
  }
  for(const p of game.pickups)pickup(ctx,p,sceneTime,assets.logos);
  for(const o of game.obstacles)obstacle(ctx,o,GROUND);
  ctx.save();ctx.fillStyle='#3c3028';ctx.globalAlpha=Math.max(.055,.16-game.jumpY*.0007);ctx.beginPath();ctx.ellipse(game.playerX+59+game.jumpY*.05,GROUND+4,46-game.jumpY*.07,4-game.jumpY*.008,0,0,Math.PI*2);ctx.fill();ctx.restore();
  if(game.shield>0&&shieldVisibility(game.shield,reducedMotion.matches)){const pulse=reducedMotion.matches?.5:(Math.sin(sceneTime*5)+1)/2;ctx.save();ctx.strokeStyle='#ec0000';ctx.fillStyle='#ec0000';ctx.lineWidth=2.5+pulse*1.5;ctx.beginPath();ctx.arc(game.playerX+59,GROUND-game.jumpY-65,75+pulse*5,0,Math.PI*2);ctx.globalAlpha=.04+pulse*.06;ctx.fill();ctx.globalAlpha=.5+pulse*.5;ctx.stroke();ctx.globalAlpha=.1+pulse*.12;ctx.lineWidth=7;ctx.stroke();ctx.restore();}
  horse(ctx,game.playerX,GROUND-game.jumpY,{...game.host,frame:Math.floor(game.time*(18+(game.speed-360)/90)),jumping:game.jumpY>0,party:game.party});
  for(const p of game.particles){ctx.globalAlpha=Math.min(1,p.life*2);ctx.fillStyle=p.color;ctx.fillRect(Math.round(p.x),Math.round(p.y),4,4);}ctx.globalAlpha=1;
  if(game.phase==='over')champagne(fx,celebrate<0?-1:sceneTime-celebrate,w,420,resultBounds);
}
function frame(now){
  const dt=Math.min((now-lastTime)/1000||0,.1);lastTime=now;
  if(!document.hidden){if(game.phase==='running'){accumulator+=dt;while(accumulator>=1/120){game.step(1/120);accumulator-=1/120;}}else accumulator=0;
    if(game.phase!=='paused')sceneTime+=dt;draw();if(now-lastUI>80){updateUI();lastUI=now;}}
  requestAnimationFrame(frame);
}
updateSound();updateUI();requestAnimationFrame(frame);
const modelContext=document.modelContext;
if(modelContext?.registerTool){
 const lifecycle=new AbortController();
 const tools=[
  {name:'read_derby_state',description:'Read the visible horse runner state.',inputSchema:{type:'object',properties:{},additionalProperties:false},annotations:{readOnlyHint:true},execute:()=>game.snapshot()},
  {name:'control_derby',description:'Use the visible horse runner controls.',inputSchema:{type:'object',properties:{action:{type:'string',enum:['start','jump','releaseJump','pause','resume','gong']}},required:['action'],additionalProperties:false},annotations:{readOnlyHint:false},execute:input=>{
   if(!input||Object.keys(input).some(k=>k!=='action')||!['start','jump','releaseJump','pause','resume','gong'].includes(input.action))throw new Error('Unsupported control.');
   if(input.action==='start'&&['running','paused'].includes(game.phase))throw new Error('A run is in progress.');
   game[input.action]();updateUI();return game.snapshot();
  }}
 ];tools.forEach(t=>{try{Promise.resolve(modelContext.registerTool(t,{signal:lifecycle.signal})).catch(()=>{});}catch{}});window.addEventListener('pagehide',()=>lifecycle.abort(),{once:true});
}
