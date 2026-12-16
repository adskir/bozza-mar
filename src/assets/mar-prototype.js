(() => {
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const toggle = $("#v2MenuToggle");
  const menu = $("#v2Menu");
  if (toggle && menu) {
    const close = () => { menu.hidden = true; toggle.setAttribute("aria-expanded", "false"); };
    toggle.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") !== "true";
      toggle.setAttribute("aria-expanded", String(open));
      menu.hidden = !open;
    });
    menu.addEventListener("click", e => { if (e.target.closest("a")) close(); });
    document.addEventListener("click", e => { if (!menu.hidden && !e.target.closest(".v2-menu-wrap")) close(); });
    document.addEventListener("keydown", e => { if (e.key === "Escape" && !menu.hidden) { close(); toggle.focus(); } });
  }
  const scenes = [
    {name:"CRIOLLA PRIVATE", text:"Un obiettivo di danza, un incontro preparato intorno a te.", href:"/lezioni-private-bari/", link:"Scopri The Focus Session"},
    {name:"CRIOLLA WEDDING", text:"Il vostro primo ballo, creato per raccontare la vostra storia.", href:"/primo-ballo-di-nozze/", link:"Scopri Criolla Wedding"},
    {name:"CRIOLLA WORLD", text:"Un viaggio di danza, da vivere con attenzione a ogni dettaglio.", href:"/congressi-e-festival/", link:"Scopri Viaja con Mar — La Criolla"}
  ];
  const picks = $$("[data-stage-select]");
  const name = $("#v2SceneName"), text = $("#v2SceneText"), link = $("#v2SceneLink"), note = $("#v2StageNote");
  const prev = $("#v2ScenePrev"), next = $("#v2SceneNext"), pause = $("#v2ScenePause");
  const stage = $(".v2-home-stage"), video = $("#v2StageVideo");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  let active = 0, paused = reduced.matches, timer;
  const render = i => {
    active = (i + scenes.length) % scenes.length;
    const scene = scenes[active];
    picks.forEach((b, n) => b.setAttribute("aria-pressed", String(n === active)));
    if (name) name.textContent = scene.name;
    if (text) text.textContent = scene.text;
    if (link) { link.href = scene.href; link.innerHTML = scene.link + " <span aria-hidden=\"true\">→</span>"; }
    if (note) note.textContent = scene.note;
  };
  const stop = () => { if (timer) clearInterval(timer); timer = undefined; };
  const start = () => {
    stop();
    if (paused || reduced.matches || !stage) return;
    timer = setInterval(() => { if (!document.hidden) render(active + 1); }, 8000);
  };
  if (stage) {
    render(0);
    // Video di sfondo: deve partire per tutti (richiesta di Kirill 13.12), anche con «riduci movimento».
    const playVideo = () => {
      if (!video) return;
      video.muted = true; video.defaultMuted = true; video.playsInline = true;
      video.setAttribute("muted", ""); video.setAttribute("playsinline", ""); video.setAttribute("webkit-playsinline", "");
      const p = video.play();
      if (p && p.catch) p.catch(() => {});
    };
    if (video) {
      video.addEventListener("canplay", () => { if (video.paused) playVideo(); });
      const kick = () => { if (video.paused) playVideo(); };
      ["touchstart", "scroll", "click", "keydown"].forEach(ev => window.addEventListener(ev, kick, {passive:true, once:true}));
      document.addEventListener("visibilitychange", () => { if (!document.hidden) kick(); });
      const vertical = window.matchMedia("(max-width: 700px)");
      const swap = () => {
        const source = video.querySelector("source");
        const src = vertical.matches ? "/assets/video/home-vertical.mp4" : "/assets/video/home-landscape.mp4";
        if (source && source.getAttribute("src") !== src) { source.src = src; video.load(); }
        playVideo();
      };
      swap();
      vertical.addEventListener?.("change", swap);
    }
    prev?.addEventListener("click", () => { render(active - 1); start(); });
    next?.addEventListener("click", () => { render(active + 1); start(); });
    picks.forEach(b => b.addEventListener("click", () => { render(Number(b.dataset.stageSelect)); start(); }));
    pause?.addEventListener("click", () => {
      paused = !paused;
      pause.setAttribute("aria-pressed", String(paused));
      pause.setAttribute("aria-label", paused ? "Riprendi le scene" : "Metti in pausa le scene");
      pause.querySelector("span").textContent = paused ? "▶" : "Ⅱ";
      if (video) { if (paused) video.pause(); else video.play().catch(() => {}); }
      start();
    });
    if (paused && pause) {
      pause.setAttribute("aria-pressed", "true");
      pause.setAttribute("aria-label", "Riprendi le scene");
      pause.querySelector("span").textContent = "▶";
    }
    reduced.addEventListener?.("change", e => {
      if (e.matches) { paused = true; stop(); }
    });
    start();
  }
  const welcome = $("#v2Welcome"), skip = $("#v2WelcomeSkip");
  if (welcome && skip) {
    let timerId;
    const close = () => {
      welcome.hidden = true;
      clearTimeout(timerId);
    };
    if (!reduced.matches) {
      welcome.hidden = false;
      timerId = setTimeout(close, 8000);
      skip.addEventListener("click", close, {once:true});
      welcome.addEventListener("keydown", e => { if (e.key === "Escape") close(); });
    }
  }
  // Lo skip-link non resta in evidenza dopo un ridimensionamento della finestra (es. uscita dalla modalità telefono)
  const skipLink = $(".v2-skip");
  if (skipLink) window.addEventListener("resize", () => { if (document.activeElement === skipLink) skipLink.blur(); });
  const header = $(".v2-header");
  if (header) {
    const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, {passive:true});
  }
  const form = $(".v2-form");
  if (form) {
    const q = new URLSearchParams(location.search);
    const msg = q.has("inviato") ? "Grazie! Ho ricevuto la tua richiesta: ti risponderò personalmente al più presto."
      : q.has("errore") ? "Qualcosa non ha funzionato. Riprova o scrivimi su WhatsApp." : "";
    if (msg) {
      const p = document.createElement("p");
      p.className = "v2-form-msg"; p.setAttribute("role", "status"); p.textContent = msg;
      form.before(p);
    }
  }
  const baseForm = $("#founders .v2-form");
  if (baseForm && typeof HTMLDialogElement === "function") {
    const dlg = document.createElement("dialog");
    dlg.className = "v2-modal";
    dlg.setAttribute("aria-labelledby", "v2ModalTitle");
    dlg.innerHTML = '<button class="v2-modal-close" type="button" aria-label="Chiudi">×</button><p class="v2-eyebrow">Un primo passo, insieme</p><h2 id="v2ModalTitle">Raccontami cosa vorresti ballare</h2>';
    const f = baseForm.cloneNode(true);
    dlg.appendChild(f);
    document.body.appendChild(dlg);
    const close = () => dlg.close();
    dlg.querySelector(".v2-modal-close").addEventListener("click", close);
    dlg.addEventListener("click", e => { if (e.target === dlg) close(); });
    dlg.addEventListener("close", () => document.documentElement.classList.remove("v2-modal-open"));
    $$('a[href="#founders"]').forEach(a => a.addEventListener("click", e => {
      e.preventDefault();
      document.documentElement.classList.add("v2-modal-open");
      dlg.showModal();
      if (window.matchMedia("(pointer: fine)").matches) f.querySelector("input[name=nome]")?.focus();
    }));
  }
  // Animazione discreta: elementi che appaiono durante lo scroll (una volta sola). Senza JS tutto resta visibile.
  const reveal = $$(".v2-section-heading, .v2-service-card, .v2-quote-copy, .v2-quote-image, .v2-video-card, .v2-contact-form > *, .v2-price-card, .v2-includes, .v2-experience-copy, .v2-experience-details, .v2-wedding-card, .v2-world-option, .v2-world-event-card, .v2-facts-grid article, .v2-personal-copy, .v2-personal-image, .v2-narrow-copy, .v2-practice-note > *, .v2-wedding-intro > *, .v2-about-contact > *, .v2-wedding-contact > *, .v2-private-hero .v2-product-hero-image, .v2-private-hero .v2-product-hero-copy > *, .v2-private-facts-link, .v2-booking-heading, .v2-booking-form > *, .v2-wedding-hero .v2-product-hero-image, .v2-wedding-hero .v2-product-hero-copy > *, .v2-wedding-action-heading, .v2-wedding-action-form > *");
  if ("IntersectionObserver" in window && reveal.length) {
    document.documentElement.classList.add("v2-anim");
    reveal.forEach(el => {
      el.classList.add("v2-reveal");
      const sibs = [...el.parentElement.children].filter(c => c.classList.contains("v2-reveal"));
      el.style.setProperty("--d", Math.min(sibs.indexOf(el), 4) * 140 + "ms");
    });
    const io = new IntersectionObserver(entries => entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
    }), {rootMargin: "0px 0px -8% 0px", threshold: 0.08});
    reveal.forEach(el => io.observe(el));
    // Rete di sicurezza: dopo 6 s mostra solo ciò che è già passato sullo schermo, il resto si anima allo scroll
    setTimeout(() => reveal.forEach(el => { if (el.getBoundingClientRect().top < innerHeight) el.classList.add("is-in"); }), 6000);
  }
  // Su telefono il bottone WhatsApp fisso non copre il bottone principale del primo schermo
  const waSensitiveSections = $$(".v2-hero-cta, .v2-wedding-hero, .v2-wedding-action, .v2-hero-actions");
  if (waSensitiveSections.length && "IntersectionObserver" in window) {
    const visibleSections = new Set();
    const waObserver = new IntersectionObserver(entries => {
      entries.forEach(en => en.isIntersecting ? visibleSections.add(en.target) : visibleSections.delete(en.target));
      document.documentElement.classList.toggle("v2-hide-wa", visibleSections.size > 0);
    }, {threshold: 0});
    waSensitiveSections.forEach(section => waObserver.observe(section));
  }
  const booking = $("#v2PrivateBooking");
  if (booking) {
    const summary = $("#v2BookingSummary", booking);
    const whatsappLink = $("#v2BookingWhatsapp", booking);
    const checked = name => booking.querySelector(`input[name="${name}"]:checked`);
    const updateBooking = () => {
      const style = checked("stile");
      const formula = checked("formula");
      const day = $("select[name='giorno']", booking);
      const time = $("select[name='fascia']", booking);
      const items = [style?.dataset.summary, formula?.dataset.summary, day?.value, time?.value].filter(Boolean);
      if (summary) summary.textContent = items.length ? items.join(" · ") : "Le tue preferenze appariranno qui.";
      if (!whatsappLink) return;
      const introduction = formula?.value === "Criolla Dance Experience"
        ? "Vorrei ricevere informazioni sulla Criolla Dance Experience"
        : formula?.value
          ? `Vorrei prenotare ${formula.value}`
          : "Vorrei informazioni su una lezione privata CRIOLLA PRIVATE";
      const message = [
        `Ciao Mar! ${introduction} a Bari.`,
        `Stile: ${style?.value || "da definire"}.`,
        `Formula: ${formula?.dataset.summary || "da scegliere"}.`,
        `Giorno preferito: ${day?.value || "da concordare"}.`,
        `Fascia oraria preferita: ${time?.value || "da concordare"}.`,
        "So che giorno e orario sono preferenze; puoi verificare la sala e confermarmi su WhatsApp?"
      ].join("\n");
      whatsappLink.href = `https://wa.me/${booking.dataset.whatsapp}?text=${encodeURIComponent(message)}`;
    };
    booking.addEventListener("change", updateBooking);
    document.querySelectorAll("a[data-preselect]").forEach(link => link.addEventListener("click", () => {
      const option = booking.querySelector(`input[name="formula"][value="${link.dataset.preselect}"]`);
      if (option) { option.checked = true; updateBooking(); }
    }));
    updateBooking();
  }
  const weddingEnquiry = $("#v2WeddingEnquiry");
  if (weddingEnquiry) {
    const date = $("#v2WeddingDate", weddingEnquiry);
    const summary = $("#v2WeddingSummary", weddingEnquiry);
    const whatsappLink = $("#v2WeddingWhatsapp", weddingEnquiry);
    const answer = name => weddingEnquiry.querySelector(`input[name="${name}"]:checked`)?.value;
    const updateWeddingEnquiry = () => {
      const dateValue = date?.value
        ? new Date(`${date.value}T12:00:00`).toLocaleDateString("it-IT", {day:"numeric", month:"long", year:"numeric"})
        : "da definire";
      const song = answer("canzone") || "da definire";
      const path = answer("percorso") || "da scegliere";
      if (summary) summary.textContent = `${dateValue} · Canzone: ${song} · Percorso: ${path}`;
      if (!whatsappLink) return;
      const message = [
        "Ciao Mar! Vorremmo raccontarti la nostra idea per il primo ballo di nozze.",
        `Data del matrimonio: ${dateValue}.`,
        `Canzone: ${song}.`,
        `Percorso che ci interessa: ${path}.`,
        "Vorremmo parlarne con te e capire insieme i prossimi passi."
      ].join("\n");
      whatsappLink.href = `https://wa.me/${weddingEnquiry.dataset.whatsapp}?text=${encodeURIComponent(message)}`;
    };
    weddingEnquiry.addEventListener("change", updateWeddingEnquiry);
    document.querySelectorAll("a[data-percorso]").forEach(link => link.addEventListener("click", () => {
      const option = weddingEnquiry.querySelector(`input[name="percorso"][value="${link.dataset.percorso}"]`);
      if (option) { option.checked = true; updateWeddingEnquiry(); }
    }));
    updateWeddingEnquiry();
  }
})();
