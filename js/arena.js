// IMPROVE Academy — the arena: rooms, specialist coaches and mentors. Rendering lives in app.js.
// slot: t1 t2 t3 (top row), b1 b2 b3 (bottom row), l (left), r (right), c (center court)
window.ARENA = {
  player: {
    side: "Players' side",
    rooms: [
      { id: "locker", slot: "t1", name: "Locker Room", fn: "Your player card and profile", href: "#player-profile", match: ["player-profile", "player-me"] },
      { id: "combine", slot: "t2", name: "Combine Room", fn: "Tests and retests, skill by skill", href: "#player-assess", match: ["player-assess", "player-shot", "player-gng", "player-rt", "player-mental"] },
      { id: "performance", slot: "t3", name: "Performance Room", fn: "Your numbers and your progress", href: "#player-progress", match: ["player-progress"] },
      { id: "briefing", slot: "b1", name: "Briefing Room", fn: "Your plan for the week", href: "#player-plan", match: ["player-plan"] },
      { id: "video", slot: "b2", name: "Video Room", fn: "Every drill, demonstrated", href: "#player-video", match: ["player-video"] },
      { id: "film", slot: "b3", name: "Film Room", fn: "Read the game: freeze and decide", href: "#player-film", match: ["player-film", "player-iq"] },
      { id: "library", slot: "l", name: "Library", fn: "Every skill, every level", href: "#player-library", match: ["player-library", "player-review"] },
      { id: "practice", slot: "c", name: "Practice Court", fn: "Today's session", href: "#player-train", match: ["player-train", "player-signals", "player"] },
      { id: "switch", slot: "r", name: "Coaches' Tunnel", fn: "Go to the coaches' side", href: "#arena-coach", match: [] }
    ]
  },
  coach: {
    side: "Coaches' side",
    rooms: [
      { id: "locker", slot: "t1", name: "Locker Room", fn: "Your coach card and self-check", href: "#coach-assess", match: ["coach-assess", "coach-setup", "coach-cert"] },
      { id: "combine", slot: "t2", name: "Combine Room", fn: "The situation test", href: "#coach-diagnostic", match: ["coach-diagnostic"] },
      { id: "briefing", slot: "t3", name: "Briefing Room", fn: "Your plan, your families, your next lessons", href: "#coach", match: ["coach", "coach-board"] },
      { id: "film", slot: "b1", name: "Film Room", fn: "Plays replayed step by step", href: "#coach-lab", match: ["coach-lab"] },
      { id: "video", slot: "b2", name: "Video Room", fn: "The lessons behind every call", href: "#coach-all", match: ["coach-all", "coach-lesson"] },
      { id: "library", slot: "b3", name: "Library", fn: "Concepts and playbooks", href: "#coach-concepts", match: ["coach-concepts", "coach-review"] },
      { id: "practice", slot: "c", name: "Practice Court", fn: "Today's loop: 3 situations", href: "#coach-loop", match: ["coach-loop", "coach-roster"] },
      { id: "switch", slot: "l", name: "Players' Tunnel", fn: "Go to the players' side", href: "#arena-player", match: [] },
      { id: "exit", slot: "r", name: "Main Entrance", fn: "Back to the arena entrance", href: "#home", match: [] }
    ]
  },
  // Player side: specialist coaches. domains get priority in the player's plan.
  coaches: [
    { id: "shooter", no: 30, name: "The Shooter", spec: "Shooting coach", line: "Form, footwork into the shot, range, game shots.", domains: ["Shooting"] },
    { id: "handler", no: 3, name: "The Handler", spec: "Ball-handling coach", line: "Weak hand, change of pace, beating pressure.", domains: ["Dribble"] },
    { id: "finisher", no: 23, name: "The Finisher", spec: "Finishing coach", line: "Layups both hands, contact, footwork, body control.", domains: ["Finishing", "Footwork & body control"] },
    { id: "stopper", no: 4, name: "The Stopper", spec: "Defense coach", line: "Stance, slides, closeouts, rebounding.", domains: ["Individual defense", "Rebounding"] },
    { id: "general", no: 7, name: "The Floor General", spec: "Basketball IQ coach", line: "Reads, passing, decisions under pressure.", domains: ["Basketball IQ", "Passing & catching", "Cognitive"] },
    { id: "big", no: 34, name: "The Big", spec: "Post coach", line: "Seal, drop step, hook, short corner.", domains: ["Post play"] },
    { id: "engine", no: 8, name: "The Engine", spec: "Performance coach", line: "Strength, speed, jumps, injury prevention.", domains: ["Physical"] }
  ],
  // Coach side: mentors. pillars / pattern get priority in the coach's lesson path.
  mentors: [
    { id: "offense", no: 1, name: "The Play Caller", spec: "Offense & systems", line: "Actions, sets, continuities, reads.", pillars: ["Tactics"], not: /defen|zone|press|junk/i },
    { id: "defense", no: 5, name: "The Defensive Mind", spec: "Defense", line: "Coverages, rotations, zones and presses.", pillars: ["Tactics"], only: /defen|zone|press|junk|help/i },
    { id: "developer", no: 11, name: "The Developer", spec: "Player development", line: "Teaching skills, feedback, individual plans.", pillars: ["Technique", "Fundamentals"] },
    { id: "leader", no: 21, name: "The Leader", spec: "Culture & coaching craft", line: "Philosophy, practice design, mental game.", pillars: ["Coaching craft", "Mental"] },
    { id: "trainer", no: 9, name: "The Trainer", spec: "Performance & load", line: "Warm-ups, load by age, prevention.", pillars: ["Physical"] }
  ]
};
