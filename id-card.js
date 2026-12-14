/* Hanging ID card for jisan-rahman5.github.io */
(() => {
  const CONFIG = {
    name: "Jisan Rahman",
    title: "Operations · MIS & Data",
    cardId: "JR-01",
    accent: "#22d3ee",
    caption: "Grab the card ↑"
  };

  const css = `
  .idc-stage{position:relative;width:100%;height:540px;user-select:none;-webkit-user-select:none}
  .idc-stage svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}
  .idc-card{position:absolute;left:0;top:0;width:240px;padding:26px 16px 14px;border-radius:18px;
    background:linear-gradient(165deg,#0d1836,#050a1a);border:1px solid rgba(34,211,238,.55);
    box-shadow:0 22px 50px rgba(2,6,23,.75),0 0 30px rgba(34,211,238,.16);
    transform-origin:50% 0;cursor:grab;touch-action:none;z-index:5;
    font-family:'JetBrains Mono',ui-monospace,monospace;color:#e2e8f0}
  .idc-card:active{cursor:grabbing}
  .idc-clip{position:absolute;top:-9px;left:50%;width:34px;height:24px;margin-left:-17px;border-radius:6px;
    background:linear-gradient(#e2e8f0,#64748b)}
  .idc-clip::after{content:"";position:absolute;left:7px;right:7px;bottom:5px;height:5px;border-radius:3px;background:#050a1a}
  .idc-row{display:flex;justify-content:space-between;font-size:10px;color:#94a3b8;letter-spacing:.08em}
  .idc-live{color:#34d399}
  .idc-photo{position:relative;margin:10px 0 12px;padding:8px}
  .idc-photo img{display:block;width:100%;height:190px;object-fit:cover;object-position:top;border-radius:10px;pointer-events:none}
  .idc-photo::before,.idc-photo::after{content:"";position:absolute;width:16px;height:16px;border:2px solid ${CONFIG.accent}}
  .idc-photo::before{top:0;left:0;border-width:2px 0 0 2px}
  .idc-photo::after{right:0;bottom:0;border-width:0 2px 2px 0}
  .idc-title{font-size:10px;color:${CONFIG.accent};text-transform:uppercase;letter-spacing:.06em}
  .idc-name{font:700 24px/1.2 'Space Grotesk',sans-serif;color:#fff;margin:2px 0 10px}
  .idc-bars{width:64px;height:18px;background:repeating-linear-gradient(90deg,#cbd5e1 0 2px,transparent 2px 4px,#cbd5e1 4px 5px,transparent 5px 8px)}
  .idc-foot{display:flex;justify-content:space-between;align-items:end;font-size:10px;color:#94a3b8}
  .idc-cap{position:absolute;bottom:0;left:0;right:0;text-align:center;font:11px 'JetBrains Mono',monospace;color:#94a3b8}
  @media (max-width:640px){
    .idc-stage{height:420px}
    .idc-card{width:184px;padding:24px 12px 10px}
    .idc-photo img{height:136px}
    .idc-name{font-size:19px}
    .idc-title{font-size:9px}
  }`;

  function init() {
    const oldStage = document.getElementById("portrait-stage");
    const photo = oldStage && oldStage.querySelector("img");
    if (!photo) return;
    const column = oldStage.parentElement;
    const year = new Date().getFullYear();

    document.head.insertAdjacentHTML("beforeend", `<style>${css}</style>`);
    const stage = document.createElement("div");
    stage.className = "idc-stage";
    stage.innerHTML = `
      <svg aria-hidden="true">
        <path id="idc-strap" fill="none" stroke="${CONFIG.accent}" stroke-width="24" stroke-linejoin="round"/>
        <text font-family="JetBrains Mono,monospace" font-size="10" font-weight="600" fill="#02040b" dy="3.5">
          <textPath href="#idc-strap"></textPath>
        </text>
      </svg>
      <div class="idc-card">
        <div class="idc-clip"></div>
        <div class="idc-row"><span>ACCESS PASS</span><span class="idc-live">● AVAILABLE</span></div>
        <div class="idc-photo"><img alt="" draggable="false"></div>
        <div class="idc-title"></div>
        <div class="idc-name"></div>
        <div class="idc-foot"><span>ID · ${year} · ${CONFIG.cardId}</span><div class="idc-bars"></div></div>
      </div>
      <div class="idc-cap">${CONFIG.caption}</div>`;

    const card = stage.querySelector(".idc-card");
    const strap = stage.querySelector("#idc-strap");
    card.querySelector("img").src = photo.src;
    card.querySelector("img").alt = CONFIG.name;
    card.querySelector(".idc-title").textContent = CONFIG.title;
    card.querySelector(".idc-name").textContent = CONFIG.name;
    stage.querySelector("textPath").textContent =
      `${CONFIG.title.toUpperCase()} • ${CONFIG.name.toUpperCase()} • `.repeat(3);

    oldStage.style.display = "none";
    column.appendChild(stage);
    column.style.alignSelf = "start";
    column.style.paddingTop = "0";

    // Pull the strap's anchor up to the top edge of the hero panel
    const panel = column.closest(".glass-card");
    function lift() {
      column.style.marginTop = "0px";
      const gap = column.getBoundingClientRect().top - panel.getBoundingClientRect().top;
      column.style.marginTop = `${-gap}px`;
    }

    const SEG = 12, GRAVITY = 0.55, DAMP = 0.982, MAX = 16;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let points = [], len = 0, angle = 0, raf = 0, rest = 0, drag = null;

    function reset() {
      lift();
      len = innerWidth <= 640 ? 80 : 140;
      const cx = stage.clientWidth / 2;
      points = Array.from({ length: SEG + 1 }, (_, i) => {
        const x = cx + (reduced ? 0 : i * 8);
        const y = reduced ? (len / SEG) * i : i * 3;
        return { x, y, px: x, py: y };
      });
      angle = 0;
      draw();
      wake();
    }

    function step() {
      const seg = len / SEG;
      let moved = 0;
      for (let i = 1; i <= SEG; i++) {
        const p = points[i];
        if (drag && i === SEG) continue;
        let vx = (p.x - p.px) * DAMP, vy = (p.y - p.py) * DAMP;
        const speed = Math.hypot(vx, vy);
        if (speed > MAX) { vx *= MAX / speed; vy *= MAX / speed; }
        p.px = p.x; p.py = p.y;
        p.x += vx; p.y += vy + GRAVITY;
      }
      if (drag) {
        const p = points[SEG];
        p.px = p.x; p.py = p.y;
        p.x = drag.x; p.y = drag.y;
      }
      // Rope only pulls when stretched, never pushes
      for (let k = 0; k < 30; k++) {
        for (let i = 0; i < SEG; i++) {
          const a = points[i], b = points[i + 1];
          const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
          if (d <= seg) continue;
          const pull = (d - seg) / d;
          const aFixed = i === 0, bFixed = drag && i + 1 === SEG;
          const wa = aFixed ? 0 : bFixed ? 1 : 0.5;
          const wb = bFixed ? 0 : aFixed ? 1 : 0.5;
          a.x += dx * pull * wa; a.y += dy * pull * wa;
          b.x -= dx * pull * wb; b.y -= dy * pull * wb;
        }
      }
      for (const p of points) moved += Math.abs(p.x - p.px) + Math.abs(p.y - p.py);
      return moved;
    }

    function draw() {
      const end = points[SEG], prev = points[SEG - 1];
      const target = Math.atan2(-(end.x - prev.x), Math.max(end.y - prev.y, 1));
      angle += (target - angle) * 0.25;
      card.style.transform = `translate3d(${end.x - card.offsetWidth / 2}px,${end.y}px,0) rotate(${angle}rad)`;
      strap.setAttribute("d", "M" + points.map(p => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" L"));
    }

    function loop() {
      const moved = step();
      draw();
      rest = !drag && moved < 0.4 ? rest + 1 : 0;
      raf = rest > 60 ? 0 : requestAnimationFrame(loop);
    }

    function wake() {
      rest = 0;
      if (!raf && !reduced) raf = requestAnimationFrame(loop);
    }

    function local(e) {
      const r = stage.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    }

    let grab = { x: 0, y: 0 };
    card.addEventListener("pointerdown", e => {
      if (reduced) return;
      e.preventDefault();
      card.setPointerCapture(e.pointerId);
      const m = local(e), end = points[SEG];
      grab = { x: end.x - m.x, y: end.y - m.y };
      drag = { x: end.x, y: end.y };
      wake();
    });
    card.addEventListener("pointermove", e => {
      if (!drag) return;
      const m = local(e), a = points[0];
      let dx = m.x + grab.x - a.x, dy = m.y + grab.y - a.y;
      const d = Math.hypot(dx, dy), limit = len * 1.8;
      if (d > limit) { dx *= limit / d; dy *= limit / d; }
      drag = { x: a.x + dx, y: a.y + dy };
    });
    const release = () => {
      if (!drag) return;
      const p = points[SEG];
      p.px = p.x - (p.x - p.px) * 0.5;
      p.py = p.y - (p.y - p.py) * 0.5;
      drag = null;
      wake();
    };
    card.addEventListener("pointerup", release);
    card.addEventListener("pointercancel", release);

    let width = innerWidth;
    addEventListener("resize", () => {
      if (innerWidth !== width) { width = innerWidth; reset(); }
    });
    reset();
  }

  if (document.readyState === "complete") init();
  else addEventListener("load", init);
})();
