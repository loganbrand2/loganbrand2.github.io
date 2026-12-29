export const GROUND = 348;
export const GONG_COST = 10;
export const HOSTS = [
  { id: 'john', name: 'John Coogan', short: 'John', tall: true },
  { id: 'jordi', name: 'Jordi Hays', short: 'Jordi', tall: false },
  { id: 'tyler', name: 'Tyler', short: 'Tyler', tall: false, rare: true },
];
export const STAGES = ['Idea','Pre-seed','Seed','Series A','Series B','Series C','Public','S&P 500','S&P 100','Mag 7'];
const STAGE_GONGS = [0,1,2,3,4,5,6,8,10,13];
export const stageForGongs = count => STAGE_GONGS.reduce((stage,threshold,index)=>count>=threshold?index:stage,0);
export const stageLabel = index => STAGES[index]+(index<3?' stage':'');
export const stageResult = index => index<6?`Reached ${stageLabel(index)}`:index===6?'Went public on the NYSE':`Entered the ${STAGES[index]}`;
const gongMessage = count => {
  const stage=stageForGongs(count);
  if(count!==STAGE_GONGS[stage])return null;
  if(stage<6)return `${STAGES[stage].toUpperCase()} RAISED!`;
  return stage===6?'IPO’D!':`ENTERED THE ${STAGES[stage].toUpperCase()}!`;
};
export const RUNWAY_SECONDS = 26;
export const POWER_DURATION = {ramp:10,crowdstrike:7};
export const OBSTACLES = [
  {id:'standard',kind:'gpu',width:32,height:46,racks:1,minSpeed:360,name:'GPU server rack'},
  {id:'compact',kind:'gpu',width:30,height:32,racks:1,minSpeed:360,name:'Compact GPU rack'},
  {id:'tall',kind:'gpu',width:32,height:64,racks:1,minSpeed:360,name:'Tall GPU rack'},
  {id:'double',kind:'gpu',width:70,height:42,racks:2,minSpeed:420,name:'Double GPU racks'},
  {id:'triple',kind:'gpu',width:108,height:34,racks:3,minSpeed:520,name:'Triple GPU racks'},
];
// Chromium starts at 6 pixels/frame and adds .001/frame, capped at 13.
// Converted from 60 Hz to seconds; physics is independent of display refresh rate.
export const PACE = { start: 360, acceleration: 3.6, max: 780, gravity: 2160 };
export const JUMP = {baseVelocity:680,speedBoost:.08,minTapHeight:52,tapVelocity:300};
const jumpVelocity=speed=>JUMP.baseVelocity+speed*JUMP.speedBoost;
export const chooseHost = roll => HOSTS[roll < .475 ? 0 : roll < .95 ? 1 : 2];
export const overlap = (a,b) => a.x < b.x+b.w && a.x+a.w > b.x && a.y < b.y+b.h && a.y+a.h > b.y;
export class Runner {
  constructor({random = Math.random, width = 960, onEvent = () => {}} = {}) {
    this.random=random;this.width=width;this.onEvent=onEvent;this.best=0;this.host=HOSTS[0];this.reset();this.phase='idle';
  }
  reset() {
    this.phase='running';this.time=0;this.distance=0;this.score=0;this.tokens=0;this.charge=0;
    this.speed=PACE.start;this.jumpY=0;this.velocity=0;this.jumpBuffer=0;this.jumpReleased=false;this.playerX=this.width<700?48:80;
    this.obstacles=[];this.pickups=[];this.particles=[];this.nextObstacle=2;this.nextPickup=1;this.obstacleCount=0;this.lastObstacleId=null;this.lastGapExtra=null;
    this.nextPower=9;this.powerIndex=0;this.shield=0;this.ramp=0;this.runway=RUNWAY_SECONDS;this.stage=0;this.waveOrigin=null;this.gongWave=0;this.gongs=0;
    this.bestAtStart=this.best;this.newBest=false;this.crashReason='';this.party=false;
  }
  event(type, detail={}) { this.onEvent({type,...detail}); }
  start() {this.reset();this.host=chooseHost(this.random());this.event('start',{host:this.host});}
  jump() {
    if(this.phase!=='running')return false;
    if(this.jumpY>0){this.jumpBuffer=.09;return false;}
    this.jumpReleased=false;this.velocity=jumpVelocity(this.speed);this.jumpY=.01;this.event('jump');return true;
  }
  releaseJump() {this.jumpReleased=true;this.jumpBuffer=0;}
  pause() {if(this.phase==='running'){this.phase='paused';this.releaseJump();this.event('pause');}}
  resume() {if(this.phase==='paused'){this.phase='running';this.event('resume');}}
  get gongCost(){return GONG_COST+this.gongs*5;}
  gong() {
    if(this.phase!=='running'||this.charge<this.gongCost)return false;
    this.charge-=this.gongCost;this.gongs++;this.stage=stageForGongs(this.gongs);
    this.runway=RUNWAY_SECONDS;this.gongWave=.85;
    this.waveOrigin={x:this.playerX+56,y:GROUND-this.jumpY-64};
    for(const o of this.obstacles)if(o.x<this.width&&o.x+o.width>0)o.swept=true;
    this.score+=50;this.checkRecord();this.event('gong',{count:this.gongs,stage:STAGES[this.stage],message:gongMessage(this.gongs),ipo:this.gongs===6});return true;
  }
  checkRecord(){
    if(!this.newBest&&Math.floor(this.score)>this.bestAtStart&&this.score>=100){this.newBest=true;this.event('record');}
  }
  endRun(reason){
    if(this.phase!=='running')return;
    this.checkRecord();this.phase='over';this.crashReason=reason;this.best=Math.max(this.best,Math.floor(this.score));
    this.event('crash',{obstacle:reason,newBest:this.newBest});
  }
  collect(p) {
    if(p.kind==='token'){
      const value=1;this.tokens+=value;this.charge=Math.min(this.gongCost,this.charge+value);this.score+=value*10;
      this.burst(p.x,p.y,'#a5ba65',4);this.event('token',{value});
    }else if(p.kind==='ramp'){
      this.ramp=POWER_DURATION.ramp;this.burst(p.x,p.y,'#e4f222',12);this.event('ramp');
    }else if(p.kind==='crowdstrike'){
      this.shield=POWER_DURATION.crowdstrike;this.burst(p.x,p.y,'#ec0000',12);this.event('crowdstrike');
    }
  }
  burst(x,y,color,n){for(let i=0;i<n;i++)this.particles.push({x,y,vx:(this.random()-.5)*170,vy:-60-this.random()*110,life:.4+this.random()*.4,color});}
  spawnObstacle(){
    // Ease in with singles, then unlock wider banks as the horse gains speed.
    // Excluding the previous silhouette keeps the sequence from repeating a beat.
    const options=OBSTACLES.filter(o=>o.minSpeed<=this.speed&&o.id!==this.lastObstacleId&&(this.obstacleCount>1||o.height<=46));
    const spec=this.obstacleCount===0?OBSTACLES[0]:options[Math.floor(this.random()*options.length)];const x=this.width+30;
    this.obstacleCount++;this.lastObstacleId=spec.id;
    this.obstacles.push({...spec,x,passed:false});
    [0,1,2].forEach(i=>this.pickups.push({kind:'token',x:x-28+i*(spec.width+56)/2,y:GROUND-124-(i===1?18:0)}));
    // Mix tight beats with breathing room. The minimum includes a full jump,
    // the rack-bank width and a landing margin, so adjacent jumps remain fair.
    const jumpDuration=2*jumpVelocity(this.speed)/PACE.gravity;
    const minGap=jumpDuration+spec.width/this.speed+.16;
    let extra;
    for(let attempt=0;attempt<5;attempt++){
      const rhythm=this.random(),spread=this.random();
      extra=rhythm<.3?.04+spread*.22:rhythm<.75?.28+spread*.62:1+spread*.8;
      if(this.lastGapExtra===null||Math.abs(extra-this.lastGapExtra)>=.18)break;
    }
    this.lastGapExtra=extra;this.nextObstacle=minGap+extra;
  }
  step(dt){
    if(this.phase!=='running')return;
    dt=Math.min(Math.max(dt,0),1/30);this.time+=dt;
    for(const timer of ['shield','ramp','gongWave'])this[timer]=Math.max(0,this[timer]-dt);
    this.runway=Math.max(0,this.runway-dt*(this.ramp>0?.25:1));
    if(this.runway<=0){this.endRun('Out of runway');return;}
    // A narrow viewport caps speed to retain a readable reaction window.
    const viewCap=this.width<700?560:PACE.max;
    this.speed=Math.min(viewCap,PACE.start+this.time*PACE.acceleration);
    const travel=this.speed*dt;this.distance+=travel;this.score+=travel/15;
    this.jumpBuffer=Math.max(0,this.jumpBuffer-dt);
    if(this.jumpY>0||this.velocity>0){
      // Release cuts the arc only once a minimum safe jump height is reached.
      if(this.jumpReleased&&this.jumpY>=JUMP.minTapHeight&&this.velocity>JUMP.tapVelocity)this.velocity=JUMP.tapVelocity;
      this.velocity-=PACE.gravity*dt;this.jumpY=Math.max(0,this.jumpY+this.velocity*dt);
      if(this.jumpY===0){this.velocity=0;this.event('land');if(this.jumpBuffer>0)this.jump();}
    }
    this.nextObstacle-=dt;if(this.nextObstacle<=0)this.spawnObstacle();
    this.nextPickup-=dt;
    if(this.nextPickup<=0){
      const x=this.width+20;
      if(!this.obstacles.some(o=>Math.abs(o.x-x)<160))this.pickups.push({kind:'token',x,y:GROUND-58});
      this.nextPickup=1.25;
    }
    this.nextPower-=dt;
    if(this.nextPower<=0){
      const x=this.width+20;
      if(!this.obstacles.some(o=>Math.abs(o.x-x)<180)){
        this.pickups.push({kind:this.powerIndex++%2===0?'ramp':'crowdstrike',x,y:GROUND-68});this.nextPower=13;
      }else this.nextPower=.35;
    }
    // The same forgiving lower-body hitbox applies to all three riders.
    const hitbox={x:this.playerX+20,y:GROUND-this.jumpY-43,w:65,h:39};
    const collectBox={x:this.playerX+5,y:GROUND-this.jumpY-116,w:102,h:115};
    for(const p of this.pickups){
      p.x-=travel;
      if(overlap(collectBox,{x:p.x-10,y:p.y-10,w:20,h:20})){p.collected=true;this.collect(p);}
    }
    this.pickups=this.pickups.filter(p=>!p.collected&&p.x>-40);
    for(const o of this.obstacles){
      o.x-=travel;
      if(o.swept&&this.waveOrigin&&Math.abs(o.x+o.width/2-this.waveOrigin.x)<=80+(.85-this.gongWave)*2400){
        o.broken=true;this.burst(o.x,GROUND-o.height/2,'#d5ad55',16);continue;
      }
      if(overlap(hitbox,{x:o.x+4,y:GROUND-o.height+4,w:o.width-8,h:o.height-5})){
        if(this.shield>0){o.broken=true;this.burst(o.x,GROUND-o.height/2,'#b69a68',12);this.score+=15;}
        else {this.endRun(o.name);break;}
      }
      if(!o.passed&&o.x+o.width<this.playerX){o.passed=true;this.score+=5;}
    }
    this.obstacles=this.obstacles.filter(o=>!o.broken&&o.x+o.width>-8);
    this.checkRecord();
    for(const p of this.particles){p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=360*dt;}
    this.particles=this.particles.filter(p=>p.life>0);
  }
  snapshot(){return{phase:this.phase,rider:this.host.id,score:Math.floor(this.score),tokens:this.tokens,charge:this.charge,gongCost:this.gongCost,gongs:this.gongs,best:Math.max(this.best,Math.floor(this.score)),speed:Math.round(this.speed),power:this.ramp>0?'ramp':this.shield>0?'crowdstrike':null,newBest:this.newBest,runway:Math.ceil(this.runway),stage:STAGES[this.stage]};}
}
