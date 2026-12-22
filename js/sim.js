// IMPROVE Academy — 2D tactical simulator (SVG). No dependencies.
(function () {
  const NS = "http://www.w3.org/2000/svg";
  const B = [0, 1.575];
  const el = (t, a = {}, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
  const lerp = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
  const ease = u => u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
  const bez = (a, c, b, u) => [(1 - u) ** 2 * a[0] + 2 * (1 - u) * u * c[0] + u * u * b[0], (1 - u) ** 2 * a[1] + 2 * (1 - u) * u * c[1] + u * u * b[1]];

  function drawCourt(svg) {
    el("rect", { x: -7.8, y: -0.3, width: 15.6, height: 10.9, rx: 0.15, class: "sim-floor" }, svg);
    const g = el("g", { class: "sim-lines" }, svg);
    el("line", { x1: -7.5, y1: 0, x2: 7.5, y2: 0 }, g);
    el("line", { x1: -7.5, y1: 0, x2: -7.5, y2: 10.6 }, g); el("line", { x1: 7.5, y1: 0, x2: 7.5, y2: 10.6 }, g);
    el("rect", { x: -2.45, y: 0, width: 4.9, height: 5.8 }, g);
    el("path", { d: "M -1.8 5.8 A 1.8 1.8 0 0 0 1.8 5.8" }, g);
    const yc = 1.575 + Math.sqrt(6.75 ** 2 - 6.6 ** 2);
    el("path", { d: `M -6.6 0 L -6.6 ${yc} A 6.75 6.75 0 0 0 6.6 ${yc} L 6.6 0` }, g);
    el("line", { x1: -0.9, y1: 1.2, x2: 0.9, y2: 1.2, class: "sim-board" }, svg);
    el("circle", { cx: 0, cy: 1.575, r: 0.23, class: "sim-rim" }, svg);
  }

  function pathD(a, b, via, type) {
    const c = via || [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const pts = []; for (let i = 0; i <= 30; i++) pts.push(bez(a, c, b, i / 30));
    if (type === "dribble") {
      let d = `M ${pts[0][0]} ${pts[0][1]}`;
      for (let i = 1; i < pts.length - 2; i++) {
        const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; const an = Math.atan2(y1 - y0, x1 - x0); const o = (i % 2 ? 1 : -1) * 0.16;
        d += ` L ${x1 - o * Math.sin(an)} ${y1 + o * Math.cos(an)}`;
      }
      return d + ` L ${pts[pts.length - 1][0]} ${pts[pts.length - 1][1]}`;
    }
    return `M ${a[0]} ${a[1]} Q ${c[0]} ${c[1]} ${b[0]} ${b[1]}`;
  }

  window.Sim = function (host, play, opts = {}) {
    host.innerHTML = "";
    host.classList.add("sim");
    const head = document.createElement("div"); head.className = "sim-head";
    head.innerHTML = `<span class="sim-cat">${play.cat}</span><span class="sim-title">${play.title}</span>`;
    if (!opts.quiz) host.appendChild(head);
    const wrap = document.createElement("div"); wrap.className = "sim-stage"; host.appendChild(wrap);
    const svg = el("svg", { viewBox: "-7.8 -0.3 15.6 10.9", class: "sim-svg" }); wrap.appendChild(svg);
    drawCourt(svg);
    const marks = el("g", {}, svg), dlayer = el("g", {}, svg), olayer = el("g", {}, svg), ballL = el("g", {}, svg);
    const cap = document.createElement("div"); cap.className = "sim-caption"; host.appendChild(cap);
    const over = document.createElement("div"); over.className = "sim-decide hidden"; host.appendChild(over);
    const ctr = document.createElement("div"); ctr.className = "sim-ctrl"; host.appendChild(ctr);
    const bRestart = document.createElement("button"); bRestart.className = "btn ghost sm"; bRestart.textContent = "↺ Restart";
    const bNext = document.createElement("button"); bNext.className = "btn sm"; bNext.textContent = "▶ Play";
    const dots = document.createElement("div"); dots.className = "sim-dots";
    ctr.append(bRestart, dots, bNext);

    let pos, dpos, holder, step, busy, answered;
    const ON = {}, DN = {};
    let ballEl;

    function mkPlayer(n) {
      const g = el("g", { class: "sim-o" }, olayer);
      el("circle", { r: 0.42 }, g); const t = el("text", { y: 0.17 }, g); t.textContent = n; return g;
    }
    function mkDef(n) {
      const g = el("g", { class: "sim-d" }, dlayer);
      el("path", { d: "M -0.28 -0.28 L 0.28 0.28 M 0.28 -0.28 L -0.28 0.28" }, g);
      const t = el("text", { x: 0.42, y: -0.22 }, g); t.textContent = n; return g;
    }
    const place = (g, p) => g.setAttribute("transform", `translate(${p[0]} ${p[1]})`);
    const ballPos = n => [pos[n][0] + 0.38, pos[n][1] - 0.38];

    function reset() {
      pos = JSON.parse(JSON.stringify(play.start)); dpos = JSON.parse(JSON.stringify(play.def || {}));
      holder = play.ball; step = 0; busy = false; answered = null; if (typeof recDone !== "undefined") recDone = false;
      olayer.innerHTML = ""; dlayer.innerHTML = ""; marks.innerHTML = ""; ballL.innerHTML = "";
      for (const n in dpos) { DN[n] = mkDef(n); place(DN[n], dpos[n]); }
      for (const n in pos) { ON[n] = mkPlayer(n); place(ON[n], pos[n]); }
      ballEl = el("circle", { r: 0.2, class: "sim-ball" }, ballL); place(ballEl, ballPos(holder));
      over.classList.add("hidden"); wrap.classList.remove("frozen"); cap.textContent = opts.quiz ? "Watch the play…" : "Press play to start.";
      bNext.textContent = "▶ Play"; bNext.disabled = false; renderDots();
    }
    function renderDots() {
      dots.innerHTML = play.steps.map((s, i) => `<i class="${i < step ? "on" : ""}${s.decide ? " q" : ""}"></i>`).join("");
    }
    function anim(dur, fn) {
      return new Promise(res => {
        const t0 = performance.now();
        const f = t => { const u = Math.min(1, (t - t0) / dur); fn(ease(u)); if (u < 1) requestAnimationFrame(f); else res(); };
        requestAnimationFrame(f);
      });
    }
    async function doStep() {
      if (busy || step >= play.steps.length) return;
      const s = play.steps[step]; busy = true; bNext.disabled = true;
      marks.innerHTML = "";
      cap.textContent = (opts.recognize && !recDone) ? "Watch the situation…" : (s.text || "");
      if (s.decide) { showDecide(s.decide); return; }
      const mv = (s.moves || []).map(m => ({ ...m, from: pos[m.p].slice() }));
      const dm = (s.dmoves || []).map(m => ({ ...m, from: dpos[m.d].slice() }));
      mv.forEach(m => {
        const d = pathD(m.from, m.to, m.via, m.type);
        const p = el("path", { d, class: "sim-mark " + m.type, "marker-end": m.type === "screen" ? "" : "url(#arr)" }, marks);
        if (m.type === "screen") {
          const an = Math.atan2(m.to[1] - (m.via || m.from)[1], m.to[0] - (m.via || m.from)[0]);
          el("line", { x1: m.to[0] - 0.4 * Math.sin(an), y1: m.to[1] + 0.4 * Math.cos(an), x2: m.to[0] + 0.4 * Math.sin(an), y2: m.to[1] - 0.4 * Math.cos(an), class: "sim-mark screen-bar" }, marks);
        }
      });
      if (mv.length || dm.length) {
        await anim(1200, u => {
          mv.forEach(m => { const c = m.via || [(m.from[0] + m.to[0]) / 2, (m.from[1] + m.to[1]) / 2]; pos[m.p] = bez(m.from, c, m.to, u); place(ON[m.p], pos[m.p]); });
          dm.forEach(m => { dpos[m.d] = lerp(m.from, m.to, u); place(DN[m.d], dpos[m.d]); });
          place(ballEl, ballPos(holder));
        });
      }
      if (s.pass) {
        const [a, b] = s.pass; const p0 = ballPos(a), p1 = ballPos(b);
        el("path", { d: `M ${pos[a][0]} ${pos[a][1]} L ${pos[b][0]} ${pos[b][1]}`, class: "sim-mark pass", "marker-end": "url(#arr)" }, marks);
        await anim(650, u => place(ballEl, lerp(p0, p1, u)));
        holder = b;
      }
      step++; renderDots(); busy = false; finishStep();
    }
    function finishStep() {
      if (step >= play.steps.length) {
        bNext.textContent = "✓ Done"; bNext.disabled = true;
        if (opts.onEnd) opts.onEnd(answered);
        return;
      }
      bNext.disabled = false; bNext.textContent = "Next ▶";
      if (opts.quiz || opts.auto) setTimeout(doStep, opts.quiz ? 500 : 900);
    }
    let recDone = false;
    function showDecide(d) {
      if (opts.recognize && !recDone) return showRecognize(d);
      over.classList.remove("hidden"); wrap.classList.add("frozen");
      over.innerHTML = `<div class="dz-tag">FREEZE · ${opts.recognize ? "STEP 2 · " : ""}DECIDE</div><div class="dz-q">${d.q}</div>` +
        d.options.map((o, i) => `<button class="dz-opt" data-i="${i}">${o}</button>`).join("") +
        (opts.timer ? `<div class="dz-timer"><i style="animation-duration:${opts.timer}s"></i></div>` : "");
      let tm;
      if (opts.timer) tm = setTimeout(() => pick(-1), opts.timer * 1000);
      over.querySelectorAll(".dz-opt").forEach(b => b.onclick = () => pick(+b.dataset.i));
      function pick(i) {
        clearTimeout(tm);
        answered = i === d.a;
        over.querySelectorAll(".dz-opt").forEach((b, k) => { b.disabled = true; if (k === d.a) b.classList.add("ok"); else if (k === i) b.classList.add("ko"); });
        const fb = document.createElement("div"); fb.className = "dz-fb " + (answered ? "ok" : "ko");
        fb.innerHTML = `<b>${answered ? "Right read." : i < 0 ? "Too slow." : "Not this time."}</b> ${d.why}`;
        over.appendChild(fb);
        const go = document.createElement("button"); go.className = "btn sm"; go.textContent = "See the play ▶";
        go.onclick = () => { over.classList.add("hidden"); wrap.classList.remove("frozen"); step++; renderDots(); busy = false; finishStep(); };
        over.appendChild(go);
        if (opts.onAnswer) opts.onAnswer(answered);
      }
    }
    function showRecognize(d) {
      const R = opts.recognize;
      over.classList.remove("hidden"); wrap.classList.add("frozen");
      over.innerHTML = `<div class="dz-tag">FREEZE · STEP 1 · RECOGNISE</div><div class="dz-q">What is this situation?</div>` +
        R.options.map((o, i) => `<button class="dz-opt" data-i="${i}">${o}</button>`).join("") +
        (opts.timer ? `<div class="dz-timer"><i style="animation-duration:${opts.timer}s"></i></div>` : "");
      let tm; if (opts.timer) tm = setTimeout(() => pick(-1), opts.timer * 1000);
      over.querySelectorAll(".dz-opt").forEach(b => b.onclick = () => pick(+b.dataset.i));
      function pick(i) {
        clearTimeout(tm); const ok = i === R.a; recDone = true;
        over.querySelectorAll(".dz-opt").forEach((b, k) => { b.disabled = true; if (k === R.a) b.classList.add("ok"); else if (k === i) b.classList.add("ko"); });
        const fb = document.createElement("div"); fb.className = "dz-fb " + (ok ? "ok" : "ko");
        fb.innerHTML = `<b>${ok ? "Recognised." : i < 0 ? "Too slow." : "Not this one."}</b> It is: ${R.options[R.a]}.`;
        over.appendChild(fb);
        const go = document.createElement("button"); go.className = "btn sm"; go.textContent = "Step 2 · What do you call? ▶";
        go.onclick = () => showDecide(d); over.appendChild(go);
        if (opts.onRecognize) opts.onRecognize(ok);
      }
    }
    // arrow marker
    const defs = el("defs", {}, svg);
    const mk = el("marker", { id: "arr", viewBox: "0 0 10 10", refX: 8, refY: 5, markerWidth: 4, markerHeight: 4, orient: "auto-start-reverse" }, defs);
    el("path", { d: "M 0 0 L 10 5 L 0 10 z", class: "sim-arrowhead" }, mk);
    bNext.onclick = doStep; bRestart.onclick = reset;
    reset();
    if (opts.quiz) { ctr.style.display = "none"; setTimeout(doStep, 600); }
    return { reset, play: doStep };
  };
})();
