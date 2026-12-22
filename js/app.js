// IMPROVE Academy — app shell, router, coach & player pathways. Data stays on the device (localStorage).
(function () {
  const $ = s => document.querySelector(s);
  const app = $("#app");
  const KEY = "improve-academy-v1";
  let S;
  try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { S = {}; }
  S.coach = S.coach || { done: {} };
  S.player = S.player || { profile: null, results: {}, inapp: {}, tier: {}, streak: {}, retest: {}, logs: [], assessedAt: null };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } };
  const P = () => S.player;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  // ---------- shared ----------
  function video(v, label) {
    if (!v) return `<div class="video empty"><div class="play"></div><div>${label || "DEMO VIDEO"} · COMING SOON</div></div>`;
    if (/^[\w-]{11}$/.test(v)) return `<div class="video"><iframe src="https://www.youtube-nocookie.com/embed/${v}?rel=0" allow="accelerometer; encrypted-media; picture-in-picture" allowfullscreen></iframe></div>`;
    return `<div class="video"><video src="${v}" controls playsinline preload="metadata"></video></div>`;
  }
  const lvName = i => `<span class="lv-${i}">${LEVELS[i]}</span>`;
  const ladder = i => `<div class="ladder">${[0, 1, 2, 3, 4].map(k => `<i class="${k <= i ? "on" : ""}"></i>`).join("")}</div>`;

  // ---------- home ----------
  function home() {
    app.innerHTML = `
    <section class="hero">
      <div class="kicker">The online basketball academy</div>
      <h1>Get better.<br><span class="or">Every day.</span></h1>
      <p>Two pathways, one method: learn with video and interactive simulators, test yourself, and follow a plan built for your level.</p>
    </section>
    <div class="grid g2">
      <a class="card link track" href="#coach"><div class="bgnum">C</div>
        <div class="kicker">For coaches</div><div class="big">COACH<br>PATHWAY</div>
        <ul><li>3 levels, from fundamentals to complete systems</li><li>Video lessons + tactical simulator</li><li>Freeze-and-decide: read the play, choose the answer</li></ul>
        <span class="btn">Start coaching ▶</span></a>
      <a class="card link track" href="#player"><div class="bgnum">P</div>
        <div class="kicker">For players</div><div class="big">PLAYER<br>PATHWAY</div>
        <ul><li>Test yourself skill by skill</li><li>Get your own plan, drill by drill</li><li>Train, log, level up at 80 %</li></ul>
        <span class="btn">Start training ▶</span></a>
    </div>
    <div class="sp"></div>
    <div class="grid g3">
      <div class="card"><h3>Video first</h3><p class="muted">Every lesson and every drill has a demonstration video.</p></div>
      <div class="card"><h3>Interactive</h3><p class="muted">Simulators that stop the play and ask you to decide.</p></div>
      <div class="card"><h3>Built on standards</h3><p class="muted">Inspired by FIBA, USA Basketball, Impact Basketball and NBA player development.</p></div>
    </div>`;
  }

  // ---------- coach ----------
  const allLessons = () => COACH.flatMap(l => l.lessons.map(x => ({ ...x, level: l })));
  function lessonUnlocked(id) {
    const L = allLessons(); const i = L.findIndex(x => x.id === id);
    return i === 0 || !!S.coach.done[L[i - 1].id];
  }
  function coachHome() {
    const L = allLessons(); const done = L.filter(x => S.coach.done[x.id]).length;
    let html = `<div class="kicker">Coach pathway</div><h2>Become the coach your players need</h2>
      <p class="muted">Lessons unlock one by one. Pass the decision quiz to complete a lesson.</p>
      <div class="card" style="margin:16px 0"><div style="display:flex;justify-content:space-between"><b>Your progress</b><span>${done} / ${L.length} lessons</span></div>
      <div class="bar" style="margin-top:8px"><i style="width:${(done / L.length * 100).toFixed(0)}%"></i></div>
      <div style="margin-top:14px"><a class="btn ghost sm" href="#coach-lab">Open the simulator lab ▶</a></div></div>`;
    COACH.forEach((lv, k) => {
      const d = lv.lessons.filter(x => S.coach.done[x.id]).length;
      html += `<div class="sp"></div><div class="kicker">Level ${k + 1} · ${lv.ref}</div><h2>${lv.name}</h2><p class="muted">${lv.goal}</p>
        <p><span class="pill ${d === lv.lessons.length ? "grn" : "or"}">${d === lv.lessons.length ? "Completed" : d + " / " + lv.lessons.length}</span></p>`;
      lv.lessons.forEach((x, i) => {
        const ok = S.coach.done[x.id], open = lessonUnlocked(x.id);
        html += `<a class="lesson ${ok ? "done" : ""} ${open ? "" : "locked"}" href="#coach-lesson-${x.id}">
          <span class="n">${ok ? "✓" : open ? i + 1 : "🔒"}</span><span class="t"><b>${x.title}</b><span class="muted">${x.pillar}${x.sims ? " · simulator" : ""} · video</span></span><span class="or">▶</span></a>`;
      });
    });
    app.innerHTML = html;
  }
  function lesson(id) {
    const L = allLessons(); const i = L.findIndex(x => x.id === id); const x = L[i];
    if (!x) return go("#coach");
    if (!lessonUnlocked(id)) return go("#coach");
    const next = L[i + 1];
    app.innerHTML = `<a href="#coach" class="muted">← ${x.level.name}</a>
      <div class="kicker" style="margin-top:10px">${x.pillar}</div><h2>${x.title}</h2><p class="muted" style="font-size:18px">${x.summary}</p>
      ${video(x.video, "LESSON VIDEO")}
      <div class="sp"></div><div class="grid g2">
        <div class="card"><h3>Key points</h3><ul class="points">${x.points.map(p => `<li>${p}</li>`).join("")}</ul></div>
        <div class="card"><h3>On the court</h3><div class="task">${x.task}</div></div>
      </div>
      <div id="sims"></div>
      <div class="card quiz" style="margin-top:14px"><div class="kicker">Decision check</div><h3>${x.quiz.q}</h3>
        ${x.quiz.options.map((o, k) => `<button class="opt" data-k="${k}">${o}</button>`).join("")}<div id="qfb"></div></div>`;
    const host = $("#sims");
    (x.sims || []).forEach(sid => { const d = document.createElement("div"); host.appendChild(d); Sim(d, PLAYS[sid]); });
    app.querySelectorAll(".opt").forEach(b => b.onclick = () => {
      const k = +b.dataset.k, ok = k === x.quiz.a;
      app.querySelectorAll(".opt").forEach((o, j) => { o.classList.remove("ok", "ko"); if (j === k) o.classList.add(ok ? "ok" : "ko"); });
      if (ok) { S.coach.done[x.id] = true; save(); }
      $("#qfb").innerHTML = `<div class="fb"><b>${ok ? "Correct. Lesson completed." : "Not quite. Try again."}</b> ${ok ? x.quiz.why : ""}</div>` +
        (ok ? `<div style="margin-top:12px">${next ? `<a class="btn" href="#coach-lesson-${next.id}">Next lesson: ${next.title} ▶</a>` : `<a class="btn" href="#coach">Pathway complete ▶</a>`}</div>` : "");
    });
  }
  function lab() {
    const cats = {}; Object.entries(PLAYS).forEach(([id, p]) => (cats[p.cat] = cats[p.cat] || []).push(id));
    app.innerHTML = `<a href="#coach" class="muted">← Coach pathway</a><div class="kicker" style="margin-top:10px">Simulator lab</div><h2>Every action, step by step</h2>
      <p class="muted">Press play. When the play freezes, make the call.</p>
      ${Object.entries(cats).map(([c, ids]) => `<h3 style="margin-top:24px">${c}</h3><div class="grid g2">${ids.map(id => `<div data-sim="${id}"></div>`).join("")}</div>`).join("")}`;
    app.querySelectorAll("[data-sim]").forEach(d => Sim(d, PLAYS[d.dataset.sim]));
  }

  // ---------- player: levels ----------
  function lvFrom(thr, v, lower) {
    if (v === "" || v == null || isNaN(v)) return null;
    let l = 0; thr.forEach((t, i) => { if (lower ? v <= t : v >= t) l = i + 1; }); return l;
  }
  function levels() {
    const out = {};
    TESTS.forEach(t => { const v = P().results[t.id]; const l = lvFrom(t.thr, v, t.lower); if (l != null) out[t.skill] = l; });
    const ia = P().inapp;
    if (ia.mental != null) out.ME1 = lvFrom(MENTAL_THR, ia.mental);
    if (ia.iq != null) out.IQ1 = lvFrom(IQ_THR, ia.iq);
    if (ia.gng != null) out.CO4 = lvFrom(GNG_THR, ia.gng);
    return out;
  }
  function priorities() {
    const lv = levels();
    const cand = Object.keys(lv).filter(k => !["PH6", "ME1"].includes(k));
    const order = s => (SKILLS[s].pillar === "Technical" ? 0 : SKILLS[s].pillar === "Tactical" ? 1 : 2);
    cand.sort((a, b) => lv[a] - lv[b] || order(a) - order(b));
    const pick = [], groups = {};
    for (const s of cand) { const g = SKILLS[s].group; if ((groups[g] || 0) >= 1) continue; groups[g] = 1; pick.push(s); if (pick.length === 3) break; }
    return pick;
  }
  function cadence() {
    const pr = P().profile; if (!pr) return null;
    const cap = { "9-11": 5, "12-14": 10, "15-18": 14, "18+": 16 }[pr.age];
    const base = { "9-11": 2, "12-14": 3, "15-18": 4, "18+": 4 }[pr.age];
    const left = cap - (+pr.club || 0);
    const sessions = Math.max(0, Math.min(base, Math.floor(left / 0.75)));
    const short = left < 3;
    return { cap, left, sessions, length: short ? 25 : 45, short };
  }

  // ---------- player: views ----------
  function pnav(cur) {
    const items = [["assess", "1 · Test"], ["profile", "2 · Profile"], ["plan", "3 · Plan"], ["train", "4 · Train"], ["progress", "5 · Progress"]];
    return `<div class="steps">${items.map(([k, l]) => `<a class="${k === cur ? "on" : ""}" href="#player-${k}">${l}</a>`).join("")}</div>`;
  }
  function playerHome() {
    if (!P().profile) return onboarding();
    const lv = levels(); const n = Object.keys(lv).length;
    if (n < 4) return go("#player-assess");
    go("#player-train");
  }
  function onboarding() {
    app.innerHTML = `<div class="kicker">Player pathway</div><h2>First, who are you?</h2>
      <p class="muted">We use this to set your weekly volume safely and to compare you with players your age.</p>
      <div class="card form" style="max-width:560px">
        <label>First name</label><input id="f-name" maxlength="30" placeholder="Your first name">
        <label>Age group</label><select id="f-age"><option value="12-14">12-14</option><option value="15-18" selected>15-18</option><option value="18+">18+</option><option value="9-11">9-11</option></select>
        <label>Position</label><select id="f-pos"><option>Guard</option><option>Wing</option><option>Big</option></select>
        <label>Hours per week with your club</label><input id="f-club" type="number" min="0" max="25" value="6">
        <label>Your main goal</label><select id="f-goal"><option>Make my team</option><option>Become a starter</option><option>Play at a higher level</option><option>Get better for fun</option></select>
        <div class="sp"></div><button class="btn" id="f-go">Start my test ▶</button>
      </div>`;
    $("#f-go").onclick = () => {
      P().profile = { name: $("#f-name").value.trim() || "Player", age: $("#f-age").value, pos: $("#f-pos").value, club: +$("#f-club").value || 0, goal: $("#f-goal").value };
      save(); go("#player-assess");
    };
  }
  function assess() {
    if (!P().profile) return onboarding();
    const r = P().results, ia = P().inapp;
    app.innerHTML = `<div class="kicker">Player pathway</div><h2>Test yourself</h2>${pnav("assess")}
      <div class="notice">Before testing: sleep OK, no big fatigue, no pain. Warm up 10 minutes first. Pain during a test = stop. Thresholds are IMPROVE proposals and will be adjusted with real player data.</div>
      <div class="sp"></div>
      <h3>In the app (10 min, anywhere)</h3>
      <div class="grid g3">
        <a class="card link" href="#player-iq"><div class="kicker">Tactical</div><h3>Basketball IQ</h3><p class="muted">10 freeze-and-decide situations.</p><span class="pill ${ia.iq != null ? "grn" : "or"}">${ia.iq != null ? ia.iq + " / 10" : "To do"}</span></a>
        <a class="card link" href="#player-gng"><div class="kicker">Mental · focus</div><h3>Go / No-Go</h3><p class="muted">React fast, but only on the right signal.</p><span class="pill ${ia.gng != null ? "grn" : "or"}">${ia.gng != null ? ia.gng + " %" : "To do"}</span></a>
        <a class="card link" href="#player-mental"><div class="kicker">Mental</div><h3>Mindset check</h3><p class="muted">8 quick questions about your habits.</p><span class="pill ${ia.mental != null ? "grn" : "or"}">${ia.mental != null ? "Done" : "To do"}</span></a>
      </div>
      <div class="sp"></div><h3>On the court</h3><p class="muted">Watch the demo, do the test, enter your score.</p>
      ${TESTS.map(t => {
        const l = lvFrom(t.thr, r[t.id], t.lower);
        return `<div class="drill test"><div class="grid g2"><div>${video(t.video, t.id + " DEMO")}</div><div>
          <div class="kicker">${SKILLS[t.skill].pillar} · ${t.id}${t.optional ? " · optional" : ""}</div><h3>${t.name}</h3><p>${t.how}</p>
          <div class="row"><input type="number" step="0.1" inputmode="decimal" data-t="${t.id}" value="${r[t.id] ?? ""}" placeholder="score" style="padding:10px;border-radius:10px;border:1.5px solid var(--line);background:var(--panel2);color:var(--ink);font:inherit"><span class="muted">${t.unit}</span></div>
          <p class="muted" style="font-size:13px">Foundation ${t.thr[0]} · Competitor ${t.thr[1]} · Pro ${t.thr[2]} · Elite ${t.thr[3]}${t.lower ? " (lower is better)" : ""}</p>
          <div data-l="${t.id}">${l != null ? "Your level: <b>" + lvName(l) + "</b>" : ""}</div></div></div></div>`;
      }).join("")}
      <button class="btn" id="to-prof">See my profile ▶</button>`;
    app.querySelectorAll("[data-t]").forEach(inp => inp.oninput = () => {
      const t = TESTS.find(x => x.id === inp.dataset.t); const v = inp.value === "" ? null : +inp.value;
      if (v == null) delete P().results[t.id]; else P().results[t.id] = v;
      P().assessedAt = P().assessedAt || new Date().toISOString(); save();
      const l = lvFrom(t.thr, v, t.lower); app.querySelector(`[data-l="${t.id}"]`).innerHTML = l != null ? "Your level: <b>" + lvName(l) + "</b>" : "";
    });
    $("#to-prof").onclick = () => go("#player-profile");
  }
  function iqTest() {
    const ids = Object.keys(PLAYS).filter(id => PLAYS[id].steps.some(s => s.decide)).slice(0, 10);
    let k = 0, score = 0;
    app.innerHTML = `<a href="#player-assess" class="muted">← Tests</a><div class="kicker" style="margin-top:10px">Basketball IQ</div><h2>Freeze and decide</h2>
      <p class="muted">The play runs, then freezes. You have 8 seconds to choose.</p><div id="iqn" class="pill or"></div><div id="iqh"></div>`;
    const run = () => {
      if (k >= ids.length) {
        P().inapp.iq = score; save();
        $("#iqn").textContent = "Done";
        $("#iqh").innerHTML = `<div class="card"><div class="stat">${score} / 10</div><p>Your Basketball IQ level: <b>${lvName(lvFrom(IQ_THR, score))}</b></p><a class="btn" href="#player-assess">Back to tests ▶</a></div>`;
        return;
      }
      $("#iqn").textContent = `Situation ${k + 1} / ${ids.length}`;
      Sim($("#iqh"), PLAYS[ids[k]], { quiz: true, timer: 8, onAnswer: ok => { if (ok) score++; }, onEnd: () => { k++; setTimeout(run, 700); } });
    };
    run();
  }
  function gngTest() {
    app.innerHTML = `<a href="#player-assess" class="muted">← Tests</a><div class="kicker" style="margin-top:10px">Focus test</div><h2>Go / No-Go</h2>
      <p class="muted">An arrow appears. Tap the pad as fast as you can. <b>But never tap on a red arrow.</b> 30 signals.</p>
      <div class="gng" id="pad">TAP TO START</div><p id="gres"></p>`;
    const pad = $("#pad"); let n = 0, ok = 0, cur = null, tm, started = false;
    const next = () => {
      if (n >= 30) {
        const pct = Math.round(ok / 30 * 100); P().inapp.gng = pct; save();
        pad.textContent = pct + "%"; pad.style.color = "var(--or)";
        $("#gres").innerHTML = `Your focus level: <b>${lvName(lvFrom(GNG_THR, pct))}</b> · <a href="#player-assess">Back to tests</a>`; return;
      }
      pad.textContent = ""; cur = null;
      setTimeout(() => {
        const red = Math.random() < 0.3; cur = { red, hit: false };
        pad.textContent = ["←", "→", "↑", "↓"][Math.floor(Math.random() * 4)]; pad.style.color = red ? "var(--red)" : "var(--grn)";
        tm = setTimeout(() => { if (!cur.hit) { if (cur.red) ok++; } n++; next(); }, 750);
      }, 400 + Math.random() * 600);
    };
    pad.onclick = () => {
      if (!started) { started = true; next(); return; }
      if (!cur || cur.hit) return; cur.hit = true; clearTimeout(tm);
      if (!cur.red) ok++; n++; pad.textContent = cur.red ? "✗" : "✓"; setTimeout(next, 250);
    };
  }
  function mentalTest() {
    app.innerHTML = `<a href="#player-assess" class="muted">← Tests</a><div class="kicker" style="margin-top:10px">Mindset check</div><h2>Be honest. Nobody else sees this.</h2>
      <p class="muted">1 = never · 5 = always</p>
      ${MENTAL_Q.map((q, i) => `<div class="card" style="margin-bottom:10px"><b>${q}</b><input class="range" type="range" min="1" max="5" value="3" data-m="${i}"><div class="muted" data-mv="${i}">3</div></div>`).join("")}
      <button class="btn" id="m-go">Save ▶</button>`;
    app.querySelectorAll("[data-m]").forEach(r => r.oninput = () => app.querySelector(`[data-mv="${r.dataset.m}"]`).textContent = r.value);
    $("#m-go").onclick = () => {
      const v = [...app.querySelectorAll("[data-m]")].map(r => +r.value);
      P().inapp.mental = Math.round(v.reduce((a, b) => a + b, 0) / v.length * 100) / 100; save(); go("#player-assess");
    };
  }
  function profileView() {
    if (!P().profile) return onboarding();
    const lv = levels(); const pr = priorities();
    const byP = {}; Object.keys(SKILLS).forEach(s => (byP[SKILLS[s].pillar] = byP[SKILLS[s].pillar] || []).push(s));
    app.innerHTML = `<div class="kicker">Player pathway</div><h2>${esc(P().profile.name)}'s profile</h2>${pnav("profile")}
      <div class="grid g2">${PILLARS.map(p => `<div class="card"><h3>${p}</h3>${(byP[p] || []).map(s => `<div class="skillrow"><span>${SKILLS[s].name}</span><b>${lv[s] != null ? lvName(lv[s]) : '<span class="muted">Not tested</span>'}</b>${lv[s] != null ? ladder(lv[s]) : ""}</div>`).join("")}</div>`).join("")}</div>
      <div class="sp"></div><div class="card"><div class="kicker">Your priorities</div>
      ${pr.length ? `<h3>${pr.map(s => SKILLS[s].name).join(" · ")}</h3><p class="muted">Your weakest skills first, max one per area. Shooting is trained in every session.</p><a class="btn" href="#player-plan">See my plan ▶</a>` : `<p>Complete at least 4 tests to get your priorities.</p><a class="btn" href="#player-assess">Go to tests ▶</a>`}</div>`;
  }
  function drillCard(s, extra = "") {
    const d = DRILLS[s]; const t = P().tier[s] || 0; const lv = levels()[s];
    return `<div class="drill"><div class="grid g2"><div>${video(d.video, "DRILL DEMO")}</div><div>
      <div class="kicker">${SKILLS[s].name}${lv != null ? " · " + LEVELS[lv] : ""}</div><h3>${d.name}</h3>
      <div class="tiers">${TIERS.map((n, i) => `<span class="${i === t ? "cur" : i < t ? "ok" : ""}">${i < t ? "✓ " : ""}${n}</span>`).join("")}</div>
      <p><b>Now:</b> ${d.tiers[t]}</p>
      <div class="kv"><b>Focus</b><span>"${d.cue}"</span><b>Volume</b><span>${d.volume}</span><b>Success</b><span>${d.success}</span>${t >= 1 ? `<b>Brain load</b><span>${d.cognitive}</span>` : ""}<b>Gear</b><span>${d.gear}</span><b>Source</b><span class="muted">${d.source}</span></div>
      ${d.sim ? `<a class="btn ghost sm" href="#player-iq">Open the simulator ▶</a>` : ""}${extra}</div></div></div>`;
  }
  function sessionSkills() {
    const pr = priorities(); const list = [...pr];
    if (!list.some(s => s.startsWith("TI"))) list.push(levels().TI1 != null && levels().TI1 < (levels().TI2 ?? 9) ? "TI1" : "TI2");
    return list;
  }
  function planView() {
    if (!P().profile) return onboarding();
    const pr = priorities(); const c = cadence();
    if (!pr.length) return go("#player-profile");
    app.innerHTML = `<div class="kicker">Player pathway</div><h2>Your plan</h2>${pnav("plan")}
      <div class="grid g3">
        <div class="card"><div class="muted">Sessions / week</div><div class="stat">${c.sessions}</div></div>
        <div class="card"><div class="muted">Session length</div><div class="stat">${c.length} min</div></div>
        <div class="card"><div class="muted">Weekly cap (club + IMPROVE)</div><div class="stat">${c.cap} h</div></div>
      </div>
      ${c.sessions === 0 ? `<div class="notice" style="margin-top:12px">Your club schedule already fills your weekly cap. Rest is part of training: one short 25-min session max, on a light day.</div>` : ""}
      <p class="muted">Each drill climbs 4 tiers. You move up after <b>2 sessions in a row at 80 %</b>. After the last tier, you retest the skill to reach the next level. Retest everything every 4 weeks.</p>
      <h3>Warm-up, every session</h3>${drillCard("PH6")}
      <h3>Your priorities</h3>${sessionSkills().map(s => drillCard(s)).join("")}
      <h3>Mindset, every session</h3>${drillCard("ME1")}
      <a class="btn" href="#player-train">Start today's session ▶</a>`;
  }
  function train() {
    if (!P().profile) return onboarding();
    if (!priorities().length) return go("#player-assess");
    const list = ["PH6", ...sessionSkills(), "ME1"];
    app.innerHTML = `<div class="kicker">Player pathway</div><h2>Today's session</h2>${pnav("train")}
      <div class="card"><h3>Readiness check</h3><p class="muted">How do you feel today?</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn sm" data-r="g">🟢 Ready</button><button class="btn ghost sm" data-r="o">🟠 Tired</button><button class="btn ghost sm" data-r="r">🔴 Pain or no sleep</button></div><div id="rd"></div></div>
      <div id="sess"></div>`;
    app.querySelectorAll("[data-r]").forEach(b => b.onclick = () => {
      const r = b.dataset.r;
      if (r === "r") { $("#rd").innerHTML = `<div class="notice" style="margin-top:10px">No training today. Rest, sleep, and if the pain stays, see a health professional. Coming back healthy is part of the plan.</div>`; $("#sess").innerHTML = ""; return; }
      $("#rd").innerHTML = r === "o" ? `<div class="notice" style="margin-top:10px">Short version today: 25 minutes, half the volume, same quality.</div>` : "";
      renderSession(list);
    });
  }
  function renderSession(list) {
    $("#sess").innerHTML = `<div class="sp"></div>` + list.map(s => drillCard(s, `
      <div style="margin-top:12px"><b>How did it go?</b> <span class="muted">% of reps done right</span>
      <input class="range" type="range" min="0" max="100" step="5" value="70" data-x="${s}"><div><span class="stat" style="font-size:30px" data-xv="${s}">70%</span></div></div>`)).join("") +
      `<button class="btn" id="s-save">Save my session ▶</button><div id="s-res"></div>`;
    app.querySelectorAll("[data-x]").forEach(r => r.oninput = () => app.querySelector(`[data-xv="${r.dataset.x}"]`).textContent = r.value + "%");
    $("#s-save").onclick = () => {
      const msgs = []; const date = new Date().toISOString().slice(0, 10);
      app.querySelectorAll("[data-x]").forEach(r => {
        const s = r.dataset.x, pct = +r.value, t = P().tier[s] || 0;
        P().logs.push({ date, s, t, pct });
        if (pct >= 80) {
          P().streak[s] = (P().streak[s] || 0) + 1;
          if (P().streak[s] >= 2) {
            P().streak[s] = 0;
            if (t < 3) { P().tier[s] = t + 1; msgs.push(`⬆ <b>${SKILLS[s].name}</b>: next tier unlocked (${TIERS[t + 1]}).`); }
            else if (!["PH6", "ME1"].includes(s)) { P().retest[s] = true; msgs.push(`🏁 <b>${SKILLS[s].name}</b>: all tiers mastered. Retest this skill to level up.`); }
          } else msgs.push(`✓ <b>${SKILLS[s].name}</b>: 80 % reached. One more session to move up.`);
        } else { P().streak[s] = 0; msgs.push(`↻ <b>${SKILLS[s].name}</b>: ${pct} %. Same tier next time, focus on quality.`); }
      });
      save();
      $("#s-res").innerHTML = `<div class="card" style="margin-top:14px"><h3>Session saved</h3>${msgs.map(m => `<p>${m}</p>`).join("")}<a class="btn" href="#player-progress">See my progress ▶</a></div>`;
      $("#s-save").disabled = true;
    };
  }
  function progress() {
    if (!P().profile) return onboarding();
    const logs = P().logs; const days = [...new Set(logs.map(l => l.date))];
    const re = Object.keys(P().retest).filter(k => P().retest[k]);
    const since = P().assessedAt ? Math.floor((Date.now() - new Date(P().assessedAt)) / 864e5) : 0;
    app.innerHTML = `<div class="kicker">Player pathway</div><h2>Your progress</h2>${pnav("progress")}
      <div class="grid g3"><div class="card"><div class="muted">Sessions</div><div class="stat">${days.length}</div></div>
      <div class="card"><div class="muted">Drills logged</div><div class="stat">${logs.length}</div></div>
      <div class="card"><div class="muted">Days since your test</div><div class="stat">${since}</div></div></div>
      ${since >= 28 ? `<div class="notice" style="margin-top:12px">4 weeks have passed: time to retest. <a href="#player-assess">Retest now</a></div>` : ""}
      ${re.length ? `<div class="notice" style="margin-top:12px">Ready to retest: ${re.map(s => SKILLS[s].name).join(", ")}. <a href="#player-assess">Go to tests</a></div>` : ""}
      <div class="sp"></div><div class="card"><h3>Skill by skill</h3>
      ${Object.keys(DRILLS).filter(s => logs.some(l => l.s === s)).map(s => {
        const L = logs.filter(l => l.s === s).slice(-12);
        return `<div class="skillrow"><span>${SKILLS[s].name} <span class="muted">· ${TIERS[P().tier[s] || 0]}</span></span><b>${L[L.length - 1].pct}%</b>
          <svg viewBox="0 0 120 30" style="grid-column:1/-1;width:100%;height:40px"><line x1="0" x2="120" y1="${30 - 0.8 * 28}" y2="${30 - 0.8 * 28}" stroke="#40cc73" stroke-dasharray="2 2" stroke-width=".6"/><polyline fill="none" stroke="#ff781c" stroke-width="1.6" points="${L.map((l, i) => `${L.length === 1 ? 60 : i * 120 / (L.length - 1)},${30 - l.pct / 100 * 28}`).join(" ")}"/></svg></div>`;
      }).join("") || '<p class="muted">No session logged yet.</p>'}</div>`;
  }
  function about() {
    app.innerHTML = `<div class="kicker">About</div><h2>IMPROVE Academy</h2>
      <p>Train yourself, by yourself, with a plan. A coaching method built on FIBA, USA Basketball, Impact Basketball and NBA player-development standards, reformulated by IMPROVE.</p>
      <div class="card"><h3>Your data</h3><p class="muted">Your progress is stored on this device only. Save a backup or move it to another device.</p>
      <button class="btn sm" id="exp">Download my backup</button> <label class="btn ghost sm">Restore a backup<input type="file" id="imp" accept="application/json" hidden></label>
      <button class="btn ghost sm" id="rst">Reset everything</button></div>`;
    $("#exp").onclick = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: "application/json" })); a.download = "improve-academy-backup.json"; a.click(); };
    $("#imp").onchange = e => { const f = e.target.files[0]; if (!f) return; f.text().then(t => { try { S = JSON.parse(t); save(); location.hash = "#home"; location.reload(); } catch (x) { $("#rst").textContent = "Invalid backup file"; } }); };
    let armed = false;
    $("#rst").onclick = () => { if (!armed) { armed = true; $("#rst").textContent = "Tap again to delete everything"; return; } S = {}; save(); location.hash = "#home"; location.reload(); };
  }

  // ---------- router ----------
  function go(h) { if (location.hash !== h) location.hash = h; else route(); }
  function route() {
    const h = location.hash.replace(/^#/, "").split("-");
    document.querySelectorAll("[data-nav]").forEach(a => a.classList.toggle("on", a.dataset.nav === h[0]));
    window.scrollTo(0, 0);
    if (h[0] === "coach") { if (h[1] === "lesson") return lesson(h[2]); if (h[1] === "lab") return lab(); return coachHome(); }
    if (h[0] === "player") {
      const v = { assess, profile: profileView, plan: planView, train, progress, iq: iqTest, gng: gngTest, mental: mentalTest }[h[1]];
      return v ? v() : playerHome();
    }
    if (h[0] === "about") return about();
    home();
  }
  window.addEventListener("hashchange", route);
  route();
})();
