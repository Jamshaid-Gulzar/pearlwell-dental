/* Pearlwell Dental: shared core (every page): smooth scroll, text splits, buttons, header, menu, booking studio */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover:hover) and (pointer:fine)").matches;
  gsap.registerPlugin(ScrollTrigger);
  // a reload always starts at the top: no restored position, no #hash jump
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  // a #section in the URL (e.g. coming from another page) is honoured after load; plain reloads start at the top
  const startHash = location.hash;
  if (location.hash) history.replaceState(null, "", location.pathname + location.search);
  scrollTo(0, 0);
  // tel:/mailto: clicks also fire beforeunload (the page isn't actually leaving), so don't jump to the top for those
  let extLink = 0;
  document.addEventListener("click", e => { if (e.target.closest('a[href^="tel:"], a[href^="mailto:"]')) extLink = Date.now(); }, true);
  addEventListener("beforeunload", () => { if (Date.now() - extLink > 1500) scrollTo(0, 0); });
  addEventListener("pageshow", e => { if (e.persisted) scrollTo(0, 0); });

  /* ================= smooth scroll ================= */
  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ duration: 1.2, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  // in-page jumps: calm ease-in-out, duration grows with distance (short hop ~1s, across the page ~3.2s)
  const easeInOut = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const goTo = (y, offset = 0) => {
    const target = (typeof y === "number" ? y : y.getBoundingClientRect().top + scrollY) + (typeof y === "number" ? 0 : offset);
    const dist = Math.abs(target - scrollY), duration = Math.min(3.2, Math.max(1, .9 + dist / 4500));
    if (lenis) lenis.scrollTo(target, { duration, easing: easeInOut });
    else scrollTo({ top: target, behavior: "smooth" });
  };
  const lock = on => { document.body.classList.toggle("lock", on); lenis && (on ? lenis.stop() : lenis.start()); };

  /* ================= text splitting ================= */
  const words = (txt, inner = true) => txt.split(/(\s+)/).map(w => /^\s+$/.test(w) ? " " : w ? (inner ? `<span class="w"><span class="c">${w}</span></span>` : `<span class="w">${w}</span>`) : "").join("");
  $$(".sp").forEach(h => {
    h.innerHTML = [...h.childNodes].map(n => n.nodeType === 3 ? words(n.textContent) : `<${n.tagName.toLowerCase()}>${words(n.textContent)}</${n.tagName.toLowerCase()}>`).join("");
  });
  $$(".hl").forEach(l => {
    const t = l.firstChild; if (t.nodeType !== 3) return;
    const span = document.createElement("span"); span.className = "hl-t";
    span.innerHTML = t.textContent.trim().split("").map(ch => ch === " " ? "&nbsp;" : `<span class="c">${ch}</span>`).join("");
    l.replaceChild(span, t);
  });
  const drQ = $("#drQ"); if (drQ) drQ.innerHTML = words(drQ.textContent, false);

  const revealWords = (el, start = "top 82%", trigger = el) => gsap.from($$(".c", el), {
    yPercent: 115, rotate: 6, filter: "blur(8px)", duration: 1.2, stagger: .04, ease: "expo.out", clearProps: "filter",
    scrollTrigger: { trigger, start }
  });


  /* ================= buttons: letter roll + fill from the cursor's entry point ================= */
  const btLabel = (b, txt) => {
    let t = $(".bt-t", b);
    if (!t) { t = document.createElement("span"); t.className = "bt-t"; t.setAttribute("aria-hidden", "true"); b.prepend(t); }
    t.innerHTML = [...txt.trim()].map((ch, i) => `<span style="--i:${i}">${ch}</span>`).join("");
    if (!b.hasAttribute("aria-label") || b.dataset.autolabel) { b.setAttribute("aria-label", txt.trim()); b.dataset.autolabel = 1; }
  };
  $$(".bt, .hs-cta").forEach(b => {
    const texts = [...b.childNodes].filter(n => n.nodeType === 3);
    const txt = texts.map(n => n.textContent).join("").trim();
    if (!txt) return;
    texts.forEach(n => b.removeChild(n));
    btLabel(b, txt);
    const pos = e => { const r = b.getBoundingClientRect(); b.style.setProperty("--mx", e.clientX - r.left + "px"); b.style.setProperty("--my", e.clientY - r.top + "px"); b.style.setProperty("--d", Math.hypot(r.width, r.height) * 2.2 + "px"); };
    b.addEventListener("pointerenter", pos); b.addEventListener("pointerleave", pos);
  });

  /* ================= magnetic buttons ================= */
  if (fine && !reduce) $$(".mag").forEach(m => {
    const qx = gsap.quickTo(m, "x", { duration: .6, ease: "power3" }), qy = gsap.quickTo(m, "y", { duration: .6, ease: "power3" });
    m.addEventListener("pointermove", e => { const r = m.getBoundingClientRect(); qx((e.clientX - r.left - r.width / 2) * .3); qy((e.clientY - r.top - r.height / 2) * .4); });
    m.addEventListener("pointerleave", () => { gsap.to(m, { x: 0, y: 0, duration: 1, ease: "elastic.out(1,.4)" }); });
  });

  /* ================= header ================= */
  const hd = $("#hd"), fab = $(".fab"), fabAvoid = [$("#rc"), $(".fn"), $(".ft"), $(".ins-cta"), $(".sy-cta"), $(".pg-cta"), $(".tx-book"), $("#trInfo"), $(".cx-card")];
  let lastY = 0;
  const onScroll = () => {
    // inner pages sit on light backgrounds: their header is the dark variant from the first pixel
    const y = scrollY, heroEnd = PW.heroEnd ? PW.heroEnd() : (document.body.classList.contains("pg-body") ? -1 : 120);
    hd.classList.toggle("dark", y > heroEnd);
    hd.classList.toggle("solid", y > Math.max(30, heroEnd));
    if (!document.body.classList.contains("menu-open")) hd.classList.toggle("hide", y > lastY && y > 300 && !$("#dd").classList.contains("open"));
    // the floating Book button steps aside where a section already offers its own booking button
    const own = fabAvoid.some(el => { if (!el) return false; const r = el.getBoundingClientRect(); return r.top < innerHeight - 10 && r.bottom > innerHeight - 130; });
    fab && fab.classList.toggle("show", y > heroEnd && !own);
    lastY = y;
  };

  // dropdown
  const dd = $("#dd"), ddB = $(".dd-b");
  // items animate in only when the panel actually opens, and always end fully visible
  const setDD = o => {
    const was = dd.classList.contains("open");
    dd.classList.toggle("open", o); ddB.setAttribute("aria-expanded", o);
    if (o && !was && !reduce) gsap.fromTo(".dd-list a", { x: -16, opacity: 0 }, { x: 0, opacity: 1, stagger: .035, duration: .5, ease: "power3.out", overwrite: true });
  };
  let ddT;
  if (fine) { dd.addEventListener("mouseenter", () => { clearTimeout(ddT); setDD(true); }); dd.addEventListener("mouseleave", () => ddT = setTimeout(() => setDD(false), 180)); }
  // "Treatments" is a real link: mouse users go straight to the page (the panel opens on hover);
  // on touch the first tap opens the panel, a second tap follows the link
  ddB.addEventListener("click", e => { if (!fine && !dd.classList.contains("open")) { e.preventDefault(); setDD(true); } });
  document.addEventListener("click", e => { if (!dd.contains(e.target)) setDD(false); });
  dd.addEventListener("focusout", e => { if (!dd.contains(e.relatedTarget)) setDD(false); });

  // mobile menu
  const burger = $("#burger"), mm = $("#mm");
  const setMenu = o => {
    document.body.classList.toggle("menu-open", o); burger.setAttribute("aria-expanded", o); mm.setAttribute("aria-hidden", !o); lock(o);
    if (o) gsap.from(".mm > *", { y: 40, opacity: 0, stagger: .05, duration: .7, delay: .25, ease: "expo.out" });
  };
  burger.addEventListener("click", () => setMenu(!document.body.classList.contains("menu-open")));

  // in-page links
  document.addEventListener("click", e => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    const id = a.getAttribute("href"); if (id.length < 2) return;
    const t = $(id); if (!t) return;
    e.preventDefault(); setDD(false);
    if (document.body.classList.contains("menu-open")) setMenu(false);
    if (a.dataset.card != null && PW.goCard) return PW.goCard(+a.dataset.card);
    if (id === "#top") return goTo(0);
    goTo(t, id === "#pricing" || id === "#doctor" || id === "#treatments" ? -40 : 0);
  });

  addEventListener("scroll", onScroll, { passive: true });
  const countUp = (el, to, fmt, dur) => { const o = { v: 0 }; el.textContent = fmt(0); return gsap.to(o, { v: to, duration: dur, ease: "power2.out", onUpdate: () => el.textContent = fmt(o.v) }); };
  // shared toolkit for page scripts
  const PW = window.PW = { $, $$, reduce, fine, goTo, lock, revealWords, countUp, btLabel, words, onScroll, get lenis() { return lenis; } };
  onScroll();

  /* ================= BOOKING STUDIO ================= */
  const dw = $("#dw"), form = $("#dwF"), sEls = $$(".bk-s", form), err = $("#dwErr");
  const OPTS = [
    { n: "Checkup & cleaning", k: ["checkup & cleaning", "checkup", "cleaning"], img: "img/clinic-room.jpg", p: 99, d: "60 min · from $99" },
    { n: "Teeth whitening", k: ["teeth whitening", "whitening"], img: "img/t-whitening.jpg", p: 299, d: "90 min · from $299" },
    { n: "Dental implant", k: ["dental implant", "implant"], img: "img/t-implant.jpg", p: 1899, d: "Consult · from $1,899" },
    { n: "Clear aligners", k: ["clear aligners", "aligner"], img: "img/t-aligners.jpg", p: 2990, d: "Free 3D scan · from $2,990" },
    { n: "Porcelain veneers", k: ["porcelain veneer", "veneer"], img: "img/t-veneers.jpg", p: 950, d: "Per tooth · from $950" },
    { n: "Kids checkup", k: ["kids checkup", "kids", "child"], img: "img/t-kids.jpg", p: 79, d: "45 min · from $79" },
    { n: "Tooth-colored filling", k: ["tooth-colored filling", "filling"], img: "img/tooth-cut.jpg", p: 220, d: "Per tooth · from $220" },
    { n: "Toothache / emergency", k: ["toothache", "emergency"], img: "img/t-emergency.jpg", fb: "img/clinic-scan.jpg", urg: true, p: 0, d: "Same-day visits" },
    { n: "Not sure yet", k: ["not sure"], img: "img/t-consult.jpg", fb: "img/doctor.jpg", pos: "50% 35%", p: 0, d: "Free consult with Dr. Carter" }
  ];
  const optsEl = $("#bkOpts");
  // own photo first; until it exists fall back to a related site photo
  optsEl.innerHTML = OPTS.map((o, i) => `<button type="button" class="bk-o${o.urg ? " urg" : ""}" data-i="${i}" aria-pressed="false"><figure><img src="${o.img}" alt="" loading="lazy"${o.pos ? ` style="object-position:${o.pos}"` : ""}${o.fb ? ` onerror="this.onerror=null;this.src='${o.fb}'"` : ""}>${o.urg ? '<span class="urg-tag">Same day</span>' : ""}</figure><div><b>${o.n}</b><small>${o.d}</small></div><span class="ck2" aria-hidden="true"></span></button>`).join("");
  const optEls = $$(".bk-o", optsEl);
  const titles = ["What brings you in?", "Pick a day & time", "Almost done", "Your visit is booked"];
  // a short brand-coloured confetti burst on the confirmation step
  const confetti = () => {
    const cv = $("#bkConf"); if (!cv || reduce) return;
    const c = cv.getContext("2d"), d = Math.min(devicePixelRatio || 1, 2), W = cv.offsetWidth, H = cv.offsetHeight;
    cv.width = W * d; cv.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
    const cols = ["#D9F36A", "#6FA3DC", "#0F2340", "#3E77BC", "#ffffff"];
    const P = Array.from({ length: 130 }, () => ({ x: W * .5 + (Math.random() - .5) * 120, y: 80, vx: (Math.random() - .5) * 13, vy: -6 - Math.random() * 9, r: Math.random() * 6.3, vr: (Math.random() - .5) * .35, w: 6 + Math.random() * 6, h: 4 + Math.random() * 6, col: cols[Math.floor(Math.random() * cols.length)] }));
    let t = 0;
    const step = () => {
      t++; c.clearRect(0, 0, W, H);
      P.forEach(p => { p.vy += .28; p.vx *= .985; p.x += p.vx; p.y += p.vy; p.r += p.vr; c.save(); c.translate(p.x, p.y); c.rotate(p.r); c.globalAlpha = Math.max(0, 1 - t / 150); c.fillStyle = p.col; c.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.r * 2))); c.restore(); });
      if (t < 150) requestAnimationFrame(step); else c.clearRect(0, 0, W, H);
    };
    requestAnimationFrame(step);
  };
  const st = { step: 0, day: null, time: null }; let lastFocus;
  const bkMoney = v => "$" + v.toLocaleString("en-US");
  const picked = () => optEls.filter(o => o.classList.contains("on")).map(o => OPTS[+o.dataset.i]);
  const bkSteps = $$("#bkSteps li");
  const sum = () => {
    const ps = picked();
    $("#sumT").textContent = ps.length ? ps.map(o => o.n).join(", ") : "Not chosen yet";
    const tot = ps.reduce((t, o) => t + o.p, 0);
    $("#bkEst").textContent = tot ? bkMoney(tot) : "Free consult";
    $("#sumD").textContent = st.day && st.time ? `${st.day.short}, ${st.time}` : "Pick a slot";
    const nm = form.elements.name.value.trim();
    $("#sumP").textContent = nm || "Name and phone";
    $("#bkNote").textContent = st.step === 0 && tot ? `Estimated from ${bkMoney(tot)} · free to cancel` : "Free to cancel up to 24 hours before.";
  };
  optEls.forEach(o => o.addEventListener("click", () => {
    o.classList.toggle("on"); o.setAttribute("aria-pressed", o.classList.contains("on"));
    err.textContent = ""; sum();
    gsap.fromTo($(".ck2", o), { scale: .4 }, { scale: o.classList.contains("on") ? 1.1 : 1, duration: .5, ease: "back.out(3)" });
  }));

  // calendar: 14 open days from today (no Sundays), Saturday mornings only, past or too-soon times disabled
  const daysEl = $("#bkDays"), slotsEl = $("#bkSlots");
  const TIMES = [["Morning", ["8:00 AM", "9:30 AM", "11:00 AM"]], ["Afternoon", ["12:30 PM", "2:00 PM", "3:30 PM"]], ["Evening", ["5:00 PM", "6:15 PM"]]];
  const toDate = (day, t) => { const [hm, ap] = t.split(" "); let [h, m] = hm.split(":").map(Number); if (ap === "PM" && h !== 12) h += 12; if (ap === "AM" && h === 12) h = 0; const d = new Date(day); d.setHours(h, m, 0, 0); return d; };
  const fmtT = d => d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  const DAYS = [];
  (() => { const d = new Date(); d.setHours(0, 0, 0, 0); while (DAYS.length < 14) { if (d.getDay() !== 0) DAYS.push(new Date(d)); d.setDate(d.getDate() + 1); } })();
  const slotList = (day, extra) => {
    const soon = Date.now() + 90 * 60000, out = [];
    TIMES.forEach(([g, ts]) => {
      if (day.getDay() === 6 && g !== "Morning") return;
      let list = ts.slice();
      if (extra && extra.g === g && !list.includes(extra.t)) { list.push(extra.t); list.sort((x, y) => toDate(day, x) - toDate(day, y)); }
      out.push([g, list.map((t, n) => ({ t, off: toDate(day, t) < soon || (!(extra && extra.t === t) && (day.getDate() + n * 3 + g.length) % 5 === 0) }))]);
    });
    return out;
  };
  daysEl.innerHTML = DAYS.map((d, i) => {
    const free = slotList(d).reduce((n, [, l]) => n + l.filter(x => !x.off).length, 0);
    const total = slotList(d).reduce((n, [, l]) => n + l.length, 0);
    return `<button type="button" class="bk-day" data-i="${i}"${free ? "" : " disabled"}><small>${i === 0 ? "Today" : d.toLocaleDateString("en-US", { weekday: "short" })}</small><b>${d.getDate()}</b><em>${free ? free + " free" : "Full"}</em><i class="bk-av" style="--f:${free / total}"></i></button>`;
  }).join("");
  const dayEls = $$(".bk-day", daysEl);
  const setMonth = () => { const i = Math.round(daysEl.scrollLeft / (dayEls[0].offsetWidth + 8)); $("#bkMonth").textContent = DAYS[Math.min(DAYS.length - 1, i)].toLocaleDateString("en-US", { month: "long", year: "numeric" }); $("#bkPrevW").disabled = daysEl.scrollLeft < 4; $("#bkNextW").disabled = daysEl.scrollLeft + daysEl.clientWidth >= daysEl.scrollWidth - 4; };
  daysEl.addEventListener("scroll", setMonth, { passive: true });
  $("#bkPrevW").addEventListener("click", () => daysEl.scrollBy({ left: -daysEl.clientWidth, behavior: "smooth" }));
  $("#bkNextW").addEventListener("click", () => daysEl.scrollBy({ left: daysEl.clientWidth, behavior: "smooth" }));
  let firstFree = null;
  function pickDay(i, pre) {
    dayEls.forEach((x, k) => x.classList.toggle("on", k === i));
    const d = DAYS[i];
    st.day = { date: d, short: d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }), long: d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" }) };
    st.time = null;
    const extra = pre ? { t: pre, g: toDate(d, pre).getHours() < 12 ? "Morning" : toDate(d, pre).getHours() < 17 ? "Afternoon" : "Evening" } : null;
    let tagged = false;
    const ICON = { Morning: "☀", Afternoon: "◐", Evening: "☾" };
    slotsEl.innerHTML = slotList(d, extra).map(([g, l]) => `<div class="bk-sg"><h4><i>${ICON[g]}</i>${g}<span>${l.filter(x => !x.off).length} free</span></h4><div>${l.map(x => { const tag = !x.off && !tagged && i === firstFree; if (tag) tagged = true; return `<button type="button" class="bk-slot" data-t="${x.t}"${x.off ? " disabled" : ""}><b>${x.t}</b><small>${x.off ? "Booked" : "60 min"}</small>${tag ? '<span class="tag">Earliest</span>' : ""}</button>`; }).join("")}</div></div>`).join("") + `<div class="bk-pick" id="bkPick" hidden><img src="img/doctor.jpg" alt=""><p><small>Your visit</small><b id="bkPickT"></b></p><span>with Dr. Carter</span></div>`;
    $$(".bk-slot", slotsEl).forEach(b => b.addEventListener("click", () => pickTime(b)));
    gsap.from($$(".bk-slot", slotsEl), { y: 14, opacity: 0, stagger: .025, duration: .45, ease: "power3.out" });
    if (pre) { const b = $$(".bk-slot", slotsEl).find(x => x.dataset.t === pre); if (b) pickTime(b); }
    sum();
  }
  function pickTime(b) {
    $$(".bk-slot", slotsEl).forEach(x => x.classList.toggle("on", x === b)); st.time = b.dataset.t; err.textContent = ""; sum();
    const pk = $("#bkPick"); $("#bkPickT").textContent = `${st.day.long} · ${st.time}`;
    if (pk.hidden) { pk.hidden = false; gsap.fromTo(pk, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: .5, ease: "expo.out" }); }
  }
  dayEls.forEach((b, i) => b.addEventListener("click", () => pickDay(i)));
  // open on the first day with real choice (3+ free times), not a day with one slot left
  firstFree = dayEls.findIndex(b => parseInt($("em", b).textContent) >= 3);
  if (firstFree < 0) firstFree = dayEls.findIndex(b => !b.disabled);

  $("#bkIns").addEventListener("change", e => { $("#bkInsWrap").hidden = !e.target.checked; if (e.target.checked) { gsap.from("#bkInsWrap", { y: -10, opacity: 0, duration: .5, ease: "expo.out" }); selOpen(true); } else selOpen(false); });
  // custom insurance dropdown, mirrored into the hidden <select name="carrier">
  const sel = $("#bkInsWrap"), selB = $("#selB"), selOpts = $$("#selL li"), selV = $("#selV");
  const selOpen = on => { sel.classList.toggle("open", on); selB.setAttribute("aria-expanded", on); if (on) setTimeout(() => (selOpts.find(o => o.getAttribute("aria-selected") === "true") || selOpts[0]).focus({ preventScroll: true }), 120); };
  const selPick = o => {
    selOpts.forEach(x => x.setAttribute("aria-selected", x === o));
    form.elements.carrier.value = o ? o.dataset.v : "";
    selV.textContent = o ? o.dataset.v : "Choose your provider"; sel.classList.toggle("has", !!o);
    selB.classList.toggle("bad", false); err.textContent = "";
    if (o) { selOpen(false); selB.focus({ preventScroll: true }); gsap.fromTo(selV, { y: 8, opacity: 0 }, { y: 0, opacity: 1, duration: .4, ease: "expo.out" }); }
  };
  selB.addEventListener("click", () => selOpen(!sel.classList.contains("open")));
  selOpts.forEach((o, k) => {
    o.addEventListener("click", () => selPick(o));
    o.addEventListener("keydown", e => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); selPick(o); }
      else if (e.key === "ArrowDown" || e.key === "ArrowRight") { e.preventDefault(); selOpts[(k + 1) % selOpts.length].focus(); }
      else if (e.key === "ArrowUp" || e.key === "ArrowLeft") { e.preventDefault(); selOpts[(k - 1 + selOpts.length) % selOpts.length].focus(); }
      else if (e.key === "Escape") { e.stopPropagation(); selOpen(false); selB.focus(); }
    });
  });

  const show = i => {
    const prevStep = st.step; st.step = i;
    sEls.forEach((s, k) => s.classList.toggle("on", k === i));
    dw.classList.toggle("fin", i === 3);
    $("#dwNav").classList.toggle("back", i > 0 && i < 3);
    $("#bkK").textContent = i < 3 ? `Step ${i + 1} of 3` : "Confirmed";
    $("#bkT").textContent = titles[i];
    $("#bkBar").style.width = Math.min(3, i + 1) / 3 * 100 + "%";
    bkSteps.forEach((li, k) => { li.classList.toggle("on", k === i); li.classList.toggle("done", k < i); });
    btLabel($("#dwNext"), i === 2 ? "Confirm booking" : "Continue");
    err.textContent = ""; sum();
    form.scrollTop = 0;
    if (prevStep !== i) gsap.fromTo(sEls[i].children, { x: 40 * (i >= prevStep ? 1 : -1), opacity: 0 }, { x: 0, opacity: 1, stagger: .05, duration: .6, ease: "expo.out" });
    if (i === 1) setMonth();
  };
  const reset = () => {
    form.reset(); $("#bkInsWrap").hidden = true; selPick(null); selOpen(false);
    optEls.forEach(o => { o.classList.remove("on"); o.setAttribute("aria-pressed", "false"); });
    $$(".ff .bad", form).forEach(x => x.classList.toggle("bad", false));
    pickDay(firstFree); daysEl.scrollLeft = 0;
  };
  // preselect: each requested name picks the option whose keyword matches longest ("Kids checkup" -> Kids, not Checkup)
  const preselect = pre => pre.split("|").forEach(w => {
    w = w.toLowerCase().trim(); let best = -1, len = 0;
    OPTS.forEach((o, i) => o.k.forEach(k => { if (w.includes(k) && k.length > len) { len = k.length; best = i; } }));
    if (best >= 0) { optEls[best].classList.add("on"); optEls[best].setAttribute("aria-pressed", "true"); }
  });
  const openDw = (pre, slotISO) => {
    lastFocus = document.activeElement;
    reset();
    if (pre) preselect(pre);
    if (slotISO) {
      const d = new Date(slotISO), dd = new Date(d); dd.setHours(0, 0, 0, 0);
      const i = DAYS.findIndex(x => +x === +dd);
      if (i >= 0) { pickDay(i, fmtT(d)); requestAnimationFrame(() => dayEls[i].scrollIntoView({ block: "nearest", inline: "start" })); }
    }
    show(0); dw.classList.add("open"); dw.setAttribute("aria-hidden", "false"); lock(true);
    setTimeout(() => (optEls.find(o => o.classList.contains("on")) || optEls[0]).focus({ preventScroll: true }), 450);
  };
  const closeDw = () => { if (!dw.classList.contains("open")) return; dw.classList.remove("open", "fin"); dw.setAttribute("aria-hidden", "true"); lock(false); lastFocus?.focus?.({ preventScroll: true }); };
  $("#dwBack").addEventListener("click", () => show(st.step - 1));
  form.addEventListener("submit", e => {
    e.preventDefault();
    if (st.step === 0) { if (!picked().length) { err.textContent = "Choose at least one option to continue."; gsap.fromTo(optsEl, { x: -8 }, { x: 0, duration: .5, ease: "elastic.out(1,.3)" }); return; } return show(1); }
    if (st.step === 1) { if (!st.time) { err.textContent = "Pick a time that works for you."; return; } return show(2); }
    if (st.step === 2) {
      const f = form.elements, bad = [];
      if (f.name.value.trim().length < 2) bad.push(f.name);
      if (f.phone.value.replace(/\D/g, "").length < 10) bad.push(f.phone);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.value.trim())) bad.push(f.email);
      if (f.ins.checked && !f.carrier.value) bad.push(f.carrier);
      [f.name, f.phone, f.email].forEach(x => x.classList.toggle("bad", bad.includes(x)));
      selB.classList.toggle("bad", bad.includes(f.carrier));
      if (bad.length) { err.textContent = bad.length === 1 && bad[0] === f.carrier ? "Choose your insurance provider." : "Please check the highlighted fields."; (bad[0] === f.carrier ? selB : bad[0]).focus(); if (bad[0] === f.carrier) selOpen(true); return; }
      const btn = $("#dwNext"); btn.disabled = true; btLabel(btn, "Booking…");
      setTimeout(() => {
        btn.disabled = false;
        $("#bkPh").textContent = f.phone.value.trim();
        $("#tkT").textContent = picked().map(o => o.n).join(", ");
        const d = st.day.date, first = f.name.value.trim().split(/\s+/)[0];
        $("#tkDow").textContent = d.toLocaleDateString("en-US", { weekday: "long" });
        $("#tkDay").textContent = d.getDate();
        $("#tkMon").textContent = d.toLocaleDateString("en-US", { month: "long" });
        $("#tkTime").textContent = st.time;
        $("#bkRef").textContent = "PW-" + String(Math.floor(1000 + Math.random() * 9000));
        $("#bkHi").textContent = `See you ${d.toLocaleDateString("en-US", { weekday: "long" })}, ${first}!`;
        show(3);
        gsap.fromTo(".bk-ticket", { y: 40, rotationX: -40, transformPerspective: 900, opacity: 0 }, { x: 0, y: 0, rotationX: 0, opacity: 1, duration: 1.1, ease: "expo.out", delay: .2, overwrite: true });
        gsap.fromTo(".tk-stub > *", { y: 16, opacity: 0 }, { y: 0, opacity: 1, stagger: .07, duration: .7, ease: "expo.out", delay: .55 });
        confetti();
      }, 900);
    }
  });
  form.addEventListener("input", e => { e.target.classList.toggle("bad", false); if (e.target.name === "name") sum(); });
  // calendar file for the booked visit (60 min)
  $("#bkIcs").addEventListener("click", () => {
    const s0 = toDate(st.day.date, st.time), s1 = new Date(s0.getTime() + 60 * 60000);
    const f = d => `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}T${String(d.getHours()).padStart(2, "0")}${String(d.getMinutes()).padStart(2, "0")}00`;
    const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Pearlwell Dental//Booking//EN", "BEGIN:VEVENT", `UID:${Date.now()}@pearlwell`, `DTSTAMP:${f(new Date())}`, `DTSTART:${f(s0)}`, `DTEND:${f(s1)}`, `SUMMARY:Pearlwell Dental: ${$("#tkT").textContent}`, "LOCATION:1840 Harbor View Dr, San Diego, CA", "DESCRIPTION:With Dr. Emily Carter. Call (619) 555-0142 to reschedule.", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" })), link = document.createElement("a");
    link.href = url; link.download = "pearlwell-visit.ics"; document.body.appendChild(link); link.click(); link.parentNode.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-book]");
    if (b) { e.preventDefault(); if (document.body.classList.contains("menu-open")) setMenu(false); openDw(b.dataset.book, b.dataset.slot); return; }
    if (e.target.closest("[data-dw-close]")) closeDw();
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") { closeDw(); setDD(false); if (document.body.classList.contains("menu-open")) setMenu(false); }
    if (e.key === "Tab" && dw.classList.contains("open")) {
      const f = $$("button,input,select,textarea,a[href]", $(".bk-p")).filter(x => !x.disabled && x.offsetParent);
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f.at(-1).focus(); }
      else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus(); }
    }
  });

  /* ================= phone & email links: real tel:/mailto:, plus a desktop fallback ================= */
  // phones dial straight away; on a computer with no calling app nothing visible happens,
  // so also copy the number/address and say so
  const toast = document.createElement("div"); toast.className = "toast"; toast.setAttribute("role", "status"); document.body.appendChild(toast);
  let toastT;
  const say = html => { toast.innerHTML = html; toast.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => toast.classList.remove("show"), 4200); };
  document.addEventListener("click", e => {
    const a = e.target.closest('a[href^="tel:"], a[href^="mailto:"]'); if (!a) return;
    const tel = a.href.startsWith("tel:"), val = tel ? "(619) 555-0142" : a.href.slice(7).split("?")[0];
    if (!fine) return; // touch devices hand off to the dialer / mail app directly
    navigator.clipboard?.writeText(val).catch(() => {});
    say(tel ? `<b>Calling ${val}…</b><span>If no calling app opened, the number is copied. Paste it into your phone.</span>`
            : `<b>Opening your email app…</b><span>Address copied too: ${val}</span>`);
  });

  /* ================= kicks / misc reveals ================= */
  $$(".kick:not(.hero-k)").forEach(k => gsap.fromTo(k, { clipPath: "inset(0% 100% 0% 0%)", x: -16 }, { clipPath: "inset(0% 0% 0% 0%)", x: 0, duration: 1.3, ease: "expo.inOut", clearProps: "clipPath", scrollTrigger: { trigger: k, start: "top 90%" } }));
  gsap.from(".rv-cta .bt", { scale: .6, opacity: 0, duration: 1, ease: "back.out(1.7)", scrollTrigger: { trigger: ".rv-cta", start: "top 95%" } });

  /* ================= active nav ================= */
  $$(".hd-nav a.hd-a").forEach(a => {
    const s = $(a.getAttribute("href")); if (!s) return;
    ScrollTrigger.create({ trigger: s, start: "top 50%", end: "bottom 50%", onToggle: x => a.classList.toggle("on", x.isActive) });
  });

  addEventListener("load", () => {
    scrollTo(0, 0); lenis && lenis.scrollTo(0, { immediate: true }); ScrollTrigger.refresh();
    const t = startHash && document.querySelector(startHash);
    if (t) requestAnimationFrame(() => { const y = t.getBoundingClientRect().top + scrollY - (["#pricing", "#doctor", "#treatments"].includes(startHash) ? 40 : 0); lenis ? lenis.scrollTo(y, { immediate: true }) : scrollTo(0, y); });
  });
})();
