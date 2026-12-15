/* Pearlwell Dental: results page. Hero compare with a live shade guide, case files with drag-compare, review marquee. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const L = window.PW_LINK || (k => k), TL = window.PW_TLINK || (s => "treatment.html?t=" + s);
  // each case loads img/caseN-before/after.jpg; until those exist it falls back to a current photo
  // (a "before" with no real photo gets a dull/stain filter so the compare still reads)
  const CASES = [
    { n: 3, t: "In-chair whitening", cat: "Cosmetic", slug: "whitening", fa: "img/patient.jpg", time: "90 min", res: "+7 shades", did: ["LED whitening", "Take-home trays"], q: "I didn't think my teeth could look like this without veneers.", who: "Sophie L., 28", cost: "$299" },
    { n: 5, t: "Front tooth implant", cat: "Restorative", slug: "implants", fa: "img/t-implant.jpg", time: "4 months", res: "Gap filled", did: ["Implant", "Porcelain crown"], q: "No more hiding a gap when I laugh. Nobody can tell which tooth it is.", who: "Robert M., 52", cost: "$1,899" },
    { n: 7, t: "Braces, 18 months", cat: "Orthodontics", slug: "aligners", fa: "img/story-3.jpg", time: "18 months", res: "Teeth straightened", did: ["Ceramic braces", "Retainer"], q: "My front teeth stuck out and overlapped. Now I smile with my mouth open in every photo.", who: "Ayesha N., 19", cost: "$3,800" },
    { n: 8, t: "Broken front tooth rebuilt", cat: "Restorative", slug: "veneers", fa: "img/smile-after.jpg", time: "1 visit", res: "Tooth restored", did: ["Emergency exam", "Porcelain crown"], q: "I snapped my front tooth on a fork. One visit later you honestly can't tell.", who: "Chris D., 41", cost: "$1,200" },
  ];
  const img = (c, side) => side === "a"
    ? `<img src="img/case${c.n}-after.jpg" data-fb="${c.fa}" onerror="fb(this)" alt="${c.t}, after" loading="lazy">`
    : `<img src="img/case${c.n}-before.jpg" data-fb="${c.fb || c.fa}"${c.fb ? "" : " data-sim"} onerror="fb(this)" alt="${c.t}, before" loading="lazy">`;
  const cats = ["All", ...new Set(CASES.map(c => c.cat))];
  $("#glChips").innerHTML = cats.map((c, k) => `<button type="button" role="tab" class="${k ? "" : "on"}" aria-selected="${!k}" data-cat="${c}">${c}</button>`).join("");
  $("#rzList").innerHTML = CASES.map((c, i) => `
    <article class="rz-case${i % 2 ? " flip" : ""}" data-cat="${c.cat}">
      <div class="rz-ph" style="--x:50%" tabindex="0" role="slider" aria-label="${c.t}: compare before and after" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50">
        ${img(c, "a")}<div class="rz-bef">${img(c, "b")}</div>
        <i class="rz-line"></i><span class="rz-tag rz-tag-b">Before</span><span class="rz-tag rz-tag-a">After</span>
        <span class="rz-no">Case 0${i + 1}</span><span class="rz-hint"></span>
      </div>
      <div class="rz-info">
        <div class="rz-top"><span class="rz-cat">${c.cat}</span><span class="rz-res">${c.res}</span></div>
        <h3>${c.t}</h3>
        <blockquote>“${c.q}”</blockquote>
        <p class="rz-who"><b>${c.who}</b> · Treated by Dr. Carter</p>
        <ul class="rz-did">${c.did.map(d => `<li>${d}</li>`).join("")}<li><b>${c.time}</b></li><li>from <b>${c.cost}</b></li></ul>
        <div class="rz-act"><a class="bt bt-ink" href="${TL(c.slug)}">See the treatment <i class="bt-ar"></i></a></div>
      </div>
    </article>`).join("");
  // review marquee: two rows drifting in opposite directions
  const REV = [
    ["Kelly P.", "Explained every x-ray on the ceiling screen. First dentist I'm not scared of."], ["Marcus T.", "Price on paper before anything started. Exactly what I paid."],
    ["Ana S.", "My aligners were done two months early. The team checked in every visit."], ["Tom B.", "Same-day emergency slot on a Tuesday. Out of pain by lunch."],
    ["Priya N.", "Nina sorted my insurance in five minutes. Zero stress."], ["Leo W.", "My kids actually ask to go to the dentist now."],
    ["Grace H.", "The whitening didn't hurt at all and lasted. Worth every cent."], ["Omar F.", "Calm rooms, noise-cancelling headphones, no rush. Brilliant."]
  ];
  const card = ([n, t]) => `<figure class="rz-rc"><i>★★★★★</i><blockquote>${t}</blockquote><figcaption>${n} · Google review</figcaption></figure>`;
  const row = list => `<div class="rz-row"><div class="rz-trk">${list.map(card).join("")}${list.map(card).join("")}</div></div>`;
  $("#rzMq").innerHTML = row(REV.slice(0, 4)) + row(REV.slice(4));
  $("#glPrice").href = L("pricing");

  // VITA shade guide, lightest to darkest
  const SH = ["B1", "A1", "B2", "D2", "A2", "C1", "C2", "D4", "A3", "D3", "B3", "A3.5"];
  $("#rzTabs").innerHTML = SH.map((s, i) => `<i style="--k:${i / (SH.length - 1)}"><span>${s}</span></i>`).join("");

  document.addEventListener("DOMContentLoaded", () => {
    const { reduce, fine, revealWords, countUp } = window.PW;
    // a compare: --x is how much of the BEFORE shows, from the left
    // a compare: --x is how much of the BEFORE shows, from the left.
    // Drag to scrub; a click (no drag) flips to the full Before photo, then the full After, and so on.
    const verb = fine ? "Click" : "Tap";
    const drag = (el, onX) => {
      const hint = $(".rz-hint", el);
      const set = v => {
        v = Math.max(0, Math.min(100, v)); el.style.setProperty("--x", v + "%"); el.setAttribute("aria-valuenow", Math.round(v)); onX && onX(v);
        if (hint) hint.textContent = `${verb} to see ${v > 60 ? "after" : "before"}`;
        el.classList.toggle("all-b", v > 96); el.classList.toggle("all-a", v < 4);
        return v;
      };
      let x = set(50), sx = 0, moved = false, down = false;
      const from = e => { const r = el.getBoundingClientRect(); x = set((e.clientX - r.left) / r.width * 100); };
      const go = v => { const o = { v: x }; gsap.to(o, { v, duration: reduce ? 0 : .9, ease: "expo.inOut", overwrite: true, onUpdate: () => (x = set(o.v)) }); };
      el.addEventListener("pointerdown", e => { down = true; moved = false; sx = e.clientX; try { el.setPointerCapture(e.pointerId); } catch (_) {} });
      el.addEventListener("pointermove", e => { if (!down) return; if (!moved && Math.abs(e.clientX - sx) > 6) { moved = true; el.classList.add("drag"); gsap.killTweensOf(el); } if (moved) from(e); });
      el.addEventListener("pointerup", () => { if (down && !moved) go(x > 60 ? 0 : 100); down = false; el.classList.remove("drag"); });
      el.addEventListener("pointercancel", () => { down = false; el.classList.remove("drag"); });
      el.addEventListener("keydown", e => {
        if (e.key === "ArrowLeft") x = set(x - 5); if (e.key === "ArrowRight") x = set(x + 5);
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(x > 60 ? 0 : 100); }
      });
      return v => (x = set(v));
    };
    // hero: the shade marker follows the split (more before = darker shade)
    const tabs = $$("#rzTabs i"), shade = $("#rzShade");
    const setHero = drag($("#rzCmp"), v => {
      const k = Math.round(v / 100 * (SH.length - 1));
      tabs.forEach((t, i) => t.classList.toggle("on", i === k));
      shade.textContent = SH[k];
    });
    if (!reduce) { const o = { v: 100 }; gsap.to(o, { v: 0, duration: 2.2, ease: "power2.inOut", delay: .9, onUpdate: () => setHero(o.v), onComplete: () => gsap.to(o, { v: 50, duration: 1, ease: "power2.out", onUpdate: () => setHero(o.v) }) }); }
    $$(".rz-ph").forEach(ph => drag(ph));
    // filter
    $$("#glChips button").forEach(b => b.addEventListener("click", () => {
      $$("#glChips button").forEach(z => { z.classList.toggle("on", z === b); z.setAttribute("aria-selected", z === b); });
      const vis = $$(".rz-case").filter(c => { const on = b.dataset.cat === "All" || c.dataset.cat === b.dataset.cat; c.classList.toggle("out", !on); return on; });
      vis.forEach((c, i) => c.classList.toggle("flip", i % 2 === 1));
      gsap.fromTo(vis, { y: 40, opacity: 0 }, { y: 0, opacity: 1, stagger: .07, duration: .8, ease: "expo.out" });
      ScrollTrigger.refresh();
    }));
    $$(".rz-stats dt").forEach(d => { const n = +d.dataset.n; ScrollTrigger.create({ trigger: ".rz-stats", start: "top 95%", once: true, onEnter: () => countUp(d, n, v => d.hasAttribute("data-k") ? (v >= 1000 ? Math.round(v / 1000) + "k+" : Math.round(v)) : Math.round(v) + "%", 2) }); });
    revealWords($(".rz-h"), "top 95%"); revealWords($(".rz-cases-h .h2")); revealWords($(".rz-rev .h2")); revealWords($(".gl-cta .h2"));
    if (!reduce) {
      gsap.timeline({ defaults: { ease: "expo.out" } })
        .from(".rz-p, .rz-proof, .rz-stats", { y: 30, opacity: 0, stagger: .08, duration: 1.1 }, .3)
        .fromTo(".rz-cmp", { clipPath: "inset(14% 12% 14% 12% round 140px)" }, { clipPath: "inset(0% 0% 0% 0% round 34px)", duration: 1.6, ease: "expo.inOut" }, .1)
        .from(".rz-shade", { y: 40, opacity: 0, duration: 1 }, .9)
        .from(".rz-badge", { scale: 0, rotation: -20, duration: 1, ease: "back.out(2.2)" }, 1.1);
      gsap.to(".rz-badge", { y: -10, rotation: 4, duration: 2.6, yoyo: true, repeat: -1, ease: "sine.inOut", delay: 2 });
      $$(".rz-case").forEach(c => {
        gsap.fromTo($(".rz-ph", c), { clipPath: "inset(10% 10% 10% 10% round 90px)" }, { clipPath: "inset(0% 0% 0% 0% round 30px)", ease: "none", scrollTrigger: { trigger: c, start: "top bottom", end: "top 45%", scrub: true } });
        gsap.from($(".rz-info", c).children, { y: 30, opacity: 0, stagger: .07, duration: 1, ease: "expo.out", scrollTrigger: { trigger: c, start: "top 72%" } });
      });
      gsap.fromTo(".gl-cta-in", { clipPath: "inset(10% 6% 10% 6% round 100px)" }, { clipPath: "inset(0% 0% 0% 0% round 32px)", ease: "none", scrollTrigger: { trigger: ".gl-cta", start: "top bottom", end: "top 45%", scrub: true } });
    }
  });
})();
