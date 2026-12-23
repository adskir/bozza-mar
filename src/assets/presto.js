/* "Presto disponibile" (23.12): striscia dorata a tutta larghezza sotto il menu, sempre visibile.
   Sostituisce l'avviso nel primo schermo; senza JS resta l'avviso originale. */
(() => {
  const note = document.querySelector(".v2-presto");
  const header = document.querySelector(".v2-header");
  if (!note || !header) return;
  const link = note.querySelector("a");
  const bar = document.createElement("div");
  bar.className = "v2-presto-bar"; bar.setAttribute("role", "note");
  bar.innerHTML = `<p><b>Presto disponibile.</b> Segui le novità e, per maggiori informazioni, <a target="_blank" rel="noopener">scrivimi su WhatsApp</a></p>`;
  bar.querySelector("a").href = link ? link.href : "#";
  document.body.appendChild(bar);
  document.documentElement.classList.add("has-presto");
  const main = document.querySelector("main");
  const place = () => {
    header.classList.add("is-scrolled"); // menu sempre pieno, come durante lo scroll
    bar.style.top = Math.max(0, Math.round(header.getBoundingClientRect().bottom)) + "px";
    if (main) main.style.marginTop = bar.offsetHeight + "px";
  };
  place(); setTimeout(place, 350);
  window.addEventListener("scroll", place, {passive: true});
  window.addEventListener("resize", place);
  header.addEventListener("transitionend", place);
})();
