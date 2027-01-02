// Between pages: the picture of the project being opened or left grows into place. Only that tile's picture takes part.
// The styles do the movement. Browsers without these events show a plain fade or a normal page load.
(() => {
  const project = (url) => new URL(url, location).pathname.match(/([^/]+)\/$/)?.[1];
  const mark = (id) => {
    for (const el of document.querySelectorAll(".tile .grow")) el.classList.remove("grow");
    for (const el of document.querySelectorAll(`.tile[data-id="${id}"] .can-grow`)) el.classList.add("grow");
  };
  let pressed = "";
  addEventListener("click", (e) => { pressed = e.target.closest?.("a[href]")?.href ?? ""; }, true);
  addEventListener("pageswap", (e) => {
    sessionStorage.setItem("left", location.href);
    mark(project(e.activation?.entry?.url ?? (pressed || location.href)));
  });
  addEventListener("pagereveal", (e) => { if (e.viewTransition) mark(project(sessionStorage.getItem("left") ?? "")); });
})();

// Links within a page: the browser still does the jump, the focus and the history. This only eases the movement.
addEventListener("click", (e) => {
  const link = e.target.closest?.('a[href^="#"]');
  if (!link || e.ctrlKey || e.metaKey || e.shiftKey || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const from = scrollY;
  requestAnimationFrame((start) => {
    const to = scrollY;
    if (Math.abs(to - from) < 2) return;
    let on = true;
    const stop = () => { on = false; };
    for (const type of ["wheel", "touchstart", "keydown"]) addEventListener(type, stop, { once: true, passive: true });
    const step = (now) => {
      if (!on) return;
      const t = Math.min(1, Math.max(0, now - start) / 350);
      scrollTo(0, from + (to - from) * (1 - (1 - t) ** 3));
      if (t < 1) requestAnimationFrame(step);
    };
    step(start);
  });
});
