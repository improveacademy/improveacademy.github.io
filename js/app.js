// IMPROVE Academy — app shell, router, personalised coach & player pathways. Data stays on the device (localStorage).
(function () {
  const $ = s => document.querySelector(s);
  const app = $("#app");
  const KEY = "improve-academy-v1";
  let S;
  try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { S = {}; }
  S.coach = S.coach || {}; S.coach.done = S.coach.done || {}; S.coach.rate = S.coach.rate || {}; S.coach.concepts = S.coach.concepts || {}; S.coach.sit = S.coach.sit || {}; S.coach.diag = S.coach.diag || {};
  S.player = S.player || {};
  const P0 = { profile: null, results: {}, inapp: {}, tier: {}, streak: {}, retest: {}, logs: [], assessedAt: null };
  for (const k in P0) if (S.player[k] == null) S.player[k] = P0[k];
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } };
  const P = () => S.player, C = () => S.coach;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };

  // ---------- shared ----------
  function video(v, label) {
    if (!v) return `<div class="video empty"><div class="play"></div><div>${label || "DEMO VIDEO"}</div></div>`;
    if (/^[\w-]{11}$/.test(v)) return `<div class="video"><iframe src="https://www.youtube-nocookie.com/embed/${v}?rel=0" allow="accelerometer; encrypted-media; picture-in-picture" allowfullscreen></iframe></div>`;
    return `<div class="video"><video src="${v}" controls playsinline preload="metadata"></video></div>`;
  }
  const lvName = i => `<span class="lv-${i}">${LEVELS[i]}</span>`;
  const ladder = (i, n = 5) => `<div class="ladder">${Array.from({ length: n }, (_, k) => `<i class="${k <= i ? "on" : ""}"></i>`).join("")}</div>`;
  const sel = (id, opts, val) => `<select id="${id}">${opts.map(([v, l]) => `<option value="${v}"${v === val ? " selected" : ""}>${l}</option>`).join("")}</select>`;

  function programPlayer() {
    app.innerHTML = `<section class="mhero"><div class="kicker">The Player Program</div><h1>Train like a pro.<br><span class="or">By yourself. With a plan.</span></h1>
      <p class="lead">Test every skill. Get the exact drills you need. Level up in loops: Rookie to Elite.</p>
      <div class="ctas"><a class="btn big" href="#player">Take the free test ▶</a></div><p class="muted small">Free · about 30 minutes on the court · results right away</p></section>
      <section><h2>5 levels. One goal: game-ready.</h2><div class="ladder5">${LEVEL_INFO.map((l, i) => `<div class="lv lv-b${i}"><b>${l.name}</b><span>${l.focus}</span></div>`).join("")}</div>
      <p class="muted">You only move up when you prove it: 80 % twice, then a retest.</p></section>
      <section><h2>What you get</h2><div class="grid g2 feat">
        <div class="card"><h3>Your skill map</h3><p class="muted">Dribble, shooting, finishing, defense, IQ, body, mind. See exactly where you stand.</p></div>
        <div class="card"><h3>A 12-week program</h3><p class="muted">Built around your age, position, schedule and equipment. Hoop or no hoop.</p></div>
        <div class="card"><h3>Drill videos</h3><p class="muted">Every drill demonstrated. 4 steps from easy to game pressure.</p></div>
        <div class="card"><h3>Brain training</h3><p class="muted">Decisions, reaction, focus. Built into your drills, not on the side.</p></div></div></section>
      <section class="mfinal"><h2>Find out your level today.</h2><a class="btn big" href="#player">Start my free test ▶</a></section>`;
  }
  function programCoach() {
    const nSit = Object.keys(PLAYS).filter(id => PLAYS[id].steps.some(s => s.decide)).length;
    app.innerHTML = `<section class="mhero"><div class="kicker">The Coach Program</div><h1>See it. Name it.<br><span class="or">Call it.</span></h1>
      <p class="lead">Great coaches don't memorize plays. They read the game. We train that, with live situations that freeze and ask for your call.</p>
      <div class="ctas"><a class="btn big" href="#coach">Take the free coach test ▶</a></div><p class="muted small">Free · ${nSit} situations · about 10 minutes</p></section>
      <section><h2>How you'll train</h2><div class="steps3">
        <div><b>1</b><h3>Watch</h3><p class="muted">A real game situation plays out on the court.</p></div>
        <div><b>2</b><h3>Freeze & decide</h3><p class="muted">What is it? What do you call? Answer against the clock.</p></div>
        <div><b>3</b><h3>Loop</h3><p class="muted">Miss it and it comes back with the lesson. Nail it and the clock gets faster, until it's instinct.</p></div></div></section>
      <section><h2>From first practice to running a program</h2><div class="ladder5 four">${COACH_LEVELS.map((l, i) => `<div class="lv lv-b${i + 1}"><b>${l.name}</b><span>${l.ref}</span></div>`).join("")}</div></section>
      <section><h2>What you get</h2><div class="grid g2 feat">
        <div class="card"><h3>Your coaching profile</h3><p class="muted">What you recognise, what you call right, and the gaps for your role.</p></div>
        <div class="card"><h3>Daily training loops</h3><p class="muted">5 minutes a day. The situations you miss, until you don't.</p></div>
        <div class="card"><h3>The simulator lab</h3><p class="muted">Every action step by step: 2-player, 3-player, systems, zones, defense, transition.</p></div>
        <div class="card"><h3>Lessons that matter</h3><p class="muted">Short, practical, linked to your mistakes. With an on-court task every time.</p></div></div></section>
      <section class="mfinal"><h2>How well do you really read the game?</h2><a class="btn big" href="#coach">Find out for free ▶</a></section>`;
  }

  // ---------- progressive lead capture (free tests) ----------
  const CFG = window.IMPROVE_CONFIG || {};
  function sendLead(kind, step, data) {
    S.lead = S.lead || {}; S.lead[kind] = { ...(S.lead[kind] || {}), ...data, ["s" + step]: today() }; save();
    if (!CFG.leadsEndpoint) return;
    try {
      fetch(CFG.leadsEndpoint, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ _subject: `IMPROVE Academy lead · ${kind} · step ${step}`, kind, step, ...S.lead[kind] }) }).catch(() => { });
    } catch (e) { }
  }
  const leadOf = kind => (S.lead || {})[kind] || {};
  function gate(kind, step, total, title, sub, fields, next, host) {
    const el = host || app;
    el.innerHTML = `<div class="gate card"><div class="gsteps">${Array.from({ length: total }, (_, i) => `<i class="${i < step ? "on" : ""}"></i>`).join("")}</div>
      <div class="kicker">Step ${step} of ${total} · ${step === 1 ? "20 seconds" : "10 seconds"}</div><h2>${title}</h2><p class="muted">${sub}</p>
      <form id="gform" class="form" novalidate>${fields.map(f => `<label>${f.label}${f.opt ? ' <span class="muted">(optional)</span>' : ""}</label>${f.html || `<input id="g-${f.id}" type="${f.type || "text"}" ${f.ph ? `placeholder="${f.ph}"` : ""} autocomplete="${f.ac || "on"}" value="${esc(leadOf(kind)[f.id] || "")}">`}`).join("")}
      <div id="gerr" class="err"></div><button class="btn big" type="submit">${step === total ? (kind === "player" ? "Build my program ▶" : "Show my results ▶") : "Continue ▶"}</button></form>
      <p class="muted small">🔒 Free. We only use this to send your results and training tips. No spam, unsubscribe anytime.</p></div>`;
    el.querySelector("#gform").onsubmit = e => {
      e.preventDefault(); const data = {};
      for (const f of fields) {
        const v = (el.querySelector("#g-" + f.id).value || "").trim(); data[f.id] = v;
        if (!f.opt && !v) { el.querySelector("#gerr").textContent = `Please fill in: ${f.label}.`; return; }
        if (f.type === "email" && v && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) { el.querySelector("#gerr").textContent = "Please enter a valid email."; return; }
      }
      sendLead(kind, step, data); next(data);
    };
  }
  const selF = (id, label, opts) => ({ id, label, html: sel("g-" + id, opts, opts[0][0]) });

  // =====================================================================
  // COACH
  // =====================================================================
  const allLessons = () => COACH.flatMap((l, k) => l.lessons.map(x => ({ ...x, level: l, lk: k })));
  const compById = id => { for (const d of COACH_DOMAINS) for (const c of d.comps) if (c.id === id) return { ...c, domain: d }; };
  function coachLevelNow() {
    const r = Object.values(C().rate); if (!r.length) return 0;
    return Math.round(r.reduce((a, b) => a + b, 0) / r.length * 10) / 10; // 0..4
  }
  function levelOpen(k) {
    if (k === 0) return true;
    const prev = COACH[k - 1].lessons; const done = prev.filter(x => C().done[x.id]).length;
    return done / prev.length >= 0.7 || coachLevelNow() >= k;
  }
  function gapOf(compId) {
    const c = compById(compId); if (!c) return 0;
    const role = COACH_ROLES[C().profile?.role || "club"]; const target = role.target[c.domain.id] || 2;
    return Math.max(0, target - (C().rate[compId] || 0));
  }
  function mentorFit(x) {
    const m = mentorOf(); if (!m || !m.pillars.includes(x.pillar)) return 0;
    if (m.only && !m.only.test(x.title)) return 0; if (m.not && m.not.test(x.title)) return 0; return 2;
  }
  function pathway() {
    return allLessons().filter(x => !C().done[x.id] && levelOpen(x.lk))
      .map(x => ({ x, score: (LESSON_COMP[x.id] || []).reduce((a, c) => a + gapOf(c), 0) - x.lk * 0.5 + mentorFit(x) }))
      .sort((a, b) => b.score - a.score).map(o => o.x);
  }
  // ---- situation training (the core of the coach pathway) ----
  const CTIERS = [["Learn", 0, "No clock: watch, recognise, decide."], ["Recognise", 12, "12 seconds per question."], ["React", 7, "7 seconds per question."], ["Instinct", 4, "4 seconds: game speed."]];
  const SIT_IDS = () => Object.keys(PLAYS).filter(id => PLAYS[id].steps.some(s => s.decide));
  const sit = id => (C().sit[id] = C().sit[id] || { tier: 0, streak: 0, hist: [], mastered: false });
  function recogOf(id) {
    const others = SIT_IDS().filter(x => x !== id && PLAYS[x].title !== PLAYS[id].title).sort(() => Math.random() - 0.5).slice(0, 3).map(x => PLAYS[x].title);
    const options = [PLAYS[id].title, ...others].sort(() => Math.random() - 0.5);
    return { options, a: options.indexOf(PLAYS[id].title) };
  }
  const lessonForSim = id => allLessons().find(x => (x.sims || []).includes(id));
  function record(id, rec, dec) {
    const st = sit(id); const pass = rec && dec; const msgs = [];
    st.hist.push({ date: today(), t: st.tier, rec, dec });
    if (pass) {
      st.streak++;
      if (st.streak >= 2) {
        st.streak = 0;
        if (st.tier < 3) { st.tier++; msgs.push(`⬆ Next tier: ${CTIERS[st.tier][0]} (${CTIERS[st.tier][2]})`); }
        else { st.mastered = true; msgs.push("🏁 Situation mastered at game speed."); }
      } else msgs.push("✓ Right twice in a row moves you up a tier.");
    } else { st.streak = 0; msgs.push("↻ This situation comes back in your next loop."); }
    save(); return { pass, msgs };
  }
  function loopPick(n = 3) {
    return SIT_IDS().filter(id => !sit(id).mastered)
      .map(id => { const s = sit(id); const last = s.hist[s.hist.length - 1]; return { id, score: s.tier * 2 + s.streak + (last && !(last.rec && last.dec) ? -3 : 0) + Math.random() * 0.5 }; })
      .sort((x, y) => x.score - y.score).slice(0, n).map(o => o.id);
  }
  function catStats() {
    const cats = {};
    SIT_IDS().forEach(id => { const c = PLAYS[id].cat; const s = sit(id); const d = C().diag[id];
      const o = cats[c] = cats[c] || { n: 0, rec: 0, dec: 0, tested: 0, mastered: 0, tier: 0 };
      o.n++; o.tier += s.tier + (s.mastered ? 1 : 0); if (s.mastered) o.mastered++; if (d) { o.tested++; if (d.rec) o.rec++; if (d.dec) o.dec++; } });
    return cats;
  }
  function coachStart() {
    gate("coach", 1, 3, "Your free coach test", "Watch real game situations. Recognise them. Make the call. It starts with your name.",
      [{ id: "name", label: "Name", ph: "Coach ...", ac: "name" }, { id: "email", label: "Email", type: "email", ph: "you@email.com", ac: "email" }],
      d => { C().profile = C().profile || { role: "club", age: "u18", lvl: "regional", yrs: 0 }; C().profile.name = d.name; save(); go("#coach-diagnostic"); });
  }
  function coachHome() {
    if (!C().profile || !leadOf("coach").s1) return coachStart();
    if (!Object.keys(C().diag).length) return go("#coach-diagnostic");
    const ids = SIT_IDS(); const d = Object.values(C().diag);
    const rec = d.filter(x => x.rec).length, dec = d.filter(x => x.dec).length;
    const mastered = ids.filter(id => sit(id).mastered).length;
    const cats = catStats(); const next = loopPick();
    const L = allLessons(); const done = L.filter(x => C().done[x.id]).length;
    const study = [...new Set(next.map(lessonForSim).filter(Boolean).map(x => x.id))].map(id => L.find(x => x.id === id)).filter(x => !C().done[x.id]);
    const pw = pathway().filter(x => !study.includes(x)).slice(0, 5);
    app.innerHTML = `<div class="kicker">Coach pathway · ${esc(COACH_ROLES[C().profile.role].name)}</div><h2>${esc(C().profile.name)}, your training loop</h2>
      ${cnav("path")}
      <div class="grid g3">
        <div class="card"><div class="muted">Situations recognised (test)</div><div class="stat">${rec} / ${d.length}</div></div>
        <div class="card"><div class="muted">Right calls (test)</div><div class="stat">${dec} / ${d.length}</div></div>
        <div class="card"><div class="muted">Situations mastered</div><div class="stat">${mastered} / ${ids.length}</div><div class="bar" style="margin-top:8px"><i style="width:${mastered / ids.length * 100}%"></i></div></div>
      </div>
      <div class="sp"></div>
      <div class="card loopcard"><div class="kicker">Today's loop · 3 situations · about 5 minutes</div>
        <h3>Watch · recognise · decide · study · come back</h3>
        <div class="loopsteps"><span>1 · The play runs and freezes</span><span>2 · What is it?</span><span>3 · What do you call?</span><span>4 · Missed? Study it</span><span>5 · It comes back until it's automatic</span></div>
        <p class="muted">${next.map(id => `${PLAYS[id].cat} · tier ${CTIERS[sit(id).tier][0]}`).join("<br>") || "Everything is mastered. Impressive."}</p>
        ${next.length ? `<a class="btn" href="#coach-loop">Start today's loop ▶</a>` : ""}</div>
      <div class="sp"></div>
      <div class="card"><h3>Your situations, by family</h3>
        ${Object.entries(cats).map(([c, o]) => `<div class="gaprow"><span>${c}</span><div class="gapbar"><i style="width:${o.tier / (o.n * 4) * 100}%"></i></div><span class="muted">${o.mastered}/${o.n} mastered</span></div>`).join("")}
        <p class="muted" style="font-size:13px">Each situation climbs 4 tiers: ${CTIERS.map(t => t[0]).join(" → ")}. Right twice in a row = next tier.</p></div>
      <div class="sp"></div><div class="kicker">Study</div><h3>Lessons behind today's situations</h3>
      ${study.map((x, i) => lessonRow(x, i + 1)).join("") || '<p class="muted">No lesson needed for today\'s situations.</p>'}
      ${pw.length ? `<h3 style="margin-top:18px">Next lessons for your role</h3>${pw.map((x, i) => lessonRow(x, i + 1)).join("")}` : ""}
      <p class="muted">${done} / ${L.length} lessons completed · <a href="#coach-all">all lessons</a></p>`;
  }
  function diagnostic() {
    if (!C().profile || !leadOf("coach").s1) return coachStart();
    const ids = SIT_IDS();
    app.innerHTML = `<div class="kicker">Coach pathway</div><h2>Situation test</h2>${cnav("diag")}
      <div class="card"><p style="font-size:18px">We don't test theory. You will watch <b>${ids.length} real game situations</b>. Each one freezes at the key moment.</p>
      <ul class="points"><li><b>Step 1 · Recognise:</b> what is this situation?</li><li><b>Step 2 · Decide:</b> what do you call?</li><li>No clock for this first test. Your answers build your personal training loops.</li></ul>
      <div class="sp"></div><button class="btn" id="d-go">Start the test ▶</button></div><div id="dz"></div>`;
    $("#d-go").onclick = () => {
      let k = 0; let rec = false, dec = false;
      const run = () => {
        if (k === 6 && !leadOf("coach").s2) return gate("coach", 2, 3, "Nice start. Quick one.", "So we compare you with coaches like you.",
          [selF("role", "Your role", Object.entries(COACH_ROLES).map(([key, r]) => [key, r.name])), selF("lvl", "Level you coach", [["regional", "Regional"], ["local", "Local / grassroots"], ["national", "National"], ["pro", "Professional"]])],
          d => { C().profile.role = d.role; C().profile.lvl = d.lvl; save(); run(); }, $("#dz"));
        if (k >= ids.length) {
          save();
          if (!leadOf("coach").s3) return gate("coach", 3, 3, "Your results are ready", "Last step and they're yours.",
            [{ id: "team", label: "Club or team", ph: "Your club" }, { id: "country", label: "Country", ph: "Morocco", ac: "country-name" }, { id: "phone", label: "WhatsApp number", type: "tel", opt: true, ph: "+212 ...", ac: "tel" }], () => go("#coach"));
          return go("#coach");
        }
        const id = ids[k]; rec = false; dec = false;
        $("#dz").innerHTML = `<div class="sp"></div><span class="pill or">Situation ${k + 1} / ${ids.length}</span><div id="dsim"></div>`;
        Sim($("#dsim"), PLAYS[id], { quiz: true, recognize: recogOf(id), onRecognize: ok => rec = ok, onAnswer: ok => dec = ok,
          onEnd: () => { C().diag[id] = { rec, dec, date: today() }; const st = sit(id); if (rec && dec && st.tier === 0) st.tier = 1; save(); k++; setTimeout(run, 600); } });
        $("#dz").scrollIntoView({ behavior: "smooth" });
      };
      $("#d-go").closest(".card").style.display = "none"; run();
    };
  }
  function loop() {
    if (!C().profile || !leadOf("coach").s1) return coachStart();
    const ids = loopPick(); if (!ids.length) return go("#coach");
    let k = 0; const res = [];
    app.innerHTML = `<a href="#coach" class="muted">← My training loop</a><div class="kicker" style="margin-top:10px">Training loop</div><h2>3 situations. Recognise, decide.</h2><div id="lz"></div>`;
    const run = () => {
      if (k >= ids.length) {
        $("#lz").innerHTML = `<div class="card"><h3>Loop done</h3>${res.map(r => `<p><b>${PLAYS[r.id].title}</b>: ${r.pass ? "✓" : "✗"} ${r.msgs.join(" ")}</p>`).join("")}
          <a class="btn" href="#coach">Back to my loop ▶</a> <a class="btn ghost" href="#coach-loop" onclick="setTimeout(()=>location.reload(),10)">Another loop ▶</a></div>`; return;
      }
      const id = ids[k]; const st = sit(id); const tier = CTIERS[st.tier]; let rec = false, dec = false;
      $("#lz").innerHTML = `<span class="pill or">Situation ${k + 1} / ${ids.length}</span> <span class="pill">Tier: ${tier[0]} · ${tier[2]}</span><div id="lsim"></div><div id="lfb"></div>`;
      Sim($("#lsim"), PLAYS[id], { quiz: true, timer: tier[1] || undefined, recognize: recogOf(id), onRecognize: ok => rec = ok, onAnswer: ok => dec = ok,
        onEnd: () => {
          const r = record(id, rec, dec); res.push({ id, ...r });
          const ls = lessonForSim(id);
          $("#lfb").innerHTML = `<div class="card"><h3>${r.pass ? "Both right." : "Study it now."}</h3><p>${r.msgs.join(" ")}</p>
            ${r.pass ? "" : `<p class="muted">Replay the situation step by step with the explanations${ls ? `, then read the lesson <a href="#coach-lesson-${ls.id}">${ls.title}</a>` : ""}.</p><div id="lstudy"></div>`}
            <button class="btn" id="lnext">${k + 1 < ids.length ? "Next situation ▶" : "See my loop ▶"}</button></div>`;
          if (!r.pass) Sim($("#lstudy"), PLAYS[id]);
          $("#lnext").onclick = () => { k++; run(); };
        } });
    };
    run();
  }
  function cnav(cur) {
    const items = [["path", "My loop", "#coach"], ["diag", "Situation test", "#coach-diagnostic"], ["all", "Lessons", "#coach-all"], ["concepts", "Concepts", "#coach-concepts"], ["lab", "Simulator lab", "#coach-lab"], ["assess", "Self-check", "#coach-assess"]];
    return `<div class="steps">${items.map(([k, l, h]) => `<a class="${k === cur ? "on" : ""}" href="${h}">${l}</a>`).join("")}</div>`;
  }
  function lessonRow(x, n) {
    const ok = C().done[x.id], open = levelOpen(x.lk);
    const comps = (LESSON_COMP[x.id] || []).map(c => compById(c)?.name).filter(Boolean).join(" · ");
    return `<a class="lesson ${ok ? "done" : ""} ${open ? "" : "locked"}" href="#coach-lesson-${x.id}">
      <span class="n">${ok ? "✓" : open ? n : "🔒"}</span><span class="t"><b>${x.title}</b><span class="muted">L${x.lk + 1} · ${comps || x.pillar}${x.sims ? " · simulator" : ""}</span></span><span class="or">▶</span></a>`;
  }
  function coachOnboarding() {
    app.innerHTML = `<div class="kicker">Coach pathway</div><h2>Tell us about your coaching</h2>
      <p class="muted">Practical, not theoretical. The situation test shows what you recognise and what you call. Your training loops do the rest.</p>
      <div class="card form" style="max-width:600px">
        <label>Name</label><input id="c-name" maxlength="30" placeholder="Coach">
        <label>Your role</label>${sel("c-role", Object.entries(COACH_ROLES).map(([k, r]) => [k, r.name]), "club")}
        <label>Age group you coach</label>${sel("c-age", [["u12", "U12 and under"], ["u14", "U13-U14"], ["u18", "U15-U18"], ["senior", "Senior"]], "u18")}
        <label>Competition level</label>${sel("c-lvl", [["local", "Local / grassroots"], ["regional", "Regional"], ["national", "National"], ["pro", "Professional"]], "regional")}
        <label>Years of coaching</label><input id="c-yrs" type="number" min="0" max="50" value="3">
        <div class="sp"></div><button class="btn" id="c-go">Next: self-assessment ▶</button></div>`;
    $("#c-go").onclick = () => {
      C().profile = { name: $("#c-name").value.trim() || "Coach", role: $("#c-role").value, age: $("#c-age").value, lvl: $("#c-lvl").value, yrs: +$("#c-yrs").value || 0 };
      save(); go("#coach-diagnostic");
    };
  }
  function coachAssess() {
    if (!C().profile || !leadOf("coach").s1) return coachStart();
    app.innerHTML = `<div class="kicker">Coach pathway</div><h2>Self-assessment</h2>${cnav("assess")}
      <p class="muted">For each competency, pick the highest level you can honestly do today. Tap a level to read its description.</p>
      ${COACH_DOMAINS.map(d => `<div class="card" style="margin-bottom:14px"><h3>${d.name}</h3>${d.comps.map(c => `
        <div class="comp"><b>${c.name}</b>
          <div class="seg">${["Not yet", ...c.lv.map((t, i) => `L${i + 1}`)].map((l, i) => `<button data-c="${c.id}" data-v="${i}" class="${(C().rate[c.id] || 0) === i ? "on" : ""}" ${i > 0 && c.lv[i - 1] === "—" ? "disabled" : ""}>${l}</button>`).join("")}</div>
          <div class="muted desc" data-d="${c.id}">${descOf(c, C().rate[c.id] || 0)}</div></div>`).join("")}</div>`).join("")}
      <button class="btn" id="a-go">Save my self-check ▶</button>`;
    app.querySelectorAll("[data-c]").forEach(b => b.onclick = () => {
      const id = b.dataset.c, v = +b.dataset.v; C().rate[id] = v; save();
      app.querySelectorAll(`[data-c="${id}"]`).forEach(x => x.classList.toggle("on", +x.dataset.v === v));
      app.querySelector(`[data-d="${id}"]`).textContent = descOf(compById(id), v);
    });
    $("#a-go").onclick = () => { COACH_DOMAINS.forEach(d => d.comps.forEach(c => { if (C().rate[c.id] == null) C().rate[c.id] = 0; })); save(); go("#coach"); };
  }
  const descOf = (c, v) => v === 0 ? `Not yet. L1 means: ${c.lv[0] === "—" ? c.lv[1] : c.lv[0]}` : `L${v}: ${c.lv[v - 1]}`;
  function coachAll() {
    let html = `<div class="kicker">Coach pathway</div><h2>All lessons</h2>${C().profile ? cnav("all") : ""}`;
    COACH.forEach((lv, k) => {
      const d = lv.lessons.filter(x => C().done[x.id]).length;
      html += `<div class="sp"></div><div class="kicker">Level ${k + 1} · ${lv.ref}</div><h2>${lv.name}</h2><p class="muted">${lv.goal}</p>
        <p><span class="pill ${d === lv.lessons.length ? "grn" : "or"}">${d} / ${lv.lessons.length}</span> ${levelOpen(k) ? "" : '<span class="pill">Locked: complete 70 % of the previous level or self-assess higher</span>'}</p>
        ${lv.lessons.map((x, i) => lessonRow({ ...x, lk: k }, i + 1)).join("")}`;
    });
    app.innerHTML = html;
  }
  function lesson(id) {
    const L = allLessons(); const x = L.find(y => y.id === id);
    if (!x || !levelOpen(x.lk)) return go("#coach");
    const comps = (LESSON_COMP[x.id] || []).map(compById).filter(Boolean);
    app.innerHTML = `<a href="#coach" class="muted">← My pathway</a>
      <div class="kicker" style="margin-top:10px">Level ${x.lk + 1} · ${x.pillar}</div><h2>${x.title}</h2><p class="muted" style="font-size:18px">${x.summary}</p>
      ${video(x.video, "LESSON VIDEO")}
      <div class="sp"></div><div class="grid g2">
        <div class="card"><h3>Key points</h3><ul class="points">${x.points.map(p => `<li>${p}</li>`).join("")}</ul></div>
        <div class="card"><h3>On the court</h3><div class="task">${x.task}</div>
          ${comps.length ? `<h3 style="margin-top:16px">Competencies</h3>${comps.map(c => `<p><b>${c.name}</b><br><span class="muted">${c.domain.name}</span></p>`).join("")}` : ""}</div>
      </div>
      <div id="sims"></div>
      <div class="card quiz" style="margin-top:14px"><div class="kicker">Decision check</div><h3>${x.quiz.q}</h3>
        ${x.quiz.options.map((o, k) => `<button class="opt" data-k="${k}">${o}</button>`).join("")}<div id="qfb"></div></div>`;
    (x.sims || []).forEach(sid => { if (!PLAYS[sid]) return; const d = document.createElement("div"); $("#sims").appendChild(d); Sim(d, PLAYS[sid]); });
    app.querySelectorAll(".opt").forEach(b => b.onclick = () => {
      const k = +b.dataset.k, ok = k === x.quiz.a;
      app.querySelectorAll(".opt").forEach((o, j) => { o.classList.remove("ok", "ko"); if (j === k) o.classList.add(ok ? "ok" : "ko"); });
      if (ok) { C().done[x.id] = true; save(); }
      const next = C().profile ? pathway()[0] : null;
      $("#qfb").innerHTML = `<div class="fb"><b>${ok ? "Correct. Lesson completed." : "Not quite. Try again."}</b> ${ok ? x.quiz.why : ""}</div>` +
        (ok ? `<div style="margin-top:12px">${next ? `<a class="btn" href="#coach-lesson-${next.id}">Next for you: ${next.title} ▶</a>` : `<a class="btn" href="#coach">Back to my pathway ▶</a>`}</div>` : "");
    });
  }
  function concepts() {
    const cats = [...new Set(CONCEPTS.map(c => c[0]))];
    app.innerHTML = `<div class="kicker">Coach pathway</div><h2>Concepts to master</h2>${C().profile ? cnav("concepts") : ""}
      <p class="muted">The complete catalogue, from Foundation (L1) to Elite (L4). Tick what you can teach today.</p>
      ${cats.map(cat => `<div class="card" style="margin-bottom:12px"><h3>${cat}</h3>${CONCEPTS.map((c, i) => [c, i]).filter(([c]) => c[0] === cat).sort((a, b) => a[0][1] - b[0][1]).map(([c, i]) => {
        const link = c[3].startsWith("sim:") ? `#coach-lab-${c[3].slice(4).replace(/_/g, "-")}` : `#coach-lesson-${c[3]}`;
        return `<label class="crow"><input type="checkbox" data-k="${i}" ${C().concepts[i] ? "checked" : ""}><span class="pill">L${c[1]}</span><span>${c[2]}</span><a href="${link}">${c[3].startsWith("sim:") ? "simulate" : "lesson"} ▶</a></label>`;
      }).join("")}</div>`).join("")}`;
    app.querySelectorAll("[data-k]").forEach(b => b.onchange = () => { C().concepts[b.dataset.k] = b.checked; save(); });
  }
  function lab(only) {
    if (only && !PLAYS[only]) only = null;
    const cats = {}; Object.entries(PLAYS).forEach(([id, p]) => { if (!only || id === only) (cats[p.cat] = cats[p.cat] || []).push(id); });
    app.innerHTML = `<a href="#coach" class="muted">← Coach pathway</a><div class="kicker" style="margin-top:10px">Simulator lab</div><h2>Every action, step by step</h2>
      ${C().profile ? cnav("lab") : ""}<p class="muted">Press play. When the play freezes, make the call.</p>
      ${Object.entries(cats).map(([c, ids]) => `<h3 style="margin-top:24px">${c}</h3><div class="grid g2">${ids.map(id => `<div data-sim="${id}"></div>`).join("")}</div>`).join("")}
      ${only ? `<a class="btn ghost sm" href="#coach-lab">All simulations ▶</a>` : ""}
      <div class="card" style="margin-top:14px"><div class="kicker">Your own plays</div><h3>Draw yours, then test them with your roster</h3><p class="muted">Create a play or a drill in the designer, then run it against three defenses with your own players.</p><a class="btn sm" href="#coach-board">Play designer ▶</a> <a class="btn ghost sm" href="#coach-roster">Roster simulator ▶</a></div>${window.LAB ? LAB.filmTools("coach") : ""}`;
    app.querySelectorAll("[data-sim]").forEach(d => Sim(d, PLAYS[d.dataset.sim]));
  }
  function lvFrom(thr, v, lower) {
    if (v === "" || v == null || isNaN(v)) return null;
    let l = 0; thr.forEach((t, i) => { if (lower ? v <= t : v >= t) l = i + 1; }); return l;
  }
  const testById = id => TESTS.find(t => t.id === id);
  function testLevel(id) {
    const t = testById(id); if (!t || t.app === "mental") return null;
    const v = t.app ? P().inapp[t.app] : P().results[id];
    return t.thr ? lvFrom(t.thr, v, t.lower) : null;
  }
  function mentalLevels() {
    const m = P().inapp.mentalDims; if (!m) return {};
    const out = {}; for (const k in m) out[k] = lvFrom(MENTAL_THR, m[k]); return out;
  }
  function levels() {
    const out = {}; const ml = mentalLevels();
    for (const s in SKILLS) {
      const ls = SKILLS[s].tests.map(t => t === "TM1" ? ml[s] : testLevel(t)).filter(l => l != null);
      if (ls.length) out[s] = Math.floor(ls.reduce((a, b) => a + b, 0) / ls.length);
    }
    return out;
  }
  function overall() {
    const v = Object.values(levels()).sort((a, b) => a - b); if (!v.length) return null;
    return v[Math.floor(v.length / 2)];
  }
  const posKey = () => ({ Guard: "G", Wing: "W", Big: "B" }[P().profile?.pos] || "W");
  function priorities() {
    const pr = P().profile; if (!pr) return [];
    const lv = levels(), ov = overall() ?? 0, pk = posKey(), phase = PHASES[pr.phase || "off"];
    const excluded = s => ["PH6", "ME1", "ME2", "ME3", "CO1", "CO2", "CO3"].includes(s) || (SKILLS[s].basket && !pr.basket) || (SKILLS[s].track === "P&C" && !pr.pc);
    const cand = Object.keys(lv).filter(s => !excluded(s))
      .map(s => ({ s, score: (Math.min(4, ov + 1) - lv[s]) + SKILLS[s].w[pk] * 0.6 + (SKILLS[s].pillar === "Technical" ? 0.2 : 0) + ((guideOf()?.domains || []).includes(SKILLS[s].domain) ? 2 : 0) }))
      .sort((a, b) => b.score - a.score);
    const pick = [], dom = {};
    for (const { s } of cand) { const g = SKILLS[s].domain; if (dom[g]) continue; dom[g] = 1; pick.push(s); if (pick.length === phase.focuses) break; }
    return pick;
  }
  function schedule() {
    const pr = P().profile; const a = AGE[pr.age]; const ph = PHASES[pr.phase || "off"];
    let len = pr.phase === "in" ? Math.min(30, a.len) : a.len;
    const left = a.cap - (+pr.club || 0);
    let n = Math.max(0, Math.min(a.sessions, Math.floor(left / (len / 60)), (pr.days || []).length));
    if (pr.phase === "in") n = Math.min(n, 3);
    if (n === 0 && left > 0.4 && (pr.days || []).length) { n = 1; len = 25; }
    const days = (pr.days || []).slice().sort((x, y) => x - y); const chosen = [];
    for (const d of days) { if (chosen.length >= n) break; if (!chosen.some(c => Math.abs(c - d) === 1)) chosen.push(d); }
    for (const d of days) { if (chosen.length >= n) break; if (!chosen.includes(d)) chosen.push(d); }
    chosen.sort((x, y) => x - y);
    return { n, len, cap: a.cap, left, days: chosen, ph, a };
  }
  const DAYN = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  function sessions() {
    const pr = priorities(); const hasHoop = P().profile.basket;
    const shoot = hasHoop ? (pr.find(s => s.startsWith("TI")) || ((levels().TI1 ?? 9) < (levels().TI2 ?? 9) ? "TI1" : "TI2")) : null;
    const rest = pr.filter(s => s !== shoot);
    const A = rest.filter((_, i) => i % 2 === 0), B = rest.filter((_, i) => i % 2 === 1);
    const mk = list => ["PH6", ...list, ...(shoot ? [shoot] : []), "ME2"];
    return B.length ? { A: mk(A), B: mk(B) } : { A: mk(A) };
  }

  function pnav(cur) {
    const items = [["profile-me", "Profile", "#player-me"], ["assess", "1 · Test", "#player-assess"], ["profile", "2 · Results", "#player-profile"], ["plan", "3 · Program", "#player-plan"], ["train", "4 · Train", "#player-train"], ["progress", "5 · Progress", "#player-progress"]];
    return `<div class="steps">${items.map(([k, l, h]) => `<a class="${k === cur ? "on" : ""}" href="${h}">${l}</a>`).join("")}</div>`;
  }
  function playerHome() {
    if (!leadOf("player").s1 || !P().profile) return gate("player", 1, 3, "Your free player test", "Find out your level, skill by skill. It starts with your name.",
      [{ id: "name", label: "First name", ph: "Your first name", ac: "given-name" }, { id: "email", label: "Email", type: "email", ph: "you@email.com", ac: "email" }],
      d => { P().profile = P().profile || { age: "15-18", pos: "Guard", phase: "off", club: 6, days: [0, 2, 4], basket: true, partner: false, pc: true, goal: "start" }; P().profile.name = d.name; save(); go("#player-assess"); });
    if (Object.keys(levels()).length < 5) return go("#player-assess");
    go("#player-train");
  }
  function onboarding(edit) {
    const pr = P().profile || {};
    app.innerHTML = `<div class="kicker">Player pathway</div><h2>${edit ? "Your profile" : "First, who are you?"}</h2>
      ${edit ? pnav("profile-me") : `<p class="muted">Your plan adapts to your age, your position, your schedule and your equipment.</p>`}
      <div class="card form" style="max-width:620px">
        <label>First name</label><input id="f-name" maxlength="30" value="${esc(pr.name || "")}" placeholder="Your first name">
        <label>Age group</label>${sel("f-age", [["9-11", "9-11"], ["12-14", "12-14"], ["15-18", "15-18"], ["18+", "18+"]], pr.age || "15-18")}
        <label>Position</label>${sel("f-pos", [["Guard", "Guard"], ["Wing", "Wing"], ["Big", "Big"]], pr.pos || "Guard")}
        <label>Season phase</label>${sel("f-phase", Object.entries(PHASES).map(([k, p]) => [k, `${p.name}: ${p.goal}`]), pr.phase || "off")}
        <label>Hours per week with your club</label><input id="f-club" type="number" min="0" max="25" value="${pr.club ?? 6}">
        <label>Days you can train on your own</label><div class="days">${DAYN.map((d, i) => `<label><input type="checkbox" data-day="${i}" ${(pr.days || [0, 2, 4]).includes(i) ? "checked" : ""}>${d}</label>`).join("")}</div>
        <label>Do you have access to a hoop?</label>${sel("f-basket", [["1", "Yes"], ["0", "No, only a ball and a wall"]], pr.basket === false ? "0" : "1")}
        <label>Do you sometimes train with a partner?</label>${sel("f-partner", [["0", "No, always alone"], ["1", "Yes, sometimes"]], pr.partner ? "1" : "0")}
        <label>Add the physical program (Performance & Conditioning)?</label>${sel("f-pc", [["1", "Yes"], ["0", "Not now"]], pr.pc === false ? "0" : "1")}
        <label>Your main goal</label>${sel("f-goal", [["team", "Make my team"], ["start", "Become a starter"], ["higher", "Play at a higher level"], ["pro", "Turn professional"], ["fun", "Get better for fun"]], pr.goal || "start")}
        <div class="sp"></div><button class="btn" id="f-go">${edit ? "Save and rebuild my program ▶" : "Start my tests ▶"}</button></div>`;
    $("#f-go").onclick = () => {
      P().profile = { name: $("#f-name").value.trim() || "Player", age: $("#f-age").value, pos: $("#f-pos").value, phase: $("#f-phase").value, club: +$("#f-club").value || 0,
        days: [...app.querySelectorAll("[data-day]")].filter(x => x.checked).map(x => +x.dataset.day), basket: $("#f-basket").value === "1", partner: $("#f-partner").value === "1", pc: $("#f-pc").value === "1", goal: $("#f-goal").value };
      save(); go(edit ? "#player-plan" : "#player-assess");
    };
  }
  function assess(mode) {
    if (!P().profile) return playerHome();
    const pr = P().profile; const full = mode === "full";
    const ok = t => !t.app && (full || t.express) && (pr.basket || !t.basket) && (pr.partner || !t.partner) && (pr.pc || t.session !== "P&C");
    const groups = full ? [[1, "Court day 1 · dribble, finishing, passing, footwork (≈ 50 min)"], [2, "Court day 2 · shooting, defense, rebounding (≈ 50 min, 24-48 h later)"], ["P&C", "Performance & Conditioning (≈ 40 min, another day)"]] : [["x", "Express test · on the court (≈ 30 min)"]];
    const r = P().results, ia = P().inapp;
    const appT = [["iq", "Tactical", "Basketball IQ", "10 freeze-and-decide situations, 8 s each.", ia.iq != null ? ia.iq + " / 10" : null],
      ["gng", "Focus", "Go / No-Go", "React fast, never on red.", ia.gng != null ? ia.gng + " %" : null],
      ["rt", "Reaction", "Choice reaction", "Tap the right colour, fast.", ia.rt != null ? ia.rt + " ms" : null],
      ["mental", "Mental", "Mindset questionnaire", "12 quick questions.", ia.mentalDims ? "Done" : null]];
    app.innerHTML = `<div class="kicker">Player pathway</div><h2>Test yourself</h2>${pnav("assess")}
      <div class="steps"><a class="${full ? "" : "on"}" href="#player-assess">Express test (placement)</a><a class="${full ? "on" : ""}" href="#player-assess-full">Full battery (${TESTS.length} tests)</a></div>
      <div class="notice">Readiness first: sleep OK, no big fatigue, no pain. Warm up 10 minutes. Pain during a test = stop. Thresholds are IMPROVE proposals, adjusted with real player data.${pr.basket ? "" : " Tests that need a hoop are hidden."}</div>
      <div class="sp"></div><h3>In the app (≈ 15 min, anywhere)</h3>
      <div class="grid g3">${appT.map(([k, kick, n, d, v]) => `<a class="card link" href="#player-${k}"><div class="kicker">${kick}</div><h3>${n}</h3><p class="muted">${d}</p><span class="pill ${v ? "grn" : "or"}">${v || "To do"}</span></a>`).join("")}</div>
      ${groups.map(([g, title]) => {
        const list = TESTS.filter(t => ok(t) && (g === "x" || t.session === g));
        return list.length ? `<div class="sp"></div><h3>${title}</h3>` + list.map(t => {
          const l = lvFrom(t.thr, r[t.id], t.lower);
          const sk = Object.keys(SKILLS).filter(s => SKILLS[s].tests.includes(t.id)).map(s => SKILLS[s].name).join(" · ");
          return `<div class="drill test"><div class="grid g2"><div>${video(t.video, t.id + " DEMO")}</div><div>
            <div class="kicker">${t.id} · ${sk}${t.bigs ? " · bigs" : ""}${t.from ? " · from " + LEVELS[t.from] : ""}</div><h3>${t.name}</h3><p>${t.how}</p>${t.solo ? `<p class="muted"><b>Alone:</b> ${t.solo}</p>` : ""}
            <div class="row"><input type="number" step="0.1" inputmode="decimal" data-t="${t.id}" value="${r[t.id] ?? ""}" placeholder="score" class="num"><span class="muted">${t.unit}</span></div>
            <p class="muted" style="font-size:13px">${t.thr.map((x, i) => x >= 99 ? "" : `${LEVELS[i + 1]} ${x}`).filter(Boolean).join(" · ")}${t.lower ? " (lower is better)" : ""}</p>
            <div data-l="${t.id}">${l != null ? "Level on this test: <b>" + lvName(l) + "</b>" : ""}</div></div></div></div>`;
        }).join("") : "";
      }).join("")}
      <button class="btn" id="to-prof">See my results ▶</button>`;
    app.querySelectorAll("[data-t]").forEach(inp => inp.oninput = () => {
      const t = testById(inp.dataset.t); const v = inp.value === "" ? null : +inp.value;
      if (v == null) delete P().results[t.id]; else P().results[t.id] = v;
      P().assessedAt = P().assessedAt || today(); save();
      const l = lvFrom(t.thr, v, t.lower); app.querySelector(`[data-l="${t.id}"]`).innerHTML = l != null ? "Level on this test: <b>" + lvName(l) + "</b>" : "";
    });
    $("#to-prof").onclick = () => go("#player-profile");
  }
  function iqTest() {
    const ids = Object.keys(PLAYS).filter(id => PLAYS[id].steps.some(s => s.decide)).sort(() => Math.random() - 0.5).slice(0, 10);
    let k = 0, score = 0;
    app.innerHTML = `<a href="#player-assess" class="muted">← Tests</a><div class="kicker" style="margin-top:10px">Basketball IQ</div><h2>Freeze and decide</h2>
      <p class="muted">The play runs, then freezes. You have 8 seconds to choose.</p><div id="iqn" class="pill or"></div><div id="iqh"></div>`;
    const run = () => {
      if (k >= ids.length) {
        P().inapp.iq = score; P().assessedAt = P().assessedAt || today(); save(); $("#iqn").textContent = "Done";
        $("#iqh").innerHTML = `<div class="card"><div class="stat">${score} / 10</div><p>Basketball IQ level: <b>${lvName(lvFrom(testById("TIQ1").thr, score))}</b></p><a class="btn" href="#player-assess">Back to tests ▶</a></div>`; return;
      }
      $("#iqn").textContent = `Situation ${k + 1} / ${ids.length}`;
      Sim($("#iqh"), PLAYS[ids[k]], { quiz: true, timer: 8, onAnswer: ok => { if (ok) score++; }, onEnd: () => { k++; setTimeout(run, 700); } });
    };
    run();
  }
  function gngTest() {
    app.innerHTML = `<a href="#player-assess" class="muted">← Tests</a><div class="kicker" style="margin-top:10px">Focus test</div><h2>Go / No-Go</h2>
      <p class="muted">An arrow appears. Tap the pad as fast as you can. <b>Never tap on a red arrow.</b> 30 signals.</p><div class="gng" id="pad">TAP TO START</div><p id="gres"></p>`;
    const pad = $("#pad"); let n = 0, ok = 0, cur = null, tm, started = false;
    const next = () => {
      if (n >= 30) { const pct = Math.round(ok / 30 * 100); P().inapp.gng = pct; save(); pad.textContent = pct + "%"; pad.style.color = "var(--or)";
        $("#gres").innerHTML = `Focus level: <b>${lvName(lvFrom(testById("TC2").thr, pct))}</b> · <a href="#player-assess">Back to tests</a>`; return; }
      pad.textContent = ""; cur = null;
      setTimeout(() => { const red = Math.random() < 0.3; cur = { red, hit: false };
        pad.textContent = ["←", "→", "↑", "↓"][Math.floor(Math.random() * 4)]; pad.style.color = red ? "var(--red)" : "var(--grn)";
        tm = setTimeout(() => { if (!cur.hit && cur.red) ok++; n++; next(); }, 750); }, 400 + Math.random() * 600);
    };
    pad.onclick = () => { if (!started) { started = true; next(); return; } if (!cur || cur.hit) return; cur.hit = true; clearTimeout(tm); if (!cur.red) ok++; n++; pad.textContent = cur.red ? "✗" : "✓"; setTimeout(next, 250); };
  }
  function rtTest() {
    const cols = [["RED", "var(--red)"], ["GREEN", "var(--grn)"], ["BLUE", "var(--blue)"], ["YELLOW", "var(--yel)"]];
    app.innerHTML = `<a href="#player-assess" class="muted">← Tests</a><div class="kicker" style="margin-top:10px">Reaction test</div><h2>Choice reaction</h2>
      <p class="muted">A colour word appears. Tap the zone of that colour (the word, not its ink) as fast as you can. 20 signals.</p>
      <div class="gng" id="sig" style="height:140px;font-size:48px">TAP A ZONE TO START</div>
      <div class="rtz">${cols.map(([n, c], i) => `<button data-z="${i}" style="background:${c}">${n}</button>`).join("")}</div><p id="rres"></p>`;
    let n = 0, times = [], cur = null, t0 = 0, started = false;
    const next = () => {
      if (n >= 20) { const avg = times.length ? Math.round(times.reduce((a, b) => a + b, 0) / times.length) : 999; P().inapp.rt = avg; save();
        $("#sig").textContent = avg + " ms"; $("#rres").innerHTML = `Reaction level: <b>${lvName(lvFrom(testById("TC1").thr, avg, true))}</b> · <a href="#player-assess">Back to tests</a>`; return; }
      $("#sig").textContent = ""; cur = null;
      setTimeout(() => { cur = Math.floor(Math.random() * 4); $("#sig").textContent = cols[cur][0]; $("#sig").style.color = cols[Math.floor(Math.random() * 4)][1]; t0 = performance.now(); }, 500 + Math.random() * 900);
    };
    app.querySelectorAll("[data-z]").forEach(b => b.onclick = () => {
      if (!started) { started = true; next(); return; } if (cur == null) return;
      const ms = performance.now() - t0; times.push(+b.dataset.z === cur ? ms : ms + 300); n++; next();
    });
  }
  function mentalTest() {
    app.innerHTML = `<a href="#player-assess" class="muted">← Tests</a><div class="kicker" style="margin-top:10px">Mindset questionnaire</div><h2>Be honest. Nobody else sees this.</h2>
      <p class="muted">1 = never · 5 = always</p>
      ${MENTAL_Q.map(([d, q], i) => `<div class="card" style="margin-bottom:10px"><b>${q}</b><input class="range" type="range" min="1" max="5" value="3" data-m="${i}"><div class="muted" data-mv="${i}">3</div></div>`).join("")}
      <button class="btn" id="m-go">Save ▶</button>`;
    app.querySelectorAll("[data-m]").forEach(r => r.oninput = () => app.querySelector(`[data-mv="${r.dataset.m}"]`).textContent = r.value);
    $("#m-go").onclick = () => {
      const dims = {}; app.querySelectorAll("[data-m]").forEach(r => { const d = MENTAL_Q[+r.dataset.m][0]; (dims[d] = dims[d] || []).push(+r.value); });
      P().inapp.mentalDims = Object.fromEntries(Object.entries(dims).map(([k, v]) => [k, Math.round(v.reduce((a, b) => a + b, 0) / v.length * 100) / 100]));
      P().assessedAt = P().assessedAt || today(); save(); go("#player-assess");
    };
  }
  function profileView() {
    if (!P().profile) return playerHome();
    if (!leadOf("player").s2) return gate("player", 2, 3, "Almost there", "Two quick questions so we compare you with the right players.",
      [selF("age", "Age group", [["15-18", "15-18"], ["12-14", "12-14"], ["18+", "18+"], ["9-11", "9-11"]]), selF("pos", "Position", [["Guard", "Guard"], ["Wing", "Wing"], ["Big", "Big"]]), { id: "country", label: "Country", ph: "Morocco", ac: "country-name" }],
      d => { P().profile.age = d.age; P().profile.pos = d.pos; save(); profileView(); });
    const lv = levels(); const pr = priorities(); const ov = overall();
    app.innerHTML = `<div class="kicker">Player pathway</div><h2>${esc(P().profile.name)}'s results</h2>${pnav("profile")}
      ${ov != null ? `<div class="card"><div class="muted">Overall level (median of your skills)</div><div class="stat">${lvName(ov)}</div><p><b>${LEVEL_INFO[ov].focus}</b> ${LEVEL_INFO[ov].detail} <span class="muted">· ${LEVEL_INFO[ov].stage}</span></p>
        <p class="muted">Your non-negotiables: ${NON_NEG[ov].join(" · ")}</p></div><div class="sp"></div>` : ""}
      ${pr.length ? `<div class="card"><div class="kicker">Your priorities</div><h3>${pr.map(s => SKILLS[s].name).join(" · ")}</h3><p class="muted">Chosen from your gaps, your position (${P().profile.pos}) and your season phase. One per area.</p><a class="btn" href="#player-plan">See my 12-week program ▶</a></div>` :
        `<div class="card"><p>Complete at least 5 tests to get your priorities.</p><a class="btn" href="#player-assess">Go to tests ▶</a></div>`}
      <div class="sp"></div>
      ${DOMAINS.map(d => { const ss = Object.keys(SKILLS).filter(s => SKILLS[s].domain === d); return `<div class="card" style="margin-bottom:12px"><h3>${d}</h3>${ss.map(s => {
        const l = lv[s]; const nxt = l != null && l < 4 ? SKILLS[s].lv[l + 1] : null;
        return `<div class="skillrow"><span>${SKILLS[s].name}${pr.includes(s) ? ' <span class="pill or">priority</span>' : ""}</span><b>${l != null ? lvName(l) : '<span class="muted">Not tested</span>'}</b>${l != null ? ladder(l) : ""}
          ${l != null ? `<div class="muted" style="grid-column:1/-1;font-size:13px">Now: ${SKILLS[s].lv[l]}${nxt && nxt !== "—" ? ` → Next: ${nxt}` : ""}</div>` : ""}</div>`;
      }).join("")}</div>`; }).join("")}`;
  }
  function drillCard(s, extra = "") {
    const d = DRILLS[s]; const t = P().tier[s] || 0; const lv = levels()[s];
    return `<div class="drill"><div class="grid g2"><div>${video(d.video, "DRILL DEMO")}</div><div>
      <div class="kicker">${SKILLS[s].name}${lv != null ? " · " + LEVELS[lv] : ""}</div><h3>${d.name}</h3>
      <div class="tiers">${TIERS.map((n, i) => `<span class="${i === t ? "cur" : i < t ? "ok" : ""}">${i < t ? "✓ " : ""}${n}</span>`).join("")}</div>
      <p><b>Now:</b> ${d.tiers[t]}</p>
      <div class="kv"><b>Goal</b><span>${d.goal}</span><b>Focus cue</b><span>"${d.cue}"</span><b>Volume</b><span>${d.volume}</span><b>Success</b><span>${d.success}</span>${t >= 1 && d.cognitive !== "—" ? `<b>Brain load</b><span>${d.cognitive} <span class="muted">(2 sets out of 3; if quality drops under 80 %, lower the brain load, never the skill)</span></span>` : ""}<b>Gear</b><span>${d.gear}</span>${lv != null && lv < 4 ? `<b>Level target</b><span>${SKILLS[s].lv[Math.min(4, lv + 1)]}</span>` : ""}</div>
      ${/^IQ|^DE4/.test(s) ? `<a class="btn ghost sm" href="#player-iq">Open the simulator ▶</a>` : ""}${extra}</div></div></div>`;
  }
  function planView() {
    if (!P().profile) return playerHome();
    if (!leadOf("player").s3) return gate("player", 3, 3, "Build my program", "Last step: your week, so the plan fits your life.",
      [{ id: "club", label: "Hours per week with your club", type: "number", ph: "6" }, selF("days", "Days you can train on your own", [["0,2,4", "Mon · Wed · Fri"], ["1,3,5", "Tue · Thu · Sat"], ["0,2,4,6", "Mon · Wed · Fri · Sun"], ["5,6", "Weekend only"], ["0,1,2,3,4,5,6", "Any day"]]),
       selF("basket", "Access to a hoop?", [["1", "Yes"], ["0", "No, a ball and a wall"]]), selF("goal", "Main goal", [["start", "Become a starter"], ["team", "Make my team"], ["higher", "Play at a higher level"], ["pro", "Turn professional"], ["fun", "Get better for fun"]]),
       { id: "phone", label: "WhatsApp number", type: "tel", opt: true, ph: "+212 ...", ac: "tel" }],
      d => { const p = P().profile; p.club = +d.club || 0; p.days = d.days.split(",").map(Number); p.basket = d.basket === "1"; p.goal = d.goal; save(); route(); });
    const pr = priorities(); if (!pr.length) return go("#player-profile");
    const sc = schedule(); const ss = sessions(); const keys = Object.keys(ss);
    const start = P().assessedAt || today();
    const blocks = [["Weeks 1-4", "Build", "Tiers 1-2: clean technique, then on the move. Retest your priorities at the end of week 4."],
      ["Weeks 5-8", "Load", "Tiers 2-3: chain skills, add brain load. Retest at the end of week 8."],
      ["Weeks 9-12", "Perform", "Tiers 3-4: game speed and pressure. Full battery at the end of week 12, then a new program."]];
    app.innerHTML = `<div class="kicker">Player pathway</div><h2>Your 12-week program</h2>${pnav("plan")}
      <div class="grid g3">
        <div class="card"><div class="muted">Sessions / week</div><div class="stat">${sc.n}</div><div class="muted">${sc.days.map(d => DAYN[d]).join(" · ") || "Pick your days in Profile"}</div></div>
        <div class="card"><div class="muted">Session length</div><div class="stat">${sc.len} min</div><div class="muted">${sc.ph.name}: ${sc.ph.goal}</div></div>
        <div class="card"><div class="muted">Weekly cap (club + IMPROVE)</div><div class="stat">${sc.cap} h</div><div class="muted">${Math.max(0, sc.left).toFixed(1)} h left after club · ${sc.a.rest} rest day(s)</div></div>
      </div>
      <div class="notice" style="margin-top:12px">${sc.a.note} ${sc.ph.note}${sc.n === 0 ? " Your club schedule already fills your week: rest is training too." : ""}</div>
      <div class="sp"></div><h3>The 3 blocks</h3><div class="grid g3">${blocks.map(([w, n, t]) => `<div class="card"><div class="kicker">${w}</div><h3>${n}</h3><p class="muted">${t}</p></div>`).join("")}</div>
      <p class="muted">Started ${start}. Move up a tier after <b>2 sessions in a row at 80 %</b>. After tier 4, retest the skill to level up.</p>
      <div class="sp"></div><h3>Your week</h3><div class="week">${DAYN.map((d, i) => { const k = sc.days.indexOf(i); return `<div class="${k >= 0 ? "on" : ""}"><b>${d}</b><span>${k >= 0 ? "Session " + keys[k % keys.length] : (P().profile.days || []).includes(i) ? "Free" : "Club / rest"}</span></div>`; }).join("")}</div>
      ${keys.map(k => `<div class="sp"></div><div class="kicker">Session ${k} · ${sc.len} min</div><h3>${ss[k].map(s => SKILLS[s].name).join(" → ")}</h3>${ss[k].map(s => drillCard(s)).join("")}`).join("")}
      <a class="btn" href="#player-train">Start today's session ▶</a>`;
  }
  function train() {
    if (!P().profile) return playerHome();
    if (!leadOf("player").s3) return gate("player", 3, 3, "Build my program", "Last step: your week, so the plan fits your life.",
      [{ id: "club", label: "Hours per week with your club", type: "number", ph: "6" }, selF("days", "Days you can train on your own", [["0,2,4", "Mon · Wed · Fri"], ["1,3,5", "Tue · Thu · Sat"], ["0,2,4,6", "Mon · Wed · Fri · Sun"], ["5,6", "Weekend only"], ["0,1,2,3,4,5,6", "Any day"]]),
       selF("basket", "Access to a hoop?", [["1", "Yes"], ["0", "No, a ball and a wall"]]), selF("goal", "Main goal", [["start", "Become a starter"], ["team", "Make my team"], ["higher", "Play at a higher level"], ["pro", "Turn professional"], ["fun", "Get better for fun"]]),
       { id: "phone", label: "WhatsApp number", type: "tel", opt: true, ph: "+212 ...", ac: "tel" }],
      d => { const p = P().profile; p.club = +d.club || 0; p.days = d.days.split(",").map(Number); p.basket = d.basket === "1"; p.goal = d.goal; save(); route(); });
    if (!priorities().length) return go("#player-assess");
    const ss = sessions(); const keys = Object.keys(ss);
    const nSess = new Set(P().logs.map(l => l.date)).size; const k = keys[nSess % keys.length];
    app.innerHTML = `<div class="kicker">Player pathway</div><h2>Today: session ${k}</h2>${pnav("train")}
      <div class="card"><h3>Readiness check</h3><p class="muted">Sleep, fatigue, pain: how do you feel today?</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn sm" data-r="g">🟢 Ready</button><button class="btn ghost sm" data-r="o">🟠 Tired</button><button class="btn ghost sm" data-r="r">🔴 Pain or no sleep</button></div><div id="rd"></div></div>
      <div id="sess"></div>`;
    app.querySelectorAll("[data-r]").forEach(b => b.onclick = () => {
      const r = b.dataset.r;
      if (r === "r") { $("#rd").innerHTML = `<div class="notice" style="margin-top:10px">No training today. Rest and sleep. If the pain stays, see a health professional. Coming back healthy is part of the plan.</div>`; $("#sess").innerHTML = ""; return; }
      $("#rd").innerHTML = r === "o" ? `<div class="notice" style="margin-top:10px">Short version today: 25 minutes, half the volume, same quality.</div>` : "";
      renderSession(ss[k]);
    });
  }
  function renderSession(list) {
    $("#sess").innerHTML = `<div class="sp"></div>` + list.map(s => drillCard(s, `
      <div style="margin-top:12px"><b>How did it go?</b> <span class="muted">% of reps done right</span>
      <input class="range" type="range" min="0" max="100" step="5" value="70" data-x="${s}"><div><span class="stat" style="font-size:30px" data-xv="${s}">70%</span></div></div>`)).join("") +
      `<button class="btn" id="s-save">Save my session ▶</button><div id="s-res"></div>`;
    app.querySelectorAll("[data-x]").forEach(r => r.oninput = () => app.querySelector(`[data-xv="${r.dataset.x}"]`).textContent = r.value + "%");
    $("#s-save").onclick = () => {
      const msgs = []; const date = today();
      app.querySelectorAll("[data-x]").forEach(r => {
        const s = r.dataset.x, pct = +r.value, t = P().tier[s] || 0;
        P().logs.push({ date, s, t, pct });
        if (pct >= 80) {
          P().streak[s] = (P().streak[s] || 0) + 1;
          if (P().streak[s] >= 2) {
            P().streak[s] = 0;
            if (t < 3) { P().tier[s] = t + 1; msgs.push(`⬆ <b>${SKILLS[s].name}</b>: next tier unlocked (${TIERS[t + 1]}).`); }
            else if (!["PH6", "ME2"].includes(s)) { P().retest[s] = true; msgs.push(`🏁 <b>${SKILLS[s].name}</b>: all tiers mastered. Retest this skill to level up.`); }
          } else msgs.push(`✓ <b>${SKILLS[s].name}</b>: 80 % reached. One more session at 80 % to move up.`);
        } else { P().streak[s] = 0; msgs.push(`↻ <b>${SKILLS[s].name}</b>: ${pct} %. Same tier next time, focus on quality.`); }
      });
      save();
      $("#s-res").innerHTML = `<div class="card" style="margin-top:14px"><h3>Session saved</h3>${msgs.map(m => `<p>${m}</p>`).join("")}<a class="btn" href="#player-progress">See my progress ▶</a></div>`;
      $("#s-save").disabled = true;
    };
  }
  function progress() {
    if (!P().profile) return playerHome();
    const logs = P().logs; const days = [...new Set(logs.map(l => l.date))];
    const re = Object.keys(P().retest).filter(k => P().retest[k]);
    const since = P().assessedAt ? Math.floor((Date.now() - new Date(P().assessedAt + "T12:00:00")) / 864e5) : 0;
    const week = Math.min(12, Math.floor(since / 7) + 1);
    const planned = schedule().n * Math.max(1, Math.ceil((since + 1) / 7));
    const adherence = planned ? Math.min(100, Math.round(days.length / planned * 100)) : 0;
    app.innerHTML = `<div class="kicker">Player pathway</div><h2>Your progress</h2>${pnav("progress")}
      <div class="grid g3"><div class="card"><div class="muted">Program week</div><div class="stat">${week} / 12</div></div>
      <div class="card"><div class="muted">Sessions done</div><div class="stat">${days.length}</div></div>
      <div class="card"><div class="muted">Plan followed</div><div class="stat">${adherence}%</div><div class="muted">Consistency target: 80 %</div></div></div>
      ${[4, 8, 12].some(w => since >= w * 7 - 1 && since < w * 7 + 6) ? `<div class="notice" style="margin-top:12px">Retest week: retest your priorities now. <a href="#player-assess">Go to tests</a></div>` : ""}
      ${re.length ? `<div class="notice" style="margin-top:12px">Ready to retest: ${re.map(s => SKILLS[s].name).join(", ")}. <a href="#player-assess-full">Go to tests</a></div>` : ""}
      <div class="sp"></div><div class="card"><h3>Skill by skill</h3>
      ${Object.keys(DRILLS).filter(s => logs.some(l => l.s === s)).map(s => {
        const L = logs.filter(l => l.s === s).slice(-12);
        return `<div class="skillrow"><span>${SKILLS[s].name} <span class="muted">· ${TIERS[P().tier[s] || 0]}</span></span><b>${L[L.length - 1].pct}%</b>
          <svg viewBox="0 0 120 30" style="grid-column:1/-1;width:100%;height:40px"><line x1="0" x2="120" y1="${30 - 0.8 * 28}" y2="${30 - 0.8 * 28}" stroke="#40cc73" stroke-dasharray="2 2" stroke-width=".6"/><polyline fill="none" stroke="#ff781c" stroke-width="1.6" points="${L.map((l, i) => `${L.length === 1 ? 60 : i * 120 / (L.length - 1)},${30 - l.pct / 100 * 28}`).join(" ")}"/></svg></div>`;
      }).join("") || '<p class="muted">No session logged yet.</p>'}</div>`;
  }
  function about() {
    app.innerHTML = `<div class="kicker">About</div><h2>IMPROVE Academy</h2>
      <p>Train yourself, by yourself, with a plan. A practical program, built from years of coaching experience and training. We don't teach theory: we train on real situations, measure, and loop until it's mastered.</p>
      <div class="card"><h3>Your data</h3><p class="muted">Your progress is stored on this device only. Save a backup to move it to another device.</p>
      <button class="btn sm" id="exp">Download my backup</button> <label class="btn ghost sm">Restore a backup<input type="file" id="imp" accept="application/json" hidden></label>
      <button class="btn ghost sm" id="rst">Reset everything</button></div>`;
    $("#exp").onclick = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: "application/json" })); a.download = "improve-academy-backup.json"; a.click(); };
    $("#imp").onchange = e => { const f = e.target.files[0]; if (!f) return; f.text().then(t => { try { S = JSON.parse(t); save(); location.hash = "#home"; location.reload(); } catch (x) { $("#rst").textContent = "Invalid backup file"; } }); };
    let armed = false;
    $("#rst").onclick = () => { if (!armed) { armed = true; $("#rst").textContent = "Tap again to delete everything"; return; } S = {}; save(); location.hash = "#home"; location.reload(); };
  }

  // ---------- the arena ----------
  const guideOf = () => ARENA.coaches.find(c => c.id === P().guide);
  const mentorOf = () => ARENA.mentors.find(c => c.id === C().mentor);
  const jersey = (no, cls = "") => `<span class="jersey ${cls}"><b>${no}</b></span>`;
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  function crowd(x, y, w, h, n, r = 2.2) {
    seed = 7 + n; let s = "";
    for (let i = 0; i < n; i++) { const cx = x + rnd() * w, cy = y + rnd() * h; const c = rnd() < 0.12 ? "#ff781c" : rnd() < 0.5 ? "#3a4152" : "#2a303d"; s += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r}" fill="${c}"/>`; }
    return s;
  }
  // The arena seen from the players' tunnel
  function arenaHero() {
    const lights = Array.from({ length: 9 }, (_, i) => `<g transform="translate(${110 + i * 97},46)"><rect x="-26" y="-7" width="52" height="14" rx="3" fill="#1b1f29"/>${[-17, -6, 5, 16].map(dx => `<circle cx="${dx}" cy="0" r="4" fill="#fff6e0"/>`).join("")}</g>`).join("");
    return `<svg class="arena-hero" viewBox="0 0 1000 560" role="img" aria-label="Inside the IMPROVE arena, seen from the players' tunnel">
      <defs><radialGradient id="glow" cx="50%" cy="10%" r="70%"><stop offset="0" stop-color="#3b3020"/><stop offset=".45" stop-color="#171a22"/><stop offset="1" stop-color="#0b0d12"/></radialGradient>
      <linearGradient id="wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a86b37"/><stop offset="1" stop-color="#d89a5c"/></linearGradient>
      <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3d6" stop-opacity=".22"/><stop offset="1" stop-color="#fff3d6" stop-opacity="0"/></linearGradient></defs>
      <rect width="1000" height="560" fill="url(#glow)"/>
      ${lights}
      <polygon points="180,60 330,60 420,330 90,330" fill="url(#beam)"/><polygon points="670,60 820,60 910,330 580,330" fill="url(#beam)"/>
      <g><rect x="410" y="70" width="180" height="92" rx="8" fill="#111319" stroke="#343a48" stroke-width="2"/><text x="500" y="106" text-anchor="middle" class="sb1">IMPROVE</text><text x="500" y="130" text-anchor="middle" class="sb2">ACADEMY</text><text x="455" y="152" text-anchor="middle" class="sb3">HOME 00</text><text x="545" y="152" text-anchor="middle" class="sb3">Q1 12:00</text><line x1="500" y1="40" x2="500" y2="70" stroke="#343a48" stroke-width="3"/></g>
      <polygon points="0,190 1000,190 1000,330 0,330" fill="#161a23"/>
      ${crowd(0, 196, 1000, 128, 900, 2.6)}
      <polygon points="140,330 860,330 1000,560 0,560" fill="url(#wood)"/>
      <g fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="3"><polygon points="140,330 860,330 1000,560 0,560"/><line x1="500" y1="330" x2="500" y2="560" stroke-opacity=".0"/>
        <polygon points="420,330 580,330 610,430 390,430"/><path d="M372,330 C380,480 620,480 628,330"/><ellipse cx="500" cy="430" rx="110" ry="22"/><line x1="70" y1="445" x2="930" y2="445" stroke-opacity=".0"/></g>
      <g><rect x="488" y="300" width="24" height="18" fill="none" stroke="#fff" stroke-width="3"/><line x1="500" y1="318" x2="500" y2="334" stroke="#ff781c" stroke-width="3"/><ellipse cx="500" cy="334" rx="12" ry="3" fill="none" stroke="#ff781c" stroke-width="3"/><line x1="500" y1="260" x2="500" y2="300" stroke="#9ea3ad" stroke-width="4"/></g>
      <text x="500" y="520" text-anchor="middle" class="ctext">IMPROVE</text>
      <path d="M0,0 H1000 V560 H930 V170 Q930,80 840,80 H160 Q70,80 70,170 V560 H0 Z" fill="#07080b" opacity=".92"/>
      <path d="M70,560 V170 Q70,80 160,80 H840 Q930,80 930,170 V560" fill="none" stroke="#ff781c" stroke-opacity=".5" stroke-width="3"/>
    </svg>`;
  }
  // Floor plan of the arena for one side
  const SLOT = { t1: [60, 40, 270, 112], t2: [365, 40, 270, 112], t3: [670, 40, 270, 112], b1: [60, 488, 270, 112], b2: [365, 488, 270, 112], b3: [670, 488, 270, 112], l: [30, 196, 160, 248], r: [810, 196, 160, 248] };
  function wrapTxt(t, n) { const w = t.split(" "), out = [""]; for (const x of w) { if ((out[out.length - 1] + " " + x).trim().length > n) out.push(x); else out[out.length - 1] = (out[out.length - 1] + " " + x).trim(); } return out; }
  function arenaPlan(kind) {
    const A = ARENA[kind]; const st = roomStatus(kind);
    const box = r => {
      if (r.slot === "c") return "";
      const [x, y, w, h] = SLOT[r.slot]; const narrow = w < 200; const tun = r.id === "switch" || r.id === "exit";
      const lines = wrapTxt(r.fn, narrow ? 17 : 36);
      return `<a href="${r.href}" class="room${tun ? " tun" : ""}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12"/>
        <text x="${x + 16}" y="${y + (narrow ? 40 : 38)}" class="rn">${narrow ? wrapTxt(r.name.toUpperCase(), 9).map((l, i) => `<tspan x="${x + 16}" dy="${i ? 26 : 0}">${l}</tspan>`).join("") : r.name.toUpperCase()}</text>
        <text x="${x + 16}" y="${y + (narrow ? 104 : 64)}" class="rf">${lines.map((l, i) => `<tspan x="${x + 16}" dy="${i ? 18 : 0}">${esc(l)}</tspan>`).join("")}</text>
        ${st[r.id] ? `<text x="${x + 16}" y="${y + h - 14}" class="rs">${esc(st[r.id])}</text>` : ""}
        <path d="M${x + w / 2 - 22} ${y < 300 ? y + h : y} h44" class="door"/></a>`;
    };
    const c = A.rooms.find(r => r.slot === "c");
    return `<svg class="arena-plan" viewBox="0 0 1000 640" role="img" aria-label="Map of the arena">
      <rect x="10" y="10" width="980" height="620" rx="56" class="shell"/>
      <rect x="215" y="168" width="570" height="304" rx="150" class="bowl"/>
      ${crowd(225, 176, 550, 40, 260)}${crowd(225, 424, 550, 40, 260)}${crowd(232, 216, 70, 208, 120)}${crowd(698, 216, 70, 208, 120)}
      <a href="${c.href}" class="room court"><rect x="320" y="222" width="360" height="196" rx="6" class="wood"/>
        <g class="lines"><rect x="320" y="222" width="360" height="196" rx="6"/><line x1="500" y1="222" x2="500" y2="418"/><circle cx="500" cy="320" r="26"/><rect x="320" y="290" width="62" height="60"/><rect x="618" y="290" width="62" height="60"/><path d="M320,244 C430,250 430,390 320,396"/><path d="M680,244 C570,250 570,390 680,396"/></g>
        <text x="500" y="262" text-anchor="middle" class="cn">${c.name.toUpperCase()}</text><text x="500" y="392" text-anchor="middle" class="cf">${esc(c.fn)}${st.practice ? " · " + esc(st.practice) : ""}</text></a>
      ${A.rooms.map(box).join("")}
    </svg>`;
  }
  function roomStatus(kind) {
    const st = {};
    try {
      if (kind === "player" && P().profile) {
        const lv = levels(), n = Object.keys(lv).length, ov = overall();
        st.combine = n ? `${n} / ${Object.keys(SKILLS).length} skills tested` : "Start here";
        if (ov != null) st.locker = `Overall level: ${LEVELS[ov]}`;
        if (P().logs.length) st.performance = `${P().logs.length} sessions logged`;
      } else if (kind === "player") st.combine = "Start here";
      if (kind === "coach") {
        const d = Object.keys(C().diag).length; st.combine = d ? `${d} situations tested` : "Start here";
        const ids = SIT_IDS(), m = ids.filter(id => sit(id).mastered).length; if (d) st.practice = `${m} / ${ids.length} mastered`;
        const L = allLessons(), done = L.filter(x => C().done[x.id]).length; if (done) st.video = `${done} / ${L.length} lessons done`;
      }
    } catch (e) { }
    return st;
  }
  function roomOf() {
    const h = location.hash.replace(/^#/, "").split("-"); const k2 = h.slice(0, 2).join("-"), k1 = h[0];
    for (const kind of ["player", "coach"]) for (const r of ARENA[kind].rooms) if (r.match.includes(k2) || (h.length === 1 && r.match.includes(k1))) return { kind, r };
    return null;
  }
  function roomBar() {
    const bar = $("#roombar"); if (!bar) return; const o = roomOf();
    if (!o) { bar.innerHTML = ""; bar.className = ""; return; }
    const g = o.kind === "player" ? guideOf() : mentorOf();
    bar.className = "roombar";
    bar.innerHTML = `<div class="rb-in"><a href="#arena-${o.kind}" class="rb-map">← Arena map</a><div class="rb-room"><b>${o.r.name.toUpperCase()}</b><span>${esc(o.r.fn)}</span></div>${g ? `<a href="#arena-${o.kind}-choose" class="rb-guide" title="Change">${jersey(g.no, "sm")}<span>${esc(g.name)}</span></a>` : ""}</div>`;
  }
  // Entrance: you walk in through the tunnel
  function home() {
    const rooms = ["Locker Room", "Combine Room", "Practice Court", "Performance Room", "Briefing Room", "Video Room", "Film Room", "Library"];
    app.innerHTML = `
    <section class="entrance">
      ${arenaHero()}
      <div class="ent-txt"><div class="kicker">Welcome to the arena</div><h1>Walk in.<br><span class="or">Get better.</span></h1>
      <p class="lead">IMPROVE Academy is built like a pro arena. Choose your side, choose your coach, then move from room to room: get tested, get your plan, train, watch, learn.</p></div>
    </section>
    <section class="grid g2 tunnels">
      <a class="card link tunnel" href="#arena-player"><div class="kicker">Players' tunnel</div><h2>I'm a player</h2><p class="muted">Choose your coach. Get tested in the Combine Room. Train on the Practice Court with a plan built for you.</p><span class="btn">Enter the arena ▶</span></a>
      <a class="card link tunnel" href="#arena-coach"><div class="kicker">Coaches' tunnel</div><h2>I'm a coach</h2><p class="muted">Choose your mentor. Face real game situations in the Combine Room. Study them in the Film Room until the right call is automatic.</p><span class="btn">Enter the arena ▶</span></a>
    </section>
    <section><div class="kicker">Inside the arena</div><h2>Eight rooms. One goal: your next level.</h2>
      <div class="roomstrip">${rooms.map(r => `<span>${r}</span>`).join("")}</div>
      <p class="muted">Free to enter. Your tests are free. Your progress stays with you.</p></section>
    <section class="founder card"><div class="kicker">Head of the academy</div><h3>Coach Wadii Baba</h3><p class="muted">Former national-team assistant coach. Pioneer of video and stats analysis in Moroccan basketball. IMPROVE is the method he uses with players and coaches, now in your pocket.</p>
      <p class="small"><a href="#program-player">The player program</a> · <a href="#program-coach">The coach program</a></p></section>`;
  }
  function chooseGuide(kind) {
    const list = kind === "player" ? ARENA.coaches : ARENA.mentors;
    const cur = kind === "player" ? P().guide : C().mentor;
    app.innerHTML = `<div class="kicker">${ARENA[kind].side}</div><h2>${kind === "player" ? "Choose your coach" : "Choose your mentor"}</h2>
      <p class="muted">${kind === "player" ? "What do you want to work on first? Your coach guides you through the arena and puts that skill at the top of your plan." : "What do you want to master first? Your mentor guides you through the arena and puts those lessons at the top of your path."}</p>
      <div class="grid g3 guides">${list.map(g => `<button class="card link guide${g.id === cur ? " on" : ""}" data-g="${g.id}">${jersey(g.no)}<div><div class="kicker">${esc(g.spec)}</div><h3>${esc(g.name)}</h3><p class="muted">${esc(g.line)}</p></div></button>`).join("")}
      <button class="card link guide" data-g="auto">${jersey("?", "auto")}<div><div class="kicker">No preference</div><h3>Let the arena decide</h3><p class="muted">${kind === "player" ? "Your tests decide your priorities." : "Your situation test decides your path."}</p></div></button></div>`;
    app.querySelectorAll("[data-g]").forEach(b => b.onclick = () => { if (kind === "player") P().guide = b.dataset.g; else C().mentor = b.dataset.g; save(); go("#arena-" + kind); });
  }
  function arenaMap(kind, sub) {
    if (sub === "choose") return chooseGuide(kind);
    if ((kind === "player" ? P().guide : C().mentor) == null) return chooseGuide(kind);
    const g = kind === "player" ? guideOf() : mentorOf();
    const name = kind === "player" ? P().profile?.name : C().profile?.name;
    const A = ARENA[kind]; const st = roomStatus(kind);
    const order = ["combine", "locker", "briefing", "practice", "performance", "video", "film", "library"];
    const list = order.map(id => A.rooms.find(r => r.id === id)).filter(Boolean);
    app.innerHTML = `<div class="arena-head"><div><div class="kicker">${A.side}</div><h2>${name ? esc(name) + ", welcome to the arena" : "Welcome to the arena"}</h2></div>
      ${g ? `<a class="guidecard" href="#arena-${kind}-choose">${jersey(g.no)}<div><small class="muted">Your ${kind === "player" ? "coach" : "mentor"}</small><b>${esc(g.name)}</b><span class="muted">${esc(g.spec)} · change</span></div></a>` : `<a class="guidecard" href="#arena-${kind}-choose">${jersey("?", "auto")}<div><small class="muted">No ${kind === "player" ? "coach" : "mentor"} yet</small><b>Choose one</b></div></a>`}</div>
      ${arenaPlan(kind)}
      <div class="grid g2 roomlist">${list.map(r => `<a class="card link roomcard" href="${r.href}"><div><b>${r.name}</b><span class="muted">${esc(r.fn)}</span></div>${st[r.id] ? `<span class="pill${st[r.id] === "Start here" ? " or" : ""}">${esc(st[r.id])}</span>` : "<span class=\"go\">▶</span>"}</a>`).join("")}</div>
      ${window.LAB ? `<div class="kicker" style="margin-top:22px">New in the arena</div><div class="grid g3 newtools">${LAB.tools[kind].map(([href, room, n, line]) => `<a class="card link" href="${href}"><small class="muted">${room}</small><h3>${n}</h3><p class="muted small">${line}</p></a>`).join("")}</div>` : ""}
      <p class="muted small"><a href="${kind === "player" ? "#arena-coach" : "#arena-player"}">${kind === "player" ? "Coaches' tunnel →" : "Players' tunnel →"}</a></p>`;
  }
  // Player Video Room: every drill demonstrated
  function playerVideo() {
    const by = {}; for (const s in DRILLS) { const d = SKILLS[s]?.domain || "Other"; (by[d] = by[d] || []).push(s); }
    const gd = guideOf()?.domains || [];
    const doms = [...DOMAINS.filter(d => gd.includes(d)), ...DOMAINS.filter(d => !gd.includes(d))].filter(d => by[d]);
    app.innerHTML = `<h2>Every drill, demonstrated</h2><p class="muted">Watch the demo, then train it on the Practice Court. Each drill climbs 4 tiers: ${TIERS.join(" → ")}.</p>
      ${doms.map(d => `<h3 style="margin-top:22px">${d}</h3><div class="grid g3">${by[d].map(s => `<div class="card vcard">${video(DRILLS[s].video, "DRILL DEMO")}<b>${esc(DRILLS[s].name)}</b><span class="muted">${esc(DRILLS[s].goal)}</span><span class="cue">"${esc(DRILLS[s].cue)}"</span></div>`).join("")}</div>`).join("")}`;
  }
  // Player Film Room: read the game
  function playerFilm() {
    app.innerHTML = `<h2>Read the game</h2><p class="muted">Great players see it before it happens. Train your eyes and your decisions.</p>
      <div class="grid g3">
        <a class="card link" href="#player-iq"><div class="kicker">Basketball IQ</div><h3>Freeze and decide</h3><p class="muted">The play runs, then freezes. 8 seconds to make the right call.</p></a>
        <a class="card link" href="#player-gng"><div class="kicker">Reaction</div><h3>Go / No-Go</h3><p class="muted">React to the right signal, ignore the wrong one.</p></a>
        <a class="card link" href="#player-rt"><div class="kicker">Speed</div><h3>Reaction time</h3><p class="muted">How fast do you see and react?</p></a>
      </div>${window.LAB ? LAB.filmTools("player") : ""}`;
  }
  // Player Library: every skill, every level
  function playerLibrary() {
    app.innerHTML = `<h2>Every skill, every level</h2><p class="muted">${Object.keys(SKILLS).length} skills, 5 levels each: ${LEVELS.join(" → ")}. You move up by proving it: 80 % twice.</p>
      ${DOMAINS.map(d => { const ss = Object.keys(SKILLS).filter(s => SKILLS[s].domain === d); return ss.length ? `<h3 style="margin-top:20px">${d}</h3>${ss.map(s => `<details class="card lib"><summary><b>${esc(SKILLS[s].name)}</b></summary><ol class="lvls">${SKILLS[s].lv.map((t, i) => `<li><span class="lv-${i}">${LEVELS[i]}</span> ${esc(t)}</li>`).join("")}</ol></details>`).join("")}` : ""; }).join("")}`;
  }

  // ---------- router ----------
  function go(h) { if (location.hash !== h) location.hash = h; else route(); }
  function route() {
    const h = location.hash.replace(/^#/, "").split("-");
    document.querySelectorAll("[data-nav]").forEach(a => a.classList.toggle("on", a.dataset.nav === h[0] || ((h[0] === "program" || h[0] === "framework" || h[0] === "arena") && (h[1] || "player") === a.dataset.nav)));
    window.scrollTo(0, 0);
    view(h); roomBar();
  }
  function view(h) {
    if (window.LAB && LAB.route(h)) return;
    if (h[0] === "arena") return arenaMap(h[1] === "coach" ? "coach" : "player", h[2]);
    if (h[0] === "coach") {
      if (h[1] === "lesson") return lesson(h[2]);
      if (h[1] === "lab") return lab(h.slice(2).join("_") || null);
      return ({ assess: coachAssess, all: coachAll, concepts, setup: coachOnboarding, diagnostic, loop }[h[1]] || coachHome)();
    }
    if (h[0] === "player") {
      if (h[1] === "assess") return assess(h[2]);
      const v = { video: playerVideo, film: playerFilm, library: playerLibrary, me: () => onboarding(true), profile: profileView, plan: planView, train, progress, iq: iqTest, gng: gngTest, rt: rtTest, mental: mentalTest }[h[1]];
      return v ? v() : playerHome();
    }
    if (h[0] === "program" || h[0] === "framework") return h[1] === "coach" ? programCoach() : programPlayer();
    if (h[0] === "about") return about();
    home();
  }
  window.IA = { app, esc, P, C, save, go, route, S: () => S, allLessons };
  window.addEventListener("hashchange", route);
  route();
})();
