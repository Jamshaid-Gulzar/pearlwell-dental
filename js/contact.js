/* Pearlwell Dental: contact page. Live open/closed status, hours with today highlighted, fill-in-the-blanks message form with an on-page thank-you. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const L = window.PW_LINK || (k => k);
  // Mon–Fri 7–7, Sat 8–2, Sun closed (index = Date.getDay())
  const HRS = [null, [7, 19], [7, 19], [7, 19], [7, 19], [7, 19], [8, 14]];
  const DAY = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const fmt = h => (h % 12 || 12) + (h < 12 ? " AM" : " PM");
  const now = new Date(), d = now.getDay(), h = now.getHours() + now.getMinutes() / 60, today = HRS[d];
  const open = today && h >= today[0] && h < today[1];
  let msg;
  if (open) msg = `Open now · closes ${fmt(today[1])}`;
  else {
    let k = 0, nd; do { k++; nd = (d + k) % 7; } while (!HRS[nd] && k < 7);
    const sameDay = today && h < today[0];
    msg = sameDay ? `Closed now · opens today at ${fmt(today[0])}` : `Closed now · opens ${k === 1 ? "tomorrow" : DAY[nd]} at ${fmt(HRS[nd][0])}`;
  }
  $("#ctLive").classList.toggle("open", !!open); $("#ctLive span").textContent = msg;
  $("#ctHours").innerHTML = [1, 2, 3, 4, 5, 6, 0].map(i => `<li class="${i === d ? "today" : ""}"><span>${DAY[i]}${i === d ? "<em>Today</em>" : ""}</span><b>${HRS[i] ? fmt(HRS[i][0]) + " – " + fmt(HRS[i][1]) : "Closed"}</b></li>`).join("");

  document.addEventListener("DOMContentLoaded", () => {
    const { reduce, revealWords } = window.PW;
    const F = $("#ctF"), done = $("#cxDone");
    let topic = "a treatment";
    $$(".cx-topics button").forEach(b => b.addEventListener("click", () => {
      topic = b.textContent;
      $$(".cx-topics button").forEach(x => { x.classList.toggle("on", x === b); x.setAttribute("aria-checked", x === b); });
      if (!reduce) gsap.fromTo(b, { scale: .88 }, { scale: 1, duration: .6, ease: "back.out(3)" });
    }));
    // inline inputs grow with what is typed
    // browsers without field-sizing: grow with the text
    if (!CSS.supports("field-sizing", "content")) $$(".cx-in input").forEach(i => { const fit = () => i.size = Math.max(i.placeholder.length - 2, i.value.length + 1); fit(); i.addEventListener("input", fit); });
    F.addEventListener("submit", e => {
      e.preventDefault();
      const f = F.elements, bad = [];
      if (f.name.value.trim().length < 2) bad.push(f.name);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.value.trim())) bad.push(f.email);
      if (f.msg.value.trim().length < 5) bad.push(f.msg);
      [f.name, f.email, f.msg].forEach(x => x.classList.toggle("bad", bad.includes(x)));
      if (bad.length) {
        $("#ctErr").textContent = "Just fill in the highlighted bits and you're done.";
        bad[0].focus();
        if (!reduce) gsap.fromTo("#cxCard", { x: -8 }, { x: 0, duration: .6, ease: "elastic.out(1,.3)" });
        return;
      }
      $("#ctErr").textContent = "";
      const name = f.name.value.trim(), phone = f.phone.value.trim();
      const btn = $(".cx-send .bt", F); btn.disabled = true;
      // portfolio build: no form backend yet, so the message is kept on the page and the thank-you shows.
      // To deliver it for real, POST { topic, name, email, phone, msg } to a form service here.
      const sentTo = phone ? `${f.email.value.trim()} or ${phone}` : f.email.value.trim();
      $("#cxTo").textContent = sentTo;
      $("#cxName").textContent = ", " + name.split(" ")[0];
      btn.disabled = false; F.hidden = true; done.hidden = false;
      if (!reduce) gsap.timeline()
        .from(done.children, { y: 24, opacity: 0, stagger: .08, duration: .8, ease: "expo.out" })
        .fromTo("#cxDone path", { strokeDashoffset: 60 }, { strokeDashoffset: 0, duration: .7, ease: "power2.out" }, .2);
    });
    $("#cxAgain").addEventListener("click", () => { F.reset(); $$(".cx-in input").forEach(i => i.dispatchEvent(new Event("input"))); done.hidden = true; F.hidden = false; });
    F.addEventListener("input", e => e.target.classList.remove("bad"));
    revealWords($(".cx-h"), "top 95%");
    if (!reduce) {
      gsap.timeline({ defaults: { ease: "expo.out" } })
        .from(".ct-live, .cx-lead", { y: 20, opacity: 0, stagger: .08, duration: 1 }, .4)
        .from(".cx-r", { x: -40, opacity: 0, stagger: .08, duration: 1 }, .5)
        .fromTo(".cx-card", { clipPath: "inset(12% 10% 12% 10% round 80px)", opacity: 0 }, { clipPath: "inset(0% 0% 0% 0% round 34px)", opacity: 1, duration: 1.4, ease: "expo.inOut", clearProps: "clipPath" }, .2)
        .from(".cx-who, .cx-letter, .cx-msg, .cx-send", { y: 24, opacity: 0, stagger: .08, duration: .9 }, .9);
      gsap.fromTo(".cx-map .ct-frame", { clipPath: "inset(10% 8% 10% 8% round 120px)" }, { clipPath: "inset(0% 0% 0% 0% round 32px)", ease: "none", scrollTrigger: { trigger: ".cx-map", start: "top bottom", end: "top 40%", scrub: true } });
      gsap.from("#ctHours li", { x: 30, opacity: 0, stagger: .05, duration: .8, ease: "expo.out", scrollTrigger: { trigger: ".cx-hours", start: "top 85%" } });
      gsap.from(".cx-notes p", { y: 30, opacity: 0, stagger: .08, duration: .9, ease: "expo.out", scrollTrigger: { trigger: ".cx-notes", start: "top 90%" } });
    }
  });
})();
