// Card and encounter values follow the team's printable set.
const KelpContent = (() => {
  const cards = {};
  function card(id, name, type, effect, fact) {
    cards[id] = { id, name, type, ...effect, fact };
  }
  card("crunch", "Crunch", "Munch", { hit: 4 }, "Sea otters eat sea urchins, which graze on kelp.");
  card("snack", "Snack", "Munch", { hit: 2 }, "An otter needs to eat frequently to stay warm.");
  card("float", "Float", "Grow", { heal: 1 }, "Otters float on their backs to rest and eat.");
  card("pups", "Pup Pile-On", "Team", { boost: 1 }, "A mother otter can wrap her pup in kelp while she dives.");
  card("fur", "Thick Fur", "Grow", { heal: 3 }, "Air trapped in an otter’s dense fur helps insulate it.");
  card("tool", "Tool Use", "Munch", { hit: 5 }, "Otters can use rocks to crack open hard shells.");
  card("feast", "Urchin Feast", "Munch", { hit: 6 }, "By eating urchins, otters help protect kelp from overgrazing.");
  card("raft", "Otter Raft", "Team", { draw: 1 }, "A group of resting sea otters is called a raft.");
  card("keeper", "Keystone Keeper", "Grow", { heal: 4 }, "Otters can influence an entire kelp forest through what they eat.");
  card("rapid", "Rapid Growth", "Grow", { heal: 4 }, "Giant kelp grows quickly when light and nutrients are plentiful.");
  card("seed", "Seedling", "Grow", { heal: 2 }, "Kelp releases tiny spores as part of its life cycle.");
  card("mussel", "Mussel Helper", "Munch", { hit: 2 }, "Mussels and kelp can grow on the same ocean farm.");
  card("canopy", "Kelp Canopy", "Grow", { heal: 5 }, "A kelp canopy shelters young fish.");
  card("harvest", "Kelp Harvest", "Team", { heal: 2, draw: 1 }, "Kelp is harvested for food and other products.");
  card("filter", "Mussel Filter", "Team", { heal: 2, hit: 2 }, "Mussels filter particles from the water as they feed.");
  card("cleanup", "Urchin Cleanup", "Munch", { hit: 4 }, "Divers can remove urchins to give kelp room to regrow.");
  card("holdfast", "Holdfast", "Grow", { heal: 3 }, "A holdfast anchors kelp to the rocky seafloor.");
  card("plastic", "Kelp Bioplastic", "Grow", { heal: 4 }, "Researchers are exploring seaweed as a material for packaging.");
  card("bot", "Clean-Up Bot", "Munch", { hit: 3 }, "Underwater robots can reach places that are hard for divers to visit.");
  card("carbon", "Carbon Capture", "Grow", { heal: 3 }, "Kelp uses carbon dioxide during photosynthesis.");
  card("drone", "Scout Drone", "Munch", { hit: 2 }, "Researchers can survey surface kelp from the air.");
  card("sweep", "Sensor Sweep", "Team", { draw: 1, hit: 1 }, "Underwater cameras help scientists observe kelp forests.");
  card("tracker", "Kelp Tracker", "Grow", { heal: 3 }, "Satellites can track the surface canopy of a kelp forest.");
  card("crew", "Cleanup Crew", "Team", { hit: 2, heal: 2 }, "Divers and robots can work together to survey a reef.");
  card("pollution", "Pollution Filter", "Grow", { heal: 4 }, "Water sensors can help scientists detect pollution.");
  card("sonar", "Sonar Map", "Munch", { hit: 4 }, "Sonar uses sound to map the seafloor.");
  card("data", "Data Share", "Team", { draw: 1 }, "Repeated surveys help scientists see how a forest changes.");

  const guardians = {
    otter: { name: "Sea Otter", role: "Threat specialist", ability: "Dive!", tip: "Reduce threat by 3.", start: ["crunch","crunch","crunch","snack","snack","float"], rewards: ["pups","fur","tool","feast","raft","keeper"] },
    farmer: { name: "Kelp Farmer", role: "Forest healer", ability: "Replant", tip: "Restore 3 Forest Health.", start: ["rapid","rapid","rapid","seed","seed","mussel"], rewards: ["canopy","harvest","filter","cleanup","holdfast","plastic"] },
    robot: { name: "Ocean Robot", role: "Balanced support", ability: "Scan", tip: "Inspect up to 3 cards and keep one.", start: ["bot","bot","carbon","carbon","drone","drone"], rewards: ["sweep","tracker","crew","pollution","sonar","data"] }
  };
  const stops = [
    { name: "The Shallows", threat: "Purple Sea Urchin", hp: [8,12], attack: 1, intro: "Your classroom sprout has reached the reef. Hungry urchins are grazing a path straight toward it.", fact: "When urchins consume most of a kelp forest, they can leave an urchin barren." },
    { name: "Warm Water", threat: "Marine Heatwave", hp: [10,15], attack: 2, intro: "The current turns warm. Help the forest withstand the heat as you carry the sprout through.", fact: "Kelp forests thrive in cool, nutrient-rich water." },
    { name: "The Dilemma" },
    { name: "Runoff Bay", threat: "Runoff Pollution", hp: [12,18], attack: 2, intro: "A cloudy plume drifts out from shore. Help the sprout reach clear water.", fact: "Cloudy water can block sunlight that kelp needs for photosynthesis." },
    { name: "Kelp Barge", threat: "The Urchin Barren", hp: [20,30], attack: 2, intro: "The trellis is in sight. Clear a path through the barren before its growing pressure overwhelms the forest.", fact: "Restoration teams can remove urchins and plant kelp to help a barren recover." }
  ];
  const modifiers = {
    shield: { attack: -1, text: "Next threat deals 1 less damage." },
    rush: { hp: -3, attack: 1, text: "Next threat has 3 less health and deals 1 more damage." },
    draw: { draw: 1, text: "Each Guardian starts the next fight with one extra card." },
    weaken: { hp: -3, text: "Next threat has 3 less health." },
    careful: { hp: 3, attack: -1, text: "Next threat deals 1 less damage and has 3 more health." }
  };
  const dilemmas = [
    { name: "Robots or local divers?", radio: "The divers say they know these rocks by heart. I can reach the deep spots. Who should tackle the urchins?", intro: "Urchins are overgrazing the reef. A robot can reach deep spots quickly. Local divers bring knowledge of these waters.", question: "What could the team gain or lose by sending a machine?", options: [["Send the robot","rush"],["Hire local divers","careful"],["Pair divers with the robot","draw"]] },
    { name: "How big should the farm be?", radio: "A bigger farm would grow more food. It would also stretch across the channel the fishing boats use. How big should it be?", intro: "A farm could grow food, but fish and fishers already use this stretch of ocean.", question: "Who else needs space on this coast?", options: [["Build a small farm","shield"],["Build a large farm","rush"],["Ask the community first","draw"]] },
    { name: "Food or restoration?", radio: "The harvest crew is ready. So are the young fish sheltering in that kelp. How much should the crew cut?", intro: "A kelp crop is ready. It could feed people today or shelter young fish as the forest recovers.", question: "Who benefits from each choice?", options: [["Harvest for food","draw"],["Leave the kelp growing","weaken"],["Harvest a portion","careful"]] },
    { name: "Who chooses the planting site?", radio: "I found a good planting site. The fishers use it, too. The folks on the dock want to know who gets to choose.", intro: "The science team has found a promising spot. Fishers, residents, and a local business also have a stake in the site.", question: "Whose voice might be missing?", options: [["Ask the scientists","rush"],["Hold a community vote","draw"],["Form a shared council","shield"]] },
    { name: "Who shares the benefits?", radio: "The farm sold its first crop! The growers, the neighbors, and the restoration crew all helped. How should they share the money?", intro: "The farm has earned its first income. The company and the community both helped it succeed.", question: "What makes an outcome feel fair?", options: [["Pay the company","rush"],["Invest in the community","shield"],["Share and fund restoration","draw"]] }
  ];
  function journeyDialogue(dilemma) {
    return [
      [
        ["farmer", "The class named this sprout Pip. They tied a yellow loop to its growing line. See? Just the right size for a rung on the Kelp Barge."],
        ["robot", "Camera ready. I promised the kids a picture of Pip in the ocean. Where should I point it?"],
        ["otter", "Save the picture for planting day! I’ll slip the loop over my paw. See those purple urchins grazing by the gate? We’ll have to get Pip past them first."]
      ],
      [
        ["otter", "Pip’s loop is still snug on my paw. But my whiskers usually go cold at this bend. Did we swim into somebody’s bath?"],
        ["robot", "My thermometer agrees with your whiskers. There’s a cooler current along the rocks. It runs toward that bell you can hear."],
        ["farmer", "Look at the drooping blades out in the warm patch. Kelp needs cool water. Keep Pip close to the rocks while we help the forest through the heat."]
      ],
      [
        ["farmer", "There’s our bell, swinging from the harbor dock! The neighbors are waving us over. They’ve got a decision to make."],
        ["robot", dilemma.radio],
        ["otter", "I’ll hold Pip here by the piling while we listen. Those folks cross the bay every day. I’d like to hear what they think."]
      ],
      [
        ["otter", "The neighbors said to follow this old mooring rope across the bay. Good thing I’ve got a spare paw. I can barely see Pip in here."],
        ["farmer", "See that brown cloud coming from shore? That’s runoff. If we lose the light, so does Pip."],
        ["robot", "Switching on my lamp. Follow the rope with me. When we see its shadow on the sand again, we’ll know we’re out of the cloud."]
      ],
      [
        ["robot", "There’s the rope’s shadow! And look where the rope ends. That’s the barge overhead. Can you hear that scraping underneath it?"],
        ["otter", "I know that scrape. Urchins! They’ve grazed this patch bare, and more are creeping toward the trellis."],
        ["farmer", "There’s the empty rung. Otter, when we’ve opened a gap in those urchins, pass me Pip’s yellow loop. Robot, get that camera ready."]
      ]
    ];
  }
  return { cards, guardians, stops, modifiers, dilemmas, journeyDialogue };
})();
