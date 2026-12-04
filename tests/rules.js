// Run after content.js and game.js in a JavaScript shell.
(() => {
  const assert = (condition, message) => { if (!condition) throw new Error(message); };
  function fresh(ids, seed = 1) {
    const game = new KelpGame(() => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    });
    game.start(ids);
    assert(game.phase === "travel" && game.destination === 0 && game.threat === undefined,
      "new journeys open at the nursery before the first fight");
    readConversation(game);
    return game;
  }
  function readConversation(game) {
    const stop = game.stop;
    const destination = game.destination;
    const lines = game.crossings[destination];
    const speakers = lines.map(([id]) => id);
    assert(Object.keys(KelpContent.guardians).every(id => speakers.includes(id)), "every Guardian speaks");
    for (let i = 0; i < lines.length; i++) {
      assert(game.phase === "travel" && game.stop === stop && game.lineIndex === i, "one line per advance");
      assert(lines[i][1]?.trim(), "speaker has dialogue");
      game.advance();
    }
    assert(game.stop === destination && game.phase === (destination === 2 ? "dilemma" : "battle"), "exit into the intended stop");
  }
  assert(Object.values(KelpContent.cards).every(c => [1, 2, 3].includes(c.cost)), "every card has a legal energy cost");
  const combo = fresh(["otter", "robot"]);
  combo.threat = 20;
  combo.active.hand = ["snack", "pups", "float", "crunch"];
  combo.play(0);
  combo.play(0);
  const remaining = combo.threat;
  assert(remaining === 18 && combo.energy === 1 && combo.seat === 0, "a later buff does not damage the threat retroactively");
  const snapshot = JSON.stringify(combo);
  combo.play(1);
  assert(JSON.stringify(combo) === snapshot && !combo.canPlay(1), "an unaffordable card does not spend or resolve");
  combo.play(0);
  assert(combo.seat === 1 && combo.energy === 3 && combo.round === 1, "three cheap cards pass to a fresh Guardian");
  combo.play(combo.active.hand.indexOf("drone"));
  assert(combo.threat === remaining - 3, "allies can use the buff this round");
  combo.endTurn();
  assert(combo.energy === 3 && combo.boost === 0 && combo.health === 17, "ending early clears the round bonus after the counter");

  combo.active.hand = ["pups", "crunch"];
  combo.play(0);
  combo.play(0);
  assert(combo.threat === remaining - 8 && combo.seat === 1, "the same Guardian can set up and land a boosted Crunch");
  const heavy = fresh(["otter", "robot"]);
  heavy.active.hand.push("feast");
  heavy.play(3);
  assert(heavy.threat === 2 && heavy.seat === 1 && heavy.energy === 3, "one three-energy card uses a full turn");

  const forage = fresh(["otter", "farmer"]);
  assert(new Set(forage.active.hand).size === 3, "opening hand has all three starting moves");
  forage.searchShell();
  assert(forage.fieldFind === "available" && !forage.canDrawNewMove, "empty bonus draw preserves the field find");
  forage.active.deck.push("tool");
  forage.active.discard.push("tool");
  forage.searchShell();
  forage.catchPearl();
  forage.searchShell();
  assert(forage.active.hand.length === 4 && forage.active.hand[3] === "tool" && forage.energy === 3 && forage.incoming === 3, "shell finds a distinct move across a reshuffle for free");
  forage.beginFight();
  forage.catchPearl();
  forage.searchShell();
  forage.special();
  forage.endTurn();
  assert(forage.incoming === 2 && forage.active.hand.length === 3, "shield follows the sprout through handoff");
  forage.special();
  forage.endTurn();
  assert(forage.health === 18 && forage.incoming === 3 && forage.fieldFind === "spent", "shield blocks one damage on the first counterattack");

  const round = fresh(["otter", "robot", "farmer"]);
  round.special();
  round.special();
  assert(round.energy === 2 && round.threat === 9 && round.seat === 0, "special costs one energy once per fight");
  round.endTurn();
  assert(round.health === 20 && round.seat === 1 && round.threat === 9, "first handoff");
  const size = round.active.hand.length;
  round.special();
  assert(round.phase === "battle" && !round.active.used && round.energy === 3, "unavailable Scan costs nothing");
  round.play(round.active.hand.indexOf("bot"));
  assert(!round.canDrawNewMove && round.energy === 1, "draws exclude moves played earlier this turn");
  round.active.deck.push("sweep", "data", "sonar");
  round.active.pile.unshift("sweep", "data", "sonar");
  round.special();
  round.endTurn();
  assert(round.phase === "scan" && round.scanCards.length === 3 && round.energy === 0 && round.seat === 1, "last-energy Scan must finish before handoff");
  assert(new Set([...round.scanCards, ...round.active.hand]).size === size + 2, "Scan offers distinct moves missing from the hand");
  round.scan(1);
  assert(round.players[1].hand.length === size && round.seat === 2 && round.energy === 3, "choosing a scan card completes the turn");
  round.special();
  round.endTurn();
  assert(round.round === 2 && round.health === 17 && round.seat === 0, "one attack per round");

  const scanCombo = fresh(["robot"]);
  scanCombo.active.pile.push("sonar");
  scanCombo.special();
  scanCombo.scan(0);
  assert(scanCombo.phase === "battle" && scanCombo.energy === 2 && scanCombo.active.used, "retrieving a scanned card does not charge a second time");
  scanCombo.play(scanCombo.active.hand.indexOf("sonar"));
  assert(scanCombo.round === 2 && scanCombo.health === 18 && scanCombo.threat === 4, "solo Robot can play a scanned card before the counter");

  const teamDraw = fresh(["otter", "robot"]);
  teamDraw.active.hand.push("raft");
  teamDraw.active.deck.push("raft");
  teamDraw.players[1].discard.push("sonar");
  teamDraw.players[1].deck.push("sonar");
  teamDraw.play(3);
  assert(teamDraw.players[0].hand.length === 3 && teamDraw.players[1].hand[3] === "sonar" && teamDraw.energy === 2,
    "team draw skips an exhausted hand and fills an eligible teammate's hand");

  const finish = fresh(["otter"]);
  finish.threat = 1;
  finish.play(finish.active.hand.indexOf("float"));
  finish.play(finish.active.hand.indexOf("snack"));
  assert(finish.phase === "reward" && finish.energy === 1, "winning with spare energy ends the encounter");
  finish.beginFight();
  finish.play(finish.active.hand.indexOf("crunch"));
  finish.threat = 3;
  finish.special();
  assert(finish.phase === "reward" && finish.health === 20 && finish.energy === 0, "last-energy finishing move prevents attack");
  const reward = finish.active.rewards[0];
  finish.reward(0);
  finish.reward(0);
  assert(finish.phase === "travel" && finish.active.deck.length === 7 && finish.active.deck.includes(reward), "one reward");
  readConversation(finish);
  assert(finish.stop === 1 && finish.maxThreat === 10, "next encounter");

  const testLoss = fresh(["robot"]);
  testLoss.stop = 3;
  testLoss.modifier = KelpContent.modifiers.rush;
  testLoss.health = 2;
  testLoss.beginFight();
  testLoss.play(testLoss.active.hand.indexOf("bot"));
  testLoss.endTurn();
  assert(testLoss.phase === "lost", "forest defeat");
  testLoss.retry();
  assert(testLoss.health === 2 && testLoss.maxThreat === 9 && testLoss.attack === 4 && testLoss.energy === 3 && !testLoss.active.used, "checkpoint restores energy and modifier");
  testLoss.phase = "lost";
  testLoss.retreat();
  readConversation(testLoss);
  assert(testLoss.stop === 4 && testLoss.health === 8 && testLoss.attack === 3 && testLoss.active.deck.length === 6, "retreat cost and modifier expiry");
  testLoss.phase = "lost";
  testLoss.retreat();
  assert(testLoss.phase === "lost", "boss cannot be skipped");

  function score(id, game, reward) {
    const card = KelpContent.cards[id];
    const missing = reward ? 1 : 20 - game.health;
    return (card.hit || 0) * (reward ? 2 : 1) + Math.min(card.heal || 0, missing) * (game.health < 7 ? 1.6 : 0.45) + (card.draw || 0) * 0.4;
  }
  function choose(ids, game, reward) {
    let best = -1;
    for (let i = 0; i < ids.length; i++) {
      if (!reward && !game.canPlay(i)) continue;
      if (best < 0 || score(ids[i],game,reward) > score(ids[best],game,reward)) best = i;
    }
    return best;
  }
  const teams = [["otter"],["farmer"],["robot"],["otter","farmer"],["otter","robot"],["farmer","robot"],["otter","farmer","robot"]];
  let wins = [];
  for (const ids of teams) {
    let won = 0;
    for (let seed = 1; seed <= 30; seed++) {
      const g = fresh(ids, seed);
      let steps = 0;
      while (!["won","lost"].includes(g.phase) && steps++ < 400) {
        if (g.phase === "battle") {
          for (const p of g.players) {
            assert(new Set(p.hand).size === p.hand.length, "every hand has distinct moves");
            const actual = [...p.pile, ...p.hand, ...p.discard].sort().join(",");
            assert([...p.deck].sort().join(",") === actual, "every physical copy is preserved");
          }
          const card = choose(g.active.hand,g,false);
          if (card < 0) g.endTurn();
          else g.play(card);
        } else if (g.phase === "travel") readConversation(g);
        else if (g.phase === "reward") g.reward(choose(g.active.rewards.slice(0,2),g,true));
        else if (g.phase === "dilemma") g.decide(seed % 3);
      }
      assert(steps < 400, "journey terminates");
      if (g.phase === "won") { won++; assert(g.players.every(p => p.deck.length === 9), "three rewards per Guardian"); }
    }
    assert(won > 0, "no winning route for " + ids.join("/"));
    wins.push(ids.join("/") + ": " + won + "/30");
  }
  const report = "Rules checks passed. Scripted wins: " + wins.join(", ");
  if (typeof print === "function") print(report); else console.log(report);
})();
