/* ─────────────────────────────────────────────────────────────────────
   Pedro Escobar — Portfolio
   GSAP + ScrollTrigger · Three.js
   ─────────────────────────────────────────────────────────────────── */

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
gsap.registerPlugin(ScrollTrigger);

/* ═══════════════════════════════════════════════════════════════════
   1. GRAIN
   ═══════════════════════════════════════════════════════════════════ */
(function initGrain() {
  const canvas = document.getElementById('grain-canvas');
  const ctx = canvas.getContext('2d');
  let w, h;

  function resize() { w = canvas.width = window.innerWidth; h = canvas.height = window.innerHeight; }
  resize();
  window.addEventListener('resize', resize);

  let skip = false;
  function draw() {
    requestAnimationFrame(draw);
    skip = !skip;
    if (skip) return; // draw every other frame
    const img = ctx.createImageData(w, h);
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      const v = (Math.random() * 255) | 0;
      d[i] = d[i+1] = d[i+2] = v; d[i+3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  if (!reducedMotion) draw();
}());

/* ═══════════════════════════════════════════════════════════════════
   2. CUSTOM CURSOR
   ═══════════════════════════════════════════════════════════════════ */
(function initCursor() {
  const cursor = document.getElementById('cursor');
  const dot    = document.getElementById('cursor-dot');
  const ring   = document.getElementById('cursor-ring');
  if (!cursor) return;

  let mx = -200, my = -200, rx = -200, ry = -200;

  document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    dot.style.transform = `translate(${mx}px,${my}px) translate(-50%,-50%)`;
  });

  (function lerpRing() {
    rx += (mx - rx) * 0.11; ry += (my - ry) * 0.11;
    ring.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`;
    requestAnimationFrame(lerpRing);
  }());

  document.querySelectorAll('a, button, .hover-target, .project-card').forEach(el => {
    el.addEventListener('mouseenter', () => cursor.classList.add('hover'));
    el.addEventListener('mouseleave', () => cursor.classList.remove('hover'));
  });
  document.addEventListener('mousedown', () => cursor.classList.add('click'));
  document.addEventListener('mouseup',   () => cursor.classList.remove('click'));
}());

/* ═══════════════════════════════════════════════════════════════════
   3. TEXT SCRAMBLE — used on section labels
   ═══════════════════════════════════════════════════════════════════ */
const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&';

function scrambleText(el, finalText, duration = 800) {
  let start = null;
  const len = finalText.length;

  function step(ts) {
    if (!start) start = ts;
    const progress = Math.min((ts - start) / duration, 1);
    const revealed = Math.floor(progress * len);
    let out = '';
    for (let i = 0; i < len; i++) {
      if (finalText[i] === ' ') { out += ' '; continue; }
      if (i < revealed) { out += finalText[i]; }
      else { out += SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)]; }
    }
    el.textContent = out;
    if (progress < 1) requestAnimationFrame(step);
    else el.textContent = finalText;
  }
  requestAnimationFrame(step);
}

/* ═══════════════════════════════════════════════════════════════════
   4. HERO TEXT SHATTER AND REBUILD
   ═══════════════════════════════════════════════════════════════════ */
(function initHeroText() {
  function splitChars(el) {
    const text = el.textContent.trim();
    el.textContent = '';
    return text.split('').map(ch => {
      const span = document.createElement('span');
      span.className = 'char';
      span.textContent = ch;
      el.appendChild(span);
      return span;
    });
  }

  const chars1 = splitChars(document.getElementById('name-line-1'));
  const chars2 = splitChars(document.getElementById('name-line-2'));
  const all = [...chars1, ...chars2];

  if (reducedMotion) {
    gsap.set(all, { opacity: 1 });
    gsap.set(['#hero-tagline','#hero-location','#hero-terminal','#scroll-hint'], { opacity: 1 });
    return;
  }

  /* start scattered */
  gsap.set(all, {
    opacity: 0,
    y: () => gsap.utils.random(-140, 140),
    x: () => gsap.utils.random(-100, 100),
    rotation: () => gsap.utils.random(-50, 50),
    scale: () => gsap.utils.random(0.2, 1.8),
  });

  const tl = gsap.timeline({ delay: 0.2 });

  /* assemble */
  tl.to(all, {
    opacity: 1, y: 0, x: 0, rotation: 0, scale: 1,
    duration: 1.0, ease: 'expo.out',
    stagger: { amount: 0.45, from: 'random' },
  })
  /* micro-settle shake */
  .to(all, {
    x: () => gsap.utils.random(-3, 3),
    y: () => gsap.utils.random(-3, 3),
    duration: 0.06, ease: 'none',
    stagger: { amount: 0.08, from: 'random' },
  }, '-=0.15')
  .to(all, {
    x: 0, y: 0, duration: 0.35, ease: 'elastic.out(1, 0.4)',
    stagger: { amount: 0.12, from: 'random' },
  })
  /* flash green briefly on a few chars */
  .to(all.filter((_, i) => i % 3 === 0), {
    color: '#00ff41', duration: 0.1,
    stagger: { amount: 0.2, from: 'random' },
    onComplete() {
      gsap.to(all, { color: '#fff', duration: 0.4, stagger: { amount: 0.3, from: 'random' } });
    }
  }, '-=0.2')
  /* supporting elements */
  .to('#hero-tagline',  { opacity: 1, y: 0, duration: 0.55, ease: 'power2.out' }, '-=0.25')
  .to('#hero-location', { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out' }, '-=0.35')
  .to('#hero-terminal', { opacity: 1, duration: 0.5 }, '-=0.2')
  .to('#scroll-hint',   { opacity: 1, duration: 0.4 }, '-=0.1');

  /* scroll: shatter out as hero leaves viewport */
  ScrollTrigger.create({
    trigger: '#hero',
    start: 'top top', end: 'bottom top',
    scrub: 1,
    onUpdate(self) {
      const p = self.progress;
      if (p > 0.25) {
        const r = (p - 0.25) / 0.75;
        gsap.set(all, {
          y:        (_, i) => -r * (90 + i * 3),
          opacity:  1 - r * 0.95,
          scale:    1 + r * 0.4,
          rotation: (_, i) => r * (i % 2 === 0 ? 18 : -18),
          color:    r > 0.5 ? '#00ff41' : '#fff',
        });
      }
    }
  });
}());

/* ═══════════════════════════════════════════════════════════════════
   5. SCROLL REVEALS
   ═══════════════════════════════════════════════════════════════════ */
(function initScrollReveals() {
  if (reducedMotion) {
    gsap.set('.section-label,.sobre-p,.stat-num,.project-card,.contato-link,#contato-title,#contato-next,#ascii-footer', {
      opacity: 1, y: 0, transform: 'none'
    });
    return;
  }

  /* section labels: scramble + reveal */
  gsap.utils.toArray('.reveal-label').forEach(el => {
    const original = el.textContent.trim();
    ScrollTrigger.create({
      trigger: el, start: 'top 90%', once: true,
      onEnter() {
        gsap.to(el, { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' });
        scrambleText(el, original, 700);
      }
    });
  });

  /* sobre paragraphs */
  gsap.utils.toArray('.sobre-p').forEach((el, i) => {
    gsap.from(el, {
      y: 20, opacity: 0, duration: 0.75, ease: 'power2.out', delay: i * 0.1,
      scrollTrigger: { trigger: el, start: 'top 87%' }
    });
    gsap.to(el, { opacity: 1, scrollTrigger: { trigger: el, start: 'top 87%' } });
  });

  /* ASCII deco blocks */
  gsap.utils.toArray('.ascii-deco').forEach(el => {
    gsap.from(el, {
      opacity: 0, x: -10, duration: 0.6, ease: 'power2.out',
      scrollTrigger: { trigger: el, start: 'top 88%' }
    });
  });

  /* stat numbers with count-up and green flash */
  document.querySelectorAll('.stat-num').forEach(el => {
    const rawText = el.textContent.trim();
    const target = parseFloat(rawText.replace(/[^0-9.]/g, ''));
    const suffix = rawText.replace(/[0-9.]/g, '').replace('K','');
    const isK    = rawText.includes('K');
    el.textContent = '0';

    ScrollTrigger.create({
      trigger: el, start: 'top 87%', once: true,
      onEnter() {
        /* flash green on start */
        gsap.to(el, { opacity: 1, color: '#00ff41', duration: 0.15 });
        gsap.to({ v: 0 }, {
          v: target,
          duration: 1.6, ease: 'power3.out',
          onUpdate() {
            const v = this.targets()[0].v;
            el.textContent = (isK
              ? (v >= 1000 ? (v/1000).toFixed(1)+'K' : Math.round(v))
              : Math.round(v)) + suffix;
          },
          onComplete() {
            /* settle back to white after count finishes */
            gsap.to(el, { color: el.classList.contains('green') ? '#00ff41' : '#fff', duration: 0.4 });
          }
        });
      }
    });
  });

  /* project cards: stagger entrance */
  gsap.utils.toArray('.project-card').forEach(card => {
    gsap.to(card, {
      opacity: 1, y: 0, duration: 0.85, ease: 'power3.out',
      scrollTrigger: { trigger: card, start: 'top 88%' }
    });

    /* card title scramble on card enter */
    const title = card.querySelector('.card-title');
    if (title) {
      const orig = title.textContent.replace(/\s+/g,' ').trim();
      ScrollTrigger.create({
        trigger: card, start: 'top 88%', once: true,
        onEnter() { scrambleText(title, orig, 500); }
      });
    }

    const visual = card.querySelector('.card-visual');
    if (visual) {
      gsap.to(visual, {
        yPercent: -12, ease: 'none',
        scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: 1.8 }
      });
    }
  });

  /* contato */
  gsap.to('#contato-title', {
    opacity: 1, duration: 0.85, ease: 'power2.out',
    scrollTrigger: { trigger: '#contato-title', start: 'top 85%' }
  });

  gsap.utils.toArray('.contato-link').forEach((link, i) => {
    gsap.to(link, {
      opacity: 1, duration: 0.55, ease: 'power2.out', delay: i * 0.1,
      scrollTrigger: { trigger: link, start: 'top 90%' }
    });
  });

  gsap.to('#ascii-footer', {
    opacity: 0.3, duration: 0.8, ease: 'power2.out',
    scrollTrigger: { trigger: '#ascii-footer', start: 'top 90%' }
  });

  gsap.to('#contato-next', {
    opacity: 1, duration: 0.7, ease: 'power2.out',
    scrollTrigger: { trigger: '#contato-next', start: 'top 92%' }
  });
}());

/* ═══════════════════════════════════════════════════════════════════
   6. CARD HOVER: title chars scatter briefly
   ═══════════════════════════════════════════════════════════════════ */
(function initCardHover() {
  if (reducedMotion) return;

  document.querySelectorAll('.project-card').forEach(card => {
    const title = card.querySelector('.card-title');
    if (!title) return;

    /* split title chars once on hover for the glitch burst */
    let splitted = false;
    let chars = [];

    card.addEventListener('mouseenter', () => {
      if (!splitted) {
        splitted = true;
        const text = title.textContent;
        title.textContent = '';
        chars = text.split('').map(ch => {
          const s = document.createElement('span');
          s.className = 'char';
          s.textContent = ch;
          title.appendChild(s);
          return s;
        });
      }

      /* quick scatter then snap back */
      gsap.to(chars, {
        x: () => gsap.utils.random(-8, 8),
        y: () => gsap.utils.random(-5, 5),
        color: () => Math.random() > 0.7 ? '#00ff41' : '#fff',
        duration: 0.07, ease: 'none',
        stagger: { amount: 0.05, from: 'random' },
        onComplete() {
          gsap.to(chars, {
            x: 0, y: 0, color: '#fff',
            duration: 0.3, ease: 'elastic.out(1, 0.5)',
            stagger: { amount: 0.08, from: 'random' }
          });
        }
      });
    });
  });
}());

/* ═══════════════════════════════════════════════════════════════════
   7. THREE.JS — HERO
   ═══════════════════════════════════════════════════════════════════ */
(function initHero3D() {
  const canvas = document.getElementById('hero-canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));

  const scene  = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 100);
  camera.position.set(0, 0, 5);

  /* icosahedron wireframe — goes green on scroll */
  const geo  = new THREE.IcosahedronGeometry(2.2, 1);
  const mat  = new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.1 });
  const mesh = new THREE.Mesh(geo, mat);
  scene.add(mesh);

  /* particles */
  const PC = window.innerWidth < 600 ? 160 : 320;
  const pGeo = new THREE.BufferGeometry();
  const pos  = new Float32Array(PC * 3);
  const vel  = [];
  for (let i = 0; i < PC; i++) {
    const th = Math.random() * Math.PI * 2;
    const ph = Math.acos(2 * Math.random() - 1);
    const r  = 1.4 + Math.random() * 1.6;
    pos[i*3]   = r * Math.sin(ph) * Math.cos(th);
    pos[i*3+1] = r * Math.sin(ph) * Math.sin(th);
    pos[i*3+2] = r * Math.cos(ph);
    vel.push({ th: Math.random()*0.008-0.004, r });
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.022, transparent: true, opacity: 0.45 });
  const pts  = new THREE.Points(pGeo, pMat);
  scene.add(pts);

  let tx = 0, ty = 0, cx = 0, cy = 0;
  window.addEventListener('mousemove', e => {
    tx = (e.clientX / window.innerWidth  - 0.5) * 0.9;
    ty = (e.clientY / window.innerHeight - 0.5) * 0.9;
  });
  if (window.DeviceOrientationEvent) {
    window.addEventListener('deviceorientation', e => {
      if (e.beta !== null) { tx = (e.gamma||0)/45*0.5; ty = ((e.beta||0)-45)/45*0.5; }
    });
  }

  let shattered = false;
  let greenMode = false;
  const shards = Array.from({ length: PC }, () => ({
    vx: (Math.random()-0.5)*0.35, vy: (Math.random()-0.5)*0.35, vz: (Math.random()-0.5)*0.35,
  }));

  /* shatter + go green on scroll */
  ScrollTrigger.create({
    trigger: '#hero', start: 'center top',
    onEnter: ()     => { shattered = true; greenMode = true; },
    onLeaveBack: () => { shattered = false; greenMode = false; },
  });

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  new ResizeObserver(resize).observe(canvas);

  let t = 0;
  function animate() {
    requestAnimationFrame(animate);
    t += 0.008;
    cx += (tx - cx) * 0.05; cy += (ty - cy) * 0.05;

    mesh.rotation.x = cy*0.8 + t*0.14;
    mesh.rotation.y = cx*0.8 + t*0.2;

    /* lerp mesh color toward green when scrolled */
    const targetColor = greenMode ? new THREE.Color(0x00ff41) : new THREE.Color(0xffffff);
    mat.color.lerp(targetColor, 0.05);
    pMat.color.lerp(targetColor, 0.03);
    mat.opacity = shattered ? Math.max(0, mat.opacity-0.015) : Math.min(0.1, mat.opacity+0.008);

    const p = pGeo.attributes.position.array;
    for (let i = 0; i < PC; i++) {
      if (shattered) {
        p[i*3]   += shards[i].vx;
        p[i*3+1] += shards[i].vy;
        p[i*3+2] += shards[i].vz;
      } else {
        const v = vel[i];
        const x = p[i*3], y = p[i*3+1], z = p[i*3+2];
        const theta = Math.atan2(y, x) + v.th;
        const rxy   = Math.sqrt(x*x+y*y);
        p[i*3]   = rxy*Math.cos(theta) + Math.sin(t*0.3+i)*0.002;
        p[i*3+1] = rxy*Math.sin(theta) + Math.cos(t*0.3+i)*0.002;
        p[i*3+2] = z + Math.sin(t*0.5+i)*0.002;
      }
    }
    pGeo.attributes.position.needsUpdate = true;
    pts.rotation.y = t*0.05 + cx*0.3;

    renderer.render(scene, camera);
  }
  if (!reducedMotion) animate(); else renderer.render(scene, camera);
}());

/* ═══════════════════════════════════════════════════════════════════
   8. THREE.JS — CACTUS CARD
   ═══════════════════════════════════════════════════════════════════ */
(function initCactus3D() {
  const canvas = document.getElementById('canvas-cactus');
  if (!canvas) return;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 50);
  camera.position.set(0, 1.5, 5);

  const N = window.innerWidth < 600 ? 55 : 110;
  const pgeo = new THREE.BufferGeometry();
  const pp = new Float32Array(N*3);
  const ps = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    pp[i*3]   = (Math.random()-0.5)*2.5;
    pp[i*3+1] = Math.random()*4 - 1.2;
    pp[i*3+2] = (Math.random()-0.5)*2.5;
    ps[i]     = 0.005 + Math.random()*0.013;
  }
  pgeo.setAttribute('position', new THREE.BufferAttribute(pp, 3));
  const pmat = new THREE.PointsMaterial({ color: 0x00ff41, size: 0.035, transparent: true, opacity: 0.55 });
  const pts  = new THREE.Points(pgeo, pmat);
  scene.add(pts);

  /* probe */
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0,-1.2,0), new THREE.Vector3(0.04,0.2,0), new THREE.Vector3(0,1.5,0)
  ]);
  scene.add(new THREE.Mesh(
    new THREE.TubeGeometry(curve, 8, 0.013, 5, false),
    new THREE.MeshBasicMaterial({ color: 0x00ff41, wireframe: true, transparent: true, opacity: 0.35 })
  ));

  function resize() {
    const w = canvas.parentElement.clientWidth||200, h = canvas.parentElement.clientHeight||300;
    renderer.setSize(w,h,false); camera.aspect=w/h; camera.updateProjectionMatrix();
  }
  resize(); new ResizeObserver(resize).observe(canvas.parentElement);

  let t=0, active=false;
  ScrollTrigger.create({ trigger:'#proj-cactus', start:'top 80%', onEnter:()=>{ active=true; } });

  function animate() {
    requestAnimationFrame(animate);
    if (!active) return;
    t += 0.016;
    const p = pgeo.attributes.position.array;
    for (let i=0;i<N;i++) {
      p[i*3+1] += ps[i];
      if (p[i*3+1]>2.8) { p[i*3]=(Math.random()-0.5)*2.5; p[i*3+1]=-1.2; p[i*3+2]=(Math.random()-0.5)*2.5; }
    }
    pgeo.attributes.position.needsUpdate = true;
    pts.rotation.y = t*0.08;
    camera.position.x = Math.sin(t*0.2)*0.4;
    renderer.render(scene, camera);
  }
  if (!reducedMotion) animate();
}());

/* ═══════════════════════════════════════════════════════════════════
   9. THREE.JS — escobar.fun CARD (node network)
   ═══════════════════════════════════════════════════════════════════ */
(function initEscobarFun3D() {
  const canvas = document.getElementById('canvas-escobar-fun');
  if (!canvas) return;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  const scene  = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 50);
  camera.position.set(0,0,6);

  const N = 28;
  const nodes = Array.from({length:N}, () => ({
    x: (Math.random()-0.5)*6, y: (Math.random()-0.5)*4, z: (Math.random()-0.5)*2,
    vx: (Math.random()-0.5)*0.006, vy: (Math.random()-0.5)*0.006,
    green: Math.random() > 0.7
  }));

  const nMat  = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7 });
  const nMatG = new THREE.MeshBasicMaterial({ color: 0x00ff41, transparent: true, opacity: 0.9 });
  const meshes = nodes.map(n => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.055,6,6), n.green ? nMatG : nMat);
    m.position.set(n.x,n.y,n.z); scene.add(m); return m;
  });

  const lMat  = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.1 });
  const lMatG = new THREE.LineBasicMaterial({ color: 0x00ff41, transparent: true, opacity: 0.18 });
  let lineObj = null;

  function buildLines() {
    if (lineObj) scene.remove(lineObj);
    const geo = new THREE.BufferGeometry();
    const pts = [];
    for (let i=0;i<N;i++) for (let j=i+1;j<N;j++) {
      const a=nodes[i],b=nodes[j];
      const d=Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
      if (d<2.5) pts.push(a.x,a.y,a.z,b.x,b.y,b.z);
    }
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pts,3));
    lineObj = new THREE.LineSegments(geo, (Math.random()>0.6 ? lMatG : lMat));
    scene.add(lineObj);
  }
  buildLines();

  function resize() {
    const w=canvas.parentElement.clientWidth||200,h=canvas.parentElement.clientHeight||300;
    renderer.setSize(w,h,false); camera.aspect=w/h; camera.updateProjectionMatrix();
  }
  resize(); new ResizeObserver(resize).observe(canvas.parentElement);

  let t=0,active=false;
  ScrollTrigger.create({ trigger:'#proj-escobar-fun', start:'top 80%', onEnter:()=>{ active=true; } });

  function animate() {
    requestAnimationFrame(animate);
    if (!active) return;
    t += 0.01;
    nodes.forEach((n,i) => {
      n.x+=n.vx; n.y+=n.vy;
      if (Math.abs(n.x)>3) n.vx*=-1;
      if (Math.abs(n.y)>2) n.vy*=-1;
      meshes[i].position.set(n.x,n.y,n.z);
    });
    if (Math.floor(t*12)%4===0) buildLines();
    scene.rotation.y = Math.sin(t*0.14)*0.25;
    renderer.render(scene, camera);
  }
  if (!reducedMotion) animate();
}());

/* ═══════════════════════════════════════════════════════════════════
   10. THREE.JS — FOOTER
   ═══════════════════════════════════════════════════════════════════ */
(function initFooter3D() {
  const canvas = document.getElementById('footer-canvas');
  if (!canvas) return;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  const scene  = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 100);
  camera.position.set(0, 0, 8);

  const FC = window.innerWidth < 600 ? 55 : 95;
  const frags = [];
  const fragGeo = new THREE.TetrahedronGeometry(0.11, 0);

  for (let i = 0; i < FC; i++) {
    const angle = (i/FC)*Math.PI*2;
    const r = 1.5 + Math.random()*2;
    const isGreen = Math.random() > 0.75;
    const mat = new THREE.MeshBasicMaterial({
      color: isGreen ? 0x00ff41 : 0xffffff,
      wireframe: true, transparent: true, opacity: isGreen ? 0.35 : 0.2
    });
    const m = new THREE.Mesh(fragGeo, mat);
    m.position.set(r*Math.cos(angle)+(Math.random()-0.5), r*Math.sin(angle)+(Math.random()-0.5), (Math.random()-0.5)*2);
    m.userData = { ox:m.position.x, oy:m.position.y, oz:m.position.z, rx:Math.random()*0.012, ry:Math.random()*0.012 };
    scene.add(m); frags.push(m);
  }

  function resize() {
    const w=canvas.clientWidth, h=canvas.clientHeight;
    renderer.setSize(w,h,false); camera.aspect=w/h; camera.updateProjectionMatrix();
  }
  resize(); new ResizeObserver(resize).observe(canvas);

  let dp = 0;
  ScrollTrigger.create({
    trigger: '#contato', start: 'top bottom', end: 'bottom bottom',
    scrub: 2, onUpdate(s) { dp = s.progress; }
  });

  let t=0;
  function animate() {
    requestAnimationFrame(animate);
    t += 0.008;
    const drift = dp * 4;
    frags.forEach((m,i) => {
      m.rotation.x += m.userData.rx; m.rotation.y += m.userData.ry;
      m.position.x = m.userData.ox + Math.sin(t+i)*0.1 + (m.userData.ox/3)*drift;
      m.position.y = m.userData.oy + Math.cos(t+i)*0.1 + (m.userData.oy/3)*drift;
      m.position.z = m.userData.oz + drift*0.5;
      m.material.opacity = (1-dp*0.65) * (m.material.color.getHex()===0x00ff41 ? 0.35 : 0.2);
    });
    scene.rotation.y = t*0.04;
    renderer.render(scene, camera);
  }
  if (!reducedMotion) animate(); else renderer.render(scene, camera);
}());

/* ═══════════════════════════════════════════════════════════════════
   11. SOUND
   ═══════════════════════════════════════════════════════════════════ */
(function initSound() {
  let enabled = false, ctx = null;
  const btn  = document.getElementById('sound-toggle');
  const icon = document.getElementById('sound-icon');

  function ac() { return ctx || (ctx = new (window.AudioContext||window.webkitAudioContext)()); }

  function playClick(freq=880) {
    if (!enabled) return;
    const a=ac(), o=a.createOscillator(), g=a.createGain();
    o.connect(g); g.connect(a.destination);
    o.frequency.setValueAtTime(freq, a.currentTime);
    o.frequency.exponentialRampToValueAtTime(freq/2, a.currentTime+0.05);
    g.gain.setValueAtTime(0.055, a.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime+0.07);
    o.start(); o.stop(a.currentTime+0.07);
  }

  btn.addEventListener('click', () => {
    enabled = !enabled;
    icon.textContent = enabled ? '◉ SOM' : '◎ SOM';
    if (enabled) playClick(1200);
  });
  document.querySelectorAll('a, .project-card').forEach(el => {
    el.addEventListener('click', () => playClick(660));
  });
}());

/* ═══════════════════════════════════════════════════════════════════
   12. NAV HIDE ON SCROLL DOWN
   ═══════════════════════════════════════════════════════════════════ */
(function initNav() {
  const nav = document.getElementById('nav');
  let last = 0;
  nav.style.transition = 'opacity 0.3s';
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    nav.style.opacity = (y > last && y > 80) ? '0' : '1';
    nav.style.pointerEvents = (y > last && y > 80) ? 'none' : '';
    last = y;
  }, { passive: true });
}());

/* ═══════════════════════════════════════════════════════════════════
   13. EASTER EGGS
   ═══════════════════════════════════════════════════════════════════ */

/* — console ASCII art — */
console.log(
  '%c\n' +
  ' ╔══════════════════════════════════════════════╗\n' +
  ' ║                                              ║\n' +
  ' ║   escobar@python:~$ whoami                   ║\n' +
  ' ║   pedro escobar                              ║\n' +
  ' ║                                              ║\n' +
  ' ║   escobar@python:~$ uname -a                 ║\n' +
  ' ║   porto alegre · br · 2026                   ║\n' +
  ' ║   programando desde os 13                    ║\n' +
  ' ║                                              ║\n' +
  ' ║   escobar@python:~$ cat ./contato.txt        ║\n' +
  ' ║   email  : pedro@sterra.fun                  ║\n' +
  ' ║   github : github.com/escobarpython          ║\n' +
  ' ║                                              ║\n' +
  ' ║   [easter egg encontrado]                    ║\n' +
  ' ║   clique no nome 5x na pagina.               ║\n' +
  ' ║                                              ║\n' +
  ' ║   escobar@python:~$ _                        ║\n' +
  ' ╚══════════════════════════════════════════════╝\n',
  'color:#00ff41; background:#000; font-family:monospace; font-size:10.5px; line-height:1.5; padding:16px;'
);

/* — 5x click on name: re-shatter — */
(function initSecretClick() {
  let count = 0;
  const name = document.getElementById('hero-name');
  if (!name || reducedMotion) return;

  name.addEventListener('click', () => {
    count++;
    if (count < 5) return;
    count = 0;
    const chars = [...name.querySelectorAll('.char')];
    gsap.to(chars, {
      opacity: 0, y: () => gsap.utils.random(-220,220),
      x: () => gsap.utils.random(-160,160),
      rotation: () => gsap.utils.random(-100,100),
      scale: () => gsap.utils.random(0.05,2.5),
      color: '#00ff41',
      duration: 0.35, ease: 'power3.in',
      stagger: { amount: 0.18, from: 'random' },
      onComplete() {
        gsap.to(chars, {
          opacity:1, y:0, x:0, rotation:0, scale:1, color:'#fff',
          duration: 1.1, ease: 'expo.out',
          stagger: { amount: 0.45, from: 'random' }
        });
      }
    });
  });
}());
