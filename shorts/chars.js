// 2D rigs drawn to canvas. Units px, origin at feet, y up is negative.
const INK='#2a1526', R=2;
export const CW=1100, CH=1300, OX=550, OY=1230;
const lerp=(a,b,t)=>a+(b-a)*t;
function ik(ax,ay,bx,by,l1,l2,bend){let dx=bx-ax,dy=by-ay,d=Math.hypot(dx,dy)||1;const m=(l1+l2)*.995;if(d>m){bx=ax+dx*m/d;by=ay+dy*m/d;dx=bx-ax;dy=by-ay;d=m}
 const a=Math.acos(Math.max(-1,Math.min(1,(l1*l1+d*d-l2*l2)/(2*l1*d)))),b=Math.atan2(dy,dx)+a*bend;return[ax+Math.cos(b)*l1,ay+Math.sin(b)*l1,bx,by]}
function limb(c,ax,ay,k,w,col){c.lineCap='round';c.lineJoin='round';for(const[W,C]of[[w+18,INK],[w,col]]){c.strokeStyle=C;c.lineWidth=W;c.beginPath();c.moveTo(ax,ay);c.quadraticCurveTo(k[0],k[1],(k[0]+k[2])/2*.35+k[2]*.65,(k[1]+k[3])/2*.35+k[3]*.65);c.lineTo(k[2],k[3]);c.stroke()}}
function blob(c,f,fill,lw=11){c.beginPath();f(c);c.fillStyle=fill;c.fill();if(lw){c.lineWidth=lw;c.strokeStyle=INK;c.lineJoin='round';c.stroke()}}
function hand(c,x,y,col,a=0,point=false){c.save();c.translate(x,y);c.rotate(a);
 if(point){c.lineCap='round';for(const[w,q]of[[30,INK],[15,col]]){c.strokeStyle=q;c.lineWidth=w;c.beginPath();c.moveTo(10,0);c.lineTo(58,0);c.stroke()}}
 blob(c,c=>c.ellipse(0,0,29,26,0,0,7),col,9);c.beginPath();c.lineWidth=6;c.moveTo(4,-8);c.lineTo(18,-9);c.moveTo(4,4);c.lineTo(18,4);c.stroke();c.restore()}
function shoe(c,x,y,dir,rot,col,spat){c.save();c.translate(x,y);c.rotate(rot);blob(c,c=>{c.moveTo(-22,-30);c.lineTo(20,-30);c.quadraticCurveTo(26,-18,60*1,-14);c.quadraticCurveTo(72,0,56,2);c.lineTo(-22,2);c.closePath()},col,9);if(spat){blob(c,c=>{c.moveTo(-20,-34);c.lineTo(18,-34);c.lineTo(28,-14);c.lineTo(-20,-12);c.closePath()},spat,7)}c.restore()}
function eye(c,x,y,p,s=1){const o=p.open??1;c.save();c.translate(x,y);
 if(p.wink||o<.15){c.lineWidth=11;c.strokeStyle=INK;c.lineCap='round';c.beginPath();c.arc(0,10,22*s,Math.PI*1.15,Math.PI*1.85);c.stroke()}
 else{blob(c,c=>c.ellipse(0,0,25*s,31*s*o,0,0,7),'#fffdf6',7);c.fillStyle=INK;c.beginPath();c.ellipse((p.gx||0)*11,(p.gy||0)*12,12*s,15*s*Math.min(1,o),0,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc((p.gx||0)*11+4,(p.gy||0)*12-6,4.5,0,7);c.fill()}c.restore()}
function mouth(c,x,y,o,w){ // o open 0..1
 if(o<.08){c.lineWidth=10;c.strokeStyle=INK;c.lineCap='round';c.beginPath();c.moveTo(x-w,y-6);c.quadraticCurveTo(x,y+26,x+w,y-12);c.stroke();return}
 c.save();blob(c,c=>{c.moveTo(x-w,y-8);c.quadraticCurveTo(x,y+4,x+w,y-12);c.quadraticCurveTo(x+w*.8,y+30+60*o,x,y+26+58*o);c.quadraticCurveTo(x-w*.8,y+26+50*o,x-w,y-8);c.closePath()},'#5b1426',9);c.clip();c.fillStyle='#fffaf0';c.fillRect(x-w,y-20,2*w,28+10*o);c.fillStyle='#e8646a';c.beginPath();c.ellipse(x,y+36+62*o,w*.6,26,0,0,7);c.fill();c.restore()}
function shade(c,x0,x1,dark){const g=c.createLinearGradient(x0,0,x1,0);g.addColorStop(0,'rgba(255,225,170,.28)');g.addColorStop(.35,'rgba(255,225,170,0)');g.addColorStop(.6,'rgba(50,15,70,0)');g.addColorStop(1,`rgba(50,15,70,${dark})`);return g}
export function begin(c){c.setTransform(R,0,0,R,0,0);c.clearRect(0,0,CW,CH);c.translate(OX,OY)}
export function mk(){const e=document.createElement('canvas');e.width=CW*R;e.height=CH*R;return e}

// p: x-lean, bob, look(-1..1), tilt, hL/hR [x,y] hand targets, fL/fR [x,y,rot], mouth, brow, eyes, prop callbacks
export function count(c,p){begin(c);const b=p.bob||0,look=p.look||0;
 const hip=-330+b,sh=-600+b,lx=(p.lean||0);
 c.save();
 const fL=p.fL||[-62,0,0],fR=p.fR||[52,0,0];
 for(const[f,hx,bd]of[[fL,-38,p.kL??-1],[fR,38,p.kR??-1]]){const k=ik(hx,hip,f[0],f[1]-26,165,165,bd);limb(c,hx,hip,k,40,'#3a3350');shoe(c,f[0],f[1],1,f[2]||0,'#241a2c','#efe6d3')}
 const top=(x,y)=>[x+lx*(-(y-hip))/300,y];
 const [sx]=top(0,sh);
 const back=p.backL?'L':'';
 const arm=(s)=>{const h=s=='L'?p.hL||[-170,-350+b]:p.hR||[170,-350+b];const ax=sx+(s=='L'?-92:92),k=ik(ax,sh+30,h[0],h[1],165,165,s=='L'?(p.bL??1):(p.bR??-1));limb(c,ax,sh+30,k,50,'#6d2c5e');
  const a=Math.atan2(k[3]-k[1],k[2]-k[0]);if(s=='L'&&p.propL)p.propL(c,k[2],k[3],a);if(s=='R'&&p.propR)p.propR(c,k[2],k[3],a);
  c.save();c.translate(k[2]-Math.cos(a)*30,k[3]-Math.sin(a)*30);c.rotate(a);blob(c,c=>c.roundRect(-12,-30,22,60,6),'#fff6e2',7);c.restore();hand(c,k[2],k[3],'#f0e7d6',a,s=='L'?p.ptL:p.ptR)};
 if(back)arm('L');
 // coat
 const coat=c=>{c.moveTo(sx-88,sh);c.quadraticCurveTo(sx,sh-46,sx+88,sh);c.quadraticCurveTo(sx+122,sh+90,96+lx*.3,hip-60);c.quadraticCurveTo(120,hip+40,150-(p.flap||0)*.3,hip+118);c.quadraticCurveTo(70,hip+140,14,hip+104);c.lineTo(0,hip+40);c.lineTo(-14,hip+104);c.quadraticCurveTo(-70,hip+140,-150-(p.flap||0),hip+118-(p.flap||0)*.6);c.quadraticCurveTo(-120,hip+40,-96+lx*.3,hip-60);c.quadraticCurveTo(sx-122,sh+90,sx-88,sh);c.closePath()};
 blob(c,coat,'#7d336b',13);c.save();c.beginPath();coat(c);c.clip();c.fillStyle=shade(c,-150,150,.42);c.fillRect(-300,-800,600,800);
 c.strokeStyle='rgba(255,190,220,.16)';c.lineWidth=3;for(let i=-9;i<10;i++){c.beginPath();c.moveTo(sx+i*19,sh-50);c.lineTo(i*26,hip+150);c.stroke()}c.restore();
 // shirt, lapels, tie
 blob(c,c=>{c.moveTo(sx-34,sh-20);c.lineTo(sx+34,sh-20);c.lineTo(sx*.5+4,sh+170);c.closePath()},'#fff6e2',7);
 blob(c,c=>{c.moveTo(sx-10,sh+6);c.lineTo(sx+12,sh+6);c.lineTo(sx+17,sh+100);c.lineTo(sx*.7+3,sh+132);c.lineTo(sx-13,sh+100);c.closePath()},'#e2a52b',6);
 blob(c,c=>{c.moveTo(sx-38,sh-24);c.lineTo(sx-80,sh+34);c.lineTo(sx-52,sh+56);c.lineTo(sx*.5,sh+186);c.closePath()},'#5f2551',8);
 blob(c,c=>{c.moveTo(sx+38,sh-24);c.lineTo(sx+80,sh+34);c.lineTo(sx+52,sh+56);c.lineTo(sx*.5+4,sh+186);c.closePath()},'#5f2551',8);
 for(const y of[205,250])blob(c,c=>c.arc(sx*.3+24,sh+y-14,9,0,7),'#e2a52b',5);
 blob(c,c=>{c.moveTo(sx+44,sh+74);c.lineTo(sx+84,sh+64);c.lineTo(sx+80,sh+90);c.closePath()},'#ff6a4d',5);
 // head: tall rounded "thumb"
 c.save();c.translate(sx+lx*.12,sh-6);c.rotate((p.tilt||0));const sq=1+(p.sq||0);c.scale(1/sq,sq);
 const L=look*26,skin='#f6c9a0';
 blob(c,c=>c.roundRect(-34,-40,68,50,14),'#e3ab80',9);
 blob(c,c=>c.ellipse(-112+L*.3,-150,22,32,0,0,7),skin,10);blob(c,c=>c.ellipse(112+L*.3,-150,22,32,0,0,7),skin,10);
 const hd=c=>{c.moveTo(-108,-270);c.lineTo(108,-270);c.lineTo(110,-140);c.quadraticCurveTo(106,-14,12+L*.5,-8);c.quadraticCurveTo(-104,-14,-110,-140);c.closePath()};
 blob(c,hd,skin,13);c.save();c.beginPath();hd(c);c.clip();c.fillStyle=shade(c,-110,120,.3);c.fillRect(-150,-300,300,300);
 c.fillStyle='rgba(240,100,80,.28)';for(const s of[-1,1]){c.beginPath();c.ellipse(L+s*70,-108,26,18,0,0,7);c.fill()}
 c.fillStyle='#33202f';c.beginPath();c.moveTo(-120,-300);c.lineTo(-120,-170);c.quadraticCurveTo(-88,-190,-84,-240);c.lineTo(84,-240);c.quadraticCurveTo(88,-190,120,-170);c.lineTo(120,-300);c.fill();c.restore();
 const E=p.eyes||{};eye(c,L-42,-168,{...E,wink:p.winkL});eye(c,L+42,-168,{...E,wink:p.winkR});
 // monocle
 c.lineWidth=8;c.strokeStyle='#e2a52b';c.beginPath();c.arc(L+42,-166,40,0,7);c.stroke();c.lineWidth=4;c.beginPath();c.moveTo(L+80,-152);c.quadraticCurveTo(L+112,-70,70,10);c.stroke();
 const br=p.brow||0;c.lineWidth=15;c.strokeStyle='#33202f';c.lineCap='round';c.beginPath();c.moveTo(L-72,-212-br*10);c.lineTo(L-20,-212+br*12);c.stroke();c.beginPath();c.moveTo(L+18,-216-Math.abs(br)*14);c.lineTo(L+72,-226-Math.abs(br)*16);c.stroke();
 mouth(c,L*1.1+4,-66,p.mouth||0,44);
 blob(c,c=>{c.moveTo(L*1.3-8,-150);c.quadraticCurveTo(L*1.5+38+look*14,-112,L*1.4+20,-104);c.quadraticCurveTo(L*1.4-10,-98,L*1.3-18,-112)},'#eeb48a',8);
 // pencil moustache
 c.fillStyle='#33202f';c.beginPath();c.moveTo(L*1.2+3,-92);c.quadraticCurveTo(L-40,-96,L-74,-66-(p.mouth||0)*6);c.quadraticCurveTo(L-30,-74,L*1.2+3,-78);c.quadraticCurveTo(L+38,-74,L+82,-68);c.quadraticCurveTo(L+46,-96,L*1.2+3,-92);c.fill();
 // fedora
 if(!p.noHat){c.save();c.translate(p.hatX||0,-(p.hatY||0)-16);c.rotate(-.05+(p.hatR||0));
 blob(c,c=>{c.moveTo(-100,-262);c.quadraticCurveTo(-104,-392,-54,-396);c.quadraticCurveTo(0,-366,48,-398);c.quadraticCurveTo(104,-388,102,-262);c.closePath()},'#8d97a8',12);
 blob(c,c=>{c.moveTo(-102,-300);c.quadraticCurveTo(0,-272,103,-300);c.lineTo(102,-256);c.quadraticCurveTo(0,-236,-101,-256);c.closePath()},'#e0503a',8);
 blob(c,c=>{c.moveTo(-178,-262);c.quadraticCurveTo(0,-300+20,178,-268);c.quadraticCurveTo(196,-240,150,-236);c.quadraticCurveTo(0,-206,-150,-232);c.quadraticCurveTo(-196,-238,-178,-262);c.closePath()},'#a3adbd',12);c.restore()}
 c.restore();
 if(!back)arm('L');arm('R');c.restore()}

export function dealer(c,p){begin(c);const b=p.bob||0,L=(p.look||0)*28,hip=-230+b,sh=-520+b;
 for(const[x,s]of[[-70,-1],[70,1]]){const k=ik(x,hip,x+s*14,-26,105,110,-s);limb(c,x,hip,k,56,'#4b4a57');shoe(c,x+s*14-(s<0?10:0),0,1,0,'#50301f')}
 const arm=s=>{const h=s=='L'?p.hL||[-230,-300+b]:p.hR||[230,-300+b],ax=s=='L'?-150:150,k=ik(ax,sh+50,h[0],h[1],150,150,s=='L'?(p.bL??1):(p.bR??-1));limb(c,ax,sh+50,k,64,'#4f7a78');const a=Math.atan2(k[3]-k[1],k[2]-k[0]);if(s=='R'&&p.propR)p.propR(c,k[2],k[3],a);hand(c,k[2],k[3],'#eda98a',a)};
 const body=c=>{c.moveTo(-110,sh);c.quadraticCurveTo(0,sh-40,110,sh);c.bezierCurveTo(240,sh+110,220,hip+40,120,hip+50);c.quadraticCurveTo(0,hip+70,-120,hip+50);c.bezierCurveTo(-220,hip+40,-240,sh+110,-110,sh);c.closePath()};
 blob(c,body,'#5b8a86',13);c.save();c.beginPath();body(c);c.clip();
 blob(c,c=>{c.moveTo(-70,sh-40);c.quadraticCurveTo(-130,hip-60,-90,hip+80);c.lineTo(90,hip+80);c.quadraticCurveTo(130,hip-60,70,sh-40)},'#e0a63a',9);
 c.strokeStyle='rgba(120,60,20,.35)';c.lineWidth=5;for(let y=sh;y<hip+60;y+=34){c.beginPath();c.moveTo(-130,y);c.lineTo(130,y);c.stroke()}for(let x=-120;x<130;x+=34){c.beginPath();c.moveTo(x,sh-20);c.lineTo(x,hip+70);c.stroke()}
 for(let i=0;i<4;i++)blob(c,c=>c.arc(0,sh+70+i*58,10,0,7),'#5b3420',5);c.fillStyle=shade(c,-220,220,.42);c.fillRect(-300,-700,600,700);c.restore();
 c.lineWidth=7;c.strokeStyle='#ffe08a';c.beginPath();c.moveTo(4,sh+130);c.quadraticCurveTo(60,sh+200,112,sh+140);c.stroke();
 c.save();c.translate(0,sh+20);c.rotate(p.tilt||0);const q=1+(p.sq||0);c.scale(1/q,q);const skin='#f0ab8c';
 blob(c,c=>c.ellipse(-150+L*.3,-120,24,32,0,0,7),skin,10);blob(c,c=>c.ellipse(150+L*.3,-120,24,32,0,0,7),skin,10);
 const hd=c=>{c.moveTo(-124,-242);c.lineTo(124,-242);c.bezierCurveTo(168,-120,176,10,60,18);c.lineTo(-60,18);c.bezierCurveTo(-176,10,-168,-120,-124,-226);c.closePath()};
 blob(c,hd,skin,13);c.save();c.beginPath();hd(c);c.clip();c.fillStyle=shade(c,-150,160,.3);c.fillRect(-200,-300,400,400);c.fillStyle='rgba(235,70,60,.32)';for(const s of[-1,1]){c.beginPath();c.ellipse(L+s*98,-72,34,24,0,0,7);c.fill()}c.restore();
 const E=p.eyes||{};eye(c,L-48,-142,E,1.12);eye(c,L+48,-142,E,1.12);
 const br=p.brow||0;for(const s of[-1,1]){c.lineWidth=22;c.strokeStyle='#8a4a22';c.lineCap='round';c.beginPath();c.moveTo(L+s*22,-194-br*18);c.quadraticCurveTo(L+s*50,-212-br*22,L+s*84,-190-br*10);c.stroke()}
 mouth(c,L,-22,p.mouth||0,52);
 const mo=(p.mouth||0)*8;blob(c,c=>{c.moveTo(L,-82);c.bezierCurveTo(L-50,-100,L-130,-60,L-134,-12-mo);c.bezierCurveTo(L-100,-26,L-60,-14,L,-38);c.bezierCurveTo(L+60,-14,L+100,-26,L+134,-12-mo);c.bezierCurveTo(L+130,-60,L+50,-100,L,-82);c.closePath()},'#a55a28',10);
 blob(c,c=>c.ellipse(L*1.3,-96,34,27,0,0,7),'#e88872',9);
 c.save();c.translate(0,-(p.hatY||0)-24);blob(c,c=>{c.moveTo(-114,-222);c.bezierCurveTo(-120,-370,120,-370,114,-222);c.closePath()},'#3b3140',12);blob(c,c=>c.roundRect(-116,-246,232,30,6),'#6b5a4a',7);
 blob(c,c=>{c.moveTo(-170,-232);c.quadraticCurveTo(0,-196,170,-232);c.quadraticCurveTo(178,-200,130,-200);c.quadraticCurveTo(0,-174,-130,-200);c.quadraticCurveTo(-178,-200,-170,-232);c.closePath()},'#4a3f52',11);c.restore();
 c.restore();arm('L');arm('R')}

export function caseProp(open=0){return(c,x,y,a)=>{c.save();c.translate(x,y+10);c.rotate(open?-.12:.04);
 if(open){blob(c,c=>c.roundRect(-150,-96,300,110,10),'#8d4a26',10);c.fillStyle='#c98a4a';c.fillRect(-138,-84,276,88);for(let i=0;i<4;i++)blob(c,c=>c.roundRect(-128+i*66,-46,58,52,4),i%2?'#8fc79a':'#a8d8a6',6)}
 blob(c,c=>c.roundRect(-150,4,300,open?64:170,12),'#a85c30',12);c.fillStyle='#d99a4e';for(const s of[-1,1])c.fillRect(s*92-12,6,24,open?60:166);
 if(!open){c.lineWidth=14;c.strokeStyle=INK;c.beginPath();c.arc(0,4,34,Math.PI,0);c.stroke()}c.restore()}}
export function towerProp(c,x,y,a){c.save();c.translate(x-6,y+34);c.scale(1.05,1.05);blob(c,c=>{c.moveTo(-66,0);c.quadraticCurveTo(-22,-90,-7,-250);c.lineTo(7,-250);c.quadraticCurveTo(22,-90,66,0);c.lineTo(34,0);c.quadraticCurveTo(0,-62,-34,0);c.closePath()},'#d9a441',10);
 for(const[w,h]of[[78,-66],[50,-122],[24,-244]])blob(c,c=>c.roundRect(-w/2,h,w,13,3),'#f0c465',7);c.lineWidth=5;c.strokeStyle=INK;for(let i=0;i<5;i++){const y0=-140-i*20,w=17-i*2.2;c.beginPath();c.moveTo(-w,y0);c.lineTo(w,y0-16);c.moveTo(w,y0);c.lineTo(-w,y0-16);c.stroke()}c.restore()}
