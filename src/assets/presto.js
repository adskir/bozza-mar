/* "Presto disponibile" (23.12): quando l'avviso in apertura esce dallo schermo,
   resta visibile una striscia sottile sotto il menu, con lo stesso link WhatsApp. */
(() => {
  const note = document.querySelector(".v2-presto");
  const header = document.querySelector(".v2-header");
  if (!note || !header || !("IntersectionObserver" in window)) return;
  const link = note.querySelector("a");
  const bar = document.createElement("div");
  bar.className = "v2-presto-bar"; bar.setAttribute("aria-hidden", "true"); bar.hidden = true;
  bar.innerHTML = `<span class="v2-presto-tag">Presto disponibile</span><a tabindex="-1" target="_blank" rel="noopener">Info su WhatsApp →</a>`;
  bar.querySelector("a").href = link ? link.href : "#";
  document.body.appendChild(bar);
  const place = () => { bar.style.top = Math.max(0, Math.round(header.getBoundingClientRect().bottom)) + "px"; };
  new IntersectionObserver(([en]) => {
    const show = !en.isIntersecting && en.boundingClientRect.top < 0;
    if (show) { place(); setTimeout(place, 350); }
    bar.hidden = !show;
  }).observe(note);
  window.addEventListener("scroll", () => { if (!bar.hidden) place(); }, {passive: true});
  window.addEventListener("resize", place);
  header.addEventListener("transitionend", () => { if (!bar.hidden) place(); });
})();
