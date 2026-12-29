const P={outline:'#30291f',coat:'#ae642f',light:'#db9550',shade:'#874722',mane:'#34271e',skin:'#e8b48a',skinLight:'#f4c49b',suit:'#253943',lapel:'#49616a',hair:'#583925'};
const UNICORN={outline:'#666976',coat:'#e9ecf0',light:'#fffef8',shade:'#abb5c4',mane:'#d5e2ed'};
const poly=(c,points,color)=>{c.fillStyle=color;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();};
const leg=(c,points,color,width=5,outline=P.outline)=>{c.strokeStyle=outline;c.lineWidth=width+3;c.lineJoin='miter';c.lineCap='butt';c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();c.strokeStyle=color;c.lineWidth=width;c.stroke();const [x,y]=points.at(-1);c.fillStyle=outline;c.fillRect(x-2,y-2,9,4);};
export function horse(ctx,x,y,{tall=true,frame=0,jumping=false,id='john',scale=1.15,party=false}={}){
  ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(scale,scale);
  const r=(a,b,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(a,b,w,h);};
  const f=frame%6,unicorn=id==='tyler',H=unicorn?UNICORN:P;
  // Six-beat gallop: reach, foreleg landing, gather, hind-leg push, then suspension.
  if(!jumping)ctx.translate(0,[-2,0,1,0,-3,-5][f]);
  const back=jumping?[[[27,-25],[18,-14],[32,-14]],[[65,-29],[76,-17],[70,-13]]]:[
    [[[28,-27],[12,-19],[0,-11]],[[67,-28],[79,-19],[91,-7]]],
    [[[28,-27],[21,-19],[30,-12]],[[67,-28],[76,-14],[79,-1]]],
    [[[28,-27],[38,-15],[47,-3]],[[67,-28],[60,-14],[54,-2]]],
    [[[28,-27],[22,-14],[14,-1]],[[67,-28],[70,-20],[58,-17]]],
    [[[28,-27],[15,-21],[2,-15]],[[67,-28],[78,-27],[69,-18]]],
    [[[28,-27],[40,-23],[33,-15]],[[67,-28],[59,-23],[71,-18]]]
  ][f];back.forEach(l=>leg(ctx,l,H.shade,4,H.outline));
  // Flowing tail, rounded haunch and an upward-sloping chest.
  if(unicorn)poly(ctx,[[24,-50],[11,-47],[5,-40],[1,-35],[-6,-34],[-10,-23],[0,-22],[12,-26],[17,-33],[27,-35]],H.outline);
  poly(ctx,[[23,-47],[12,-45],[7,-38],[3,-33],[-4,-32],[-7,-24],[0,-25],[10,-28],[14,-34],[26,-36]],H.mane);
  poly(ctx,[[25,-50],[48,-49],[63,-44],[73,-48],[82,-37],[79,-26],[69,-20],[41,-19],[26,-22],[18,-29],[17,-40]],H.outline);
  poly(ctx,[[26,-47],[48,-46],[61,-41],[71,-43],[78,-36],[74,-28],[65,-24],[40,-23],[26,-26],[21,-33],[21,-41]],H.coat);
  poly(ctx,[[26,-46],[45,-45],[56,-41],[51,-36],[28,-36],[22,-33],[23,-42]],H.light);
  // The neck joins the chest; the jaw ends at the muzzle, with no dangling block.
  poly(ctx,[[58,-37],[65,-53],[69,-69],[76,-78],[85,-77],[91,-66],[85,-52],[81,-34],[71,-26]],H.outline);
  poly(ctx,[[64,-38],[70,-55],[73,-69],[78,-74],[84,-72],[86,-64],[79,-49],[77,-34],[70,-30]],H.coat);
  poly(ctx,[[73,-58],[77,-69],[82,-70],[83,-63],[78,-50],[74,-44]],H.light);
  poly(ctx,[[69,-71],[73,-80],[80,-81],[83,-77],[76,-71],[72,-55],[66,-46],[63,-45],[65,-61]],H.mane);
  poly(ctx,[[81,-75],[90,-73],[95,-66],[104,-61],[106,-55],[102,-49],[93,-49],[86,-53],[79,-64]],H.outline);
  poly(ctx,[[84,-72],[89,-70],[93,-64],[102,-59],[103,-54],[99,-52],[94,-53],[88,-56],[83,-65]],H.coat);
  poly(ctx,[[94,-62],[103,-59],[103,-54],[99,-52],[93,-55]],unicorn?'#ddcfd5':'#d3a06b');
  r(77,-86,4,10,H.outline);r(84,-84,3,10,H.outline);r(79,-84,2,6,H.light);r(86,-68,3,3,H.outline);r(100,-57,2,2,H.outline);
  r(90,-63,3,5,unicorn?'#fffef8':'#edcda5');r(92,-60,3,4,unicorn?'#fffef8':'#edcda5');
  if(unicorn){
    // A tapered, forward-pointing horn grows from the forehead, clear of the ears.
    poly(ctx,[[88,-73],[103,-99],[96,-70]],'#8d825f');
    poly(ctx,[[91,-75],[101,-96],[95,-74]],'#fff3c6');
    r(96,-86,3,2,'#c9b781');r(93,-80,3,2,'#c9b781');
    poly(ctx,[[73,-76],[78,-78],[77,-71],[73,-62],[70,-59],[72,-69]],'#fffef8');
    poly(ctx,[[11,-42],[6,-34],[-3,-28],[1,-28],[10,-32],[16,-42]],'#fffef8');
  }
  const front=jumping?[[[30,-25],[25,-13],[38,-12]],[[72,-30],[80,-22],[78,-11]]]:[
    [[[30,-25],[15,-13],[2,-5]],[[73,-28],[88,-16],[102,-4]]],
    [[[30,-25],[18,-18],[26,-11]],[[73,-28],[88,-15],[92,0]]],
    [[[30,-25],[38,-13],[51,-2]],[[73,-28],[68,-15],[62,-1]]],
    [[[30,-25],[25,-14],[19,0]],[[73,-28],[78,-18],[66,-13]]],
    [[[30,-25],[16,-20],[5,-12]],[[73,-28],[82,-27],[74,-17]]],
    [[[30,-25],[46,-24],[40,-12]],[[73,-28],[62,-24],[76,-15]]]
  ][f];front.forEach(l=>leg(ctx,l,H.coat,5,H.outline));
  // Saddle and a naturally seated rider: bent knee, tapered jacket, bent elbows.
  r(35,-49,25,8,'#58352a');r(33,-49,30,3,'#dbb573');r(39,-42,4,16,'#74432c');
  ctx.save();ctx.translate(45,-49);ctx.transform(1,0,-.12,1,0,0);ctx.translate(-45,49);
  const shoulder=tall?-90:-77,head=shoulder-20,pants=id==='tyler'?'#cbb98d':'#283d46';
  poly(ctx,[[44,-53],[57,-52],[65,-44],[60,-29],[62,-21],[53,-20],[51,-29],[54,-41],[43,-43]],P.outline);
  poly(ctx,[[45,-51],[55,-49],[61,-43],[57,-30],[59,-24],[54,-24],[54,-31],[56,-42],[45,-44]],pants);r(54,-23,13,5,'#27302f');
  poly(ctx,[[45,shoulder],[55,shoulder-2],[63,shoulder+4],[60,-55],[57,-47],[40,-48],[42,-65]],P.outline);
  poly(ctx,[[46,shoulder+2],[54,shoulder],[60,shoulder+5],[57,-56],[54,-50],[43,-51],[45,-66]],P.suit);
  poly(ctx,[[48,shoulder+2],[55,shoulder+2],[52,shoulder+17]],'#f0e9d5');
  poly(ctx,[[45,shoulder+3],[50,shoulder+10],[46,shoulder+16],[45,-53],[42,-53]],P.lapel);
  poly(ctx,[[56,shoulder+3],[54,shoulder+13],[57,shoulder+18],[60,shoulder+7]],'#354d57');
  r(51,shoulder+6,2,13,'#b28452');
  poly(ctx,[[60,shoulder+5],[64,shoulder+7],[66,shoulder+19],[77,-62],[76,-57],[62,shoulder+23],[56,shoulder+11]],P.outline);
  poly(ctx,[[59,shoulder+7],[62,shoulder+9],[64,shoulder+21],[74,-61],[74,-58],[62,shoulder+21],[58,shoulder+13]],P.lapel);r(74,-61,6,5,P.skin);
  r(49,shoulder-4,7,7,P.skin);r(46,head+2,14,16,'#bd8869');r(48,head+3,12,13,P.skin);r(51,head+4,9,10,P.skinLight);r(59,head+8,3,5,P.skinLight);r(57,head+6,2,2,P.outline);
  r(45,head,15,5,P.hair);r(47,head-3,10,4,P.hair);r(45,head+3,4,7,P.hair);r(49,head-1,7,2,'#855534');
  if(id==='tyler'){r(48,head+6,4,1,'#242e2b');r(51,head+6,4,4,'#242e2b');r(58,head+6,4,4,'#242e2b');r(55,head+7,3,1,'#242e2b');r(52,head+7,2,1,'#71877f');r(59,head+7,2,1,'#71877f');}
  ctx.restore();
  // Taut reins follow the line from the hand to the bridle; never under the jaw.
  ctx.strokeStyle='#68422b';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(79,-58);ctx.lineTo(87,-56);ctx.lineTo(98,-56);ctx.stroke();r(97,-58,3,4,'#744c30');
  if(party)r(82,-88,3,9,'#e1c266');
  ctx.restore();
}
export function token(ctx, x, y, time = 0) {
  x = Math.round(x); y = Math.round(y + Math.sin(time * 4 + x / 37) * 2);
  const r = (a,b,w,h,c) => {ctx.fillStyle=c;ctx.fillRect(x+a,y+b,w,h);};
  r(-7,-10,14,20,'#406044');r(-10,-7,20,14,'#406044');r(-6,-8,12,16,'#d8ed8b');r(-8,-5,16,10,'#d8ed8b');r(-4,-5,8,10,'#98b951');
  r(-3,-4,6,2,'#f5fac5');r(-1,-2,2,6,'#f5fac5');r(-2,-12,4,2,'#9cab63');r(-2,10,4,2,'#9cab63');
}
export function obstacle(ctx,item,ground){
  const x=Math.round(item.x),y=ground-item.height;
  const r=(a,b,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x+a,y+b,w,h);};
  const count=item.racks||1,gap=6,w=(item.width-gap*(count-1))/count,h=item.height;
  for(let i=0;i<count;i++){
    const left=i*(w+gap);
    r(left,0,w,h-2,'#203b38');r(left+3,3,w-6,h-8,'#718780');
    for(let row=5;row<h-8;row+=12){
      const height=Math.min(10,h-8-row);r(left+5,row,w-10,height,'#294640');
      if(height>=5){r(left+8,row+3,w-22,2,'#a6b4a5');r(left+w-9,row+3,2,2,'#d7ed7e');}
    }
    r(left+3,h-3,5,3,'#1f302c');r(left+w-8,h-3,5,3,'#1f302c');
  }
}
export function pickup(ctx,item,time,logos={}) {
  if(item.kind==='token'){token(ctx,item.x,item.y,time);return;}
  ctx.save();ctx.translate(Math.round(item.x),Math.round(item.y+Math.sin(time*4)*2));
  ctx.fillStyle='#293d31';ctx.fillRect(-24,-17,48,34);
  ctx.fillStyle=item.kind==='ramp'?'#e4f222':'#fff2e2';ctx.fillRect(-22,-15,44,30);
  const img=logos[item.kind==='crowdstrike'?'falcon':item.kind];
  if(img?.complete&&img.naturalWidth){const w=item.kind==='ramp'?36:24;const h=w*img.naturalHeight/img.naturalWidth;ctx.drawImage(img,-w/2,-h/2,w,h);}
  ctx.restore();
}
export function gong(ctx, x, y, t = 0, size = 1) {
  ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(size,size);
  const r=(a,b,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(a,b,w,h);};
  r(-27,-64,54,5,'#674b32');r(-25,-64,5,64,'#815e3a');r(20,-64,5,64,'#815e3a');r(-31,-4,19,4,'#674b32');r(12,-4,19,4,'#674b32');
  r(-12,-61,2,9,'#786b45');r(12,-61,2,9,'#786b45');
  const ox=Math.sin(t*22)*t*4;ctx.translate(ox,0);
  r(-14,-52,28,40,'#a67b35');r(-20,-46,40,28,'#a67b35');r(-12,-49,24,34,'#d7b359');r(-17,-43,34,22,'#d7b359');r(-9,-43,18,23,'#bd8f3e');r(-12,-39,24,15,'#bd8f3e');r(-5,-36,10,10,'#eacb79');
  ctx.restore();
}
export function billboard(ctx,x,ground,kind,logos={}){
  ctx.save();ctx.translate(Math.round(x),ground);
  const r=(a,b,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(a,b,w,h);};
  // Tall steel monopole and maintenance deck sit well behind the roadside.
  r(88,-106,10,108,'#7c816d');r(91,-106,3,108,'#a3a58b');r(74,-4,38,5,'#92947a');
  ctx.strokeStyle='#787e70';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(91,-72);ctx.lineTo(25,-120);ctx.moveTo(94,-72);ctx.lineTo(172,-104);ctx.stroke();
  // Consistent shallow angle, including the authentic logo artwork.
  ctx.save();ctx.transform(1,.07,0,1,0,-187);
  r(3,2,199,87,'#546054');r(-3,-3,199,86,'#566052');r(1,1,191,78,kind==='ramp'?'#e4f222':'#fff5e9');
  const img=logos[kind];if(img?.complete&&img.naturalWidth){const scale=Math.min((kind==='ramp'?151:164)/img.naturalWidth,54/img.naturalHeight),w=img.naturalWidth*scale,h=img.naturalHeight*scale;ctx.drawImage(img,96-w/2,40-h/2,w,h);}
  r(-8,88,207,4,'#65725f');r(0,83,2,6,'#65725f');r(190,83,2,6,'#65725f');
  [24,90,159].forEach(a=>{r(a,-11,3,8,'#5c6959');r(a-5,-13,14,4,'#6b7663');});
  ctx.restore();ctx.restore();
}
