// The water stays mounted while turns, hands and dialogue change around it.
const Reef = (() => {
  const ocean = document.getElementById("ocean");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let location = -1;

  function locate(stop) {
    if (location === stop) return;
    location = stop;
    const layer = document.createElement("div");
    layer.className = "water location-" + stop;
    const previous = ocean.querySelector(".water");
    ocean.prepend(layer);
    if (previous) {
      previous.animate([{opacity:1},{opacity:0}], {duration:motion.matches ? 0 : 550, fill:"forwards"}).finished.then(() => previous.remove());
    }
  }

  function actor(id) {
    return `<span class="sprite ${id}" aria-hidden="true"></span>`;
  }

  function sprout(health = 20) {
    return `<span class="sprout" style="--vigor:${0.55 + health/40};--wilt:${(20-health)*1.5}deg"><i></i><i></i><i></i></span>`;
  }

  function field(game) {
    const enemy = game.stop === 0 || game.stop === 4 ? actor("urchin") : '<span class="hazard"></span>';
    const group = game.stop === 4 ? actor("urchin") + actor("urchin") : "";
    const canForage = game.phase === "battle" && game.fieldFind === "available";
    const recovered = 1 - game.threat / game.maxThreat;
    return `<div class="reef-field stop-${game.stop}" style="--recovery:${recovered}">
      <div class="shoal" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
      <div class="field-guardian"><div class="swimmer">${actor(game.active.id)}</div></div>
      <div class="field-threat"><div class="danger">${enemy}${group}</div></div>
      <div class="sprout-bed ${game.fieldFind === "shield" ? "shielded" : ""}" title="Pip, your classroom sprout">${sprout(game.health)}</div>
      ${canForage ? '<button class="pearl" data-action="pearl" aria-label="Catch air pearl to block 1 damage"><span class="orb"></span><span class="pearl-note">Catch pearl · shield 1</span></button>' : ""}
      ${canForage && game.canDrawNewMove ? '<button class="shell-find" data-action="shell" aria-label="Search tide shell to draw a card instead of shielding"><span class="shell-shape"></span><span class="pearl-note">Tide shell · draw 1</span></button>' : ""}
      </div>`;
  }

  async function animate(node, frames, duration, fill = "none") {
    if (!node || motion.matches) return;
    await node.animate(frames, {duration, easing:"ease-in-out", fill}).finished;
  }
  function floatText(parent, words, type) {
    const bubble = document.createElement("b");
    bubble.className = "float-result " + type;
    bubble.textContent = words;
    parent.append(bubble);
    return animate(bubble,[{opacity:0,transform:"translateY(10px)"},{opacity:1,offset:.23},{opacity:1,offset:.8},{opacity:0,transform:"translateY(-24px)"}],590).finally(() => bubble.remove());
  }
  async function collect(action) {
    const pearl = action === "pearl";
    const item = document.querySelector(pearl ? ".orb" : ".shell-shape");
    const target = document.querySelector(pearl ? ".sprout-bed" : ".field-guardian");
    if (!item || !target) return;
    const from = item.getBoundingClientRect(), to = target.getBoundingClientRect();
    const dx = to.left + to.width/2 - from.left - from.width/2;
    const dy = to.top + to.height/2 - from.top - from.height/2;
    await animate(item,[{transform:"none"},{transform:`translate(${dx}px,${dy}px) scale(1.55)`,opacity:.4}],350);
    if (pearl) target.classList.add("shielded");
    await floatText(target, pearl ? "Shield +1" : "Draw +1", "heal");
  }
  function updateForest(bed, value) {
    document.querySelector(".meter i").style.width = (value * 5) + "%";
    document.querySelector(".health-value").textContent = value + "/20";
    const sprout = bed.querySelector(".sprout");
    sprout.style.setProperty("--vigor", 0.55 + value/40);
    sprout.style.setProperty("--wilt", (20-value)*1.5 + "deg");
  }
  async function perform({moveId, card, kind, label, damage, healing, hp, threat: previousThreat, maxThreat}) {
    const field = document.querySelector(".reef-field");
    if (!field) return;
    const swimmer = field.querySelector(".field-guardian");
    const threat = field.querySelector(".field-threat");
    const bed = field.querySelector(".sprout-bed");
    const status = document.querySelector(".field-message");
    if (status) status.textContent = label;
    const caption = document.createElement("span");
    caption.className = "cast-caption";
    caption.textContent = label;
    swimmer.querySelector(".swimmer").append(caption);
    if (card) {
      void animate(card,[{transform:"translateY(0)"},{transform:"translateY(-25px) rotate(-6deg) scale(1.07)",offset:.4},{opacity:0,transform:"translateY(-80px) rotate(8deg) scale(.7)"}],350,"forwards");
    }
    const impacts = [];
    await MoveAnimations.play(moveId, field, () => {
      if (damage) {
        const remaining = previousThreat - damage;
        document.querySelector(".enemy-bar i").style.width = (remaining / maxThreat * 100) + "%";
        document.querySelector(".threat-value").textContent = remaining + "/" + maxThreat;
        field.style.setProperty("--recovery", 1 - remaining / maxThreat);
        impacts.push(animate(threat,[{transform:"none"},{transform:"translateX(15px) rotate(7deg)",filter:"brightness(1.8)"},{transform:"none"}],310));
        impacts.push(floatText(threat,"−" + damage,"hit"));
      }
      if (healing !== null) {
        updateForest(bed, hp + healing);
        impacts.push(animate(bed,[{transform:"scale(1)"},{transform:"scale(1.45)",filter:"brightness(2)"},{transform:"scale(1)"}],450));
        impacts.push(floatText(bed,healing ? "+" + healing : "Full health","heal"));
      } else if (!damage) impacts.push(floatText(bed,kind === "Team" ? "✧" : label,"support"));
    });
    await Promise.all(impacts);
    caption.remove();
  }

  async function finishTurn({counter, blocked, handoff, health}) {
    if (counter === null && !handoff) return;
    const field = document.querySelector(".reef-field");
    if (counter !== null) {
      const bed = field.querySelector(".sprout-bed");
      const threat = field.querySelector(".field-threat");
      const status = document.querySelector(".field-message");
      field.classList.add("counterattack");
      updateForest(bed, health);
      if (blocked) bed.classList.remove("shielded");
      if (status) status.textContent = blocked ? "The air pearl catches the counterattack." : "The threat strikes the forest!";
      await Promise.all([floatText(bed,counter ? "−" + counter + " forest" : "Blocked","hit"),
        animate(threat,[{transform:"none"},{transform:"translateX(-28px) scale(1.12)"},{transform:"none"}],370),
        animate(bed,[{filter:"brightness(1)"},{filter:"brightness(2.3)"},{filter:"brightness(1)"}],430)]);
    }
    if (handoff) await animate(field.querySelector(".field-guardian"),[{transform:"none"},{transform:"translate(-90px,-12px)",opacity:0}],210,"forwards");
  }

  for (let i=0; i<17; i++) {
    const bubble = document.createElement("i");
    bubble.className = "ambient-bubble";
    bubble.style.cssText = `left:${(i*37+9)%100}%;--size:${3+i%5}px;--time:${8+i%6}s;animation-delay:-${i*1.7}s`;
    ocean.append(bubble);
  }
  return { locate, actor, sprout, field, perform, finishTurn, collect };
})();
