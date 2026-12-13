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
    dlg.innerHTML = '<button class="v2-modal-close" type="button" aria-label="Chiudi">×</button><p class="v2-eyebrow">Un primo passo, insieme</p><h2 id="v2ModalTitle">Raccontami cosa vorresti ballare.</h2>';
    const f = baseForm.cloneNode(true);
    dlg.appendChild(f);
    document.body.appendChild(dlg);
    const sel = f.querySelector("select[name=interesse]");
    const close = () => dlg.close();
    dlg.querySelector(".v2-modal-close").addEventListener("click", close);
    dlg.addEventListener("click", e => { if (e.target === dlg) close(); });
    dlg.addEventListener("close", () => document.documentElement.classList.remove("v2-modal-open"));
    $$('a[href="#founders"]').forEach(a => a.addEventListener("click", e => {
      e.preventDefault();
      const card = a.closest(".v2-service-card");
      const want = card ? card.querySelector("h3")?.textContent.trim() : "";
      if (sel) sel.value = [...sel.options].some(o => o.value === want) ? want : "";
      document.documentElement.classList.add("v2-modal-open");
      dlg.showModal();
      if (window.matchMedia("(pointer: fine)").matches) f.querySelector("input[name=nome]")?.focus();
    }));
  }
})();
