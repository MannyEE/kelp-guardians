(() => {
  const { cards, guardians, stops, modifiers } = KelpContent;
  const stage = document.getElementById("stage");
  const guide = document.getElementById("guide");
  const announcement = document.getElementById("announcement");
  const fullscreen = document.getElementById("fullscreen");
  let game = new KelpGame();
  let performing = false;
  const selected = new Set(["otter", "robot"]);

  // Templates use only authored game content and numeric state.
  function button(action, label, style = "primary", value = "") {
    return `<button class="${style}" data-action="${action}" data-value="${value}">${label}</button>`;
  }
  function portrait(id) { return `<span class="portrait ${id}" aria-hidden="true"></span>`; }
  function wordmark() {
    const canvas = document.querySelector(".wordmark");
    const ctx = canvas.getContext("2d");
    const shapes = {
      K:[17,18,20,24,20,18,17], E:[31,16,16,30,16,16,31], L:[16,16,16,16,16,16,31],
      P:[30,17,17,30,16,16,16], G:[15,16,16,23,17,17,15], U:[17,17,17,17,17,17,14],
      A:[14,17,17,31,17,17,17], R:[30,17,17,30,20,18,17], D:[30,17,17,17,17,17,30],
      I:[31,4,4,4,4,4,31], N:[17,25,25,21,19,19,17], S:[15,16,16,14,1,1,30]
    };
    ["KELP","GUARDIANS"].forEach((line, row) => {
      [...line].forEach((letter, col) => shapes[letter].forEach((bits, y) => {
        ctx.fillStyle = row ? (y < 4 ? "#c9ef9f" : "#acd88b") : (y < 4 ? "#fff5d4" : "#efe6c1");
        for (let x = 0; x < 5; x++) {
          if (bits & (16 >> x)) ctx.fillRect((col * 6 + x) * 2, (row * 9 + y) * 2, 2, 2);
        }
      }));
    });
  }
  function setup() {
    const options = Object.entries(guardians).map(([id, g]) =>
      `<button class="guardian" data-action="select" data-value="${id}" aria-pressed="${selected.has(id)}">
        ${portrait(id)}<span><strong>${g.name}</strong><small>${g.role}</small></span>
        <span aria-hidden="true" class="tick">${selected.has(id) ? "✓" : ""}</span></button>`).join("");
    return `<section class="hero"><div class="hero-copy">
      <span class="tag">Local co-op card game</span>
      <h1><span class="sr-only">Kelp Guardians</span><canvas aria-hidden="true" class="wordmark" width="106" height="32"></canvas></h1>
      <p>One little sprout. Five stops through the kelp forest. Guide it safely to the Kelp Barge.</p></div><div class="nursery-swimmers" aria-hidden="true">${[...selected].map(id => Reef.actor(id)).join("")}</div></section>
      <section class="dock"><div class="crew-head"><div><h2>Choose your Guardians</h2>
      <p>Pick one Guardian for each player. Share a screen and plan your moves together.</p></div></div>
      <div class="crew-grid">${options}</div><div class="launch-row"><span class="ready">${selected.size} of 3 selected</span>
      <button class="primary" data-action="start" ${selected.size ? "" : "disabled"}>Begin journey &nbsp; ▸</button></div></section>`;
  }

  function hud() {
    const route = stops.map((s,i) => `<li ${i === game.stop ? 'aria-current="step"' : ""} class="${i < game.stop ? "done" : ""}">${s.name}</li>`).join("");
    return `<div class="hud"><ol class="route" aria-label="Journey progress">${route}</ol>
      <div class="health">Forest Health <span class="meter" aria-hidden="true"><i style="width:${game.health * 5}%"></i></span><span class="health-value">${game.health}/20</span></div></div>`;
  }
  function description(card, bonus) {
    const parts = [];
    if (card.hit) parts.push(`Reduce threat by ${card.hit + bonus}.`);
    if (card.heal) parts.push(`Restore ${card.heal} Forest Health.`);
    if (card.draw) parts.push("Each Guardian draws a card.");
    if (card.boost) parts.push(`Your crew’s next Munch cards deal +${card.boost} damage for the rest of this round.`);
    return parts.join(" ");
  }
  function hand(ids, action) {
    const columns = { Munch: 0, Grow: 50, Team: 100 };
    const rows = { otter: 0, farmer: 50, robot: 100 };
    return `<div class="hand" style="--count:${ids.length}">${ids.map((id, i) => {
      const card = cards[id];
      const icon = { Munch: "✦", Grow: "✚", Team: "◆" }[card.type];
      const angle = ids.length > 4 ? 0 : (i - (ids.length-1)/2) * 3;
      const playing = action === "play";
      const unavailable = playing && !game.canPlay(i);
      const bonus = playing && card.type === "Munch" ? game.boost : 0;
      const shortcut = playing && !unavailable ? `<kbd>${i+1}</kbd>` : "";
      return `<button data-action="${action}" data-value="${i}" class="card ${card.type.toLowerCase()}" style="--angle:${angle}deg" ${unavailable ? "disabled" : ""}>
        <span class="card-title"><strong>${card.name}</strong><span class="card-cost">${card.cost} <span>energy</span></span></span>
        <span class="card-art" aria-hidden="true" style="--art-x:${columns[card.type]}%;--art-y:${rows[game.active.id]}%"></span>
        <span class="card-type">${icon} ${card.type} ${shortcut}</span>
        <span class="rules">${description(card, bonus)}</span><small>${card.fact}</small></button>`;
    }).join("")}</div>`;
  }
  function battle() {
    const p = game.active, guardian = guardians[p.id];
    const scanning = game.phase === "scan";
    const scanUnavailable = p.id === "robot" && !game.canDrawNewMove;
    const specialTip = p.used ? "Used this fight" : scanUnavailable ? "No new moves to scan." : guardian.tip + " Once per fight.";
    const energy = `Energy ${game.energy}/${KelpGame.maxEnergy}`;
    const pips = Array.from({length: KelpGame.maxEnergy}, (_, i) => `<i class="${i < game.energy ? "full" : ""}"></i>`).join("");
    return `<section class="battle-world" aria-label="${game.place.name}">
      <div class="battle-heading"><div><div class="eyebrow">Stop ${game.stop+1} of 5 · Round ${game.round}</div><h1>${game.place.name}</h1></div>
      <div class="enemy-stats"><strong>${game.place.threat}</strong><span class="enemy-bar"><i style="width:${game.threat/game.maxThreat*100}%"></i></span><span>Threat <b class="threat-value">${game.threat}/${game.maxThreat}</b> · Next attack −<b class="attack-value">${game.incoming}</b></span></div></div>
      ${Reef.field(game)}
      <p class="field-message">${game.message}</p></section>
      <section class="card-table"><div class="player-controls"><div class="turn-status"><div class="eyebrow">${game.players.length === 1 ? "Solo turn" : "Player " + (game.seat+1) + " of " + game.players.length}</div>
      <h2>${guardian.name}</h2>
      <div class="energy-meter">${energy} <span aria-hidden="true">${pips}</span></div>
      ${game.boost ? `<p class="boost-status">Munch +${game.boost} this round</p>` : ""}
      ${scanning ? "<p>Keep one scanned card.</p>" : p.hand.some((_, i) => game.canPlay(i)) ? "" : "<p>No affordable cards left.</p>"}</div>
      ${scanning ? "" : `<div class="turn-actions"><button class="secondary special" data-action="special" ${game.canUseSpecial ? "" : "disabled"}><span>✧ ${guardian.ability} · ${KelpGame.specialCost} energy</span><small>${specialTip}</small></button>
      ${button("endTurn","End turn","primary")}</div>`}</div>
      ${hand(scanning ? game.scanCards : p.hand, scanning ? "scan" : "play")}</section>`;
  }
  function panel(kicker, title, body) {
    return `<section class="scene"><div class="scene-party" aria-hidden="true">${game.players.map(p => Reef.actor(p.id)).join("")}</div><div class="panel"><div class="eyebrow">${kicker}</div><h1>${title}</h1>${body}</div></section>`;
  }
  function cutscene() {
    const opening = game.destination === 0;
    return `<section class="cutscene" aria-labelledby="crossing-title">
      <header class="crossing-title"><div class="eyebrow">${opening ? "At the nursery dock" : "Leaving " + game.place.name}</div>
      <h1 id="crossing-title">${opening ? "A place for Pip" : "Bound for " + stops[game.destination].name}</h1></header>
      <div class="conversation"><div class="speech-bubble"><strong class="speaker-name"></strong><p class="spoken-line"></p></div>
      <div class="dialogue-cast" aria-hidden="true">${Object.keys(guardians).map(id =>
        `<div data-character="${id}">${Reef.actor(id)}${id === "otter" ? Reef.sprout() : ""}</div>`).join("")}</div></div>
      <footer class="dialogue-controls">${game.message ? `<p class="crossing-note">${game.message}</p>` : ""}
      <div class="dialogue-progress"></div>${button("advance","Next ▸")}</footer></section>`;
  }
  function showDialogueLine() {
    const lines = game.crossings[game.destination];
    const [speaker, words] = lines[game.lineIndex];
    const cast = [...stage.querySelectorAll("[data-character]")];
    for (const character of cast) character.classList.toggle("speaking", character.dataset.character === speaker);
    const speakerIndex = cast.findIndex(character => character.dataset.character === speaker);
    stage.querySelector(".speech-bubble").style.setProperty("--tail", `${100*(speakerIndex+.5)/cast.length}%`);
    stage.querySelector(".speaker-name").textContent = guardians[speaker].name;
    stage.querySelector(".spoken-line").textContent = words;
    stage.querySelector(".dialogue-progress").textContent = `${game.lineIndex+1} / ${lines.length}`;
    stage.querySelector('[data-action="advance"]').textContent = game.lineIndex === lines.length-1
      ? `Enter ${stops[game.destination].name} ▸` : "Next ▸";
    announcement.textContent = guardians[speaker].name + ". " + words;
  }
  function scene() {
    switch (game.phase) {
      case "reward":
        return panel(game.place.name + " cleared", "Choose a reward", `<p>${game.message}</p><p class="fact">${game.place.fact}</p>
          <strong>${guardians[game.active.id].name}, add one card to your deck.</strong>${hand(game.active.rewards.slice(0,2), "reward")}`);
      case "dilemma":
        return panel("Crew decision", game.dilemma.name, `<p>${game.dilemma.intro}</p><p><strong>${game.dilemma.question}</strong></p>
          <div class="choice-list">${game.dilemma.options.map(([label, key],i) => button("decide", label + "<small>" + modifiers[key].text + "</small>", "secondary", i)).join("")}</div>`);
      case "travel":
        return cutscene();
      case "lost":
        return panel("Forest Health depleted", "The sprout needs shelter", `<p>${game.message}</p><p>Retry from the start of this fight with ${game.checkpointHealth} Forest Health, or begin a new journey.</p>
          <div class="inline-actions">${button("retry","Retry mission")}${button("restart","Restart journey","secondary")}</div>
          ${game.stop < 4 ? '<hr><p>You can also move on with 8 Forest Health and give up this stop’s reward.</p>' + button("retreat","Continue with 8 health","secondary") : ""}`);
      case "won":
        return panel("Journey complete", "Pip has a place to grow!", `<p>Otter holds Pip steady while Farmer ties the yellow loop to the wooden frame. Robot takes a photo of Pip in its new home and sends it to the class.</p>
          <figure class="class-photo"><div class="trellis-photo" role="img" aria-label="Pip fastened to the trellis with the yellow loop">${Reef.sprout()}</div><figcaption>For the class, from the Kelp Barge</figcaption></figure>
          <p class="fact">${game.place.fact}</p>
          <p>${game.players.map(p => guardians[p.id].name).join(" · ")}<br>Final Forest Health <strong>${game.health}/20</strong></p>
          ${button("restart","Play again")}<p class="credit">Inspired by Slay the Spire and the Kelp Kits for Kids project.</p>`);
    }
  }
  function render() {
    if (game.phase === "travel" && stage.dataset.phase === "travel") {
      showDialogueLine();
      return;
    }
    const opening = game.phase === "travel" && game.destination === 0;
    const region = game.phase === "travel" ? game.destination : game.stop;
    Reef.locate(opening ? 2 : region ?? 0);
    const turn = ["battle","scan"].includes(game.phase) ? `${game.stop}-${game.round}-${game.seat}` : "";
    stage.classList.toggle("continuing-turn", Boolean(turn && stage.dataset.turn === turn));
    stage.dataset.turn = turn;
    stage.dataset.phase = game.phase;
    if (game.phase === "setup") {
      stage.innerHTML = setup();
      wordmark();
      return;
    }
    stage.innerHTML = (opening ? "" : hud()) + (["battle","scan"].includes(game.phase) ? battle() : scene());
    if (game.phase === "travel") showDialogueLine();
  }
  async function act(action, value) {
    if (performing) return;
    if (action === "play" && !game.canPlay(Number(value))) return;
    if (action === "special" && !game.canUseSpecial) return;
    const isMove = ["play","special","scan"].includes(action);
    const ending = action === "endTurn";
    const turn = (isMove || ending) && {
      source: game.active.id, round: game.round, incoming: game.incoming, shield: game.fieldFind === "shield"
    };
    let move;
    if (isMove) {
      const p = game.active;
      const card = action === "play" ? cards[p.hand[value]] : null;
      const specialId = { otter: "dive", farmer: "replant", robot: "scan" }[p.id];
      const moveId = action === "scan" ? "keepScan" : card?.id || specialId;
      const label = action === "scan" ? "Retrieve " + cards[game.scanCards[value]].name : card?.name || guardians[p.id].ability;
      move = {
        moveId, card: stage.querySelector(`[data-action="${action}"]${value === undefined ? "" : `[data-value="${value}"]`}`),
        kind: card?.type || ({otter:"Munch",farmer:"Grow",robot:"Team"})[p.id],
        label, heal: card?.heal || (action === "special" && p.id === "farmer" ? 3 : 0),
        hp: game.health, threat: game.threat, maxThreat: game.maxThreat
      };
    }
    switch (action) {
      case "select":
        if (selected.has(value)) selected.delete(value); else selected.add(value);
        break;
      case "start": game.start(Object.keys(guardians).filter(id => selected.has(id))); break;
      case "restart": game = new KelpGame(); break;
      case "play": case "reward": case "decide": case "scan": game[action](Number(value)); break;
      case "shell": game.searchShell(); break;
      case "pearl": game.catchPearl(); break;
      case "endTurn": case "special": case "retry": case "advance": case "retreat": game[action](); break;
      default: return;
    }
    const collecting = action === "pearl" || action === "shell";
    if (turn || collecting) {
      performing = true;
      stage.setAttribute("aria-busy","true");
      try {
        if (collecting) await Reef.collect(action);
        else {
          if (move) await Reef.perform({ ...move, damage: move.threat - game.threat,
            healing: move.heal ? Math.min(20-move.hp, move.heal) : null });
          await Reef.finishTurn({
            counter: game.round !== turn.round || game.phase === "lost" ? turn.incoming : null,
            blocked: turn.shield, health: game.health,
            handoff: game.phase !== "scan" && (game.phase !== "battle" || turn.source !== game.active.id)
          });
        }
      } finally {
        performing = false;
        stage.removeAttribute("aria-busy");
        render();
      }
    } else render();
    if (game.phase === "travel") {
      stage.querySelector('[data-action="advance"]').focus({ preventScroll: true });
      return;
    }
    if (action === "select") {
      stage.querySelector(`[data-action="select"][data-value="${value}"]`).focus({ preventScroll: true });
    } else {
      stage.focus({ preventScroll: true });
    }
    announcement.textContent = game.phase === "battle" ? `${game.message} ${guardians[game.active.id].name}’s turn. ${game.energy} energy available.` :
      (stage.querySelector("h1")?.textContent || "");
  }
  stage.addEventListener("click", event => {
    const target = event.target.closest("button[data-action]");
    if (target && !target.disabled) act(target.dataset.action, target.dataset.value);
  });
  document.addEventListener("keydown", event => {
    if (performing || event.repeat || event.altKey || event.ctrlKey || event.metaKey || guide.open || game.phase !== "battle") return;
    if (/^[1-9]$/.test(event.key) && Number(event.key) <= game.active.hand.length) act("play", Number(event.key)-1);
    if (event.key.toLowerCase() === "s") act("special");
    if (event.key.toLowerCase() === "e") act("endTurn");
  });
  document.getElementById("help").addEventListener("click", () => guide.showModal());
  if (!document.fullscreenEnabled) fullscreen.hidden = true;
  fullscreen.addEventListener("click", async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      announcement.textContent = "Use your browser’s fullscreen control.";
    }
  });
  document.addEventListener("fullscreenchange", () => {
    fullscreen.innerHTML = '<span aria-hidden="true">⛶</span> ' + (document.fullscreenElement ? "Exit fullscreen" : "Fullscreen");
  });
  render();
})();
