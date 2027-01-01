import { layout, tally } from "./layout.js";

const { players } = await fetch("careers.json").then((r) => r.json());
const ROUTE = ["not inducted", "voted in by the writers", "picked by a committee"];
const fmt = (n) => n.toLocaleString("en-CA");
const plural = (n) => `${n} selection${n === 1 ? "" : "s"}`;
const find = document.querySelector(".find"), pick = document.getElementById("pick");
let N = 7;

const charts = [...document.querySelectorAll(".plot")].map((el) => {
  const L = layout(players, el.dataset.kind), wide = L.kind === "wide";
  const $ = (s) => el.querySelector(s);
  const cut = $(".cut"), flag = $(".flag"), tip = $(".tip"), ring = $(".ring");
  const toLocal = (e) => {
    const b = el.getBoundingClientRect();
    return { x: ((e.clientX - b.left) / b.width) * L.W, y: ((e.clientY - b.top) / b.height) * L.H };
  };

  cut.setAttribute("role", "slider");
  cut.tabIndex = 0;
  cut.setAttribute("aria-label", "Lowest number of All-Star selections to count");
  cut.setAttribute("aria-orientation", wide ? "horizontal" : "vertical");
  cut.setAttribute("aria-valuemin", 0);
  cut.setAttribute("aria-valuemax", 21);

  function draw(all, got) {
    const at = L.lines[N];
    cut.setAttribute("aria-valuenow", N);
    cut.setAttribute("aria-valuetext", `${N} or more: ${fmt(got)} of ${fmt(all)} got in`);
    flag.querySelector(".flag-n").textContent = N === 21 ? "21 selections:" : N === 0 ? "Everyone:" : `${N} or more selections:`;
    const [a, b] = flag.querySelectorAll("b");
    a.textContent = fmt(got); b.textContent = fmt(all);
    if (wide) {
      cut.style.left = `${(at / L.W) * 100}%`;
      // With everyone counted the line is left of the big pile; the label waits just past it.
      flag.style.left = `${(Math.max(at, N === 0 ? L.piles[0].end : 0) / L.W) * 100}%`;
      flag.classList.remove("flip");
      flag.classList.toggle("flip", flag.offsetLeft + flag.offsetWidth > el.clientWidth - 8);
    } else {
      cut.style.top = `${(at / L.H) * 100}%`;
      // Low cut-offs: the piles are too long to sit beside, so the label stays by the shorter ones.
      flag.style.top = `${((N < 3 ? L.lines[4] : at) / L.H) * 100}%`;
      flag.classList.toggle("under-line", N > 11);
      // A printed name steps aside while the label is on top of it.
      const f = flag.getBoundingClientRect();
      for (const name of el.querySelectorAll(".name")) {
        const r = name.getBoundingClientRect();
        name.style.visibility = r.right > f.left - 6 && r.top < f.bottom && r.bottom > f.top ? "hidden" : "";
      }
    }
  }

  function show(d) {
    ring.setAttribute("cx", d ? d.x : -50);
    ring.setAttribute("cy", d ? d.y : -50);
    tip.hidden = !d;
    if (!d) return;
    tip.textContent = `${d.p[0]}, ${plural(d.p[1])}, ${ROUTE[d.p[2]]}`;
    const W = el.clientWidth, half = tip.offsetWidth / 2 + 8;
    tip.style.left = `${Math.min(W - half, Math.max(half, (d.x / L.W) * W))}px`;
    tip.style.top = `${(d.y / L.H) * 100}%`;
  }

  function nearest(e) {
    const q = toLocal(e), reach = (e.pointerType === "touch" ? 22 : 12) * (L.W / el.clientWidth);
    let best = null, bd = reach * reach;
    for (const d of L.dots) {
      if (d.p[1] < N) continue;
      const v = (d.x - q.x) ** 2 + (d.y - q.y) ** 2;
      if (v < bd) { bd = v; best = d; }
    }
    return best;
  }

  let dragging = false;
  cut.addEventListener("pointerdown", (e) => {
    if (e.button) return;
    dragging = true;
    cut.setPointerCapture(e.pointerId);
    show(null);
  });
  cut.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const q = toLocal(e), v = wide ? q.x : q.y;
    let n = 0;
    L.lines.forEach((x, i) => { if (Math.abs(x - v) < Math.abs(L.lines[n] - v)) n = i; });
    set(n);
  });
  const stop = () => { if (dragging) { dragging = false; list(); } };
  cut.addEventListener("pointerup", stop);
  cut.addEventListener("pointercancel", stop);
  cut.addEventListener("keydown", (e) => {
    const to = { ArrowRight: N + 1, ArrowUp: N + 1, ArrowLeft: N - 1, ArrowDown: N - 1, PageUp: N + 5, PageDown: N - 5, Home: 0, End: 21 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    show(null);
    set(Math.max(0, Math.min(21, to)));
    list();
  });

  el.addEventListener("pointermove", (e) => { if (!dragging && e.pointerType !== "touch") show(nearest(e)); });
  el.addEventListener("pointerleave", (e) => { if (e.pointerType !== "touch") show(null); });
  el.addEventListener("click", (e) => { if (!e.target.closest(".cut")) show(nearest(e)); });
  return { draw, show, byName: (i) => L.dots.find((d) => d.p === players[i]) };
});

function set(n) {
  N = n;
  const { all, got } = tally(players, N);
  charts.forEach((c) => c.draw(all, got));
}

// The same players as a plain list, for keyboards and screen readers.
function list() {
  find.querySelector("label").textContent = N === 21 ? "Who has 21?" : N === 0 ? "All players" : `Who has ${N} or more?`;
  const groups = [new Option("Choose a player", "")];
  for (let s = 21; s >= N; s--) {
    const g = document.createElement("optgroup");
    g.label = plural(s);
    players.forEach((p, i) => { if (p[1] === s) g.append(new Option(`${p[0]}, ${ROUTE[p[2]]}`, i)); });
    groups.push(g);
  }
  pick.replaceChildren(...groups);
}
const showPicked = () => charts.forEach((c) => c.show(pick.value === "" ? null : c.byName(+pick.value)));
pick.addEventListener("change", showPicked);

set(N);
list();
find.hidden = false;
// The label's side depends on its width, so place it again when the font or window changes.
document.fonts.ready.then(() => set(N));
addEventListener("resize", () => { charts.forEach((c) => c.show(null)); set(N); });
