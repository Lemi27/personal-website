(() => {
  const root = document.documentElement;
  const colours = { red: "#B3261E", blue: "#1F4FA3" };
  const meta = document.querySelector('meta[name="theme-color"]');
  meta.content = colours[root.dataset.bumper];
  for (const b of document.querySelectorAll(".swap")) b.addEventListener("click", () => {
    const next = root.dataset.bumper === "blue" ? "red" : "blue";
    root.dataset.bumper = next;
    meta.content = colours[next];
    try { localStorage.setItem("bumper", next); } catch {}
  });

  const $ = (id) => document.getElementById(id);
  const floor = $("floor"), stick = $("stick"), sprite = $("robot-sprite"), offer = $("offer");
  const knob = stick.querySelector(".knob"), start = floor.querySelector(".start"), drive = floor.querySelector(".drive");
  const areas = [...floor.querySelectorAll("[data-area]")].map((el) => ({ el, tape: el.dataset.area === "robot" ? [el, el.closest(".zone")] : [el] }));
  const solids = [...floor.querySelectorAll("[data-solid]")];
  const treads = { l: sprite.querySelectorAll(".wl"), r: sprite.querySelectorAll(".wr") };
  const tall = matchMedia("(max-width: 1199px)");
  const clamp = (n, lo = -1, hi = 1) => Math.min(hi, Math.max(lo, n));

  // heading 0 points up the screen and grows clockwise
  const bot = { x: 0, y: 0, heading: 0, rollL: 0, rollR: 0 };
  const want = { speed: 0, turn: 0 }, now = { speed: 0, turn: 0 };
  const keys = new Set();
  let drag = null, moved = false, here = null, frame = 0, last = 0;

  // The two lines from the 2022 robot. set() is the motor controller: it accepts -1 to 1.
  const rightMotor = { value: 0, set(v) { this.value = clamp(v); } };
  const leftMotor = { value: 0, set(v) { this.value = clamp(v); } };
  function setMotors(speed, turn) {
    rightMotor.set(speed + turn);
    leftMotor.set(speed - turn);
  }

  const num = (n) => (Math.abs(n) < 0.005 ? "0.00" : n.toFixed(2).replace("-", "\u2212"));
  const term = (n) => (n < -0.004 ? `(${num(n)})` : num(n));
  const readout = (id, op, sum, motor) => {
    const capped = Math.abs(sum) > 1.004 ? ` \u2192 <b>${num(motor.value)}</b>` : "";
    $(id).innerHTML = `${num(now.speed)} ${op} ${term(now.turn)} = ${capped ? num(sum) + capped : `<b>${num(sum)}</b>`}`;
  };

  const size = () => sprite.offsetWidth;
  const rectIn = (el) => {
    const f = floor.getBoundingClientRect(), r = el.getBoundingClientRect();
    return { l: r.left - f.left, t: r.top - f.top, r: r.right - f.left, b: r.bottom - f.top };
  };

  function draw() {
    const w = size(), h = sprite.offsetHeight;
    sprite.style.transform = `translate(${bot.x - w / 2}px,${bot.y - h / 2}px) rotate(${bot.heading}rad)`;
    for (const t of treads.l) t.style.strokeDashoffset = -bot.rollL;
    for (const t of treads.r) t.style.strokeDashoffset = -bot.rollR;
    readout("right", "+", now.speed + now.turn, rightMotor);
    readout("left", "\u2212", now.speed - now.turn, leftMotor);
    const reach = stick.offsetWidth * 0.29;
    knob.style.transform = `translate(${-now.turn * reach / 0.6}px,${-now.speed * reach}px)`;
  }

  // Treat the robot as a circle against the walls, the name plate and the control.
  function collide() {
    const r = size() * 0.56, W = floor.clientWidth, H = floor.clientHeight;
    for (const el of solids) {
      const s = rectIn(el);
      const nx = clamp(bot.x, s.l, s.r), ny = clamp(bot.y, s.t, s.b);
      const dx = bot.x - nx, dy = bot.y - ny, d = Math.hypot(dx, dy);
      if (d >= r) continue;
      if (d > 0) { bot.x = nx + dx / d * r; bot.y = ny + dy / d * r; continue; }
      const out = [[bot.x - s.l, "x", s.l - r], [s.r - bot.x, "x", s.r + r], [bot.y - s.t, "y", s.t - r], [s.b - bot.y, "y", s.b + r]]
        .filter(([, axis, to]) => to >= r && to <= (axis === "x" ? W : H) - r).sort((a, b) => a[0] - b[0])[0];
      if (out) bot[out[1]] = out[2];
    }
    bot.x = clamp(bot.x, r, W - r);
    bot.y = clamp(bot.y, r, H - r);
  }

  function locate() {
    const found = areas.find(({ el, tape }) => {
      const s = rectIn(tape[1] && !tall.matches ? tape[1] : el);
      return bot.x > s.l && bot.x < s.r && bot.y > s.t && bot.y < s.b;
    }) || null;
    if (found === here) return;
    here?.tape.forEach((t) => t.classList.remove("in"));
    here = found;
    offer.classList.toggle("on", !!here);
    if (!here) { offer.innerHTML = '<span id="hint">Drive into a taped area to open that project.</span>'; return; }
    here.tape.forEach((t) => t.classList.add("in"));
    const { name, href, label, area } = here.el.dataset;
    const a = (to, text) => Object.assign(document.createElement("a"), { href: to, textContent: text });
    const links = [a(`#${area}`, "Details")];
    if (href) links.unshift(a(href, label));
    const span = Object.assign(document.createElement("span"), { id: "hint", textContent: `You're in ${name}. ` });
    offer.replaceChildren(span, ...links);
  }

  // Visible part of the floor, in floor coordinates.
  function view() {
    const f = floor.getBoundingClientRect(), pad = size() * 0.7;
    const bottom = tall.matches ? drive.getBoundingClientRect().top : innerHeight;
    return { top: -f.top + pad, bottom: bottom - f.top - pad };
  }
  function follow() {
    const v = view();
    const by = bot.y < v.top ? bot.y - v.top : bot.y > v.bottom ? bot.y - v.bottom : 0;
    if (by) scrollBy({ top: by, behavior: "instant" });
  }
  // If the robot is off screen when you start to drive, set it down where you can see it.
  function fetchRobot() {
    const v = view();
    if (bot.y >= v.top - size() && bot.y <= v.bottom + size()) return;
    const s = rectIn(start);
    bot.x = (s.l + s.r) / 2; bot.y = (v.top + v.bottom) / 2; bot.heading = 0;
    collide();
  }

  function tick(t) {
    const dt = Math.min(0.04, (t - last) / 1000); last = t;
    const ease = 1 - Math.exp(-dt * 11);
    for (const k of ["speed", "turn"]) {
      now[k] += (want[k] - now[k]) * ease;
      if (Math.abs(want[k] - now[k]) < 0.004) now[k] = want[k];
    }
    setMotors(now.speed, now.turn);

    // Differential drive: average of the sides moves it, difference of the sides turns it.
    const top = size() * 3.4, track = size() * 1.15;
    const vr = rightMotor.value * top, vl = leftMotor.value * top;
    const v = (vr + vl) / 2, spin = (vr - vl) / track;
    bot.heading -= spin * dt;
    bot.x += Math.sin(bot.heading) * v * dt;
    bot.y -= Math.cos(bot.heading) * v * dt;
    const roll = 100 / size();
    bot.rollL = (bot.rollL + vl * dt * roll) % 6; bot.rollR = (bot.rollR + vr * dt * roll) % 6;
    collide();
    if (want.speed || want.turn) follow();
    locate();
    draw();
    frame = want.speed || want.turn || now.speed || now.turn ? requestAnimationFrame(tick) : 0;
  }
  function go() {
    if (!moved) moved = true;
    if (!frame) { fetchRobot(); last = performance.now(); frame = requestAnimationFrame(tick); }
  }

  // Keyboard, only while the joystick has focus.
  const map = { ArrowUp: "u", KeyW: "u", ArrowDown: "d", KeyS: "d", ArrowLeft: "l", KeyA: "l", ArrowRight: "r", KeyD: "r" };
  function fromKeys() {
    want.speed = (keys.has("u") - keys.has("d")) * 0.8;
    want.turn = (keys.has("l") - keys.has("r")) * 0.4;
    go();
  }
  stick.addEventListener("keydown", (e) => {
    if (!map[e.code] || e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault();
    if (e.repeat || drag) return;
    keys.add(map[e.code]); fromKeys();
  });
  stick.addEventListener("keyup", (e) => { if (map[e.code] && keys.delete(map[e.code])) fromKeys(); });
  const stop = () => { keys.clear(); drag = null; want.speed = want.turn = 0; };
  stick.addEventListener("blur", stop);
  addEventListener("blur", stop);
  document.addEventListener("visibilitychange", stop);

  // Clicking bare carpet focuses the control, so the arrow keys work from there.
  floor.addEventListener("click", (e) => {
    if (!tall.matches && !e.target.closest("a,button,.plate") && !getSelection().toString()) stick.focus({ preventScroll: true });
  });

  // Joystick. Pushing right asks for a right turn, which is a negative turn in Lemi's two lines.
  function fromPointer(e) {
    const reach = stick.offsetWidth * 0.29;
    let x = (e.clientX - drag.x) / reach, y = (e.clientY - drag.y) / reach;
    const d = Math.hypot(x, y);
    if (d > 1) { x /= d; y /= d; }
    if (d < 0.08) x = y = 0;
    want.speed = -y; want.turn = -x * 0.6;
    go();
  }
  stick.addEventListener("pointerdown", (e) => {
    if (e.button || drag) return;
    e.preventDefault();
    stick.focus({ preventScroll: true, focusVisible: false });
    stick.setPointerCapture(e.pointerId);
    const r = stick.getBoundingClientRect();
    drag = { id: e.pointerId, x: r.left + r.width / 2, y: r.top + r.height / 2 };
    fromPointer(e);
  });
  stick.addEventListener("pointermove", (e) => { if (drag?.id === e.pointerId) fromPointer(e); });
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"])
    stick.addEventListener(type, (e) => { if (drag?.id === e.pointerId) stop(); });

  function place() {
    if (moved) { collide(); locate(); }
    else {
      const s = rectIn(start);
      bot.x = (s.l + s.r) / 2; bot.y = (s.t + s.b) / 2; bot.heading = tall.matches ? 0 : Math.PI / 2 - 0.18;
    }
    draw();
  }
  let wasTall = tall.matches;
  new ResizeObserver(() => {
    if (wasTall !== tall.matches) { wasTall = tall.matches; moved = false; here?.tape.forEach((t) => t.classList.remove("in")); here = null; offer.classList.remove("on"); }
    if (!frame) place();
  }).observe(floor);
  place();
})();
