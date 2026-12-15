/* Pearlwell Dental: home page */
(() => {
  const PW = window.PW, { $, $$, reduce, fine, goTo, lock, revealWords, countUp, btLabel } = PW;
  /* ================= HERO ================= */
  let heroST = null;
  const hm = $("#hm"), svg = $(".hm-svg");
  const heroIdle = () => {
    if (reduce) return;
    gsap.ticker.add(fxTick);
    gsap.to(".hero-av b", { y: -7, duration: .5, ease: "sine.inOut", stagger: { each: .14, yoyo: true, repeat: 1 }, repeat: -1, repeatDelay: 1.8 });
    spotTimer = setInterval(cycle, 3400); setTimeout(cycle, 900);
    gsap.to(".hs-float", { y: -16, duration: 3.2, ease: "sine.inOut", yoyo: true, repeat: -1 });
    gsap.fromTo(".hs-shine", { x: -40 }, { x: 580, duration: 1.7, ease: "power2.inOut", repeat: -1, repeatDelay: 2.2 });
    if (fine) {
      const mx = gsap.quickTo(".hm-svg,.hm-img,.hm-stage", "x", { duration: 1.2, ease: "power3" }), my = gsap.quickTo(".hm-svg,.hm-img,.hm-stage", "y", { duration: 1.2, ease: "power3" });
      const tx = gsap.quickTo("#heroTxt", "x", { duration: 1.2, ease: "power3" });
      $("#heroBox").addEventListener("pointermove", e => {
        const nx = e.clientX / innerWidth - .5, ny = e.clientY / innerHeight - .5;
        mx(nx * -12); my(ny * -8); tx(nx * 6);
      });
    }
  };
  /* hero live layer: stage matches the photo's rendered box so spray, glints and hotspots stay on the crew */
  const hImg = $(".hm-img"), stage = $("#hmStage"), fx = $("#hmFx"), fctx = fx.getContext("2d");
  let SW = 0, SH = 0, heroLive = true;
  const layoutStage = () => {
    if (!hImg || !hImg.naturalWidth) return;
    const [px, py] = getComputedStyle(hImg).objectPosition.split(" ").map(v => parseFloat(v) / 100);
    const w = hImg.offsetWidth, h = hImg.offsetHeight, k = Math.max(w / hImg.naturalWidth, h / hImg.naturalHeight);
    SW = hImg.naturalWidth * k; SH = hImg.naturalHeight * k;
    Object.assign(stage.style, { left: hImg.offsetLeft + (w - SW) * px + "px", top: hImg.offsetTop + (h - SH) * py + "px", width: SW + "px", height: SH + "px" });
    const d = Math.min(devicePixelRatio || 1, 1.5);
    fx.width = SW * d; fx.height = SH * d; fctx.setTransform(d, 0, 0, d, 0, 0);
  };
  if (hImg) { hImg.complete ? layoutStage() : hImg.addEventListener("load", layoutStage); addEventListener("resize", layoutStage); }
  else stage.remove();

  // emitters in photo space: x, y, angle (deg, 0 = right, 90 = down), spread, speed, gravity, per-frame rate, burst
  const EM = [
    { x: .634, y: .219, a: 33, sp: 14, v: 3.4, g: .05, r: 3 },          // left water jet
    { x: .793, y: .231, a: 142, sp: 14, v: 3.4, g: .05, r: 3 },         // right water jet
    { x: .706, y: .285, a: -90, sp: 70, v: 1.8, g: .12, r: 0, burst: 5 }, // jackhammer chips, in pulses
    { x: .792, y: .513, a: 200, sp: 55, v: 2.6, g: .14, r: 1.2 },       // polishing disc fling
  ];
  const P = [], G = [];
  let frame = 0;
  const spawn = (e, n) => {
    for (let i = 0; i < n; i++) {
      const a = (e.a + (Math.random() - .5) * e.sp) * Math.PI / 180, v = e.v * (.55 + Math.random() * .7) * SW / 1500;
      P.push({ x: e.x * SW, y: e.y * SH, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: e.g * SW / 1500, life: 0, max: 26 + Math.random() * 34, r: (.7 + Math.random() * 1.6) * SW / 1500 });
    }
  };
  const star = (x, y, r, rot, al) => {
    fctx.save(); fctx.translate(x, y); fctx.rotate(rot); fctx.globalAlpha = al;
    const gr = fctx.createRadialGradient(0, 0, 0, 0, 0, r * 1.4);
    gr.addColorStop(0, "rgba(255,255,255,.9)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    fctx.fillStyle = gr; fctx.beginPath(); fctx.arc(0, 0, r * 1.4, 0, 7); fctx.fill();
    fctx.fillStyle = "#fff"; fctx.beginPath();
    for (let i = 0; i < 4; i++) { fctx.rotate(Math.PI / 2); fctx.moveTo(0, 0); fctx.quadraticCurveTo(r * .12, r * .12, 0, r * 2.6); fctx.quadraticCurveTo(-r * .12, r * .12, 0, 0); }
    fctx.fill(); fctx.restore();
  };
  const fxTick = () => {
    if (!heroLive || !SW || document.hidden) return;
    frame++;
    EM.forEach(e => {
      if (e.burst) { if (frame % 9 < 2) spawn(e, e.burst); }
      else { const n = Math.floor(e.r) + (Math.random() < e.r % 1 ? 1 : 0); spawn(e, n); }
    });
    if (frame % 38 === 0 && G.length < 4) G.push({ x: (.6 + Math.random() * .24) * SW, y: (.33 + Math.random() * .28) * SH, life: 0, max: 60, r: (4 + Math.random() * 5) * SW / 1500, rot: Math.random() });
    fctx.clearRect(0, 0, SW, SH);
    fctx.fillStyle = "#fff";
    for (let i = P.length - 1; i >= 0; i--) {
      const q = P[i]; q.life++; q.vy += q.g; q.x += q.vx; q.y += q.vy;
      if (q.life > q.max) { P.splice(i, 1); continue; }
      fctx.globalAlpha = (1 - q.life / q.max) * .85;
      fctx.beginPath(); fctx.arc(q.x, q.y, q.r, 0, 7); fctx.fill();
    }
    fctx.globalAlpha = 1;
    for (let i = G.length - 1; i >= 0; i--) {
      const q = G[i]; q.life++;
      if (q.life > q.max) { G.splice(i, 1); continue; }
      const t = q.life / q.max, k = Math.sin(t * Math.PI);
      star(q.x, q.y, q.r * k, q.rot + t * 1.2, k);
    }
  };

  // hotspots: tap/hover opens a card; cycles on its own until the visitor takes over
  const spots = $$(".hs");
  let spotI = -1, spotTimer = null, spotPaused = 0;
  const setSpot = i => {
    spots.forEach((h, n) => { h.classList.toggle("on", n === i); $(".hs-dot", h).setAttribute("aria-expanded", n === i); });
    spotI = i;
  };
  spots.forEach((h, n) => {
    const dot = $(".hs-dot", h);
    if (fine) { h.addEventListener("pointerenter", () => { spotPaused = Date.now(); setSpot(n); }); h.addEventListener("pointerleave", () => { spotPaused = Date.now(); }); }
    dot.addEventListener("click", () => { spotPaused = Date.now(); setSpot(spotI === n ? -1 : n); });
  });
  const cycle = () => {
    if (!heroLive || Date.now() - spotPaused < 7000 || innerWidth <= 640) return;
    setSpot((spotI + 1) % spots.length);
  };

  // next free slot (Mon–Fri 7–7, Sat 8–2): first half hour at least 90 min out
  const slotEl = $("#heroSlot"), leftEl = $("#heroLeft");
  if (slotEl) {
    const now = new Date(), t = new Date(now.getTime() + 90 * 60000);
    t.setMinutes(t.getMinutes() < 30 ? 30 : 60, 0, 0);
    const hrs = d => d.getDay() === 0 ? null : d.getDay() === 6 ? [8, 14] : [7, 19];
    let d = new Date(t), h = hrs(d), label = "Today";
    if (!h || d.getHours() >= h[1] || d.getDate() !== now.getDate()) {
      d = new Date(now); do { d.setDate(d.getDate() + 1); } while (d.getDay() === 0);
      h = hrs(d); d.setHours(h[0] + 1, 0, 0, 0);
      label = d.getDate() === new Date(now.getTime() + 864e5).getDate() ? "Tomorrow" : d.toLocaleDateString("en-US", { weekday: "short" });
    } else if (d.getHours() < h[0]) d.setHours(h[0], 0, 0, 0);
    slotEl.textContent = `${label} ${d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}`;
    slotEl.closest("button").dataset.slot = d.toISOString();
    if (label === "Today") { const left = Math.max(1, Math.min(4, Math.floor((h[1] - d.getHours()) / 2))); leftEl.textContent = `${left} left today`; }
  }

  const heroIn = () => {
    PW.onScroll();
    if (reduce) return heroIdle();
    gsap.timeline({ defaults: { ease: "expo.out" } })
      .from("#heroBox", { clipPath: "inset(8% 6% 8% 6% round 60px)", duration: 1.6 }, 0)
      .from(hm, { scale: 1.25, duration: 2 }, 0)
      .from(".hl .c", { yPercent: 120, rotate: 8, duration: 1.3, stagger: .028 }, .15)
      .from(".hero-av b", { scale: 0, duration: .9, stagger: .08, ease: "back.out(2.2)" }, .9)
      .from(".hero-p,.hero-btns", { y: 30, opacity: 0, duration: 1, stagger: .1 }, .55)
      .from(".hero-pt", { y: 220, duration: 1.4 }, .6)
      .from(".ring", { scale: 0, rotate: -200, duration: 1.4, ease: "back.out(1.5)" }, .9)
      .from(".hd > *", { y: -40, opacity: 0, duration: 1, stagger: .08 }, .4)
      .from(".hero-slot", { y: 20, opacity: 0, duration: 1 }, .8)
      .add(countUp($(".hero-stat b"), 98, v => Math.round(v) + "%", 1.8), .9)
      .add(countUp($(".hero-av b:nth-child(3)"), 2, v => "+" + v.toFixed(1).replace(".0", "") + "k", 1.6), 1)
      .from(".hs-dot", { scale: 0, duration: .8, stagger: .12, ease: "back.out(3)" }, 1.3)
      .call(heroIdle, null, 1);
  };

  heroST = ScrollTrigger.create({
    trigger: "#hero", start: "top top", end: "+=110%", pin: true, scrub: .6,
    // once the zoom has handed over, hide the hero box so its edge never shows behind the next sections
    onLeave: () => { heroLive = false; gsap.set("#heroBox", { autoAlpha: 0 }); }, onEnterBack: () => { heroLive = true; gsap.set("#heroBox", { autoAlpha: 1 }); },
    animation: gsap.timeline({ defaults: { ease: "none" } })
      .to("#heroTxt", { x: -140, opacity: 0, duration: .35 }, 0)
      .to(".hero-pt", { y: 260, opacity: 0, duration: .35 }, 0)
      .to(".ring", { scale: 0, rotate: 160, duration: .3 }, 0)
      .to(".hero-slot", { opacity: 0, y: 30, duration: .15 }, 0)
      .to(".hs", { opacity: 0, duration: .15 }, 0)
      .to("#heroBox", { top: 0, left: 0, right: 0, bottom: 0, borderRadius: 0, duration: .5 }, 0)
      .to(hm, { scale: 5.5, transformOrigin: innerWidth <= 640 ? "70% 74%" : "68% 42%", duration: 1, ease: "power2.in" }, 0)
      .to("#heroFlash", { opacity: 1, duration: .2 }, .7)
      .fromTo(".ins-head, .ins-arc, .ins-r", { autoAlpha: 0, y: 70 }, { autoAlpha: 1, y: 0, duration: .14, stagger: .03, ease: "power2.out" }, .83)
  });

  /* ================= preloader ================= */
  const noIntro = /nointro/.test(location.search) || reduce;
  if (noIntro) { document.documentElement.classList.add("no-intro"); $("#pl").remove(); heroIn(); }
  else {
    lock(true);
    // mouth-open frame sequence (img/loader/00-41.webp)
    const pl = $("#pl"), cv = $("#plCv"), ctx = cv.getContext("2d");
    const CLOSED = 1000, FPS = 30, COUNT = 42, imgs = [];
    let loaded = 0, cur = 0, started = false, done = false;
    const draw = i => {
      const im = imgs[i];
      if (!im || !im.complete || !im.naturalWidth) return;
      const cw = cv.width, ch = cv.height;
      // cover on landscape; on tall screens cap the crop so the whole mouth stays readable
      const k = Math.min(Math.max(cw / im.naturalWidth, ch / im.naturalHeight), cw / im.naturalWidth * 1.8);
      const w = im.naturalWidth * k, h = im.naturalHeight * k;
      const x = (cw - w) / 2, y = (ch - h) / 2;
      ctx.drawImage(im, x, y, w, h);
      if (y > 0) { // letterboxed: feather the top/bottom edges into the black
        const f = h * .22;
        let g = ctx.createLinearGradient(0, y, 0, y + f);
        g.addColorStop(0, "#000"); g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g; ctx.fillRect(0, y - 1, cw, f + 1);
        g = ctx.createLinearGradient(0, y + h, 0, y + h - f);
        g.addColorStop(0, "#000"); g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g; ctx.fillRect(0, y + h - f, cw, f + 1);
      }
    };
    const size = () => {
      const d = Math.min(devicePixelRatio || 1, 2);
      cv.width = innerWidth * d; cv.height = innerHeight * d; draw(cur);
    };
    // dental progress bar: a toothbrush brushes the track clean, tools light up at each quarter
    const plProg = { v: 0 }, plFill = $("#plFill"), plBrush = $("#plBrush"), plPct = $("#plPct"), plTools = $$(".pl-tools i");
    const plDraw = () => {
      const v = plProg.v;
      plFill.style.transform = `scaleX(${v})`; plBrush.style.left = v * 100 + "%";
      plPct.textContent = Math.round(v * 100) + "%";
      plTools.forEach((t, k) => t.classList.toggle("on", v >= (k + 1) / 4 - .001));
    };
    const plTo = (v, d = .5) => gsap.to(plProg, { v: Math.max(v, plProg.v), duration: d, ease: "power2.out", overwrite: true, onUpdate: plDraw });
    const finish = () => {
      if (done) return; done = true;
      plTo(1, .25);
      pl.classList.add("zoom");
      setTimeout(() => { pl.classList.add("out"); lock(false); heroIn(); }, 1000);
      setTimeout(() => { removeEventListener("resize", size); pl.remove(); }, 1600);
    };
    const start = () => {
      if (started) return; started = true;
      plTo(.65, CLOSED / 1000);
      setTimeout(() => {
        pl.classList.add("play"); cv.classList.remove("pl-glow");
        const t0 = performance.now();
        const step = now => {
          const f = Math.floor((now - t0) / 1000 * FPS);
          if (f >= COUNT - 1) { cur = COUNT - 1; draw(cur); finish(); return; }
          if (f !== cur) { cur = f; draw(cur); plTo(.65 + .35 * f / (COUNT - 1), .2); }
          requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }, CLOSED);
    };
    for (let i = 0; i < COUNT; i++) {
      const im = new Image();
      im.onload = im.onerror = () => {
        loaded++;
        if (!started) plTo(.55 * loaded / COUNT, .4);
        if (i === 0) { size(); pl.classList.add("go"); }
        if (loaded === COUNT) start();
      };
      im.src = `img/loader/${String(i).padStart(2, "0")}.webp`;
      imgs.push(im);
    }
    addEventListener("resize", size);
    setTimeout(start, 5000);   // slow connection: play with what has loaded
    setTimeout(finish, 10000); // safety net
  }

  /* ================= INSIDE THE TOOTH ================= */
  revealWords($(".ins-head .h2"), "top 12%", "#inside");
  const steps = $$(".is"), pins = $$(".pin"), nodes = $$(".in-node"), inFill = $("#inFill"), inDot = $("#inDot"), insZoom = $("#insZoom");
  const ARC = inFill.getTotalLength(), NODE_AT = [1 / 6, 1 / 2, 5 / 6];
  // where the card zooms for each layer (point on the tooth photo, as fractions) and how far
  const ZOOM = [{ x: .62, y: .26, s: 1.7 }, { x: .47, y: .44, s: 1.65 }, { x: .41, y: .72, s: 1.6 }];
  inFill.style.strokeDasharray = ARC;
  let cur = -1;
  // centre the 4:5 photo box in the card, then scale it about its centre and slide the layer point to the middle
  const zoomTo = (i, d) => {
    const fig = $("#insFig"), z = ZOOM[i], w = insZoom.offsetWidth, h = insZoom.offsetHeight;
    insZoom.style.left = (fig.offsetWidth - w) / 2 + "px";
    gsap.to(insZoom, { scale: z.s, x: -(z.x - .5) * w * z.s, y: -(z.y - .5) * h * z.s, duration: d, ease: "expo.inOut", overwrite: true });
  };
  addEventListener("resize", () => cur >= 0 && zoomTo(cur, 0));
  const setStep = i => {
    if (i === cur) return;
    const dir = i > cur ? 1 : -1, prev = steps[cur]; cur = i;
    if (prev) gsap.to(prev, { opacity: 0, y: -24 * dir, duration: .3, onComplete: () => { prev.classList.remove("on"); gsap.set(prev, { clearProps: "y,opacity" }); } });
    const s = steps[i]; s.classList.add("on");
    gsap.fromTo(s.children, { y: 30 * dir, opacity: 0 }, { y: 0, opacity: 1, duration: .7, stagger: .06, ease: "expo.out", delay: prev ? .15 : 0, overwrite: true });
    pins.forEach((p, k) => p.classList.toggle("on", k === i));
    nodes.forEach((n, k) => n.classList.toggle("on", k === i));
    zoomTo(i, 1.2);
    gsap.to(pins, { scale: 1 / ZOOM[i].s, duration: 1.2, ease: "expo.inOut", overwrite: true });
    $("#insCapN").textContent = "0" + (i + 1); $("#insCapT").textContent = $("h3", s).textContent;
    gsap.fromTo(".ins-cap", { y: -10, opacity: 0 }, { y: 0, opacity: 1, duration: .5, ease: "expo.out" });
  };
  // the arc line fills with scroll; nodes it passes turn blue; a glowing dot rides the tip
  const drawArc = p => {
    // starts on node 01 and runs all the way to the end of the track (node 03 is reached at 80%)
    const f = NODE_AT[0] + (1 - NODE_AT[0]) * p;
    inFill.style.strokeDashoffset = ARC * (1 - f);
    const pt = inFill.getPointAtLength(ARC * f); inDot.setAttribute("cx", pt.x); inDot.setAttribute("cy", pt.y);
    let reached = 0;
    nodes.forEach((n, k) => { const on = f >= NODE_AT[k] - .001; n.classList.toggle("done", on); if (on) reached = k; });
    setStep(reached);
  };
  const nodeP = k => (NODE_AT[k] - NODE_AT[0]) / (1 - NODE_AT[0]);
  drawArc(0);
  const insST = ScrollTrigger.create({
    trigger: "#insPin", start: "top top", end: "+=240%", pin: true, scrub: .6,
    animation: gsap.to({ p: 0 }, { p: 1, ease: "none", onUpdate() { drawArc(this.targets()[0].p); } })
  });
  nodes.forEach(n => n.addEventListener("click", () => goTo(insST.start + (insST.end - insST.start) * Math.min(1, nodeP(+n.dataset.go) + .05))));

  /* ================= STORY: toothache to smile (scroll drives the face) ================= */
  if ($("#syPin")) {
    revealWords($(".sy-txt .h2"), "top 80%", ".sy");
    const clamp01 = t => Math.max(0, Math.min(1, t)), seg = (p, a, b) => clamp01((p - a) / (b - a)), lerp = (a, b, t) => a + (b - a) * t;
    const mixC = gsap.utils.interpolate, sySteps = $$("#sySteps li");
    const el = id => document.getElementById(id);
    const E = { bg: el("syBg"), bolts: el("syBolts"), spark: el("sySpark"), cheek: el("syCheekR"), eyes: el("syEyes"), happyEyes: el("syHappyEyes"), eyeL: el("syEyeL"), eyeR: el("syEyeR"), tear: el("syTear"), browL: el("syBrowL"), browR: el("syBrowR"), mouth: el("syMouth"), smile: el("sySmile"), smileFill: el("sySmileFill"), clip: el("syMouthClipPath"), hand: el("syHand"), meter: el("syMeter"), pain: el("syPain") };
    const blush = $$(".sy-blush");
    let syStep = -1;
    const face = p => {
      const pain = 1 - seg(p, .06, .78), happy = seg(p, .55, 1);
      E.bg.setAttribute("fill", p < .5 ? mixC("#f9dede", "#e6f0fb", p / .5) : mixC("#e6f0fb", "#eef8c9", (p - .5) / .5));
      E.bolts.style.opacity = pain * pain; E.cheek.style.opacity = pain;
      E.tear.style.opacity = clamp01((pain - .55) / .45);
      E.spark.style.opacity = happy; blush.forEach(b => b.style.opacity = happy);
      E.eyeL.setAttribute("ry", 10 - 6 * pain); E.eyeR.setAttribute("ry", 10 - 8 * pain);
      const eh = seg(happy, .55, .85); E.eyes.style.opacity = 1 - eh; E.happyEyes.style.opacity = eh;
      const bIn = 162 - 12 * pain - 5 * happy, bOut = 166 + 4 * pain - 6 * happy;
      E.browL.setAttribute("d", `M148 ${bOut} L180 ${bIn}`); E.browR.setAttribute("d", `M220 ${bIn} L252 ${bOut}`);
      E.mouth.setAttribute("d", `M176 256 Q200 ${lerp(238, 272, 1 - pain)} 224 256`);
      const sm = seg(p, .68, .84); E.mouth.style.opacity = 1 - sm; E.smile.style.opacity = sm;
      const d = `M168 250 Q200 262 232 250 Q200 ${lerp(262, 294, happy)} 168 250Z`; E.smileFill.setAttribute("d", d); E.clip.setAttribute("d", d);
      const h = seg(p, .1, .32); gsap.set(E.hand, { y: 110 * h, opacity: clamp01(1 - h * 1.7) });
      E.meter.style.width = Math.max(4, pain * 90) + "%"; E.meter.style.background = mixC("#d9f36a", "#ff5a5f", pain);
      E.pain.textContent = Math.round(9 * pain) + "/10";
      // panel tint, real photos crossfading stage to stage, timeline fill
      E.panel.style.setProperty("--bgc", p < .5 ? mixC("#fdecec", "#e8f1fb", p / .5) : mixC("#e8f1fb", "#f1f9d6", (p - .5) / .5));
      E.photos.forEach((ph, k) => { const w = clamp01(1 - Math.abs(p * 3 - k)); ph.style.opacity = w; ph.style.transform = `scale(${1.08 - .08 * w})`; });
      E.track.style.width = p * 100 + "%";
      const st = Math.min(3, Math.floor(p * 4 + .02));
      if (st !== syStep) {
        const dir = st > syStep ? 1 : -1, prev = bigs[syStep]; syStep = st;
        sySteps.forEach((li, k) => { li.classList.toggle("on", k === st); li.classList.toggle("past", k < st); });
        if (prev) gsap.to(prev, { opacity: 0, y: -20 * dir, duration: .3, onComplete: () => { prev.classList.remove("on"); gsap.set(prev, { clearProps: "y,opacity" }); } });
        bigs[st].classList.add("on");
        gsap.fromTo(bigs[st].children, { y: 26 * dir, opacity: 0 }, { y: 0, opacity: 1, duration: .7, stagger: .06, ease: "expo.out", delay: prev ? .12 : 0, overwrite: true });
      }
    };
    const bigs = $$("#syBig .sy-st");
    Object.assign(E, { panel: el("syPanel"), photos: $$(".sy-ph"), track: el("syTrack") });
    // once a real photo arrives the drawn character steps aside
    const hasPh = () => el("syFrame").classList.add("has-ph");
    E.photos.forEach(ph => ph.complete && ph.naturalWidth ? hasPh() : ph.addEventListener("load", hasPh));
    const sy = { p: 0 };
    face(0);
    const syST = ScrollTrigger.create({ trigger: "#syPin", start: "top top", end: "+=260%", pin: true, scrub: .6, animation: gsap.to(sy, { p: 1, ease: "none", onUpdate: () => face(sy.p) }) });
    $$("#sySteps button").forEach(b => b.addEventListener("click", () => goTo(syST.start + (syST.end - syST.start) * (+b.dataset.go + .5) / 4)));
    if (!reduce) {
      gsap.to("#syBolts path", { scale: 1.3, duration: .35, yoyo: true, repeat: -1, stagger: .12, ease: "sine.inOut" });
      gsap.to("#sySpark path", { scale: .35, duration: .9, yoyo: true, repeat: -1, stagger: .3, ease: "sine.inOut", transformOrigin: "50% 50%" });
      gsap.fromTo("#syTear", { y: 0 }, { y: 18, duration: 1.6, repeat: -1, ease: "power1.in" });
      gsap.to("#sySvg", { y: -8, duration: 2.6, yoyo: true, repeat: -1, ease: "sine.inOut" });
    }
    gsap.timeline({ scrollTrigger: { trigger: ".sy", start: "top 70%" }, defaults: { ease: "expo.out" } })
      .from(".sy-svg", { scale: .8, opacity: 0, rotation: -4, duration: 1.4 }, 0)
      .from(".sy-meter", { y: 30, opacity: 0, duration: 1 }, .3)
      .from(".sy-line li, .sy-cta", { y: 30, opacity: 0, stagger: .08, duration: 1, clearProps: "opacity,transform" }, .2);
    gsap.fromTo("#syPanel", { clipPath: "inset(8% 6% 8% 6% round 120px)" }, { clipPath: "inset(0% 0% 0% 0% round 32px)", ease: "none", scrollTrigger: { trigger: ".sy", start: "top bottom", end: "top 20%", scrub: true } });
  }

  /* ================= TREATMENTS (pinned arc carousel) ================= */
  revealWords($(".tr-head .h2"));
  const arcCards = $$(".ac"), infos = $$(".ti"), trCur = $("#trCur"), trPrev = $("#trPrev"), trNext = $("#trNext");
  const arcN = arcCards.length, arc = { p: 0 };
  let trActive = -1;
  const setActive = i => {
    if (i === trActive) return;
    const dir = i > trActive ? 1 : -1, first = trActive < 0; trActive = i;
    trCur.textContent = String(i + 1).padStart(2, "0");
    trPrev.disabled = i === 0; trNext.disabled = i === arcN - 1;
    arcCards.forEach((c, k) => c.classList.toggle("on", k === i));
    infos.forEach((t, k) => t.classList.toggle("on", k === i));
    if (first) return;
    gsap.fromTo(trCur, { yPercent: 60 * dir, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .5, ease: "expo.out", overwrite: true });
    gsap.fromTo(infos[i].children, { y: 22 * dir, opacity: 0 }, { y: 0, opacity: 1, duration: .6, stagger: .05, ease: "expo.out", overwrite: true });
  };
  // cards sit on a large circle below the stage: centre card upright, neighbours fan out, tilt and drop
  const layoutArc = () => {
    const w = arcCards[0].offsetWidth, R = w * 3.7, step = 17;
    arcCards.forEach((c, i) => {
      const o = i - arc.p, ang = o * step, rad = ang * Math.PI / 180, a = Math.abs(o);
      gsap.set(c, { x: Math.sin(rad) * R, y: (1 - Math.cos(rad)) * R, rotation: ang, scale: 1 - Math.min(a, 3) * .08, opacity: a > 2.6 ? Math.max(0, 3.4 - a) : 1, zIndex: 100 - Math.round(a * 10) });
    });
    setActive(Math.round(arc.p));
  };
  const trST = ScrollTrigger.create({
    trigger: "#trPin", start: "top top", end: () => "+=" + (arcN - 1) * innerHeight * .55, pin: true, scrub: .8, invalidateOnRefresh: true,
    animation: gsap.to(arc, { p: arcN - 1, ease: "none", onUpdate: layoutArc }),
    onUpdate: s => gsap.set("#trBar", { scaleX: s.progress }),
    onRefresh: layoutArc
  });
  layoutArc();
  function goCard(i) {
    i = Math.max(0, Math.min(arcN - 1, i));
    goTo(trST.start + (trST.end - trST.start) * i / (arcN - 1));
  }
  trPrev.addEventListener("click", () => goCard(trActive - 1));
  trNext.addEventListener("click", () => goCard(trActive + 1));
  // side card: bring it to the centre; centre card: start booking that treatment
  arcCards.forEach((c, i) => {
    // the arrow always opens that treatment's page; the centre card opens it too, a side card slides to the centre
    const go = $(".ac-go", c);
    const act = () => i === trActive ? (location.href = go.href) : goCard(i);
    go.addEventListener("click", e => e.stopPropagation());
    c.addEventListener("click", act);
    c.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); act(); } });
  });

  gsap.from(".tr-ctl > *", { y: 30, opacity: 0, stagger: .08, duration: 1, ease: "expo.out", scrollTrigger: { trigger: ".tr", start: "top 70%" } });
  gsap.from(".tr-arc", { y: 180, opacity: 0, rotation: 6, duration: 1.8, ease: "expo.out", scrollTrigger: { trigger: ".tr", start: "top 55%" } });
  gsap.from(".tr-info", { y: 50, opacity: 0, filter: "blur(10px)", duration: 1.4, ease: "expo.out", clearProps: "filter", scrollTrigger: { trigger: ".tr", start: "top 45%" } });

  /* ================= RESULTS: stain-to-shine gauge (scroll sweeps the needle, after-photo wipes in) ================= */
  {
    const NS = "http://www.w3.org/2000/svg", CX = 320, CY = 340, N = 15, range = $("#rsRange"), rsSec = $("#results");
    const SHADES = ["A4", "A3.5", "A3", "A2", "B2", "A1", "B1", "BL1"];
    const mk = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent.appendChild(e); return e; };
    const rad = d => d * Math.PI / 180, pt = (r, d) => [CX + r * Math.cos(rad(d)), CY + r * Math.sin(rad(d))];
    // scale ticks along the inner ring
    const ticks = $("#gzTicks");
    for (let k = 0; k <= 60; k++) { const d = 180 + k * 3, mj = k % 5 === 0, [x1, y1] = pt(mj ? 214 : 220, d), [x2, y2] = pt(mj ? 240 : 234, d); mk("line", { x1, y1, x2, y2, class: "gz-tk" + (mj ? " mj" : "") }, ticks); }
    // fifteen teeth fanned round the arc, stained yellow on the left to white on the right
    const TOOTH = "M-13-9c-3-8 4-13 9-10 2 1 3 2 4 2s2-1 4-2c5-3 12 2 9 10-1 4-3 7-4 12-1 6-1 13-5 13-3 0-3-8-4-8s-1 8-4 8c-4 0-4-7-5-13-1-5-3-8-4-12z";
    const mix = gsap.utils.interpolate("#c99f55", "#ffffff"), teeth = [], tf = [];
    for (let k = 0; k < N; k++) {
      const d = 180 + 180 * k / (N - 1), [x, y] = pt(276, d), t = k / (N - 1);
      const g = mk("g", { class: "gz-tooth" }, $("#gzTeeth")); tf.push(`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(d + 90).toFixed(1)})`);
      g.setAttribute("transform", tf[k] + " scale(1.25)");
      mk("path", { d: TOOTH, fill: mix(Math.pow(t, .8)) }, g); teeth.push(g);
    }
    let act = -1;
    const wipeR = $("#gzWipeR"), seam = $("#gzSeam"), needle = $("#gzNeedle"), spark = $("#gzSpark"), burst = $("#gzBurst"), lbl = $("#rsShadeLbl"), pct = $("#gzPct");
    const setP = p => {
      const w = 360 * p; wipeR.setAttribute("width", w); seam.setAttribute("x1", 140 + w); seam.setAttribute("x2", 140 + w); seam.style.opacity = p > .01 && p < .99 ? 1 : 0;
      needle.setAttribute("transform", `rotate(${180 + 180 * p} ${CX} ${CY})`);
      const k = Math.round(p * (N - 1));
      if (k !== act) { if (teeth[act]) { teeth[act].classList.remove("on"); teeth[act].setAttribute("transform", tf[act] + " scale(1.25)"); } teeth[k].classList.add("on"); teeth[k].setAttribute("transform", tf[k] + " scale(1.6)"); act = k; }
      lbl.textContent = SHADES[Math.round(p * 7)]; pct.textContent = Math.round(p * 8);
      rsSec.style.setProperty("--dull", (1 - p).toFixed(3)); // dull & dark on "Stained", full brand colour by "Shine"
      const e = Math.max(0, (p - .82) / .18); spark.style.opacity = e; burst.style.opacity = .25 + .75 * e;
      spark.setAttribute("transform", `translate(588 340) scale(${.4 + e}) rotate(${p * 90})`);
    };
    setP(0);
    const g0 = { p: 0 };
    ScrollTrigger.create({
      trigger: "#rsPin", start: "top top", end: "+=160%", pin: true, scrub: .5,
      animation: gsap.to(g0, { p: 1, ease: "none", onUpdate: () => { setP(g0.p); range.value = g0.p * 100; } }),
      onLeave: () => range.classList.add("live"), onEnterBack: () => range.classList.remove("live")
    });
    range.addEventListener("input", () => setP(range.value / 100));
    if (!reduce) gsap.to(burst, { attr: { r: 104 }, duration: 1.6, yoyo: true, repeat: -1, ease: "sine.inOut" });
    revealWords($(".rs-txt .h2"), "top 80%", ".rs");
    gsap.timeline({ scrollTrigger: { trigger: ".rs", start: "top 65%" }, defaults: { ease: "expo.out" } })
      .from(".gz-tk", { opacity: 0, duration: .6, stagger: .008 }, 0)
      .from(teeth, { opacity: 0, duration: .7, stagger: .05 }, .2)
      .from("#gz g[clip-path]", { opacity: 0, duration: 1.2 }, .4)
      .from(".gz-read", { y: 30, opacity: 0, duration: 1 }, .8)
      .from(".rs-txt > :not(.h2)", { y: 50, opacity: 0, filter: "blur(10px)", duration: 1.2, stagger: .08, clearProps: "filter" }, .15)
      .add(countUp($("#rsShade"), 8, v => Math.round(v), 1.6), .6);
  }

  /* ================= PRICING ESTIMATOR ================= */
  revealWords($(".pr-head .h2"));
  gsap.from(".pr-head .lead", { y: 40, opacity: 0, filter: "blur(10px)", duration: 1.2, ease: "expo.out", clearProps: "filter", scrollTrigger: { trigger: ".pr-head", start: "top 75%" } });
  gsap.from(".pi", { y: 60, rotationX: -50, transformPerspective: 900, transformOrigin: "50% 0%", opacity: 0, stagger: .08, duration: 1.2, ease: "expo.out", scrollTrigger: { trigger: "#prList", start: "top 85%" } });
  gsap.from("#rc", { y: 140, rotationX: 22, rotation: 3, transformPerspective: 1400, transformOrigin: "50% 100%", opacity: 0, filter: "blur(12px)", duration: 1.6, ease: "expo.out", clearProps: "filter", scrollTrigger: { trigger: "#rc", start: "top 92%" } });
  const money = v => "$" + Math.round(v).toLocaleString("en-US");
  const tot = { sub: 0, ins: 0, pay: 0 };
  const calc = () => {
    const insOn = $("#insOn").checked; let sub = 0, ins = 0; const lines = [], names = [];
    $$("#prList .pi").forEach(row => {
      const cb = $("input", row); if (!cb.checked) return;
      const q = +($("output", row)?.textContent || 1), p = +cb.dataset.price * q;
      sub += p; if (insOn) ins += p * +cb.dataset.cov;
      const c = +cb.dataset.cov, note = !insOn ? "" : c > 0 ? `<em>Insurance covers ~${Math.round(c * 100)}% · −${money(p * c)}</em>` : '<em class="no">Cosmetic, not covered by insurance</em>';
      lines.push(`<li><span>${cb.dataset.name}${q > 1 ? " × " + q : ""}</span><span>${money(p)}</span>${note}</li>`); names.push(cb.dataset.name);
    });
    const ul = $("#rcLines");
    ul.innerHTML = lines.join("") || '<li class="rc-empty">Tick treatments above to see your price</li>';
    gsap.from(ul.children, { x: -12, opacity: 0, stagger: .04, duration: .45, ease: "power3.out" });
    $(".rc-ins").style.display = insOn ? "" : "none";
    $("#prList").classList.toggle("ins-off", !insOn);
    $("#rcWhy").textContent = !lines.length ? "" : !insOn ? "Have dental insurance? Switch on PPO to see what your plan is likely to cover."
      : ins > 0 ? "PPO plans typically cover preventive care fully and part of fillings, implants and aligners. We check your exact benefits before treatment."
      : "These are cosmetic treatments, so insurance usually doesn't cover them. Ask about our 0% monthly plan.";
    gsap.to(tot, { sub, ins, pay: sub - ins, duration: .8, ease: "expo.out", onUpdate: () => {
      $("#rcSub").textContent = money(tot.sub); $("#rcIns").textContent = "−" + money(tot.ins);
      $("#rcTot").textContent = money(tot.pay); $("#rcMo").textContent = money(tot.pay / 12);
    } });
    $("#rcGo").dataset.book = names.join("|");
  };
  $$("#prList .pi").forEach(row => {
    $("input", row).addEventListener("change", e => { calc(); if (e.target.checked) gsap.fromTo($(".pi-box", row), { scale: .6 }, { scale: 1, duration: .6, ease: "elastic.out(1,.4)" }); });
    $$(".qty button", row).forEach(b => b.addEventListener("click", e => {
      e.preventDefault(); const o = $("output", row); o.textContent = Math.min(8, Math.max(1, +o.textContent + +b.dataset.d));
      gsap.fromTo(o, { y: -8 * b.dataset.d, opacity: 0 }, { y: 0, opacity: 1, duration: .3 }); calc();
    }));
  });
  $("#insOn").addEventListener("change", calc);
  // start empty (nothing pre-ticked) and label what insurance covers on every row
  $$("#prList .pi").forEach(row => {
    const cov = +$("input", row).dataset.cov, tag = document.createElement("span");
    tag.className = "pi-cov " + (cov >= 1 ? "hi" : cov > 0 ? "mid" : "no");
    tag.textContent = cov > 0 ? `PPO covers ~${Math.round(cov * 100)}%` : "Cosmetic · not covered";
    $(".pi-t", row).appendChild(tag);
  });
  calc();

  /* ================= DOCTOR ================= */
  // panel opens from a rounded window as it scrolls in; the doctor rises into it
  gsap.fromTo("#drPanel", { clipPath: "inset(10% 8% 10% 8% round 140px)" }, { clipPath: "inset(0% 0% 0% 0% round 40px)", ease: "none", scrollTrigger: { trigger: "#drPanel", start: "top bottom", end: "top 25%", scrub: true } });
  gsap.timeline({ scrollTrigger: { trigger: "#drPanel", start: "top 60%" }, defaults: { ease: "expo.out" } })
    .from("#drImg img", { yPercent: 22, opacity: 0, duration: 1.8 }, 0)
    .from(".dr-open", { scale: .4, opacity: 0, duration: 1, ease: "back.out(2)" }, .6)
    .from(".dr-txt .kick", { y: 20, opacity: 0, duration: 1 }, .2);
  gsap.to("#drQ .w", { opacity: 1, stagger: .1, ease: "none", scrollTrigger: { trigger: "#drQ", start: "top 75%", end: "bottom 45%", scrub: true } });
  gsap.timeline({ scrollTrigger: { trigger: ".dr-who", start: "top 85%" }, defaults: { ease: "expo.out" } })
    .fromTo("#drSig", { clipPath: "inset(-20% 100% -20% 0%)" }, { clipPath: "inset(-20% 0% -20% 0%)", duration: 1.8, ease: "power2.inOut" }, 0)
    .from(".dr-who > div", { x: 30, opacity: 0, duration: 1 }, .4)
    .from(".dr-cred li", { y: 20, opacity: 0, stagger: .08, duration: .9 }, .5)
    .from(".dr-facts div", { y: 50, opacity: 0, filter: "blur(8px)", stagger: .1, duration: 1.2, clearProps: "filter" }, .65)
    .from(".dr .bt", { scale: .7, opacity: 0, duration: 1, ease: "back.out(1.8)" }, .9);
  ScrollTrigger.create({ trigger: ".dr-facts", start: "top 90%", once: true, onEnter: () => $$(".dr-facts b").forEach(b => {
    const o = { v: 0 }, end = +b.dataset.n;
    gsap.to(o, { v: end, duration: 2, ease: "power2.out", onUpdate: () => b.textContent = Math.round(o.v).toLocaleString("en-US") + (b.hasAttribute("data-plus") ? "+" : b.hasAttribute("data-k") ? "k" : "") });
  }) });

  /* ================= CLINIC ================= */
  revealWords($(".cl-l .h2"));
  gsap.from(".ft-in > *", { y: 30, opacity: 0, stagger: .08, duration: 1, ease: "expo.out", scrollTrigger: { trigger: ".ft", start: "top 98%" } });
  // clinic tour: each row swaps the photo with a circular reveal; autoplays while in view, pauses on hover
  const clRows = $$(".cl-list li"), clShots = $$(".cl-shot"), clStage = $("#clStage"), clCapN = $("#clCapN"), clCapT = $("#clCapT");
  let clI = 0, clHold = false, clInView = false;
  const clAuto = gsap.fromTo("#clBar", { scaleX: 0 }, { scaleX: 1, duration: 4.5, ease: "none", paused: true, onComplete: () => clGo((clI + 1) % clShots.length) });
  function clGo(i, ox = "0%", oy = "50%") {
    if (i !== clI) {
      const prev = clShots[clI], next = clShots[i];
      clShots.forEach(s => s.style.zIndex = 0); prev.style.zIndex = 1; next.style.zIndex = 2;
      next.classList.add("in");
      gsap.fromTo(next, { clipPath: `circle(0% at ${ox} ${oy})` }, { clipPath: `circle(150% at ${ox} ${oy})`, duration: 1.1, ease: "power3.inOut", onComplete: () => { prev.classList.remove("on"); next.classList.replace("in", "on"); gsap.set(next, { clearProps: "clipPath" }); } });
      gsap.fromTo($("img", next), { scale: 1.3 }, { scale: 1.08, duration: 1.6, ease: "expo.out", clearProps: "transform" });
      clRows.forEach((r, k) => { r.classList.toggle("on", k === i); $("button", r).setAttribute("aria-pressed", k === i); });
      clCapN.textContent = String(i + 1).padStart(2, "0"); clCapT.textContent = $("b", clRows[i]).textContent;
      gsap.fromTo(".cl-cap", { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: .6, ease: "expo.out" });
      clI = i;
    }
    clAuto.restart(); if (clHold || !clInView || reduce) clAuto.pause();
  }
  clRows.forEach((r, k) => {
    const b = $("button", r);
    b.addEventListener("click", () => clGo(k, "0%", "50%"));
    if (fine) b.addEventListener("pointerenter", () => clGo(k, "0%", "50%"));
  });
  [$("#clList"), clStage].forEach(el => {
    el.addEventListener("pointerenter", () => { clHold = true; clAuto.pause(); });
    el.addEventListener("pointerleave", () => { clHold = false; if (clInView && !reduce) clAuto.play(); });
  });
  ScrollTrigger.create({ trigger: clStage, start: "top 85%", end: "bottom 15%", onToggle: s => { clInView = s.isActive; clInView && !clHold && !reduce ? clAuto.play() : clAuto.pause(); } });
  // stage tilts toward the cursor
  if (fine) {
    const rx = gsap.quickTo(clStage, "rotationY", { duration: .9, ease: "power3" }), ry = gsap.quickTo(clStage, "rotationX", { duration: .9, ease: "power3" });
    gsap.set(clStage, { transformPerspective: 1200 });
    clStage.addEventListener("pointermove", e => { const r = clStage.getBoundingClientRect(); rx(((e.clientX - r.left) / r.width - .5) * 6); ry(-((e.clientY - r.top) / r.height - .5) * 6); });
    clStage.addEventListener("pointerleave", () => { rx(0); ry(0); });
  }
  // entrance
  gsap.timeline({ scrollTrigger: { trigger: ".cl", start: "top 65%" }, defaults: { ease: "expo.out" } })
    .fromTo(clStage, { clipPath: "inset(18% 0% 18% 30% round 120px)" }, { clipPath: "inset(0% 0% 0% 0% round 32px)", duration: 1.6, clearProps: "clipPath" }, 0)
    .fromTo(".cl-shot.on img", { scale: 1.4 }, { scale: 1.08, duration: 2, clearProps: "transform" }, 0)
    .from(".cl-list li", { y: 40, opacity: 0, stagger: .08, duration: 1 }, .2)
    .from(".cl-cap, .cl-prog", { opacity: 0, y: 16, duration: .8 }, .9)
    .from(".cl-foot > *", { y: 24, opacity: 0, stagger: .1, duration: 1 }, .6);

  /* ================= REVIEWS marquee ================= */
  revealWords($(".rv .h2"));
  gsap.from(".rv-score", { y: 40, opacity: 0, filter: "blur(10px)", duration: 1.2, ease: "expo.out", clearProps: "filter", scrollTrigger: { trigger: ".rv", start: "top 70%", onEnter: () => countUp($(".rv-score b"), 4.9, v => v.toFixed(1), 1.6) } });
  $$(".mq").forEach(m => gsap.from(m, { x: +m.dataset.dir * -260, opacity: 0, duration: 1.8, ease: "expo.out", scrollTrigger: { trigger: ".rv", start: "top 60%" } }));
  const loops = $$(".mq").map(row => {
    const t = $(".mq-t", row); t.innerHTML += t.innerHTML; t.innerHTML += t.innerHTML;
    const dir = +row.dataset.dir;
    const tw = gsap.fromTo(t, { xPercent: dir < 0 ? 0 : -50 }, { xPercent: dir < 0 ? -50 : 0, duration: 60, ease: "none", repeat: -1 });
    row.addEventListener("mouseenter", () => gsap.to(tw, { timeScale: .15, duration: .6 }));
    row.addEventListener("mouseleave", () => gsap.to(tw, { timeScale: 1, duration: .6 }));
    return { tw, t };
  });
  if (!reduce) ScrollTrigger.create({
    trigger: ".rv", start: "top bottom", end: "bottom top",
    onUpdate: s => {
      const v = gsap.utils.clamp(-1, 1, s.getVelocity() / 2500);
      loops.forEach(l => { gsap.to(l.tw, { timeScale: 1 + Math.abs(v) * 5, duration: .3, overwrite: true }); gsap.to(l.tw, { timeScale: 1, duration: 1.2, delay: .3 }); gsap.to(l.t, { skewX: -v * 6, duration: .4, overwrite: "auto" }); });
    },
    onToggle: s => loops.forEach(l => l.tw.paused(!s.isActive))
  });
  gsap.from(".rv", { clipPath: "inset(5% 3% 5% 3% round 64px)", ease: "none", scrollTrigger: { trigger: ".rv", start: "top bottom", end: "top 35%", scrub: true } });

  /* ================= FINAL CTA ================= */
  // next three free half-hour slots (Mon–Fri 7–7, Sat 8–2), at least 90 min out, spaced through the day
  const fnSlots = $("#fnSlots");
  if (fnSlots) {
    const hrs = d => d.getDay() === 0 ? null : d.getDay() === 6 ? [8, 14] : [7, 19];
    const now = new Date(), out = [];
    let t = new Date(now.getTime() + 90 * 60000); t.setMinutes(t.getMinutes() < 30 ? 30 : 60, 0, 0);
    for (let guard = 0; out.length < 3 && guard < 40; guard++) {
      const h = hrs(t);
      if (h && t.getHours() >= h[0] && (t.getHours() + t.getMinutes() / 60) < h[1] - .5) { out.push(new Date(t)); t = new Date(t.getTime() + 150 * 60000); continue; }
      if (h && t.getHours() < h[0]) { t.setHours(h[0] + 1, 0, 0, 0); continue; }
      t.setDate(t.getDate() + 1); t.setHours(0, 0, 0, 0);
    }
    const dayLbl = d => { const a = new Date(now); a.setHours(0, 0, 0, 0); const b = new Date(d); b.setHours(0, 0, 0, 0); const diff = Math.round((b - a) / 864e5); return diff === 0 ? "Today" : diff === 1 ? "Tomorrow" : d.toLocaleDateString("en-US", { weekday: "long" }); };
    fnSlots.innerHTML = out.map(d => `<button type="button" class="fn-slot" data-book data-slot="${d.toISOString()}"><small>${dayLbl(d)}</small><b>${d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}</b></button>`).join("");
  }
  revealWords($("#fnH"), "top 80%");
  gsap.fromTo(".fn-box", { clipPath: "inset(6% 5% 6% 5% round 120px)" }, { clipPath: "inset(0% 0% 0% 0% round 32px)", ease: "none", scrollTrigger: { trigger: ".fn", start: "top bottom", end: "top 30%", scrub: true } });
  gsap.timeline({ scrollTrigger: { trigger: ".fn-box", start: "top 60%" }, defaults: { ease: "expo.out" } })
    .from(".fn-l .fn-p", { y: 30, opacity: 0, filter: "blur(8px)", duration: 1.2, clearProps: "filter" }, .2)
    .from(".fn-slot", { y: 40, rotationX: -50, transformPerspective: 800, transformOrigin: "50% 0%", opacity: 0, stagger: .1, duration: 1.2 }, .35)
    .from(".fn-btns > *", { y: 24, opacity: 0, stagger: .1, duration: 1 }, .55)
    .fromTo("#fnImg", { clipPath: "inset(30% 0% 0% 0% round 28px)" }, { clipPath: "inset(0% 0% 0% 0% round 28px)", duration: 1.6, clearProps: "clipPath" }, .1)
    .from("#fnImg img", { scale: 1.5, duration: 2, clearProps: "transform" }, .1)
    .from(".fn-badge", { x: -40, opacity: 0, duration: 1.1 }, .8)
    .add(countUp($(".fn-badge b"), 4.9, v => v.toFixed(1), 1.4), .8);
  gsap.from(".fn-info > *", { y: 30, opacity: 0, stagger: .08, duration: 1, ease: "expo.out", scrollTrigger: { trigger: ".fn-info", start: "top 95%" } });
  // CTA photo, always on while visible: toothpaste-foam bubbles drift up and pop, glints twinkle on the enamel
  const fnFx = $("#fnFx");
  if (fnFx && !reduce) {
    const c = fnFx.getContext("2d"), B = [], S = [];
    let W = 0, H = 0, fnOn = false, f = 0;
    const size = () => { const d = Math.min(devicePixelRatio || 1, 1.5); W = fnFx.offsetWidth; H = fnFx.offsetHeight; fnFx.width = W * d; fnFx.height = H * d; c.setTransform(d, 0, 0, d, 0, 0); };
    size(); addEventListener("resize", size);
    const tick = () => {
      if (!fnOn || document.hidden || !W) return;
      f++;
      if (B.length < 26 && Math.random() < .14) B.push({ x: W * (.15 + Math.random() * .8), y: H + 20, r: 3 + Math.random() * 13, v: .35 + Math.random() * .8, ph: Math.random() * 6.3, top: H * (.08 + Math.random() * .5) });
      // foam fizzing off the toothbrush head (cta.jpg)
      if (B.length < 34 && Math.random() < .09) B.push({ x: W * (.69 + Math.random() * .06), y: H * .17, r: 2 + Math.random() * 6, v: .25 + Math.random() * .45, ph: Math.random() * 6.3, top: H * (.01 + Math.random() * .08) });
      if (f % 45 === 0 && S.length < 4) S.push({ x: W * (.45 + Math.random() * .4), y: H * (.25 + Math.random() * .45), life: 0, r: 5 + Math.random() * 6 });
      c.clearRect(0, 0, W, H);
      for (let i = B.length - 1; i >= 0; i--) {
        const b = B[i]; b.y -= b.v; b.ph += .04; const x = b.x + Math.sin(b.ph) * 6;
        if (b.y < b.top) { B.splice(i, 1); continue; }
        const fade = Math.min(1, (b.y - b.top) / 60);
        c.globalAlpha = .9 * fade;
        c.beginPath(); c.arc(x, b.y, b.r, 0, 7); c.fillStyle = "rgba(255,255,255,.14)"; c.fill();
        c.lineWidth = 1.2; c.strokeStyle = "rgba(255,255,255,.85)"; c.stroke();
        c.beginPath(); c.arc(x - b.r * .35, b.y - b.r * .35, b.r * .28, 0, 7); c.fillStyle = "rgba(255,255,255,.9)"; c.fill();
      }
      for (let i = S.length - 1; i >= 0; i--) {
        const s = S[i]; s.life++; if (s.life > 60) { S.splice(i, 1); continue; }
        const k = Math.sin(s.life / 60 * Math.PI), r = s.r * k;
        c.globalAlpha = k; c.save(); c.translate(s.x, s.y); c.rotate(s.life / 40); c.fillStyle = "#fff"; c.beginPath();
        for (let q = 0; q < 4; q++) { c.rotate(Math.PI / 2); c.moveTo(0, 0); c.quadraticCurveTo(r * .14, r * .14, 0, r * 2.4); c.quadraticCurveTo(-r * .14, r * .14, 0, 0); }
        c.fill(); c.restore();
      }
      c.globalAlpha = 1;
    };
    gsap.ticker.add(tick);
    ScrollTrigger.create({ trigger: ".fn-r", start: "top bottom", end: "bottom top", onToggle: s => { fnOn = s.isActive; if (fnOn) size(); } });
  }

  PW.heroEnd = () => heroST ? heroST.end - 60 : innerHeight;
  PW.goCard = goCard;
  PW.onScroll();
})();
