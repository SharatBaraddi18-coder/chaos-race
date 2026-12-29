# Chaos Race (prototype 0.1)
Needs Node 18+. Run: `npm install`, `npm start`, open http://localhost:3000
Friends on the same Wi-Fi use http://YOUR-IP:3000. For internet play, deploy to a Node host with HTTPS/WebSockets.
`npm test`: bots race all maps; two clients create, join and start a room.

Not done: Unity build, climbing, gravity flipping (low gravity only), survival/team modes, 50-level campaign, 20 characters,
achievements, XP, daily challenges, matchmaking screen, music, detailed art and animation, reconnection.
Movement is simulated on each client; the server only checks speed, checkpoint order and finish. Not cheat-proof.
Not tested in a browser, on mobile, or with Poki. The Poki SDK script and init/loading/ad calls are NOT integrated.

## 0.2
New characters and animation, sky, clouds, water/lava, scenery, particles, generated music, high/low graphics, hats, menu showcase, rematch. Fixed: multiplayer results were replaced by the lobby at once.

## 0.3 campaign
50 levels in 10 worlds, generated from per-world rules in public/shared.js. Worlds are recolours of three scenery sets. Stars: 1st = 3, 2nd = 2, otherwise 1.

## 0.4
Five modes x 100 levels (tune C.MODES in public/shared.js). `npm test` sends one bot through all 500.

## 0.6
Endless levels (length tops out at 1500 m, speed and difficulty also plateau). Add characters in ROSTER (public/chars.js), scenery in STAGES (public/worlds.js).

## 0.7
Per-world hazards (POOL in public/shared.js), knockouts, progress saved per world, online rooms use the chosen world.

## 0.8
Rival counts by level (C.RIVALS in public/shared.js). New: crushers, saw blades, floor spikes, cannonballs, fake floor panels, conveyors. Knockout messages and bursts.
