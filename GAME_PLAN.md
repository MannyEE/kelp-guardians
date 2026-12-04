# Kelp Guardians game plan

Build a cooperative card game for one laptop and an optional mirrored display. One to three players guide a classroom kelp sprout from the nursery to the Kelp Barge. The first minute should be enough for a visitor to choose Guardians, understand what threatens the sprout, and see one player's card change the next player's decision.

## Stack and delivery

Use HTML, CSS, and plain JavaScript. The release is the repository folder or a ZIP of the same files. After extraction, the player opens `index.html` in a desktop browser. Keep scripts, card data, and art in the folder. Load ordinary deferred script tags in order so the game works from a local file. Browser module loading has additional restrictions on local files. [MDN JavaScript modules guide](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules#troubleshooting)

| Game file | Responsibility |
| --- | --- |
| `index.html`, `styles.css` | Shared screen, card buttons, keyboard focus, and layout at laptop and projector sizes |
| `content.js` | Guardian decks, card effects and facts, encounters, rewards, and dilemmas as editable records |
| `game.js` | Run state, legal moves, round resolution, deck draws, and mission checkpoints |
| `reef.js`, `reef.css` | Location artwork, full-body Guardians, card art, field finds, and turn choreography |
| `move-animations.js`, `move-animations.css` | Card-specific body movements, action poses, and effects timed to impact |
| `ui.js` | Show the current state, accept a player's choice, and describe its result |

Keep the active run in memory. Use the printable cards for individual card effects when drafts differ. For example, the printed Sensor Sweep draws a card for everyone and reduces the threat by one. Use the game outline for turn order and the map. Copy the needed content into the game during development so players can run the downloaded folder independently of the project PDFs.

## One continuous game screen

Load `index.html` once and keep the same document and URL from title to credits. JavaScript controls which scene is active. Starting a mission, choosing a reward, retrying, and restarting are game actions handled inside that document. Offer fullscreen from the title screen for projector play.

Each stop fills the viewport with its own environment. Each fight offers a shared field choice. Catch an air pearl for one point of protection, or open a tide shell for an extra card. A field choice leaves the active Guardian’s move available. The sprout responds to Forest Health, and motion follows the system accessibility setting.

During encounters, keep Forest Health and the route marker at the top, the threat in the center, and the active Guardian's cards along the bottom. When the Otter plays Crunch, the card lifts, the urchin reacts, and its health drops. The next Guardian's hand slides into the same spot while the reef stays in view. Keep the last action readable after the animation ends.

On victory, lay the reward cards over the reef. Once everyone has chosen, move the sprout's marker along the route and fade into the next stretch of water. The group can follow the journey by watching what happens to the sprout.

## What players do

1. Choose one distinct Guardian per player. The Sea Otter specializes in reducing threats, the Kelp Farmer restores Forest Health, and the Ocean Robot can do both. Start with 20 Forest Health, six cards per Guardian, and a three-card hand each.
2. Enter a stop and read a short scene. Keep the threat, its next attack, Forest Health, and the current Guardian visible together. Show the active hand publicly with the action and its numerical effect legible from across the room.
3. Discuss the move and click a card or a once-per-fight ability. Apply it immediately, leave a short result on screen, and highlight the next Guardian. For example, against an eight-health urchin, an Otter playing Crunch leaves four health. The next player can see whether finishing the encounter before the attack is possible. One person can operate the entire game, or players can pass the laptop.
4. After each Guardian acts once, a surviving threat attacks the forest once. Refill hands to three and reshuffle discards as needed. A solo Guardian has two actions before the attack. End the fight immediately when the threat reaches zero.
5. Show the encounter's kelp fact on the result screen. After each ordinary fight, each Guardian chooses one of two reward cards for their deck. Carry Forest Health and earned cards into the next stop.

## The route

| Stop | Scene and decision |
| --- | --- |
| Shallows | Purple sea urchins graze near the sprout. Teach card play and the shared health bar through the first round. |
| Warm Water | A marine heatwave strains the forest. The stronger attack gives recovery cards more value. |
| Dilemma | Present one of the printed dilemmas. The whole group discusses three choices, sees their tradeoffs, and picks one. Carry its effect into Runoff Bay. Start development with robots versus local divers. |
| Runoff Bay | Resolve the group's dilemma modifier where everyone can see it. Face runoff pollution with the decks built so far. |
| Kelp Barge | The Urchin Barren deals more damage each round. Winning plants the sprout on the underwater trellis. |

At zero Forest Health, offer **Retry mission** and **Restart journey**. Retry restores the team's health and decks from entry to that fight, including any dilemma modifier, and deals fresh hands. Restart returns to Guardian selection. After an ordinary defeat the team can also continue with eight Forest Health and forfeit that stop’s reward. The final boss offers retry or restart.

Aim for 10–15 minutes for a group that acts quickly, around 20 minutes with discussion, and up to 30 for an unhurried group. Measure a full run before adjusting the printed health values. If a battle drags, shorten the encounter before adding more mechanics.

## Opening and between-stop dialogue plan

All three Guardians travel with the sprout and speak in every interlude, including solo runs. The Otter notices things through touch, sound, and appetite. The Farmer watches the kelp and the people who depend on it. The Robot makes observations the others can act on. Each press of **Next** reveals one line. The last button enters the destination.

| Crossing | Dialogue in speaking order |
| --- | --- |
| Nursery dock → Shallows | **Farmer** introduces Pip and the yellow planting loop. **Robot** promises the class a picture. **Otter** takes the loop and spots the first urchins. |
| Shallows → Warm Water | **Otter** feels a warm patch where the current usually chills its whiskers. **Robot** finds the cool current that leads toward a harbor bell. **Farmer** points out the drooping kelp and suggests carrying the sprout along the cooler edge. |
| Warm Water → The Dilemma | **Farmer** hears the harbor bell and spots the neighbors waiting on the dock. **Robot** relays their actual question for this run, about divers, farm size, harvest, planting sites, or sharing income. **Otter** asks the crew to hear the neighbors out before choosing. |
| The Dilemma → Runoff Bay | **Otter** follows the mooring rope the neighbors pointed out. **Farmer** explains why the brown plume blocks Pip’s light. **Robot** lights the rope and looks for its shadow on the sand. The crew’s choice and next-fight effect remain visible. |
| Runoff Bay → Kelp Barge | **Robot** follows the rope to the barge and hears scraping beneath it. **Otter** recognizes a carpet of grazing urchins. **Farmer** asks for Pip’s loop. On victory, the crew fastens it to the bottom rung and sends the promised picture back to class. |

## Implementation contract

The game controller owns these scenes: crew selection, battle, robot scan, reward, dilemma, journey between stops, defeat and victory. A card or special move resolves fully before the controller advances the active seat. Finishing a fight takes priority over a counterattack. The interface reads this state and sends actions through buttons or keyboard focus.

Use the printed encounter values and cap Forest Health at 20. Shuffle each Guardian's six rewards once per run and offer them in three pairs. Apply the chosen dilemma modifier to Runoff Bay, including on a retry. After an ordinary defeat, a team may retreat to the next stop with eight Forest Health and forfeit its reward. Test that path alongside retry and restart. Keep discussion time player-controlled.

## Build order for Friday, December 4

The first playable build includes all five stops, three Guardians, all reward cards, five possible dilemmas, and both endings. The solo Farmer trades one Rapid Growth for a second Mussel Helper. Each hand and Scan offer contains distinct moves. Bonus draws skip copies of moves already in hand. Classroom timing and a check on the presentation projector remain pending.

Each session ends with something playable and can serve as a separate coding prompt.

| Session | Work | Completion check |
| --- | --- | --- |
| 1 · Wednesday, Dec 2 | Build the offline entry point, two-player Guardian selection, and the Shallows encounter with the Otter and Robot. Include draw, play, reshuffle, and the enemy response. | Open the file, play as both Guardians, see one enemy attack after a full round, and finish the encounter. A finishing card prevents the attack. |
| 2 · Thursday, first session | Add the Farmer, solo and three-player turns, special abilities, reward choices, and the five-stop route. Wire one dilemma and both endings. | Play from nursery to trellis at the original URL with zero page reloads. Watch the Shallows reward lead into Warm Water with the team's health and decks intact. Verify retry and restart from a loss. |
| 3 · Thursday, second session | Fill in the printed cards and dilemmas, check the facts selected for display against the team's research, and polish the shared screen. Use brief scene text, labeled card types, and visible keyboard focus. | A new player can tell whose turn it is, what a card will do, and what just happened without a presenter explaining the interface. |
| 4 · Thursday evening | Time a full cooperative run, try solo Farmer for slow draws, and check a three-player round. Test the boss, retry, and dilemma effects. Extract a fresh ZIP and open it with Wi-Fi off. | A fast group can reach the ending, the opening works on the demo laptop at presentation size, and the ZIP contains everything needed to play. |
| Friday morning | Open the tested copy on the presentation device and rehearse the Shallows opening. | Show one decision, its visible effect, and the handoff in about a minute. |

If Thursday runs short, keep the complete journey, the shared card battles, one dilemma, rewards, and retry/restart. A smaller reward pool and one good dilemma still make a complete game. Add the remaining content first, then consider continuing after failure or adding another mission-specific decision.

<details>
<summary>Battle artwork and generation prompts</summary>

The built-in image generator produced these local sprite sheets. The game selects individual cells for the field and the cards.

- [actors.png](assets/actors.png) — A precisely aligned four-character 2 by 2 game sprite atlas on genuine alpha transparent background. Each sprite fully inside its centered square cell, equal scale with generous gaps and padding. Isolated FULL BODY sprites, floating in side-view 3/4 perspective. Upper left: endearing streamlined chestnut sea otter swimming horizontally, pale whiskers and webbed paws, face looking RIGHT, muscular tail pointing left. Upper right: brown-skinned kelp farmer in old-fashioned mustard-yellow diving suit and glass diving helmet, green scuba fins, facing RIGHT reaching forward to tend a little frond. Lower left: a small chunky orange working submersible robot, friendly cyan lens eyes, propeller, two articulated claw arms facing RIGHT. Lower right: large violet round purple sea urchin with vivid purple radiating spines and sparkling highlights. Beautiful expressive chunky pixel art with clean dark pixel outlines, limited SNES palette, same world and same pixel scale. No ground, no color background, no shadows on ground, no panels, no text.
- [waters.png](assets/waters.png) — A 16:9 landscape environmental game background atlas, divided into four equal WIDE landscape quadrants, aligned at exact center, every quadrant a complete side-view pixel art game scene, no borders or gaps. Top left: southern California underwater heatwave, intensely golden light shafts and amber water glimmering above wilted kelp, sun in upper right. Top right: At a coastal harbor, ocean surface cross-section, fishing cottages, small harbor boats on a beautiful apricot dusk skyline, water and pier pilings below. Bottom left: very different murky green underwater runoff bay with a storm drain arch cut in the rocky cliff at left, plume of sediment dissipating over sloping sand. Bottom right: dark violet deep reef, clusters of purple sea urchins on barren rocky ledges, imposing underwater timber trellis and shadow of moored kelp barge above, blue bioluminescent specks. Each composition has open central water for actors. Vintage lush chunky 16-bit pixel art backgrounds for an SNES RPG, professionally designed original game world, visible pixels, strong depth with foreground rocks, dappled light. No characters, no UI, no letters.
- [moves.png](assets/moves.png) — A 3 by 3 exactly regular atlas of NINE different illustrated trading card paintings, with no borders, no margins, no text. Each cell is exactly square, fills its tile, all centers align on a grid. High quality distinctive fantasy 16-bit pixel art of California kelp. Top row: (1) a playful sea otter eating a purple urchin in turquoise sunlit water, (2) an otter floating on its back wrapped in a bright kelp frond amid deep green water, (3) a group of sea otter pups huddled in a raft. Middle row: (1) gloved diver's hand holding a shiny blue mussel underwater, (2) vibrant young golden kelp sprout growing upward through rays of sunlight, (3) a brown-skinned kelp farmer in yellow diving suit tending a thriving marine kelp trellis. Bottom row: (1) orange underwater robot claw reaching towards urchins, (2) a cyan glowing carbon sensor inside an orange ROV surrounded by plant life, (3) compact orange submarine firing a blue sonar ring underwater. Render each subject center of its square. Strong visual variety, inked outlines, lush rich colors, chunky pixel highlights, no numbers or graphic elements.

- [action-poses.png](assets/action-poses.png) — Design one square transparent game sprite sheet in a strict 3 by 3 grid. Match the three characters in the reference including exact colors and silhouette. Every sprite fully isolated, centered at its cell center with 12% clear margin in each equal square, equal scale, no borders or labels. All face RIGHT. Pixel art. Row 1: brown sea otter (left) thrusting forward with mouth wide open ready to bite, (middle) peacefully floating ON ITS BACK horizontal with head on right facing up and paws on belly, (right) reclining with both forepaws raising a small rock to crack a shell on its chest. Row 2: same yellow-suited brown-skinned diver (left) kneeling hands down planting a leafy sprout, (middle) extending a hand net outward to collect an urchin, (right) holding a harvest basket filled with kelp. Row 3: same small orange ROV (left) tilting cyan sensor dish out to scan, (middle) aiming an intake nozzle forward to filter water, (right) claw raised releasing a tiny orange scout drone. Full-body, readable silhouettes, no terrain, no scenic backgrounds or text. All nine sprites on genuine transparent alpha.

</details>
