import * as THREE from 'three';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import logo from './logo.json';

const canvas = document.getElementById('sahne');
const bolum = document.getElementById('gosteri');
const beats = [...bolum.querySelectorAll('.perde')];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const C = (h) => new THREE.Color(h);

function kur() {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  const scene = new THREE.Scene();
  scene.background = C('#0b0205');
  scene.fog = new THREE.Fog('#0b0205', 18, 36);
  const pm = new THREE.PMREMGenerator(renderer);
  // krom için stüdyo: karanlık oda, birkaç parlak şerit
  const oda = new THREE.Scene(); oda.background = C('#3a2220');
  for (const [w, h, x, y, z, c, g] of [[3, 8, -4.5, 2, 5, '#ffffff', 11], [1, 8, 1.8, 2, 7, '#ffffff', 5], [1.4, 8, 5.5, 1, 3, '#ffd2a0', 11], [5, 1.4, 0, 6, 2, '#fff1e0', 7], [3, 6, 0, 1, -6, '#ff2a30', 2.5], [8, 1, 0, -5, 3, '#7a1418', 1.5]]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: C(c).multiplyScalar(g), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); oda.add(m);
  }
  const env = pm.fromScene(oda, 0.015).texture;
  const cam = new THREE.PerspectiveCamera(35, 1, 0.1, 60);
  const time = { value: 0 };

  // ---- ışıklar
  scene.add(new THREE.AmbientLight('#ff9a80', 0.25));
  const spot = new THREE.SpotLight('#ffe2b8', 70, 16, 0.3, 0.6, 1.6);
  spot.position.set(0, 7.5, 3); spot.target.position.set(0, 0.6, 0);
  scene.add(spot, spot.target);
  const wash = new THREE.PointLight('#ff3040', 40, 14, 1.6);
  wash.position.set(-3, 3.6, -1.2); scene.add(wash);
  const wash2 = wash.clone(); wash2.position.x = 3; scene.add(wash2);

  // Set: aynalanıp cilalı zeminde yansıma olarak tekrar çizilir
  const set = new THREE.Group();

  // ---- arka duvar
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(22, 9), new THREE.MeshLambertMaterial({ color: '#2a0710' }));
  wall.position.set(0, 4.5, -3.4); set.add(wall);

  // ---- ampuller
  const bulbs = [];
  const rect = (x0, y0, x1, y1, step, z) => {
    const nx = Math.round((x1 - x0) / step), ny = Math.round((y1 - y0) / step);
    for (let i = 0; i <= ny; i++) bulbs.push([x0, y0 + (y1 - y0) * i / ny, z, 0]);
    for (let i = 1; i < nx; i++) bulbs.push([x0 + (x1 - x0) * i / nx, y1, z, 0]);
    for (let i = ny; i >= 0; i--) bulbs.push([x1, y0 + (y1 - y0) * i / ny, z, 0]);
  };
  rect(-3.75, 0.15, 3.75, 5.45, 0.265, -2.88);
  const kasaMat = new THREE.MeshStandardMaterial({ color: '#3a0a12', roughness: 0.45, metalness: 0.3, envMap: env, envMapIntensity: 0.35 });
  const box = (w, h, d, x, y, z, m) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); set.add(b); };
  box(0.34, 5.6, 0.26, -3.75, 2.8, -3.06, kasaMat); box(0.34, 5.6, 0.26, 3.75, 2.8, -3.06, kasaMat); box(7.84, 0.34, 0.26, 0, 5.45, -3.06, kasaMat);

  // ---- FERIDE kutu harfleri
  const S = 0.2; // harf kalınlığı
  const R = (x, y, w, h) => { const s = new THREE.Shape(); s.moveTo(x, y); s.lineTo(x + w, y); s.lineTo(x + w, y + h); s.lineTo(x, y + h); s.closePath(); return s; };
  const bowl = (x, y, w, h) => { // dolu D gövdesi, ortası boş
    const o = new THREE.Shape(), r = h / 2; o.moveTo(x, y); o.lineTo(x + w - r, y); o.absarc(x + w - r, y + r, r, -Math.PI / 2, Math.PI / 2); o.lineTo(x, y + h); o.closePath();
    const q = new THREE.Path(), r2 = r - S; q.moveTo(x + S, y + S); q.lineTo(x + w - r, y + S); q.absarc(x + w - r, y + r, r2, -Math.PI / 2, Math.PI / 2); q.lineTo(x + S, y + h - S); q.closePath(); o.holes.push(q); return o; };
  const seg = (a, b, n) => Array.from({ length: n }, (_, i) => [a[0] + (b[0] - a[0]) * i / (n - 1), a[1] + (b[1] - a[1]) * i / (n - 1)]);
  const arc = (cx, cy, r, n) => Array.from({ length: n }, (_, i) => { const t = -Math.PI / 2 + Math.PI * (i + 0.5) / n; return [cx + Math.cos(t) * r, cy + Math.sin(t) * r]; });
  const h = S / 2, H = 1;
  const stem = seg([h, h], [h, H - h], 6), bar = (y, x1) => seg([0.27, y], [x1, y], 3);
  const leg = new THREE.Shape(); leg.moveTo(0.26, 0.42); leg.lineTo(0.5, 0.42); leg.lineTo(0.74, 0); leg.lineTo(0.5, 0); leg.closePath();
  const G = {
    F: [0.62, [R(0, 0, S, H), R(S, H - S, 0.42, S), R(S, 0.42, 0.34, S)], [...stem, ...bar(H - h, 0.53), ...bar(0.52, 0.45)]],
    E: [0.62, [R(0, 0, S, H), R(S, H - S, 0.42, S), R(S, 0.4, 0.34, S), R(S, 0, 0.42, S)], [...stem, ...bar(H - h, 0.53), ...bar(0.5, 0.45), ...bar(h, 0.53)]],
    R: [0.74, [R(0, 0, S, 0.42), bowl(0, 0.38, 0.7, 0.62), leg], [...stem, ...seg([0.26, H - h], [0.38, H - h], 2), ...arc(0.39, 0.69, 0.21, 3), ...seg([0.43, 0.36], [0.6, 0.08], 3)]],
    I: [S, [R(0, 0, S, H)], stem],
    D: [0.76, [bowl(0, 0, 0.76, H)], [...stem, ...arc(0.27, 0.5, 0.4, 7)]],
  };
  const word = 'FERIDE', gap = 0.2, K = 1, TY = 2.5;
  const total = [...word].reduce((a, c) => a + G[c][0], 0) + gap * 5;
  let x = -total / 2;
  const face = new THREE.MeshStandardMaterial({ color: '#c20f1e', roughness: 0.35, emissive: '#5a0208', envMap: env, envMapIntensity: 0.5 });
  const side = new THREE.MeshStandardMaterial({ color: '#f2c27a', roughness: 0.3, metalness: 0.8, envMap: env });
  for (const c of word) {
    const [w, shapes, pts] = G[c];
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(shapes, { depth: 0.16, bevelEnabled: false, curveSegments: 20 }), [face, side]);
    m.scale.set(K, K, 1); m.position.set(x * K, TY, -3.1); set.add(m);
    for (const p of pts) bulbs.push([(x + p[0]) * K, TY + p[1] * K, -2.92, 1]);
    x += w + gap;
  }
  const inst = new THREE.InstancedMesh(new THREE.SphereGeometry(0.038, 10, 8), new THREE.MeshBasicMaterial({ color: '#fff0cf', toneMapped: false }), bulbs.length);
  const m4 = new THREE.Matrix4();
  bulbs.forEach((b, i) => inst.setMatrixAt(i, m4.makeTranslation(b[0], b[1], b[2] + 0.03)));
  set.add(inst);
  const pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.Float32BufferAttribute(bulbs.flatMap((b) => [b[0], b[1], b[2] + 0.1]), 3));
  pg.setAttribute('k', new THREE.Float32BufferAttribute(bulbs.flatMap((b, i) => [i, b[3]]), 2));
  const px = { value: 1 }, coskun = { value: 0 }, guc = { value: 1 };
  const glow = new THREE.Points(pg, new THREE.ShaderMaterial({
    uniforms: { time, px, coskun, guc }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec2 k;uniform float time,px,coskun;varying float v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;
      float chase=.55+.45*sin(k.x*2.094-time*(2.2+coskun*5.));float tw=.9+.1*sin(time*3.+k.x*7.);v=mix(chase,tw*.72,k.y);gl_PointSize=px*mix(.62,.4,k.y)/-p.z;}`,
    fragmentShader: `uniform float guc;varying float v;void main(){float d=length(gl_PointCoord-.5)*2.;float a=pow(max(1.-d,0.),2.6);gl_FragColor=vec4(vec3(1.,.66,.3)*a*v*.95*guc,1.);}`,
  }));
  set.add(glow);

  // ---- neon Feride (logonun kendisi)
  const svg = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" d="${logo.black}"/><path fill-rule="evenodd" d="${logo.flower}"/></svg>`);
  const lady = new THREE.Group(), ls = 1.6 / 590;
  svg.paths.forEach((p, i) => {
    const g = new THREE.ShapeGeometry(SVGLoader.createShapes(p), 10);
    lady.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: i ? '#ff2b3a' : '#fff4ea', side: THREE.DoubleSide, toneMapped: false })));
  });
  const hc = document.createElement('canvas'); hc.width = hc.height = 512;
  const hx = hc.getContext('2d'); hx.scale(512 / 900, 512 / 900); hx.translate(-95, 50);
  for (const [d, col] of [[logo.black, '#ff8f7c'], [logo.flower, '#ff1c30']]) for (const b of [14, 40, 80]) { hx.shadowColor = col; hx.shadowBlur = b; hx.fillStyle = col; hx.globalAlpha = 0.5; hx.fill(new Path2D(d), 'evenodd'); }
  const ht = new THREE.CanvasTexture(hc); ht.colorSpace = THREE.SRGBColorSpace;
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), new THREE.MeshBasicMaterial({ map: ht, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, opacity: 0.75 }));
  halo.position.set(545, 400, 8); halo.scale.y = -1; lady.add(halo);
  lady.scale.set(ls, -ls, ls); lady.position.set(-545 * ls, 5.24 + 105 * ls, -3.02); set.add(lady);

  // ---- neon ATAŞEHİR, tabelanın alt satırı
  const ac = document.createElement('canvas'); ac.width = 2048; ac.height = 320;
  const at = new THREE.CanvasTexture(ac); at.colorSpace = THREE.SRGBColorSpace; at.anisotropy = 8;
  const semt = () => {
    const c = ac.getContext('2d'), harf = [...'ATAŞEHİR']; c.fillStyle = '#000'; c.fillRect(0, 0, 2048, 320);
    c.font = '700 190px Instrument, system-ui, sans-serif'; c.textBaseline = 'alphabetic';
    const en = harf.map((h) => c.measureText(h).width), ara = (1880 - en.reduce((a, b) => a + b, 0)) / (harf.length - 1);
    for (const [bl, renk] of [[70, '#ff1c30'], [26, '#ff5a48'], [0, '#fff4ea']]) {
      let X = 84; c.shadowColor = renk; c.shadowBlur = bl; c.fillStyle = renk;
      harf.forEach((h, i) => { c.fillText(h, X, 222); X += en[i] + ara; });
    }
    at.needsUpdate = true;
  };
  semt(); document.fonts?.load('700 190px Instrument', 'ATAŞEHİR').then(() => { semt(); if (still) ciz(0); }).catch(() => {});
  const semtYazi = new THREE.Mesh(new THREE.PlaneGeometry(4.95, 4.95 * 320 / 2048), new THREE.MeshBasicMaterial({ map: at, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
  semtYazi.position.set(0, 2.09, -2.98); set.add(semtYazi);

  // ---- mikrofon
  const mic = new THREE.Group();
  const krom = new THREE.MeshStandardMaterial({ color: '#d9cbc4', metalness: 1, roughness: 0.13, envMap: env, envMapIntensity: 1 });
  const koyu = new THREE.MeshStandardMaterial({ color: '#1a0c0e', metalness: 0.6, roughness: 0.6, envMap: env, envMapIntensity: 0.4 });
  const kafa = new THREE.Group();
  kafa.add(new THREE.Mesh(new THREE.CapsuleGeometry(0.118, 0.13, 10, 32), koyu));
  const teller = { ince: [] };
  const prof = [];
  for (let i = 0; i <= 24; i++) { const t = -Math.PI / 2 + Math.PI * i / 24; prof.push([Math.cos(t) * 0.126, Math.sin(t) * 0.126 + (t > 0 ? 0.065 : -0.065)]); }
  for (let a = 0; a < 18; a++) {
    const f = a / 18 * Math.PI * 2;
    const c = new THREE.CatmullRomCurve3(prof.map(([r, y]) => new THREE.Vector3(Math.sin(f) * r, y, Math.cos(f) * r)));
    teller.ince.push(new THREE.TubeGeometry(c, 32, a % 9 ? 0.0085 : 0.016, 7));
  }
  for (const [y, r, t] of [[0, 0.126, 0.017], [0.034, 0.126, 0.008], [-0.034, 0.126, 0.008], [0.115, 0.117, 0.007], [-0.115, 0.117, 0.007]]) {
    teller.ince.push(new THREE.TorusGeometry(r, t, 10, 48).rotateX(Math.PI / 2).translate(0, y, 0));
  }
  kafa.add(new THREE.Mesh(mergeGeometries(teller.ince), krom));
  kafa.scale.set(1.12, 1.15, 0.92); kafa.position.y = 1.5; kafa.rotation.x = -0.16; mic.add(kafa);
  const lathe = (pts) => { const m = new THREE.Mesh(new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(...p)), 40), krom); mic.add(m); };
  lathe([[0, 0], [0.27, 0], [0.275, 0.018], [0.25, 0.04], [0.09, 0.062], [0.035, 0.1], [0.019, 0.14], [0.017, 0.75], [0.03, 0.76], [0.034, 0.79], [0.03, 0.83], [0.013, 0.84], [0.012, 1.22], [0.03, 1.235], [0.036, 1.27], [0.05, 1.31], [0, 1.33]]);
  set.add(mic);
  scene.add(set);

  // ---- yansıma + zemin
  const ayna = set.clone(); ayna.scale.y = -1; ayna.remove(ayna.children[0]); // duvarın yansıması görünmüyor, çizme
  scene.add(ayna);
  const wc = document.createElement('canvas'); wc.width = 1024; wc.height = 512; const wx = wc.getContext('2d');
  for (let i = 0; i < 16; i++) { const l = 11 + (i * 37 % 7); wx.fillStyle = `hsl(${352 + i % 3 * 5} 48% ${l}%)`; wx.fillRect(i * 64, 0, 64, 512); wx.fillStyle = 'rgba(0,0,0,.6)'; wx.fillRect(i * 64, 0, 2, 512);
    for (let j = 0; j < 14; j++) { wx.fillStyle = `rgba(${j % 2 ? '255,150,120' : '0,0,0'},.05)`; wx.fillRect(i * 64 + (j * 23 % 60) + 2, 0, 1 + j % 3, 512); } }
  const wt = new THREE.CanvasTexture(wc); wt.colorSpace = THREE.SRGBColorSpace; wt.wrapS = THREE.RepeatWrapping; wt.repeat.set(3, 1); wt.anisotropy = 8;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(24, 20), new THREE.MeshLambertMaterial({ map: wt, transparent: true, opacity: 0.8 }));
  floor.rotation.x = -Math.PI / 2; floor.position.z = 4; scene.add(floor);

  // ---- ışık huzmeleri
  const beamMat = (col, a) => new THREE.ShaderMaterial({
    uniforms: { col: { value: C(col) }, a: { value: a } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: `varying float v;varying vec3 n,e;void main(){v=uv.y;vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);e=normalize(-p.xyz);gl_Position=projectionMatrix*p;}`,
    fragmentShader: `uniform vec3 col;uniform float a;varying float v;varying vec3 n,e;void main(){float f=pow(abs(dot(normalize(n),normalize(e))),2.2);gl_FragColor=vec4(col*f*a*pow(v,1.7),1.);}`,
  });
  const cone = (r, len) => { const g = new THREE.ConeGeometry(r, len, 48, 1, true); g.translate(0, -len / 2, 0); return g; };
  const beam = new THREE.Mesh(cone(1.15, 7.6), beamMat('#ffdcae', 0.34)); beam.position.set(0, 7.5, 0.3); scene.add(beam);
  const renkler = ['#ff2338', '#ffb14a', '#ff4fa0', '#ffb14a', '#ff2338'];
  const kafalar = renkler.map((c, i) => { const b = new THREE.Mesh(cone(0.75, 9), beamMat(c, 0)); b.position.set((i - 2) * 1.7, 6.6, -1.6); scene.add(b); return b; });

  // ---- toz
  const N = 260, dp = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { dp[i * 3] = (Math.random() - 0.5) * 7; dp[i * 3 + 1] = Math.random() * 5.5; dp[i * 3 + 2] = Math.random() * 6 - 2; }
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(dp, 3));
  scene.add(new THREE.Points(dg, new THREE.ShaderMaterial({
    uniforms: { time, px }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `uniform float time,px;varying float v;void main(){vec3 q=position;q.y=mod(q.y+time*.05,5.5);q.x+=sin(time*.2+position.z*4.)*.2;v=exp(-q.x*q.x*.9);vec4 p=modelViewMatrix*vec4(q,1.);gl_Position=projectionMatrix*p;gl_PointSize=min(px*.028/-p.z,9.);}`,
    fragmentShader: `varying float v;void main(){float a=smoothstep(.5,0.,length(gl_PointCoord-.5));gl_FragColor=vec4(vec3(1.,.8,.55)*a*(.1+v*.4),1.);}`,
  })));

  // ---- kadife perde
  const acik = { value: 0 };
  const kadife = (yon, ust) => new THREE.ShaderMaterial({
    side: THREE.DoubleSide, uniforms: { time, acik, yon: { value: yon } }, defines: ust ? { UST: 1 } : {},
    vertexShader: `uniform float time,acik,yon;varying vec3 n,e,w;varying float f;
      void main(){float u=uv.x,y=uv.y;vec3 p;float ph,A,W;
      #ifdef UST
        W=17.;ph=u*150.;A=.09;float s=abs(sin(u*3.14159*8.));p=vec3((u-.5)*W,6.9-(1.-y)*(1.05+.55*(1.-pow(1.-s,1.6))),0.);
      #else
        float ic=mix(-.12,4.35,acik)+acik*.5*sin(y*3.14159)*-1.*.6;float dis=8.6;W=dis-ic;u=pow(u,mix(1.,1.15,acik));
        ph=u*70.+sin(y*2.6+u*9.)*.5+sin(time*.55+y*2.)*.16;A=mix(.13,.24,acik)*(.75+.25*(1.-y));p=vec3(yon*(ic+u*W),y*7.4,0.);
      #endif
      float s1=sin(ph),c1=cos(ph);p.z+=A*(s1+.28*sin(ph*2.3+1.));float dz=A*(c1+.644*cos(ph*2.3+1.));
      #ifdef UST
        dz*=150./W;
      #else
        dz*=yon*70./W;
      #endif
      f=s1*.5+.5;n=normalize(normalMatrix*vec3(-dz,0.,1.));vec4 q=modelViewMatrix*vec4(p,1.);e=normalize(-q.xyz);w=(modelMatrix*vec4(p,1.)).xyz;gl_Position=projectionMatrix*q;}`,
    fragmentShader: `uniform float acik;varying vec3 n,e,w;varying float f;
      void main(){vec3 N=normalize(n);vec3 L=normalize(vec3(-w.x*.14,.35,1.));float d=max(dot(N,L),0.);float rim=pow(1.-max(dot(N,normalize(e)),0.),2.4);
      float ao=mix(.1,1.,smoothstep(0.,.95,f));float pool=exp(-dot(w.xy*vec2(.2,.27)-vec2(0.,.75),w.xy*vec2(.2,.27)-vec2(0.,.75)));float alt=exp(-w.y*.85)*.55;
      vec3 c=vec3(.34,.004,.016)*(d*d*1.05+.07)*ao*(pool*1.25+.16+alt);c+=vec3(1.,.07,.07)*rim*ao*.13*(pool+.15);
      c+=vec3(1.,.42,.16)*.1*acik*ao*smoothstep(6.3,3.6,abs(w.x));
      #ifdef UST
        c*=.75;
      #endif
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`,
  });
  const pg2 = new THREE.PlaneGeometry(1, 1, 260, 14);
  for (const y of [-1, 1]) { const p = new THREE.Mesh(pg2, kadife(y)); p.position.z = 1.9; p.frustumCulled = false; scene.add(p); }
  const ustP = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 560, 6), kadife(1, true)); ustP.position.z = 2.2; ustP.frustumCulled = false; scene.add(ustP);

  // ---- kamera planı: konum, bakış, perde, kadraj kayması (x,y), ışık, dans
  const plan = [
    { p: [0, 1.75, 13.2], l: [0, 2.75, -2], o: 0.5, s: [0, 0.13], c: '#ffe2b8', w: '#ff3040', d: 0 },
    { p: [1.5, 1.4, 6.4], l: [0, 1.75, -0.4], o: 1, s: [0.04, 0], c: '#ffdca6', w: '#ff9a2e', d: 0 },
    { p: [-1.5, 1.4, 6.4], l: [0, 1.75, -0.4], o: 1, s: [-0.1, 0], c: '#ffc4b4', w: '#ff1830', d: 0 },
    { p: [0.35, 1.42, 1.75], l: [0, 1.44, 0], o: 1, s: [0.2, 0], c: '#fff0dc', w: '#ff5a30', d: 0 },
    { p: [0, 1.5, 11.6], l: [0, 2.8, -2], o: 1, s: [0, 0.14], c: '#ff9ac0', w: '#ff2a70', d: 1 },
  ];
  // Sanatçı bölümlerinde (1 ve 2) tabela kısılır ki isimler okunsun
  plan.forEach((k, i) => { k.g = i === 1 || i === 2 ? 0.16 : 1; });
  const isikli = [face, side, inst.material, semtYazi.material, ...lady.children.map((c) => c.material)].map((m) => ({ m, c: m.color.clone(), e: m.emissive?.clone(), v: m.envMapIntensity }));
  const v3 = (a) => new THREE.Vector3(...a);
  plan.forEach((k) => { k.p = v3(k.p); k.l = v3(k.l); k.c = C(k.c); k.w = C(k.w); });

  let W = 0, Hh = 0, hedef = 0, konum = 0, giris = still ? 1 : 0, fx = 0, fy = 0, mx = 0, my = 0, gorunur = true;
  // Çözünürlük bütçesi: 3D sahne en fazla ~2 milyon piksel; cihaz yine zorlanırsa ayarla() düşürür
  let olcek = 1;
  const boyut = () => {
    W = canvas.clientWidth; Hh = canvas.clientHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6, Math.sqrt(2.0e6 / (W * Hh))) * olcek); renderer.setSize(W, Hh, false);
    px.value = Hh * renderer.getPixelRatio() * 1.6; cam.aspect = W / Hh; cam.fov = cam.aspect < 0.8 ? 52 : 35; kaydir();
  };
  const kaydir = () => {
    const mid = innerHeight / 2, cs = beats.map((b) => { const r = b.getBoundingClientRect(); return r.top + r.height / 2 - mid; });
    let i = 0; while (i < cs.length - 2 && cs[i + 1] < 0) i++;
    hedef = i + Math.min(1, Math.max(0, -cs[i] / (cs[i + 1] - cs[i])));
    // Sahne ekranda mı: her kaydırmada ölçülür. Ekrana geri girerken kamera beklemeden doğru yere geçer.
    const once = gorunur; gorunur = bolum.getBoundingClientRect().bottom > 0;
    if (gorunur && !once) konum = hedef;
    if (still) requestAnimationFrame(() => ciz(0));
  };
  const L = new THREE.Vector3(), P = new THREE.Vector3(), col = new THREE.Color();
  const yumusak = (t) => t * t * (3 - 2 * t);
  function ciz(dt, ham = dt) {
    time.value += dt;
    konum = still ? hedef : konum + (hedef - konum) * (1 - Math.exp(-dt * 6));
    giris = Math.min(1, giris + ham / 2.6); fx += (mx - fx) * 0.05; fy += (my - fy) * 0.05;
    const i = Math.min(plan.length - 2, Math.floor(konum)), t = yumusak(konum - i), a = plan[i], b = plan[i + 1], m = THREE.MathUtils.lerp;
    P.lerpVectors(a.p, b.p, t); L.lerpVectors(a.l, b.l, t);
    // dar ekranda tabela sığsın diye geri çekil
    const dar = Math.max(1, (cam.fov > 40 ? 0.5 : 1.12) / cam.aspect), genis = THREE.MathUtils.smoothstep(P.z, 4, 11);
    P.sub(L).multiplyScalar(m(Math.min(dar, 1.35), dar * 0.92 + 0.08, genis)).add(L); P.y = Math.max(P.y, 0.5);
    P.x += fx * 0.3; P.y -= fy * 0.12;
    cam.position.copy(P); cam.lookAt(L);
    const g = yumusak(giris); acik.value = m(a.o, b.o, Math.min(1, t * 1.5)) * g;
    const mob = W < 800, sx = mob ? 0 : m(a.s[0], b.s[0], t), sy = mob ? 0.17 : m(a.s[1], b.s[1], t);
    cam.setViewOffset(W, Hh, -sx * W, sy * Hh, W, Hh);
    const d = m(a.d, b.d, t); coskun.value = d;
    spot.color.lerpColors(a.c, b.c, t); beam.material.uniforms.col.value.copy(spot.color); beam.material.uniforms.a.value = 0.34 * (1 - d * 0.7);
    col.lerpColors(a.w, b.w, t); wash.color.copy(col); wash2.color.copy(col);
    guc.value = m(a.g, b.g, t);
    for (const { m: q, c, e, v } of isikli) { q.color.copy(c).multiplyScalar(guc.value); if (e) { q.emissive.copy(e).multiplyScalar(guc.value); q.envMapIntensity = v * guc.value; } }
    const T = time.value;
    kafalar.forEach((k, n) => { k.visible = d > 0.01; k.material.uniforms.a.value = 0.5 * d; k.rotation.z = Math.sin(T * 0.8 + n * 1.3) * 0.45; k.rotation.x = -0.35 + Math.cos(T * 0.6 + n) * 0.2; });
    lady.children[2].material.opacity = 0.72 + Math.sin(T * 9) * 0.02;
    renderer.render(scene, cam);
  }
  // Kareler yavaşsa çözünürlüğü kıs; fark etmiyorsa (ör. düşük güç modunun 30 kare sınırı) geri al ve bırak
  let sure = 0, adet = 0, onceki = 0, bitti = false;
  const ayarla = (gec) => {
    if (bitti || gec > 0.2) return;
    sure += gec; if (++adet < 45) return;
    const ort = sure / adet; sure = adet = 0;
    if (onceki && ort > onceki * 0.88) { olcek = Math.min(1, olcek / 0.8); bitti = true; boyut(); return; }
    if (ort > 0.021 && olcek > 0.55) { onceki = ort; olcek *= 0.8; boyut(); } else onceki = 0;
  };
  addEventListener('resize', boyut); addEventListener('scroll', kaydir, { passive: true });
  if (matchMedia('(hover:hover)').matches) addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; });
  boyut(); konum = hedef; if (hedef > 0.2) giris = 1;
  if (still) ciz(0);
  else { let son = performance.now(); renderer.setAnimationLoop((n) => { const gec = (n - son) / 1000; son = n; if (gorunur) { if (giris === 1) ayarla(gec); ciz(Math.min(0.1, gec), gec); } }); }
  document.documentElement.classList.add('sahne-hazir');
}
try { kur(); } catch (e) { console.warn('3D sahne açılamadı', e); document.documentElement.classList.add('sahne-yok'); }
