# Kelp Guardians

Kelp Guardians is a cooperative card game for **1–3 players on one computer**. Your class has raised a kelp sprout named Pip and wants a photo of it planted at the Kelp Barge. Guide Pip through five stops, from the urchins in the Shallows to the polluted waters of Runoff Bay. Everyone shares **20 Forest Health**. Defeat the Urchin Barren at the barge while the forest is still standing to win.

## Run the game

1. On the GitHub repository page, select **Code → Download ZIP** and extract the whole ZIP. If you already cloned the repository, open your checkout folder.
2. Open the folder containing `index.html` and `assets`. Double-click **index.html** to launch the game in a desktop browser. Keep the folder contents together so the browser can load the cards, characters, and scenery.
3. Pick one Guardian per player and select **Begin journey**. Choose just one for solo play. Use **Next** to hear each line of the opening scene, then select **Enter The Shallows** to start the first fight.

The game runs directly from the folder and works offline. A desktop browser with JavaScript enabled is all you need. Progress lasts for the current session, so reloading or closing the tab starts a fresh journey.

## Play a turn

Everyone can see the active Guardian’s hand and discuss what to do. Pass the computer when the Guardian changes, or let one person click for the group. The **Sea Otter** specializes in reducing threats, the **Kelp Farmer** restores Forest Health, and the **Ocean Robot** can do both.

- **Spend up to 3 energy.** Each card shows its cost. Munch cards reduce the threat, Grow cards heal the forest, and Team cards help the crew. Order matters. If the Otter earns **Pup Pile-On**, play it for 1 energy before **Crunch** for 2 energy to deal 5 damage.
- **Use a special or reef find.** Each Guardian’s special costs 1 energy and can be used once per fight. The crew also gets one free reef find per fight. Catch the air pearl to block 1 damage from the next attack, or open the tide shell when available to draw a new move.
- **Pass the turn.** Spending your last energy passes automatically. Select **End turn** to pass early. After the last Guardian’s turn, a surviving threat attacks the forest and hands refill to three distinct moves. Reduce the threat to zero to clear the fight immediately.

After each nonfinal victory, each Guardian chooses a reward card for their deck. At the harbor, the crew’s decision changes the next encounter. If Forest Health reaches zero, retry the fight or restart the journey. Before the final fight, you can also continue with 8 Forest Health and give up that stop’s reward.

## Controls

Click any card or button, or use **Tab** and **Enter**. During battle, **1–9** plays the card in that position, **S** uses your Guardian’s special, and **E** ends your turn. Select **How to play** for an in-game reminder or **Fullscreen** when sharing a projector. Animations respect the device’s reduced-motion setting.

For the encounter design and offline tech stack, see the [game plan](GAME_PLAN.md).
