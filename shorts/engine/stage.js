// The film stage: scene, camera, lights, actors, particles and the camera-lens effects.
// Everything is a pure function of time, so any frame can be rendered on its own.
import * as T from 'three';
import { dot, group, hash } from './kit.js';

export const scene = new T.Scene();
scene.fog = new T.Fog(0xf1c9a4, 45, 210);
export const cam = new T.PerspectiveCamera(50, 9 / 16, .1, 900);

// ---------- light and air
export const sun = new T.DirectionalLight(0xffdcab, 4.4);
sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
sun.shadow.camera.near = 1; sun.shadow.camera.far = 140; sun.shadow.bias = -.0006; sun.shadow.normalBias = .03;
export const hemi = new T.HemisphereLight(0xa9c6ff, 0x8d6a4a, 1.55);
scene.add(sun, sun.target, hemi);
// lamps for night and indoor sets: a few small bulbs, and one spotlight that casts shadows
const bulbs = [...Array(4)].map(() => { const l = new T.PointLight(); l.visible = false; scene.add(l); return l; });
const spot = new T.SpotLight(); spot.visible = false;
spot.castShadow = true; spot.shadow.mapSize.set(2048, 2048); spot.shadow.bias = -.0005; spot.shadow.normalBias = .02;
scene.add(spot, spot.target);
const GOLD = { from: [-14, 17, 13], at: [0, 0, 0], col: 0xffdcab, i: 4.4, sky: 0xa9c6ff, ground: 0x8d6a4a, amb: 1.55, fog: [0xf1c9a4, 45, 210], size: 16, fill: .3 };
let fill = .3; // how much actors light themselves, so faces never go muddy
// mood({...}): only name what differs from the golden-hour default. Call it once in every shot.
export function mood(o = {}) {
  const m = { ...GOLD, ...o }, c = sun.shadow.camera;
  sun.target.position.set(...m.at);
  sun.position.set(m.at[0] + m.from[0], m.at[1] + m.from[1], m.at[2] + m.from[2]);
  sun.color.set(m.col); sun.intensity = m.i; sun.visible = m.i > 0;
  hemi.color.set(m.sky); hemi.groundColor.set(m.ground); hemi.intensity = m.amb;
  scene.fog.color.set(m.fog[0]); scene.fog.near = m.fog[1]; scene.fog.far = m.fog[2];
  scene.background = m.bg === undefined ? null : new T.Color(m.bg);
  if (c.right !== m.size) { c.left = c.bottom = -m.size; c.right = c.top = m.size; c.updateProjectionMatrix(); }
  fill = m.fill;
  bulbs.forEach((l, i) => { // [x, y, z, colour, strength, reach]
    const b = m.bulbs && m.bulbs[i];
    if (!(l.visible = !!b)) return;
    l.position.set(b[0], b[1], b[2]); l.color.set(b[3]); l.intensity = b[4]; l.distance = b[5] || 0; l.decay = 1.6;
  });
  const q = m.spot; // {from, at, col, i, angle, soft}
  if (spot.visible = !!q) {
    spot.position.set(...q.from); spot.target.position.set(...q.at); spot.color.set(q.col); spot.intensity = q.i;
    spot.angle = q.angle ?? .6; spot.penumbra = q.soft ?? .5; spot.decay = 1.4; spot.distance = 60;
  }
}
export const look = (x, y, z, a, b, c, fov = 50, roll = 0) => {
  cam.position.set(x, y, z); cam.up.set(Math.sin(roll), Math.cos(roll), 0); cam.lookAt(a, b, c);
  cam.fov = fov; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
};
export const shake = (t, t0, a, len = .6) => {
  const d = t - t0;
  if (d < 0 || d > len) return [0, 0];
  const k = a * Math.pow(1 - d / len, 2);
  return [Math.sin(d * 71) * k, Math.sin(d * 93 + 1) * k];
};

// ---------- sets: built the first time a shot uses them, hidden the rest of the time
const recipes = {}, built = {};
export const define = (name, build) => { recipes[name] = build; };
export function use(name) {
  for (const k in built) built[k].root.visible = false;
  if (!built[name]) {
    const root = group(scene);
    built[name] = { root };
    Object.assign(built[name], recipes[name](root));
  }
  built[name].root.visible = true;
  return built[name];
}

// ---------- actors: 2D rigs drawn on cards that face the camera
const PX = 1 / 520;
export const CARD = { w: 1100, h: 1300, ox: 550, oy: 1230, px: PX };
// the part of the drawing a close-up needs, at a higher resolution: new Actor(lustig, 4, HEAD)
export const HEAD = { w: 760, h: 1000, ox: 380, oy: 1180 };
const actors = [], resets = [];
export const onReset = f => resets.push(f); // run before every frame is posed
export class Actor {
  constructor(draw, res = 2, card = CARD) {
    const e = document.createElement('canvas'); e.width = card.w * res; e.height = card.h * res;
    this.draw = draw; this.res = res; this.card = card; this.c = e.getContext('2d');
    this.t = new T.CanvasTexture(e); this.t.colorSpace = T.SRGBColorSpace; this.t.anisotropy = 8;
    const g = new T.PlaneGeometry(card.w * PX, card.h * PX); g.translate((card.w / 2 - card.ox) * PX, (card.oy - card.h / 2) * PX, 0);
    this.m = new T.MeshStandardMaterial({ map: this.t, alphaTest: .5, side: T.DoubleSide, roughness: .9, emissive: 0xffffff, emissiveMap: this.t, alphaToCoverage: true });
    this.o = new T.Mesh(g, this.m); this.o.castShadow = true;
    this.o.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: this.t, alphaTest: .5, side: T.DoubleSide });
    this.o.visible = false;
    scene.add(this.o); actors.push(this);
  }
  // pose the rig and stand it at x,y,z, turned to the camera; o.tilt rolls the card, o.pitch leans it back, o.yaw fixes its turn,
  // o.fill sets how much it lights itself, o.shade lets shadows fall across it
  show(pose, x, y, z, s = 1, o = {}) {
    const c = this.c, k = this.card;
    c.setTransform(this.res, 0, 0, this.res, 0, 0); c.clearRect(0, 0, k.w, k.h); c.translate(k.ox, k.oy);
    this.draw(c, pose);
    this.o.visible = true; this.o.position.set(x, y, z); this.o.scale.set(o.flip ? -s : s, s, s);
    this.o.rotation.set(o.pitch || 0, o.yaw ?? Math.atan2(cam.position.x - x, cam.position.z - z), o.tilt || 0, 'YXZ');
    this.m.emissiveIntensity = o.fill ?? fill;
    this.o.castShadow = !o.noShadow; if (this.o.receiveShadow !== !!o.shade) { this.o.receiveShadow = !!o.shade; this.m.needsUpdate = true; }
    this.t.needsUpdate = true;
  }
}

// ---------- dust puffs
const dust = [];
function motes() {
  for (let i = 0; i < 90; i++) {
    const s = new T.Sprite(new T.SpriteMaterial({ map: dot(), transparent: true, depthWrite: false }));
    s.visible = false; scene.add(s); dust.push(s);
  }
}
// n puffs, starting at sprite i0, burst from x,y,z at time t0
export function puff(i0, n, t, t0, x, y, z, spread, size, col, o = {}) {
  const life = o.life || 1.3;
  for (let i = 0; i < n; i++) {
    const s = dust[i0 + i], d = t - t0 - hash(i + 3) * .05;
    if (d < 0 || d > life) continue;
    const a = hash(i * 1.7 + i0) * 6.28, r = spread * (1 - Math.exp(-d * 4)) * (.5 + hash(i + 9) * .8);
    s.visible = true;
    s.position.set(x + Math.cos(a) * r, y + .1 + d * (o.rise ?? .35) * hash(i + 5) + Math.abs(Math.sin(a)) * r * .12, z + Math.sin(a) * r * .6);
    s.scale.setScalar(size * (.5 + hash(i)) * (.5 + d * 1.4));
    s.material.opacity = (o.alpha ?? .55) * Math.pow(1 - d / life, 1.6); s.material.color.set(col);
  }
}

// ---------- lens effects
let R, W, H, A, M, D, S, F, ao, ao2, b1, b2, out, oc;
let mAO, mAB, mBr, mBl, mDof, mAcc, mFin, mAA;
const fsq = new T.Mesh(new T.PlaneGeometry(2, 2)), fs = new T.Scene(), fc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
fs.add(fsq);
const pass = (m, t) => { fsq.material = m; R.setRenderTarget(t); R.render(fs, fc); };

export let FPS = 30;
export function init(width, wide = false, fps = 30) { // wide: 16:9 landscape, where width is still the short side
  FPS = fps; W = wide ? width * 16 / 9 : width; H = wide ? width : W * 16 / 9; cam.aspect = W / H;
  const AR = (W / H).toFixed(5), KW = (width / W).toFixed(5); // blur sizes are measured against the short side
  R = new T.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
  R.setSize(W, H, false); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.toneMapping = T.NoToneMapping;
  const rt = (w, h, o = {}) => new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter, ...o });
  A = rt(W, H, { samples: 4 }); A.depthTexture = new T.DepthTexture(W, H, T.UnsignedIntType);
  M = rt(W, H); M.depthTexture = new T.DepthTexture(W, H, T.UnsignedIntType); // for motion blur: the jittered samples smooth the edges, so no multisampling
  ao = rt(W / 2, H / 2); ao2 = rt(W / 2, H / 2); b1 = rt(W / 4, H / 4); b2 = rt(W / 4, H / 4); D = rt(W, H); S = rt(W, H);
  F = rt(W, H, { type: T.UnsignedByteType });
  const VS = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
  const LIN = 'uniform sampler2D d;uniform float n,f;float lz(vec2 p){float z=texture2D(d,p).r*2.-1.;return 2.*n*f/(f+n-z*(f-n));}';
  const mat = (u, s, o = {}) => new T.ShaderMaterial({
    uniforms: Object.fromEntries(Object.entries({ n: .1, f: 900, d: A.depthTexture, ...u }).map(([k, v]) => [k, { value: v }])),
    vertexShader: VS, fragmentShader: 'varying vec2 v;' + LIN + s, depthTest: false, depthWrite: false, ...o,
  });
  // contact shadows
  mAO = mat({ k: 1 }, `uniform float k;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.2)))*43758.5);}
    void main(){float z=lz(v),o=0.;float r=.32*k/z;float a=h(gl_FragCoord.xy)*6.28;
    for(int i=0;i<14;i++){float q=(float(i)+.5)/14.;float t=a+float(i)*2.4;vec2 p=v+vec2(cos(t),sin(t)*${AR})*r*${KW}*sqrt(q);float w=z-lz(p);
    o+=smoothstep(min(.01+.003*z,.1),.14,w)*(1.-smoothstep(.35,.9,w));}
    gl_FragColor=vec4(1.-o/14.*1.15*(1.-smoothstep(12.,30.,z)));}`);
  mAB = mat({ t: ao.texture, px: new T.Vector2(2 / W, 2 / H) }, `uniform sampler2D t;uniform vec2 px;
    void main(){float z=lz(v),s=0.,w=0.;for(int x=-2;x<=2;x++)for(int y=-2;y<=2;y++){vec2 p=v+vec2(x,y)*px;float k=1./(.02+abs(lz(p)-z));s+=texture2D(t,p).r*k;w+=k;}gl_FragColor=vec4(s/w);}`);
  // glow around bright things
  mBr = mat({ t: D.texture }, `uniform sampler2D t;void main(){vec3 c=min(texture2D(t,v).rgb,vec3(6.));float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.85,1.7,l),1.);}`);
  mBl = mat({ t: b1.texture, dir: new T.Vector2() }, `uniform sampler2D t;uniform vec2 dir;
    void main(){vec3 s=vec3(0.);float w=0.;for(int i=-9;i<=9;i++){float g=exp(-float(i*i)/32.);s+=texture2D(t,v+dir*float(i)).rgb*g;w+=g;}gl_FragColor=vec4(s/w,1.);}`);
  // depth of field: fo = focus distance, ap = how fast things blur
  mDof = mat({ t: A.texture, a: ao2.texture, fo: 4, ap: 1, mx: .011, N: 44, sp: 0 }, `uniform sampler2D t,a;uniform float fo,ap,mx,N,sp;
    float coc(float z){return clamp(abs(z-fo)/z*ap-.0010,0.,mx);}
    vec3 S(vec2 p){return min(texture2D(t,p).rgb,vec3(5.))*mix(vec3(.42,.32,.42),vec3(1.),texture2D(a,p).r);}
    void main(){float z=lz(v),c=coc(z);vec3 s=S(v);float w=1.;
    for(int i=0;i<44;i++){if(float(i)>=N)break;float q=sqrt((float(i)+.5)/N),th=float(i)*2.39996+sp;float R=mx*q;vec2 p=v+vec2(cos(th),sin(th)*${AR})*R*${KW};
    float zz=lz(p),cc=coc(zz);float e=zz<z?cc:min(cc,c);float k=smoothstep(R-.0012,R+.0004,e);s+=S(p)*k;w+=k;}
    gl_FragColor=vec4(s/w,1.);}`);
  mAcc = mat({ t: D.texture, k: 1 }, 'uniform sampler2D t;uniform float k;void main(){gl_FragColor=vec4(texture2D(t,v).rgb*k,1.);}', { blending: T.AdditiveBlending });
  // colour grade
  mFin = mat({ t: D.texture, b: b1.texture, fl: 0, sat: 1.12, ex: .92, tint: new T.Color(1, 1, 1), vig: .55, blm: .42, gray: 0 }, `uniform sampler2D t,b;uniform float fl,sat,ex,vig,blm,gray;uniform vec3 tint;
    vec3 ac(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
    void main(){vec2 q=v-.5;vec2 ca=q*dot(q,q)*.006;vec3 c=vec3(texture2D(t,v-ca).r,texture2D(t,v).g,texture2D(t,v+ca).b)+texture2D(b,v).rgb*blm;
    c=ac(c*ex*tint);float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,sat);c+=vec3(.02,-.002,.035)*(1.-smoothstep(0.,.35,l));c*=1.-dot(q,q)*vig;
    c=mix(c,vec3(1.,.95,.85),fl);gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.);}`);
  // smooth jagged edges (FXAA, after Timothy Lottes), then film grain
  mAA = mat({ t: F.texture, px: new T.Vector2(1 / W, 1 / H), T0: 0 }, `uniform sampler2D t;uniform vec2 px;uniform float T0;const vec3 L=vec3(.299,.587,.114);
    void main(){vec3 m=texture2D(t,v).rgb;float a=dot(texture2D(t,v+vec2(-1.,-1.)*px).rgb,L),b=dot(texture2D(t,v+vec2(1.,-1.)*px).rgb,L),c=dot(texture2D(t,v+vec2(-1.,1.)*px).rgb,L),e=dot(texture2D(t,v+vec2(1.,1.)*px).rgb,L),o=dot(m,L);
    float lo=min(o,min(min(a,b),min(c,e))),hi=max(o,max(max(a,b),max(c,e)));
    if(hi-lo>max(.04,hi*.10)){vec2 q=vec2((c+e)-(a+b),(a+c)-(b+e));q=clamp(q/(min(abs(q.x),abs(q.y))+max((a+b+c+e)*.03125,.0078)),-8.,8.)*px;
    vec3 x=.5*(texture2D(t,v+q*(1./3.-.5)).rgb+texture2D(t,v+q*(2./3.-.5)).rgb),y=x*.5+.25*(texture2D(t,v-q*.5).rgb+texture2D(t,v+q*.5).rgb);float z=dot(y,L);m=(z<lo||z>hi)?x:y;}
    m+=(fract(sin(dot(gl_FragCoord.xy+T0,vec2(12.98,78.2)))*43758.5)-.5)*.018;gl_FragColor=vec4(m,1.);}`);
  out = document.createElement('canvas'); out.width = W; out.height = H; oc = out.getContext('2d');
  document.body.append(out);
  motes();
}

// i of n: which motion-blur sample this is. Each one shifts the picture by part of a pixel and turns the blur pattern.
function shoot(p, i = 0, n = 1) {
  const many = n > 3, to = many ? M : A;
  for (const m of [mAO, mAB, mDof]) m.uniforms.d.value = to.depthTexture;
  mDof.uniforms.t.value = to.texture; mDof.uniforms.N.value = many ? 16 : 44; mDof.uniforms.sp.value = many ? i * 2.1 : 0;
  if (many) cam.setViewOffset(W, H, (i + .5) / n - .5, (i * .618 + .3) % 1 - .5, W, H);
  sun.shadow.autoUpdate = spot.shadow.autoUpdate = i % 2 === 0; // shadows every other sample
  mAO.uniforms.k.value = p.ao ?? 1;
  R.setRenderTarget(to); R.render(scene, cam); if (many) cam.clearViewOffset();
  pass(mAO, ao); pass(mAB, ao2);
  mDof.uniforms.fo.value = p.fo ?? 4; mDof.uniforms.ap.value = p.ap ?? .008; mDof.uniforms.mx.value = p.mx ?? .011;
  pass(mDof, D);
}
// Draw one finished frame. draw(t) poses the world and returns lens settings:
// fo focus, ap blur (mx its limit), ex exposure, sat, tint, vig, blm bloom, fl flash to white, n motion-blur samples.
export function frame(draw, t, overlay) {
  const start = u => { for (const a of actors) a.o.visible = false; for (const s of dust) s.visible = false; for (const f of resets) f(); return draw(u); };
  let p = start(t), src = D;
  const n = p.n > 1 ? p.n * (Math.min(W, H) >= 1080 && FPS === 30 ? 2 : 1) : 1; // twice the samples at full size, so fast things smear instead of ghosting
  if (n === 1) shoot(p);
  else {
    src = S;
    mAcc.uniforms.k.value = 1 / n;
    for (let i = 0; i < n; i++) {
      if (i) p = start(t + i / n * (p.shutter || .7) / FPS);
      shoot(p, i, n);
      R.autoClear = i === 0; pass(mAcc, S); R.autoClear = true;
    }
  }
  mBr.uniforms.t.value = src.texture; pass(mBr, b1);
  for (let i = 1; i < 3; i++) {
    mBl.uniforms.t.value = b1.texture; mBl.uniforms.dir.value.set(4 * i / W, 0); pass(mBl, b2);
    mBl.uniforms.t.value = b2.texture; mBl.uniforms.dir.value.set(0, 4 * i / H); pass(mBl, b1);
  }
  const u = mFin.uniforms;
  u.t.value = src.texture; u.fl.value = p.fl || 0; u.sat.value = p.sat ?? 1.12; u.ex.value = p.ex ?? .92; u.vig.value = p.vig ?? .55; u.blm.value = p.blm ?? .42;
  u.tint.value.setRGB(...(p.tint || [1, 1, 1]));
  pass(mFin, F);
  mAA.uniforms.T0.value = Math.floor(t * FPS) % 61;
  pass(mAA, null);
  oc.drawImage(R.domElement, 0, 0);
  if (overlay) overlay(oc, W, H, t);
  return out;
}
