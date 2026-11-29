// Christmas and New Year: lights under the header, snow or fireworks over the hero photo, the cracker and the countdown.
// The dates come from src/data/season.mjs through the head script, which sets html[data-season] before the first paint.
// This file adds the motion, moves from the Christmas look to the New Year one on time, and takes everything away when
// the season ends, even on a page left open. Only built and loaded while the season runs.
(function () {
  const cfg = window.ocSeason;
  const root = document.documentElement;
  if (!cfg || !root.dataset.season) return;

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const motionOK = () => !reduce.matches;
  const season = () => root.dataset.season || '';
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (list) => list[Math.floor(Math.random() * list.length)];

  function seasonNow() {
    if (cfg.preview) return cfg.preview === 'off' ? '' : cfg.preview;
    const now = Date.now();
    if (now < cfg.ny) return 'christmas';
    return now < cfg.end ? 'newyear' : '';
  }

  // ---------- Lights ----------
  const header = document.querySelector('.site-header');
  const lights = document.querySelector('.festive-lights');
  const BULBS = {
    christmas: ['#E0453F', '#F2A81D', '#3FA34D', '#FFF1D0', '#F0A86E'],
    newyear: ['#F2A81D', '#FFF1D0', '#FFD66B', '#F0A86E', '#FBF4E7'],
  };
  let lightsWidth = 0;

  // The wire sags between hooks, with three bulbs on each sag. Bulbs stop short of the edge, so nothing overflows.
  function hangLights(force) {
    if (!lights) return;
    const width = lights.clientWidth;
    if (!width || (!force && width === lightsWidth)) return;
    lightsWidth = width;
    // A whole number of sags, stretched to fit, so the wire ends exactly at the right edge.
    const sags = Math.max(1, Math.round(width / (width < 640 ? 84 : 112)));
    const span = width / sags;
    const low = 19;
    const colors = BULBS[season()] || BULBS.christmas;
    let d = 'M0 1';
    const points = [];
    for (let i = 0; i < sags; i++) {
      const x0 = i * span;
      const x1 = x0 + span;
      const xc = x0 + span / 2;
      d += ` Q${xc.toFixed(1)} ${low} ${i === sags - 1 ? width : x1.toFixed(1)} 1`;
      [0.2, 0.5, 0.8].forEach((t) => {
        const x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * xc + t * t * x1;
        const y = (1 - t) * (1 - t) + 2 * (1 - t) * t * low + t * t;
        if (x > 5 && x < width - 6) points.push([x, y]);
      });
    }
    const bulbs = points.map(([x, y], i) => `<i class="bulb" style="--x:${x.toFixed(1)}px;--y:${(y + 2).toFixed(1)}px;--c:${colors[i % colors.length]};--d:${(-(i % 3) * 0.87 - (i % 2) * 0.31).toFixed(2)}s;--on:${Math.round((i * 900) / points.length)}ms"></i>`).join('');
    lights.innerHTML = `<svg class="festive-wire" width="${width}" height="16" viewBox="0 0 ${width} 16"><path d="${d}" fill="none" stroke="#2A1F18" stroke-opacity=".55" stroke-width="1.5"/></svg>${bulbs}`;
  }

  if (lights) {
    hangLights(true);
    let firstVisit = false;
    try {
      firstVisit = !sessionStorage.getItem('oc-lights');
      sessionStorage.setItem('oc-lights', '1');
    } catch (e) { /* storage blocked: no switch-on */ }
    if (firstVisit && motionOK()) {
      lights.classList.add('is-switching');
      setTimeout(() => lights.classList.remove('is-switching'), 1600);
    }
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        header.classList.toggle('is-scrolled', window.scrollY > 24);
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // ---------- Snow, fireworks and confetti over the hero photo ----------
  const photo = document.querySelector('.hero-photo');
  const canvas = document.querySelector('.festive-sky');
  const ctx = canvas && canvas.getContext ? canvas.getContext('2d') : null;
  const flakes = [];
  const rockets = [];
  const sparks = [];
  const glows = [];
  const bits = [];
  const FIRE = ['#F2A81D', '#FFD66B', '#FBF4E7', '#F0A86E', '#E0453F'];
  const CONFETTI = ['#8A181A', '#F2A81D', '#FBF4E7', '#2F7D39', '#E0453F', '#F0A86E'];
  let W = 0;
  let H = 0;
  let raf = 0;
  let last = 0;
  let clock = 0;
  let inView = true;
  let started = false;
  let gust = 0;
  let pointer = null;
  let nextRocket = 1.5;

  const effect = () => (!motionOK() ? '' : season() === 'christmas' ? 'snow' : season() === 'newyear' ? 'fireworks' : '');

  function size() {
    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = r.width;
    H = r.height;
    canvas.width = Math.max(1, Math.round(W * dpr));
    canvas.height = Math.max(1, Math.round(H * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    fillSnow();
  }

  function flake(x, y, extra) {
    const r = rand(1, 3.4);
    return { x, y, r, fall: 14 + r * 13, ph: rand(0, 6.28), sway: rand(4, 16), a: rand(0.55, 0.95), vx: 0, vy: 0, extra };
  }

  // About one flake per 3,000 square pixels: a light fall on a phone, a fuller one on a desktop.
  function fillSnow() {
    if (effect() !== 'snow') {
      flakes.length = 0;
      return;
    }
    const target = Math.round(Math.min(190, Math.max(34, (W * H) / 3000)));
    let base = flakes.filter((f) => !f.extra).length;
    while (base < target) {
      flakes.push(flake(rand(0, W), rand(-H, H)));
      base += 1;
    }
  }

  function stepSnow(dt, t) {
    gust *= Math.pow(0.25, dt);
    const breeze = Math.sin(t * 0.23) * 10 + gust;
    const damp = Math.pow(0.08, dt);
    ctx.fillStyle = '#fff';
    for (let i = flakes.length - 1; i >= 0; i -= 1) {
      const f = flakes[i];
      if (pointer) {
        const dx = f.x - pointer.x;
        const dy = f.y - pointer.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < 6400 && d2 > 0.01) {
          const d = Math.sqrt(d2);
          const push = (1 - d / 80) * 900 * dt;
          f.vx += (dx / d) * push;
          f.vy += (dy / d) * push;
        }
      }
      f.vx *= damp;
      f.vy *= damp;
      f.x += (breeze * (0.5 + f.r / 3) + Math.sin(t * 1.3 + f.ph) * f.sway + f.vx) * dt;
      f.y += (f.fall + f.vy) * dt;
      if (f.y > H + 6) {
        if (f.extra) {
          flakes.splice(i, 1);
          continue;
        }
        f.y = -6;
        f.x = rand(0, W);
      }
      if (f.x > W + 8) f.x = -8;
      else if (f.x < -8) f.x = W + 8;
      ctx.globalAlpha = f.a;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, 6.283);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // A tap throws up a handful of snow and scatters what is nearby.
  function puff(x, y) {
    flakes.forEach((f) => {
      const dx = f.x - x;
      const dy = f.y - y;
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d < 120 && d > 0.01) {
        f.vx += (dx / d) * (1 - d / 120) * 260;
        f.vy += (dy / d) * (1 - d / 120) * 260;
      }
    });
    for (let i = 0; i < 26; i += 1) {
      const angle = rand(0, 6.283);
      const speed = rand(60, 240);
      const f = flake(x, y, true);
      f.vx = Math.cos(angle) * speed;
      f.vy = Math.sin(angle) * speed - 60;
      flakes.push(f);
    }
    const extras = flakes.filter((f) => f.extra);
    if (extras.length > 160) extras.slice(0, extras.length - 160).forEach((f) => flakes.splice(flakes.indexOf(f), 1));
    wake();
  }

  function launch(tx, ty) {
    if (!ctx || !motionOK() || !W) return;
    const x0 = Math.max(10, Math.min(W - 10, tx + rand(-W * 0.08, W * 0.08)));
    rockets.push({ x: x0, y: H + 4, x0, y0: H + 4, tx, ty, p: 0, dur: rand(0.75, 1.05), c: pick(FIRE) });
    wake();
  }

  const randomLaunch = () => launch(rand(W * 0.15, W * 0.85), rand(H * 0.12, H * 0.45));

  // Each burst darkens a patch of the photo behind it, like a bit of night sky, so it shows up against the plates.
  function burst(x, y, color) {
    const n = W < 500 ? 56 : 84;
    const scale = Math.min(1.35, Math.max(0.75, Math.min(W, H) / 380));
    const second = Math.random() < 0.5 ? color : pick(FIRE);
    glows.push({ x, y, r: 175 * scale, age: 0, life: 1.7 });
    for (let i = 0; i < n; i += 1) {
      const angle = (i / n) * 6.283 + rand(-0.08, 0.08);
      const speed = rand(70, 190) * scale;
      sparks.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: rand(1, 1.6), age: 0, c: i % 3 ? color : second, tw: rand(0, 6.28) });
    }
  }

  function stepFireworks(dt, t, ambient) {
    if (ambient && t > nextRocket) {
      randomLaunch();
      nextRocket = t + rand(2.6, 5);
    }
    for (let i = glows.length - 1; i >= 0; i -= 1) {
      const g = glows[i];
      g.age += dt;
      if (g.age > g.life) {
        glows.splice(i, 1);
        continue;
      }
      const dark = 0.5 * Math.min(1, g.age * 8) * (1 - g.age / g.life);
      const shade = ctx.createRadialGradient(g.x, g.y, 0, g.x, g.y, g.r);
      shade.addColorStop(0, `rgba(18, 10, 14, ${dark.toFixed(3)})`);
      shade.addColorStop(1, 'rgba(18, 10, 14, 0)');
      ctx.fillStyle = shade;
      ctx.fillRect(g.x - g.r, g.y - g.r, g.r * 2, g.r * 2);
    }
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    glows.forEach((g) => {
      if (g.age > 0.3) return;
      const r = g.r * 0.4;
      const flash = ctx.createRadialGradient(g.x, g.y, 0, g.x, g.y, r);
      flash.addColorStop(0, `rgba(255, 228, 170, ${(0.7 * (1 - g.age / 0.3)).toFixed(3)})`);
      flash.addColorStop(1, 'rgba(255, 228, 170, 0)');
      ctx.fillStyle = flash;
      ctx.fillRect(g.x - r, g.y - r, r * 2, r * 2);
    });
    for (let i = rockets.length - 1; i >= 0; i -= 1) {
      const r = rockets[i];
      r.p = Math.min(1, r.p + dt / r.dur);
      const ease = 1 - Math.pow(1 - r.p, 3);
      const px = r.x;
      const py = r.y;
      r.x = r.x0 + (r.tx - r.x0) * ease;
      r.y = r.y0 + (r.ty - r.y0) * ease;
      ctx.globalAlpha = 0.9;
      ctx.strokeStyle = r.c;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(r.x - (r.x - px) * 4, r.y - (r.y - py) * 4);
      ctx.lineTo(r.x, r.y);
      ctx.stroke();
      if (r.p >= 1) {
        burst(r.tx, r.ty, r.c);
        rockets.splice(i, 1);
      }
    }
    const drag = Math.pow(0.3, dt);
    for (let i = sparks.length - 1; i >= 0; i -= 1) {
      const s = sparks[i];
      s.age += dt;
      if (s.age > s.life) {
        sparks.splice(i, 1);
        continue;
      }
      s.vx *= drag;
      s.vy = s.vy * drag + 70 * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      const left = 1 - s.age / s.life;
      const glint = left * (0.7 + 0.3 * Math.sin(t * 28 + s.tw));
      ctx.strokeStyle = s.c;
      ctx.beginPath();
      ctx.moveTo(s.x - s.vx * 0.06, s.y - s.vy * 0.06);
      ctx.lineTo(s.x, s.y);
      ctx.globalAlpha = glint * 0.3;
      ctx.lineWidth = 3 + 4 * left;
      ctx.stroke();
      ctx.globalAlpha = glint;
      ctx.lineWidth = 1.5 + 1.5 * left;
      ctx.stroke();
    }
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
  }

  function confetti(x, y) {
    if (!ctx || !motionOK()) return;
    for (let i = 0; i < 70; i += 1) {
      const angle = rand(-Math.PI * 0.95, -Math.PI * 0.05);
      const speed = rand(160, 420);
      bits.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, r: rand(0, 6.28), vr: rand(-12, 12), w: rand(4, 7), h: rand(7, 11), c: CONFETTI[i % CONFETTI.length], age: 0, life: rand(1.4, 2.2), flip: rand(0, 6.28) });
    }
    wake();
  }

  function stepConfetti(dt) {
    const drag = Math.pow(0.4, dt);
    for (let i = bits.length - 1; i >= 0; i -= 1) {
      const b = bits[i];
      b.age += dt;
      if (b.age > b.life || b.y > H + 20) {
        bits.splice(i, 1);
        continue;
      }
      b.vx *= drag;
      b.vy = b.vy * drag + 520 * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.r += b.vr * dt;
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.r);
      ctx.globalAlpha = Math.min(1, (b.life - b.age) * 2);
      ctx.fillStyle = b.c;
      const h = b.h * Math.abs(Math.cos(b.age * 9 + b.flip));
      ctx.fillRect(-b.w / 2, -h / 2, b.w, h);
      ctx.restore();
    }
  }

  // raf stays set while a frame runs, so a rocket launched from inside it can't start a second loop.
  function frame(now) {
    const dt = Math.min(0.05, Math.max(0, now - last) / 1000);
    last = now;
    clock += dt;
    ctx.clearRect(0, 0, W, H);
    const fx = effect();
    if (fx === 'snow') stepSnow(dt, clock);
    if (fx === 'fireworks' || rockets.length || sparks.length || glows.length) stepFireworks(dt, clock, fx === 'fireworks');
    if (bits.length) stepConfetti(dt);
    const more = (fx || rockets.length || sparks.length || glows.length || bits.length) && inView && !document.hidden;
    raf = more ? requestAnimationFrame(frame) : 0;
  }

  function wake() {
    if (raf || !ctx || !started || !inView || document.hidden) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }

  if (ctx && photo) {
    // Waits for the page to finish loading, so the snow never competes with the hero photo.
    const start = () => setTimeout(() => {
      started = true;
      size();
      wake();
    }, 250);
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        inView = entries[0].isIntersecting;
        wake();
      }, { rootMargin: '60px' }).observe(photo);
    }
    document.addEventListener('visibilitychange', wake);
    const onMotionChange = () => {
      flakes.length = 0;
      rockets.length = 0;
      sparks.length = 0;
      glows.length = 0;
      bits.length = 0;
      ctx.clearRect(0, 0, W, H);
      fillSnow();
      wake();
    };
    if (reduce.addEventListener) reduce.addEventListener('change', onMotionChange);
    else if (reduce.addListener) reduce.addListener(onMotionChange);

    // Hovering pushes the snow aside, dragging blows it along, and a tap throws up a puff of snow or sends up a rocket.
    // The hours ticket, cracker and countdown keep their own clicks.
    let down = null;
    const local = (e) => {
      const r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const onScene = (e) => !e.target.closest('button, a, .ticket, .festive-cracker');
    photo.addEventListener('pointerdown', (e) => {
      if (!e.isPrimary || !onScene(e)) return;
      const p = local(e);
      down = { x: p.x, y: p.y, lx: p.x, lt: e.timeStamp, moved: false };
    });
    photo.addEventListener('pointermove', (e) => {
      const p = local(e);
      pointer = e.pointerType === 'mouse' && onScene(e) ? p : null;
      if (down) {
        const dt = Math.max(8, e.timeStamp - down.lt) / 1000;
        if (Math.abs(p.x - down.x) + Math.abs(p.y - down.y) > 10) down.moved = true;
        if (effect() === 'snow') gust = Math.max(-420, Math.min(420, gust + ((p.x - down.lx) / dt) * 0.18));
        down.lx = p.x;
        down.lt = e.timeStamp;
      }
    });
    photo.addEventListener('pointerleave', () => { pointer = null; });
    photo.addEventListener('pointercancel', () => { down = null; });
    photo.addEventListener('pointerup', (e) => {
      if (!down) return;
      const p = local(e);
      if (!down.moved) {
        if (effect() === 'snow') puff(p.x, p.y);
        else if (effect() === 'fireworks') launch(p.x, Math.max(H * 0.1, Math.min(p.y, H * 0.8)));
      }
      down = null;
    });
    window.addEventListener('pointerup', () => { down = null; });
  }

  // ---------- The cracker ----------
  const cracker = document.getElementById('cracker');
  const slip = document.getElementById('cracker-slip');
  if (cracker && slip) {
    const wrap = cracker.parentElement;
    const art = cracker.querySelector('.cracker-art');
    const question = slip.querySelector('[data-slip-q]');
    const answer = slip.querySelector('[data-slip-a]');
    const again = slip.querySelector('[data-slip-again]');
    const live = wrap.querySelector('[data-cracker-live]');
    const jokes = JSON.parse(document.getElementById('cracker-data').textContent);
    let bag = [];
    let pulling = false;
    let hideTimer = 0;
    const pause = (ms) => new Promise((resolve) => { setTimeout(resolve, motionOK() ? ms : 0); });

    // A shuffled bag, so every joke comes out once before any repeats.
    function nextJoke() {
      if (!bag.length) {
        bag = jokes.map((_, i) => i);
        for (let i = bag.length - 1; i > 0; i -= 1) {
          const j = Math.floor(Math.random() * (i + 1));
          [bag[i], bag[j]] = [bag[j], bag[i]];
        }
      }
      return jokes[bag.pop()];
    }

    function close(returnFocus) {
      if (slip.hidden) return;
      slip.classList.remove('is-open');
      wrap.classList.remove('is-popped');
      cracker.setAttribute('aria-expanded', 'false');
      clearTimeout(hideTimer);
      hideTimer = setTimeout(() => { slip.hidden = true; }, motionOK() ? 250 : 0);
      if (returnFocus) cracker.focus();
    }

    async function pull() {
      if (pulling) return;
      pulling = true;
      const focusAgain = slip.contains(document.activeElement);
      if (wrap.classList.contains('is-popped')) {
        close(false);
        if (focusAgain) cracker.focus();
        await pause(420);
      }
      const joke = nextJoke();
      wrap.classList.add('is-pulling');
      await pause(420);
      wrap.classList.remove('is-pulling');
      wrap.classList.add('is-popped');
      if (ctx && started) {
        const a = art.getBoundingClientRect();
        const c = canvas.getBoundingClientRect();
        confetti(a.left + a.width / 2 - c.left, a.top + a.height / 2 - c.top);
      }
      try { if (navigator.vibrate) navigator.vibrate(18); } catch (e) { /* not allowed here */ }
      clearTimeout(hideTimer);
      question.textContent = joke.q;
      answer.textContent = joke.a;
      slip.hidden = false;
      void slip.offsetWidth; // Starts the opening transition from the closed state.
      slip.classList.add('is-open');
      cracker.setAttribute('aria-expanded', 'true');
      if (focusAgain) again.focus();
      live.textContent = '';
      setTimeout(() => { live.textContent = `${joke.q} ${joke.a}`; }, 60);
      pulling = false;
    }

    cracker.addEventListener('click', pull);
    again.addEventListener('click', pull);
    slip.querySelector('[data-slip-close]').addEventListener('click', () => close(true));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !slip.hidden) close(wrap.contains(document.activeElement));
    });
    document.addEventListener('click', (e) => {
      if (!slip.hidden && !wrap.contains(e.target)) close(false);
    });
  }

  // ---------- The New Year countdown ----------
  const countdown = document.querySelector('.festive-countdown');
  let tick = () => {};
  if (countdown) {
    const cells = {};
    countdown.querySelectorAll('[data-cd]').forEach((el) => { cells[el.dataset.cd] = el; });
    const before = countdown.querySelector('[data-cd-before]');
    const after = countdown.querySelector('[data-cd-after]');
    const launchButton = countdown.querySelector('[data-launch]');
    const launchText = countdown.querySelector('[data-launch-text]');
    const pad = (n) => String(n).padStart(2, '0');
    let done = null;

    tick = (live) => {
      const left = cfg.mid - Date.now();
      const isDone = left <= 0;
      if (isDone !== done) {
        before.hidden = isDone;
        after.hidden = !isDone;
        launchText.textContent = isDone ? 'Celebrate' : 'Launch fireworks';
        // The clock struck midnight while the page was open: a finale.
        if (isDone && done === false && live && season() === 'newyear') {
          for (let i = 0; i < 12; i += 1) setTimeout(randomLaunch, i * 220);
        }
        done = isDone;
      }
      if (!isDone) {
        const s = Math.floor(left / 1000);
        const days = Math.floor(s / 86400);
        cells.d.textContent = String(days);
        cells.d.nextElementSibling.textContent = days === 1 ? 'day' : 'days';
        cells.h.textContent = pad(Math.floor(s / 3600) % 24);
        cells.m.textContent = pad(Math.floor(s / 60) % 60);
        cells.s.textContent = pad(s % 60);
      }
    };
    tick(false);
    launchButton.addEventListener('click', () => {
      for (let i = 0; i < (done ? 5 : 3); i += 1) setTimeout(randomLaunch, i * 260);
    });
  }

  // ---------- On time ----------
  // Once a second: the countdown, and the change of look at the end of Boxing Day and at 2pm on New Year's Day.
  const timer = setInterval(() => {
    const next = seasonNow();
    if (next !== season()) {
      flakes.length = 0;
      rockets.length = 0;
      sparks.length = 0;
      glows.length = 0;
      if (!next) {
        clearInterval(timer);
        root.removeAttribute('data-season');
        if (ctx) ctx.clearRect(0, 0, W, H);
        return;
      }
      root.dataset.season = next;
      hangLights(true);
      if (ctx && started) fillSnow();
      wake();
    }
    if (season() === 'newyear') tick(true);
  }, 1000);

  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      hangLights(false);
      if (ctx && started) size();
    }, 150);
  });
}());
