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
    {name:"CRIOLLA PRIVATE", text:"Un obiettivo di danza, un incontro preparato intorno a te.", href:"/lezioni-private-bari/", link:"Scopri The Focus Session", note:"Video ufficiale di una lezione collettiva: manca ancora uno scatto di Criolla Private 1:1."},
    {name:"CRIOLLA WEDDING", text:"Il vostro primo ballo, creato per raccontare la vostra storia.", href:"/primo-ballo-di-nozze/", link:"Scopri Criolla Wedding", note:"In attesa del video di una coppia che prova, qui compare temporaneamente il video della lezione di danza; non mostra un matrimonio. La foto della scheda è generata per il prototipo."},
    {name:"CRIOLLA WORLD", text:"Un viaggio di danza, da vivere con attenzione a ogni dettaglio.", href:"/congressi-e-festival/", link:"Scopri Viaja con Mar — La Criolla", note:"In attesa del video di un congresso, qui compare temporaneamente il video della lezione di danza; non mostra un festival."}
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
    if (video) {
      const vertical = window.matchMedia("(max-width: 700px)");
      const swap = () => {
        const source = video.querySelector("source");
        const src = vertical.matches ? "/assets/video/home-vertical.mp4" : "/assets/video/home-landscape.mp4";
        if (source && source.getAttribute("src") !== src) { source.src = src; video.load(); }
        if (!reduced.matches && !paused) video.play().catch(() => {});
        else video.pause();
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
      video?.pause();
    }
    reduced.addEventListener?.("change", e => {
      if (e.matches) { paused = true; stop(); video?.pause(); }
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
  const booking = $("#v2PrivateBooking");
  if (booking) {
    const summary = $("#v2BookingSummary", booking);
    const whatsappLink = $("#v2BookingWhatsapp", booking);
    const checked = name => booking.querySelector(`input[name="${name}"]:checked`);
    const updateBooking = () => {
      const style = checked("stile");
      const formula = checked("formula");
      const day = checked("giorno");
      const time = checked("fascia");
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
        `Giorno preferito: ${day?.value || "flessibile"}.`,
        `Fascia oraria preferita: ${time?.value || "flessibile"}.`,
        "So che giorno e orario sono preferenze; puoi verificare la sala e confermarmi su WhatsApp?"
      ].join("\n");
      whatsappLink.href = `https://wa.me/${booking.dataset.whatsapp}?text=${encodeURIComponent(message)}`;
    };
    booking.addEventListener("change", updateBooking);
    updateBooking();
  }
})();
