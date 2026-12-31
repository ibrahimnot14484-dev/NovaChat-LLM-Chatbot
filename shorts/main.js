import * as T from 'three';
import * as C from './chars.js';
const Q=new URLSearchParams(location.search),W=+(Q.get('w')||1080),H=W*16/9;
let seed=7;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296},rr=(a,b)=>a+(b-a)*rnd();
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t;
const seg=(t,a,b)=>cl((t-a)/(b-a)),sm=x=>x*x*(3-2*x),eo=x=>1-Math.pow(1-x,3),ei=x=>x*x*x;
const back=x=>{const c=1.9;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const hash=n=>{const s=Math.sin(n*127.1)*43758.5453;return s-Math.floor(s)};
const R=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});R.setSize(W,H,false);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.NoToneMapping;
const scene=new T.Scene();scene.fog=new T.Fog(0xf1c9a4,45,210);
const cam=new T.PerspectiveCamera(50,9/16,.1,900);
const sun=new T.DirectionalLight(0xffdcab,4.4);sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);const sc=sun.shadow.camera;sc.left=sc.bottom=-16;sc.right=sc.top=16;sc.near=1;sc.far=140;sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;scene.add(sun,sun.target);
const hemi=new T.HemisphereLight(0xa9c6ff,0x8d6a4a,1.55);scene.add(hemi);
const cv=(w,h,f)=>{const e=document.createElement('canvas');e.width=w;e.height=h;f(e.getContext('2d'),w,h);return e};
const tex=(e,rx=1,ry=1,srgb=true)=>{const t=new T.CanvasTexture(e);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;if(srgb)t.colorSpace=T.SRGBColorSpace;return t};
const speck=(base,cols,n,s0,s1)=>cv(1024,1024,(c,w,h)=>{c.fillStyle=base;c.fillRect(0,0,w,h);for(let i=0;i<n;i++){c.fillStyle=cols[i%cols.length];c.globalAlpha=rr(.15,.7);const r=rr(s0,s1);c.beginPath();c.ellipse(rnd()*w,rnd()*h,r,r*rr(.5,1),rnd()*6,0,7);c.fill()}});
const std=(o)=>new T.MeshStandardMaterial({roughness:.85,...o});
const add=(g,m,x=0,y=0,z=0,p=scene,cs=true)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=cs;o.receiveShadow=true;p.add(o);return o};
// batches coloured boxes/geoms
function inst(g,m,list,p=scene){const I=new T.InstancedMesh(g,m,list.length),o=new T.Object3D(),c=new T.Color();list.forEach((l,i)=>{o.position.set(...l.p);if(l.q)o.quaternion.copy(l.q);else o.rotation.set(...(l.r||[0,0,0]));o.scale.set(...(l.s||[1,1,1]));o.updateMatrix();I.setMatrixAt(i,o.matrix);if(l.c)I.setColorAt(i,c.set(l.c))});I.castShadow=I.receiveShadow=true;I.frustumCulled=false;p.add(I);return I}
const BOX=new T.BoxGeometry(1,1,1),UP=new T.Vector3(0,1,0);
const beam=(a,b,w,c)=>{const d=new T.Vector3().subVectors(b,a),l=d.length();return{p:[(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2],q:new T.Quaternion().setFromUnitVectors(UP,d.normalize()),s:[w,l,w],c}};
// ---------- sky
{const w=2048,h=1024,vals=new Float32Array(256*256).map(()=>rnd());const n2=(x,y)=>{const xi=Math.floor(x),yi=Math.floor(y),f=sm(x-xi),g=sm(y-yi),v=(a,b)=>vals[((b&255)<<8)|(a&255)];return lerp(lerp(v(xi,yi),v(xi+1,yi),f),lerp(v(xi,yi+1),v(xi+1,yi+1),f),g)};
 const fb=(x,y)=>{let s=0,a=.5;for(let i=0;i<6;i++){s+=a*n2(x,y);x=x*2.03+9;y=y*2.03+4;a*=.5}return s};
 const e=cv(w,h,c=>{const im=c.createImageData(w,h),d=im.data;const top=[44,104,190],mid=[132,184,226],low=[255,206,150];
  for(let y=0;y<h;y++){const el=1-y/(h*.5);for(let x=0;x<w;x++){const k=cl(el),s=k<.28?sm(k/.28):1,s2=sm(cl((k-.2)/.7));let r=lerp(lerp(low[0],mid[0],s),top[0],s2),g=lerp(lerp(low[1],mid[1],s),top[1],s2),b=lerp(lerp(low[2],mid[2],s),top[2],s2);
   const X=x/w*26,Y=y/h*30,q=fb(X,Y);const dn=cl((q-.50+.05*Math.sin(X*.7))*7)*cl(k*9)*cl(1.7-k*1.6);const li=cl((fb(X+.35,Y+.55)-q)*-3.2+.62);
   const cr=lerp(196,255,li),cg=lerp(160,243,li),cb=lerp(190,222,li);r=lerp(r,cr,dn);g=lerp(g,cg,dn);b=lerp(b,cb,dn);const i=(y*w+x)*4;d[i]=r;d[i+1]=g;d[i+2]=b;d[i+3]=255}}c.putImageData(im,0,0)});
 const sky=new T.Mesh(new T.SphereGeometry(600,48,24),new T.MeshBasicMaterial({map:tex(e),side:T.BackSide,fog:false,color:0xf4f4f4}));sky.rotation.y=2.1;scene.add(sky);window.sky=sky}
// ---------- ground
const grassT=speck('#6f8f35',['#87a83f','#5c7a2b','#a6b84a','#4d6a28'],5000,3,16),gravT=speck('#c9ab82',['#e3caa0','#a98a66','#8f7356','#f0dcb8','#bfa07a'],9000,2,7),dirtT=speck('#7c6250',['#93765d','#5d4a40','#a98a6c','#4c4040'],6000,3,14);
add(new T.PlaneGeometry(400,300),std({map:tex(grassT,60,45)}),0,-.02,-90).rotation.x=-Math.PI/2;
add(new T.PlaneGeometry(4.5,140,1,1),std({map:tex(gravT,2,44),bumpMap:tex(gravT,2,44,false),bumpScale:3}),0,0,-56).rotation.x=-Math.PI/2;
add(new T.CircleGeometry(26,48),std({map:tex(gravT,14,14)}),0,.0,-78).rotation.x=-Math.PI/2;
{const l=[];for(let i=0;i<230;i++){const s=rr(.012,.042);l.push({p:[rr(-2.1,2.1),s*.3,rr(-16,5)],r:[rnd()*6,rnd()*6,0],s:[s,s*.7,s],c:['#d9bd94','#a88b6b','#efe0c4','#8d7560'][i%4]})}inst(new T.DodecahedronGeometry(1),std({}),l)
 const st=[];for(const s of[-1,1])for(let z=5;z>-60;z-=.95)st.push({p:[s*2.3,.05,z],r:[0,rr(-.03,.03),0],s:[.24,.2,.9],c:['#d8cbb4','#c6b79e','#e2d7c2'][Math.floor(rnd()*3)]});inst(BOX,std({}),st)}
// grass blades
{const N=46000,P=new Float32Array(N*9),NN=new Float32Array(N*9),K=new Float32Array(N*9),c=new T.Color();for(let i=0;i<N;i++){const s=i%2?1:-1,x=s*(2.45+Math.pow(rnd(),1.4)*7),z=rr(-26,5.5),h=rr(.1,.26),a=rnd()*6.28,w=.016,dx=Math.cos(a)*w,dz=Math.sin(a)*w,bx=rr(-.09,.09),bz=rr(-.09,.09);P.set([x-dx,0,z-dz,x+dx,0,z+dz,x+bx,h,z+bz],i*9);NN.set([0,1,0,0,1,0,0,1,0],i*9);const f=rr(0,1);c.setHSL(lerp(.19,.27,f),.52,lerp(.24,.36,rnd()));const t=[c.r,c.g,c.b];K.set([t[0]*.5,t[1]*.5,t[2]*.5,t[0]*.5,t[1]*.5,t[2]*.5,t[0]*1.5,t[1]*1.5,t[2]*1.1],i*9)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(NN,3));g.setAttribute('color',new T.BufferAttribute(K,3));add(g,std({vertexColors:true,side:T.DoubleSide}),0,0,0,scene,false);
 const f=[];for(let i=0;i<520;i++){const s=i%2?1:-1;f.push({p:[s*rr(2.6,4.6),rr(.16,.3),rr(-22,4)],s:[.045,.035,.045],c:['#ff6a4d','#ffd24a','#fff3dc','#e0457a'][i%4]})}inst(new T.IcosahedronGeometry(1,1),std({}),f)}
// leaf clumps with outward normals
function leaves(list){let n=0;for(const b of list)n+=b.n;const P=new Float32Array(n*18),N=new Float32Array(n*18),K=new Float32Array(n*18);let k=0;const u=new T.Vector3(),v=new T.Vector3(),d=new T.Vector3(),p=new T.Vector3(),c=new T.Color();
 for(const b of list)for(let i=0;i<b.n;i++){if(b.box){const f=Math.floor(rnd()*4);p.set(rr(-.5,.5),rr(-.5,.5),rr(-.5,.5));if(f<2)p.x=f?.5:-.5;else if(f==2)p.y=.5;else p.z=.5;d.set(f<2?p.x*2:0,f==2?1:.25,f==3?1:0).normalize();p.set(p.x*b.r[0],p.y*b.r[1],p.z*b.r[2])}else{d.set(rr(-1,1),rr(-1,1),rr(-1,1)).normalize();p.copy(d).multiplyScalar(rr(.72,1.06));p.set(p.x*b.r[0],p.y*b.r[1],p.z*b.r[2])}
  const hgt=b.box?.8:cl(.55+d.y*.45);u.set(rr(-1,1),rr(-1,1),rr(-1,1)).normalize();v.crossVectors(u,d).normalize();const s=b.s*rr(.6,1.3);const q=[p.clone().addScaledVector(u,-s),p.clone().addScaledVector(v,-s*.6),p.clone().addScaledVector(u,s),p.clone().addScaledVector(v,s*.6)];
  c.set(b.c[Math.floor(rnd()*b.c.length)]).multiplyScalar(lerp(.45,1.15,hgt)*rr(.8,1.15));for(const j of[0,1,2,0,2,3]){P.set([q[j].x+b.p[0],q[j].y+b.p[1],q[j].z+b.p[2]],k);N.set([d.x,d.y,d.z],k);K.set([c.r,c.g,c.b],k);k+=3}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('color',new T.BufferAttribute(K,3));const m=std({vertexColors:true,side:T.DoubleSide});return add(g,m)}
{const L=[],tr=[];const pal=[['#c8612c','#e08a35','#a94a25'],['#d9a23a','#e8bf4e','#b97f2a'],['#7f9438','#9fae48','#64782d']];
 for(const s of[-1,1]){for(let i=0;i<9;i++){const x=s*rr(7.6,8.8),z=-3-i*7.2+rr(-1,1),h=rr(3.4,4.3),c=pal[(i+(s>0?1:0))%3];tr.push(beam(new T.Vector3(x,0,z),new T.Vector3(x+rr(-.2,.2),h+.6,z),.34,'#5a4234'));for(let k=0;k<4;k++)tr.push(beam(new T.Vector3(x,h-.5,z),new T.Vector3(x+rr(-1.6,1.6),h+1.7,z+rr(-1.5,1.5)),.14,'#5a4234'));
   L.push({p:[x,h+2.1,z],r:[2,1.8,2],n:i<4?1500:700,s:i<4?.17:.24,c},{p:[x+rr(-1.2,1.2),h+1.2,z+1],r:[1.4,1.1,1.4],n:i<4?800:350,s:i<4?.17:.24,c},{p:[x+rr(-1.4,1.4),h+1.5,z-1],r:[1.4,1.2,1.4],n:i<4?700:350,s:i<4?.17:.24,c})}
  for(let z=1;z>-50;z-=7){add(BOX,std({color:0x33481f}),s*5.6,.48,z).scale.set(.84,.9,5.9);L.push({p:[s*5.6,.5,z],r:[.95,1.02,6],box:1,n:z>-20?4200:1200,s:z>-20?.06:.11,c:['#5f8a34','#4b7230','#7aa03f']})}}
 leaves(L);inst(new T.CylinderGeometry(.5,.62,1,9),std({}),tr);
 const fl=[];for(let i=0;i<340;i++)fl.push({p:[rr(-5,5),.03,rr(-18,4.5)],r:[-1.57+rr(-.3,.3),0,rnd()*6],s:[rr(.05,.09),rr(.05,.11),.01],c:['#d9702f','#e8b040','#b8481f'][i%3]});inst(BOX,std({}),fl)}
// lamps, benches
{const l=[],b=[];const gl=std({color:0xfff0c0,emissive:0xffc66a,emissiveIntensity:1.6});for(const s of[-1,1])for(let z=-4.5;z>-60;z-=11){const x=s*3.1;l.push({p:[x,.25,z],s:[.17,.5,.17]},{p:[x,1.9,z],s:[.055,3.2,.055]},{p:[x,1.1,z],s:[.09,.1,.09]},{p:[x,3.4,z],s:[.15,.07,.15]},{p:[x,4.08,z],s:[.2,.06,.2]},{p:[x,4.2,z],s:[.07,.2,.07]});const g=add(new T.CylinderGeometry(.2,.12,.6,6),gl,x,3.74,z);
  for(let k=0;k<4;k++)b.push({p:[s*4.35,.48,z-4.5+0],s:[0,0,0]});for(let k=0;k<3;k++)b.push({p:[s*(3.3+k*.15),.5,z-4],s:[.12,.05,1.7],c:'#8d5a30'},{p:[s*3.72,.68+k*.15,z-4],s:[.05,.12,1.7],c:'#8d5a30'});for(const k of[-.7,.7])b.push({p:[s*3.48,.25,z-4+k],s:[.45,.5,.06],c:'#2c3b38'},{p:[s*3.76,.6,z-4+k],s:[.05,1,.06],c:'#2c3b38'})}
 inst(new T.CylinderGeometry(1,1.15,1,10),std({color:0x24423e,roughness:.4,metalness:.3}),l);inst(BOX,std({}),b)}
// Haussmann facades
{const fac=cv(1024,1024,(c,w,h)=>{c.fillStyle='#ead6b2';c.fillRect(0,0,w,h);for(let y=0;y<h;y+=32){c.fillStyle='rgba(120,85,60,.13)';c.fillRect(0,y,w,3)}for(let f=0;f<5;f++){const y=f*205;c.fillStyle='#d4bb92';c.fillRect(0,y+190,w,15);c.fillStyle='rgba(80,50,50,.35)';c.fillRect(0,y+205-1,w,5);for(let i=0;i<6;i++){const x=i*171+48;c.fillStyle='#f7ead0';c.fillRect(x-14,y+22,103,164);c.fillStyle='#4a5a78';c.fillRect(x,y+36,75,150);const g=c.createLinearGradient(x,y+36,x+75,y+186);g.addColorStop(0,'#ffdf9e');g.addColorStop(.5,'#7d92b5');g.addColorStop(1,'#39435f');c.fillStyle=g;c.fillRect(x+4,y+40,67,142);c.fillStyle='#fff8e8';c.fillRect(x+34,y+36,7,150);c.fillRect(x,y+84,75,6);c.fillRect(x,y+132,75,5);if((i+f)%2){c.fillStyle='#7b93a6';c.fillRect(x-24,y+36,24,150);c.fillRect(x+75,y+36,24,150);c.fillStyle='rgba(30,40,60,.3)';for(let k=0;k<14;k++){c.fillRect(x-22,y+42+k*10,20,3);c.fillRect(x+77,y+42+k*10,20,3)}}c.strokeStyle='#2b2a35';c.lineWidth=3;c.strokeRect(x-16,y+146,107,40);for(let k=0;k<11;k++){c.beginPath();c.moveTo(x-16+k*10,y+146);c.lineTo(x-16+k*10,y+186);c.stroke()}}}});
 const F=[tex(fac,1,1)],roof=std({color:0x5d7089,roughness:.5}),ch=[],dm=[];for(const s of[-1,1])for(let i=0;i<7;i++){const z=-8-i*11.5,h=rr(11,14),x=s*21;const m=std({map:F[0],color:[0xffffff,0xfff0dc,0xf7e2cc][i%3]});add(BOX,m,x,h/2,z).scale.set(11,h,11.3);const g=new T.CylinderGeometry(6.2,8,3.2,4,1);g.rotateY(Math.PI/4);add(g,roof,x,h+1.6,z);for(let k=0;k<3;k++)dm.push({p:[x-s*5,h+1.2,z-3.6+k*3.6],s:[1.6,1.8,1.3],c:'#efe0c0'},{p:[x-s*5.82,h+1.2,z-3.6+k*3.6],s:[.06,1.2,.8],c:'#3a4560'});for(let k=0;k<3;k++)ch.push({p:[x+rr(-3,3),h+3.7,z+rr(-4,4)],s:[.8,1.9,1.6],c:'#b9674a'})}inst(BOX,std({}),dm);inst(BOX,std({}),ch)}
// Eiffel Tower
{const l=[],H0=54,bw=h=>{const u=h/H0;return u<.2?lerp(11.5,7.1,Math.pow(u/.2,.8)):u<.4?lerp(7.1,3.5,Math.pow((u-.2)/.2,.85)):lerp(3.5,.55,Math.pow((u-.4)/.6,.62))},lw=h=>{const u=h/H0;return u<.2?lerp(4.6,3,u/.2):u<.4?lerp(3,2.3,(u-.2)/.2):0};
 const col=['#a9713f','#b87f48','#9a6538'],cc=()=>col[Math.floor(rnd()*3)],V=(x,y,z)=>new T.Vector3(x,y,z);
 for(const sx of[-1,1])for(const sz of[-1,1]){const P=h=>{const o=bw(h),i=o-lw(h);return[V(sx*o,h,sz*o),V(sx*i,h,sz*o),V(sx*i,h,sz*i),V(sx*o,h,sz*i)]};let n=17,p=P(0);for(let i=1;i<=n;i++){const q=P(i/n*.4*H0);for(let k=0;k<4;k++){const j=(k+1)%4;l.push(beam(p[k],q[k],.42,cc()),beam(p[k],q[j],.17,cc()),beam(p[j],q[k],.17,cc()),beam(q[k],q[j],.2,cc()))}p=q}
  l.push({p:[sx*9.2,.6,sz*9.2],s:[6,1.4,6],c:'#cdbb9a'})}
 {const P=h=>{const o=bw(h);return[V(o,h,o),V(-o,h,o),V(-o,h,-o),V(o,h,-o)]};let p=P(.4*H0);for(let i=1;i<=22;i++){const q=P(H0*(.4+.6*(1-Math.pow(1-i/22,1.25))*.93));for(let k=0;k<4;k++){const j=(k+1)%4;l.push(beam(p[k],q[k],lerp(.42,.2,i/22),cc()),beam(p[k],q[j],.15,cc()),beam(p[j],q[k],.15,cc()),beam(q[k],q[j],.17,cc()))}p=q}}
 const plat=(u,ex,t)=>{const h=u*H0,o=bw(h)+ex;l.push({p:[0,h,0],s:[o*2,t,o*2],c:'#b07742'},{p:[0,h+t*.8,0],s:[o*2+.4,.22,o*2+.4],c:'#d39a5a'},{p:[0,h-t*.6,0],s:[o*2-.5,.3,o*2-.5],c:'#7f5230'});for(let i=0;i<=20;i++)for(const s of[-1,1]){const a=lerp(-o,o,i/20);l.push({p:[a,h+t,s*o],s:[.09,.8,.09],c:'#8d5c35'},{p:[s*o,h+t,a],s:[.09,.8,.09],c:'#8d5c35'})}};plat(.2,.7,1.4);plat(.4,.6,1.1);plat(.93,.75,.8);
 l.push({p:[0,H0*.965,0],s:[1.3,2,1.3],c:'#b07742'},{p:[0,H0*1.03,0],s:[.22,5,.22],c:'#8d5c35'});
 for(const f of[0,1,2,3]){const N=26,r=7.2,cy=2.1,o=u=>bw(u);let p=null,q=null;for(let i=0;i<=N;i++){const a=Math.PI*i/N,mk=r=>{const x=Math.cos(a)*r,y=cy+Math.sin(a)*r,z=bw(y)-.3;return f%2?V(f==1?z:-z,y,x):V(x,y,f?-z:z)};const u=mk(r),w=mk(r-.85);if(p)l.push(beam(p,u,.34,cc()),beam(q,w,.26,cc()),beam(p,w,.12,cc()),beam(q,u,.12,cc()));p=u;q=w}}
 const g=new T.Group();g.position.z=-80;scene.add(g);const I=inst(BOX,std({roughness:.6}),l,g);I.castShadow=false;window.tower=g}
// ---------- SIGN
const paper=(txt,sub,bg,fg)=>cv(1024,640,(c,w,h)=>{c.fillStyle=bg;c.fillRect(0,0,w,h);for(let i=0;i<900;i++){c.fillStyle=i%2?'rgba(255,240,200,.1)':'rgba(60,20,10,.08)';c.fillRect(rnd()*w,rnd()*h,rr(20,220),rr(1,3))}c.strokeStyle=fg;c.lineWidth=14;c.strokeRect(34,34,w-68,h-68);c.lineWidth=5;c.strokeRect(56,56,w-112,h-112);c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';c.font=`${txt.length>5?205:330}px Cap`;c.fillText(txt,w/2,sub?270:h/2+16,w-150);c.font='74px Cap';c.fillText(sub,w/2,500,w-170)});
await document.fonts.load('100px Cap');
const sign=new T.Group();scene.add(sign);const wood=std({map:tex(speck('#8d5a33',['#a56d40','#6d4224'],900,4,30),1,1)});add(new T.CylinderGeometry(.055,.065,1.6,10),wood,0,.6,-.07,sign);
const board=new T.Group();board.position.y=1.32;sign.add(board);add(BOX,wood,0,0,0,board).scale.set(1.5,.98,.07);
add(new T.PlaneGeometry(1.4,.88),std({map:tex(paper('SOLD','ONE TOWER · 1925','#d93a2b','#fff3d8'))}),0,0,.04,board);const bk=add(new T.PlaneGeometry(1.4,.88),std({map:tex(paper('FOR SALE','(AGAIN)','#ffe9b8','#b3261c'))}),0,0,-.04,board);bk.rotation.y=Math.PI;
for(const x of[-.66,.66])for(const y of[-.4,.4])add(new T.SphereGeometry(.028,8,6),std({color:0xf0c060,metalness:.6,roughness:.3}),x,y,.05,board);
// ---------- SCRAPYARD at x=300
const yard=new T.Group();yard.position.x=300;scene.add(yard);const scrap=[];
{add(new T.PlaneGeometry(70,70),std({map:tex(dirtT,14,14),bumpMap:tex(dirtT,14,14,false),bumpScale:4}),0,.0,0,yard).rotation.x=-Math.PI/2;
 const cor=cv(512,512,(c,w,h)=>{for(let x=0;x<w;x++){const v=.5+.5*Math.sin(x/w*Math.PI*2*16);c.fillStyle=`rgb(${90+70*v},${108+66*v},${112+58*v})`;c.fillRect(x,0,1,h)}for(let i=0;i<160;i++){c.fillStyle=`rgba(${rr(150,200)},${rr(70,100)},40,${rr(.1,.5)})`;c.fillRect(rnd()*w,rnd()*h,rr(3,14),rr(20,150))}});
 for(let i=0;i<9;i++){add(BOX,std({map:tex(cor,1,1),metalness:.25,roughness:.55,color:[0xffffff,0xffd2ae,0xc9e2dd][i%3]}),-12+i*3,1.9+rr(-.2,.3),-9.5+rr(-.1,.1),yard).scale.set(3,3.9,.08)}
 const met=std({metalness:.45,roughness:.42}),rust=['#b5602c','#8f4a28','#6f7f8c','#97a4ab','#c9822f','#4f6a70','#d8a04a','#3f4a55'],boxes=[],pipes=[],gears=[],rings=[];const heap=(cx,cz,r,h,n)=>{for(let i=0;i<n;i++){const a=rnd()*6.28,q=Math.sqrt(rnd()),x=cx+Math.cos(a)*q*r,z=cz+Math.sin(a)*q*r*.6,y=(1-q)*h*rr(.75,1.05)+.12,o={p:[x,y,z],r:[rnd()*6,rnd()*6,rnd()*6],c:rust[Math.floor(rnd()*8)]};const k=i%5;if(k<2){o.s=[rr(.3,1.1),rr(.04,.1),rr(.2,.7)];boxes.push(o)}else if(k==2){const w=rr(.05,.13);o.s=[w,rr(.9,2.2),w];pipes.push(o)}else if(k==3){const s=rr(.25,.55);o.s=[s,s,s];gears.push(o)}else{const s=rr(.2,.5);o.s=[s,s,s];rings.push(o)}}};
 for(const[x,z,r,h]of[[-3.6,-5,2.6,2.7],[3.9,-5.4,3,3.7],[.4,-7.2,2.6,2],[-5,-1.5,1.6,1.1],[4.8,-1.6,1.7,1.3]]){const g=new T.ConeGeometry(r*.9,h*.9,12);const m=add(g,std({color:0x4a3830}),x,h*.42,z,yard);m.scale.z=.6;heap(x,z,r,h,200)}
 const sh=new T.Shape();for(let i=0;i<12;i++){const a=i/12*6.283;for(const[d,rad]of[[0,.78],[.12,1],[.28,1],[.4,.78]]){const b=a+d;i==0&&d==0?sh.moveTo(rad,0):sh.lineTo(Math.cos(b)*rad,Math.sin(b)*rad)}}const ho=new T.Path();ho.absarc(0,0,.34,0,6.29,true);sh.holes.push(ho);const gg=new T.ExtrudeGeometry(sh,{depth:.22,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:1});window.gg=gg;
 inst(BOX,met,boxes,yard);inst(new T.CylinderGeometry(1,1,1,12),met,pipes,yard);inst(gg,met,gears,yard);inst(new T.TorusGeometry(1,.2,8,20),met,rings,yard);
 // crane
 const y='#e3a530',cr=[],V=(a,b,c)=>new T.Vector3(a,b,c);for(let i=0;i<9;i++){const a=i/9,b=(i+1)/9,P=t=>[V(lerp(8.5,1,t),lerp(1,9,t),-8.4),V(lerp(8.5,1,t)-.5,lerp(1,9,t)-.5,-8.4)];const p=P(a),q=P(b);cr.push(beam(p[0],q[0],.14,y),beam(p[1],q[1],.14,y),beam(p[0],q[1],.08,y),beam(p[1],q[0],.08,y))}cr.push(beam(V(1,9,-8.4),V(1,5.4,-8.4),.05,'#222'),{p:[1,5.2,-8.4],s:[1.3,.4,1.3],c:'#c8432c'});inst(BOX,std({}),cr,yard);
 // falling pieces
 for(let i=0;i<9;i++){const m=add(i%2?gg:BOX,std({color:rust[(i*3)%8],metalness:.45,roughness:.4}),0,0,0,yard);const s=rr(.25,.5);m.scale.set(s,s*(i%2?1:.2),s);scrap.push({m,x:(i%2?1:-1)*rr(1.3,2.6),z:rr(-2.6,-.8),d:i*.05,v:rr(-4,4)})}}
// ---------- character planes
const PXU=1/520;function mkChar(){const e=C.mk(),c=e.getContext('2d'),t=new T.CanvasTexture(e);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const g=new T.PlaneGeometry(C.CW*PXU,C.CH*PXU);g.translate(0,(C.OY-C.CH/2)*PXU,0);
 const m=new T.MeshStandardMaterial({map:t,alphaTest:.5,side:T.DoubleSide,roughness:.9,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.3,alphaToCoverage:true});const o=new T.Mesh(g,m);o.castShadow=true;o.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:t,alphaTest:.5,side:T.DoubleSide});scene.add(o);return{o,c,t}}
const lus=mkChar(),dea=mkChar();const place=(ch,x,y,z,s=1)=>{ch.o.visible=true;ch.o.position.set(x,y,z);ch.o.scale.setScalar(s);ch.o.rotation.set(0,Math.atan2(cam.position.x-x,cam.position.z-z),0);ch.t.needsUpdate=true};
// particles: bills + dust + leaves
const billT=tex(cv(512,240,(c,w,h)=>{c.fillStyle='#a9d6a0';c.fillRect(0,0,w,h);c.strokeStyle='#2f6b4a';c.lineWidth=14;c.strokeRect(16,16,w-32,h-32);c.fillStyle='#2f6b4a';c.beginPath();c.ellipse(w/2,h/2,76,76,0,0,7);c.fill();c.fillStyle='#e7f5d8';c.font='92px Cap';c.textAlign='center';c.textBaseline='middle';c.fillText('F',w/2,h/2+8);c.fillStyle='#2f6b4a';c.font='48px Cap';c.fillText('100',86,64);c.fillText('100',w-86,h-54)}));
const NB=90,bg=new T.PlaneGeometry(.3,.14,6,1);{const p=bg.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,Math.sin(p.getX(i)*14)*.022);bg.computeVertexNormals()}
const bills=new T.InstancedMesh(bg,std({map:billT,side:T.DoubleSide,emissive:0xffffff,emissiveMap:billT,emissiveIntensity:.18}),NB);bills.castShadow=true;bills.frustumCulled=false;scene.add(bills);
const NL=60,lf=new T.InstancedMesh(new T.CircleGeometry(.05,5),std({side:T.DoubleSide}),NL);lf.frustumCulled=false;scene.add(lf);for(let i=0;i<NL;i++)lf.setColorAt(i,new T.Color(['#e07a2f','#efbd45','#c04f22'][i%3]));
const dT=tex(cv(128,128,c=>{const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,.9)');g.addColorStop(.5,'rgba(255,255,255,.4)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,128,128)}));
const dust=[...Array(46)].map(()=>{const s=new T.Sprite(new T.SpriteMaterial({map:dT,transparent:true,depthWrite:false,color:0xf0d3a4}));scene.add(s);return s});
const O=new T.Object3D();
// ---------- post
const rt=(w,h,o={})=>new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,...o});
const A=rt(W,H,{samples:4});A.depthTexture=new T.DepthTexture(W,H,T.UnsignedIntType);
const ao=rt(W/2,H/2),ao2=rt(W/2,H/2),b1=rt(W/4,H/4),b2=rt(W/4,H/4),D=rt(W,H);
const fsq=new T.Mesh(new T.PlaneGeometry(2,2)),fs=new T.Scene();fs.add(fsq);const fc=new T.OrthographicCamera(-1,1,1,-1,0,1);
const VS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const LIN='uniform sampler2D d;uniform float n,f;float lz(vec2 p){float z=texture2D(d,p).r*2.-1.;return 2.*n*f/(f+n-z*(f-n));}';
const mat=(u,s)=>new T.ShaderMaterial({uniforms:Object.fromEntries(Object.entries({n:.1,f:900,d:A.depthTexture,...u}).map(([k,v])=>[k,{value:v}])),vertexShader:VS,fragmentShader:'varying vec2 v;'+LIN+s,depthTest:false,depthWrite:false});
const mAO=mat({k:1},`uniform float k;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.2)))*43758.5);}void main(){float z=lz(v),o=0.;float r=.32*k/z;float a=h(gl_FragCoord.xy)*6.28;for(int i=0;i<14;i++){float q=(float(i)+.5)/14.;float t=a+float(i)*2.4;vec2 p=v+vec2(cos(t),sin(t)*.5625)*r*sqrt(q);float w=z-lz(p);o+=smoothstep(min(.01+.003*z,.1),.14,w)*(1.-smoothstep(.35,.9,w));}gl_FragColor=vec4(1.-o/14.*1.15*(1.-smoothstep(12.,30.,z)));}`);
const mAB=mat({t:ao.texture,px:new T.Vector2(2/W,2/H)},`uniform sampler2D t;uniform vec2 px;void main(){float z=lz(v),s=0.,w=0.;for(int x=-2;x<=2;x++)for(int y=-2;y<=2;y++){vec2 p=v+vec2(x,y)*px;float k=1./(.02+abs(lz(p)-z));s+=texture2D(t,p).r*k;w+=k;}gl_FragColor=vec4(s/w);}`);
const mBr=mat({t:A.texture},`uniform sampler2D t;void main(){vec3 c=min(texture2D(t,v).rgb,vec3(6.));float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.85,1.7,l),1.);}`);
const mBl=mat({t:b1.texture,dir:new T.Vector2()},`uniform sampler2D t;uniform vec2 dir;void main(){vec3 s=vec3(0.);float w=0.;for(int i=-9;i<=9;i++){float g=exp(-float(i*i)/32.);s+=texture2D(t,v+dir*float(i)).rgb*g;w+=g;}gl_FragColor=vec4(s/w,1.);}`);
const mDof=mat({t:A.texture,a:ao2.texture,fo:4,ap:1},`uniform sampler2D t,a;uniform float fo,ap;float coc(float z){return clamp(abs(z-fo)/z*ap-.0010,0.,.011);}vec3 S(vec2 p){return min(texture2D(t,p).rgb,vec3(5.))*mix(vec3(.42,.32,.42),vec3(1.),texture2D(a,p).r);}void main(){float z=lz(v),c=coc(z);vec3 s=S(v);float w=1.;for(int i=0;i<44;i++){float q=sqrt((float(i)+.5)/44.),th=float(i)*2.39996;float R=.011*q;vec2 p=v+vec2(cos(th),sin(th)*.5625)*R;float zz=lz(p),cc=coc(zz);float e=zz<z?cc:min(cc,c);float k=smoothstep(R-.0012,R+.0004,e);s+=S(p)*k;w+=k;}gl_FragColor=vec4(s/w,1.);}`);
const mFin=mat({t:D.texture,b:b1.texture,T0:0,fl:0,sat:1.12},`uniform sampler2D t,b;uniform float T0,fl,sat;vec3 ac(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}void main(){vec2 q=v-.5;vec2 ca=q*dot(q,q)*.006;vec3 c=vec3(texture2D(t,v-ca).r,texture2D(t,v).g,texture2D(t,v+ca).b)+texture2D(b,v).rgb*.42;c=ac(c*.92);float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,sat);c+=vec3(.02,-.002,.035)*(1.-smoothstep(0.,.35,l));c*=1.-dot(q,q)*.55;c=mix(c,vec3(1.,.95,.85),fl);c=pow(clamp(c,0.,1.),vec3(1./2.2));c+=(fract(sin(dot(gl_FragCoord.xy+T0,vec2(12.98,78.2)))*43758.5)-.5)*.018;gl_FragColor=vec4(c,1.);}`);
const pass=(m,t)=>{fsq.material=m;R.setRenderTarget(t);R.render(fs,fc)};
// ---------- timeline
const words=await(await fetch('w_bm_george.json')).json();const TX="In 1925, this man sold the Eiffel Tower. The buyer? A scrap metal dealer. He took the cash, and ran. Then he came back, and tried to sell it again!".split(' ');
const TK=['In','1925,',null,null,'this','man','sold','the','Eiffel','Tower.','The','buyer?','A','scrap','metal','dealer.','He','took','the','cash,','and','ran.','Then','he','came','back,','and','tried','to','sell','it','again!'];
const G=[[0,3],[4,5],[6,6],[7,9],[10,11],[12,13],[14,15],[16,17],[18,19],[20,21],[22,23],[24,25],[26,27],[28,29],[30,31]],KEY=new Set(['1925,','sold','Eiffel','Tower.','scrap','cash,','ran.','sell','again!']);
const talk=t=>0;window.words=words.length;
export const CUT=[3.52,5.52,6.60,7.40],END=10.6;
const shake=(t,t0,a)=>{const d=t-t0;if(d<0||d>.6)return[0,0];const k=a*Math.pow(1-d/.6,2);return[Math.sin(d*71)*k,Math.sin(d*93+1)*k]};
const puff=(i0,n,t,t0,x,y,z,sp,sz,col)=>{for(let i=0;i<n;i++){const s=dust[i0+i],d=t-t0-hash(i+3)*.05;if(d<0||d>1.3)continue;const a=hash(i*1.7+i0)*6.28,r=sp*(1-Math.exp(-d*4))*(.5+hash(i+9)*.8);s.visible=true;s.position.set(x+Math.cos(a)*r,y+.1+d*.35*hash(i+5)+Math.abs(Math.sin(a))*r*.12,z+Math.sin(a)*r*.6);s.scale.setScalar(sz*(.5+hash(i))*(.5+d*1.4));s.material.opacity=.55*Math.pow(1-d/1.3,1.6);s.material.color.set(col)}};
const blink=t=>{const q=(t*.55)%1;return q>.95?.05:1};
function setBills(fn){for(let i=0;i<NB;i++){O.scale.setScalar(1);const v=fn&&fn(i);if(!v)O.scale.setScalar(0),O.position.set(0,-50,0);O.updateMatrix();bills.setMatrixAt(i,O.matrix)}bills.instanceMatrix.needsUpdate=true}
const look=(x,y,z,a,b,c,fov,roll=0)=>{cam.position.set(x,y,z);cam.up.set(Math.sin(roll),Math.cos(roll),0);cam.lookAt(a,b,c);cam.fov=fov;cam.updateProjectionMatrix();cam.updateMatrixWorld()};
const light=(x,y,z,tx,tz,col=0xffdcab,i=4.4)=>{sun.target.position.set(tx,0,tz);sun.position.set(tx+x,y,tz+z);sun.color.set(col);sun.intensity=i};
function world(t){let fo=4,ap=.012,fl=0;for(const s of dust)s.visible=false;lus.o.visible=dea.o.visible=false;setBills(null);mAO.uniforms.k.value=1;
 for(let i=0;i<NL;i++){const y=5-((t*.55*(1+hash(i))+hash(i+1)*5)%5);O.position.set((hash(i+2)-.5)*9+Math.sin(t*1.3+i)*.4,y,-9+hash(i+7)*11);O.rotation.set(t*2+i,t*1.4+i*2,i);O.scale.setScalar(1);O.updateMatrix();lf.setMatrixAt(i,O.matrix)}lf.instanceMatrix.needsUpdate=true;
 sign.visible=true;board.rotation.set(0,0,0);sign.rotation.set(0,0,0);sign.scale.setScalar(.74);tower.visible=true;
 if(t<CUT[0]){ // 1: con man + tower
  const S=2.24,p=eo(seg(t,0,.55)),pu=sm(seg(t,2.3,3.5)),sk=shake(t,S,.1);light(-14,17,13,0,-2);
  look(lerp(-.75,.12,p)+sk[0]*.6,lerp(1.35,.62,p)+sk[1],lerp(2.2,4.25,p)-.25*seg(t,.55,2.2)+pu*.75,lerp(-.4,.1,p),lerp(1.45,1.52,p)+pu*.42+sk[1]*.4,0,lerp(38,50,p)+pu*3,lerp(-.07,0,p));
  const hop=t>S?Math.abs(Math.sin(seg(t,S,S+.3)*Math.PI))*46:0,a1=back(seg(t,1.35,1.75)),pt=back(seg(t,2.62,2.9)),tip=Math.sin(seg(t,.35,1.25)*Math.PI),br=Math.sin(t*5)*5;
  C.count(lus.c,{bob:br-hop,lean:lerp(0,-20,pt),look:lerp(-.2,.75,sm(seg(t,2.1,2.3)))-pt*.5,tilt:-.05+.05*Math.sin(t*3)+tip*.07,hatY:tip*70,hatR:-tip*.25,fL:[-72,-hop,0],fR:[60,-hop,0],
   hL:[lerp(lerp(-165,-120,sm(tip)),-205,pt),lerp(lerp(-360,-850,sm(tip)),-890,pt)],ptL:pt>.5,bL:pt>.3?1:1,hR:[lerp(178,140,a1),lerp(-350,-400,a1)-hop],bR:-1,mouth:t<S?.0+.0:lerp(0,.75,back(seg(t,S,S+.18))),brow:.7,eyes:{open:t>S&&t<S+.35?1.15:blink(t+.3),gx:lerp(.1,.9,seg(t,2.1,2.25))*(1-pt)-pt*.3,gy:-pt*.8},winkL:t>1.55&&t<1.95});
  place(lus,-.5,0,0,.97);
  const f=seg(t,S-.2,S);sign.position.set(.57,lerp(4.2,0,f*f),-.25);sign.rotation.z=.05+(t>S?Math.sin((t-S)*26)*.09*Math.exp(-(t-S)*6):-.12*(1-f));sign.rotation.y=-.12;if(t<S-.21)sign.visible=false;
  puff(0,24,t,S,.57,0,-.15,1.1,.75,'#ecd0a2');fo=lerp(3.3,4.3,p);ap=.006}
 else if(t<CUT[1]){ // 2: scrap dealer
  const u=t-CUT[0],d=eo(seg(u,.62,1.2)),X=300;light(-10,13,12,X,-2,0xffd29a,4.6);const sk=shake(u,.95,.07);
  look(X+lerp(-.35,.05,d)+sk[0]+u*.05,lerp(1.25,1.25,d)+sk[1],lerp(1.75,4.7,d)-.12*u,X+.02,lerp(1.08,1.38,d),0,lerp(40,50,d),lerp(.06,0,d));
  const j=Math.abs(Math.sin(u*9))*22*d,hug=back(seg(u,.75,1.05));C.dealer(dea.c,{bob:-j,look:lerp(-.5,.5,sm(seg(u,.12,.35)))-hug*.3,tilt:Math.sin(u*9)*.04,sq:-.08*(1-eo(seg(u,0,.2))),hatY:Math.sin(seg(u,.9,1.2)*Math.PI)*36,hL:[-lerp(230,120,hug),lerp(-300,-330,hug)-j],hR:[lerp(150,168,hug),lerp(-330,-560,hug)-j],bR:-1,propR:hug>.05?C.towerProp:null,mouth:u<.65?.25:.85,brow:u<.65?-.2:.8,eyes:{open:u<.65?.95:1.12,gx:lerp(lerp(-.8,.8,sm(seg(u,.12,.35))),.7,hug),gy:-hug*.4}});place(dea,X,0,0);
  for(const s of scrap){const f=u-.62-s.d,g=cl(f/.38),b=f>.38?Math.abs(Math.sin(cl((f-.38)/.3)*Math.PI))*.22:0;s.m.visible=true;s.m.position.set(s.x,lerp(5.5,.15,g*g)+b,s.z);s.m.rotation.set(g*s.v+.4,s.v,g*s.v*.7)}
  puff(0,22,t,CUT[0]+1.0,X-1.9,0,-1.6,1.3,.8,'#d9b48c');puff(22,22,t,CUT[0]+1.05,X+1.9,0,-1.6,1.3,.8,'#d9b48c');fo=lerp(1.75,4.7,d);ap=.012}
 else if(t<CUT[2]){ // 3: hand-over
  const u=t-CUT[1],X=300;light(-10,13,12,X,-2,0xffd29a,4.6);const g=sm(seg(u,.08,.3)),y=back(seg(u,.36,.56)),op=u>.5;for(const s of scrap){s.m.visible=true;s.m.position.set(s.x,.15,s.z);s.m.rotation.set(s.v+.4,s.v,s.v*.7)}
  look(X-.05+.12*u,1.15,4.75-.7*u,X+.0,1.22,0,50,.03);
  C.count(lus.c,{look:.8,lean:lerp(36,-26,y),tilt:lerp(.08,-.07,y),bob:Math.sin(u*14)*6,hR:[lerp(lerp(190,330,g),215,y),lerp(-430,-400,y)],hL:[lerp(-150,-190,y),lerp(-360,-820,back(seg(u,.55,.8)))],mouth:y*.8,brow:.9,eyes:{gx:lerp(.9,op?-.2:.9,1),open:1.05},winkL:u>.7,propR:u>.33?C.caseProp(1):null});place(lus,-.56+X,0,.12,.9);
  C.dealer(dea.c,{look:-.8,lean:0,bob:-Math.abs(Math.sin(u*8))*14,hL:[lerp(-265,-275,g),lerp(-440,-470,y)],hR:[180,-520],propR:C.towerProp,mouth:.6,brow:.7,eyes:{gx:-.9,open:1}});place(dea,.56+X,0,-.22,.95);
  setBills(i=>{const d=u-.42-hash(i)*.06;if(i>34||d<0)return 0;const a=hash(i+4)*6.28,v=.8+hash(i+2)*1.4;O.position.set(X+.02+Math.cos(a)*v*d*.75,.98+d*(2.2+hash(i+8)*1.6)-d*d*3,.45+Math.sin(a)*v*d*.7);O.rotation.set(d*9+i,d*7+i*2,i);return 1});fo=4.5;ap=.013}
 else if(t<CUT[3]){ // 4: run
  const u=t-CUT[2],z=-5.2+u*6.6,ph=u*21;light(-14,17,13,0,z);const sk=[Math.sin(t*47)*.02,Math.sin(t*39)*.025];look(.35+sk[0],.42+sk[1],z+3.3-u*.5,-.05,1.12,z,56,-.06+u*.07);
  const st=(o)=>[Math.sin(ph+o)*165,-Math.max(0,Math.cos(ph+o))*150,Math.cos(ph+o)*.5-.1];
  C.count(lus.c,{lean:30,bob:-Math.abs(Math.sin(ph))*48,tilt:.06+Math.sin(ph)*.05,look:.25,flap:70+Math.sin(ph*1.5)*24,fL:st(0),fR:st(Math.PI),hR:[230,-400+Math.sin(ph)*50],hL:[-120+Math.sin(ph)*20,-860],bL:1,propR:C.caseProp(1),mouth:1,brow:.6,eyes:{open:1.15,gx:.1},hatY:16+Math.abs(Math.sin(ph))*20,hatR:-.14,kL:-1,kR:-1});place(lus,0,0,z);
  sign.position.set(2.1,0,-6);sign.rotation.y=-.3;
  C.dealer(dea.c,{look:0,bob:-Math.abs(Math.sin(u*16))*30,hL:[-220,-820+Math.sin(u*30)*50],hR:[220,-800-Math.sin(u*30)*50],mouth:1,brow:-1,eyes:{open:1.2}});place(dea,-1.35,0,-6.2);
  setBills(i=>{const d=u-hash(i)*.95+.35;if(d<0)return 0;const bz=-5.2+(u-d)*6.6;O.position.set(.5+(hash(i+2)-.5)*2.6*Math.min(1,d*2.4),Math.max(.05,1.05+d*(2.4+hash(i+3)*2)-d*d*3.4),bz+.1+(hash(i+5))*1.6*d);O.rotation.set(d*8+i,d*6+i*2,i+d*3);return 1});
  for(let k=0;k<4;k++)puff(k*8,8,t,CUT[2]+k*.15,(k%2?.12:-.12),0,-5.2+k*.15*6.6,.45,.4,'#ecd0a2');fo=3.0;ap=.013}
 else{ // 5: back again
  const u=t-CUT[3],P=.27,F=1.88,pop=back(seg(u,P,P+.3)),fp=seg(u,F-.12,F+.22),pi=sm(seg(u,1.0,1.7)),en=eo(seg(u,2.1,2.9)),sk=shake(u,F+.2,.05);light(15,15,12,0,-2,0xffc792,4.5);
  look(lerp(-.25,.1,pi)+sk[0],lerp(.95,.72,pi)+sk[1],lerp(5.2,4.1,pi)-en*.35,lerp(0,.1,pi),lerp(1.75,1.55,pi)-en*.12,0,50,lerp(.02,-.015,pi));
  const flick=back(seg(u,F-.2,F-.02)),wv=Math.sin(seg(u,F+.35,F+.9)*Math.PI);
  sign.position.set(.56,0,-.3);board.rotation.y=Math.PI*(1-Math.pow(1-fp,3))+(fp>=1?Math.sin((u-F-.22)*24)*.16*Math.exp(-(u-F-.22)*5):0)-.12;
  const creep=Math.sin(u*10)*3;C.count(lus.c,{bob:creep-(fp>0?Math.sin(fp*Math.PI)*40:0),lean:lerp(-14,18,flick),look:lerp(lerp(-.9,.9,sm(seg(u,.65,.95))),lerp(.7,0,seg(u,F+.2,F+.4)),seg(u,1.1,1.3)),tilt:lerp(.1,-.05,pi),hR:[lerp(lerp(180,150,pi),225,flick)-wv*30,lerp(-380,-640,flick)],ptR:flick>.4,hL:[lerp(-160,-190,seg(u,F+.25,F+.45)),lerp(-370,-800,back(seg(u,F+.25,F+.5)))],mouth:u>F+.15?.95:.0,brow:.9,sq:.16*Math.sin(seg(u,P,P+.35)*Math.PI),eyes:{open:u<1.0?1.12:blink(u+.2),gx:lerp(lerp(-1,1,sm(seg(u,.65,.95))),lerp(.9,0,seg(u,F+.2,F+.4)),seg(u,1.1,1.3))},winkL:u>F+.62&&u<F+.95});
  if(u>P-.02)place(lus,lerp(-3.2,-.47,pop),0,.0);puff(0,16,t,CUT[3]+P+.2,-.4,0,.1,.7,.5,'#ecd0a2');fo=lerp(5.2,4.1,pi)-en*.35;ap=.006}
 return{fo,ap,fl}}
const out=document.createElement('canvas');out.width=W;out.height=H;const oc=out.getContext('2d');document.body.append(out);
function caption(t){let gi=-1;for(let i=0;i<G.length;i++){const a=words[Math.min(widx(G[i][0]),words.length-1)][1]-.04;if(t>=a)gi=i}if(gi<0||t>10.35)return;const a=words[widx(G[gi][0])][1]-.04,s=W/1080,k=seg(t,a,a+.13),sc=lerp(.72,1,back(k));const ws=[];for(let i=G[gi][0];i<=G[gi][1];i++)if(TK[i])ws.push(TK[i]);
 oc.save();oc.translate(W/2,H*.785);oc.scale(sc*s,sc*s);oc.font='92px Cap';oc.textBaseline='middle';oc.lineJoin='round';const sp=24,wd=ws.map(w=>oc.measureText(w).width);let x=-(wd.reduce((a,b)=>a+b,0)+sp*(ws.length-1))/2;ws.forEach((w,i)=>{oc.shadowColor='rgba(20,5,25,.55)';oc.shadowBlur=18*s;oc.shadowOffsetY=8*s;oc.strokeStyle='#1d0d1f';oc.lineWidth=24;oc.strokeText(w,x,0);oc.shadowColor='transparent';oc.fillStyle=KEY.has(w)?'#ff8a5c':'#fffaf0';oc.fillText(w,x,0);x+=wd[i]+sp});oc.restore()}
const widx=i=>i; // spoken tokens: in,nineteen,twenty five are 0-2..3
window.frame=(t)=>{const p=world(t);R.setRenderTarget(A);R.render(scene,cam);pass(mAO,ao);pass(mAB,ao2);mDof.uniforms.fo.value=p.fo;mDof.uniforms.ap.value=p.ap;pass(mDof,D);mBr.uniforms.t.value=D.texture;pass(mBr,b1);
 for(let i=1;i<3;i++){mBl.uniforms.t.value=b1.texture;mBl.uniforms.dir.value.set(4*i/W,0);pass(mBl,b2);mBl.uniforms.t.value=b2.texture;mBl.uniforms.dir.value.set(0,4*i/H);pass(mBl,b1)}
 mFin.uniforms.T0.value=Math.floor(t*30)%61;mFin.uniforms.fl.value=p.fl;pass(mFin,null);oc.drawImage(R.domElement,0,0);caption(t);return out.toDataURL('image/jpeg',.95).slice(23)};
window.ready=1;
