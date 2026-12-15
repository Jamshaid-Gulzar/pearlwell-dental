/* Pearlwell Dental: gallery page. Photos sit on a slowly spinning 3D globe:
   drag to spin, hover a photo to make it float forward, click to open it in the pop-up viewer. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const L = window.PW_LINK || (k => k);
  const ITEMS = [
    { img: "img/clinic-room.jpg", cat: "Clinic", t: "A daylight treatment room" },
    { img: "img/team-james.jpg", cat: "Team", t: "Dr. James Park, associate dentist" },
    { img: "img/t-veneers.jpg", cat: "Treatments", t: "Hand-finished porcelain veneers" },
    { img: "img/doctor.jpg", cat: "Team", t: "Dr. Emily Carter, founder" },
    { img: "img/t-kids.jpg", cat: "Clinic", t: "The kids' corner" },
    { img: "img/team-sofia.jpg", cat: "Team", t: "Sofia Ramirez, hygienist" },
    { img: "img/t-whitening.jpg", cat: "Treatments", t: "LED whitening" },
    { img: "img/t-implant.jpg", cat: "Treatments", t: "An implant and its crown" },
    { img: "img/patient.jpg", cat: "Patients", t: "Feeling brand new" },
    { img: "img/story-4.jpg", cat: "Patients", t: "Walking out smiling" },
    { img: "img/story-3.jpg", cat: "Patients", t: "A relaxed checkup" },
    { img: "img/team-nina.jpg", cat: "Team", t: "Nina Patel, patient coordinator" },
    { img: "img/t-aligners.jpg", cat: "Treatments", t: "Clear aligners" },
    { img: "img/tooth-cut.jpg", cat: "Treatments", t: "Inside a tooth, on the ceiling screen" },
    { img: "img/clinic-scan.jpg", cat: "Clinic", t: "A two-minute 3D scan" },
    { img: "img/t-consult.jpg", cat: "Clinic", t: "The consult room" },
    { img: "img/cta.jpg", cat: "Treatments", t: "Electric brush, healthy habits" },
    { img: "img/hero-tooth.jpg", cat: "Treatments", t: "Our care, close up" }
  ];
  const cats = ["All", "Clinic", "Team", "Treatments", "Patients"];
  $("#gxChips").innerHTML = cats.map((c, k) => `<button type="button" role="tab" class="${k ? "" : "on"}" aria-selected="${!k}" data-cat="${c}">${c}</button>`).join("");
  $("#gxGlobe").innerHTML = `<i class="gx-rays" aria-hidden="true"></i><i class="gx-halo" aria-hidden="true"></i>` + ITEMS.map((it, i) => `
    <button type="button" class="gb-it" data-i="${i}" data-cat="${it.cat}" aria-label="Open photo: ${it.t}">
      <img src="${it.img}" alt="" loading="lazy" draggable="false" onerror="phx(this)">
      <span class="gb-t"><small>${it.cat}</small>${it.t}</span>
    </button>`).join("");
  $("#gxNP").textContent = ITEMS.length;
  $("#gxContact").href = L("contact");

  document.addEventListener("DOMContentLoaded", () => {
    const { reduce, fine, revealWords, lock } = window.PW;
    const globe = $("#gxGlobe"), tiles = $$(".gb-it", globe), N = tiles.length, rays = $(".gx-rays", globe), halo = $(".gx-halo", globe);
    // even spread of points on a sphere (Fibonacci / golden-angle spiral)
    const PTS = tiles.map((_, i) => {
      const y = 1 - (i + .5) / N * 2, r = Math.sqrt(1 - y * y), a = i * Math.PI * (3 - Math.sqrt(5));
      return [Math.cos(a) * r, y, Math.sin(a) * r];
    });
    const lift = tiles.map(() => 0);                  // 0..1, how far each photo has floated forward
    let rotY = 0, rotX = -.18, vY = reduce ? 0 : .0022, vX = 0, R = 260, tw = 150;
    let hover = -1, drag = false, moved = false, px = 0, py = 0, run = true;
    const AUTO = reduce ? 0 : .0022;

    const size = () => {
      const b = globe.getBoundingClientRect();
      R = Math.min(b.width, b.height) * (b.width < 600 ? .34 : .36);
      tw = Math.max(80, Math.min(156, R * .44));
      globe.style.setProperty("--gr", (R * 2.25).toFixed(0) + "px");
      globe.style.setProperty("--tw", tw + "px");
    };
    size(); addEventListener("resize", size);

    const frame = () => {
      if (run) {
        if (!drag) { vY += ((hover < 0 ? AUTO : 0) - vY) * .04; vX *= .94; rotX += (-.18 - rotX) * .02; }
        rotY += vY; rotX = Math.max(-.9, Math.min(.9, rotX + vX));
        // light rays turn with the globe and flare up with spin speed
        const spd = Math.min(1, Math.abs(vY) * 45);
        rays.style.transform = `translate(-50%,-50%) rotate(${(rotY * 57.3 * .6).toFixed(2)}deg) scale(${(1 + spd * .12).toFixed(3)})`;
        rays.style.opacity = (.5 + spd * .5).toFixed(2);
        halo.style.opacity = (.25 + spd * .5).toFixed(2);
        const cy = Math.cos(rotY), sy = Math.sin(rotY), cx = Math.cos(rotX), sx = Math.sin(rotX), F = R * 3.4;
        tiles.forEach((el, i) => {
          const [x0, y0, z0] = PTS[i];
          const x1 = x0 * cy + z0 * sy, z1 = -x0 * sy + z0 * cy;      // spin around Y
          const y2 = y0 * cx - z1 * sx, z2 = y0 * sx + z1 * cx;      // tilt around X
          lift[i] += ((i === hover ? 1 : 0) - lift[i]) * .14;
          const z = z2 * R + lift[i] * R * .55, s = F / (F - z);
          const X = x1 * R * s, Y = y2 * R * s - lift[i] * 14;
          const front = (z2 + 1) / 2;                                   // 0 = back, 1 = front
          el.style.transform = `translate3d(${X.toFixed(1)}px,${Y.toFixed(1)}px,0) scale(${(s * (.62 + front * .38) * (1 + lift[i] * .45)).toFixed(3)})`;
          el.style.zIndex = Math.round(1000 + z + lift[i] * 1000);
          el.style.setProperty("--o", (.28 + front * .72).toFixed(2));
          el.style.setProperty("--b", ((1 - front) * 3).toFixed(1) + "px");
          el.classList.toggle("back", front < .32);
        });
      }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
    // stop work while the globe is off screen
    new IntersectionObserver(([e]) => { run = e.isIntersecting; }).observe(globe);

    // drag to spin (mouse or touch); a press without movement is a click
    globe.addEventListener("pointerdown", e => { drag = true; moved = false; px = e.clientX; py = e.clientY; vY = vX = 0; globe.classList.add("grab"); });
    addEventListener("pointermove", e => {
      if (!drag) return;
      const dx = e.clientX - px, dy = e.clientY - py;
      if (Math.abs(dx) + Math.abs(dy) > 4) moved = true;
      vY = dx * .005; vX = -dy * .003; rotY += vY; rotX = Math.max(-.9, Math.min(.9, rotX + vX));
      px = e.clientX; py = e.clientY;
    });
    addEventListener("pointerup", () => { if (drag) { drag = false; globe.classList.remove("grab"); vX = 0; } });

    tiles.forEach((el, i) => {
      if (fine) {
        el.addEventListener("pointerenter", () => { if (!drag && !el.classList.contains("back")) { hover = i; el.classList.add("hov"); } });
        el.addEventListener("pointerleave", () => { if (hover === i) hover = -1; el.classList.remove("hov"); });
      }
      el.addEventListener("focus", () => { if (el.matches(":focus-visible")) { hover = i; el.classList.add("hov"); } });
      el.addEventListener("blur", () => { if (hover === i) hover = -1; el.classList.remove("hov"); });
      el.addEventListener("click", e => { if (moved) { e.preventDefault(); return; } open(i); });
    });

    // filter: matching photos stay bright, the rest fade back
    $$("#gxChips button").forEach(b => b.addEventListener("click", () => {
      $$("#gxChips button").forEach(z => { z.classList.toggle("on", z === b); z.setAttribute("aria-selected", z === b); });
      tiles.forEach(t => t.classList.toggle("dim", b.dataset.cat !== "All" && t.dataset.cat !== b.dataset.cat));
      if (!reduce) vY = .03;                         // a little spin to show the selection
    }));

    /* pop-up viewer */
    const lb = $("#gxLb"), stage = $("#gxStage"), cap = $("#gxCap");
    let list = [], cur = 0, last = null;
    const show = (k, dir = 0) => {
      cur = (k + list.length) % list.length;
      const it = ITEMS[list[cur]];
      stage.innerHTML = `<img src="${it.img}" alt="${it.t}">`;
      cap.innerHTML = `<b>${it.t}</b><span>${cur + 1} / ${list.length}</span>`;
      if (!reduce) gsap.fromTo(stage, { x: 40 * dir, opacity: 0, scale: dir ? 1 : .9 }, { x: 0, opacity: 1, scale: 1, duration: .6, ease: "expo.out" });
    };
    function open(i) {
      last = document.activeElement;
      list = tiles.filter(t => !t.classList.contains("dim")).map(t => +t.dataset.i);
      if (!list.includes(i)) list = tiles.map(t => +t.dataset.i);
      lb.hidden = false; lock && lock(true); run = false;
      show(list.indexOf(i));
      if (!reduce) gsap.fromTo(lb, { opacity: 0 }, { opacity: 1, duration: .35 });
      $("#gxX").focus();
    }
    const close = () => {
      stage.innerHTML = ""; lb.hidden = true; lock && lock(false);
      hover = -1; tiles.forEach(t => t.classList.remove("hov"));
      last && last.focus({ preventScroll: true });
      run = true; if (!reduce) vY = .02;              // ease back into the spin
    };
    $("#gxX").addEventListener("click", close);
    $("#gxPrev").addEventListener("click", () => show(cur - 1, -1));
    $("#gxNext").addEventListener("click", () => show(cur + 1, 1));
    lb.addEventListener("click", e => { if (e.target === lb) close(); });
    addEventListener("keydown", e => {
      if (lb.hidden) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") show(cur - 1, -1);
      if (e.key === "ArrowRight") show(cur + 1, 1);
    });
    let tx = 0;
    stage.addEventListener("touchstart", e => { tx = e.touches[0].clientX; }, { passive: true });
    stage.addEventListener("touchend", e => { const d = e.changedTouches[0].clientX - tx; if (Math.abs(d) > 50) d < 0 ? show(cur + 1, 1) : show(cur - 1, -1); });

    revealWords($(".gx-h"), "top 95%"); revealWords($(".gx-wall .h2")); revealWords($(".gl-cta .h2"));
    if (!reduce) {
      gsap.timeline({ defaults: { ease: "expo.out" } })
        .from(".gx-p, .gx-count", { y: 30, opacity: 0, stagger: .08, duration: 1.1 }, .3)
        .fromTo(".gx-feat", { clipPath: "inset(14% 12% 14% 12% round 140px)" }, { clipPath: "inset(0% 0% 0% 0% round 34px)", duration: 1.6, ease: "expo.inOut" }, .1)
        .from(".gx-feat-t", { y: 20, opacity: 0, duration: .9 }, 1);
      // the globe opens up from a point when it scrolls into view
      gsap.from(globe, { scale: .3, opacity: 0, duration: 1.8, ease: "expo.out", scrollTrigger: { trigger: globe, start: "top 80%" }, onStart: () => { vY = .06; } });
      gsap.fromTo(".gl-cta-in", { clipPath: "inset(10% 6% 10% 6% round 100px)" }, { clipPath: "inset(0% 0% 0% 0% round 32px)", ease: "none", scrollTrigger: { trigger: ".gl-cta", start: "top bottom", end: "top 45%", scrub: true } });
    }
  });
})();
