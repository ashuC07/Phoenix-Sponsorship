/* =============================================
   MAIN.JS — Team Phoenix Sponsorship Website
   SGGSIET BAJA SAE India 2026
   ============================================= */

/* ─── PRELOADER CONTROLLER ─── */
(function PreloaderController() {
  const TOTAL_MS   = 4500;   // total duration
  const FLASH_AT   = 3800;   // when to fire the white flash
  const HIDE_AT    = 4100;   // when to start fading out
  const REMOVE_AT  = 4600;   // when to fully remove from DOM
  const SPARKS_AT  = 1500;   // when to burst sparks
  const CHIME_AT   = 700;    // when to play the intro chime

  const pl      = document.getElementById('preloader');
  const bar     = document.getElementById('plBar');
  const pct     = document.getElementById('plPct');
  const flash   = document.getElementById('plFlash');
  const sparks  = document.getElementById('plSparks');

  if (!pl) return;

  // Lock scroll
  document.body.classList.add('pl-loading');

  // ── Progress counter ──
  const startTime = performance.now();
  let raf;

  function easeInOutQuart(t) {
    return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
  }

  function tick(now) {
    const elapsed  = now - startTime;
    const raw      = Math.min(elapsed / TOTAL_MS, 1);
    // Ease: fast mid, slow at ends — gives dramatic "almost there" feel
    const eased    = easeInOutQuart(Math.min(raw * 1.18, 1)); // overshoot slightly then clamp
    const progress = Math.min(Math.round(eased * 100), 100);

    if (bar) bar.style.width = progress + '%';
    if (pct) pct.textContent = progress + '%';

    if (elapsed < TOTAL_MS) {
      raf = requestAnimationFrame(tick);
    }
  }
  raf = requestAnimationFrame(tick);

  // ── Intro chime via Web Audio ──
  setTimeout(() => {
    try {
      const ac = new (window.AudioContext || window.webkitAudioContext)();
      const notes = [330, 440, 550, 660, 880];
      notes.forEach((freq, i) => {
        const osc  = ac.createOscillator();
        const gain = ac.createGain();
        osc.connect(gain); gain.connect(ac.destination);
        osc.type = 'sine';
        const t = ac.currentTime + i * 0.1;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.12, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
        osc.start(t); osc.stop(t + 0.36);
      });
    } catch(e) {}
  }, CHIME_AT);

  // ── Spark burst from logo ──
  setTimeout(() => {
    if (!sparks) return;
    const colors = ['#00e5ff','#ffd700','#ff7000','#00ffaa','#fff'];
    for (let i = 0; i < 28; i++) {
      const s = document.createElement('div');
      s.className = 'pl-spark';
      const angle = (i / 28) * 360 + Math.random() * 13;
      const dist  = 55 + Math.random() * 55;
      const dur   = 0.5 + Math.random() * 0.6;
      const color = colors[Math.floor(Math.random() * colors.length)];
      s.style.cssText = `
        --angle: ${angle}deg;
        --dist: ${dist}px;
        background: ${color};
        box-shadow: 0 0 6px ${color};
        animation-duration: ${dur}s;
        width: ${Math.random() * 3 + 1.5}px;
        height: ${Math.random() * 3 + 1.5}px;
      `;
      sparks.appendChild(s);
      setTimeout(() => s.remove(), dur * 1000 + 100);
    }
    // Second smaller burst
    setTimeout(() => {
      for (let i = 0; i < 16; i++) {
        const s = document.createElement('div');
        s.className = 'pl-spark';
        const angle = (i / 16) * 360 + Math.random() * 20;
        const dist  = 30 + Math.random() * 40;
        const dur   = 0.4 + Math.random() * 0.4;
        const color = colors[Math.floor(Math.random() * colors.length)];
        s.style.cssText = `
          --angle: ${angle}deg;
          --dist: ${dist}px;
          background: ${color};
          box-shadow: 0 0 4px ${color};
          animation-duration: ${dur}s;
          width: ${Math.random() * 2 + 1}px;
          height: ${Math.random() * 2 + 1}px;
        `;
        sparks.appendChild(s);
        setTimeout(() => s.remove(), dur * 1000 + 100);
      }
    }, 300);
  }, SPARKS_AT);

  // ── Flash ──
  setTimeout(() => {
    if (flash) flash.classList.add('pl-flash-go');
    // Play exit impact sound
    try {
      const ac = new (window.AudioContext || window.webkitAudioContext)();
      const osc  = ac.createOscillator();
      const gain = ac.createGain();
      osc.connect(gain); gain.connect(ac.destination);
      osc.type = 'square';
      osc.frequency.setValueAtTime(880, ac.currentTime);
      osc.frequency.exponentialRampToValueAtTime(120, ac.currentTime + 0.15);
      gain.gain.setValueAtTime(0.18, ac.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.18);
      osc.start(ac.currentTime); osc.stop(ac.currentTime + 0.2);
    } catch(e) {}
  }, FLASH_AT);

  // ── Hide ──
  setTimeout(() => {
    if (pl) pl.classList.add('pl-hidden');
  }, HIDE_AT);

  // ── Remove & unlock ──
  setTimeout(() => {
    if (pl) pl.remove();
    document.body.classList.remove('pl-loading');
    cancelAnimationFrame(raf);
  }, REMOVE_AT);
})();

/* ─── BUTTON SOUND ENGINE (Web Audio API) ─── */
const SoundFX = (() => {
  let ctx = null;

  function getCtx() {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  /**
   * Play a layered sci-fi click sound.
   * type: 'click' | 'hover' | 'submit'
   */
  function play(type = 'click') {
    try {
      const ac = getCtx();
      const now = ac.currentTime;

      if (type === 'hover') {
        // Subtle soft blip
        const osc = ac.createOscillator();
        const gain = ac.createGain();
        osc.connect(gain); gain.connect(ac.destination);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1200, now);
        osc.frequency.exponentialRampToValueAtTime(900, now + 0.06);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
        osc.start(now); osc.stop(now + 0.07);
        return;
      }

      if (type === 'submit') {
        // Rising confirmation chime
        [0, 0.08, 0.16].forEach((offset, i) => {
          const osc = ac.createOscillator();
          const gain = ac.createGain();
          osc.connect(gain); gain.connect(ac.destination);
          osc.type = 'sine';
          const freqs = [440, 550, 660];
          osc.frequency.setValueAtTime(freqs[i], now + offset);
          gain.gain.setValueAtTime(0.18, now + offset);
          gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.25);
          osc.start(now + offset); osc.stop(now + offset + 0.26);
        });
        return;
      }

      // — Default "click" — three-layer sci-fi sound —

      // Layer 1: High-freq sharp tick
      const tick = ac.createOscillator();
      const tickGain = ac.createGain();
      tick.connect(tickGain); tickGain.connect(ac.destination);
      tick.type = 'square';
      tick.frequency.setValueAtTime(2200, now);
      tick.frequency.exponentialRampToValueAtTime(800, now + 0.04);
      tickGain.gain.setValueAtTime(0.12, now);
      tickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
      tick.start(now); tick.stop(now + 0.05);

      // Layer 2: Mid-range body sweep
      const body = ac.createOscillator();
      const bodyGain = ac.createGain();
      const bodyFilter = ac.createBiquadFilter();
      body.connect(bodyFilter); bodyFilter.connect(bodyGain); bodyGain.connect(ac.destination);
      body.type = 'sawtooth';
      body.frequency.setValueAtTime(400, now);
      body.frequency.exponentialRampToValueAtTime(160, now + 0.1);
      bodyFilter.type = 'bandpass';
      bodyFilter.frequency.value = 300;
      bodyFilter.Q.value = 2;
      bodyGain.gain.setValueAtTime(0.18, now);
      bodyGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      body.start(now); body.stop(now + 0.12);

      // Layer 3: Sub-bass thump
      const sub = ac.createOscillator();
      const subGain = ac.createGain();
      sub.connect(subGain); subGain.connect(ac.destination);
      sub.type = 'sine';
      sub.frequency.setValueAtTime(120, now);
      sub.frequency.exponentialRampToValueAtTime(40, now + 0.08);
      subGain.gain.setValueAtTime(0.22, now);
      subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      sub.start(now); sub.stop(now + 0.1);

    } catch (e) {
      // Web Audio not supported — fail silently
    }
  }

  return { play };
})();

/* Attach click sounds to all interactive elements */
function attachButtonSounds() {
  // Primary & outline buttons — full click sound
  document.querySelectorAll('.btn, .tier-btn, .submit-btn, .nav-link, .cta-nav').forEach(el => {
    el.addEventListener('click', () => SoundFX.play('click'));
    el.addEventListener('mouseenter', () => SoundFX.play('hover'));
  });

  // Submit button — confirmation chime on submit
  const submitBtn = document.getElementById('submitBtn');
  if (submitBtn) {
    submitBtn.addEventListener('click', (e) => {
      // Only play chime if form is valid (will be submitted)
      const form = document.getElementById('contactForm');
      if (form && form.checkValidity()) SoundFX.play('submit');
    });
  }
}

// Run after DOM is ready
document.addEventListener('DOMContentLoaded', attachButtonSounds);
// Also run immediately in case DOM is already loaded
if (document.readyState !== 'loading') attachButtonSounds();

/* ─── CUSTOM CURSOR ─── */
const cursor = document.getElementById('cursor');
const cursorTrail = document.getElementById('cursorTrail');
let mx = 0, my = 0, tx = 0, ty = 0;

document.addEventListener('mousemove', (e) => {
  mx = e.clientX;
  my = e.clientY;
  cursor.style.left = mx + 'px';
  cursor.style.top  = my + 'px';
});

function animateCursor() {
  tx += (mx - tx) * 0.12;
  ty += (my - ty) * 0.12;
  cursorTrail.style.left = tx + 'px';
  cursorTrail.style.top  = ty + 'px';
  requestAnimationFrame(animateCursor);
}
animateCursor();

document.querySelectorAll('a, button, .tier-card, .about-card, .benefit-card, .domain-item').forEach(el => {
  el.addEventListener('mouseenter', () => {
    cursor.classList.add('cursor-hover');
    cursorTrail.classList.add('cursor-hover');
  });
  el.addEventListener('mouseleave', () => {
    cursor.classList.remove('cursor-hover');
    cursorTrail.classList.remove('cursor-hover');
  });
});


/* ─── GLOBAL PARTICLE CANVAS ─── */
(function() {
  const canvas = document.getElementById('particleCanvas');
  const ctx = canvas.getContext('2d');
  let particles = [];

  function resize() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  class Particle {
    constructor() { this.reset(); }
    reset() {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * canvas.height;
      this.r = Math.random() * 1.5 + 0.3;
      this.alpha = Math.random() * 0.5 + 0.1;
      this.vx = (Math.random() - 0.5) * 0.3;
      this.vy = (Math.random() - 0.5) * 0.3;
      this.life = 0;
      this.maxLife = Math.random() * 200 + 100;
    }
    update() {
      this.x += this.vx;
      this.y += this.vy;
      this.life++;
      if (this.life > this.maxLife || this.x < 0 || this.x > canvas.width ||
          this.y < 0 || this.y > canvas.height) this.reset();
    }
    draw() {
      const prog = Math.sin((this.life / this.maxLife) * Math.PI);
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(0,229,255,${this.alpha * prog})`;
      ctx.fill();
    }
  }

  for (let i = 0; i < 120; i++) particles.push(new Particle());

  // Draw connection lines
  function drawConnections() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        if (dist < 110) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(0,229,255,${0.08 * (1 - dist / 110)})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }
  }

  function loop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => { p.update(); p.draw(); });
    drawConnections();
    requestAnimationFrame(loop);
  }
  loop();
})();

/* ─── HERO 3D CANVAS (Floating Orbs / Rings) ─── */
(function() {
  const canvas = document.getElementById('heroCanvas3D');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H, t = 0;

  function resize() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  // 3D-style floating rings
  const rings = [
    { cx: 0.8, cy: 0.35, rx: 0.18, ry: 0.05, speed: 0.5, alpha: 0.15 },
    { cx: 0.75, cy: 0.4,  rx: 0.13, ry: 0.04, speed: 0.8, alpha: 0.1  },
    { cx: 0.85, cy: 0.5,  rx: 0.1,  ry: 0.03, speed: 1.2, alpha: 0.08 },
  ];

  const floatingDots = Array.from({ length: 25 }, () => ({
    x: Math.random() * 0.5 + 0.5,
    y: Math.random(),
    r: Math.random() * 2 + 1,
    speed: Math.random() * 0.4 + 0.1,
    phase: Math.random() * Math.PI * 2,
    alpha: Math.random() * 0.4 + 0.1,
  }));

  function loop() {
    ctx.clearRect(0, 0, W, H);
    t += 0.01;

    // Draw rings
    rings.forEach((ring, i) => {
      const rot = t * ring.speed;
      const cx = ring.cx * W;
      const cy = ring.cy * H + Math.sin(t * 0.5 + i) * 15;
      const rx = ring.rx * W;
      const ry = ring.ry * H;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);

      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(0,229,255,${ring.alpha})`;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Dashes
      for (let d = 0; d < 8; d++) {
        const a = (d / 8) * Math.PI * 2 + rot;
        const dx = Math.cos(a) * rx;
        const dy = Math.sin(a) * ry;
        ctx.beginPath();
        ctx.arc(dx, dy, 2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(0,229,255,${ring.alpha * 2})`;
        ctx.fill();
      }
      ctx.restore();
    });

    // Floating dots
    floatingDots.forEach(dot => {
      const x = dot.x * W;
      const y = dot.y * H + Math.sin(t * dot.speed + dot.phase) * 20;
      ctx.beginPath();
      ctx.arc(x, y, dot.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(0,229,255,${dot.alpha})`;
      ctx.fill();
    });

    // Glowing cross hair at right
    const chx = W * 0.82, chy = H * 0.42;
    const sz = 30;
    ctx.strokeStyle = 'rgba(0,229,255,0.25)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(chx - sz, chy);
    ctx.lineTo(chx + sz, chy);
    ctx.moveTo(chx, chy - sz);
    ctx.lineTo(chx, chy + sz);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(chx, chy, sz * 0.6, 0, Math.PI * 2);
    ctx.stroke();

    requestAnimationFrame(loop);
  }
  loop();
})();

/* ─── NAVBAR SCROLL EFFECT ─── */
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  if (window.scrollY > 60) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
});

/* ─── REVEAL ON SCROLL (IntersectionObserver) ─── */
const revealEls = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right');
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      entry.target.style.transitionDelay = entry.target.dataset.delay || getDelay(entry.target) + 's';
    }
  });
}, { threshold: 0.12 });

function getDelay(el) {
  const siblings = Array.from(el.parentElement?.children || []);
  const idx = siblings.indexOf(el);
  return (idx * 0.08).toFixed(2);
}

revealEls.forEach(el => observer.observe(el));

/* ─── COUNTER ANIMATION ─── */
function animateCounter(el, target, duration = 2000) {
  let start = 0;
  const step = (timestamp) => {
    if (!start) start = timestamp;
    const prog = Math.min((timestamp - start) / duration, 1);
    const ease = 1 - Math.pow(1 - prog, 4); // easeOutQuart
    el.textContent = Math.floor(ease * target).toLocaleString();
    if (prog < 1) requestAnimationFrame(step);
    else el.textContent = target.toLocaleString();
  };
  requestAnimationFrame(step);
}

const statsSection = document.querySelector('.stats-bar');
let statsAnimated = false;
const statsObs = new IntersectionObserver((entries) => {
  if (entries[0].isIntersecting && !statsAnimated) {
    statsAnimated = true;
    animateCounter(document.getElementById('stat1'), 1976);
    animateCounter(document.getElementById('stat2'), 46);
    animateCounter(document.getElementById('stat3'), 100);
    animateCounter(document.getElementById('stat4'), 4);
  }
}, { threshold: 0.5 });
if (statsSection) statsObs.observe(statsSection);

/* ─── PARALLAX SCROLL ─── */
window.addEventListener('scroll', () => {
  const sy = window.scrollY;

  // Hero image parallax
  const heroImg = document.querySelector('.hero-img');
  if (heroImg) {
    heroImg.style.transform = `scale(1.08) translateY(${sy * 0.3}px)`;
  }

  // Hero grid parallax
  const heroGrid = document.querySelector('.hero-grid');
  if (heroGrid) {
    heroGrid.style.transform = `translateY(${sy * 0.15}px)`;
  }

  // Benefits bg parallax
  const benefitsBg = document.getElementById('benefitsBg');
  if (benefitsBg) {
    const section = document.getElementById('benefits');
    if (section) {
      const rect = section.getBoundingClientRect();
      benefitsBg.style.transform = `translateY(${rect.top * -0.1}px)`;
    }
  }

  // Racing lines speed based on scroll
  document.querySelectorAll('.r-line').forEach((el, i) => {
    el.style.animationDuration = Math.max(1, 4 - sy * 0.003 + i * 0.5) + 's';
  });
});

/* ─── TILING MOUSE PARALLAX ON TIER CARDS ─── */
document.querySelectorAll('.tier-card').forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `
      translateY(-12px) scale(1.02)
      rotateX(${-y * 8}deg)
      rotateY(${x * 8}deg)
    `;
    card.style.boxShadow = `
      ${-x * 20}px ${-y * 20}px 40px rgba(0,0,0,0.3),
      0 25px 70px rgba(0, 0, 0, 0.4)
    `;
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
    card.style.boxShadow = '';
  });
});

/* ─── ABOUT CARD TILT ─── */
document.querySelectorAll('.about-card, .benefit-card').forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `
      translateY(-8px)
      rotateX(${-y * 5}deg)
      rotateY(${x * 5}deg)
    `;
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
  });
});

/* ─── CONTACT CANVAS (Animated Background) ─── */
(function() {
  const canvas = document.getElementById('contactCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H, t = 0;

  function resize() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  const waves = [
    { amp: 40, freq: 0.003, speed: 0.5, alpha: 0.05, offset: 0 },
    { amp: 25, freq: 0.005, speed: 0.8, alpha: 0.04, offset: 100 },
    { amp: 60, freq: 0.002, speed: 0.3, alpha: 0.03, offset: 200 },
  ];

  function loop() {
    ctx.clearRect(0, 0, W, H);
    t += 0.01;

    waves.forEach(wave => {
      ctx.beginPath();
      for (let x = 0; x <= W; x += 2) {
        const y = H / 2 + Math.sin(x * wave.freq + t * wave.speed + wave.offset) * wave.amp;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = `rgba(0,229,255,${wave.alpha})`;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });

    requestAnimationFrame(loop);
  }
  loop();
})();

/* ─── CONTACT FORM ─── */
const form = document.getElementById('contactForm');
const formSuccess = document.getElementById('formSuccess');
const submitBtn = document.getElementById('submitBtn');

form?.addEventListener('submit', (e) => {
  e.preventDefault();

  // Ripple effect
  const btn = submitBtn;
  const ripple = btn.querySelector('.btn-ripple');
  ripple.style.width  = '200px';
  ripple.style.height = '200px';
  ripple.style.left   = '50%';
  ripple.style.top    = '50%';
  ripple.style.transition = 'all 0.6s ease';
  ripple.style.opacity = '0';
  setTimeout(() => {
    ripple.style.width  = '0';
    ripple.style.height = '0';
    ripple.style.opacity = '1';
    ripple.style.transition = 'none';
  }, 600);

  // Simulate submission
  btn.textContent = 'Sending...';
  btn.style.opacity = '0.7';
  setTimeout(() => {
    btn.style.display = 'none';
    formSuccess.style.display = 'block';
  }, 1500);
});

/* ─── TABLE ROW HOVER HIGHLIGHT ─── */
document.querySelectorAll('.sponsor-table tbody tr').forEach(row => {
  row.addEventListener('mouseenter', () => {
    row.style.background = 'rgba(0,229,255,0.06)';
  });
  row.addEventListener('mouseleave', () => {
    row.style.background = '';
  });
});

/* ─── HAMBURGER MENU ─── */
const hamburger = document.getElementById('hamburger');
const navLinks = document.querySelector('.nav-links');
hamburger?.addEventListener('click', () => {
  navLinks.style.display = navLinks.style.display === 'flex' ? 'none' : 'flex';
  navLinks.style.flexDirection = 'column';
  navLinks.style.position = 'absolute';
  navLinks.style.top = '100%';
  navLinks.style.left = '0';
  navLinks.style.right = '0';
  navLinks.style.padding = '1rem 2rem';
  navLinks.style.background = 'rgba(3,8,16,0.97)';
  navLinks.style.backdropFilter = 'blur(20px)';
  navLinks.style.borderBottom = '1px solid rgba(0,229,255,0.15)';
});

/* ─── SMOOTH ANCHOR SCROLLING WITH HIGHLIGHT ─── */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', (e) => {
    e.preventDefault();
    const target = document.querySelector(a.getAttribute('href'));
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

/* ─── ACTIVE NAV LINK ─── */
const sections = document.querySelectorAll('section[id]');
const navLinkEls = document.querySelectorAll('.nav-link');

const sectionObs = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navLinkEls.forEach(link => link.classList.remove('active'));
      const active = document.querySelector(`.nav-link[href="#${entry.target.id}"]`);
      if (active) active.classList.add('active');
    }
  });
}, { threshold: 0.4 });

sections.forEach(s => sectionObs.observe(s));

/* ─── 3D TILT ON CAR SHOWCASE ─── */
const carImg = document.getElementById('car3dImg');
const carShowcase = document.querySelector('.car-showcase-inner');
carShowcase?.addEventListener('mousemove', (e) => {
  const rect = carShowcase.getBoundingClientRect();
  const x = (e.clientX - rect.left) / rect.width - 0.5;
  const y = (e.clientY - rect.top) / rect.height - 0.5;
  carShowcase.style.transform = `rotateX(${-y * 6}deg) rotateY(${x * 6}deg)`;
  if (carImg) carImg.style.transform = `scale(1.04) translate(${x * 8}px, ${y * 8}px)`;
});
carShowcase?.addEventListener('mouseleave', () => {
  carShowcase.style.transform = '';
  if (carImg) carImg.style.transform = '';
});

/* ─── STAGGER TIER CARD REVEAL ─── */
document.querySelectorAll('.tier-card').forEach((card, i) => {
  card.style.transitionDelay = (i * 0.1) + 's';
});

/* ─── FLOATING PARTICLES ON ELITE TIER ─── */
(function() {
  const eliteCard = document.getElementById('tier-elite');
  if (!eliteCard) return;
  const container = eliteCard.querySelector('.tier-particles');
  if (!container) return;

  for (let i = 0; i < 12; i++) {
    const p = document.createElement('div');
    p.style.cssText = `
      position: absolute;
      width: ${Math.random() * 3 + 1}px;
      height: ${Math.random() * 3 + 1}px;
      background: gold;
      border-radius: 50%;
      left: ${Math.random() * 100}%;
      top: ${Math.random() * 100}%;
      opacity: 0;
      animation: eliteFloat ${Math.random() * 3 + 2}s ease-in-out ${Math.random() * 2}s infinite;
      pointer-events: none;
    `;
    container.appendChild(p);
  }

  const style = document.createElement('style');
  style.textContent = `
    @keyframes eliteFloat {
      0%, 100% { transform: translateY(0); opacity: 0; }
      20% { opacity: 0.7; }
      80% { opacity: 0.7; }
      50% { transform: translateY(-30px); opacity: 0.5; }
    }
  `;
  document.head.appendChild(style);
})();

/* ─── GLITCH RANDOMIZER ─── */
const glitchEl = document.querySelector('.glitch-text');
if (glitchEl) {
  setInterval(() => {
    glitchEl.style.textShadow = `
      ${(Math.random()-0.5)*4}px 0 rgba(255,0,68,0.7),
      ${(Math.random()-0.5)*4}px 0 rgba(0,255,231,0.7),
      0 0 40px rgba(0,229,255,0.6)
    `;
    setTimeout(() => {
      glitchEl.style.textShadow = '0 0 40px rgba(0,229,255,0.7)';
    }, 80);
  }, 3500);
}

/* ─── HERO CHAR SPLIT ANIMATION ─── */
(function splitHeroTitle() {
  const baseDelay = 0.55; // seconds offset after page load

  function splitLine(el, extraDelay) {
    const text = el.textContent;
    el.textContent = '';
    el.style.opacity = '1'; // override initial fadeInUp opacity
    el.style.transform = 'none';
    el.style.animation = 'none';

    [...text].forEach((char, i) => {
      const span = document.createElement('span');
      span.className = 'char';
      span.textContent = char === ' ' ? '\u00a0' : char;
      span.style.animationDelay = (baseDelay + extraDelay + i * 0.045) + 's';
      el.appendChild(span);
    });
  }

  const line1 = document.getElementById('heroLine1');
  const line2 = document.getElementById('heroLine2');

  if (line1) splitLine(line1, 0);
  if (line2) {
    // line2 is .glitch-text — update ::before/::after data-text via data attribute
    splitLine(line2, 0.55);
  }
})();

/* ─── PHOENIX EMBER PARTICLES ─── */
(function spawnEmbers() {
  const container = document.getElementById('heroEmbers');
  if (!container) return;

  const EMBER_COUNT = 28;
  const colors = [
    'rgba(255,120,0,',    // orange
    'rgba(255,200,0,',    // gold
    'rgba(255,60,0,',     // red-orange
    'rgba(0,229,255,',    // occasionally cyan (phoenix energy)
  ];

  for (let i = 0; i < EMBER_COUNT; i++) {
    const el = document.createElement('div');
    el.className = 'ember';

    const size = Math.random() * 4 + 1.5;             // 1.5–5.5px
    const left = 10 + Math.random() * 55;              // left 10–65% (content side)
    const duration = 5 + Math.random() * 10;           // 5–15s
    const delay = Math.random() * -15;                 // stagger from negative so some start mid-rise
    const color = colors[Math.floor(Math.random() * colors.length)];
    const alpha = (Math.random() * 0.5 + 0.4).toFixed(2);
    const drift = (Math.random() - 0.5) * 60;          // horizontal drift px

    el.style.cssText = `
      width: ${size}px;
      height: ${size}px;
      left: ${left}%;
      bottom: -10px;
      background: ${color}${alpha});
      box-shadow: 0 0 ${size * 2}px ${color}0.8);
      animation-duration: ${duration}s;
      animation-delay: ${delay}s;
      transform: translateX(0);
      filter: blur(${Math.random() * 1}px);
    `;

    // Override keyframe for horizontal drift by wrapping in inline style trick
    el.style.setProperty('--drift', drift + 'px');

    container.appendChild(el);
  }

  // Inject drift variant keyframes
  const driftStyle = document.createElement('style');
  driftStyle.textContent = `
    @keyframes emberRise {
      0%   { transform: translateY(0) translateX(0) scale(1); opacity: 0; }
      8%   { opacity: 1; }
      80%  { opacity: 0.7; }
      100% { transform: translateY(-105vh) translateX(var(--drift, 0px)) scale(0.15); opacity: 0; }
    }
  `;
  document.head.appendChild(driftStyle);
})();

/* ─── HERO MOUSE PARALLAX ─── */
(function heroParallax() {
  const hero = document.getElementById('hero');
  const content = document.getElementById('heroContent');
  const orbs    = document.querySelectorAll('.hero-orb');
  const grid    = document.querySelector('.hero-grid');
  if (!hero || !content) return;

  hero.addEventListener('mousemove', (e) => {
    const rect  = hero.getBoundingClientRect();
    const cx    = rect.width  / 2;
    const cy    = rect.height / 2;
    const dx    = (e.clientX - rect.left - cx) / cx; // -1 to 1
    const dy    = (e.clientY - rect.top  - cy) / cy; // -1 to 1

    // Content subtle float
    content.style.transform = `translate(${dx * 10}px, ${dy * 6}px)`;

    // Orbs drift more
    orbs.forEach((orb, i) => {
      const factor = (i + 1) * 12;
      orb.style.transform = `translate(${dx * factor}px, ${dy * factor * 0.7}px)`;
    });

    // Grid counter-moves slightly
    if (grid) grid.style.transform = `translate(${-dx * 8}px, ${-dy * 5}px)`;
  });

  hero.addEventListener('mouseleave', () => {
    content.style.transform = '';
    orbs.forEach(o => o.style.transform = '');
    if (grid) grid.style.transform = '';
  });
})();

/* ─── PERFORMANCE: Pause animations when tab hidden ─── */
document.addEventListener('visibilitychange', () => {
  document.body.style.animationPlayState = document.hidden ? 'paused' : 'running';
});

console.log('%c🔥 TEAM PHOENIX — RISING FROM ASHES', 'color:#00e5ff;font-family:monospace;font-size:18px;font-weight:bold;');
console.log('%cSGGSIET Nanded · Baja SAE India 2026', 'color:#7a9ab8;font-family:monospace;');

