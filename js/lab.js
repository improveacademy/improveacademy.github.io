// IMPROVE Academy — the new rooms: play & drill designer, roster simulator, coach certification,
// spaced review (ts-fsrs, MIT), IMPROVE Signals, shot lab (MediaPipe pose, Apache-2.0). Everything runs in the browser.
(function () {
  const NS = "http://www.w3.org/2000/svg";
  const BASKET = [0, 1.575];
  const V = "?v=6";
  const A = () => window.IA;
  const $ = s => document.querySelector(s);
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const L = () => { const S = A().S(); S.lab = S.lab || {}; const l = S.lab; l.boards = l.boards || []; l.roster = l.roster || null; l.cards = l.cards || {}; l.certs = l.certs || []; l.shots = l.shots || []; l.forms = l.forms || []; l.signals = l.signals || []; return l; };
  const save = () => A().save();
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
  const bez = (a, c, b, u) => [(1 - u) ** 2 * a[0] + 2 * (1 - u) * u * c[0] + u * u * b[0], (1 - u) ** 2 * a[1] + 2 * (1 - u) * u * c[1] + u * u * b[1]];
  const el = (t, a = {}, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
  const clone = o => JSON.parse(JSON.stringify(o));
  const uid = () => Math.random().toString(36).slice(2, 9);
  const download = (name, blob) => { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); };
  const loadScript = src => new Promise((res, rej) => { if (document.querySelector(`script[src="${src}"]`)) return res(); const s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); });

  // ---------- court ----------
  function court(svg) {
    const defs = el("defs", {}, svg);
    [["la", "#1b1d22"], ["lo", "#ff781c"], ["lw", "#ffffff"]].forEach(([id, c]) => {
      const m = el("marker", { id, viewBox: "0 0 10 10", refX: 8, refY: 5, markerWidth: 4, markerHeight: 4, orient: "auto-start-reverse" }, defs);
      el("path", { d: "M 0 0 L 10 5 L 0 10 z", fill: c }, m);
    });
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
  function arrow(layer, type, a, b, via) {
    const c = via || [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    if (type === "dribble") {
      const pts = []; for (let i = 0; i <= 30; i++) pts.push(bez(a, c, b, i / 30));
      let d = `M ${pts[0][0]} ${pts[0][1]}`;
      for (let i = 1; i < pts.length - 2; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; const an = Math.atan2(y1 - y0, x1 - x0); const o = (i % 2 ? 1 : -1) * 0.16; d += ` L ${x1 - o * Math.sin(an)} ${y1 + o * Math.cos(an)}`; }
      d += ` L ${b[0]} ${b[1]}`;
      return el("path", { d, class: "lb-ar dribble", "marker-end": "url(#lo)" }, layer);
    }
    if (type === "pass") return el("path", { d: `M ${a[0]} ${a[1]} L ${b[0]} ${b[1]}`, class: "lb-ar pass", "marker-end": "url(#la)" }, layer);
    if (type === "screen") {
      el("path", { d: `M ${a[0]} ${a[1]} Q ${c[0]} ${c[1]} ${b[0]} ${b[1]}`, class: "lb-ar screen" }, layer);
      const an = Math.atan2(b[1] - c[1], b[0] - c[0]);
      return el("line", { x1: b[0] - 0.42 * Math.sin(an), y1: b[1] + 0.42 * Math.cos(an), x2: b[0] + 0.42 * Math.sin(an), y2: b[1] - 0.42 * Math.cos(an), class: "lb-ar screen bar" }, layer);
    }
    if (type === "def") return el("path", { d: `M ${a[0]} ${a[1]} L ${b[0]} ${b[1]}`, class: "lb-ar def", "marker-end": "url(#la)" }, layer);
    return el("path", { d: `M ${a[0]} ${a[1]} Q ${c[0]} ${c[1]} ${b[0]} ${b[1]}`, class: "lb-ar cut", "marker-end": "url(#la)" }, layer);
  }
  function oDot(layer, n, p, cls = "") { const g = el("g", { class: "sim-o " + cls, transform: `translate(${p[0]} ${p[1]})`, "data-o": n }, layer); el("circle", { r: 0.42 }, g); const t = el("text", { y: 0.17 }, g); t.textContent = n; return g; }
  function xDot(layer, n, p, cls = "") { const g = el("g", { class: "sim-d lb-x " + cls, transform: `translate(${p[0]} ${p[1]})`, "data-x": n }, layer); el("circle", { r: 0.42, class: "hit" }, g); el("path", { d: "M -0.28 -0.28 L 0.28 0.28 M 0.28 -0.28 L -0.28 0.28" }, g); const t = el("text", { x: 0.42, y: -0.22 }, g); t.textContent = n; return g; }
  const ballDot = (layer, p) => el("circle", { r: 0.2, class: "sim-ball", cx: p[0] + 0.38, cy: p[1] - 0.38 }, layer);
  function svgPoint(svg, e) { const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const q = pt.matrixTransform(svg.getScreenCTM().inverse()); return [clamp(q.x, -7.3, 7.3), clamp(q.y, 0.3, 10.3)]; }
  const DEF_START = { 1: [0, 8.2], 2: [-5.0, 5.8], 3: [5.0, 5.8], 4: [-2.0, 2.6], 5: [2.0, 2.6] };
  const O_START = { 1: [0, 9.2], 2: [-5.6, 6.3], 3: [5.6, 6.3], 4: [-6.9, 0.9], 5: [2.2, 2.2] };
  const isThree = p => { const d = dist(p, BASKET); return (Math.abs(p[0]) >= 6.6 && p[1] < 3.0) || d >= 6.75; };

  // ======================================================================
  // 1. PLAY & DRILL DESIGNER (coach Briefing Room)
  // ======================================================================
  // Board format = the simulator format (PLAYS): { title, cat, start, def, ball, steps: [{ text, moves, dmoves, pass, decide }] }
  function stateAt(b, k) { // positions and ball holder after steps[0..k-1]
    const pos = clone(b.start), dpos = clone(b.def || {}); let holder = b.ball;
    for (let i = 0; i < k; i++) { const s = b.steps[i]; if (!s) break; (s.moves || []).forEach(m => pos[m.p] = m.to.slice()); (s.dmoves || []).forEach(m => dpos[m.d] = m.to.slice()); if (s.pass) holder = s.pass[1]; }
    return { pos, dpos, holder };
  }
  function boardChecks(b) {
    const out = [];
    b.steps.forEach((s, i) => {
      if (s.decide) return;
      const before = stateAt(b, i), after = stateAt(b, i + 1);
      const ids = Object.keys(after.pos);
      for (let a = 0; a < ids.length; a++) for (let c = a + 1; c < ids.length; c++) if (dist(after.pos[ids[a]], after.pos[ids[c]]) < 0.7) out.push(`Step ${i + 1}: ${ids[a]} and ${ids[c]} end on top of each other.`);
      if (s.pass) {
        const [p, r] = s.pass; const len = dist(after.pos[p], after.pos[r]);
        if (len > 8) out.push(`Step ${i + 1}: pass ${p}→${r} is ${len.toFixed(1)} m. Too long to be realistic (max about 8 m).`);
        if (before.holder !== p && !(s.moves || []).length) out.push(`Step ${i + 1}: ${p} does not have the ball.`);
        Object.values(after.dpos).forEach(d => { const t = segDist(d, after.pos[p], after.pos[r]); if (t < 0.6) out.push(`Step ${i + 1}: a defender sits in the lane of the pass ${p}→${r}.`); });
      }
      (s.moves || []).forEach(m => { if (m.type === "dribble" && m.p !== before.holder) out.push(`Step ${i + 1}: ${m.p} dribbles without the ball.`); });
    });
    return [...new Set(out)];
  }
  function segDist(p, a, b) { const dx = b[0] - a[0], dy = b[1] - a[1]; const l2 = dx * dx + dy * dy || 1; let t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2; t = clamp(t, 0.08, 0.92); return dist(p, [a[0] + t * dx, a[1] + t * dy]); }
  function newBoard(from) {
    if (from && window.PLAYS[from]) { const p = clone(window.PLAYS[from]); return { id: uid(), title: p.title + " (my version)", cat: p.cat, start: p.start, def: p.def || {}, ball: p.ball, steps: p.steps, notes: "" }; }
    return { id: uid(), title: "New play", cat: "My playbook", start: clone(O_START), def: {}, ball: 1, steps: [{ text: "", moves: [] }], notes: "" };
  }
  function boardList() {
    const l = L();
    A().app.innerHTML = `<a href="#arena-coach" class="muted">← Arena map</a><div class="kicker" style="margin-top:10px">Briefing Room · Play & drill designer</div><h2>Draw it. Run it. Teach it.</h2>
      <p class="muted">Draw your sets, drills and game situations on the court, step by step. Add a freeze question, then run it in the simulator like the plays of the Film Room. Your boards stay on this device; export them to share.</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin:14px 0"><button class="btn" id="nb">+ New board</button>
        <label class="btn ghost">Import a board (.json)<input type="file" id="imp" accept=".json,application/json" hidden></label>
        <select id="tpl" class="lb-sel"><option value="">Start from a play of the library…</option>${Object.entries(window.PLAYS).map(([id, p]) => `<option value="${id}">${esc(p.cat)} · ${esc(p.title)}</option>`).join("")}</select></div>
      ${l.boards.length ? `<div class="grid g2">${l.boards.map(b => `<div class="card"><div class="kicker">${esc(b.cat)}</div><h3>${esc(b.title)}</h3><p class="muted small">${b.steps.length} steps${b.steps.some(s => s.decide) ? " · freeze question" : ""}</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn sm" href="#coach-board-${b.id}">Edit</a><a class="btn ghost sm" href="#coach-board-${b.id}-run">Run ▶</a><a class="btn ghost sm" href="#coach-roster-${b.id}">Test with my roster</a></div></div>`).join("")}</div>` : `<div class="notice">No board yet. Create one, or start from a play of the library and make it yours.</div>`}`;
    $("#nb").onclick = () => { const b = newBoard(); l.boards.unshift(b); save(); A().go("#coach-board-" + b.id); };
    $("#tpl").onchange = e => { if (!e.target.value) return; const b = newBoard(e.target.value); l.boards.unshift(b); save(); A().go("#coach-board-" + b.id); };
    $("#imp").onchange = async e => { const f = e.target.files[0]; if (!f) return; try { const b = JSON.parse(await f.text()); if (!b.start || !Array.isArray(b.steps)) throw 0; b.id = uid(); l.boards.unshift(b); save(); A().go("#coach-board-" + b.id); } catch (_) { alert("This file is not an IMPROVE board."); } };
  }
  function boardRun(b) {
    A().app.innerHTML = `<a href="#coach-board-${b.id}" class="muted">← Back to the board</a><div id="run"></div><div class="notice">This is how your players, or the coaches you train, will see it.</div>`;
    window.Sim($("#run"), b);
  }
  function boardEdit(id, sub) {
    const l = L(); const b = l.boards.find(x => x.id === id); if (!b) return A().go("#coach-board");
    if (sub === "run") return boardRun(b);
    let k = 0; // 0 = setup, i>0 = step i
    let tool = "cut", passFrom = null, drag = null;
    const app = A().app;
    app.innerHTML = `<a href="#coach-board" class="muted">← My boards</a>
      <div class="lb-head"><input id="bt" class="lb-title" value="${esc(b.title)}" aria-label="Title"><input id="bc" class="lb-cat" value="${esc(b.cat)}" aria-label="Category"></div>
      <div class="lb-wrap"><div class="lb-main">
        <div class="lb-steps" id="steps"></div>
        <div class="lb-tools" id="tools"></div>
        <div class="sim-stage"><svg viewBox="-7.8 -0.3 15.6 10.9" class="sim-svg lb-svg" id="bsvg"></svg></div>
        <p class="muted small" id="hint"></p>
        <input id="stext" class="lb-text" placeholder="What happens in this step? (one sentence, shown as the caption)">
      </div>
      <div class="lb-side">
        <div class="card"><h3>Freeze question</h3><p class="muted small">Freeze the play at the current step and ask for the right call.</p><div id="dz"></div></div>
        <div class="card"><h3>Checks</h3><div id="chk"></div></div>
        <div class="card"><h3>Coaching notes</h3><textarea id="notes" class="lb-notes" placeholder="When to call it, personnel, keys…">${esc(b.notes || "")}</textarea></div>
        <div class="card" style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn sm" href="#coach-board-${b.id}-run">Run ▶</a><a class="btn ghost sm" href="#coach-roster-${b.id}">Test with my roster</a><button class="btn ghost sm" id="png">Image (.png)</button><button class="btn ghost sm" id="json">Share (.json)</button><button class="btn ghost sm" id="del">Delete</button></div>
      </div></div>`;
    const svg = $("#bsvg"); court(svg);
    const ghosts = el("g", {}, svg), arrows = el("g", {}, svg), dl = el("g", {}, svg), ol = el("g", {}, svg), bl = el("g", {}, svg);
    const steps = () => b.steps.filter(s => !s.decide);
    const realIndex = i => { let n = 0; for (let j = 0; j < b.steps.length; j++) { if (b.steps[j].decide) continue; if (++n === i) return j; } return -1; };
    const cur = () => k ? b.steps[realIndex(k)] : null;
    function render() {
      $("#steps").innerHTML = `<button class="${k === 0 ? "on" : ""}" data-k="0">Set-up</button>` + steps().map((s, i) => `<button class="${k === i + 1 ? "on" : ""}" data-k="${i + 1}">Step ${i + 1}</button>`).join("") + `<button data-add="1">+ Step</button>${k ? `<button data-rm="1" title="Delete this step">✕</button>` : ""}`;
      const T = k ? [["cut", "Cut"], ["dribble", "Dribble"], ["screen", "Screen"], ["pass", "Pass"], ["def", "Defense move"], ["erase", "Erase"]] : [["setup", "Place players"], ["ball", "Give the ball"], ["defense", Object.keys(b.def || {}).length ? "Remove defense" : "Add defense"]];
      if (!T.some(t => t[0] === tool)) tool = T[0][0];
      $("#tools").innerHTML = T.map(([v, n]) => `<button class="${tool === v ? "on" : ""} t-${v}" data-t="${v}">${n}</button>`).join("");
      $("#hint").textContent = ({ setup: "Drag the players to their starting spots.", ball: "Tap the player who starts with the ball.", cut: "Drag a player to where he cuts.", dribble: "Drag the ball handler to where he dribbles.", screen: "Drag the screener to the spot of the screen.", pass: passFrom ? `Tap the receiver of ${passFrom}'s pass.` : "Tap the passer, then the receiver.", def: "Drag a defender to where he goes.", erase: "Tap a player to remove his action in this step." })[tool] || "";
      const ri = k ? realIndex(k) : 0;
      $("#stext").style.display = k ? "" : "none"; if (k) $("#stext").value = cur().text || "";
      const st = stateAt(b, ri), after = k ? stateAt(b, ri + 1) : st;
      ghosts.innerHTML = arrows.innerHTML = dl.innerHTML = ol.innerHTML = bl.innerHTML = "";
      if (k) { (cur().moves || []).forEach(m => { oDot(ghosts, m.p, st.pos[m.p], "ghost"); arrow(arrows, m.type, st.pos[m.p], m.to, m.via); }); (cur().dmoves || []).forEach(m => arrow(arrows, "def", st.dpos[m.d], m.to)); if (cur().pass) arrow(arrows, "pass", after.pos[cur().pass[0]], after.pos[cur().pass[1]]); }
      for (const n in after.dpos) xDot(dl, n, after.dpos[n]);
      for (const n in after.pos) oDot(ol, n, after.pos[n], passFrom == n ? "sel" : "");
      ballDot(bl, after.pos[after.holder]);
      // freeze question for this step
      const dzi = k ? b.steps.findIndex((s, j) => j > ri && s.decide && (j === ri + 1)) : -1;
      const dz = dzi >= 0 ? b.steps[dzi].decide : null;
      $("#dz").innerHTML = !k ? `<p class="muted small">Go to a step first.</p>` : `<label class="small">Question</label><input id="dq" class="lb-text" value="${esc(dz?.q || "")}" placeholder="What is the right read for 1?">
        ${[0, 1, 2].map(i => `<div class="lb-opt"><input type="radio" name="da" value="${i}" ${(dz?.a ?? 0) === i ? "checked" : ""} title="Correct answer"><input class="lb-text" data-o="${i}" value="${esc(dz?.options?.[i] || "")}" placeholder="Option ${i + 1}"></div>`).join("")}
        <label class="small">Why (shown after the answer)</label><input id="dw" class="lb-text" value="${esc(dz?.why || "")}">
        <div style="display:flex;gap:8px;margin-top:8px"><button class="btn sm" id="dsave">${dz ? "Update" : "Add after this step"}</button>${dz ? `<button class="btn ghost sm" id="drm">Remove</button>` : ""}</div>`;
      if (k) {
        $("#dsave").onclick = () => { const q = $("#dq").value.trim(); const options = [0, 1, 2].map(i => app.querySelector(`[data-o="${i}"]`).value.trim()).filter(Boolean); if (!q || options.length < 2) return alert("Write the question and at least 2 options."); const a = +(app.querySelector('[name="da"]:checked')?.value || 0); const d = { q, options, a: Math.min(a, options.length - 1), why: $("#dw").value.trim() }; if (dzi >= 0) b.steps[dzi].decide = d; else b.steps.splice(ri + 1, 0, { text: "Freeze.", decide: d }); save(); render(); };
        if (dz) $("#drm").onclick = () => { b.steps.splice(dzi, 1); save(); render(); };
      }
      const c = boardChecks(b); $("#chk").innerHTML = c.length ? `<ul class="lb-warn">${c.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : `<p class="small" style="color:var(--grn)">✓ Spacing, passes and ball OK.</p>`;
      app.querySelectorAll("[data-k]").forEach(x => x.onclick = () => { k = +x.dataset.k; passFrom = null; render(); });
      app.querySelector("[data-add]").onclick = () => { const ri2 = k ? realIndex(k) : -1; let j = ri2 + 1; while (b.steps[j] && b.steps[j].decide) j++; b.steps.splice(k ? j : b.steps.length, 0, { text: "", moves: [] }); k = k ? k + 1 : steps().length; save(); render(); };
      const rm = app.querySelector("[data-rm]"); if (rm) rm.onclick = () => { if (steps().length <= 1) return; const ri2 = realIndex(k); b.steps.splice(ri2, b.steps[ri2 + 1]?.decide ? 2 : 1); k = Math.max(0, k - 1); save(); render(); };
      app.querySelectorAll("[data-t]").forEach(x => x.onclick = () => {
        if (x.dataset.t === "defense") { if (Object.keys(b.def || {}).length) { b.def = {}; b.steps.forEach(s => delete s.dmoves); } else b.def = clone(DEF_START); save(); return render(); }
        tool = x.dataset.t; passFrom = null; render();
      });
    }
    function setMove(p, to) {
      const s = cur(); s.moves = s.moves || []; let m = s.moves.find(x => x.p == p);
      if (!m) { m = { p: +p, to, type: tool }; s.moves.push(m); } else { m.to = to; m.type = tool; }
      delete m.via;
    }
    svg.addEventListener("pointerdown", e => {
      const g = e.target.closest("[data-o],[data-x]"); if (!g || g.classList.contains("ghost")) return;
      const o = g.dataset.o, x = g.dataset.x;
      if (tool === "ball" && o) { b.ball = +o; save(); return render(); }
      if (tool === "pass" && o) {
        if (!passFrom) { passFrom = o; return render(); }
        if (passFrom !== o) cur().pass = [+passFrom, +o]; passFrom = null; save(); return render();
      }
      if (tool === "erase") { const s = cur(); if (o) { s.moves = (s.moves || []).filter(m => m.p != o); if (s.pass && (s.pass[0] == o || s.pass[1] == o)) delete s.pass; } if (x && s.dmoves) s.dmoves = s.dmoves.filter(m => m.d != x); save(); return render(); }
      if (o && ["setup", "cut", "dribble", "screen"].includes(tool)) drag = { o };
      else if (x && (tool === "setup" || tool === "def")) drag = { x };
      if (drag) { svg.setPointerCapture(e.pointerId); e.preventDefault(); }
    });
    svg.addEventListener("pointermove", e => {
      if (!drag) return; const p = svgPoint(svg, e).map(v => Math.round(v * 10) / 10);
      if (k === 0) { if (drag.o) b.start[drag.o] = p; else b.def[drag.x] = p; }
      else if (drag.o) setMove(drag.o, p);
      else { const s = cur(); s.dmoves = s.dmoves || []; const m = s.dmoves.find(z => z.d == drag.x); if (m) m.to = p; else s.dmoves.push({ d: +drag.x, to: p }); }
      render();
    });
    const end = () => { if (drag) { drag = null; save(); render(); } };
    svg.addEventListener("pointerup", end); svg.addEventListener("pointercancel", end);
    $("#bt").oninput = e => { b.title = e.target.value; save(); };
    $("#bc").oninput = e => { b.cat = e.target.value; save(); };
    $("#notes").oninput = e => { b.notes = e.target.value; save(); };
    $("#stext").oninput = e => { if (cur()) { cur().text = e.target.value; save(); } };
    $("#json").onclick = () => { const o = clone(b); delete o.id; download((b.title || "board").replace(/[^\w -]/g, "") + ".json", new Blob([JSON.stringify(o, null, 1)], { type: "application/json" })); };
    $("#png").onclick = () => svgToPng(svg, (b.title || "board").replace(/[^\w -]/g, "") + ".png");
    $("#del").onclick = () => { if (!confirm("Delete this board?")) return; l.boards = l.boards.filter(x => x.id !== b.id); save(); A().go("#coach-board"); };
    render();
  }
  function svgToPng(svg, name) {
    const c = svg.cloneNode(true); const css = [...document.styleSheets].map(s => { try { return [...s.cssRules].map(r => r.cssText).filter(t => /sim-|lb-/.test(t)).join("\n"); } catch (_) { return ""; } }).join("\n");
    const st = document.createElementNS(NS, "style"); st.textContent = css.replace(/var\(--or\)/g, "#ff781c").replace(/var\(--yel\)/g, "#fac943"); c.insertBefore(st, c.firstChild);
    c.setAttribute("width", 1560); c.setAttribute("height", 1090);
    const img = new Image(); img.onload = () => { const cv = document.createElement("canvas"); cv.width = 1560; cv.height = 1090; cv.getContext("2d").drawImage(img, 0, 0); cv.toBlob(bl => download(name, bl)); };
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(c));
  }

  // ======================================================================
  // 2. ROSTER SIMULATOR (coach Practice Court): your players, your play, three defenses
  // ======================================================================
  const POSS = ["PG", "SG", "SF", "PF", "C"];
  const RATINGS = [["spd", "Speed"], ["sht", "3-point"], ["mid", "Mid-range"], ["fin", "Finishing"], ["pas", "Passing"], ["dfn", "Defense"]];
  const SAMPLE = [
    ["Point guard", "PG", 180, 5, 3, 3, 3, 5, 3], ["Shooter", "SG", 188, 4, 5, 4, 2, 3, 3], ["Wing", "SF", 196, 4, 3, 3, 4, 3, 4], ["Stretch four", "PF", 201, 3, 4, 3, 3, 3, 3],
    ["Center", "C", 208, 2, 1, 2, 5, 3, 4], ["Backup guard", "PG", 178, 4, 3, 2, 3, 4, 3], ["Slasher", "SF", 193, 5, 2, 2, 5, 2, 3], ["Backup big", "C", 204, 2, 1, 3, 4, 2, 3]
  ].map((r, i) => ({ id: "p" + i, name: r[0], pos: r[1], h: r[2], spd: r[3], sht: r[4], mid: r[5], fin: r[6], pas: r[7], dfn: r[8] }));
  const roster = () => { const l = L(); if (!l.roster) { l.roster = { players: clone(SAMPLE), five: ["p0", "p1", "p2", "p3", "p4"], opp: 3 }; save(); } return l.roster; };
  const DEFENSES = { man: "Man-to-man (help & drop)", switch: "Man-to-man (switch everything)", zone: "2-3 zone" };
  const ZONE = [[-1.9, 6.3], [1.9, 6.3], [-4.2, 2.8], [4.2, 2.8], [0, 2.3]];
  const allPlays = () => { const o = {}; Object.entries(window.PLAYS).forEach(([id, p]) => o[id] = p); L().boards.forEach(b => o["b_" + b.id] = b); return o; };

  // Defensive rules → target spot for each defender
  function defTargets(scheme, off, ball, assign, ctx, oppDef) {
    const T = {};
    if (scheme === "zone") {
      const bx = off[ball][0], by = off[ball][1];
      const spots = ZONE.map(([x, y], i) => [clamp(x + bx * (i < 2 ? 0.3 : 0.22), -6.8, 6.8), clamp(y + (by - 6) * (i < 2 ? 0.15 : 0.05), 1.2, 7.5)]);
      let near = 0, nd = 1e9; spots.forEach((s, i) => { const d = dist(s, off[ball]); if (d < nd) { nd = d; near = i; } });
      spots[near] = lerp(off[ball], BASKET, 1.0 / Math.max(1, dist(off[ball], BASKET)));
      for (let i = 1; i <= 5; i++) T[i] = spots[i - 1];
      return T;
    }
    for (let d = 1; d <= 5; d++) {
      const o = assign[d], p = off[o]; const toB = dist(p, BASKET) || 1;
      const towardBasket = (q, m) => lerp(q, BASKET, Math.min(0.9, m / (dist(q, BASKET) || 1)));
      if (o == ball) T[d] = towardBasket(p, 1.0 + (5 - oppDef) * 0.1);
      else {
        const db = dist(p, off[ball]);
        if (db < 6.5) T[d] = lerp(towardBasket(p, 0.8), off[ball], 1.1 / db); // one pass away: deny
        else T[d] = lerp(p, lerp(off[ball], BASKET, 0.6), 0.45); // two passes away: help line
      }
      if (scheme === "man" && ctx.screener == o && ctx.handler != null) T[d] = lerp(BASKET, off[ctx.handler], 0.42); // drop coverage
      void toB;
    }
    return T;
  }
  // Run a play with a defense. Returns frames (for drawing) and the final state.
  function simulate(play, scheme, five, oppDef, noise = 0, keepFrames = true) {
    const players = five; // slot 1..5 -> player
    const off = clone(play.start); let ball = play.ball;
    const assign = { 1: 1, 2: 2, 3: 3, 4: 4, 5: 5 };
    const dpos = {}; for (let d = 1; d <= 5; d++) dpos[d] = scheme === "zone" ? ZONE[d - 1].slice() : lerp(off[d], BASKET, 1.2 / (dist(off[d], BASKET) || 1));
    const frames = []; const dt = 1 / 30; const events = [];
    const dSpeed = 3.2 + 0.35 * oppDef;
    const steps = play.steps.filter(s => !s.decide);
    const push = (txt, marks) => { if (keepFrames) frames.push({ off: clone(off), dpos: clone(dpos), ball, txt, marks }); };
    for (const s of steps) {
      const mv = (s.moves || []).map(m => ({ ...m, from: off[m.p].slice() }));
      const T = Math.max(0.8, ...mv.map(m => dist(m.from, m.to) / (2.6 + 0.55 * (players[m.p]?.spd || 3))));
      const ctx = { screener: null, handler: null };
      const sc = mv.find(m => m.type === "screen"); if (sc) { ctx.screener = sc.p; ctx.handler = ball; }
      const lag = 0.25 + noise * Math.random() * 0.4; const jit = {}; for (let d = 1; d <= 5; d++) jit[d] = 1 + noise * (Math.random() - 0.5) * 0.5;
      for (let t = 0; t <= T + 1e-6; t += dt) {
        const u = Math.min(1, t / T); const e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
        mv.forEach(m => { off[m.p] = bez(m.from, m.via || lerp(m.from, m.to, 0.5), m.to, e); });
        if (t > lag) {
          const tg = defTargets(scheme, off, ball, assign, ctx, oppDef);
          for (let d = 1; d <= 5; d++) {
            let sp = dSpeed * (0.85 + 0.06 * oppDef) * jit[d];
            if (sc && assign[d] == ball && scheme !== "zone") sp *= 0.55; // fighting through the screen
            const v = [tg[d][0] - dpos[d][0], tg[d][1] - dpos[d][1]]; const n = Math.hypot(...v);
            if (n > 1e-3) { const st = Math.min(n, sp * dt); dpos[d] = [dpos[d][0] + v[0] / n * st, dpos[d][1] + v[1] / n * st]; }
          }
          // nobody overlaps
          for (let d = 1; d <= 5; d++) for (let o = 1; o <= 5; o++) { const q = dist(dpos[d], off[o]); if (q < 0.62 && q > 1e-4) dpos[d] = lerp(off[o], dpos[d], 0.62 / q); }
          for (let a = 1; a <= 5; a++) for (let b2 = a + 1; b2 <= 5; b2++) { const q = dist(dpos[a], dpos[b2]); if (q < 0.62 && q > 1e-4) { const mid = lerp(dpos[a], dpos[b2], 0.5); dpos[a] = lerp(mid, dpos[a], 0.31 / (q / 2)); dpos[b2] = lerp(mid, dpos[b2], 0.31 / (q / 2)); } }
        }
        if (Math.round(t / dt) % 2 === 0) push(s.text || "", mv);
      }
      if (sc && scheme === "switch") { const a = Object.keys(assign).find(d => assign[d] == sc.p), b2 = Object.keys(assign).find(d => assign[d] == ctx.handler); if (a && b2) { [assign[a], assign[b2]] = [assign[b2], assign[a]]; events.push(`Switch on the screen: X${a} now guards ${assign[a]}, X${b2} guards ${assign[b2]}.`); } }
      if (sc && scheme === "man") events.push(`Drop coverage: X${Object.keys(assign).find(d => assign[d] == sc.p)} sinks to protect the rim.`);
      if (s.pass) {
        const [a, r] = s.pass; const risk = passRisk(off[a], off[r], dpos);
        events.push(risk > 0.25 ? `Risky pass ${a}→${r}: a defender is in the lane.` : `Pass ${a}→${r}.`);
        const p0 = off[a].slice(), p1 = off[r].slice(); ball = r;
        for (let t = 0; t <= 0.5; t += dt * 2) push(s.text || "", [{ pass: [p0, p1] }]);
      }
    }
    push("Freeze.", []);
    return { frames, off, dpos, ball, events };
  }
  function passRisk(a, b, dpos) { let r = 0; Object.values(dpos).forEach(d => { const q = segDist(d, a, b); if (q < 0.9) r = Math.max(r, 0.45 * (1 - q / 0.9) + 0.1); }); if (dist(a, b) > 8) r += 0.2; return clamp(r, 0, 0.8); }
  function options(state, five) {
    const { off, dpos, ball } = state; const out = [];
    for (let o = 1; o <= 5; o++) {
      const p = off[o], pl = five[o]; const open = Math.min(...Object.values(dpos).map(d => dist(d, p)));
      const dR = dist(p, BASKET); const three = isThree(p);
      const type = dR < 2.0 ? "rim" : three ? "3pt" : "mid";
      let fg = type === "rim" ? 0.40 + 0.07 * pl.fin : type === "3pt" ? 0.18 + 0.045 * pl.sht : 0.24 + 0.05 * pl.mid;
      if (type === "3pt" && dR > 8.2) fg *= 0.7;
      fg *= open < 1.0 ? 0.62 : open < 1.8 ? 0.85 : open < 3 ? 1 : 1.07;
      const pts = type === "3pt" ? 3 : 2; const risk = o === ball ? 0 : passRisk(off[ball], p, dpos) * (1.25 - 0.08 * five[ball].pas);
      out.push({ o, name: pl.name, type, open, fg: clamp(fg, 0.05, 0.85), risk: clamp(risk, 0, 0.8), ev: clamp(fg, 0.05, 0.85) * pts * (1 - clamp(risk, 0, 0.8)) });
    }
    return out.sort((a, b) => b.ev - a.ev);
  }
  function drawFrame(svg, f, layers) {
    const [ml, dl, ol, bl] = layers; ml.innerHTML = dl.innerHTML = ol.innerHTML = bl.innerHTML = "";
    (f.marks || []).forEach(m => { if (m.pass) arrow(ml, "pass", m.pass[0], m.pass[1]); else arrow(ml, m.type, m.from, m.to, m.via); });
    for (const d in f.dpos) xDot(dl, d, f.dpos[d]);
    for (const o in f.off) oDot(ol, o, f.off[o]);
    ballDot(bl, f.off[f.ball]);
  }
  function rosterView(pre) {
    const R = roster(); const plays = allPlays(); const app = A().app;
    let playId = pre && (plays[pre] ? pre : plays["b_" + pre] ? "b_" + pre : null) || Object.keys(plays)[0];
    let scheme = "man";
    const five = () => { const o = {}; R.five.forEach((id, i) => o[i + 1] = R.players.find(p => p.id === id) || R.players[i]); return o; };
    app.innerHTML = `<a href="#arena-coach" class="muted">← Arena map</a><div class="kicker" style="margin-top:10px">Practice Court · Roster simulator</div><h2>Your players. Your play. Three defenses.</h2>
      <p class="muted">Build your roster with the real strengths of your players. Pick five, pick a play, pick a defense: the defense reacts with its own rules. When the play freezes, decide who gets the shot, then see what the numbers say.</p>
      <div class="grid g2" style="align-items:start">
        <div><div class="card"><h3>1 · My roster</h3><div class="ros" id="ros"></div><div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><button class="btn ghost sm" id="addp">+ Player</button><button class="btn ghost sm" id="resetr">Sample roster</button></div></div></div>
        <div><div class="card"><h3>2 · The possession</h3>
          <label class="small">Play</label><select id="pl" class="lb-sel wide">${Object.entries(plays).map(([id, p]) => `<option value="${id}" ${id === playId ? "selected" : ""}>${id.startsWith("b_") ? "★ " : ""}${esc(p.cat)} · ${esc(p.title)}</option>`).join("")}</select>
          <label class="small">Defense</label><div class="lb-tools" id="sch">${Object.entries(DEFENSES).map(([k2, n]) => `<button data-s="${k2}" class="${k2 === scheme ? "on" : ""}">${n}</button>`).join("")}</div>
          <label class="small">Opponent level: <b id="ovl">${R.opp}</b> / 5</label><input type="range" min="1" max="5" value="${R.opp}" id="opp" class="range">
          <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><button class="btn" id="run">▶ Run the possession</button><button class="btn ghost" id="cmp">Compare the 3 defenses</button></div></div></div>
      </div>
      <div class="card" style="margin-top:14px"><div class="sim-stage" id="stage"><svg viewBox="-7.8 -0.3 15.6 10.9" class="sim-svg" id="rsvg"></svg></div><div class="sim-caption" id="cap">Press Run.</div><div id="dec"></div></div>
      <div id="cmpout"></div>`;
    const svg = $("#rsvg"); court(svg); const layers = [el("g", {}, svg), el("g", {}, svg), el("g", {}, svg), el("g", {}, svg)];
    function renderRoster() {
      $("#ros").innerHTML = `<div class="ros-h"><span>#</span><span>Player</span>${RATINGS.map(r => `<span title="${r[1]}">${r[1].slice(0, 3)}</span>`).join("")}<span></span></div>` + R.players.map(p => {
        const slot = R.five.indexOf(p.id);
        return `<div class="ros-r" data-id="${p.id}"><button class="slot ${slot >= 0 ? "on" : ""}" data-slot="${p.id}" title="Put on court">${slot >= 0 ? slot + 1 : "–"}</button>
          <span><input value="${esc(p.name)}" data-f="name"><select data-f="pos">${POSS.map(x => `<option ${x === p.pos ? "selected" : ""}>${x}</option>`).join("")}</select></span>
          ${RATINGS.map(([f]) => `<select data-f="${f}" class="rt">${[1, 2, 3, 4, 5].map(v => `<option ${v === p[f] ? "selected" : ""}>${v}</option>`).join("")}</select>`).join("")}
          <button class="x" data-rm="${p.id}" title="Remove">✕</button></div>`;
      }).join("") + `<p class="muted small">Ratings 1 to 5. On court: tap the number to choose your five (1 = ball handler, 5 = big, as in the play).</p>`;
      app.querySelectorAll(".ros-r [data-f]").forEach(i => i.onchange = i.oninput = () => { const p = R.players.find(x => x.id === i.closest(".ros-r").dataset.id); p[i.dataset.f] = i.dataset.f === "name" || i.dataset.f === "pos" ? i.value : +i.value; save(); });
      app.querySelectorAll("[data-slot]").forEach(bt => bt.onclick = () => {
        const id = bt.dataset.slot; const i = R.five.indexOf(id);
        if (i >= 0) return; const sl = prompt("Which spot in the play? (1 to 5)", "1"); const n = +sl; if (!(n >= 1 && n <= 5)) return; R.five[n - 1] = id; save(); renderRoster();
      });
      app.querySelectorAll("[data-rm]").forEach(bt => bt.onclick = () => { if (R.five.includes(bt.dataset.rm)) return alert("Take him off the court first: put another player on his spot."); R.players = R.players.filter(p => p.id !== bt.dataset.rm); save(); renderRoster(); });
    }
    renderRoster();
    $("#addp").onclick = () => { R.players.push({ id: uid(), name: "New player", pos: "SF", h: 190, spd: 3, sht: 3, mid: 3, fin: 3, pas: 3, dfn: 3 }); save(); renderRoster(); };
    $("#resetr").onclick = () => { if (!confirm("Replace your roster with the sample roster?")) return; R.players = clone(SAMPLE); R.five = ["p0", "p1", "p2", "p3", "p4"]; save(); renderRoster(); };
    $("#pl").onchange = e => playId = e.target.value;
    $("#opp").oninput = e => { R.opp = +e.target.value; $("#ovl").textContent = R.opp; save(); };
    app.querySelectorAll("[data-s]").forEach(bt => bt.onclick = () => { scheme = bt.dataset.s; app.querySelectorAll("[data-s]").forEach(x => x.classList.toggle("on", x === bt)); });
    let anim = null;
    $("#run").onclick = () => {
      const play = plays[playId]; const f5 = five(); cancelAnimationFrame(anim);
      const r = simulate(play, scheme, f5, R.opp, 0.3); let i = 0; $("#dec").innerHTML = ""; $("#stage").classList.remove("frozen");
      const tick = () => { const f = r.frames[i]; drawFrame(svg, f, layers); $("#cap").textContent = f.txt; i++; if (i < r.frames.length) anim = requestAnimationFrame(tick); else freeze(r, f5); };
      tick();
    };
    function freeze(r, f5) {
      $("#stage").classList.add("frozen"); $("#cap").innerHTML = `<b>Freeze.</b> ${r.events.map(esc).join(" ")}`;
      const opts = options(r, f5); const byO = {}; opts.forEach(x => byO[x.o] = x);
      $("#dec").innerHTML = `<div class="sim-decide"><div class="dz-tag">FREEZE · DECIDE</div><div class="dz-q">${f5[r.ball].name} (${r.ball}) has the ball. Who should take the shot?</div>
        ${[1, 2, 3, 4, 5].map(o => `<button class="dz-opt" data-pick="${o}">${o} · ${esc(f5[o].name)}${o === r.ball ? " (keeps it)" : ""}</button>`).join("")}</div>`;
      app.querySelectorAll("[data-pick]").forEach(bt => bt.onclick = () => {
        const pick = +bt.dataset.pick, best = opts[0];
        const ok = byO[pick].ev >= best.ev - 0.08;
        app.querySelectorAll("[data-pick]").forEach(x => { x.disabled = true; if (+x.dataset.pick === best.o) x.classList.add("ok"); else if (x === bt && !ok) x.classList.add("ko"); });
        const L2 = L(); L2.rosterReads = L2.rosterReads || []; L2.rosterReads.push({ d: Date.now(), ok }); save();
        $("#dec").insertAdjacentHTML("beforeend", `<div class="dz-fb ${ok ? "ok" : "ko"}"><b>${ok ? "Good call." : "Not the best option."}</b> Best: ${best.o} · ${esc(best.name)}, ${best.type === "rim" ? "at the rim" : best.type === "3pt" ? "a three" : "a mid-range shot"}, ${best.open.toFixed(1)} m of space.</div>
          <table class="ev"><tr><th>Player</th><th>Shot</th><th>Space</th><th>Make %</th><th>Pass risk</th><th>Points per shot</th></tr>${opts.map(x => `<tr class="${x.o === pick ? "me" : ""}"><td>${x.o} · ${esc(x.name)}</td><td>${x.type}</td><td>${x.open.toFixed(1)} m</td><td>${Math.round(x.fg * 100)} %</td><td>${Math.round(x.risk * 100)} %</td><td><b>${x.ev.toFixed(2)}</b></td></tr>`).join("")}</table>
          <p class="muted small">Model of the IMPROVE simulator: make % comes from your ratings, the distance to the closest defender and the shot zone. Figures are teaching estimates, not predictions.</p>`);
      });
    }
    $("#cmp").onclick = () => {
      const play = plays[playId]; const f5 = five(); const N = 40;
      const rows = Object.entries(DEFENSES).map(([k2, n]) => {
        let tot = 0; const who = {};
        for (let i = 0; i < N; i++) { const r = simulate(play, k2, f5, R.opp, 1, false); const o = options(r, f5)[0]; tot += o.ev; who[o.o] = (who[o.o] || 0) + 1; }
        const top = Object.entries(who).sort((a, b) => b[1] - a[1])[0];
        return { n, ppp: tot / N, top: `${top[0]} · ${f5[top[0]].name} (${Math.round(top[1] / N * 100)} %)` };
      }).sort((a, b) => b.ppp - a.ppp);
      $("#cmpout").innerHTML = `<div class="card" style="margin-top:14px"><h3>${esc(play.title)} against 3 defenses</h3><p class="muted small">${N} possessions per defense with your five, opponent level ${R.opp}. Points per possession if the best option is found.</p>
        <table class="ev"><tr><th>Defense</th><th>Points per possession</th><th>Most often open</th></tr>${rows.map((r, i) => `<tr class="${i === 0 ? "me" : ""}"><td>${r.n}</td><td><b>${r.ppp.toFixed(2)}</b></td><td>${esc(r.top)}</td></tr>`).join("")}</table>
        <p class="small">Your play works best against <b>${rows[0].n}</b> and struggles most against <b>${rows[rows.length - 1].n}</b>. Change a player or a rating and run it again.</p></div>`;
    };
  }

  // ======================================================================
  // 3. CERTIFICATION (coach Locker Room) + public verification page
  // ======================================================================
  function hash(s) { let h1 = 0x811c9dc5, h2 = 0x1234567; for (let i = 0; i < s.length; i++) { h1 = Math.imul(h1 ^ s.charCodeAt(i), 16777619); h2 = Math.imul(h2 ^ s.charCodeAt(i), 2246822519); } return ((h1 >>> 0).toString(36) + (h2 >>> 0).toString(36)).toUpperCase().slice(0, 10); }
  const b64e = o => btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const b64d = s => JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g, "+").replace(/_/g, "/")))));
  const certCode = c => "IMP-" + (c.l + 1) + "-" + hash(`${c.n}|${c.l}|${c.d}|${c.s}|improve-academy`);
  const certUrl = c => `${location.origin}${location.pathname}#verify-${b64e({ ...c, c: certCode(c) })}`;
  function examPool(lk) {
    const lv = window.COACH[lk]; const pool = [];
    (lv?.lessons || []).forEach(x => x.quiz && pool.push({ q: x.quiz.q, options: x.quiz.options, a: x.quiz.a, why: x.quiz.why, src: x.title }));
    Object.values(window.PLAYS).forEach(p => p.steps.forEach(s => { if (s.decide) pool.push({ ...s.decide, src: p.title }); }));
    return pool;
  }
  function certView(sub) {
    const C = A().C(); const app = A().app; const l = L();
    const lessons = A().allLessons();
    if (sub === "exam") return exam(+(location.hash.split("-")[3] || 0));
    app.innerHTML = `<a href="#arena-coach" class="muted">← Arena map</a><div class="kicker" style="margin-top:10px">Locker Room · Certification</div><h2>Earn your IMPROVE Coach certificate</h2>
      <p class="muted">Each level ends with an exam: 10 questions from its lessons and from real game situations. 80 % to pass. Pass it and you get a certificate with a public verification link you can add to LinkedIn.</p>
      <div class="grid g2">${window.COACH_LEVELS.map((lv, k) => {
        const ls = lessons.filter(x => x.lk === k); const done = ls.filter(x => C.done[x.id]).length; const cert = l.certs.find(c => c.l === k);
        return `<div class="card"><div class="kicker">Level ${k + 1}</div><h3>${esc(lv.name)}</h3><p class="muted small">${esc(lv.ref)} · ${esc(lv.who)}</p>
          ${ls.length ? `<div class="bar"><i style="width:${Math.round(done / ls.length * 100)}%"></i></div><p class="small">${done} / ${ls.length} lessons done</p>` : `<p class="small muted">Lessons coming soon.</p>`}
          <div style="display:flex;gap:8px;flex-wrap:wrap">${cert ? `<a class="btn sm" href="#verify-${b64e({ ...cert, c: certCode(cert) })}">My certificate ▶</a>` : ""}${ls.length ? `<a class="btn ${cert ? "ghost " : ""}sm" href="#coach-cert-exam-${k}">${cert ? "Retake the exam" : "Take the exam"}</a>` : ""}</div></div>`;
      }).join("")}</div>
      <p class="muted small" style="margin-top:14px">Anyone can check a certificate: the code and the link are generated from the name, the level, the date and the score.</p>`;
  }
  function exam(lk) {
    const app = A().app; const C = A().C();
    const name0 = C.profile?.name || "";
    const pool = examPool(lk).sort(() => Math.random() - 0.5).slice(0, 10);
    let i = 0, good = 0;
    app.innerHTML = `<a href="#coach-cert" class="muted">← Certification</a><div class="kicker" style="margin-top:10px">Exam · ${esc(window.COACH_LEVELS[lk].name)}</div><h2>10 questions. 80 % to pass.</h2>
      <div class="card form"><label>Your full name, as it will appear on the certificate</label><input id="cn" value="${esc(name0)}" placeholder="First and last name"><div class="sp"></div><button class="btn" id="go">Start the exam ▶</button></div><div id="ex"></div>`;
    $("#go").onclick = () => { const n = $("#cn").value.trim(); if (n.length < 3) return alert("Write your full name."); $("#cn").closest(".card").remove(); q(n); };
    function q(n) {
      if (i >= pool.length) return done(n);
      const x = pool[i];
      $("#ex").innerHTML = `<div class="card quiz"><div class="kicker">Question ${i + 1} / ${pool.length}</div><h3>${x.q}</h3>${x.options.map((o, j) => `<button class="opt" data-j="${j}">${o}</button>`).join("")}<div id="fb"></div></div>`;
      app.querySelectorAll(".opt").forEach(bt => bt.onclick = () => {
        const j = +bt.dataset.j, ok = j === x.a; if (ok) good++;
        app.querySelectorAll(".opt").forEach((o, m) => { o.disabled = true; if (m === x.a) o.classList.add("ok"); else if (m === j) o.classList.add("ko"); });
        $("#fb").innerHTML = `<div class="fb"><b>${ok ? "Correct." : "Not this one."}</b> ${x.why || ""}</div><button class="btn sm" style="margin-top:10px" id="nx">${i + 1 < pool.length ? "Next ▶" : "See my result ▶"}</button>`;
        $("#nx").onclick = () => { i++; q(n); };
      });
    }
    function done(n) {
      const s = Math.round(good / pool.length * 100);
      if (s < 80) { $("#ex").innerHTML = `<div class="card"><h3>${s} %: not yet.</h3><p class="muted">You need 80 %. Go back to the lessons and the Film Room, then retake the exam.</p><a class="btn" href="#coach-cert-exam-${lk}">Retake</a> <a class="btn ghost" href="#coach-all">Lessons</a></div>`; return; }
      const c = { n, l: lk, lv: window.COACH_LEVELS[lk].name, d: new Date().toISOString().slice(0, 10), s };
      const l = L(); l.certs = l.certs.filter(x => x.l !== lk); l.certs.push(c); save();
      location.hash = "#verify-" + b64e({ ...c, c: certCode(c) });
    }
  }
  function verifyView(payload) {
    const app = A().app; let c = null;
    try { c = b64d(payload); } catch (_) { }
    const ok = c && c.c === certCode(c);
    if (!ok) { app.innerHTML = `<div class="card"><div class="kicker">Certificate check</div><h2 style="color:var(--red)">Not valid</h2><p class="muted">This link does not match a certificate issued by IMPROVE Academy.</p></div>`; return; }
    const url = certUrl(c); const [y, m] = c.d.split("-");
    const li = `https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME&name=${encodeURIComponent("IMPROVE " + c.lv)}&organizationName=${encodeURIComponent("IMPROVE Academy")}&issueYear=${y}&issueMonth=${+m}&certUrl=${encodeURIComponent(url)}&certId=${encodeURIComponent(c.c)}`;
    app.innerHTML = `<div class="cert" id="cert"><div class="cert-in">
        <div class="cert-logo">IMPR<span class="or">O</span>VE <small>ACADEMY</small></div>
        <div class="kicker">Certificate of achievement</div><h1>${esc(c.n)}</h1><p>has passed the exam of the level</p><h2 class="or">${esc(c.lv)}</h2>
        <div class="cert-meta"><span>Score <b>${c.s} %</b></span><span>Date <b>${esc(c.d)}</b></span><span>Code <b>${esc(c.c)}</b></span></div>
        <p class="small cert-ok">✓ Verified: issued by IMPROVE Academy</p></div></div>
      <div class="noprint" style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:16px"><button class="btn" onclick="print()">Print / save as PDF</button><a class="btn ghost" href="${li}" target="_blank" rel="noopener">Add to LinkedIn</a><button class="btn ghost" id="cp">Copy the verification link</button><a class="btn ghost" href="#coach-cert">Certification</a></div>`;
    $("#cp").onclick = () => navigator.clipboard?.writeText(url).then(() => $("#cp").textContent = "Link copied ✓");
  }

  // ======================================================================
  // 4. SPACED REVIEW (Library) — ts-fsrs schedules each card
  // ======================================================================
  function cardsFor(kind) {
    if (kind === "coach") {
      const out = [];
      A().allLessons().forEach(x => out.push({ id: "L" + x.id, front: `<div class="kicker">${esc(x.title)}</div><p>What are the key points of this lesson?</p>`, back: `<ul class="points">${x.points.map(p => `<li>${p}</li>`).join("")}</ul>` }));
      Object.entries(window.PLAYS).forEach(([id, p]) => p.steps.forEach((s, j) => { if (s.decide) out.push({ id: "S" + id + j, front: `<div class="kicker">${esc(p.title)}</div><p>${s.decide.q}</p>`, back: `<p><b>${s.decide.options[s.decide.a]}</b></p><p class="muted">${s.decide.why}</p>` }); }));
      return out;
    }
    const out = [];
    Object.entries(window.DRILLS).forEach(([id, d]) => out.push({ id: "D" + id, front: `<div class="kicker">${esc(d.name)}</div><p>What is the cue, and what does a good rep look like?</p>`, back: `<p class="cue">"${esc(d.cue)}"</p><p>${esc(d.goal)}</p><p class="muted small">Success: ${esc(d.success)}</p>` }));
    window.NON_NEG.forEach((g, k) => out.push({ id: "N" + k, front: `<div class="kicker">${window.LEVELS[k]}</div><p>What are the 3 non-negotiables of this level?</p>`, back: `<ul class="points">${g.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` }));
    return out;
  }
  async function reviewView(kind) {
    const app = A().app;
    app.innerHTML = `<a href="#arena-${kind}" class="muted">← Arena map</a><div class="kicker" style="margin-top:10px">Library · Review</div><h2>Five minutes a day. Nothing forgotten.</h2>
      <p class="muted">Each card comes back just before you would forget it. Answer in your head, flip, then be honest: the harder it was, the sooner it returns.</p><div id="rv"><p class="muted">Loading…</p></div>`;
    try { await loadScript("js/vendor/ts-fsrs.umd.js" + V); } catch (_) { $("#rv").innerHTML = `<div class="notice">The review tool could not load. Check your connection and reload.</div>`; return; }
    const F = window.FSRS; const f = F.fsrs(F.generatorParameters({ enable_fuzz: true })); const l = L(); const store = l.cards[kind] = l.cards[kind] || {};
    const all = cardsFor(kind); const now = () => new Date();
    const due = () => all.filter(c => store[c.id] && new Date(store[c.id].due) <= now());
    const fresh = () => all.filter(c => !store[c.id]);
    const todayNew = () => Object.values(store).filter(s => s._new === new Date().toISOString().slice(0, 10)).length;
    const fmt = d => { const m = (new Date(d) - now()) / 60000; return m < 60 ? Math.max(1, Math.round(m)) + " min" : m < 1440 ? Math.round(m / 60) + " h" : Math.round(m / 1440) + " d"; };
    function next() {
      const q = due(); const nw = todayNew() < 10 ? fresh() : [];
      const c = q[0] || nw[0];
      const learned = Object.keys(store).length;
      if (!c) { $("#rv").innerHTML = `<div class="card"><h3>All done for today ✓</h3><p class="muted">${learned} / ${all.length} cards in your memory. Come back tomorrow.</p></div>`; return; }
      const card = store[c.id] || F.createEmptyCard(now());
      $("#rv").innerHTML = `<p class="small muted">${q.length} to review · ${Math.max(0, 10 - todayNew())} new today · ${learned} / ${all.length} learned</p>
        <div class="card flash"><div class="front">${c.front}</div><div class="back hidden" id="bk">${c.back}</div>
        <div id="act"><button class="btn" id="flip">Show the answer</button></div></div>`;
      $("#flip").onclick = () => {
        $("#bk").classList.remove("hidden"); const sch = f.repeat(card, now());
        const R = [[F.Rating.Again, "Again", "ko"], [F.Rating.Hard, "Hard", ""], [F.Rating.Good, "Good", ""], [F.Rating.Easy, "Easy", "okb"]];
        $("#act").innerHTML = `<div class="rate">${R.map(([r, n, cl]) => `<button class="btn ghost sm ${cl}" data-r="${r}">${n}<small>${fmt(sch[r].card.due)}</small></button>`).join("")}</div>`;
        app.querySelectorAll("[data-r]").forEach(bt => bt.onclick = () => { const r = +bt.dataset.r; const nc = sch[r].card; const isNew = !store[c.id]; store[c.id] = JSON.parse(JSON.stringify(nc)); if (isNew) store[c.id]._new = new Date().toISOString().slice(0, 10); else if (card._new) store[c.id]._new = card._new; save(); next(); });
      };
    }
    next();
  }

  // ======================================================================
  // 5. IMPROVE SIGNALS (player Practice Court): cues on the phone during drills
  // ======================================================================
  const SIG = {
    colors: { name: "Colours", line: "Each colour = one move. Set the move for each colour.", fam: "Choice reaction" },
    arrows: { name: "Arrows", line: "Attack in the direction of the arrow.", fam: "Perception & reaction" },
    gonogo: { name: "Go / No-Go", line: "Green: explode. Red: hold. Never move on red.", fam: "Inhibition" },
    numbers: { name: "Numbers", line: "Even: right hand. Odd: left hand. Call the number out loud.", fam: "Working memory" },
    math: { name: "Quick maths", line: "Say the result out loud while you keep dribbling.", fam: "Dual task" },
    stroop: { name: "Stroop", line: "Act on the INK colour, not the word.", fam: "Flexibility" },
    sequence: { name: "Sequence", line: "Remember 3 colours, then do the 3 moves in order.", fam: "Working memory" }
  };
  const COL = [["RED", "#dc3338"], ["GREEN", "#40cc73"], ["BLUE", "#3a8ee6"], ["YELLOW", "#fac943"]];
  function signalsView() {
    const app = A().app; const l = L();
    const cfg = l.sigcfg = l.sigcfg || { mode: "colors", min: 2, max: 4, dur: 60, voice: true, moves: ["Crossover", "Between the legs", "Behind the back", "Hesitation"] };
    app.innerHTML = `<a href="#arena-player" class="muted">← Arena map</a><div class="kicker" style="margin-top:10px">Practice Court · IMPROVE Signals</div><h2>Train your eyes and your brain while you dribble.</h2>
      <p class="muted">Put your phone on the floor or on a chair, 3 to 4 metres in front of you. Start your drill. React to every signal without looking at the ball. First session of a drill: no signals. Then 2 sets out of 3 with signals. If your quality drops under 80 %, slow the signals down, never the move.</p>
      <div class="grid g3 sigm">${Object.entries(SIG).map(([k, s]) => `<button class="card link ${cfg.mode === k ? "on" : ""}" data-m="${k}"><div class="kicker">${s.fam}</div><h3>${s.name}</h3><p class="muted small">${s.line}</p></button>`).join("")}</div>
      <div class="card form" style="margin-top:14px">
        <div id="movecfg"></div>
        <div class="grid g3"><div><label>Signal every (seconds)</label><select id="sp">${[[1, 2], [2, 3], [2, 4], [3, 5], [4, 6]].map(([a, b]) => `<option value="${a}-${b}" ${cfg.min === a && cfg.max === b ? "selected" : ""}>${a} to ${b} s</option>`).join("")}</select></div>
          <div><label>Set length</label><select id="du">${[30, 45, 60, 90, 120].map(v => `<option ${cfg.dur === v ? "selected" : ""} value="${v}">${v} s</option>`).join("")}</select></div>
          <div><label>Voice</label><select id="vo"><option value="1" ${cfg.voice ? "selected" : ""}>On: the phone says the signal</option><option value="0" ${!cfg.voice ? "selected" : ""}>Off: screen only</option></select></div></div>
        <div class="sp"></div><button class="btn big" id="start">▶ Start the set</button></div>
      <div id="hist"></div>`;
    const mv = () => { $("#movecfg").innerHTML = cfg.mode === "colors" || cfg.mode === "stroop" || cfg.mode === "sequence" ? `<label>Your moves for each colour</label><div class="grid g2">${COL.map(([n, c], i) => `<div class="sigc"><i style="background:${c}"></i><input data-mi="${i}" value="${esc(cfg.moves[i] || "")}"></div>`).join("")}</div>` : ""; app.querySelectorAll("[data-mi]").forEach(i => i.oninput = () => { cfg.moves[+i.dataset.mi] = i.value; save(); }); };
    mv();
    app.querySelectorAll("[data-m]").forEach(b => b.onclick = () => { cfg.mode = b.dataset.m; save(); app.querySelectorAll("[data-m]").forEach(x => x.classList.toggle("on", x === b)); mv(); });
    $("#sp").onchange = e => { const [a, b] = e.target.value.split("-").map(Number); cfg.min = a; cfg.max = b; save(); };
    $("#du").onchange = e => { cfg.dur = +e.target.value; save(); };
    $("#vo").onchange = e => { cfg.voice = e.target.value === "1"; save(); };
    $("#start").onclick = () => runSignals(cfg);
    const h = l.signals.slice(-6).reverse();
    if (h.length) $("#hist").innerHTML = `<div class="card" style="margin-top:14px"><h3>Last sets</h3>${h.map(x => `<div class="skillrow"><span>${esc(x.date)} · ${esc(SIG[x.mode]?.name || x.mode)} · ${x.n} signals</span><b class="${x.q >= 80 ? "or" : ""}">${x.q} %</b></div>`).join("")}</div>`;
  }
  async function runSignals(cfg) {
    const ov = document.createElement("div"); ov.className = "sigfull"; document.body.appendChild(ov);
    let lock = null; try { lock = await navigator.wakeLock?.request("screen"); } catch (_) { }
    try { await ov.requestFullscreen?.(); } catch (_) { }
    const say = t => { if (!cfg.voice || !window.speechSynthesis) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = "en-US"; u.rate = 1.15; speechSynthesis.speak(u); };
    let stop = false, n = 0; const t0 = Date.now();
    const show = (html, bg = "#0e1015", fg = "#fff") => { ov.style.background = bg; ov.style.color = fg; ov.innerHTML = `<div class="sigx">${html}</div><div class="sigbar"><i style="width:${Math.min(100, (Date.now() - t0) / cfg.dur / 10)}%"></i></div><button class="sigstop">■ Stop</button>`; ov.querySelector(".sigstop").onclick = () => stop = true; };
    const wait = ms => new Promise(r => setTimeout(r, ms));
    for (let c = 3; c > 0; c--) { show(`<b>${c}</b><small>Start dribbling</small>`); say(String(c)); await wait(900); }
    while (!stop && Date.now() - t0 < cfg.dur * 1000) {
      const pick = a => a[Math.floor(Math.random() * a.length)];
      const ci = Math.floor(Math.random() * 4);
      switch (cfg.mode) {
        case "colors": show(`<small>${esc(cfg.moves[ci] || "")}</small>`, COL[ci][1]); say(cfg.moves[ci] || COL[ci][0]); break;
        case "arrows": { const a = pick([["←", "Left"], ["→", "Right"], ["↑", "Attack"], ["↓", "Retreat"]]); show(`<b>${a[0]}</b>`); say(a[1]); break; }
        case "gonogo": { const go = Math.random() < 0.7; show(`<b>${go ? "GO" : "STOP"}</b>`, go ? "#40cc73" : "#dc3338"); say(go ? "Go" : ""); break; }
        case "numbers": { const x = 1 + Math.floor(Math.random() * 9); show(`<b>${x}</b>`); say(String(x)); break; }
        case "math": { const a = 2 + Math.floor(Math.random() * 8), b = 1 + Math.floor(Math.random() * 9); show(`<b>${a} + ${b}</b>`); say(`${a} plus ${b}`); break; }
        case "stroop": { const w = Math.floor(Math.random() * 4); show(`<b style="color:${COL[ci][1]}">${COL[w][0]}</b>`); break; }
        case "sequence": { const s = [0, 1, 2].map(() => Math.floor(Math.random() * 4)); for (const k of s) { if (stop) break; show("", COL[k][1]); await wait(650); show(""); await wait(200); } show(`<small>Now: 3 moves in order</small>`); say("Go"); await wait(3500); break; }
      }
      n++;
      await wait(cfg.mode === "sequence" ? 600 : 900);
      if (stop) break;
      show(`<small>…</small>`);
      await wait((cfg.min + Math.random() * (cfg.max - cfg.min)) * 1000);
    }
    try { lock?.release(); } catch (_) { } try { if (document.fullscreenElement) await document.exitFullscreen(); } catch (_) { }
    ov.style.background = "#0e1015"; ov.style.color = "#fff";
    ov.innerHTML = `<div class="sigx small"><h2>Set done · ${n} signals</h2><p>How many signals did you execute correctly, ball under control, eyes up?</p>
      <div class="sigq">${[100, 90, 80, 70, 60, 50].map(v => `<button class="btn ${v >= 80 ? "" : "ghost"}" data-q="${v}">${v} %</button>`).join("")}</div>
      <p class="muted small">Under 80 %: slow the signals down next set, keep the same move.</p></div>`;
    ov.querySelectorAll("[data-q]").forEach(b => b.onclick = () => { const l = L(); l.signals.push({ date: new Date().toISOString().slice(0, 10), mode: cfg.mode, n, q: +b.dataset.q }); save(); ov.remove(); signalsView(); });
  }

  // ======================================================================
  // 6. SHOT LAB (player Combine Room): shot chart + form check from a video
  // ======================================================================
  const SPOTS = [["Left corner", [-6.9, 0.9]], ["Left wing", [-5.4, 5.6]], ["Top", [0, 8.0]], ["Right wing", [5.4, 5.6]], ["Right corner", [6.9, 0.9]]];
  function shotView(tab) {
    const app = A().app;
    app.innerHTML = `<a href="#arena-player" class="muted">← Arena map</a><div class="kicker" style="margin-top:10px">Combine Room · Shot lab</div><h2>Count every shot. Check your form.</h2>
      <div class="steps"><a href="#player-shot" class="${tab !== "form" ? "on" : ""}">Shot chart</a><a href="#player-shot-form" class="${tab === "form" ? "on" : ""}">Form check (video)</a></div><div id="sl"></div>`;
    if (tab === "form") return formCheck();
    shotChart();
  }
  function shotChart() {
    const l = L(); let spot = 0; let cur = SPOTS.map(() => ({ m: 0, a: 0 }));
    const host = $("#sl");
    host.innerHTML = `<p class="muted">10 shots from each spot, one step behind the line or at your range. Tap Make or Miss after every shot. Tip: ask a partner to tap for you.</p>
      <div class="grid g2" style="align-items:start"><div class="card"><svg viewBox="-7.8 -0.3 15.6 10.9" class="sim-svg" id="ssvg"></svg></div>
      <div class="card"><div class="kicker" id="spn"></div><div class="stat" id="spc">0 / 0</div><div class="mm"><button class="btn big" id="mk">✓ Make</button><button class="btn big ghost" id="ms">✗ Miss</button></div>
        <button class="btn ghost sm" id="undo">Undo</button> <button class="btn sm" id="fin" style="float:right">Save the session</button></div></div><div id="shist"></div>`;
    const svg = $("#ssvg"); court(svg); const g = el("g", {}, svg); let last = [];
    function draw() {
      g.innerHTML = ""; SPOTS.forEach(([n, p], i) => {
        const c = cur[i]; const pct = c.a ? c.m / c.a : null;
        const col = pct == null ? "#9ea3ad" : pct >= 0.5 ? "#40cc73" : pct >= 0.35 ? "#fac943" : "#dc3338";
        const gg = el("g", { class: "spot" + (i === spot ? " on" : ""), transform: `translate(${p[0]} ${p[1]})`, "data-s": i }, g);
        el("circle", { r: 0.75, fill: col, "fill-opacity": 0.85, stroke: i === spot ? "#ff781c" : "#fff", "stroke-width": i === spot ? 0.14 : 0.05 }, gg);
        const t = el("text", { y: 0.17, "text-anchor": "middle", class: "spot-t" }, gg); t.textContent = c.a ? `${c.m}/${c.a}` : "–";
      });
      $("#spn").textContent = SPOTS[spot][0]; $("#spc").textContent = `${cur[spot].m} / ${cur[spot].a}`;
      g.querySelectorAll("[data-s]").forEach(x => x.onclick = () => { spot = +x.dataset.s; draw(); });
    }
    const hit = m => { cur[spot].a++; if (m) cur[spot].m++; last.push([spot, m]); if (cur[spot].a >= 10 && spot < 4) spot++; draw(); navigator.vibrate?.(30); };
    $("#mk").onclick = () => hit(1); $("#ms").onclick = () => hit(0);
    $("#undo").onclick = () => { const x = last.pop(); if (!x) return; cur[x[0]].a--; if (x[1]) cur[x[0]].m--; spot = x[0]; draw(); };
    $("#fin").onclick = () => { const a = cur.reduce((s, c) => s + c.a, 0); if (!a) return; l.shots.push({ date: new Date().toISOString().slice(0, 10), spots: cur }); save(); cur = SPOTS.map(() => ({ m: 0, a: 0 })); last = []; spot = 0; draw(); hist(); };
    function hist() {
      const h = l.shots.slice(-8);
      if (!h.length) return;
      $("#shist").innerHTML = `<div class="card" style="margin-top:14px"><h3>My sessions</h3><table class="ev"><tr><th>Date</th>${SPOTS.map(s => `<th>${s[0]}</th>`).join("")}<th>Total</th></tr>${h.slice().reverse().map(x => { const m = x.spots.reduce((s, c) => s + c.m, 0), a = x.spots.reduce((s, c) => s + c.a, 0); return `<tr><td>${x.date}</td>${x.spots.map(c => `<td>${c.a ? Math.round(c.m / c.a * 100) + " %" : "–"}</td>`).join("")}<td><b>${Math.round(m / a * 100)} %</b></td></tr>`; }).join("")}</table></div>`;
    }
    draw(); hist();
  }
  let poseP = null;
  function pose() {
    if (!poseP) poseP = (async () => {
      const base = new URL("js/vendor/mediapipe/", location.href).href;
      const mp = await import(base + "vision_bundle.mjs");
      const fs = await mp.FilesetResolver.forVisionTasks(base + "wasm");
      const opts = d => ({ baseOptions: { modelAssetPath: new URL("models/pose_landmarker_lite.task", location.href).href, delegate: d }, runningMode: "VIDEO", numPoses: 1 });
      try { return await mp.PoseLandmarker.createFromOptions(fs, opts("GPU")); } catch (_) { return await mp.PoseLandmarker.createFromOptions(fs, opts("CPU")); }
    })().catch(e => { poseP = null; throw e; });
    return poseP;
  }
  const ang = (a, b, c) => { const v1 = [a[0] - b[0], a[1] - b[1]], v2 = [c[0] - b[0], c[1] - b[1]]; const d = Math.hypot(...v1) * Math.hypot(...v2) || 1; return Math.acos(clamp((v1[0] * v2[0] + v1[1] * v2[1]) / d, -1, 1)) * 180 / Math.PI; };
  function formCheck() {
    const host = $("#sl");
    host.innerHTML = `<div class="grid g2" style="align-items:start"><div class="card"><h3>How to film</h3><ol class="small"><li>Side view, shooting arm towards the phone.</li><li>Phone at hip height, 4 to 5 metres away, horizontal.</li><li>Your whole body in the frame, from feet to the ball above your head.</li><li>One shot per video, 3 to 6 seconds. Good light.</li></ol>
        <label class="btn">🎥 Choose or film a shot<input type="file" accept="video/*" capture="environment" id="vf" hidden></label>
        <p class="muted small">The video is analysed on your phone. It is never uploaded.</p></div>
      <div class="card"><div id="fstat" class="muted">No video yet.</div><div class="fwrap"><video id="fv" playsinline muted></video><canvas id="fc"></canvas></div><div id="fres"></div></div></div>
      <div id="fhist"></div>`;
    const l = L();
    const hist = () => { const h = l.forms.slice(-6).reverse(); if (h.length) $("#fhist").innerHTML = `<div class="card" style="margin-top:14px"><h3>My form checks</h3><table class="ev"><tr><th>Date</th><th>Knee bend</th><th>Elbow at release</th><th>Release above head</th><th>Dip to release</th><th>Drift</th></tr>${h.map(x => `<tr><td>${x.date}</td><td>${x.knee}°</td><td>${x.elbow}°</td><td>${x.above ? "Yes" : "No"}</td><td>${x.rhythm} s</td><td>${x.drift} %</td></tr>`).join("")}</table></div>`; };
    hist();
    $("#vf").onchange = async e => {
      const f = e.target.files[0]; if (!f) return;
      const v = $("#fv"), cv = $("#fc"), st = $("#fstat"); $("#fres").innerHTML = "";
      v.src = URL.createObjectURL(f); await new Promise(r => v.onloadeddata = r);
      st.textContent = "Loading the analysis engine (first time: about 20 MB)…";
      let lm; try { lm = await pose(); } catch (err) { st.innerHTML = `<span style="color:var(--red)">The analysis engine could not start on this device. Try another browser (Chrome or Safari up to date).</span>`; return; }
      st.textContent = "Analysing your shot…";
      const frames = []; const W = v.videoWidth, H = v.videoHeight; cv.width = W; cv.height = H;
      const dur = Math.min(v.duration || 6, 12); const step = 1 / 20;
      for (let t = 0; t < dur; t += step) {
        v.currentTime = t; await new Promise(r => v.onseeked = r);
        const res = lm.detectForVideo(v, Math.round(t * 1000) + 1);
        const p = res.landmarks?.[0]; if (p) frames.push({ t, p: p.map(q => [q.x * W, q.y * H, q.visibility ?? 1]) });
        st.textContent = `Analysing your shot… ${Math.round(t / dur * 100)} %`;
      }
      if (frames.length < 8) { st.innerHTML = `<span style="color:var(--red)">I could not see your body clearly. Film again with the whole body in the frame and better light.</span>`; return; }
      // shooting side = the wrist that goes highest
      const minY = i => Math.min(...frames.map(f => f.p[i][1]));
      const S = minY(16) < minY(15) ? { w: 16, e: 14, s: 12, h: 24, k: 26, a: 28 } : { w: 15, e: 13, s: 11, h: 23, k: 25, a: 27 };
      let rel = 0; frames.forEach((f, i) => { if (f.p[S.w][1] < frames[rel].p[S.w][1]) rel = i; });
      let dip = 0, dipA = 999; for (let i = 0; i <= rel; i++) { const a = ang(frames[i].p[S.h], frames[i].p[S.k], frames[i].p[S.a]); if (a < dipA) { dipA = a; dip = i; } }
      const R = frames[rel].p; const elbow = Math.round(ang(R[S.s], R[S.e], R[S.w])); const knee = Math.round(180 - dipA);
      const above = R[S.w][1] < R[0][1];
      const bodyH = Math.abs(frames[dip].p[S.a][1] - frames[dip].p[0][1]) || 1;
      const hipX = i => (frames[i].p[23][0] + frames[i].p[24][0]) / 2;
      const land = Math.min(frames.length - 1, rel + 10);
      const drift = Math.round(Math.abs(hipX(land) - hipX(dip)) / bodyH * 100);
      const rhythm = +(frames[rel].t - frames[dip].t).toFixed(2);
      v.currentTime = frames[rel].t; await new Promise(r => v.onseeked = r);
      const ctx = cv.getContext("2d"); ctx.drawImage(v, 0, 0, W, H);
      const lines = [[11, 13], [13, 15], [12, 14], [14, 16], [11, 12], [11, 23], [12, 24], [23, 24], [23, 25], [25, 27], [24, 26], [26, 28]];
      ctx.lineWidth = Math.max(3, W / 200); ctx.strokeStyle = "#ff781c"; lines.forEach(([a, b]) => { ctx.beginPath(); ctx.moveTo(R[a][0], R[a][1]); ctx.lineTo(R[b][0], R[b][1]); ctx.stroke(); });
      ctx.fillStyle = "#fff"; R.slice(11, 29).forEach(q => { ctx.beginPath(); ctx.arc(q[0], q[1], ctx.lineWidth * 1.3, 0, 7); ctx.fill(); });
      v.style.display = "none"; cv.style.display = "block";
      st.textContent = "Release frame";
      const pts = [];
      pts.push(above ? ["ok", "Release above your head.", "The ball leaves high, harder to block."] : ["fix", "Release below your head.", "Lift the ball higher before you let it go: “shoot up through the rim”."]);
      pts.push(elbow >= 150 ? ["ok", `Arm extended at release (${elbow}°).`, "Full follow-through: hold it."] : ["fix", `Arm not fully extended at release (${elbow}°).`, "Finish tall: “reach into the cookie jar” and hold the follow-through."]);
      pts.push(drift <= 12 ? ["ok", `Balanced: you land close to where you took off (drift ${drift} %).`, "Straight up, straight down."] : ["fix", `You drift on the jump (${drift} % of your height).`, "Load the legs 1-2 and jump straight up. Land on the same spot."]);
      $("#fres").innerHTML = `<div class="kv"><b>Knee bend</b><span>${knee}°</span><b>Elbow at release</b><span>${elbow}°</span><b>Dip to release</b><span>${rhythm} s</span><b>Drift</b><span>${drift} %</span></div>
        <ul class="fpts">${pts.map(([k2, a, b]) => `<li class="${k2}"><b>${a}</b> ${b}</li>`).join("")}</ul>
        <p class="muted small">Measured on your phone from a single camera: an indication to compare your own shots over time, not a medical or exact measure. Reference values are being calibrated (to validate).</p>`;
      l.forms.push({ date: new Date().toISOString().slice(0, 10), knee, elbow, above, rhythm, drift }); save(); hist();
    };
  }

  // ======================================================================
  // Film room additions: video tools
  // ======================================================================
  function filmTools(kind) {
    return `<div class="card" style="margin-top:14px"><div class="kicker">Free video tool</div><h3>Analyse your own video with Kinovea</h3>
      <p class="muted">Free software for Windows: slow motion, frame by frame, two videos side by side, angles and distances. Use it to compare your ${kind === "coach" ? "players'" : ""} shot with a model, or two of your own sessions.</p>
      <a class="btn ghost sm" href="https://www.kinovea.org/" target="_blank" rel="noopener">Get Kinovea (free) ↗</a>${kind === "player" ? ` <a class="btn sm" href="#player-shot-form">Form check on my phone ▶</a>` : ""}</div>`;
  }

  // ---------- router hook ----------
  window.LAB = {
    route(h) {
      const k = h[0] + "-" + (h[1] || "");
      if (h[0] === "verify") { verifyView(h.slice(1).join("-")); return true; }
      if (k === "coach-board") { h[2] ? boardEdit(h[2], h[3]) : boardList(); return true; }
      if (k === "coach-roster") { rosterView(h[2]); return true; }
      if (k === "coach-cert") { certView(h[2]); return true; }
      if (k === "coach-review") { reviewView("coach"); return true; }
      if (k === "player-review") { reviewView("player"); return true; }
      if (k === "player-signals") { signalsView(); return true; }
      if (k === "player-shot") { shotView(h[2]); return true; }
      return false;
    },
    filmTools,
    tools: {
      player: [["#player-signals", "Practice Court", "IMPROVE Signals", "Colours, arrows, Go/No-Go, Stroop on your phone while you dribble."], ["#player-shot", "Combine Room", "Shot lab", "Shot chart by spot and a form check from a video of your shot."], ["#player-review", "Library", "Daily review", "Cues and non-negotiables that come back before you forget them."]],
      coach: [["#coach-board", "Briefing Room", "Play & drill designer", "Draw your sets and drills step by step, add a freeze question, run them."], ["#coach-roster", "Practice Court", "Roster simulator", "Your players, your play, three defenses that react. Who gets the shot?"], ["#coach-cert", "Locker Room", "Certification", "Exam per level, certificate with a public verification link."], ["#coach-review", "Library", "Daily review", "Lessons and game situations scheduled for long-term memory."]]
    }
  };
})();
