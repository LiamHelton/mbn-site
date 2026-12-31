'use strict';
const rooms=window.ROOMS,stage=document.getElementById('stage'),canvas=document.getElementById('world'),ctx=canvas.getContext('2d'),labels=document.getElementById('labels'),list=document.getElementById('roomList'),base='https://mbnwisdom.com',byId=id=>document.getElementById(id);
let selected=rooms[0],width=0,height=0,angle=-0.18,tilt=.96,zoom=1,frame=0,scale=1,faces=[],ground=[],pinById={},roomById={},stars=[],focusX=0,focusZ=0,focused=false,dawn=false,animStart=0,routeStart=0,anim=null;const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
for(let i=0;i<115;i++){let r=n=>((Math.sin(n*928.371)*43758.5453)%1+1)%1;stars.push([r(i+18),r(i+128),.25+r(i+232)*1.3,.13+r(i+589)*.26])}
function tint(c,m){let n=parseInt(c.slice(1),16);return 'rgb('+[n>>16,(n>>8)&255,n&255].map(v=>Math.min(255,Math.round(v*m))).join(',')+')'}
function face(v,c,stroke='#29384d',layer=faces){layer.push({v,c,stroke})}
function box(x,y,z,w,h,d,c,rot=0,layer=faces){
let p=(a,b,k)=>[x+a*Math.cos(rot)-k*Math.sin(rot),y+b,z+a*Math.sin(rot)+k*Math.cos(rot)],a=p(-w/2,0,-d/2),b=p(w/2,0,-d/2),e=p(w/2,0,d/2),f=p(-w/2,0,d/2),A=p(-w/2,h,-d/2),B=p(w/2,h,-d/2),E=p(w/2,h,d/2),F=p(-w/2,h,d/2);
face([a,b,B,A],tint(c,.70),'#172d3c',layer);face([b,e,E,B],tint(c,.83),'#172d3c',layer);face([e,f,F,E],tint(c,.98),'#172d3c',layer);face([f,a,A,F],tint(c,.61),'#172d3c',layer);face([A,B,E,F],tint(c,1.15),'#5f7988',layer)
}
function cylinder(x,z,y,h,r1,r2,c,n=18,layer=faces){const rings=[r1,r2].map((r,j)=>Array.from({length:n},(_,i)=>[x+r*Math.cos(i*2*Math.PI/n),y+(j?h:0),z+r*Math.sin(i*2*Math.PI/n)]));for(let i=0;i<n;i++){let j=(i+1)%n,s=.72+.24*Math.max(0,Math.sin(i*2*Math.PI/n+.8));face([rings[0][i],rings[0][j],rings[1][j],rings[1][i]],tint(c,s),'#284052',layer)}face(rings[1],tint(c,1.12),'#456278',layer)}
function dome(x,z,y,r,h,c){let last=null,n=20;for(let k=0;k<=5;k++){let a=k*Math.PI/10,rr=Math.cos(a)*r,ring=Array.from({length:n},(_,i)=>[x+rr*Math.cos(i*2*Math.PI/n),y+Math.sin(a)*h,z+rr*Math.sin(i*2*Math.PI/n)]);if(last)for(let i=0;i<n;i++){let j=(i+1)%n,m=.76+.26*Math.max(0,Math.sin(i*2*Math.PI/n+.9))+.07*k/5;face([last[i],last[j],ring[j],ring[i]],tint(c,m),'#445564')}last=ring}}
function road(a,b,w,c){let dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),ox=-dz/len*w/2,oz=dx/len*w/2;face([[a[0]+ox,.13,a[1]+oz],[b[0]+ox,.13,b[1]+oz],[b[0]-ox,.13,b[1]-oz],[a[0]-ox,.13,a[1]-oz]],c,'#344e61',ground)}
function ring(r,w,col){for(let i=0;i<80;i++){let a=i*Math.PI/40,b=(i+1)*Math.PI/40;face([[Math.cos(a)*(r-w/2),.16,Math.sin(a)*(r-w/2)],[Math.cos(a)*(r+w/2),.16,Math.sin(a)*(r+w/2)],[Math.cos(b)*(r+w/2),.16,Math.sin(b)*(r+w/2)],[Math.cos(b)*(r-w/2),.16,Math.sin(b)*(r-w/2)]],col,'#567080',ground)}}
cylinder(0,0,-7,2,75,81,'#122c42',56,ground);cylinder(0,0,-5,5,81,86,'#385c76',56,ground);
ring(71,1.8,'#a9c2bc');ring(62,4.1,'#6f8f9d');ring(27,2.0,'#c6b88b');ring(22,2.3,'#d7c293');
for(const r of rooms){if(r.id!=='compass')road([0,0],[r.x,r.z],4.2,'#819d9e')}
for(let i=0;i<48;i++){let a=i*Math.PI/24,rx=Math.cos(a)*77,rz=Math.sin(a)*77;box(rx,0,rz,.55,2.3,.55,'#798797');cylinder(rx,rz,2.3,.9,.48,.48,'#f0cc88',7)}
for(const room of rooms){
const {x,z,color:c,kind}=room;
cylinder(x,z,0,1,14,14,'#465e70',24);cylinder(x,z,1,1,12,12,'#708398',24);
if(kind==='sanctum'){
cylinder(x,z,2,2,11,11,'#9c8958',24);cylinder(x,z,4,2,9.8,9.8,'#a68c58',24);
for(let i=0;i<10;i++){let a=i*Math.PI/5; cylinder(x+Math.cos(a)*8.4,z+Math.sin(a)*8.4,6,12,.6,.65,'#d5b883',8)}
cylinder(x,z,18,1.5,10.3,9.3,c,24);dome(x,z,19.5,8.7,9,'#c5ab69');cylinder(x,z,28.5,5,.8,0.12,'#fff0a9',8);room.anchor=34
}else if(kind==='library'){
box(x,2,z,21,12,13,'#d0ad76');box(x,14,z,22,1.7,14,'#e1c28a');
for(let i=-8;i<=8;i+=4){box(x+i,2,z+7,.75,10,.8,'#ead29f');for(let y=5;y<=10;y+=4)box(x+i, y,z+6.6,2.3,2.2,.3,'#6e9bb2')}
cylinder(x,z,15.7,5,10,0,'#b19a71',4);room.anchor=25
}else if(kind==='dome'){
cylinder(x,z,2,4,11,11,'#647b8d',24);dome(x,z,6,11,13,c);
for(let i=0;i<12;i++){let a=i*Math.PI/6;box(x+Math.cos(a)*10,2,z+Math.sin(a)*10,.85,4,.85,'#d1c5a8')}
box(x,2,z+10.5,4.4,6,.8,'#e9c995');box(x,2,z+11,3.2,4.8,.3,'#475566');room.anchor=24
}else if(kind==='theatre'){
box(x,2,z,21,11,15,'#7284bd');box(x,13,z,22,2,16,'#b2b6e4');box(x,15,z,18,2,11,'#647aa6');
for(let i=-8;i<=8;i+=4){box(x+i,3,z+7.7,2.6,7,.45,'#253b61');box(x+i,4,z+8,2.2,.55,.3,'#e9c995');}box(x,3,z+8.1,3.5,5,.4,'#e6bf83');room.anchor=22
}else if(kind==='towers'){
for(let j of [-5,5]){box(x+j,2,z,8,16,9,c);box(x+j,18,z,9,1.6,10,'#c4d8e5');cylinder(x+j,z,19.6,6,5.8,.5,'#80a7ce',4);for(let y of [5,9,13])box(x+j,y,z+4.6,4,1.5,.4,'#e3d1a3')}
box(x,10,z,15,.8,3,'#d2c1a2');room.anchor=29
}else if(kind==='spire'){
cylinder(x,z,2,3,12,10,'#7a759d',12);cylinder(x,z,5,14,9,6,'#aa96c4',8);cylinder(x,z,19,10,6,.45,'#cfb5e5',8);cylinder(x,z,29,3,.6,0.05,'#f6df9b',8);room.anchor=35
}else if(kind==='observatory'){
// A distinct observatory: a midnight-blue drum, brass bands, a split dome and a rising optical instrument.
cylinder(x,z,2,1.3,11.7,11.7,'#d4b278',24);
cylinder(x,z,3.3,5.5,10.8,10.8,'#386986',24);
cylinder(x,z,8.8,1.1,11.2,11.2,'#f3c87d',24);
dome(x,z,9.9,10.4,9.3,'#5f94ab');
for(let i=0;i<10;i++){let a=i*Math.PI/5;box(x+Math.cos(a)*10.5,4,z+Math.sin(a)*10.5,.9,3,.9,'#f0c477',a)}
// A golden optical crown rising above the dome, with a bright star at its tip.
cylinder(x,z,18,1.6,4.5,4.1,'#dfb778',20);
cylinder(x,z,19.6,5.5,3.2,2.8,'#2d5873',16);
cylinder(x,z,25.1,1.3,4.2,3.8,'#ffd68d',20);
cylinder(x,z,26.4,.7,2.9,2.9,'#d8f7ee',20);
cylinder(x,z,27.1,2.2,.8,0.1,'#fff3cb',8);room.anchor=34
}else if(kind==='obelisk'){
cylinder(x,z,2,2,10,8,'#a1a09a',8);cylinder(x,z,4,18,3.4,2.2,'#e3ca89',4);cylinder(x,z,22,4,2.2,0,'#ffeeab',4);room.anchor=29
}else{
for(let i=0;i<8;i++){let a=i*Math.PI/4;cylinder(x+Math.cos(a)*8,z+Math.sin(a)*8,2,10,.65,.65,'#e1cbb4',8)}
cylinder(x,z,12,1.5,10,10,'#b9a7d6',16);dome(x,z,13.5,10,7,c);room.anchor=24
}}
function project(p){let xx=p[0]-focusX,zz=p[2]-focusZ,px=xx*Math.cos(angle)-zz*Math.sin(angle),pz=xx*Math.sin(angle)+zz*Math.cos(angle);return [width/2+px*scale,height*.54+(pz*Math.sin(tilt)-p[1]*Math.cos(tilt))*scale,pz*Math.cos(tilt)+p[1]*Math.sin(tilt)]}
function drawFace(f){let vs=f.v.map(project);ctx.beginPath();for(let i=0;i<vs.length;i++){if(i===0)ctx.moveTo(vs[i][0],vs[i][1]);else ctx.lineTo(vs[i][0],vs[i][1])}ctx.closePath();ctx.fillStyle=f.c;ctx.fill();if(f.stroke){ctx.strokeStyle=f.stroke;ctx.lineWidth=.55;ctx.stroke()}}
function depth(f){return f.v.reduce((s,v)=>s+project(v)[2],0)/f.v.length}
function glow(x,y,r,color){let g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(.32,color.replace(/,[^,]+\)$/,',.16)'));g.addColorStop(1,'rgba(255,218,134,0)');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)}
function projectedLine(points,color,width,blur=0){ctx.save();ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round';if(blur){ctx.shadowBlur=blur;ctx.shadowColor=color}ctx.beginPath();points.forEach((p,i)=>{let q=project(p);if(i)ctx.lineTo(q[0],q[1]);else ctx.moveTo(q[0],q[1])});ctx.stroke();ctx.restore()}
function circleWorld(x,z,r,y,n=60){return Array.from({length:n+1},(_,i)=>{let a=i*2*Math.PI/n;return [x+Math.cos(a)*r,y,z+Math.sin(a)*r]})}
// Cosmic halo is subtle at rest; selecting the observatory releases one smooth expanding starburst.
function observatoryEffect(){
  const r=rooms.find(room=>room.id==='observatory');if(!r)return;
  const active=selected===r, p=project([r.x,23,r.z]), unit=Math.max(1,scale);
  glow(p[0],p[1],(active?21:14)*unit,active?'rgba(244,203,128,.47)':'rgba(133,220,232,.23)');
  // These tilted three-dimensional orbital loops remain recognizable as the map rotates.
  for(let j=0;j<2;j++){
    let a=j*Math.PI/2+.55;
    let points=Array.from({length:65},(_,i)=>{
      let t=i*Math.PI/32,R=12.8+j*1.8;
      return [r.x+R*Math.cos(t)*Math.cos(a)-R*.58*Math.sin(t)*Math.sin(a),22+R*.52*Math.sin(t),r.z+R*Math.cos(t)*Math.sin(a)+R*.58*Math.sin(t)*Math.cos(a)]
    });
    projectedLine(points,j?'rgba(132,229,229,.65)':'rgba(255,216,145,.77)',active?1.65:1.1,active?7:3);
  }
  if(!active||reduced)return;
  const age=Math.min(1,Math.max(0,(performance.now()-routeStart)/1500));if(age>=1)return;
  const t=1-Math.pow(1-age,3),fade=Math.pow(1-age,1.45);
  // Expanding wave travels smoothly; no flicker or rapid flashing.
  for(let j=0;j<2;j++)projectedLine(circleWorld(r.x,r.z,9+t*(22+j*7),2.3+j*.18,64),'rgba(255,218,148,'+(fade*(.52-j*.12))+')',1.4,6);
  for(let i=0;i<20;i++){
    const a=i*Math.PI*2/20, d=4+(12+(i%5)*2.5)*t;
    const x=r.x+Math.cos(a)*d,z=r.z+Math.sin(a)*d,y=22+(5+(i%3)*2)*t;
    const q=project([x,y,z]),tail=project([r.x+Math.cos(a)*Math.max(2,d-3),y-1.5,r.z+Math.sin(a)*Math.max(2,d-3)]);
    ctx.save();ctx.strokeStyle='rgba('+(i%2?'148,232,233':'255,221,158')+','+(fade*.83)+')';ctx.lineWidth=1.25;ctx.beginPath();ctx.moveTo(tail[0],tail[1]);ctx.lineTo(q[0],q[1]);ctx.stroke();
    ctx.fillStyle='rgba(255,240,198,'+fade+')';ctx.beginPath();ctx.arc(q[0],q[1],Math.max(.75,1.5*unit),0,2*Math.PI);ctx.fill();ctx.restore();
  }
}
function render(){
const dpr=Math.min(devicePixelRatio||1,2);ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,width,height);
for(let [x,y,r,a] of stars){ctx.fillStyle='rgba(230,220,196,'+a+')';ctx.beginPath();ctx.arc(x*width,y*height,r,0,Math.PI*2);ctx.fill()}
scale=Math.min(width/184,height/164)*zoom;
// Astral orbit rings and luminous ground. Selected doorway becomes a path of gold.
let m=project([0,-6,0]);glow(m[0],m[1],100*scale,'rgba(137,202,231,.22)');
for(let i=0;i<2;i++)projectedLine(circleWorld(0,0,91+i*5,-5),i?'rgba(173,219,230,.19)':'rgba(244,218,155,.30)',1.3,6);
ground.forEach(drawFace);
for(const r of rooms){let p=project([r.x,2.1,r.z]);glow(p[0],p[1],18*scale,r===selected?'rgba(255,220,140,.78)':'rgba(139,215,218,.24)');projectedLine(circleWorld(r.x,r.z,14.4,2.2,36),r===selected?'#ffe0a4':'rgba(169,224,231,.46)',r===selected?2.25:1.1,r===selected?14:5)}
if(selected.id!=='compass'){
let a=[0,.5,0],b=[selected.x,.5,selected.z];projectedLine([a,b],'rgba(255,220,130,.38)',7,11);projectedLine([a,b],'#fce0a4',2,7);
let age=Math.max(0,Math.min(1,(performance.now()-routeStart)/1600));let head=reduced?1:age;for(let j=0;j<5;j++){let t=Math.max(0,head-j*.05);let p=project([b[0]*t,1.2,b[2]*t]);glow(p[0],p[1],7*scale,'rgba(255,232,168,.7)');ctx.beginPath();ctx.fillStyle='#fff8d9';ctx.arc(p[0],p[1],1.6,0,Math.PI*2);ctx.fill()}}

let pinPoints=rooms.map(r=>{const p=project([r.x,r.anchor,r.z]),b=pinById[r.id];b.style.display=focused&&r!==selected&&(p[0]<10||p[0]>width-10||p[1]<10||p[1]>height-10)?'none':'';return {r,p,b,x:p[0],y:p[1]-13,w:b.offsetWidth,h:b.offsetHeight}}).filter(x=>x.w>0&&x.h>0)
faces.slice().sort((a,b)=>depth(a)-depth(b)).forEach(drawFace);observatoryEffect();
let beacon=project([selected.x,selected.anchor-6,selected.z]);glow(beacon[0],beacon[1],13*scale,'rgba(255,221,148,.42)');
const cl=(v,min,max)=>Math.min(max,Math.max(min,v));for(let k=0;k<18;k++){for(let i=0;i<pinPoints.length;i++){let a=pinPoints[i];for(let j=i+1;j<pinPoints.length;j++){let b=pinPoints[j],dx=b.x-a.x,dy=b.y-a.y,xOverlap=(a.w+b.w)/2+4-Math.abs(dx),yOverlap=(a.h+b.h)/2+5-Math.abs(dy);if(xOverlap>0&&yOverlap>0){if(yOverlap<xOverlap){let n=(dy>=0?1:-1)*(yOverlap/2+.5);a.y-=n;b.y+=n}else{let n=(dx>=0?1:-1)*(xOverlap/2+.5);a.x-=n;b.x+=n}}}a.x=cl(a.x,a.w/2+4,width-a.w/2-4);a.y=cl(a.y,a.h/2+4,height-a.h/2-4)}}
pinPoints.forEach(({b,p,x,y,r,h})=>{ctx.strokeStyle=r.id===selected.id?'#ffe2a2':'#a3adbd88';ctx.lineWidth=r.id===selected.id?1.8:1;ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(x,y+h/2);ctx.stroke();b.style.left=x+'px';b.style.top=y+'px';b.style.zIndex=r.id===selected.id?'20':String(Math.round(p[2]+90));});
}
function resize(){width=stage.clientWidth;height=stage.clientHeight;let d=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(width*d);canvas.height=Math.round(height*d);render()}
function choose(room,scroll=false){selected=room;routeStart=performance.now();byId('discoverToday').setAttribute('aria-pressed',String(room.id==='observatory'));if(focused)fly(room);byId('roomTitle').textContent=room.title;byId('roomStatus').textContent=room.label;byId('roomDesc').textContent=room.desc;let links=byId('roomLinks');links.replaceChildren();room.links.forEach(([name,url])=>{let a=document.createElement('a');a.href=url.startsWith('/')?base+url:url;a.textContent=name;links.appendChild(a)});rooms.forEach(r=>{pinById[r.id].classList.toggle('selected',r===room);roomById[r.id].classList.toggle('selected',r===room);pinById[r.id].setAttribute('aria-pressed',String(r===room));roomById[r.id].setAttribute('aria-pressed',String(r===room))});render();if(!reduced)paint();if(scroll&&innerWidth<=850)byId('panel').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}
rooms.forEach(r=>{let p=document.createElement('button');p.className='pin '+r.state+(r.id==='observatory'?' observatory-pin':'');p.dataset.roomId=r.id;p.type='button';p.textContent=r.short;p.setAttribute('aria-label','Explore '+r.title);if(r.id==='compass'||r.state==='future'){let e=document.createElement('em');e.textContent=r.id==='compass'?'START HERE':'UNDER REVIEW';p.appendChild(e)}labels.appendChild(p);pinById[r.id]=p;p.addEventListener('click',()=>choose(r,true));
let b=document.createElement('button');b.className='room-button'+(r.id==='observatory'?' observatory-directory':'');b.dataset.roomId=r.id;b.type='button';let sw=document.createElement('span');sw.className='swatch';sw.style.backgroundColor=r.color;sw.setAttribute('aria-hidden','true');b.appendChild(sw);let t=document.createElement('span'),s=document.createElement('b'),sm=document.createElement('small');s.textContent=r.title;sm.textContent=r.label;t.append(s,sm);b.append(t);list.appendChild(b);roomById[r.id]=b;b.onclick=()=>choose(r,true)})
const pointers=new Map();let last=null;stage.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;stage.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);last=null});stage.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId))return;let old=pointers.get(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);if(pointers.size===1){angle+=(e.clientX-old[0])*.008;tilt=Math.max(.45,Math.min(1.53,tilt+(e.clientY-old[1])*.005))}else{let a=[...pointers.values()],distance=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);if(last)zoom=Math.max(.72,Math.min(1.8,zoom*distance/last));last=distance}paint()});function end(e){pointers.delete(e.pointerId);last=null}stage.addEventListener('pointerup',end);stage.addEventListener('pointercancel',end);function fly(room){focused=true;byId('focusRoom').textContent='Return to the whole world';const t={x:room.x,z:room.z,zoom:1.48,tilt:.83};moveCamera(t)}
function moveCamera(t){if(reduced){focusX=t.x;focusZ=t.z;zoom=t.zoom;tilt=t.tilt;render();return}anim={from:[focusX,focusZ,zoom,tilt],to:[t.x,t.z,t.zoom,t.tilt]};animStart=performance.now();paint()}
function whole(){focused=false;byId('focusRoom').textContent='Fly to this chamber';moveCamera({x:0,z:0,zoom:1,tilt:.96})}
function paint(){if(!frame)frame=requestAnimationFrame(now=>{frame=0;if(anim){let u=Math.min(1,(now-animStart)/900),e=u*u*(3-2*u);[focusX,focusZ,zoom,tilt]=anim.from.map((x,i)=>x+(anim.to[i]-x)*e);if(u>=1)anim=null}render();if(anim||(!reduced&&performance.now()-routeStart<1650))paint()})}
stage.addEventListener('wheel',e=>{if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault();zoom=Math.max(.72,Math.min(1.8,zoom-e.deltaY*.002));paint()},{passive:false});
byId('left').onclick=()=>{angle-=Math.PI/7;paint()};byId('right').onclick=()=>{angle+=Math.PI/7;paint()};byId('minus').onclick=()=>{zoom=Math.max(.72,zoom-.15);paint()};byId('plus').onclick=()=>{zoom=Math.min(1.8,zoom+.15);paint()};byId('overhead').onclick=()=>{tilt=1.52;paint()};byId('reset').onclick=()=>{angle=-.18;whole()};
byId('focusRoom').onclick=()=>{if(focused)whole();else fly(selected);if(innerWidth<=850)stage.scrollIntoView({block:'center',behavior:reduced?'auto':'smooth'})};
byId('discoverToday').onclick=()=>choose(rooms.find(r=>r.id==='observatory'),true);
byId('nextRoom').onclick=()=>{let i=rooms.indexOf(selected);choose(rooms[(i+1)%rooms.length],false)};
byId('dawn').onclick=()=>{dawn=!dawn;document.querySelector('.mapbox').classList.toggle('dawn',dawn);byId('dawn').setAttribute('aria-pressed',String(dawn));byId('dawn').textContent=dawn?'Starlight':'Dawn';paint()};
new ResizeObserver(resize).observe(stage);resize();choose(rooms[0]);
