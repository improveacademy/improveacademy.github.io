// IMPROVE Academy — additional coach lessons and simulator plays (framework v2).
(function () {
  const S = { TOP: [0, 9.2], LSL: [-2.6, 8.6], RSL: [2.6, 8.6], LW: [-5.6, 6.3], RW: [5.6, 6.3], LC: [-6.9, 0.9], RC: [6.9, 0.9], LE: [-2.45, 5.8], RE: [2.45, 5.8], LB: [-2.2, 2.2], RB: [2.2, 2.2] };
  Object.assign(window.PLAYS, {
    short_roll: { title: "Short roll vs blitz (4-on-3)", cat: "2-player action",
      start: { 1: S.TOP, 5: S.RE, 2: S.LC, 3: S.RC, 4: S.LW }, ball: 1, def: { 1: [0, 8.2], 5: [1.9, 5.0], 4: [-4.4, 5.0], 2: [-5.8, 1.6], 3: [5.8, 1.6] },
      steps: [
        { text: "Ball screen. Both defenders jump the ball handler: blitz.", moves: [{ p: 5, to: [0.9, 8.3], type: "screen" }, { p: 1, to: [2.4, 8.8], type: "dribble" }], dmoves: [{ d: 5, to: [2.0, 9.4] }, { d: 1, to: [3.0, 8.6] }] },
        { text: "Freeze.", decide: { q: "1 is trapped. Where must 5 go?", options: ["Roll deep to the rim", "Short roll to the free-throw line", "Stay at the screen spot"], a: 1, why: "Against a blitz, the screener short-rolls into the space between the trap and the rim. He catches with a 4-on-3 behind him." } },
        { text: "Short roll, catch at the free-throw line.", moves: [{ p: 5, to: [0.2, 5.6], type: "cut" }], pass: [1, 5] },
        { text: "4-on-3: the low defender steps up, 5 finds the dunker.", dmoves: [{ d: 3, to: [1.6, 3.0] }], moves: [{ p: 3, to: [3.4, 0.9], type: "cut" }], pass: [5, 3] }
      ] },
    chicago: { title: "Chicago action", cat: "3-player action",
      start: { 1: S.TOP, 2: S.LB, 4: [-2.6, 4.2], 5: S.RE, 3: S.RC }, ball: 1, def: { 2: [-1.7, 2.6] },
      steps: [
        { text: "4 pins down for 2, who curls to the top.", moves: [{ p: 4, to: [-2.4, 3.2], type: "screen" }, { p: 2, to: [-1.8, 7.6], type: "cut", via: [-3.8, 4.4] }], dmoves: [{ d: 2, to: [-2.4, 6.6] }] },
        { text: "1 dribbles at 5 to hand off; 2 comes into a handoff with 5.", moves: [{ p: 1, to: [1.6, 8.6], type: "dribble" }, { p: 5, to: [0.4, 8.0], type: "cut" }], pass: [1, 5] },
        { text: "Freeze.", decide: { q: "2's defender is still trailing from the pin-down. What does the handoff create?", options: ["An open shot or a downhill drive for 2", "A post-up for 5", "Nothing: reset"], a: 0, why: "Chicago chains two screens. The trailing defender cannot catch up twice: 2 shoots or attacks downhill." } },
        { text: "2 takes the handoff and attacks.", moves: [{ p: 2, to: [0.6, 7.8], type: "cut" }], pass: [5, 2] }
      ] },
    zipper: { title: "Zipper cut", cat: "3-player action",
      start: { 1: S.LW, 2: S.LB, 5: S.RE, 4: S.RB, 3: S.RC }, ball: 1, def: { 2: [-1.8, 2.8] },
      steps: [
        { text: "1 brings the ball to the wing. 2 is on the block.", },
        { text: "Zipper: 2 runs up the lane line to the top, 1 passes.", moves: [{ p: 2, to: [-1.6, 8.6], type: "cut" }], dmoves: [{ d: 2, to: [-1.8, 7.4] }], pass: [1, 2] },
        { text: "Freeze.", decide: { q: "2 has the ball at the top. 5 comes up to set a screen. Which action follows naturally?", options: ["Pick-and-roll with 5", "Isolation for 2", "Post entry to 4"], a: 0, why: "The zipper is an entry: it gets a guard the ball at the top, then flows straight into a ball screen." } },
        { text: "Ball screen from 5.", moves: [{ p: 5, to: [-0.6, 8.6], type: "screen" }, { p: 2, to: [1.6, 6.8], type: "dribble", via: [0.6, 9.6] }] }
      ] },
    floppy: { title: "Floppy", cat: "3-player action",
      start: { 1: S.TOP, 2: [0, 1.2], 4: S.LB, 5: S.RB, 3: S.RW }, ball: 1, def: { 2: [0.3, 1.8] },
      steps: [
        { text: "2 under the rim, a screener on each block: he chooses the side.", },
        { text: "2 fakes left, comes off 5's screen on the right.", moves: [{ p: 2, to: [3.8, 5.4], type: "cut", via: [1.0, 1.6] }, { p: 5, to: [2.4, 2.8], type: "screen" }], dmoves: [{ d: 2, to: [2.6, 3.8] }] },
        { text: "Freeze.", decide: { q: "2's defender chased him and is right behind. Best option?", options: ["Catch and shoot at the wing", "Curl into the lane", "Back to the corner"], a: 1, why: "A defender who trails cannot stop the curl: 2 curls tight around the screen into the lane." } },
        { text: "Curl, catch in the lane.", moves: [{ p: 2, to: [1.0, 4.6], type: "cut" }], pass: [1, 2] }
      ] },
    zone_high: { title: "Attacking a 2-3 zone from the high post", cat: "Zone offense",
      start: { 1: S.LSL, 2: S.RSL, 3: S.RW, 4: S.LW, 5: [3.0, 0.9] }, ball: 1, def: { 1: [-1.4, 6.8], 2: [1.4, 6.8], 3: [4.0, 3.2], 4: [-4.0, 3.2], 5: [0, 2.2] },
      steps: [
        { text: "Two guards against the top of the zone. 5 starts in the short corner.", },
        { text: "5 flashes to the free-throw line. 1 hits him.", moves: [{ p: 5, to: [0, 5.6], type: "cut", via: [1.6, 3.6] }], pass: [1, 5] },
        { text: "Freeze.", decide: { q: "The middle of the zone steps up to 5. What should 5 look for?", options: ["A long shot", "The baseline pass to the short corner or a cutting wing", "Dribble into the paint"], a: 1, why: "When the middle defender steps up, the rim and the short corner open. High-low or the dive from the wing." } },
        { text: "4 dives behind the zone, 5 finds him.", dmoves: [{ d: 5, to: [0, 4.4] }], moves: [{ p: 4, to: [-1.6, 1.4], type: "cut" }], pass: [5, 4] }
      ] }
  });

  const L = n => window.COACH[n].lessons;
  L(0).push(
    { id: "c27b", pillar: "Coaching craft", title: "Safeguarding, ethics and parents", video: null,
      summary: "A safe environment comes before any drill. Parents are partners, not opponents.",
      points: ["Never alone behind closed doors with one child; communication with minors goes through parents or the club.", "No humiliation, no punishment by running that harms: correct the action, not the person.", "Hold a short parents' meeting at the start of the season: your philosophy, rules and how to contact you.", "Know your federation's safeguarding policy and who to report a concern to."],
      task: "Write your one-page parents' guide: philosophy, minutes policy, contact rules.",
      quiz: { q: "A parent wants to discuss playing time right after a game. Best answer?", options: ["Discuss it right away in front of the team", "Set a meeting for the next day, calmly", "Refuse to ever discuss it"], a: 1, why: "A 24-hour rule protects everyone: emotions cool down and the conversation is constructive." } }
  );
  L(1).push(
    { id: "c29", pillar: "Tactics", title: "Press break and special situations", video: null,
      summary: "Beat pressure with spacing and passes, not dribbles. Have one play for every inbound.",
      points: ["Against pressure: inbound fast, middle flash, sideline outlet, deep safety.", "Pass over the trap, never dribble into it.", "Baseline out-of-bounds (BLOB) and sideline (SLOB): one quick hitter each.", "Practise them weekly: a play you don't rehearse doesn't exist in a game."],
      task: "Install one press break and one BLOB play; run them 5 minutes at the end of every practice this week.",
      quiz: { q: "You are trapped in the corner by a press. What do you do?", options: ["Dribble out of the trap", "Pivot and pass over the top to the middle", "Call a time-out every time"], a: 1, why: "Traps are beaten with passes. The middle flash is where the press is weakest." } },
    { id: "c30", pillar: "Physical", title: "Prevention and basketball conditioning", video: null,
      summary: "Most non-contact injuries can be reduced with a few minutes of the right work, every practice.",
      points: ["Landing mechanics: knee over toes, soft and quiet landings.", "Posterior chain and single-leg strength for 'quad-dominant' players.", "Conditioning with the ball, inside drills, instead of separate running.", "Track readiness: sleep, fatigue, pain. Red light = no hard session."],
      task: "Add a 10-minute prevention routine to your warm-up for the next 4 weeks.",
      quiz: { q: "Best way to condition a basketball team in season?", options: ["Long runs after practice", "Game-speed drills with the ball and short rest", "No conditioning at all"], a: 1, why: "Integrated conditioning trains the energy system and the skills at the same time." } },
    { id: "c32", pillar: "Coaching craft", title: "Constraints-led practice games", video: null,
      summary: "Change the game to teach the skill: players discover the solution instead of being told.",
      points: ["Change the space (narrow court), the time (shot clock), the rules (no dribble) or the opposition (numbers).", "One constraint, one learning goal.", "Score what you want to see: a backdoor counts 2, a deflection counts 1.", "Debrief with questions: what worked, why?"],
      task: "Design two small-sided games with a constraint for your current weakness.",
      quiz: { q: "Your team over-dribbles. Which constraint helps most?", options: ["More dribbling drills", "3-on-3 with one dribble max per player", "Longer practices"], a: 1, why: "A dribble limit forces passing and cutting: players find the solution themselves." } }
  );
  L(2).push(
    { id: "c27", pillar: "Tactics", title: "Zone sets and junk defenses", video: null, sims: ["zone_high"],
      summary: "Overloads, short corner and high-post triggers break zones. Junk defenses need simple rules.",
      points: ["Overload one side to outnumber the zone's coverage.", "Short corner + high post together put the middle defender in a bind.", "Box-and-1 or triangle-and-2: keep 4 players spaced, use the free player as screener.", "Read the matchup zone like man-to-man: screen it."],
      task: "Prepare one zone set and one answer to a box-and-1 for your next game plan.",
      quiz: { q: "Against a box-and-1 on your best shooter, a simple answer is…", options: ["Give up on your shooter", "Use him as a screener and cutter, others attack the box gaps", "Play 1-on-1 only"], a: 1, why: "The shadowed player creates advantages by screening and cutting; the 4 others attack a 4-man box." } },
    { id: "c28", pillar: "Tactics", title: "Building a defensive system", video: null, sims: ["short_roll", "pnr_ice"],
      summary: "One set of rules for every action: on-ball, off-ball, screens, post, transition.",
      points: ["Write one rule per action: ball screen, handoff, down screen, post, drive.", "Post defense: three-quarter, front or behind according to scouting.", "Off-ball screens: trail, top-lock or switch.", "Teach in shell first, then live with scoring."],
      task: "Write your defensive rules on one page: one line per action.",
      quiz: { q: "Against a blitz, what is the main risk for the defense?", options: ["The ball handler shoots", "4-on-3 behind the trap after the short roll", "Too many fouls"], a: 1, why: "Two defenders on the ball leave three for four players. Rotations must be automatic." } },
    { id: "c31", pillar: "Mental", title: "Pressure training", video: null,
      summary: "Train pressure before games: consequences, clock, crowd noise.",
      points: ["Every week, practise with consequences: score, clock, penalty announced in advance.", "Same routine in practice and in games.", "Process goals, not outcome goals.", "Debrief pressure moments without blame."],
      task: "Add one pressure challenge with a consequence to each practice this week.",
      quiz: { q: "What prepares players best for end-of-game pressure?", options: ["Talking about it", "Repeated scenarios with clock and consequences", "Avoiding pressure in practice"], a: 1, why: "Familiarity reduces the threat: players have lived the situation many times." } },
    { id: "c33", pillar: "Coaching craft", title: "Long-term development and the club curriculum", video: null,
      summary: "A club curriculum says what every age group learns, so players arrive ready at the next level.",
      points: ["Stages: Introductory (3-9), Foundational (8-13), Advanced (12-17), Performance (15-18+).", "Kids first, basketball second: fun, safety, progression.", "No exclusive specialisation in basketball before 14.", "One curriculum, one vocabulary for every coach in the club."],
      task: "Draft your club's curriculum: 3 goals per age group, shared vocabulary.",
      quiz: { q: "When should a young player specialise only in basketball?", options: ["Before 10", "Not before about 14", "Never"], a: 1, why: "Youth guidelines advise against exclusive specialisation before about 14 to reduce burnout and overuse injuries." } }
  );
  // attach new sims to existing lessons
  const add = (id, s) => { for (const lv of window.COACH) for (const x of lv.lessons) if (x.id === id) x.sims = (x.sims || []).concat(s); };
  add("c19", ["chicago", "zipper", "floppy"]); add("c10", ["short_roll"]); add("c15", ["zone_high"]);
})();
