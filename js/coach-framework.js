// IMPROVE Academy — COACH COMPETENCY FRAMEWORK (référentiel coach)
// 9 domains, 32 competencies, 4 levels. Concept catalogue. Coach roles with target profiles.
// Inspired by FIBA WABC Levels 1-3, USA Basketball coach education, NBA player-development and staff standards. Reformulated by IMPROVE.

window.COACH_LEVELS = [
  { name: "Foundation Coach", ref: "FIBA Level 1 · USA Basketball Foundational", who: "Youth and grassroots coaches, assistants starting out." },
  { name: "Performance Coach", ref: "FIBA Level 2 · USA Basketball Advanced", who: "Club and school head coaches, skills trainers." },
  { name: "Master Coach", ref: "FIBA Level 3", who: "Senior, national-league and program heads." },
  { name: "Elite Coach", ref: "Professional standards (NBA / EuroLeague staff)", who: "Professional head coaches, assistants, player-development and analytics staff." }
];

window.COACH_DOMAINS = [
  { id: "D1", name: "Player development & teaching", comps: [
    { id: "C11", name: "Teaching fundamentals", lv: ["Teaches stance, stops, pivots, dribble, pass, layup and form shooting correctly", "Teaches every fundamental in 4 stages with clear success criteria", "Diagnoses a flaw and traces it back to the missing basic", "Builds individual technical models adapted to body type and role"] },
    { id: "C12", name: "Motor learning & pedagogy", lv: ["Short cues, demonstrations, lots of repetitions", "Variable and random practice, external-focus cues, 80 % rule", "Constraints-led approach: manipulates space, time, rules", "Designs learning environments and teaches other coaches"] },
    { id: "C13", name: "Feedback & questioning", lv: ["Positive, short feedback; 5 to 1", "3 questions for 1 instruction; separates execution and result", "Adapts feedback to each player's learning style", "Self-directed players who correct themselves"] },
    { id: "C14", name: "Individual development plans", lv: ["Knows each player with the 5 H", "Tests, sets 2-4 priorities, retests every 4 weeks", "Season-long plans per player, by role", "Multi-year development pathways (draft, pro)"] },
    { id: "C15", name: "Long-term athlete development", lv: ["Age-appropriate equipment, fun and safety first", "Applies stages (Introductory → Performance) and weekly caps", "Manages growth spurts and early/late maturers", "Designs a club-wide development curriculum"] }
  ]},
  { id: "D2", name: "Offensive tactics", comps: [
    { id: "C21", name: "Offensive principles & spacing", lv: ["Spacing 4-5 m, pass and cut, fill", "Advantage / disadvantage thinking, 0.5-second rule", "Builds offense from principles adapted to personnel", "Designs a coherent identity across all offensive phases"] },
    { id: "C22", name: "Two-player actions", lv: ["Give-and-go, back cut, basic ball screen", "Pick-and-roll reads, handoff, pin-down, flare, back screen", "Teaches counters for every coverage", "Builds a playbook of 2-player actions with all counters"] },
    { id: "C23", name: "Three-player actions", lv: ["—", "Stagger, screen-the-screener", "Spain PnR, Chicago, zipper, Iverson, floppy", "Designs and disguises multi-action sets"] },
    { id: "C24", name: "Systems & continuities", lv: ["One simple motion offense", "4-out 1-in, Horns, 5-out", "Flex, UCLA, Princeton principles, Triangle concepts", "Builds a complete system with entries, counters and quick hitters"] },
    { id: "C25", name: "Zone offense", lv: ["Gaps and ball reversal", "High post, short corner, skip pass vs 2-3 and 3-2", "Overload, zone sets, attacking matchup zones", "Game-plans against any zone in-game"] },
    { id: "C26", name: "Transition offense", lv: ["Fill the lanes, run wide", "2-on-1, 3-on-2 decisions, primary break", "Secondary break and early offense", "Pace strategy using possession data"] },
    { id: "C27", name: "Special situations", lv: ["One baseline and one sideline play", "ATO, BLOB, SLOB, last shot", "End-of-game package with clock management", "Full situational package, scouting-driven"] }
  ]},
  { id: "D3", name: "Defensive tactics", comps: [
    { id: "C31", name: "Individual defense teaching", lv: ["Stance, slides, closeout", "On-ball contain, denial, box out", "Post defense, defending cuts and screens", "Builds individual defensive assignments from scouting"] },
    { id: "C32", name: "Team defense principles", lv: ["Ball-you-basket, help & recover", "Shell, rotations, communication", "Defensive system with rules for every action", "Adapts the system game by game"] },
    { id: "C33", name: "Defending screens", lv: ["Fight over the top, talk", "PnR coverages: drop, hedge, switch; off-ball screens", "Blitz, ICE, show-and-recover; adapts by personnel", "Multiple coverages and in-game switches of scheme"] },
    { id: "C34", name: "Zone defenses", lv: ["—", "2-3 and 3-2 basics", "1-3-1, matchup zone, junk defenses", "Uses zones strategically, mixes looks"] },
    { id: "C35", name: "Pressing & transition defense", lv: ["Sprint back, stop the ball", "Tandem defense, 1-2-1-1 basics", "Run-and-jump, 2-2-1, traps and retreat rules", "Pressure strategy based on opponent and score"] }
  ]},
  { id: "D4", name: "Physical preparation & load", comps: [
    { id: "C41", name: "Warm-up & injury prevention", lv: ["Dynamic warm-up, no seated stretching", "Activation, landing mechanics, knee in line", "Prevention programs (knee, ankle, back)", "Works with medical staff on return-to-play"] },
    { id: "C42", name: "Load & periodisation", lv: ["Respects weekly caps by age", "Off-season / preseason / in-season phases", "Microcycles, tapering, monitoring readiness", "Data-driven load management"] },
    { id: "C43", name: "Basketball conditioning", lv: ["Conditioning with the ball", "Integrated conditioning in drills", "Speed, power and endurance programming by age", "Individual performance programs with S&C staff"] }
  ]},
  { id: "D5", name: "Mental skills & leadership", comps: [
    { id: "C51", name: "Motivation & culture", lv: ["Fun, effort, team rules", "3-4 non-negotiables, routines, standards", "Builds a culture that holds without the coach", "Leads a program's culture across teams"] },
    { id: "C52", name: "Mental skills training", lv: ["Encourages, celebrates effort", "Routines, imagery, process goals", "Pressure training, resilience plans", "Works with sport psychologists"] },
    { id: "C53", name: "Communication & relationships", lv: ["Clear with players and parents", "Difficult conversations, role clarity", "Manages staff and stakeholders", "Media, agents, front office"] },
    { id: "C54", name: "Ethics & safeguarding", lv: ["Safe environment, no humiliation, child protection basics", "Inclusion, fair play, anti-doping basics", "Safeguarding policies for a club", "Leads integrity standards in a program"] }
  ]},
  { id: "D6", name: "Planning", comps: [
    { id: "C61", name: "Practice design", lv: ["Planned practice with no dead time", "Intensity curve, competitive drills with measures", "Practice built from game data", "Designs practice systems for a whole staff"] },
    { id: "C62", name: "Season planning", lv: ["Season calendar", "Phases with goals and retests", "Multi-team planning, peak for key games", "Multi-year program planning"] }
  ]},
  { id: "D7", name: "Game management", comps: [
    { id: "C71", name: "In-game coaching", lv: ["Rotations, fair minutes for youth", "Time-outs with 1-2 messages, adjustments", "Reads runs, matchups and fouls", "Live adjustments with staff and data"] },
    { id: "C72", name: "Scouting & game plans", lv: ["—", "Basic scouting of tendencies", "Full scouting report, 3 keys per side", "Advance scouting with video and analytics staff"] }
  ]},
  { id: "D8", name: "Video & analytics", comps: [
    { id: "C81", name: "Video analysis", lv: ["Films games and watches them", "Tags clips, shows 2-3 points", "Builds video sessions for teams and players", "Runs a video department"] },
    { id: "C82", name: "Basketball analytics", lv: ["Basic stats: points, rebounds, turnovers", "Possessions, offensive rating, eFG%", "Four factors, lineup data, shot charts", "Advanced models, tracking data, decision support"] }
  ]},
  { id: "D9", name: "Professional growth", comps: [
    { id: "C91", name: "Self-reflection & learning", lv: ["Reviews each practice", "Mentor, clinics, peer observation", "Personal development plan", "Mentors other coaches"] },
    { id: "C92", name: "Coaching philosophy", lv: ["Writes a philosophy", "Philosophy guides decisions", "Philosophy shared by staff and players", "Philosophy shapes a whole program"] }
  ]}
];

// Concept catalogue: every concept a coach must master, with level (1-4) and link to a lesson or a simulator.
window.CONCEPTS = [
  ["Fundamentals", 1, "Athletic stance, stops, pivots", "c3"], ["Fundamentals", 1, "Dribble teaching in 4 stages", "c4"], ["Fundamentals", 1, "Form shooting", "c5"], ["Fundamentals", 1, "Layups: correct hand and feet", "c3"], ["Fundamentals", 1, "Passing and catching, triple threat", "c3"],
  ["Fundamentals", 2, "Shooting off cuts and off the dribble", "c11"], ["Fundamentals", 2, "Finishing package: reverse, floater, euro-step", "c24"], ["Fundamentals", 2, "Post play: seal, drop step, hook", "c24"], ["Fundamentals", 3, "Signature moves and counters", "c24"],
  ["2-player actions", 1, "Give-and-go", "sim:give_go"], ["2-player actions", 1, "Back cut / backdoor", "sim:four_out"], ["2-player actions", 2, "Pick-and-roll", "sim:pnr"], ["2-player actions", 2, "Dribble handoff", "sim:dho"],
  ["2-player actions", 2, "Pin-down / down screen", "sim:pin_down"], ["2-player actions", 2, "Flare screen", "sim:horns_flare"], ["2-player actions", 2, "Back screen (UCLA)", "sim:ucla"], ["2-player actions", 2, "Short roll vs blitz (4-on-3)", "sim:short_roll"],
  ["3-player actions", 2, "Stagger screen", "sim:stagger"], ["3-player actions", 2, "Screen the screener", "sim:flex"], ["3-player actions", 3, "Spain pick-and-roll", "sim:spain_pnr"], ["3-player actions", 3, "Chicago (pin-down into handoff)", "sim:chicago"],
  ["3-player actions", 3, "Zipper", "sim:zipper"], ["3-player actions", 3, "Floppy", "sim:floppy"], ["3-player actions", 3, "Iverson cut", "c19"], ["3-player actions", 4, "Disguised multi-action sets", "c19"],
  ["Systems", 1, "Simple motion: pass, cut, fill", "sim:four_out"], ["Systems", 2, "4-out 1-in motion", "sim:four_out"], ["Systems", 2, "Horns", "sim:horns_pnr"], ["Systems", 2, "5-out motion", "c13"], ["Systems", 3, "Flex continuity", "sim:flex"],
  ["Systems", 3, "UCLA / high-post offense", "sim:ucla"], ["Systems", 3, "Princeton principles", "c20"], ["Systems", 4, "Triangle concepts", "c20"], ["Systems", 4, "Complete system with entries and quick hitters", "c20"],
  ["Zone offense", 1, "Gaps and ball reversal", "c15"], ["Zone offense", 2, "High post vs 2-3", "sim:zone_high"], ["Zone offense", 2, "Short corner and skip pass", "c15"], ["Zone offense", 3, "Overload and zone sets", "c27"], ["Zone offense", 4, "Attacking matchup zones", "c27"],
  ["Transition offense", 1, "Fill the lanes", "sim:three_two"], ["Transition offense", 2, "2-on-1 and 3-on-2 decisions", "sim:three_two"], ["Transition offense", 3, "Secondary break, early offense", "c16"], ["Transition offense", 4, "Pace strategy", "c23"],
  ["Special situations", 1, "One BLOB, one SLOB", "c26"], ["Special situations", 2, "After time-out plays", "c18"], ["Special situations", 3, "End-of-game package", "c26"], ["Special situations", 3, "Press break", "c29"],
  ["Individual defense", 1, "Stance, slides, closeout", "sim:help_recover"], ["Individual defense", 2, "On-ball contain and denial", "c7"], ["Individual defense", 3, "Post defense, fronting", "c28"],
  ["Team defense", 1, "Ball-you-basket", "sim:help_recover"], ["Team defense", 1, "Help and recover", "sim:help_recover"], ["Team defense", 2, "Shell drill and rotations", "c7"], ["Team defense", 3, "Defensive system rules", "c28"],
  ["Defending screens", 1, "Fight over the top", "c12"], ["Defending screens", 2, "PnR coverages: drop, hedge, switch", "c12"], ["Defending screens", 3, "Blitz and ICE", "sim:pnr_ice"], ["Defending screens", 3, "Off-ball screens: trail, top-lock, switch", "c28"], ["Defending screens", 4, "Changing coverages in-game", "c28"],
  ["Zone defenses", 2, "2-3 zone", "c15"], ["Zone defenses", 2, "3-2 zone", "c15"], ["Zone defenses", 3, "1-3-1 and matchup zone", "c27"], ["Zone defenses", 4, "Junk defenses (box-and-1, triangle-and-2)", "c27"],
  ["Press & transition D", 1, "Sprint back, stop the ball", "sim:three_two"], ["Press & transition D", 2, "Tandem defense in 3-on-2", "sim:three_two"], ["Press & transition D", 3, "Run-and-jump", "c21"], ["Press & transition D", 3, "1-2-1-1 and 2-2-1 presses", "c21"],
  ["Physical", 1, "Dynamic warm-up and activation", "c8"], ["Physical", 1, "Weekly caps by age", "c8"], ["Physical", 2, "Periodisation", "c17"], ["Physical", 3, "Prevention programs", "c30"],
  ["Mental", 1, "Feedback 5 to 1", "c9"], ["Mental", 2, "Routines and imagery", "c25"], ["Mental", 3, "Culture and leadership", "c25"], ["Mental", 3, "Pressure training", "c31"],
  ["Planning", 1, "Practice plan with no dead time", "c2"], ["Planning", 2, "Season plan in phases", "c17"], ["Planning", 3, "Individual development plans", "c24"],
  ["Game & analytics", 2, "Time-out management", "c18"], ["Game & analytics", 3, "Scouting report", "c22"], ["Game & analytics", 3, "Possessions, ORtg, eFG%", "c23"], ["Game & analytics", 4, "Four factors and lineup data", "c23"],
  ["Coaching craft", 1, "Coaching philosophy", "c1"], ["Coaching craft", 1, "Safeguarding and ethics", "c27b"], ["Coaching craft", 2, "Working with parents", "c27b"], ["Coaching craft", 3, "Video sessions", "c22"]
];

// Roles: target level per domain (1-4) and recommended starting level.
window.COACH_ROLES = {
  youth: { name: "Youth coach (U8-U14)", target: { D1: 2, D2: 1, D3: 1, D4: 2, D5: 2, D6: 2, D7: 1, D8: 1, D9: 2 } },
  club: { name: "Club or school head coach", target: { D1: 2, D2: 3, D3: 3, D4: 2, D5: 2, D6: 2, D7: 2, D8: 2, D9: 2 } },
  skills: { name: "Skills trainer / player development", target: { D1: 4, D2: 2, D3: 2, D4: 3, D5: 3, D6: 3, D7: 1, D8: 2, D9: 3 } },
  senior: { name: "Senior / national-league coach", target: { D1: 3, D2: 4, D3: 4, D4: 3, D5: 3, D6: 3, D7: 4, D8: 3, D9: 3 } },
  assistant: { name: "Assistant / video & scouting", target: { D1: 2, D2: 3, D3: 3, D4: 2, D5: 2, D6: 2, D7: 3, D8: 4, D9: 2 } }
};

// Lesson → competencies (for personalised ordering).
window.LESSON_COMP = {
  c1: ["C92", "C51"], c2: ["C61"], c3: ["C11"], c4: ["C11", "C12"], c5: ["C11"], c6: ["C21", "C22"], c7: ["C31", "C32"], c8: ["C41", "C42", "C15"], c9: ["C13", "C52"],
  c10: ["C22"], c11: ["C22"], c12: ["C33"], c13: ["C24", "C21"], c14: ["C24", "C22"], c15: ["C25", "C34"], c16: ["C26", "C35"], c17: ["C42", "C62"], c18: ["C71", "C27"],
  c19: ["C23"], c20: ["C24"], c21: ["C35", "C33"], c22: ["C72", "C81"], c23: ["C82"], c24: ["C14", "C11"], c25: ["C51", "C52"], c26: ["C27"],
  c27b: ["C54", "C53"], c27: ["C25", "C34"], c28: ["C31", "C32", "C33"], c29: ["C27", "C35"], c30: ["C41", "C43"], c31: ["C52", "C71"], c32: ["C12", "C61"], c33: ["C14", "C15"]
};
