// Card and encounter values follow the team's printable set.
const KelpContent = (() => {
  const cards = {};
  function card(id, name, type, cost, effect, fact) {
    cards[id] = { id, name, type, cost, ...effect, fact };
  }
  card("crunch", "Crunch", "Munch", 2, { hit: 4 }, "Sea otters eat sea urchins, which graze on kelp.");
  card("snack", "Snack", "Munch", 1, { hit: 2 }, "An otter needs to eat frequently to stay warm.");
  card("float", "Float", "Grow", 1, { heal: 1 }, "Otters float on their backs to rest and eat.");
  card("pups", "Pup Pile-On", "Team", 1, { boost: 1 }, "A mother otter can wrap her pup in kelp while she dives.");
  card("fur", "Thick Fur", "Grow", 1, { heal: 3 }, "Air trapped in an otter’s dense fur helps insulate it.");
  card("tool", "Tool Use", "Munch", 2, { hit: 5 }, "Otters can use rocks to crack open hard shells.");
  card("feast", "Urchin Feast", "Munch", 3, { hit: 6 }, "By eating urchins, otters help protect kelp from overgrazing.");
  card("raft", "Otter Raft", "Team", 1, { draw: 1 }, "A group of resting sea otters is called a raft.");
  card("keeper", "Keystone Keeper", "Grow", 2, { heal: 4 }, "Otters can influence an entire kelp forest through what they eat.");
  card("rapid", "Rapid Growth", "Grow", 2, { heal: 4 }, "Giant kelp grows quickly when light and nutrients are plentiful.");
  card("seed", "Seedling", "Grow", 1, { heal: 2 }, "Kelp releases tiny spores as part of its life cycle.");
  card("mussel", "Mussel Helper", "Munch", 1, { hit: 2 }, "Mussels and kelp can grow on the same ocean farm.");
  card("canopy", "Kelp Canopy", "Grow", 3, { heal: 5 }, "A kelp canopy shelters young fish.");
  card("harvest", "Kelp Harvest", "Team", 2, { heal: 2, draw: 1 }, "Kelp is harvested for food and other products.");
  card("filter", "Mussel Filter", "Team", 2, { heal: 2, hit: 2 }, "Mussels filter particles from the water as they feed.");
  card("cleanup", "Urchin Cleanup", "Munch", 2, { hit: 4 }, "Divers can remove urchins to give kelp room to regrow.");
  card("holdfast", "Holdfast", "Grow", 1, { heal: 3 }, "A holdfast anchors kelp to the rocky seafloor.");
  card("plastic", "Kelp Bioplastic", "Grow", 2, { heal: 4 }, "Researchers are exploring seaweed as a material for packaging.");
  card("bot", "Clean-Up Bot", "Munch", 2, { hit: 3 }, "Underwater robots can reach places that are hard for divers to visit.");
  card("carbon", "Carbon Capture", "Grow", 1, { heal: 3 }, "Kelp uses carbon dioxide during photosynthesis.");
  card("drone", "Scout Drone", "Munch", 1, { hit: 2 }, "Researchers can survey surface kelp from the air.");
  card("sweep", "Sensor Sweep", "Team", 1, { draw: 1, hit: 1 }, "Underwater cameras help scientists observe kelp forests.");
  card("tracker", "Kelp Tracker", "Grow", 1, { heal: 3 }, "Satellites can track the surface canopy of a kelp forest.");
  card("crew", "Cleanup Crew", "Team", 2, { hit: 2, heal: 2 }, "Divers and robots can work together to survey a reef.");
  card("pollution", "Pollution Filter", "Grow", 2, { heal: 4 }, "Water sensors can help scientists detect pollution.");
  card("sonar", "Sonar Map", "Munch", 2, { hit: 4 }, "Sonar uses sound to map the seafloor.");
  card("data", "Data Share", "Team", 1, { draw: 1 }, "Repeated surveys help scientists see how a forest changes.");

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
    {
      name: "Robots or local divers?",
      radio: "Urchins are eating the kelp near town. I can reach them in deep water, and the local divers know this reef well.",
      otterReply: "So who should clear the urchins? We could send you, hire the divers, or ask you to work together.",
      intro: "Urchins are overgrazing the reef. A robot can reach deep spots quickly. Local divers bring knowledge of these waters.",
      question: "What could the team gain or lose by sending a machine?",
      options: [["Send the robot","rush"],["Hire local divers","careful"],["Pair divers with the robot","draw"]]
    },
    {
      name: "How big should the farm be?",
      radio: "The growers want a bigger kelp farm. If they had more room in the bay, they could grow more food.",
      otterReply: "See the fishing boats coming through? They need room too. How much of the bay should the farm use?",
      intro: "A farm could grow food, but fish and fishers already use this stretch of ocean.",
      question: "Who else needs space on this coast?",
      options: [["Build a small farm","shield"],["Build a large farm","rush"],["Ask the community first","draw"]]
    },
    {
      name: "Food or restoration?",
      radio: "The kelp near the dock is ready to harvest. The growers could cut it today and feed people in town.",
      otterReply: "Look at the little fish hiding in that kelp. How much should the growers cut, and how much should they leave for shelter?",
      intro: "A kelp crop is ready. It could feed people today or shelter young fish as the forest recovers.",
      question: "Who benefits from each choice?",
      options: [["Harvest for food","draw"],["Leave the kelp growing","weaken"],["Harvest a portion","careful"]]
    },
    {
      name: "Who chooses the planting site?",
      radio: "The scientists found a spot where new kelp could grow. They’d like to start planting there.",
      otterReply: "That’s where the fishing boats go, too. Who should have a say in picking the spot?",
      intro: "The science team has found a promising spot. Fishers, residents, and a local business also have a stake in the site.",
      question: "Whose voice might be missing?",
      options: [["Ask the scientists","rush"],["Hold a community vote","draw"],["Form a shared council","shield"]]
    },
    {
      name: "Who shares the benefits?",
      radio: "The kelp farm just sold its first crop. The company and people in town both helped grow it.",
      otterReply: "Some of that money could pay for planting more kelp. How should the company and the town share what the farm earned?",
      intro: "The farm has earned its first income. The company and the community both helped it succeed.",
      question: "What makes an outcome feel fair?",
      options: [["Pay the company","rush"],["Invest in the community","shield"],["Share and fund restoration","draw"]]
    }
  ];
  function journeyDialogue(dilemma) {
    return [
      [
        ["farmer", "Meet Pip, the kelp sprout our class grew. We promised the kids we’d plant Pip under the Kelp Barge."],
        ["robot", "I brought my camera so the kids can see Pip’s new home. Otter, can you carry Pip there?"],
        ["otter", "Yep! Pip’s yellow loop fits over my paw. Those purple urchins ahead are eating the kelp. Let’s clear a path."]
      ],
      [
        ["otter", "The water feels warm on my paws. Farmer, is that why the kelp here is drooping?"],
        ["farmer", "Yes. This heatwave makes it hard for kelp to grow. Robot, can you find cooler water for Pip?"],
        ["robot", "It’s cooler along these rocks. Bring Pip this way, Otter. We can help the kelp as we head toward the harbor."]
      ],
      [
        ["farmer", "There’s the harbor. The people on the dock asked for our help. What do they need to decide, Robot?"],
        ["robot", dilemma.radio],
        ["otter", dilemma.otterReply]
      ],
      [
        ["otter", "We’re in Runoff Bay now. I can barely see my paws! Farmer, why is the water so cloudy?"],
        ["farmer", "Rain washed mud off the land and into the bay. That’s runoff. The muddy water blocks the sunlight kelp needs to grow."],
        ["robot", "I’ll turn on my lamp so we can see each other. Let’s get Pip across the bay to clear water."]
      ],
      [
        ["robot", "There’s the Kelp Barge! That wooden frame under the boat is the trellis where Pip will grow."],
        ["otter", "Those urchins have eaten nearly all the kelp under the barge. Let’s clear them away before Pip becomes lunch!"],
        ["farmer", "Once it’s safe, I’ll tie Pip’s yellow loop to the frame. Get your camera ready, Robot. The class is waiting for that photo!"]
      ]
    ];
  }
  return { cards, guardians, stops, modifiers, dilemmas, journeyDialogue };
})();
