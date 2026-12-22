// IMPROVE Academy — Player pathway. Tests come from the IMPROVE test reference (thresholds "to be validated").
// thr = [Foundation, Competitor, Pro, Elite]. lower:true means a lower score is better (times).
window.LEVELS = ["Rookie", "Foundation", "Competitor", "Pro", "Elite"];
window.TIERS = ["Stationary", "On the move", "Chained", "Under pressure"];
window.PILLARS = ["Technical", "Tactical", "Physical", "Mental"];

window.SKILLS = {
  DR1: { name: "Ball control & weak hand", pillar: "Technical", group: "Dribble" },
  DR2: { name: "Changes of hand & direction", pillar: "Technical", group: "Dribble" },
  DR3: { name: "Speed & change of pace", pillar: "Technical", group: "Dribble" },
  FI1: { name: "Layups", pillar: "Technical", group: "Finishing" },
  PA1: { name: "Passing", pillar: "Technical", group: "Passing" },
  TI1: { name: "Shooting form", pillar: "Technical", group: "Shooting" },
  TI2: { name: "Catch & shoot", pillar: "Technical", group: "Shooting" },
  TI5: { name: "Free throws", pillar: "Technical", group: "Shooting" },
  AP1: { name: "Stops & pivots", pillar: "Technical", group: "Footwork" },
  DE1: { name: "Defensive stance & slides", pillar: "Technical", group: "Defense" },
  IQ1: { name: "Decision making (Basketball IQ)", pillar: "Tactical", group: "IQ" },
  CO4: { name: "Focus & inhibition", pillar: "Mental", group: "Cognitive" },
  ME1: { name: "Mindset & routines", pillar: "Mental", group: "Mental" },
  PH6: { name: "Mobility & stability", pillar: "Physical", group: "Physical" },
  PH1: { name: "Speed", pillar: "Physical", group: "Physical" },
  PH3: { name: "Power (jump)", pillar: "Physical", group: "Physical" },
  PH4: { name: "Core strength", pillar: "Physical", group: "Physical" }
};

window.TESTS = [
  { id: "DT1", skill: "DR1", name: "Weak-hand control", unit: "dribbles in 30 s", thr: [50, 70, 85, 100], video: null,
    how: "Dribble low with your weak hand for 30 seconds, ball below the knee, eyes up. Minus 3 for every loss or dribble above the knee." },
  { id: "DT4", skill: "DR2", name: "Moves course", unit: "seconds", lower: true, thr: [16, 14, 12.5, 11.5], video: null,
    how: "5 cones in a zigzag. Crossover, between the legs, behind the back, spin, in-out. Down and back. Plus 1 second for each missed move." },
  { id: "DT5", skill: "DR3", name: "Speed dribble", unit: "seconds", lower: true, thr: [7.5, 6.8, 6.3, 5.9], video: null,
    how: "Baseline to half court and back, full speed with the ball." },
  { id: "TF1", skill: "FI1", name: "Mikan drill", unit: "baskets in 30 s", thr: [10, 14, 17, 20], video: null,
    how: "Alternate layups under the rim, right then left, for 30 seconds, without letting the ball drop." },
  { id: "TP1", skill: "PA1", name: "Wall passes", unit: "passes on target", thr: [20, 28, 34, 40], video: null,
    how: "A 50 cm target at 3 m. 30 s of one-hand passes with the right hand, then 30 s with the left. Count the passes on target." },
  { id: "TT1", skill: "TI1", name: "Form shooting", unit: "makes / 25", thr: [15, 18, 21, 23], video: null,
    how: "5 spots, 2 m from the rim. 5 one-hand shots per spot." },
  { id: "TT2", skill: "TI2", name: "Mid-range catch & shoot", unit: "makes / 25", thr: [9, 12, 15, 18], video: null,
    how: "5 spots at about 4.5 m. Toss the ball to yourself with backspin, 1-2 step into the shot. 5 shots per spot." },
  { id: "TT4", skill: "TI5", name: "Free throws", unit: "makes / 20", thr: [12, 14, 16, 17], video: null,
    how: "2 sets of 10 free throws with your full routine, 1 minute of rest between sets." },
  { id: "TA1", skill: "AP1", name: "Sprint and stop", unit: "good stops / 10", thr: [6, 8, 9, 10], video: null,
    how: "10 sprints of 5 m, each ending with a stop held 2 seconds. Alternate jump stop and 1-2 stop. Count balanced stops without travelling." },
  { id: "TD1", skill: "DE1", name: "Lane slides", unit: "line touches in 30 s", thr: [14, 17, 20, 22], video: null,
    how: "Defensive slides from one side of the lane to the other for 30 seconds, touching the line each time." },
  { id: "TPH6", skill: "PH6", name: "Mobility check", unit: "score / 9", thr: [4, 6, 7, 8], video: null,
    how: "Deep squat with arms up (0-3), ankle to wall (0-3), one-leg balance with eyes closed (0-3). Score yourself with the reference pictures." },
  { id: "TPH1", skill: "PH1", name: "3/4-court sprint", unit: "seconds", lower: true, thr: [4.0, 3.7, 3.45, 3.3], optional: true, video: null,
    how: "Baseline to three-quarter court (about 21 m), standing start. Best of 2 tries." },
  { id: "TPH3", skill: "PH3", name: "Standing broad jump", unit: "cm", thr: [190, 215, 240, 260], optional: true, video: null,
    how: "Feet together, swing the arms, land and hold. Best of 3." },
  { id: "TPH8", skill: "PH4", name: "Plank", unit: "seconds", thr: [45, 75, 105, 120], optional: true, video: null,
    how: "Forearm plank, hold as long as possible. Stop as soon as the hips move." }
];

// In-app tests
window.MENTAL_Q = [
  "I train even when I don't feel like it.",
  "I follow my training plan every week.",
  "I have a routine before free throws.",
  "After a mistake, I focus on the next play right away.",
  "I stay focused when I am tired.",
  "I picture my shots and moves before I do them.",
  "I enjoy hard practice.",
  "I perform as well in games as in practice."
];
window.MENTAL_THR = [2.6, 3.2, 3.8, 4.4]; // average 1-5 → level (to be validated)
window.IQ_THR = [4, 6, 7, 8];             // good decisions out of 10
window.GNG_THR = [75, 82, 88, 92];        // Go / No-Go accuracy %

// Drills: one progression per skill, 4 tiers. video = demo slot.
window.DRILLS = {
  DR1: { name: "Pound dribble ladder", goal: "Control the ball with both hands without looking.", cue: "Push the ball through the floor.",
    tiers: ["Stationary: 3 × 30 s pound dribble per hand, ball below the knee, call a number every 3 s.", "On the move: weak-hand dribble down and back, walk then jog, no look.", "Chained: weak-hand dribble into a crossover and a weak-hand layup.", "Under pressure: weak-hand dribble while a partner swipes with a towel, or with IMPROVE Signals."],
    volume: "3 × 30 s per hand", success: "80 % of reps without a loss or a look down", cognitive: "Call the colour or the number shown by the app while dribbling.", gear: "1 ball, 2 cones", source: "Impact Basketball · I'mpossible Training (adapted)", video: null },
  DR2: { name: "Cone moves circuit", goal: "Change hand and direction low and fast.", cue: "Shoulder low, the ball stays tight.",
    tiers: ["Stationary: 20 crossovers, 20 between the legs, 20 behind the back, below the knee.", "On the move: 5 cones in a zigzag, one move per cone, both sides.", "Chained: two moves per cone (crossover + between the legs), finish with a layup.", "Under pressure: against a passive then active defender, or the app calls the move."],
    volume: "4 trips", success: "80 % of moves clean (low, ball tight, no loss)", cognitive: "Each colour of IMPROVE Signals means a move.", gear: "1 ball, 5 cones", source: "Ganon Baker · I'mpossible Training (adapted)", video: null },
  DR3: { name: "Speed & hesitation", goal: "Change of pace: slow, fast.", cue: "Freeze the defender, then explode.",
    tiers: ["Stationary: hesitation rhythm on the spot, 3 × 20 s.", "On the move: speed dribble to a cone, hesitation, explode, both hands.", "Chained: hesitation + crossover at full speed + layup.", "Under pressure: chased by a partner starting one step behind."],
    volume: "6 trips", success: "80 % of trips with a clear change of speed and no loss", cognitive: "Explode only on the GO signal.", gear: "1 ball, 2 cones", source: "Impact Basketball (adapted)", video: null },
  FI1: { name: "Layup ladder", goal: "Finish both sides with the correct hand and feet.", cue: "Jump up, not forward. Knee and arm go up together.",
    tiers: ["Stationary: one-step layups both sides, 10 per side.", "On the move: two-dribble layups from the wing, right hand right side, left hand left side.", "Chained: crossover then layup at full speed.", "Under pressure: finish with a pad bump or a chasing partner."],
    volume: "10 per side", success: "8 out of 10 per side, correct feet", cognitive: "The app calls the side at the last second.", gear: "1 ball, 1 basket", source: "Ganon Baker · USA Basketball (adapted)", video: null },
  PA1: { name: "Target passing", goal: "Strong, accurate passes with both hands.", cue: "Step, snap, thumbs down.",
    tiers: ["Stationary: two-hand chest and bounce passes to a wall target, 3 m.", "On the move: one-hand passes while sliding along the wall.", "Chained: two dribbles then a pass with either hand.", "Under pressure: pass to the target shown by the app at the last moment."],
    volume: "3 × 20 passes", success: "80 % on target", cognitive: "Pass to the target the app shows (left / right / high).", gear: "1 ball, wall with a 50 cm target", source: "FIBA fundamentals (adapted)", video: null },
  TI1: { name: "Form shooting", goal: "One efficient shot, the same every time.", cue: "Hold the follow-through.",
    tiers: ["Stationary: one-hand shots at 1 m, 5 spots.", "On the move: 2 m, step into the shot 1-2.", "Chained: 3 m, catch, 1-2, shoot.", "Under pressure: same, after 20 s of slides."],
    volume: "5 spots × 5 shots", success: "80 % with backspin and the same release", cognitive: "Call the spot before each shot.", gear: "1 ball, 1 basket", source: "USA Basketball (adapted)", video: null },
  TI2: { name: "Spot-up series", goal: "Catch ready, shoot in rhythm.", cue: "Feet ready before the ball arrives.",
    tiers: ["Stationary: self-toss, 1-2 step, mid-range, 5 spots.", "On the move: sprint to the spot, catch, shoot.", "Chained: pop or curl cut, catch, shoot.", "Under pressure: closeout from a partner or after a sprint."],
    volume: "5 spots × 5 shots", success: "80 % of shots with correct footwork, then makes count", cognitive: "The app calls the next spot during the shot.", gear: "1 ball, 1 basket", source: "Impact Basketball (adapted)", video: null },
  TI5: { name: "Free-throw routine", goal: "Same routine, same shot, under pressure.", cue: "Breathe, routine, shoot.",
    tiers: ["Stationary: 10 free throws with the full routine.", "On the move: 2 free throws after each 20 s sprint.", "Chained: free-throw golf (swish −1, rim 0, miss +1).", "Under pressure: every miss = one penalty sprint announced before."],
    volume: "20 free throws", success: "80 % routine respected, then your level's make target", cognitive: "Count backward by 3 during the routine.", gear: "1 ball, 1 basket", source: "USA Basketball (adapted)", video: null },
  AP1: { name: "Stop & pivot series", goal: "Stop balanced, pivot strong.", cue: "Stop like you're on ice.",
    tiers: ["Stationary: jump stop, front pivot, reverse pivot, 10 each.", "On the move: jog, stop on the line, pivot, pass.", "Chained: sprint, stop, pivot, jab step, drive.", "Under pressure: stop on the app's signal at full speed."],
    volume: "3 × 10", success: "80 % balanced stops without travelling", cognitive: "Stop on red, go on green.", gear: "1 ball", source: "FIBA fundamentals (adapted)", video: null },
  DE1: { name: "Slide ladder", goal: "Stay low and fast laterally.", cue: "Push off the back leg, toes forward.",
    tiers: ["Stationary: stance hold 3 × 20 s, quick feet.", "On the move: lane slides 3 × 20 s, touching the lines.", "Chained: closeout + 3 slides + drop step, both directions.", "Under pressure: mirror a partner or the app's arrows."],
    volume: "3 × 20 s", success: "80 % of reps low, no crossing of the feet", cognitive: "Slide in the direction of the app's arrow.", gear: "Lane lines or cones", source: "USA Basketball (adapted)", video: null },
  IQ1: { name: "Freeze-and-decide", goal: "Read the play and choose fast.", cue: "See it, decide, go.",
    tiers: ["Watch the play, then choose: no time limit.", "Choose in 10 seconds.", "Choose in 6 seconds.", "Choose in 4 seconds, mixed situations."],
    volume: "10 situations", success: "8 / 10 good decisions", cognitive: "It is the cognitive drill.", gear: "This app", source: "IMPROVE Basketball IQ", video: null, sim: true },
  CO4: { name: "Go / No-Go dribble", goal: "Control your reaction.", cue: "React only on the right signal.",
    tiers: ["App only: tap on the right signals.", "Pound dribble while reacting to the app.", "Moves on signals, freeze on red.", "Two balls, moves on signals."],
    volume: "3 × 45 s", success: "80 % correct responses", cognitive: "It is the cognitive drill.", gear: "1 or 2 balls, phone", source: "Brandon Payne (neurocognitive overload, adapted)", video: null },
  ME1: { name: "Routine builder", goal: "Build habits that hold under pressure.", cue: "Control the controllables.",
    tiers: ["Write your phrase of the day before each session.", "Picture 5 shots before each shooting series.", "Predict your score before each series (± 2).", "After each mistake in a drill: reset word, next rep."],
    volume: "Every session", success: "Done in 80 % of sessions", cognitive: "—", gear: "—", source: "USA Basketball · Tim Grover (adapted)", video: null },
  PH6: { name: "Mobility & activation", goal: "Move well, protect the knees and ankles.", cue: "Knee over the toes, never inside.",
    tiers: ["Mini-band walks and deep squat holds, 8 min.", "Ankle mobility + single-leg balance.", "Single-leg squats to a box, both sides.", "Landing drills: jump and stick the landing."],
    volume: "8-10 min before every session", success: "Done in 80 % of sessions, no pain", cognitive: "Balance with eyes closed.", gear: "Mini-band", source: "Impact Basketball (adapted)", video: null },
  PH1: { name: "Acceleration starts", goal: "First-step speed.", cue: "Push the floor back.",
    tiers: ["Wall drives, 3 × 10 s.", "Falling starts, 6 × 10 m.", "Starts from stance, 6 × 10 m.", "Reactive starts on the app's signal."],
    volume: "6 reps, full rest", success: "All reps at full speed", cognitive: "Start on the signal only.", gear: "Cones", source: "Alan Stein Jr. (adapted)", video: null },
  PH3: { name: "Jump & land", goal: "Power with safe landings.", cue: "Land soft and quiet.",
    tiers: ["Squat jumps, stick the landing, 3 × 5.", "Broad jumps, stick, 3 × 5.", "Single-leg hops, stick, 3 × 5 per leg.", "Reactive hops on signal."],
    volume: "3 × 5", success: "80 % of landings stable", cognitive: "Jump direction called by the app.", gear: "—", source: "Impact Basketball (adapted)", video: null },
  PH4: { name: "Core series", goal: "A strong trunk for contact and balance.", cue: "Ribs down, hips still.",
    tiers: ["Plank and side plank, 3 × 20 s.", "Dead bugs and bird dogs, 3 × 10.", "Anti-rotation holds with a band.", "Plank with ball taps or partner pushes."],
    volume: "3 rounds", success: "80 % of reps with still hips", cognitive: "Count backward during the holds.", gear: "Band (optional)", source: "Alan Stein Jr. (adapted)", video: null }
};
