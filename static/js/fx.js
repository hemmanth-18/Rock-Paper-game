/* ═══════════════════════════════════════
   CIPHER — Advanced FX Engine
   Smoke · Particles · Lightning · Aurora
═══════════════════════════════════════ */

const canvas = document.getElementById('c');
const ctx    = canvas.getContext('2d');
let   W, H, mx = 0, my = 0, lx = 0, ly = 0;

function resize() {
  W = canvas.width  = window.innerWidth;
  H = canvas.height = window.innerHeight;
}
resize();
window.addEventListener('resize', resize);

// ─── CURSOR TRAIL ───
const cursorEl = document.getElementById('cursor');
const trailEl  = document.getElementById('trail');
let tx = 0, ty = 0;

document.addEventListener('mousemove', e => {
  mx = e.clientX; my = e.clientY;
  cursorEl.style.left = mx + 'px';
  cursorEl.style.top  = my + 'px';
});

document.addEventListener('touchmove', e => {
  const t = e.touches[0];
  mx = t.clientX; my = t.clientY;
  cursorEl.style.left = mx + 'px';
  cursorEl.style.top  = my + 'px';
}, { passive: true });

function lerpCursor() {
  tx += (mx - tx) * 0.14;
  ty += (my - ty) * 0.14;
  trailEl.style.left = tx + 'px';
  trailEl.style.top  = ty + 'px';
  requestAnimationFrame(lerpCursor);
}
lerpCursor();

// ─── PALETTE ───
const PAL = [
  [0, 229, 255],   // cyan
  [180, 74, 255],  // purple
  [255, 45, 120],  // pink
  [0, 255, 157],   // mint (rarer)
];
function randColor() { return PAL[Math.random() < .7 ? Math.floor(Math.random()*3) : 3]; }

// ─── SMOKE PARTICLES ───
class Smoke {
  constructor(x, y, large = false) {
    this.x  = x + (Math.random()-.5) * 24;
    this.y  = y + (Math.random()-.5) * 24;
    this.vx = (Math.random()-.5) * 1.4;
    this.vy = -(Math.random() * 1.8 + .4);
    this.life    = 1;
    this.decay   = large ? .003 + Math.random()*.004 : .009 + Math.random()*.008;
    this.size    = large ? Math.random()*90+60 : Math.random()*44+18;
    this.grow    = large ? .25 : .18;
    this.twist   = (Math.random()-.5)*.008;
    this.angle   = Math.random()*Math.PI*2;
    const [r,g,b] = randColor();
    this.r = r; this.g = g; this.b = b;
  }
  step() {
    this.x += this.vx; this.y += this.vy;
    this.vx *= .99; this.vy *= .985;
    this.life -= this.decay;
    this.size += this.grow;
    this.angle += this.twist;
  }
  draw() {
    const a = Math.max(0, this.life * .13);
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);
    const g = ctx.createRadialGradient(0,0,0,0,0,this.size);
    g.addColorStop(0,  `rgba(${this.r},${this.g},${this.b},${a})`);
    g.addColorStop(.55,`rgba(${this.r},${this.g},${this.b},${a*.3})`);
    g.addColorStop(1,  `rgba(${this.r},${this.g},${this.b},0)`);
    ctx.beginPath();
    ctx.arc(0, 0, this.size, 0, Math.PI*2);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.restore();
  }
}

// ─── SPARK PARTICLES ───
class Spark {
  constructor(x, y) {
    this.x  = x; this.y = y;
    this.vx = (Math.random()-.5)*6;
    this.vy = (Math.random()-.5)*6 - 1;
    this.life  = 1;
    this.decay = .03 + Math.random()*.04;
    this.size  = Math.random()*3+1;
    const [r,g,b] = randColor();
    this.r=r;this.g=g;this.b=b;
  }
  step() {
    this.x += this.vx; this.y += this.vy;
    this.vy += .12;
    this.vx *= .96; this.vy *= .96;
    this.life -= this.decay;
  }
  draw() {
    const a = Math.max(0, this.life);
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size*a, 0, Math.PI*2);
    ctx.fillStyle = `rgba(${this.r},${this.g},${this.b},${a*.9})`;
    ctx.shadowBlur = 12;
    ctx.shadowColor = `rgb(${this.r},${this.g},${this.b})`;
    ctx.fill();
    ctx.shadowBlur = 0;
  }
}

// ─── AURORA BANDS ───
class Aurora {
  constructor() { this.reset(); }
  reset() {
    this.x     = Math.random() * W;
    this.y     = H * (.05 + Math.random()*.4);
    this.w     = W * (.4 + Math.random()*.6);
    this.h     = 60 + Math.random()*120;
    this.speed = .0003 + Math.random()*.0005;
    this.t     = Math.random()*100;
    this.life  = 1;
    this.decay = .0005 + Math.random()*.001;
    const [r,g,b] = randColor();
    this.r=r;this.g=g;this.b=b;
  }
  step() {
    this.t += this.speed;
    this.x += Math.sin(this.t * .7)*.4;
    this.life -= this.decay;
    if (this.life <= 0) this.reset();
  }
  draw() {
    const a = Math.max(0, this.life * .04);
    const g = ctx.createRadialGradient(this.x,this.y,0,this.x,this.y+this.h*.3,this.h);
    g.addColorStop(0,   `rgba(${this.r},${this.g},${this.b},${a})`);
    g.addColorStop(.5,  `rgba(${this.r},${this.g},${this.b},${a*.5})`);
    g.addColorStop(1,   `rgba(${this.r},${this.g},${this.b},0)`);
    ctx.save();
    ctx.scale(this.w/this.h,1);
    ctx.beginPath();
    ctx.ellipse(this.x*(this.h/this.w),this.y,this.h*.5,this.h*.5,0,0,Math.PI*2);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.restore();
  }
}

// ─── LIGHTNING ───
class Lightning {
  constructor() {
    this.life = 1;
    this.decay = .06 + Math.random()*.04;
    const side = Math.random() < .5;
    this.x1 = side ? 0 : W;
    this.y1 = Math.random() * H * .6;
    this.x2 = W * (.3 + Math.random()*.4);
    this.y2 = Math.random() * H * .4;
    this.segs = this.buildBolt(this.x1, this.y1, this.x2, this.y2, 5);
    const [r,g,b] = PAL[Math.floor(Math.random()*3)];
    this.r=r;this.g=g;this.b=b;
  }
  buildBolt(x1,y1,x2,y2,depth) {
    if (depth === 0) return [[x1,y1,x2,y2]];
    const mx=(x1+x2)/2+(Math.random()-.5)*(Math.abs(x2-x1)+Math.abs(y2-y1))*.35;
    const my=(y1+y2)/2+(Math.random()-.5)*(Math.abs(x2-x1)+Math.abs(y2-y1))*.35;
    return [...this.buildBolt(x1,y1,mx,my,depth-1),...this.buildBolt(mx,my,x2,y2,depth-1)];
  }
  step() { this.life -= this.decay; }
  draw() {
    if (this.life <= 0) return;
    const a = Math.max(0, this.life);
    ctx.save();
    ctx.strokeStyle = `rgba(${this.r},${this.g},${this.b},${a*.8})`;
    ctx.lineWidth   = 1.5 * a;
    ctx.shadowBlur  = 18;
    ctx.shadowColor = `rgb(${this.r},${this.g},${this.b})`;
    ctx.beginPath();
    this.segs.forEach(([x1,y1,x2,y2]) => { ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); });
    ctx.stroke();
    // bright core
    ctx.strokeStyle = `rgba(255,255,255,${a*.5})`;
    ctx.lineWidth   = .5 * a;
    ctx.shadowBlur  = 6;
    ctx.beginPath();
    this.segs.forEach(([x1,y1,x2,y2]) => { ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); });
    ctx.stroke();
    ctx.restore();
  }
}

// ─── FLOATING ORBS (ambient) ───
class Orb {
  constructor() { this.reset(true); }
  reset(init=false) {
    this.x = Math.random() * W;
    this.y = init ? Math.random()*H : H+60;
    this.r = 30 + Math.random()*80;
    this.vx = (Math.random()-.5)*.3;
    this.vy = -(Math.random()*.5+.15);
    this.life  = 0;
    this.peak  = .6+Math.random()*.4;
    this.decay = .002+Math.random()*.003;
    this.rising= true;
    const [r,g,b] = randColor();
    this.cr=r;this.cg=g;this.cb=b;
  }
  step() {
    this.x += this.vx; this.y += this.vy;
    this.vx += (Math.random()-.5)*.04;
    if (this.rising) {
      this.life += .006;
      if (this.life >= this.peak) this.rising = false;
    } else {
      this.life -= this.decay;
    }
    if (this.life <= 0 || this.y < -100) this.reset();
  }
  draw() {
    const a = Math.max(0, this.life*.06);
    const g = ctx.createRadialGradient(this.x,this.y,0,this.x,this.y,this.r);
    g.addColorStop(0,  `rgba(${this.cr},${this.cg},${this.cb},${a})`);
    g.addColorStop(.6, `rgba(${this.cr},${this.cg},${this.cb},${a*.3})`);
    g.addColorStop(1,  `rgba(${this.cr},${this.cg},${this.cb},0)`);
    ctx.beginPath();
    ctx.arc(this.x,this.y,this.r,0,Math.PI*2);
    ctx.fillStyle = g;
    ctx.fill();
  }
}

// ─── POOLS ───
let smokes    = [];
let sparks    = [];
let lightnings= [];
const auroras = Array.from({length:4},()=>new Aurora());
const orbs    = Array.from({length:8},()=>new Orb());

// ─── SPAWN FROM CURSOR ───
let spawnTimer = 0;
function spawnFromCursor() {
  const dx = mx-lx, dy = my-ly;
  const speed = Math.sqrt(dx*dx+dy*dy);
  const count = Math.min(Math.floor(speed*.35), 6);
  for (let i=0;i<count;i++) smokes.push(new Smoke(mx,my));
  if (speed > 4) for (let i=0;i<Math.floor(speed*.1);i++) sparks.push(new Spark(mx,my));
  lx=mx; ly=my;
}

// ─── MAIN LOOP ───
function loop(t) {
  ctx.clearRect(0,0,W,H);

  // Subtle vignette
  const vig = ctx.createRadialGradient(W/2,H/2,H*.2,W/2,H/2,H*.9);
  vig.addColorStop(0,'transparent');
  vig.addColorStop(1,'rgba(1,3,8,.55)');
  ctx.fillStyle=vig; ctx.fillRect(0,0,W,H);

  // Auroras (back)
  auroras.forEach(a=>{a.step();a.draw()});

  // Orbs
  orbs.forEach(o=>{o.step();o.draw()});

  // Smoke
  smokes = smokes.filter(s=>s.life>0);
  smokes.forEach(s=>{s.step();s.draw()});

  // Sparks
  sparks = sparks.filter(s=>s.life>0);
  sparks.forEach(s=>{s.step();s.draw()});

  // Lightning
  lightnings = lightnings.filter(l=>l.life>0);
  lightnings.forEach(l=>{l.step();l.draw()});

  // Spawn ambient smoke
  spawnTimer++;
  if (spawnTimer%18===0) smokes.push(new Smoke(Math.random()*W, H+20, true));
  if (spawnTimer%240===0 && Math.random()<.5) lightnings.push(new Lightning());

  spawnFromCursor();
  requestAnimationFrame(loop);
}
loop();

// ─── PUBLIC: burst on game events ───
window.fxBurst = function(x, y, count=20) {
  for (let i=0;i<count;i++) sparks.push(new Spark(x,y));
  for (let i=0;i<8;i++)  smokes.push(new Smoke(x,y));
  lightnings.push(new Lightning());
};

window.fxLightning = function() {
  for (let i=0;i<3;i++) lightnings.push(new Lightning());
};
