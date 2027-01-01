// The two words in the sentence steer the wall. Without this file they are plain text.
(() => {
  const words = [...document.querySelectorAll("[data-pick]")];
  const walls = [...document.querySelectorAll(".wall")];
  const status = document.getElementById("status");
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const REST = "Press software or data to put that work first.";
  const has = (tile, kind) => tile.dataset.kind.split(" ").includes(kind);
  let picked = "both";

  const buttons = words.map((word) => {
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

  function arrange() {
    for (const button of buttons) button.setAttribute("aria-pressed", String(button.dataset.pick === picked));
    for (const wall of walls) {
      const tiles = [...wall.children];
      const rank = (t) => (picked !== "both" && !has(t, picked) ? 1 : 0);
      tiles.sort((a, b) => rank(a) - rank(b) || a.dataset.at - b.dataset.at);
      for (const t of tiles) {
        t.classList.toggle("match", picked !== "both" && has(t, picked));
        // The matching detail leads the caption; the rest follow in their usual order.
        const says = [...t.querySelectorAll("[data-say]")];
        const usual = ["both", "software", "data"];
        says.sort((a, b) => (b.dataset.say === picked) - (a.dataset.say === picked) || usual.indexOf(a.dataset.say) - usual.indexOf(b.dataset.say));
        if (says.length) says[0].parentNode.append(...says);
      }
      wall.append(...tiles);
    }
  }

  function pick(kind) {
    const all = walls.flatMap((w) => [...w.children]);
    const before = new Map(all.map((t) => [t, t.getBoundingClientRect()])); // includes any move still running
    for (const t of all) for (const a of t.getAnimations()) a.cancel();
    picked = kind;
    arrange();
    const first = [...walls[0].children];
    const n = first.filter((t) => has(t, kind)).length;
    const rest = first.length - n;
    status.textContent = kind === "both" ? REST
      : !n ? `No ${kind} project here yet, so the order stays. Press ${kind} again to undo.`
      : `${n} ${kind} project${n > 1 ? "s" : ""} first${rest ? `, then ${rest} other${rest > 1 ? "s" : ""}` : ""}. Press ${kind} again for both.`;
    if (still.matches) return;
    for (const t of all) {
      const a = before.get(t), b = t.getBoundingClientRect();
      const x = a.left - b.left, y = a.top - b.top;
      if (Math.abs(x) + Math.abs(y) < 1) continue;
      t.animate([{ transform: `translate(${x}px, ${y}px)` }, { transform: "none" }], { duration: 340, easing: "cubic-bezier(.2,.8,.2,1)" });
    }
  }
})();
