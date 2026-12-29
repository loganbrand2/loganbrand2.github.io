// Five deliberate on/off blinks in the final two seconds. The gameplay timer
// drives the phase, so pausing also freezes the warning. Reduced motion stays solid.
export function shieldVisibility(remaining,reducedMotion=false){
  if(remaining<=0)return 0;
  if(remaining>2||reducedMotion)return 1;
  return (2-remaining)%.4<.24?1:0;
}
export function champagne(ctx,t,w,h=420,card=null){
  if(t<0||t>5)return;
  const box=card||{x:w/2-140,y:115,w:280,h:195};
  const scale=w<700?1.5:1.3;
  const bx=Math.min(w-27,box.x+box.w+66),by=Math.min(h-27,box.y+box.h-5);
  const pop=t-.28,angle=-.88+(pop>0?.06*Math.exp(-pop*8)*Math.sin(pop*30):0);
  const mouth={x:bx+Math.sin(angle)*69*scale,y:by-Math.cos(angle)*69*scale};
  const opacity=Math.min(1,t*7,(5-t)*2);
  ctx.save();ctx.globalAlpha=opacity;
  // A single green-glass bottle beside the result, its neck aimed into the card.
  ctx.save();ctx.translate(bx,by);ctx.rotate(angle);ctx.scale(scale,scale);
  const r=(x,y,a,b,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,a,b);};
  ctx.fillStyle='#123c29';ctx.beginPath();ctx.moveTo(-11,5);ctx.lineTo(-13,-2);ctx.lineTo(-13,-34);ctx.lineTo(-7,-46);ctx.lineTo(-5,-68);ctx.lineTo(5,-68);ctx.lineTo(7,-46);ctx.lineTo(13,-34);ctx.lineTo(13,-2);ctx.lineTo(11,5);ctx.closePath();ctx.fill();
  r(-10,-30,4,30,'#3c6744');r(-8,-31,2,20,'#638454');r(8,-30,3,31,'#082b21');r(-9,2,18,2,'#0a251c');
  r(-6,-65,12,19,'#b69950');r(-4,-65,3,17,'#e5d18e');r(3,-65,3,18,'#8e723d');r(-6,-69,12,4,'#e2c985');
  r(-12,-28,24,22,'#f3e8c7');r(-10,-26,20,2,'#bb9d5e');r(-10,-9,20,1,'#b59b5c');
  ctx.fillStyle='#b1914f';ctx.beginPath();ctx.ellipse(0,-18,5,6,0,0,Math.PI*2);ctx.fill();r(-1,-22,2,8,'#f3e8c7');
  if(pop<0){r(-4,-74,8,6,'#aa8756');r(-5,-76,10,3,'#cfb181');}
  if(pop>0&&pop<3){
    const foam=Math.min(1,pop*15)*Math.max(0,1-(pop-1.2)/1.8);
    ctx.fillStyle='#fff8df';ctx.globalAlpha=opacity*foam;
    for(let i=0;i<5;i++){ctx.beginPath();ctx.arc(-5+i*2.5,-68-(i%2)*2,2.8,0,Math.PI*2);ctx.fill();}
    r(2,-66,2,Math.min(15,pop*12),'#ede5c8');
  }
  ctx.restore();
  if(pop<=0){ctx.restore();return;}
  // The cork leaves first, following a fast upward arc.
  if(pop<1.7){
    ctx.save();ctx.globalAlpha=opacity*Math.min(1,(1.7-pop)*3);
    ctx.translate(mouth.x-190*pop,mouth.y-185*pop+125*pop*pop);ctx.rotate(-pop*8-.5);
    ctx.fillStyle='#a6804e';ctx.fillRect(-4,-5,8,10);ctx.fillStyle='#d1b380';ctx.fillRect(-5,-6,10,4);ctx.restore();
  }
  // Brief narrow liquid core. It breaks into droplets as the pressure falls.
  if(pop<.8){
    const reach=Math.min(1,pop*9)*150*(1-pop*.5),alpha=Math.min(1,pop*16)*(1-pop/.8);
    ctx.save();ctx.globalAlpha=opacity*alpha;ctx.lineCap='round';
    for(let i=0;i<3;i++){
      ctx.strokeStyle=i===0?'#fff9e4':'#e3ce83';ctx.lineWidth=i===0?4:1.4;
      ctx.beginPath();ctx.moveTo(mouth.x,mouth.y);ctx.quadraticCurveTo(mouth.x-reach*.55,mouth.y-reach*.48+i*3,mouth.x-reach,mouth.y-reach*.7+i*6);ctx.stroke();
    }ctx.restore();
  }
  // Deterministic golden spray: continuous emission, gravity, drag and falling drops.
  const random=i=>{const n=Math.sin(i*127.1+31.7)*43758.5453;return n-Math.floor(n);};
  for(let i=0;i<155;i++){
    const emitted=random(i+3)*.95,age=pop-emitted;
    if(age<0||age>2.3)continue;
    const pressure=1-emitted*.64,spread=(random(i+7)-.5)*.7;
    const speed=(165+random(i+15)*175)*pressure,direction=-2.48+spread;
    const vx=Math.cos(direction)*speed,vy=Math.sin(direction)*speed;
    const travel=(1-Math.exp(-age*.55))/.55;
    const x=mouth.x+vx*travel,y=mouth.y+vy*travel+150*age*age;
    const foam=age<.2&&i%3===0;
    ctx.globalAlpha=opacity*Math.min(1,age*22)*Math.min(1,(2.3-age)*2)*(foam?.9:.65);
    ctx.fillStyle=foam?'#fff9df':i%3?'#e7cd82':'#ffedb8';
    const vertical=vy*Math.exp(-age*.55)+300*age;
    ctx.beginPath();ctx.ellipse(x,y,foam?2.5:.8+random(i+22),foam?2:1.5+Math.min(2.5,Math.abs(vertical)*.009),Math.atan2(-vx,vertical),0,Math.PI*2);ctx.fill();
  }
  ctx.restore();
}
