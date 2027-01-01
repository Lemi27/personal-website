// Level 1, 2 or 3 decides how much each project row says. Any row can also be opened by itself.
const root = document.documentElement;
const time = document.getElementById("time");
const total = time.querySelector("output");
const rows = [...document.querySelectorAll(".row")];
let level = 1;

const shown = (row) => Number(row.dataset.show ?? level);

function paint() {
  let words = 0;
  for (const row of rows) {
    const open = shown(row) === 3;
    const button = row.querySelector("button");
    button.setAttribute("aria-expanded", open);
    button.firstElementChild.textContent = open ? "Less" : "More";
    words += Number(row.dataset.words.split(" ")[shown(row) - 1]);
  }
  total.textContent = `${words} words`;
}

// Run a change and leave whatever the reader is looking at where it was.
function hold(anchor, change) {
  const box = anchor.getBoundingClientRect();
  const visible = box.bottom > 0 && box.top < innerHeight;
  if (!visible) anchor = rows.find((r) => r.getBoundingClientRect().bottom > 0) ?? anchor;
  const before = anchor.getBoundingClientRect().top;
  root.classList.toggle("anim", visible);
  change();
  paint();
  const moved = anchor.getBoundingClientRect().top - before;
  if (moved) scrollBy({ top: moved, behavior: "instant" });
}

time.addEventListener("change", (e) => hold(time, () => {
  level = Number(e.target.value);
  root.dataset.level = level;
  for (const row of rows) delete row.dataset.show;
}));

for (const row of rows) {
  const button = row.querySelector("button");
  button.addEventListener("click", () => hold(button, () => {
    if (shown(row) < 3) row.dataset.show = 3;
    else row.dataset.show = level < 3 ? level : 1;
  }));
  button.hidden = false;
}

// A reload can restore an earlier choice.
level = Number(time.querySelector("input:checked")?.value ?? 1);
root.dataset.level = level;
time.hidden = false;
paint();
