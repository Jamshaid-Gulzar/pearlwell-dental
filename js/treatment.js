/* Pearlwell Dental: treatment detail page. Renders from PW_T (data.js) before core.js runs, animates after. */
(() => {
  const all = window.PW_T, q = new URLSearchParams(location.search).get("t");
  const t = all.find(x => x.slug === q) || all[0];
  const i = all.indexOf(t), money = v => "$" + v.toLocaleString("en-US");
  const esc = s => s.replace(/&/g, "&amp;");
  const L = window.PW_LINK || (k => k), TL = window.PW_TLINK || (s => "treatment.html?t=" + s);
  const CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7"/></svg>';
  document.title = `${t.name} | Pearlwell Dental`;
  document.querySelector('meta[name="description"]').setAttribute("content", `${t.name} at Pearlwell Dental, San Diego. ${t.tagline}`);
  const $ = s => document.querySelector(s);
  const covTxt = t.cov ? `~${t.cov}% with PPO` : "Not covered (cosmetic)";

  // 1. hero
  $("#txHero").innerHTML = `
    <div class="tx-hero-l">
      <p class="tx-crumb"><a href="index.html">Home</a><span>/</span><a href="${L("treatments")}">Treatments</a><span>/</span><b>${esc(t.name)}</b></p>
      <span class="tx-cat">${t.cat}</span>
      <h1 class="tx-h sp">${esc(t.name)}</h1>
      <p class="tx-tag">${t.tagline}</p>
      <dl class="tx-facts">
        <div><dt>From</dt><dd>${money(t.price)}<small>/${t.unit}</small></dd></div>
        <div><dt>Time</dt><dd>${t.time}</dd></div>
        <div><dt>Visits</dt><dd>${t.visits}</dd></div>
        <div><dt>Insurance</dt><dd>${covTxt}</dd></div>
      </dl>
      <div class="tx-btns">
        <button class="bt bt-ink bt-lg mag" data-book="${t.book}">Book ${esc(t.name.toLowerCase())} <i class="bt-ar"></i></button>
      </div>
    </div>
    <div class="tx-hero-r">
      <figure class="tx-arch"><img src="${t.img}" alt="${esc(t.name)} at Pearlwell Dental" onerror="phx(this)"></figure>
      <div class="tx-stat"><small>${t.stat[0]}</small><b>${t.stat[1]}</b></div>
      <span class="tx-num">0${i + 1}<small>/0${all.length}</small></span>
    </div>`;

  // 2. overview
  $("#ov").innerHTML = `
    <div class="wrap tx-ov-in">
      <div class="tx-ov-l"><p class="kick">Overview</p><p class="tx-lead" id="txLead">${t.intro}</p></div>
      <div class="tx-ov-r">
        <article class="tx-card"><h3>Is this for you?</h3><ul class="tx-ticks">${t.forYou.map(x => `<li>${CHECK}<span>${x}</span></li>`).join("")}</ul></article>
        <article class="tx-card tx-card-ink"><h3>What's included</h3><ul class="tx-ticks">${t.includes.map(x => `<li>${CHECK}<span>${x}</span></li>`).join("")}</ul></article>
      </div>
    </div>`;

  // 3. process: sticky counter + progress ring on the left, step cards scroll past on the right
  const STEP_IC = ['<path d="M4 6h16v10H8l-4 4z"/>', '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="12" cy="12" r="3"/>', '<path d="M12 3c3 4 6 6.5 6 10a6 6 0 0 1-12 0c0-3.5 3-6 6-10z"/>', '<path d="M5 12.5l4.2 4.2L19 7"/>'];
  $("#process").innerHTML = `
    <div class="wrap">
      <div class="tx-head"><p class="kick">The process</p><h2 class="h2 sp">What happens, <em>step by step.</em></h2></div>
      <div class="px" id="px">
        <div class="px-l"><div class="px-sticky">
          <svg class="px-ring" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52"/><circle class="px-arc" id="pxArc" cx="60" cy="60" r="52"/></svg>
          <div class="px-num"><small>Step</small><b id="pxN">01</b><span>/ 0${t.steps.length}</span></div>
          <p class="px-cap" id="pxCap">${t.steps[0][0]}</p>
        </div></div>
        <ol class="px-r">${t.steps.map(([h, p], k) => `<li class="px-s${k === 0 ? " on" : ""}"><i class="px-ic"><svg viewBox="0 0 24 24" aria-hidden="true">${STEP_IC[k % 4]}</svg></i><span class="px-k">Step 0${k + 1}</span><b>${h}</b><p>${p}</p></li>`).join("")}</ol>
      </div>
    </div>`;

  // 4. aftercare: a ribbon with icon stops (now, daily, later)
  const AFT_IC = ['<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '<path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/><circle cx="12" cy="12" r="3.2"/>', '<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'];
  $("#after").innerHTML = `
    <div class="wrap">
      <div class="tx-head"><p class="kick">Aftercare</p><h2 class="h2 sp">Looking after <em>your result.</em></h2></div>
      <div class="ar" id="ar"><i class="ar-line"><i id="arLine"></i></i>
        ${t.after.map(([h, p], k) => `<article class="ar-s"><span class="ar-ic"><svg viewBox="0 0 24 24" aria-hidden="true">${AFT_IC[k % 3]}</svg></span><small>${h}</small><p>${p}</p></article>`).join("")}
      </div>
    </div>`;

  // 5. FAQ
  $("#faq").innerHTML = `
    <div class="wrap tx-faq-in">
      <div class="tx-head"><p class="kick">Questions</p><h2 class="h2 sp">Asked <em>every week.</em></h2>
        <div class="fq-art" aria-hidden="true">
          <span class="fq-b fq-b1">?</span>
          <span class="fq-b fq-b2"><svg viewBox="0 0 32 32"><path d="M9.5 9.5c2-1.6 4.2-.8 6.5.2 2.3-1 4.5-1.8 6.5-.2 2.2 1.8 1.4 6-.2 9-1 1.9-1.1 5-2.6 5-1.7 0-1.6-4.3-3.7-4.3s-2 4.3-3.7 4.3c-1.5 0-1.6-3.1-2.6-5-1.6-3-2.4-7.2-.2-9z"/></svg></span>
          <span class="fq-b fq-b3"><i></i><i></i><i></i></span>
          <img class="fq-doc" src="img/doctor.jpg" alt="">
        </div>
        <div class="fq-ask"><b>Ask Dr. Carter</b><span>Real answers, usually within a day.</span><div><a class="bt bt-ink" href="tel:+16195550142">Call</a><a class="bt bt-line" href="mailto:hello@pearlwelldental.com?subject=${encodeURIComponent(t.name)}%20question">Email</a></div></div>
      </div>
      <div class="tx-qs">${t.faq.map(([qq, a], k) => `<div class="tx-q${k === 0 ? " open" : ""}"><button type="button" aria-expanded="${k === 0}"><span>${qq}</span><i></i></button><div class="tx-a"><p>${a}</p></div></div>`).join("")}</div>
    </div>`;

  // 6. price
  const ins = Math.round(t.price * t.cov / 100), you = t.price - ins;
  $("#price").innerHTML = `
    <div class="wrap">
      <div class="tx-pc tx-book">
        <div class="tx-pc-l">
          <p class="kick kick-w">Price</p>
          <h2 class="tx-pc-h">${money(t.price)}<small>/${t.unit}</small></h2>
          <p class="tx-pc-p">${t.cov ? `With a PPO plan, insurance typically pays about ${t.cov}%. Your share would be around <b>${money(you)}</b>.` : "This is a cosmetic treatment, so insurance usually doesn't cover it."} Pay over 12 months at 0% from <b>${money(Math.ceil(you / 12))}/month</b>.</p>
          <div class="tx-cov"><div class="tx-cov-b"><i style="--w:${t.cov}%"></i></div><div class="tx-cov-l"><span><i class="a"></i>Insurance ~${money(ins)}</span><span><i class="b"></i>You ~${money(you)}</span></div></div>
        </div>
        <div class="tx-pc-r">
          <ul class="tx-ticks tx-ticks-w">${t.includes.map(x => `<li>${CHECK}<span>${x}</span></li>`).join("")}</ul>
          <div class="tx-pc-b"><button class="bt bt-lime bt-lg" data-book="${t.book}">Book this treatment <i class="bt-ar"></i></button><a class="bt bt-glass bt-lg" href="tel:+16195550142">Call to ask</a></div>
          <p class="tx-fine">Estimate only. Your exact price is confirmed before we start.</p>
        </div>
      </div>
    </div>`;

  // 7. related
  const rel = all.filter(x => x !== t).sort((a, b) => (b.cat === t.cat) - (a.cat === t.cat)).slice(0, 3);
  $("#related").innerHTML = `
    <div class="wrap">
      <div class="tx-head tx-head-row"><div><p class="kick">Keep exploring</p><h2 class="h2 sp">Other <em>treatments.</em></h2></div></div>
      <div class="tx-rel-g">${rel.map(x => `<a class="tx-rc" href="${TL(x.slug)}"><figure><img src="${x.img}" alt="" loading="lazy" onerror="phx(this)"></figure><div><small>${x.cat}</small><b>${esc(x.name)}</b><span>From ${money(x.price)}</span></div><i class="tx-rc-go"><i class="bt-ar"></i></i></a>`).join("")}</div>
    </div>`;

  // ---------- behaviour + motion (core.js has run by now) ----------
  document.addEventListener("DOMContentLoaded", () => {
    const { $$, reduce, revealWords, goTo, words } = window.PW;
    // FAQ accordion
    $$(".tx-q button").forEach(b => b.addEventListener("click", () => {
      const q = b.parentNode, open = !q.classList.contains("open");
      $$(".tx-q").forEach(x => { x.classList.remove("open"); $("button", x)?.setAttribute?.("aria-expanded", "false"); });
      q.classList.toggle("open", open); b.setAttribute("aria-expanded", open);
    }));
    function $(s, r = document) { return r.querySelector(s); }
    // sticky sub-nav: smooth jumps, scroll-spy, reading progress
    const subLinks = $$(".tx-sub a"), secs = subLinks.map(a => $(a.getAttribute("href")));
    subLinks.forEach(a => a.addEventListener("click", e => { e.preventDefault(); goTo($(a.getAttribute("href")), -70); }));
    secs.forEach((s, k) => ScrollTrigger.create({ trigger: s, start: "top 45%", end: "bottom 45%", onToggle: x => x.isActive && subLinks.forEach((a, n) => a.classList.toggle("on", n === k)) }));
    ScrollTrigger.create({ trigger: "#ov", start: "top 60%", endTrigger: "#price", end: "bottom bottom", onUpdate: s => $("#txSubBar").style.transform = `scaleX(${s.progress})` });
    // one bar at a time: while the tabs are stuck to the top, they tuck away whenever the main header is showing
    const sub = $(".tx-sub"), hd = $("#hd");
    const tuck = () => sub.classList.toggle("tuck", sub.getBoundingClientRect().top <= 20 && !hd.classList.contains("hide"));
    addEventListener("scroll", tuck, { passive: true });
    new MutationObserver(tuck).observe(hd, { attributes: true, attributeFilter: ["class"] });
    // hero entrance
    revealWords($(".tx-h"), "top 95%");
    if (!reduce) {
      gsap.timeline({ defaults: { ease: "expo.out" } })
        .fromTo(".tx-arch", { clipPath: "inset(100% 0% 0% 0% round 300px 300px 32px 32px)" }, { clipPath: "inset(0% 0% 0% 0% round 300px 300px 32px 32px)", duration: 1.6, ease: "expo.inOut" }, 0)
        .from(".tx-arch img", { scale: 1.35, duration: 2 }, 0)
        .from(".tx-crumb, .tx-cat, .tx-tag", { y: 24, opacity: 0, stagger: .08, duration: 1 }, .2)
        .from(".tx-facts > div", { y: 30, opacity: 0, stagger: .07, duration: 1 }, .45)
        .from(".tx-btns > *", { y: 20, opacity: 0, stagger: .08, duration: .9 }, .6)
        .from(".tx-stat", { x: -40, opacity: 0, duration: 1.1 }, .9)
        .from(".tx-num", { opacity: 0, y: 30, duration: 1 }, 1);
      gsap.to(".tx-arch img", { yPercent: 8, ease: "none", scrollTrigger: { trigger: ".tx-hero", start: "top top", end: "bottom top", scrub: true } });
      gsap.to(".tx-stat", { y: -10, duration: 2.6, yoyo: true, repeat: -1, ease: "sine.inOut" });
    }
    // overview: intro lights up word by word, ticks draw in
    const lead = $("#txLead"); lead.innerHTML = words(lead.textContent, false);
    gsap.to("#txLead .w", { opacity: 1, stagger: .1, ease: "none", scrollTrigger: { trigger: lead, start: "top 80%", end: "bottom 50%", scrub: true } });
    $$(".tx-card").forEach(c => gsap.from(c.querySelectorAll("li"), { x: 24, opacity: 0, stagger: .08, duration: .8, ease: "expo.out", scrollTrigger: { trigger: c, start: "top 80%", onEnter: () => c.classList.add("drawn") } }));
    // process: ring fills with scroll; the step nearest the middle of the screen is the active one
    const ps = $$(".px-s"), arc = $("#pxArc"), C = 2 * Math.PI * 52; arc.style.strokeDasharray = C; arc.style.strokeDashoffset = C;
    let pAct = -1;
    const setP = k => { if (k === pAct) return; pAct = k; ps.forEach((s, n) => s.classList.toggle("on", n === k)); $("#pxN").textContent = "0" + (k + 1); $("#pxCap").textContent = $("b", ps[k]).textContent; gsap.fromTo("#pxN, #pxCap", { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: .5, ease: "expo.out", overwrite: true }); };
    ScrollTrigger.create({ trigger: ".px-r", start: "top 60%", end: "bottom 60%", scrub: true, onUpdate: s => { arc.style.strokeDashoffset = C * (1 - s.progress); setP(Math.min(ps.length - 1, Math.floor(s.progress * ps.length))); } });
    gsap.from(".px-s > *", { y: 40, opacity: 0, stagger: .05, duration: 1, ease: "expo.out", scrollTrigger: { trigger: ".px-r", start: "top 80%" } });
    // aftercare: the ribbon draws, icon stops pop in along it
    gsap.timeline({ scrollTrigger: { trigger: "#ar", start: "top 78%" } })
      .fromTo("#arLine", { scaleX: 0 }, { scaleX: 1, duration: 1.4, ease: "expo.inOut" }, 0)
      .from(".ar-ic", { scale: 0, rotation: -90, stagger: .25, duration: .9, ease: "back.out(2)" }, .2)
      .from(".ar-s small, .ar-s p", { y: 20, opacity: 0, stagger: .06, duration: .8, ease: "expo.out" }, .5);
    // FAQ art floats
    if (!reduce) { gsap.to(".fq-b1", { y: -10, rotation: -6, duration: 2.4, yoyo: true, repeat: -1, ease: "sine.inOut" }); gsap.to(".fq-b2", { y: 8, rotation: 5, duration: 2.8, yoyo: true, repeat: -1, ease: "sine.inOut" }); gsap.to(".fq-b3 i", { y: -4, duration: .5, yoyo: true, repeat: -1, stagger: .15, ease: "sine.inOut" }); }
    gsap.from(".fq-b, .fq-doc, .fq-ask", { scale: .6, opacity: 0, stagger: .1, duration: 1, ease: "back.out(1.8)", scrollTrigger: { trigger: ".fq-art", start: "top 85%" } });
    gsap.from(".tx-q", { y: 30, opacity: 0, stagger: .07, duration: .8, ease: "expo.out", scrollTrigger: { trigger: ".tx-qs", start: "top 85%" } });
    gsap.fromTo(".tx-pc", { clipPath: "inset(10% 6% 10% 6% round 100px)" }, { clipPath: "inset(0% 0% 0% 0% round 32px)", ease: "none", scrollTrigger: { trigger: ".tx-pc", start: "top bottom", end: "top 40%", scrub: true } });
    ScrollTrigger.create({ trigger: ".tx-cov", start: "top 85%", once: true, onEnter: () => $(".tx-cov").classList.add("go") });
    gsap.from(".tx-rc", { y: 50, opacity: 0, stagger: .1, duration: 1, ease: "expo.out", scrollTrigger: { trigger: ".tx-rel-g", start: "top 85%" } });
    $$(".tx-head .h2").forEach(h => revealWords(h));
  });
})();
