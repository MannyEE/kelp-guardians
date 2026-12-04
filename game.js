class KelpGame {
  static maxEnergy = 3;
  static specialCost = 1;

  constructor(random = Math.random) {
    this.random = random;
    this.phase = "setup";
  }

  shuffle(items) {
    const result = [...items];
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(this.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  start(ids) {
    if (this.phase !== "setup" || !ids.length || new Set(ids).size !== ids.length ||
        !ids.every(id => Object.hasOwn(KelpContent.guardians, id))) return;
    this.players = ids.map(id => ({
      id, deck: [...KelpContent.guardians[id].start],
      rewards: this.shuffle(KelpContent.guardians[id].rewards)
    }));
    if (ids.length === 1 && ids[0] === "farmer") {
      const deck = this.players[0].deck;
      deck[deck.indexOf("rapid")] = "mussel";
    }
    this.health = 20;
    this.stop = 0;
    this.modifier = null;
    this.dilemma = this.shuffle(KelpContent.dilemmas)[0];
    this.crossings = KelpContent.journeyDialogue(this.dilemma);
    this.beginTravel(0);
  }

  get place() { return KelpContent.stops[this.stop]; }
  get active() { return this.players[this.seat]; }
  get canDrawNewMove() {
    const { pile, discard } = this.active;
    const unavailable = this.unavailableMoves(this.active);
    return [...pile, ...discard].some(id => !unavailable.has(id));
  }
  get canUseSpecial() {
    return this.phase === "battle" && !this.active.used && this.energy >= KelpGame.specialCost &&
      (this.active.id !== "robot" || this.canDrawNewMove);
  }
  get attack() { return this.baseAttack + (this.stop === 4 ? this.round - 1 : 0); }

  get incoming() { return Math.max(0, this.attack - (this.fieldFind === "shield" ? 1 : 0)); }

  catchPearl() {
    if (this.phase !== "battle" || this.fieldFind !== "available") return;
    this.fieldFind = "shield";
    this.message = "Air pearl caught. Its bubble will absorb 1 damage on the next attack.";
  }

  searchShell() {
    if (this.phase !== "battle" || this.fieldFind !== "available") return;
    const [id] = this.take(this.active, 1);
    if (!id) return;
    this.active.hand.push(id);
    this.fieldFind = "spent";
    this.message = `${KelpContent.guardians[this.active.id].name} found ${KelpContent.cards[id].name} in the tide shell. Choose a move.`;
  }

  beginFight() {
    const mod = this.stop === 3 && this.modifier ? this.modifier : {};
    this.checkpointHealth = this.health;
    this.maxThreat = this.place.hp[this.players.length === 3 ? 1 : 0] + (mod.hp || 0);
    this.threat = this.maxThreat;
    const damageBonus = this.players.length === 1 ? 1 : 2;
    this.baseAttack = this.place.attack + damageBonus + (mod.attack || 0);
    this.round = 1;
    this.seat = 0;
    this.energy = KelpGame.maxEnergy;
    this.playedThisTurn = new Set();
    this.boost = 0;
    this.fieldFind = "available";
    for (const player of this.players) {
      player.pile = this.shuffle(player.deck);
      player.discard = [];
      player.hand = [];
      player.used = false;
      this.draw(player, 3 + (mod.draw || 0));
    }
    this.phase = "battle";
    this.message = [this.place.intro, mod.text].filter(Boolean).join(" ");
  }

  unavailableMoves(player) {
    return new Set(player === this.active ? [...player.hand, ...this.playedThisTurn] : player.hand);
  }

  take(player, count) {
    const seen = this.unavailableMoves(player);
    const taken = [];
    const skipped = [];
    while (taken.length < count) {
      if (!player.pile.length) {
        if (!player.discard.length) break;
        player.pile = this.shuffle(player.discard);
        player.discard = [];
      }
      const id = player.pile.pop();
      if (seen.has(id)) {
        skipped.push(id);
      } else {
        taken.push(id);
        seen.add(id);
      }
    }
    // Keep skipped copies in draw order for later turns.
    player.pile.push(...skipped.reverse());
    return taken;
  }

  draw(player, count) {
    const drawn = this.take(player, count);
    player.hand.push(...drawn);
    return drawn.length;
  }

  canPlay(index) {
    return this.phase === "battle" && Number.isInteger(index) &&
      KelpContent.cards[this.active.hand[index]]?.cost <= this.energy;
  }

  play(index) {
    if (!this.canPlay(index)) return;
    const player = this.active;
    const [id] = player.hand.splice(index, 1);
    const card = KelpContent.cards[id];
    this.energy -= card.cost;
    this.playedThisTurn.add(id);
    const hit = (card.hit || 0) + (card.type === "Munch" ? this.boost : 0);
    this.resolve(card.name, hit, card.heal || 0);
    if (card.boost) {
      this.boost += card.boost;
      this.message += ` The crew’s remaining Munch cards deal +${this.boost} damage this round.`;
    }
    if (card.draw) {
      let drawn = 0;
      for (const ally of this.players) drawn += this.draw(ally, card.draw);
      this.message += drawn ? ` The crew drew ${drawn} bonus ${drawn === 1 ? "card" : "cards"}.` : " No new moves to draw.";
    }
    player.discard.push(id);
    this.finishMove();
  }

  resolve(name, hit, heal) {
    const restored = Math.min(20 - this.health, heal);
    this.health += restored;
    this.threat = Math.max(0, this.threat - hit);
    const effects = [];
    if (hit) effects.push(`−${hit} threat`);
    if (heal) effects.push(restored ? `+${restored} Forest Health` : "forest already at full health");
    this.message = `${KelpContent.guardians[this.active.id].name} used ${name}.`;
    if (effects.length) this.message += " " + effects.join(", ") + ".";
  }

  special() {
    if (!this.canUseSpecial) return;
    const p = this.active;
    this.energy -= KelpGame.specialCost;
    p.used = true;
    if (p.id === "robot") {
      this.scanCards = this.take(p, 3);
      this.phase = "scan";
      return;
    }
    this.resolve(KelpContent.guardians[p.id].ability, p.id === "otter" ? 3 : 0, p.id === "farmer" ? 3 : 0);
    this.finishMove();
  }

  scan(index) {
    if (this.phase !== "scan" || !Number.isInteger(index) || !this.scanCards[index]) return;
    const [id] = this.scanCards.splice(index, 1);
    this.active.hand.push(id);
    this.active.pile.push(...this.scanCards.reverse());
    this.scanCards = [];
    this.message = "Ocean Robot scanned the reef and drew " + KelpContent.cards[id].name + ".";
    this.phase = "battle";
    this.finishMove();
  }

  finishMove() {
    if (!this.threat) {
      this.phase = this.stop === 4 ? "won" : "reward";
      this.seat = 0;
      return;
    }
    if (this.energy === 0) this.endTurn();
  }

  endTurn() {
    if (this.phase !== "battle") return;
    if (this.energy > 0) this.message = `${KelpContent.guardians[this.active.id].name} ended their turn.`;
    this.playedThisTurn.clear();
    if (this.seat + 1 < this.players.length) {
      this.seat++;
      this.energy = KelpGame.maxEnergy;
      return;
    }
    const incoming = this.incoming;
    this.health = Math.max(0, this.health - incoming);
    this.message += ` ${this.place.threat} dealt ${incoming} to the forest.`;
    if (this.fieldFind === "shield") {
      this.fieldFind = "spent";
      this.message += " The air pearl absorbed 1 damage.";
    }
    if (!this.health) {
      this.phase = "lost";
      return;
    }
    for (const p of this.players) this.draw(p, 3 - p.hand.length);
    this.round++;
    this.seat = 0;
    this.boost = 0;
    this.energy = KelpGame.maxEnergy;
  }

  reward(index) {
    if (this.phase !== "reward" || ![0, 1].includes(index)) return;
    const choices = this.active.rewards.splice(0, 2);
    this.active.deck.push(choices[index]);
    if (++this.seat < this.players.length) return;
    this.seat = 0;
    this.beginTravel(this.stop + 1);
  }

  decide(index) {
    if (this.phase !== "dilemma" || !Number.isInteger(index) || !this.dilemma.options[index]) return;
    const [choice, key] = this.dilemma.options[index];
    this.modifier = KelpContent.modifiers[key];
    this.beginTravel(this.stop + 1, choice + ". " + this.modifier.text);
  }

  beginTravel(destination, note = "") {
    this.destination = destination;
    this.message = note;
    this.lineIndex = 0;
    this.phase = "travel";
  }

  advance() {
    if (this.phase !== "travel") return;
    if (this.lineIndex + 1 < this.crossings[this.destination].length) {
      this.lineIndex++;
      return;
    }
    this.stop = this.destination;
    if (this.stop === 2) this.phase = "dilemma";
    else this.beginFight();
  }

  retry() {
    if (this.phase !== "lost") return;
    this.health = this.checkpointHealth;
    this.beginFight();
  }

  retreat() {
    if (this.phase !== "lost" || this.stop === 4) return;
    this.health = 8;
    this.beginTravel(this.stop + 1, "Your crew sheltered the sprout. Continue with 8 Forest Health and forfeit this reward.");
  }
}
