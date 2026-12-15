/* Pearlwell Dental: shared page frame (header, mobile menu, footer, floating Book, booking studio).
   One source for every page; runs before core.js. */
(() => {
  const file = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  const isHome = file === "" || file === "index.html";
  // pages that exist; anything else falls back to the matching home-page section so no link is ever dead
  const BUILT = new Set(window.PW_BUILT || ["treatment", "results", "gallery", "about", "contact"]);
  const PAGE = { treatments: "treatments.html", results: "gallery.html", gallery: "media.html", pricing: "pricing.html", about: "about.html", contact: "contact.html", emergency: "emergency.html" };
  const ANCHOR = { treatments: "treatments", results: "results", gallery: "results", pricing: "pricing", about: "doctor", contact: "book", emergency: "story" };
  const link = k => BUILT.has(k) ? PAGE[k] : (isHome ? "#" : "index.html#") + ANCHOR[k];
  const T = [["checkup", "Checkups &amp; cleaning"], ["whitening", "Teeth whitening"], ["implants", "Dental implants"], ["aligners", "Clear aligners"], ["veneers", "Porcelain veneers"], ["kids", "Kids dentistry"]];
  const tLink = slug => BUILT.has("treatment") ? `treatment.html?t=${slug}` : (isHome ? "#treatments" : "index.html#treatments");
  const on = k => (PAGE[k] === file || (k === "treatments" && file === "treatment.html")) ? " on" : "";
  const LOGO = `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M9.5 9.5c2-1.6 4.2-.8 6.5.2 2.3-1 4.5-1.8 6.5-.2 2.2 1.8 1.4 6-.2 9-1 1.9-1.1 5-2.6 5-1.7 0-1.6-4.3-3.7-4.3s-2 4.3-3.7 4.3c-1.5 0-1.6-3.1-2.6-5-1.6-3-2.4-7.2-.2-9z"/></svg>`;

  const header = `
<header class="hd" id="hd">
  <a class="logo" href="${isHome ? "#top" : "index.html"}" aria-label="Pearlwell Dental home">${LOGO}Pearlwell</a>
  <nav class="hd-nav" aria-label="Main">
    <div class="dd" id="dd">
      <a class="hd-a dd-b${on("treatments")}" href="${link("treatments")}" aria-expanded="false" aria-controls="ddPanel">Treatments<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 4.5l3 3 3-3"/></svg></a>
      <div class="dd-p" id="ddPanel">
        <div class="dd-list">
          ${T.map(([s, n], i) => `<a href="${tLink(s)}"${BUILT.has("treatment") ? "" : ` data-card="${i}"`}><span class="dd-n">0${i + 1}</span>${n}</a>`).join("")}
        </div>
        <div class="dd-side">
          <p>Not sure what you need?</p>
          <a href="${link("pricing")}" class="dd-link">Estimate your cost →</a>
        </div>
      </div>
    </div>
    <a class="hd-a${on("about")}" href="${link("about")}">About</a>
    <a class="hd-a${on("results")}" href="${link("results")}">Results</a>
    <a class="hd-a${on("gallery")}" href="${link("gallery")}">Gallery</a>
    <a class="hd-a${on("contact")}" href="${link("contact")}">Contact</a>
  </nav>
  <div class="hd-r">
    <a class="hd-tel" href="tel:+16195550142">(619) 555-0142</a>
    <button class="bt bt-lime mag" data-book>Book a visit</button>
    <button class="burger" id="burger" aria-label="Menu" aria-expanded="false"><i></i><i></i></button>
  </div>
</header>
<div class="mm" id="mm" aria-hidden="true">
  <details class="mm-dd"><summary>Treatments</summary>
    ${T.map(([s, n], i) => `<a href="${tLink(s)}"${BUILT.has("treatment") ? "" : ` data-card="${i}"`}>${n}</a>`).join("")}
  </details>
  <a href="${link("about")}">About</a><a href="${link("results")}">Results</a><a href="${link("gallery")}">Gallery</a><a href="${link("contact")}">Contact</a>
  <div class="mm-b"><button class="bt bt-lime" data-book>Book a visit</button><a class="bt bt-line-w" href="tel:+16195550142">Call (619) 555-0142</a></div>
</div>`;

  const footer = `
<footer class="ft">
  <div class="wrap ft-in">
    <a class="logo" href="${isHome ? "#top" : "index.html"}">${LOGO}Pearlwell</a>
    <nav class="ft-nav"><a href="${link("treatments")}">Treatments</a><a href="${link("about")}">About</a><a href="${link("results")}">Results</a><a href="${link("gallery")}">Gallery</a><a href="${link("contact")}">Contact</a></nav>
    <span class="ft-c">© 2026 Pearlwell Dental · <a href="mailto:hello@pearlwelldental.com">hello@pearlwelldental.com</a> · <a href="tel:+16195550142">(619) 555-0142</a></span>
  </div>
</footer>
<button class="fab" data-book aria-label="Book a visit">Book</button>
<!-- Booking studio -->
<div class="bk" id="dw" aria-hidden="true">
  <div class="bk-bg" data-dw-close></div>
  <div class="bk-p" role="dialog" aria-modal="true" aria-labelledby="bkT">
    <aside class="bk-side" data-lenis-prevent>
      <p class="bk-brand"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M9.5 9.5c2-1.6 4.2-.8 6.5.2 2.3-1 4.5-1.8 6.5-.2 2.2 1.8 1.4 6-.2 9-1 1.9-1.1 5-2.6 5-1.7 0-1.6-4.3-3.7-4.3s-2 4.3-3.7 4.3c-1.5 0-1.6-3.1-2.6-5-1.6-3-2.4-7.2-.2-9z"/></svg>Book a visit</p>
      <ol class="bk-steps" id="bkSteps">
        <li class="on"><i>1</i><div><b>Treatment</b><span id="sumT">Not chosen yet</span></div></li>
        <li><i>2</i><div><b>Date &amp; time</b><span id="sumD">Pick a slot</span></div></li>
        <li><i>3</i><div><b>Your details</b><span id="sumP">Name and phone</span></div></li>
      </ol>
      <div class="bk-est"><small>Estimated from</small><b id="bkEst">Free consult</b><span>Your exact price is confirmed before we start.</span></div>
      <div class="bk-doc"><img src="img/doctor.jpg" alt=""><div><b>Dr. Emily Carter</b><span>will see you personally</span></div></div>
      <p class="bk-call">Prefer to talk? <a href="tel:+16195550142">(619) 555-0142</a></p>
    </aside>
    <section class="bk-main">
      <header class="bk-top">
        <div><span class="bk-k" id="bkK">Step 1 of 3</span><h2 id="bkT">What brings you in?</h2></div>
        <button type="button" class="bk-x" data-dw-close aria-label="Close booking"><i></i></button>
      </header>
      <div class="bk-mbar" aria-hidden="true"><i id="bkBar"></i></div>
      <form class="bk-f" id="dwF" novalidate data-lenis-prevent>
        <div class="bk-s on" data-s="0">
          <p class="bk-hint">Choose one or more. Not sure? Pick “Not sure yet” and we'll figure it out together.</p>
          <div class="bk-opts" id="bkOpts"></div>
        </div>
        <div class="bk-s" data-s="1">
          <div class="bk-cal-h"><b id="bkMonth"></b><div class="bk-arrs"><button type="button" class="bk-arr" id="bkPrevW" aria-label="Earlier days"></button><button type="button" class="bk-arr bk-arr-n" id="bkNextW" aria-label="Later days"></button></div></div>
          <div class="bk-days" id="bkDays"></div>
          <div class="bk-slots" id="bkSlots"></div>
        </div>
        <div class="bk-s" data-s="2">
          <div class="bk-g2">
            <label class="ff"><input name="name" placeholder=" " autocomplete="name"><span>Full name</span></label>
            <label class="ff"><input name="phone" type="tel" placeholder=" " autocomplete="tel"><span>Phone</span></label>
            <label class="ff ff-w"><input name="email" type="email" placeholder=" " autocomplete="email"><span>Email</span></label>
            <label class="ff ff-w"><textarea name="note" rows="2" placeholder=" "></textarea><span>Anything we should know? (optional)</span></label>
          </div>
          <div class="bk-tgs">
            <label class="tg"><input type="checkbox" name="first" checked><i></i>This is my first visit</label>
            <label class="tg"><input type="checkbox" name="ins" id="bkIns"><i></i>I have dental insurance</label>
          </div>
          <div class="sel2" id="bkInsWrap" hidden>
            <select name="carrier" hidden tabindex="-1" aria-hidden="true"><option value="">Choose your provider</option><option>Delta Dental</option><option>Cigna</option><option>MetLife</option><option>Aetna</option><option>Guardian</option><option>Other</option></select>
            <button type="button" class="sel2-b" id="selB" aria-haspopup="listbox" aria-expanded="false" aria-controls="selL"><small>Insurance provider</small><b id="selV">Choose your provider</b><i></i></button>
            <div class="sel2-w"><ul class="sel2-l" id="selL" role="listbox" aria-label="Insurance provider">
              <li role="option" tabindex="-1" data-v="Delta Dental" style="--c:#2f6cb5"><em>DD</em>Delta Dental<span>Most PPO plans</span></li>
              <li role="option" tabindex="-1" data-v="Cigna" style="--c:#1f8a70"><em>CI</em>Cigna<span>DPPO &amp; Advantage</span></li>
              <li role="option" tabindex="-1" data-v="MetLife" style="--c:#0f6fc6"><em>ML</em>MetLife<span>PDP plans</span></li>
              <li role="option" tabindex="-1" data-v="Aetna" style="--c:#7a3db8"><em>AE</em>Aetna<span>Dental PPO</span></li>
              <li role="option" tabindex="-1" data-v="Guardian" style="--c:#c9611d"><em>GU</em>Guardian<span>DentalGuard</span></li>
              <li role="option" tabindex="-1" data-v="Other" style="--c:#5b6b80"><em>+</em>Other provider<span>We'll check it for you</span></li>
            </ul></div>
          </div>
        </div>
        <div class="bk-s bk-done" data-s="3">
          <canvas class="bk-conf" id="bkConf" aria-hidden="true"></canvas>
          <div class="bk-done-h">
            <svg class="ok-t" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-16"/></svg>
            <div><h3 id="bkHi">You're booked!</h3><p>Confirmation sent to <b id="bkPh"></b> · Ref <b id="bkRef"></b></p></div>
          </div>
          <div class="bk-ticket">
            <div class="tk-stub"><small id="tkDow"></small><b id="tkDay"></b><span id="tkMon"></span><em id="tkTime"></em></div>
            <div class="tk-body">
              <div class="tk-row"><small>Treatment</small><b id="tkT"></b></div>
              <div class="tk-doc"><img src="img/doctor.jpg" alt=""><div><small>With</small><b>Dr. Emily Carter, DDS</b></div></div>
              <a class="tk-row tk-map" href="https://maps.google.com/?q=1840+Harbor+View+Dr+San+Diego+CA" target="_blank" rel="noopener"><small>Where</small><b>1840 Harbor View Dr, San Diego <i class="bt-ar"></i></b></a>
              <p class="tk-tip">Arrive 10 minutes early and bring a photo ID and your insurance card.</p>
            </div>
          </div>
          <div class="bk-done-b">
            <button type="button" class="bt bt-lime" id="bkIcs">Add to calendar <i class="bt-ar"></i></button>
            <a class="bt bt-line" href="https://maps.google.com/?q=1840+Harbor+View+Dr+San+Diego+CA" target="_blank" rel="noopener">Get directions</a>
            <button type="button" class="bt bt-ink" data-dw-close>Done</button>
          </div>
          <p class="bk-chg">Need to change it? <a href="tel:+16195550142">Call (619) 555-0142</a> or <a href="mailto:hello@pearlwelldental.com?subject=Change%20my%20appointment">email us</a>.</p>
        </div>
        <p class="bk-err" id="dwErr" aria-live="polite"></p>
      </form>
      <footer class="bk-nav" id="dwNav">
        <button type="button" class="bt bt-line" id="dwBack">Back</button>
        <span class="bk-note" id="bkNote">Free to cancel up to 24 hours before.</span>
        <button type="submit" form="dwF" class="bt bt-lime" id="dwNext">Continue <i class="bt-ar"></i></button>
      </footer>
    </section>
  </div>
</div>`;

  document.body.insertAdjacentHTML("afterbegin", header);
  const main = document.querySelector("main");
  (main || document.body).insertAdjacentHTML(main ? "afterend" : "beforeend", footer);
  window.PW_LINK = link; window.PW_TLINK = tLink;
})();
