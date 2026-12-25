/* Consenso cookie (16.12.2026). Nessuno strumento di statistica o marketing viene caricato prima del consenso.
   Google Consent Mode v2: tutto "denied" di default, "granted" solo per le categorie accettate.
   La scelta resta valida 6 mesi (linee guida del Garante, 10.6.2021), poi il banner viene riproposto. */
(() => {
  const s = document.currentScript, cfg = s ? s.dataset : {};
  const KEY = "mlc-consenso", VERSION = 1, MAX_AGE = 1000 * 60 * 60 * 24 * 182;
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { dataLayer.push(arguments); };
  gtag("consent", "default", {ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied", analytics_storage: "denied", functionality_storage: "granted", security_storage: "granted", wait_for_update: 500});

  // 25.12 Dispositivi interni (Mar, Kirill): /?interno=1 esclude questo browser dalle statistiche, /?interno=0 lo riattiva.
  const INTERNAL_KEY = "mlc-interno";
  let internal = false, internalNotice = "";
  try { internal = localStorage.getItem(INTERNAL_KEY) === "1"; } catch (e) {}
  const url = new URL(location.href), flag = url.searchParams.get("interno");
  if (flag === "1" || flag === "0") {
    try {
      if (flag === "1") localStorage.setItem(INTERNAL_KEY, "1"); else localStorage.removeItem(INTERNAL_KEY);
      internal = flag === "1";
      internalNotice = internal ? "✓ Dispositivo escluso dalle statistiche" : "✓ Statistiche riattivate su questo dispositivo";
    } catch (e) { internalNotice = "Impossibile salvare: il browser blocca la memoria locale"; }
    // Tolgo il parametro dall'indirizzo, così non viene condiviso per errore.
    url.searchParams.delete("interno");
    history.replaceState(history.state, "", url);
  }

  const read = () => {
    try {
      const c = JSON.parse(localStorage.getItem(KEY) || "null");
      if (c && c.v === VERSION && Date.now() - c.t < MAX_AGE) return c;
    } catch (e) {}
    return null;
  };
  const addScript = (src, attrs = {}) => { const el = document.createElement("script"); el.async = true; el.src = src; Object.assign(el, attrs); document.head.appendChild(el); };
  let loaded = {};
  const apply = c => {
    gtag("consent", "update", {
      analytics_storage: c.stat ? "granted" : "denied",
      ad_storage: c.mkt ? "granted" : "denied",
      ad_user_data: c.mkt ? "granted" : "denied",
      ad_personalization: c.mkt ? "granted" : "denied"
    });
    if (internal || (!c.stat && !c.mkt)) return;
    if (cfg.gtm && !loaded.gtm) {
      loaded.gtm = true;
      dataLayer.push({"gtm.start": Date.now(), event: "gtm.js"});
      addScript(`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(cfg.gtm)}`);
    }
    if (cfg.ga4 && !cfg.gtm && c.stat && !loaded.ga4) {
      loaded.ga4 = true;
      addScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(cfg.ga4)}`);
      gtag("js", new Date()); gtag("config", cfg.ga4);
    }
    if (cfg.clarity && c.stat && !loaded.clarity) {
      loaded.clarity = true;
      window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
      addScript(`https://www.clarity.ms/tag/${encodeURIComponent(cfg.clarity)}`);
    }
    if (cfg.pixel && c.mkt && !loaded.pixel) {
      loaded.pixel = true;
      const f = window.fbq = function () { f.callMethod ? f.callMethod.apply(f, arguments) : f.queue.push(arguments); };
      if (!window._fbq) window._fbq = f; f.push = f; f.loaded = true; f.version = "2.0"; f.queue = [];
      addScript("https://connect.facebook.net/it_IT/fbevents.js");
      fbq("init", cfg.pixel); fbq("track", "PageView");
    }
  };
  const save = (stat, mkt) => {
    const c = {v: VERSION, t: Date.now(), stat: !!stat, mkt: !!mkt};
    try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {}
    const hadConsent = loaded.gtm || loaded.ga4 || loaded.clarity || loaded.pixel;
    apply(c); hide();
    // Se un consenso già dato viene revocato, ricarico la pagina per fermare gli strumenti attivi.
    if (hadConsent && !stat && !mkt) location.reload();
  };

  let box;
  const hide = () => { if (box) box.hidden = true; };
  const show = (details = false) => {
    if (!box) build();
    const c = read();
    box.querySelector("[name=stat]").checked = !!(c && c.stat);
    box.querySelector("[name=mkt]").checked = !!(c && c.mkt);
    box.querySelector(".v2-consent-details").hidden = !details;
    box.querySelector("[data-c=save]").hidden = !details;
    box.querySelector("[data-c=more]").hidden = details;
    box.hidden = false;
    if (details) box.querySelector(".v2-consent-actions [data-c=reject]").focus({preventScroll: true});
  };
  const build = () => {
    box = document.createElement("section");
    box.className = "v2-consent"; box.hidden = true;
    box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "false"); box.setAttribute("aria-labelledby", "v2ConsentTitle");
    box.innerHTML = `
      <p class="v2-consent-text" id="v2ConsentTitle">Usiamo cookie di statistica e marketing solo con il tuo consenso. <a href="/privacy/#cookie">Informativa</a></p>
      <div class="v2-consent-details" hidden>
        <label><input type="checkbox" checked disabled> <span><b>Necessari</b> Sempre attivi: ricordano la tua scelta.</span></label>
        <label><input type="checkbox" name="stat"> <span><b>Statistiche</b> Google Analytics, Microsoft Clarity.</span></label>
        <label><input type="checkbox" name="mkt"> <span><b>Marketing</b> Pixel di Meta, Google Ads.</span></label>
      </div>
      <div class="v2-consent-actions">
        <button class="v2-consent-btn" type="button" data-c="reject">Rifiuta</button>
        <button class="v2-consent-btn" type="button" data-c="more">Personalizza</button>
        <button class="v2-consent-btn" type="button" data-c="save" hidden>Salva</button>
        <button class="v2-consent-btn" type="button" data-c="accept">Accetta</button>
      </div>`;
    box.addEventListener("click", e => {
      const a = e.target.closest("[data-c]"); if (!a) return;
      const k = a.dataset.c;
      if (k === "reject") save(false, false);
      if (k === "accept") save(true, true);
      if (k === "more") show(true);
      if (k === "save") save(box.querySelector("[name=stat]").checked, box.querySelector("[name=mkt]").checked);
    });
    box.addEventListener("keydown", e => { if (e.key === "Escape") save(false, false); });
    document.body.appendChild(box);
  };

  const showInternalNotice = () => {
    const n = document.createElement("p");
    n.className = "v2-internal-notice"; n.setAttribute("role", "status"); n.textContent = internalNotice;
    document.body.appendChild(n);
    setTimeout(() => n.remove(), 10000);
  };

  const start = () => {
    if (internalNotice) showInternalNotice();
    document.querySelectorAll("[data-consent-open]").forEach(a => a.addEventListener("click", e => { e.preventDefault(); show(true); }));
    const c = read();
    if (c) apply(c); else show(false);
  };
  // Clic su WhatsApp → evento nel dataLayer per GTM (GA4/Ads lo leggono solo dopo il consenso).
  // lead_form: "private" o "wedding" se il clic arriva dal modulo di prenotazione, altrimenti "".
  document.addEventListener("click", e => {
    const a = e.target.closest && e.target.closest('a[href*="wa.me/"]'); if (!a) return;
    const form = a.id === "v2BookingWhatsapp" ? "private" : a.id === "v2WeddingWhatsapp" ? "wedding" : "";
    const where = a.closest("[id], section, header, footer");
    dataLayer.push({event: "whatsapp_click", lead_form: form, link_location: where ? (where.id || where.className.split(" ")[0] || where.tagName.toLowerCase()) : "", page_path: location.pathname});
  });

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
