/* Pearlwell Dental: about page. Counters, lanyard team badges, before/here tech cards, sticky story timeline. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const L = window.PW_LINK || (k => k);
  const TEAM = [
    { n: "Dr. Emily Carter", r: "Founder & lead dentist", img: "img/doctor.jpg", fact: "Plays piano badly, explains x-rays brilliantly. Has placed over 4,000 implants.", c: "#6FA3DC", s: 56 },
    { n: "Dr. James Park", r: "Associate dentist", img: "img/team-james.jpg", fact: "Our aligner specialist. Ran the San Diego half marathon in braces, at 34.", c: "#3E77BC", s: 84 },
    { n: "Sofia Ramirez", r: "Dental hygienist", img: "img/team-sofia.jpg", fact: "The gentlest cleaner in the county, according to 300+ reviews.", c: "#5c9d6a", s: 64 },
    { n: "Nina Patel", r: "Patient coordinator", img: "img/team-nina.jpg", fact: "Knows every insurance plan by heart. Will find you a Saturday slot.", c: "#c07a3a", s: 76 }
  ];
  const ini = n => n.replace("Dr. ", "").split(" ").map(w => w[0]).join("");
  // each badge hangs from the rail on a strap of its own length
  $("#agRail").innerHTML = TEAM.map((t, i) => `
    <div class="ag-h" style="--s:${t.s}px;--c:${t.c}">
      <div class="ag-sw">
        <i class="ag-strap"></i><i class="ag-clip"></i>
        <article class="ag-b" tabindex="0" aria-label="${t.n}, ${t.r}">
          <i class="ag-slot"></i>
          <figure><span>${ini(t.n)}</span><img src="${t.img}" alt="${t.n}" loading="lazy" onerror="this.remove()">
            <div class="ag-fact"><small>Fun fact</small><p>${t.fact}</p></div></figure>
          <b>${t.n}</b><small>${t.r}</small>
          <div class="ag-foot"><span>Pearlwell</span><span>Staff · 0${i + 1}</span></div>
        </article>
      </div>
    </div>`).join("");
  // story: a rolling year counter, one digit column per place
  $("#ayYear").innerHTML = [0, 1, 2, 3].map(() => `<span class="ay-d"><span>${[...Array(10).keys()].join("<br>")}</span></span>`).join("");
  $("#abContact").href = L("contact");

  document.addEventListener("DOMContentLoaded", () => {
    const { reduce, fine, revealWords, countUp } = window.PW;
    if (!fine) $(".ag-hint").textContent = "Tap a badge for the fun fact";
    // counters
    $$(".ab-nums b").forEach(b => { const n = +b.dataset.n; ScrollTrigger.create({ trigger: ".ab-nums", start: "top 85%", once: true, onEnter: () => countUp(b, n, v => b.hasAttribute("data-k") ? (v >= 1000 ? Math.round(v / 1000) + "k" : Math.round(v)) : b.hasAttribute("data-r") ? (v / 10).toFixed(1) : b.hasAttribute("data-plus") ? Math.round(v).toLocaleString("en-US") + "+" : Math.round(v), 2) }); });

    /* team badges: swing when touched, fact slides up on hover (tap on touch) */
    const swings = $$(".ag-sw");
    const swing = (el, dir) => !reduce && gsap.fromTo(el, { rotation: 9 * dir }, { rotation: 0, duration: 2, ease: "elastic.out(1,.25)", overwrite: "auto" }); // "auto": only the rotation is taken over, the drop-in (yPercent) always finishes
    swings.forEach(sw => {
      const b = $(".ag-b", sw);
      if (fine) sw.addEventListener("pointerenter", e => { const r = sw.getBoundingClientRect(); swing(sw, e.clientX < r.left + r.width / 2 ? -1 : 1); });
      b.addEventListener("click", () => { if (!fine) { b.classList.toggle("open"); swing(sw, 1); } });
      b.addEventListener("keydown", e => { if (e.key === "Enter") b.classList.toggle("open"); });
    });

    /* story: the card in the middle of the screen sets the year */
    const digits = $$(".ay-d > span"), ms = $$(".ay-m");
    const setYear = y => String(y).split("").forEach((d, i) => digits[i].style.transform = `translateY(${-d}em)`);
    const setOn = i => { ms.forEach((m, k) => m.classList.toggle("on", k === i)); setYear(ms[i].dataset.y); };
    setOn(0);
    // the last card whose top has passed the 55% line is the current one (works for fast jumps too)
    let ayOn = 0;
    ScrollTrigger.create({ trigger: "#ayList", start: "top 55%", end: "bottom 55%", onUpdate: s => {
      gsap.set("#ayBar", { scaleX: s.progress });
      const line = innerHeight * .55; let i = 0;
      ms.forEach((m, k) => { if (m.getBoundingClientRect().top < line) i = k; });
      if (i !== ayOn) { ayOn = i; setOn(i); }
    } });

    revealWords($(".ab-h"), "top 95%"); $$(".ab-vals .h2, .ag .h2, .ak .h2, .ay .h2, .gl-cta .h2").forEach(h => revealWords(h));
    if (!reduce) {
      gsap.timeline({ defaults: { ease: "expo.out" } })
        .fromTo(".ab-pic figure", { clipPath: "inset(100% 0% 0% 0% round 40px)" }, { clipPath: "inset(0% 0% 0% 0% round 40px)", duration: 1.6, ease: "expo.inOut" }, 0)
        .from(".ab-pic img", { scale: 1.3, duration: 2 }, 0)
        .from(".ab-chip", { scale: .4, opacity: 0, stagger: .12, duration: .9, ease: "back.out(2)" }, .9)
        .from(".ab-story > *:not(.ab-h)", { y: 30, opacity: 0, filter: "blur(6px)", stagger: .08, duration: 1, clearProps: "filter" }, .4);
      gsap.to(".ab-chip-1", { y: -8, duration: 2.4, yoyo: true, repeat: -1, ease: "sine.inOut" });
      gsap.to(".ab-chip-2", { y: 8, duration: 2.8, yoyo: true, repeat: -1, ease: "sine.inOut" });
      gsap.from(".ab-nums > div", { y: 40, opacity: 0, stagger: .1, duration: 1, ease: "expo.out", scrollTrigger: { trigger: ".ab-nums", start: "top 85%" } });
      gsap.from(".ab-vg article", { y: 60, opacity: 0, stagger: .12, duration: 1.1, ease: "expo.out", scrollTrigger: { trigger: ".ab-vg", start: "top 82%" } });
      // badges drop in on their straps and settle with a swing
      gsap.from(".ag-sw", { yPercent: -60, rotation: i => (i % 2 ? 14 : -14), opacity: 0, stagger: .12, duration: 2.2, ease: "elastic.out(1,.35)", scrollTrigger: { trigger: ".ag-rail", start: "top 80%" } });
      // tech: cards rise, then the old way gets crossed out
      gsap.from(".ak-c", { y: 60, opacity: 0, stagger: .1, duration: 1.1, ease: "expo.out", scrollTrigger: { trigger: ".ak-g", start: "top 82%" } });
      $$(".ak-c").forEach(c => ScrollTrigger.create({ trigger: c, start: "top 70%", once: true, onEnter: () => c.classList.add("go") }));
      gsap.fromTo(".ak-in", { clipPath: "inset(6% 4% 6% 4% round 80px)" }, { clipPath: "inset(0% 0% 0% 0% round 36px)", ease: "none", scrollTrigger: { trigger: ".ak", start: "top bottom", end: "top 30%", scrub: true } });
      gsap.from(".ay-m", { y: 50, opacity: 0, stagger: .08, duration: 1, ease: "expo.out", scrollTrigger: { trigger: "#ayList", start: "top 85%" } });
      gsap.fromTo(".gl-cta-in", { clipPath: "inset(10% 6% 10% 6% round 100px)" }, { clipPath: "inset(0% 0% 0% 0% round 32px)", ease: "none", scrollTrigger: { trigger: ".gl-cta", start: "top bottom", end: "top 45%", scrub: true } });
    } else $$(".ak-c").forEach(c => c.classList.add("go"));
  });
})();
