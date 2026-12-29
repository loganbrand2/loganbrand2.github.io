import {billboard, gong} from './sprites.mjs';
export const BILLBOARD_BRANDS = ['ramp','crowdstrike','public','cisco','console','figma','mongodb','nyse','railway','shopify','codex'];
// Each object has a permanent world coordinate. Copies are generated from a cell
// index, so wrapping can only happen outside the viewport, at any distance.
export function visibleCopies(distance, speed, period, offset, size, width) {
  const camera=distance*speed;
  const first=Math.floor((camera-offset-size)/period);
  const last=Math.ceil((camera+width-offset)/period);
  const copies=[];
  for(let i=first;i<=last;i++){const x=i*period+offset-camera;if(x+size>=0&&x<=width)copies.push({id:i,x});}
  return copies;
}
const rect=(c,x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h);};
function palm(c,x,ground,h=126){
  for(let y=0;y<h;y+=5)rect(c,x+Math.floor((h-y)*.05),ground-y,6,6,y%15?'#9a8562':'#6f7758');
  const top=ground-h;
  [[-30,3,28,5],[-39,8,18,5],[-44,13,9,8],[5,2,25,5],[23,7,18,5],[36,12,9,9],[-16,-9,19,6],[-23,-6,12,6],[5,-13,6,16],[11,-9,15,5],[-3,-3,9,12]].forEach(([a,b,w,h])=>rect(c,x+a,top+b,w,h,'#486a50'));
  rect(c,x-20,top+3,24,3,'#879764');rect(c,x+10,top+5,20,3,'#879764');
}
function dataCenter(c,x,ground){
  const r=(a,b,w,h,color)=>rect(c,x+a,ground+b,w,h,color);
  // Low, distant server halls: cooling plant, louvres and a small substation.
  // The hall and substation share a concrete apron sunk into the terrain.
  r(-8,0,291,5,'#9ba98b');r(-5,-1,284,3,'#c3c4a8');
  r(0,-3,240,4,'#758a76');r(246,-2,30,3,'#758a76');
  r(0,-35,240,35,'#a8b1a2');r(-3,-39,246,5,'#c7cbb7');r(161,-52,79,14,'#a3af9e');
  r(3,-32,155,6,'#bac3b0');r(7,-20,227,17,'#8e9f93');
  for(let i=0;i<13;i++){r(10+i*17,-18,2,13,'#b8c2ac');r(15+i*17,-17,6,2,'#a8b8a2');}
  for(let i=0;i<5;i++){r(12+i*29,-51,23,12,'#9ca995');r(14+i*29,-54,19,3,'#c6c8b0');r(17+i*29,-49,13,2,'#7f9487');r(17+i*29,-45,13,2,'#7f9487');}
  for(let i=0;i<3;i++){r(174+i*20,-57,13,5,'#b8c2ac');r(177+i*20,-61,7,5,'#98a88f');}
  r(248,-24,4,24,'#8e9e8c');r(270,-24,4,24,'#8e9e8c');r(247,-25,28,3,'#aab6a1');r(253,-21,2,12,'#798f80');r(264,-21,2,12,'#798f80');r(251,-8,19,8,'#9dac98');
  r(0,-2,240,3,'#798e78');
  // Small grass overlaps soften the contact edge without obscuring the halls.
  r(-9,3,29,2,'#a6b28c');r(91,3,45,2,'#a6b28c');r(221,3,64,2,'#a6b28c');
}
function ultradome(c,x,ground,logo){
  const r=(a,b,w,h,color)=>rect(c,x+a,ground+b,w,h,color);
  // A monumental ribbed barrel roof, with a recessed studio and mahogany entrance.
  r(4,-5,337,8,'#6d795e');r(280,-109,57,107,'#576e63');r(291,-133,32,24,'#778a76');
  for(let a=0;a<282;a+=6){
    const height=86+Math.round(Math.sqrt(Math.max(0,1-((a-141)/141)**2))*98/4)*4;
    r(a,-height,6,height-5,a%24===0?'#486359':a%24===6?'#aab69d':'#859981');
    r(a,-height,6,4,'#d5d8b8');
  }
  r(15,-103,252,99,'#334f43');r(20,-98,242,91,'#204234');
  // Curved ribs frame an illuminated sign and broad panes of studio glass.
  r(65,-136,155,39,'#182f29');r(69,-132,147,31,'#e5e2c4');
  if(logo?.complete&&logo.naturalWidth)c.drawImage(logo,Math.round(x+100),ground-128,86,18);
  c.fillStyle='#f2e7c5';c.font='600 17px Barlow,sans-serif';c.textAlign='center';c.fillText('ULTRADOME',Math.round(x+142),ground-77);
  r(27,-62,61,45,'#598074');r(196,-62,57,45,'#598074');
  [32,52,72,201,221,241].forEach(a=>r(a,-59,2,38,'#9caf94'));r(29,-57,54,3,'#93aea0');r(198,-57,52,3,'#93aea0');
  r(102,-66,81,62,'#9d6b42');r(110,-60,65,56,'#172e29');r(140,-60,3,56,'#ba945a');r(129,-32,3,12,'#dec17c');r(151,-32,3,12,'#dec17c');
  r(98,-8,87,4,'#c7b181');r(93,-4,97,4,'#b6a47c');
  [24,93,190,256].forEach(a=>{r(a,-77,4,12,'#d2b666');r(a-3,-80,10,4,'#f9ebbc');});
  r(277,-173,4,92,'#627662');r(277,-174,35,3,'#c7d3bb');r(300,-170,3,13,'#94a891');
  gong(c,x+310,ground-4,0,.55);
}
function hollywood(c,x){
  c.save();c.translate(Math.round(x),198);c.transform(1,-.035,.06,1,0,0);
  c.font='600 21px Barlow,sans-serif';c.textAlign='left';
  c.fillStyle='#7d896b';c.fillText('HOLLYWOOD',2,2);c.fillStyle='#fcf8dd';c.fillText('HOLLYWOOD',0,0);
  c.restore();
}
function lucyBlimp(c,x,time,logo,altitude){
  c.save();c.translate(Math.round(x),altitude+Math.round(Math.sin(time*.35)*2));
  c.scale(.58,.58);c.globalAlpha*=.78;
  const r=(a,b,w,h,color)=>rect(c,a,b,w,h,color);
  // Stepped fins, a shaded envelope and a suspended cabin keep the airship pixelated.
  r(18,-10,8,24,'#669c8b');r(10,-6,8,24,'#8fc8b3');r(26,-6,8,24,'#b1dec9');
  r(-20,28,42,8,'#6ba08c');r(-16,24,34,4,'#97c9af');r(-24,36,43,4,'#4e8475');
  r(16,56,8,27,'#659884');r(8,64,8,15,'#9ac9ae');
  const rows=[[56,0,144],[36,4,184],[24,8,208],[16,12,224],[8,16,236],[4,20,244],[0,24,252],[0,28,256],[0,32,256],[0,36,256],[0,40,256],[0,44,252],[4,48,244],[8,52,236],[16,56,224],[24,60,208],[36,64,184],[56,68,144]];
  for(const [a,b,w] of rows)r(a,b,w,4,b<12?'#f7f8e5':b<48?'#e4ecd8':b<60?'#bfd4bd':'#95b8a1');
  r(42,8,165,3,'#fffde8');r(27,16,12,3,'#f8fae9');r(221,24,10,24,'#d5e1ca');
  // Lucy's mint package color, actual wordmark and a small pouch-can illustration.
  r(50,14,149,4,'#08ef9b');r(42,18,166,36,'#08ef9b');r(50,54,149,4,'#06cf87');
  r(58,20,114,34,'#fafbf0');
  if(logo?.complete&&logo.naturalWidth)c.drawImage(logo,65,20,100,100*logo.naturalHeight/logo.naturalWidth);
  r(180,23,17,3,'#fcfff0');r(175,26,27,20,'#fcfff0');r(180,46,17,3,'#b3c4af');
  r(179,28,19,12,'#06d88b');r(181,31,15,6,'#f9fff0');r(181,43,15,2,'#a0b7a1');
  if(logo?.complete&&logo.naturalWidth)c.drawImage(logo,182,31,13,13*logo.naturalHeight/logo.naturalWidth);
  r(100,71,2,7,'#759481');r(143,70,2,8,'#759481');
  r(96,78,56,4,'#4b7264');r(101,82,49,10,'#648774');r(108,92,34,3,'#48685b');
  [105,119,133].forEach(a=>{r(a,82,10,5,'#244b45');r(a,82,10,1,'#bfd4bd');});
  r(151,82,7,2,'#5a7f6e');r(157,77,2,12,'#4e7467');
  c.restore();
}
export function drawWorld(c,game,width,{landscape,logos,tbpn,lucy},time){
  const d=game.distance;
  rect(c,0,0,width,420,'#f4efcf');
  if(landscape?.complete&&landscape.naturalWidth){
    const tile=1440, height=tile*landscape.naturalHeight/landscape.naturalWidth;
    for(const {id,x} of visibleCopies(d,.075,tile,0,tile,width)){
      c.save();c.globalAlpha=.68;c.translate(Math.round(x),0);if(Math.abs(id)%2){c.translate(tile,0);c.scale(-1,1);}
      c.drawImage(landscape,0,292-height,tile,height);c.restore();
    }
  }
  // A small, hazy airship drifts high above the hills, behind the nearer scenery.
  // Its scaled tail is included in the bounds, so wrapping stays offscreen.
  for(const {x} of visibleCopies(d*.03+time*1.4,1,3600,286,163,width))lucyBlimp(c,x+14,time,lucy,width<=576?145:68);
  for(const {x} of visibleCopies(d,.075,2880,1250,135,width))hollywood(c,x);
  rect(c,0,285,width,46,'#bbc49a');
  for(const {x} of visibleCopies(d,.14,3400,860,300,width))dataCenter(c,x,296);
  // Nearer venues, then roadside billboards, palms and finally gameplay.
  for(const {x} of visibleCopies(d,.28,2500,580,345,width))ultradome(c,x,314,tbpn);
  for(const {x,id} of visibleCopies(d,.48,1450,1110,215,width)){
    const brand=BILLBOARD_BRANDS[((id%BILLBOARD_BRANDS.length)+BILLBOARD_BRANDS.length)%BILLBOARD_BRANDS.length];
    billboard(c,x,306,brand,logos);
  }
  for(const {x,id} of visibleCopies(d,.58,540,360,95,width))palm(c,x+43,324,105+(Math.abs(id)%3)*18);
  // A single sandy bridle trail; a ragged grass edge gives it a natural boundary.
  rect(c,0,329,width,91,'#ded0ac');
  for(const {x,id} of visibleCopies(d,.58,43,0,45,width)){
    rect(c,x,327,29,5,'#a4b084');rect(c,x+10,329,12,5,'#a4b084');
    if(Math.abs(id)%3===0){rect(c,x+30,325,2,5,'#8d9e71');rect(c,x+33,326,2,4,'#8d9e71');}
  }
  // Fine, sparse grit slides at gameplay speed beneath the hooves.
  for(const {x,id} of visibleCopies(d,1,83,0,45,width)){
    const n=Math.abs(id);rect(c,x,354+(n%4)*8,5,2,'#c1b18d');rect(c,x+34,337+(n%3)*6,2,2,'#baa986');
    rect(c,x+19,393+(n%3)*7,3,1,'#cbbc99');
  }
}
