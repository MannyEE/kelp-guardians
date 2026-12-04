// Each beat positions the acting Guardian relative to its destination. Vertical
// offsets use body lengths so a dive reads the same on a phone and a projector.
const MoveAnimations = (() => {
  const beat = (reach = 0, lift = 0, tilt = 0) => ({reach, lift, tilt});
  const burst = (shape, at, count = 5) => ({shape, from: at, to: at, pattern: "burst", count});
  const carry = (shape, from, to, count = 1) => ({shape, from, to, pattern: "carry", count});
  const reveal = (shape, at, count = 1) => ({shape, from: at, to: at, pattern: "reveal", count});
  function move(pose, target, anticipation, contact, followThrough, ...props) {
    return {pose, target, beats: [beat(), anticipation, contact, followThrough, beat()], props};
  }

  // Actor movement, contact pose and effects are keyed by the printed card ID.
  const actions = {
    crunch: move("bite", "enemy", beat(-.07,.04,7), beat(.94,0,-5), beat(.74,.04,4),
      reveal("bite-mark","enemy"), burst("chip","enemy")),
    snack: move("bite","enemy",beat(.2,.09,-4),beat(.68,0,5),beat(.45,.08,-8),
      carry("mussel","enemy","contact"), burst("crumb","contact",3)),
    float: move("belly","home",beat(0,.13,-6),beat(0,.29,-9),beat(0,.26,-4),
      reveal("ripple","contact",2), burst("bubble","contact",4)),
    pups: move("swim","enemy",beat(-.04,.04,3),beat(.35,.12,-8),beat(.48,-.02,7),
      carry("pup","home","contact",3), burst("spark","contact")),
    fur: move("belly","home",beat(0,.04,-13),beat(0,.12,12),beat(0,.09,-9),
      burst("bubble","contact",9)),
    tool: move("hammer","enemy",beat(.12,.12,-15),beat(.57,-.04,17),beat(.51,.09,-10),
      reveal("crack","contact"), burst("chip","contact",6)),
    feast: move("bite","enemy",beat(.36,.13,-8),beat(.89,-.02,8),beat(.83,.09,-8),
      carry("urchin","enemy","contact",3), burst("crumb","contact",8)),
    raft: move("belly","home",beat(0,.09,3),beat(0,.18,-4),beat(0,.15,2),
      carry("companion","left","contact",2), reveal("ripple","contact",3)),
    keeper: move("swim","sprout",beat(.18,.14,-14),beat(.78,.21,-7),beat(.83,.09,7),
      reveal("frond","sprout",3), carry("fish","sprout","home",3)),
    dive: move("swim","enemy",beat(.17,-.28,29),beat(.92,.08,-24),beat(.72,.22,-10),
      carry("bubble","home","enemy",6), reveal("splash","enemy")),

    rapid: move("plant","sprout",beat(.24,.06,-6),beat(.84,.03,11),beat(.70,.22,-12),
      reveal("frond","sprout",5)),
    seed: move("plant","sprout",beat(.18,.04,3),beat(.61,.09,17),beat(.54,.04,8),
      carry("seed","contact","sprout"), reveal("shoot","sprout")),
    mussel: move("net","enemy",beat(-.04,.04,-12),beat(.41,.02,9),beat(.30,.05,-5),
      carry("mussel","contact","enemy"), burst("splash","enemy",3)),
    canopy: move("plant","sprout",beat(.21,.02,11),beat(.66,.30,-16),beat(.77,.32,-7),
      reveal("canopy","sprout",5)),
    harvest: move("basket","sprout",beat(.23,-.06,15),beat(.77,.03,5),beat(.47,.17,-14),
      carry("leaf","sprout","contact",4), carry("card","sprout","hand")),
    filter: move("net","sprout",beat(.18,.10,-12),beat(.73,.03,12),beat(.54,.08,-6),
      reveal("mussel","sprout",3), carry("silt","enemy","sprout",6)),
    cleanup: move("net","enemy",beat(.19,.13,-9),beat(.89,-.04,12),beat(.53,.16,-16),
      carry("urchin","enemy","home"), burst("bubble","enemy",4)),
    holdfast: move("plant","sprout",beat(.27,.06,7),beat(.90,-.05,14),beat(.89,-.04,9),
      reveal("roots","sprout"), reveal("rock","sprout",3)),
    plastic: move("basket","sprout",beat(.08,.06,-7),beat(.58,.13,6),beat(.64,.02,11),
      carry("leaf","home","contact",3), carry("wrap","contact","sprout")),
    replant: move("plant","sprout",beat(.27,.16,-8),beat(.83,-.04,17),beat(.81,.01,10),
      carry("shoot","home","sprout"), burst("seed","sprout",4)),

    bot: move("intake","enemy",beat(.14,.08,-8),beat(.78,0,6),beat(.60,.04,-4),
      carry("scrap","enemy","contact",5)),
    carbon: move("intake","sprout",beat(.1,.05,2),beat(.57,.12,-5),beat(.55,.07,4),
      carry("carbon","sprout","contact",6), reveal("leaf","sprout")),
    drone: move("launch","enemy",beat(0,.08,-10),beat(.12,.11,-8),beat(.06,.02,5),
      carry("drone","home","enemy"), reveal("reticle","enemy")),
    sweep: move("dish","enemy",beat(.08,-.04,17),beat(.27,.13,-17),beat(.32,.19,-8),
      carry("fan","home","enemy"), carry("packet","enemy","hand",2)),
    tracker: move("dish","sprout",beat(.10,.12,-15),beat(.44,.26,15),beat(.60,.16,20),
      reveal("reticle","sprout"), reveal("beacon","sprout",3)),
    crew: move("launch","enemy",beat(.08,.05,-4),beat(.35,.02,6),beat(.29,.10,-7),
      carry("helper","home","enemy"), carry("helper","home","sprout"), burst("bubble","sprout",3)),
    pollution: move("intake","sprout",beat(.18,-.03,9),beat(.79,.02,8),beat(.65,.14,-9),
      carry("silt","sprout","contact",7), burst("bubble","sprout",5)),
    sonar: move("dish","enemy",beat(-.03,.03,-8),beat(.16,.07,2),beat(.10,.05,-3),
      carry("sonar","home","enemy",3)),
    data: move("launch","home",beat(0,.09,-12),beat(0,.21,-5),beat(0,.13,6),
      carry("packet","contact","hand",5), reveal("signal","contact",2)),
    scan: move("dish","home",beat(0,.03,15),beat(0,.12,-15),beat(0,.08,8),
      reveal("radar","contact",2), reveal("card","hand",3)),
    keepScan: move("launch","home",beat(0,-.04,11),beat(0,-.09,16),beat(0,.05,-9),
      carry("card","hand","contact"), burst("spark","contact",3))
  };

  const poses = {
    bite: "0% 0%", belly: "50% 0%", hammer: "100% 0%",
    plant: "0% 50%", net: "50% 50%", basket: "100% 50%",
    dish: "0% 100%", intake: "50% 100%", launch: "100% 100%"
  };

  const picture = new Image();
  picture.src = "assets/action-poses.png";

  function center(element, bounds) {
    const box = element.getBoundingClientRect();
    return {x:box.left + box.width/2 - bounds.left, y:box.top + box.height/2 - bounds.top};
  }

  function propFrames(prop, index, points, unit) {
    const start = points[prop.from], end = points[prop.to];
    const spread = (index - (prop.count-1)/2) * unit * .14;
    const angle = (index+.5) * 2 * Math.PI / prop.count;
    const pose = (x,y,scale,rotation=0) =>
      `translate(${x}px,${y}px) translate(-50%,-50%) rotate(${rotation}deg) scale(${scale})`;
    if (prop.pattern === "burst") {
      const x = Math.cos(angle)*unit*.36, y = Math.sin(angle)*unit*.28;
      return [{transform:pose(start.x,start.y,.25),opacity:0},
        {transform:pose(start.x+x*.45,start.y+y*.45,.8),opacity:1,offset:.25},
        {transform:pose(start.x+x,start.y+y,1.05,index*15),opacity:0}];
    }
    if (prop.pattern === "reveal") {
      const x = start.x + spread, y = start.y - Math.abs(spread)*.18;
      return [{transform:pose(x,y+8,.25),opacity:0},
        {transform:pose(x,y,1),opacity:1,offset:.35},
        {transform:pose(x,y-4,1.10),opacity:1,offset:.79},
        {transform:pose(x,y-6,1.17),opacity:0}];
    }
    return [{transform:pose(start.x,start.y+spread,.35),opacity:0},
      {transform:pose(start.x,start.y+spread,.85),opacity:1,offset:.12},
      {transform:pose((start.x+end.x)/2,(start.y+end.y)/2-unit*.12+spread,1.05),opacity:1,offset:.5},
      {transform:pose(end.x,end.y+spread*.6,.9),opacity:1,offset:.89},
      {transform:pose(end.x,end.y+spread*.6,.65),opacity:0}];
  }

  async function play(id, field, onContact) {
    const action = actions[id];
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onContact();
      return;
    }
    const swimmer = field.querySelector(".swimmer");
    const sprite = swimmer.querySelector(".sprite");
    const bounds = field.getBoundingClientRect();
    const unit = swimmer.offsetWidth;
    const home = center(swimmer, bounds);
    const enemy = center(field.querySelector(".field-threat"), bounds);
    const sprout = center(field.querySelector(".sprout-bed"), bounds);
    enemy.x -= unit*.26;
    sprout.x -= unit*.10;
    const points = {home, enemy, sprout, left:{x:home.x*.40,y:home.y},
      hand:{x:home.x + unit*.50,y:bounds.height - 22}};
    const target = points[action.target];
    const position = step => ({
      x:(target.x-home.x)*step.reach,
      y:(target.y-home.y)*step.reach - unit*step.lift
    });
    const impact = position(action.beats[2]);
    points.contact = {x:home.x + impact.x + unit*.25,y:home.y + impact.y};
    const frames = action.beats.map(step => {
      const {x,y} = position(step);
      return {transform:`translate(${x}px,${y}px) rotate(${step.tilt}deg)`,easing:"ease-in-out"};
    });
    const windup = id === "float" ? 480 : 370;
    const recovery = id === "float" ? 620 : 360;
    const effects = document.createElement("div");
    effects.className = "action-effects";
    effects.setAttribute("aria-hidden","true");
    field.append(effects);
    field.dataset.move = id;
    if (poses[action.pose]) {
      sprite.classList.add("acting");
      sprite.style.backgroundPosition = poses[action.pose];
    }
    const pending = [];
    try {
      for (const prop of action.props) {
        for (let i=0; i<prop.count; i++) {
          const item = document.createElement("i");
          item.className = "action-prop prop-" + prop.shape;
          effects.append(item);
          const stagger = i*22;
          const delay = prop.pattern === "carry" ? stagger : windup - 65 + stagger;
          const duration = prop.pattern === "carry" ? windup+110 : recovery;
          pending.push(item.animate(propFrames(prop,i,points,unit),{duration,delay,fill:"both"}).finished);
        }
      }
      await swimmer.animate(frames.slice(0,3),{duration:windup}).finished;
      onContact();
      pending.push(swimmer.animate(frames.slice(2),{duration:recovery}).finished);
      await Promise.all(pending);
    } finally {
      effects.remove();
      delete field.dataset.move;
      sprite.classList.remove("acting");
      sprite.style.removeProperty("background-position");
    }
  }
  return { play };
})();
