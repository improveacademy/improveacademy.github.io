// IMPROVE Academy — tactical simulator library.
// Court units: metres. x: -7.5 (left sideline) .. 7.5 ; y: 0 (baseline) .. 10.5. Basket at (0, 1.575).
// Each step moves players; types: cut | dribble | screen | pass. "decide" freezes the play and asks a question.
const S = {
  TOP: [0, 9.2], LSL: [-2.6, 8.6], RSL: [2.6, 8.6], LW: [-5.6, 6.3], RW: [5.6, 6.3],
  LC: [-6.9, 0.9], RC: [6.9, 0.9], LE: [-2.45, 5.8], RE: [2.45, 5.8], LB: [-2.2, 2.2], RB: [2.2, 2.2],
  LD: [-3.2, 0.8], RD: [3.2, 0.8], FT: [0, 5.8]
};

window.PLAYS = {
  give_go: {
    title: "Give-and-go", cat: "2-player action",
    start: { 1: S.LSL, 2: S.RSL, 3: S.RW, 4: S.LW, 5: S.RB }, ball: 1,
    steps: [
      { text: "1 passes to the wing.", pass: [1, 4] },
      { text: "Freeze.", decide: { q: "1 has just passed to 4. What should 1 do now?", options: ["Stand and watch the wing", "Cut hard to the basket", "Ask for the ball back right away"], a: 1, why: "Pass and cut. A player who stands after passing makes the defense's job easy. The basket cut either scores or pulls a defender out of the play." } },
      { text: "1 cuts to the rim, 4 hits him: give-and-go.", moves: [{ p: 1, to: [-0.6, 2.4], type: "cut", via: [-1.8, 5.0] }], pass: [4, 1] }
    ]
  },
  pnr: {
    title: "Pick-and-roll", cat: "2-player action",
    start: { 1: S.TOP, 2: S.LC, 3: S.RC, 4: S.LW, 5: S.RE }, ball: 1,
    def: { 1: [0, 8.2], 5: [1.9, 5.0] },
    steps: [
      { text: "5 sprints into a ball screen for 1.", moves: [{ p: 5, to: [0.9, 8.3], type: "screen" }], dmoves: [{ d: 5, to: [0.9, 7.2] }] },
      { text: "1 uses the screen. 5's defender drops to protect the rim.", moves: [{ p: 1, to: [3.2, 6.4], type: "dribble", via: [2.0, 9.2] }], dmoves: [{ d: 1, to: [1.6, 8.3] }, { d: 5, to: [1.6, 4.4] }] },
      { text: "Freeze.", decide: { q: "The big's defender is in a deep drop. 1's defender is trailing. Best read for 1?", options: ["Pull-up jumper in the gap", "Force the pass to the roller", "Reset the play"], a: 0, why: "Against a deep drop, the space is between the screener and the rim protector. The pull-up in the gap is the open shot." } },
      { text: "1 pulls up in the gap. 5 rolls in case of a miss.", moves: [{ p: 5, to: [0.6, 2.8], type: "cut" }] }
    ]
  },
  dho: {
    title: "Dribble handoff (DHO)", cat: "2-player action",
    start: { 5: S.TOP, 2: S.RW, 1: S.LW, 3: S.RC, 4: S.LB }, ball: 5,
    def: { 2: [4.9, 5.5] },
    steps: [
      { text: "5 dribbles toward the wing. 2 sets up his man.", moves: [{ p: 5, to: [3.0, 8.0], type: "dribble" }, { p: 2, to: [5.0, 4.4], type: "cut" }] },
      { text: "2 comes off the handoff, shoulder to shoulder.", moves: [{ p: 2, to: [2.2, 7.6], type: "cut", via: [3.8, 6.8] }], pass: [5, 2], dmoves: [{ d: 2, to: [3.6, 7.6] }] },
      { text: "Freeze.", decide: { q: "2's defender trails behind the handoff. What does 2 do?", options: ["Stop and shoot a long two", "Turn the corner and attack downhill", "Hand it back to 5"], a: 1, why: "A trailing defender cannot recover in front. Turn the corner and get downhill: layup, foul or kick-out." } },
      { text: "2 attacks the lane. 5 rolls behind.", moves: [{ p: 2, to: [0.9, 3.6], type: "dribble" }, { p: 5, to: [2.6, 4.0], type: "cut" }] }
    ]
  },
  pin_down: {
    title: "Pin-down (down screen)", cat: "2-player action",
    start: { 1: S.TOP, 2: S.LB, 4: S.LW, 3: S.RW, 5: S.RE }, ball: 1,
    def: { 2: [-1.7, 2.6] },
    steps: [
      { text: "4 comes down to screen for 2 on the block.", moves: [{ p: 4, to: [-2.6, 3.4], type: "screen" }] },
      { text: "2's defender chases over the top, right on his hip.", moves: [{ p: 2, to: [-2.2, 4.4], type: "cut" }], dmoves: [{ d: 2, to: [-2.0, 3.6] }] },
      { text: "Freeze.", decide: { q: "The defender is trailing right behind 2. Which cut?", options: ["Pop to the wing", "Curl tight around the screen", "Flare to the corner"], a: 1, why: "When the defender trails, curl to the middle: he is behind you and cannot recover. Pop when he goes under, flare when he cheats over the top." } },
      { text: "2 curls into the lane, 1 hits him in stride.", moves: [{ p: 2, to: [-0.6, 4.4], type: "cut", via: [-2.0, 5.6] }], pass: [1, 2] }
    ]
  },
  help_recover: {
    title: "Help and recover", cat: "Defense",
    start: { 1: S.TOP, 2: S.LW, 3: S.RW, 4: S.LC, 5: S.RB }, ball: 1,
    def: { 1: [0, 8.2], 2: [-4.2, 5.4], 3: [3.8, 5.2], 4: [-4.6, 1.8], 5: [1.6, 2.0] },
    steps: [
      { text: "1 beats his man off the dribble.", moves: [{ p: 1, to: [-0.8, 4.8], type: "dribble" }], dmoves: [{ d: 1, to: [0.2, 6.2] }] },
      { text: "Freeze.", decide: { q: "1 is in the lane. Who should help first?", options: ["The defender on 2, one pass away", "The low defender on 4, from the help side", "Nobody: stay home"], a: 1, why: "Help comes from the help side, low, so the one-pass-away defender can stay in the passing lane. Stopping the ball is the first priority." } },
      { text: "The low defender steps up. 1 kicks to the corner. Closeout!", dmoves: [{ d: 4, to: [-1.6, 3.4] }], pass: [1, 4] },
      { text: "The helper sprints back, then chops his feet: short, high hands.", dmoves: [{ d: 4, to: [-5.8, 1.4] }] }
    ]
  },
  four_out: {
    title: "4-out 1-in: pass, cut, fill", cat: "System",
    start: { 1: S.LSL, 2: S.RSL, 4: S.LW, 3: S.RW, 5: S.RB }, ball: 1,
    steps: [
      { text: "1 passes to 2 and basket cuts.", pass: [1, 2], moves: [{ p: 1, to: [-0.6, 2.6], type: "cut", via: [-1.8, 5.0] }] },
      { text: "No pass: 1 fills the empty wing, 4 lifts to the slot.", moves: [{ p: 1, to: S.LW, type: "cut", via: [-3.8, 2.6] }, { p: 4, to: S.LSL, type: "cut" }] },
      { text: "Freeze.", decide: { q: "2 dribbles at 3, who is denied on the wing. What does 3 do?", options: ["Fight for the ball higher", "Backdoor cut to the rim", "Clear to the corner"], a: 1, why: "Dribble-at means backdoor. A denied wing never fights for the ball far from the basket: he goes behind the defender." } },
      { text: "Dribble-at, backdoor, layup.", moves: [{ p: 2, to: [4.0, 7.4], type: "dribble" }, { p: 3, to: [0.8, 2.4], type: "cut", via: [4.8, 2.6] }], pass: [2, 3] }
    ]
  },
  horns_pnr: {
    title: "Horns pick-and-roll", cat: "System",
    start: { 1: S.TOP, 4: S.LE, 5: S.RE, 2: S.LC, 3: S.RC }, ball: 1,
    steps: [
      { text: "Horns: two bigs at the elbows, corners filled.", },
      { text: "5 steps up and screens. 1 attacks right.", moves: [{ p: 5, to: [0.9, 8.3], type: "screen" }, { p: 1, to: [3.4, 6.6], type: "dribble", via: [2.0, 9.4] }] },
      { text: "5 rolls, 4 pops to the top.", moves: [{ p: 5, to: [0.6, 2.8], type: "cut" }, { p: 4, to: [-2.6, 8.6], type: "cut" }] },
      { text: "Freeze.", decide: { q: "The corner defender on 3 helps on the roll. Where does the ball go?", options: ["To the roller anyway", "Kick to 3 in the corner", "Back to 4 at the top"], a: 1, why: "When help comes from the corner, the corner shooter is open. Kick it out." } },
      { text: "Kick to the corner for three.", pass: [1, 3] }
    ]
  },
  horns_flare: {
    title: "Horns flare", cat: "System",
    start: { 1: S.TOP, 4: S.LE, 5: S.RE, 2: S.LC, 3: S.RC }, ball: 1,
    steps: [
      { text: "4 pops to the top, 1 passes to him.", moves: [{ p: 4, to: [-2.6, 8.4], type: "cut" }], pass: [1, 4] },
      { text: "5 sets a flare screen, 1 fades to the right wing.", moves: [{ p: 5, to: [1.5, 8.0], type: "screen" }, { p: 1, to: [5.8, 7.0], type: "cut", via: [2.6, 10.2] }] },
      { text: "Freeze.", decide: { q: "1's defender jumps the flare and goes over the screen. Who is open?", options: ["1 on the wing", "5, the screener, diving to the rim", "2 in the corner"], a: 1, why: "When two defenders commit to the shooter, the screener is open. Dive, and 4 throws it over the top." } },
      { text: "5 dives, 4 hits him.", moves: [{ p: 5, to: [0.6, 2.8], type: "cut" }], pass: [4, 5] }
    ]
  },
  flex: {
    title: "Flex continuity", cat: "System",
    start: { 1: [-2.6, 8.4], 2: [2.6, 8.4], 3: S.LC, 5: [-2.25, 1.9], 4: S.RC }, ball: 1,
    steps: [
      { text: "Ball reversal, top to top.", pass: [1, 2] },
      { text: "Flex cut: 3 runs the baseline off 5's screen.", moves: [{ p: 5, to: [-2.9, 1.6], type: "screen" }, { p: 3, to: [2.0, 2.2], type: "cut", via: [-1.2, 0.5] }] },
      { text: "Screen the screener: 1 down-screens for 5.", moves: [{ p: 1, to: [-2.0, 3.4], type: "screen" }, { p: 5, to: [-2.6, 8.4], type: "cut", via: [-4.6, 4.0] }] },
      { text: "Freeze.", decide: { q: "5 catches at the top. Nothing open. What keeps the continuity going?", options: ["Reverse the ball to the other side", "Isolation for 5", "Post-up for 3"], a: 0, why: "The reversal triggers the next flex cut from the other side. The flex only works if the ball keeps changing sides." } },
      { text: "Reversal: the same action starts on the other side.", pass: [2, 5], moves: [{ p: 1, to: S.LC, type: "cut" }] }
    ]
  },
  ucla: {
    title: "UCLA cut", cat: "System",
    start: { 1: S.TOP, 2: S.RW, 3: S.LW, 4: S.LC, 5: [2.3, 5.9] }, ball: 1,
    steps: [
      { text: "Entry pass to the wing.", pass: [1, 2] },
      { text: "5 back-screens, 1 cuts to the ball-side block.", moves: [{ p: 5, to: [1.6, 6.8], type: "screen" }, { p: 1, to: S.RB, type: "cut", via: [1.0, 5.0] }] },
      { text: "Freeze.", decide: { q: "1's defender got hit by the screen. 1 is sealing a smaller defender on the block. Best option for 2?", options: ["Feed the post", "Reverse to 5", "Drive baseline"], a: 0, why: "The UCLA cut creates a guard post-up. If the cutter has his man on his back, feed him right away." } },
      { text: "Post feed. 5 pops to the top to space.", pass: [2, 1], moves: [{ p: 5, to: S.TOP, type: "cut" }] }
    ]
  },
  stagger: {
    title: "Stagger screen", cat: "3-player action",
    start: { 1: S.TOP, 2: S.LC, 4: [-2.6, 2.0], 5: [-2.6, 4.2], 3: S.RW }, ball: 1,
    def: { 2: [-6.0, 1.4] },
    steps: [
      { text: "4 and 5 line up a stagger for the shooter.", },
      { text: "2 comes off both screens.", moves: [{ p: 2, to: [-4.2, 7.4], type: "cut", via: [-2.8, 1.2] }], dmoves: [{ d: 2, to: [-3.4, 4.6] }] },
      { text: "Freeze.", decide: { q: "2's defender went under the second screen. What does 2 do?", options: ["Curl to the rim", "Catch and shoot right away", "Reject and go back to the corner"], a: 1, why: "A defender who goes under the screen gives you space. Catch ready, shoot. Curl when he trails, fade when he cheats." } },
      { text: "Catch-and-shoot.", pass: [1, 2] }
    ]
  },
  spain_pnr: {
    title: "Spain pick-and-roll", cat: "3-player action",
    start: { 1: S.TOP, 5: S.RE, 2: [-0.6, 6.2], 3: S.RC, 4: S.LC }, ball: 1,
    def: { 5: [1.9, 5.0] },
    steps: [
      { text: "5 screens for 1, a classic pick-and-roll.", moves: [{ p: 5, to: [0.9, 8.3], type: "screen" }, { p: 1, to: [3.2, 6.6], type: "dribble", via: [2.0, 9.4] }], dmoves: [{ d: 5, to: [1.4, 6.8] }] },
      { text: "As 5 rolls, 2 back-screens 5's defender.", moves: [{ p: 5, to: [0.6, 3.0], type: "cut" }, { p: 2, to: [1.0, 6.4], type: "screen" }] },
      { text: "Freeze.", decide: { q: "Everyone is watching the roller. Who is open now?", options: ["5 on the roll", "2, popping after his back screen", "Both, depending on the defense: read the help"], a: 2, why: "The Spain PnR creates two threats at once. If 2's defender helps on the roll, 2 pops open. If not, 5 is free at the rim." } },
      { text: "2 pops to the top for the three.", moves: [{ p: 2, to: [-0.4, 9.0], type: "cut" }], pass: [1, 2] }
    ]
  },
  pnr_ice: {
    title: "Pick-and-roll defense: ICE", cat: "Defense",
    start: { 1: S.RW, 5: S.RE, 2: S.LW, 3: S.RC, 4: S.LB }, ball: 1,
    def: { 1: [4.9, 5.7], 5: [1.9, 5.0] },
    steps: [
      { text: "Side pick-and-roll: 5 comes to screen toward the middle.", moves: [{ p: 5, to: [4.2, 7.0], type: "screen" }] },
      { text: "ICE: the guard's defender jumps to the top side. No middle.", dmoves: [{ d: 1, to: [5.0, 7.2] }, { d: 5, to: [4.4, 4.6] }] },
      { text: "Freeze.", decide: { q: "With ICE, where do you force the ball handler?", options: ["Into the middle", "Toward the baseline, into the big", "Wherever he wants, then switch"], a: 1, why: "ICE (also called down or blue) refuses the screen and sends the ball to the sideline and baseline, where the big is waiting." } },
      { text: "1 is forced baseline into the big.", moves: [{ p: 1, to: [5.6, 3.4], type: "dribble" }] }
    ]
  },
  three_two: {
    title: "3-on-2 fast break", cat: "Transition",
    start: { 1: [0, 10.0], 2: [-5.0, 10.0], 3: [5.0, 10.0] }, ball: 1,
    def: { 4: [0, 5.0], 5: [0, 2.6] },
    steps: [
      { text: "Three lanes filled. Two defenders in tandem.", moves: [{ p: 1, to: [0, 8.0], type: "dribble" }, { p: 2, to: [-5.0, 4.4], type: "cut" }, { p: 3, to: [5.0, 4.4], type: "cut" }] },
      { text: "1 attacks the top defender.", dmoves: [{ d: 4, to: [0, 7.0] }], moves: [{ p: 1, to: [0, 7.4], type: "dribble" }] },
      { text: "Freeze.", decide: { q: "The top defender stops the ball. The back defender is in the paint. Best play?", options: ["1 shoots", "Pass to a wing, who attacks the rim", "Wait for the trailers"], a: 1, why: "Make the top defender commit, then move the ball. The pass to the wing forces the back defender to choose: layup or the pass across." } },
      { text: "Pass to the wing, who attacks.", pass: [1, 3], moves: [{ p: 3, to: [2.2, 2.4], type: "dribble" }], dmoves: [{ d: 5, to: [1.6, 2.6] }] }
    ]
  }
};
