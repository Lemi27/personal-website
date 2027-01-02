// The two words in the sentence steer the wall. Without this file they are plain text.
(() => {
  const wall = document.querySelector(".wall");
  const tiles = [...wall.children];
  const status = document.getElementById("status");
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const REST = "Press software or data to put that work first.";
  const has = (tile, kind) => tile.dataset.kind.split(" ").includes(kind);
  let picked = "both";

  const buttons = [...document.querySelectorAll("[data-pick]")].map((word) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = word.className;
    button.dataset.pick = word.dataset.pick;
    button.textContent = word.textContent;
    button.setAttribute("aria-pressed", "false");
    button.addEventListener("click", () => pick(picked === word.dataset.pick ? "both" : word.dataset.pick));
    word.replaceWith(button);
    return button;
  });
  status.textContent = REST;

  // Same rule as home.mjs: the first tile leads, the rest sit in uneven pairs, and a small project stays small.
  const slot = (list, i) => {
    if (i === 0) return "lead";
    const pair = list[i % 2 ? i + 1 : i - 1];
    if (!pair) return "full";
    if ("small" in list[i].dataset) return "small";
    if ("small" in pair.dataset) return "large";
    return i % 4 === 1 || i % 4 === 0 ? "wide" : "narrow";
  };

  function arrange() {
    for (const b of buttons) b.setAttribute("aria-pressed", String(b.dataset.pick === picked));
    const rank = (t) => (picked !== "both" && !has(t, picked) ? 1 : 0);
    const order = [...tiles].sort((a, b) => rank(a) - rank(b) || a.dataset.at - b.dataset.at);
    order.forEach((t, i) => {
      t.dataset.slot = slot(order, i);
      t.classList.toggle("match", picked !== "both" && has(t, picked));
    });
    wall.append(...order);
  }

  function pick(kind) {
    // Where each tile is and what colour it has now, including any change still running
    const look = (t) => { const s = getComputedStyle(t); return { backgroundColor: s.backgroundColor, color: s.color }; };
    const before = new Map(tiles.map((t) => [t, { box: t.getBoundingClientRect(), look: look(t) }]));
    for (const t of tiles) for (const a of t.getAnimations()) a.cancel();
    picked = kind;
    arrange();
    const n = tiles.filter((t) => has(t, kind)).length;
    const rest = tiles.length - n;
    status.textContent = kind === "both" ? REST
      : `${n} ${kind} project${n > 1 ? "s" : ""} first${rest ? `, then ${rest} other${rest > 1 ? "s" : ""}` : ""}. Press ${kind} again for the usual order.`;
    if (still.matches) return;
    for (const t of tiles) {
      const a = before.get(t), b = t.getBoundingClientRect();
      const x = a.box.left - b.left, y = a.box.top - b.top;
      t.animate([{ transform: `translate(${x}px, ${y}px)`, ...a.look }, { transform: "none", ...look(t) }], { duration: 340, easing: "cubic-bezier(.2,.8,.2,1)" });
    }
  }

  // Pictures for the other orders, once the page itself has finished loading
  const later = window.requestIdleCallback ?? ((f) => setTimeout(f, 300));
  addEventListener("load", () => later(() => { for (const img of wall.querySelectorAll(".alt img, .alt ~ picture img")) img.loading = "eager"; }));

  // Someone about to open a project: fetch its first picture, so it's ready to grow into place
  const warm = (e) => {
    const pic = e.target.closest?.(".tile")?.querySelector("[data-next]");
    if (!pic) return;
    const img = new Image();
    img.sizes = "(min-width: 1100px) 75vw, 100vw";
    img.srcset = pic.dataset.next;
    delete pic.dataset.next;
  };
  for (const type of ["pointerover", "focusin", "touchstart"]) wall.addEventListener(type, warm, { passive: true });
})();
