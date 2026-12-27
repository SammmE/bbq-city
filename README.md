# BBQ City

A first-person multiplayer browser game. Plain JavaScript and [three.js](https://threejs.org), no engine.

For Docker and Azure deployment, see [docs/azure.md](docs/azure.md).

The current Azure deployment is [live here](https://bbq-city.livelyocean-3e738a14.westus2.azurecontainerapps.io/). Its signaling works, but it currently uses STUN only; configure TURN as described in the deployment guide for reliable multiplayer across restrictive networks.

- `game/` is the whole game. This is what you edit.
- `website/` turns it into one `index.html` that you can host anywhere.

## Run it

You need [Node.js](https://nodejs.org) 20 or newer. In a terminal:

    cd website
    npm install
    npm run play

Open the address it prints. Edit a file in `game/`, refresh, and your change is there. This way of running it is solo only. Opening `game/index.html` by double-clicking doesn't work, because browsers block it.

## Build the website version

    cd website
    npm run build

This makes `build/index.html`, one file with multiplayer. Drag the `build` folder onto https://app.netlify.com/drop to put it online.

If you change certain text in `game/game.js` or `game/index.html` that the build swaps out, the build stops and tells you which line it couldn't find.

## Where things are

| File | What's in it |
| --- | --- |
| `game.js` | The main loop: controls, camera, HUD, saving, and everything wired together |
| `data.js` | Items, prices, effects and shops. The easiest place to start changing stuff |
| `kit.js` | Drawing helpers (`box`, `ball`, `cyl`, `sign`) and colors |
| `world.js`, `south.js`, `north.js` | The city and its buildings |
| `interiors.js`, `places.js`, `stores.js` | The insides of buildings |
| `net.js` | Multiplayer |
| `fx.js` | Sounds and screen effects |
| `combat.js`, `beat.js` | Fighting, guns, and the Beat Yah Dale store |
| `dims.js`, `dread.js` | The dimensions and what lives in them |
| `beefsim.js`, `beef.js` | Beef Royale. The rules and card stats are in `beefsim.js` |
| `pets.js`, `squish.js` | Pets and squishies |
| `phone.js` | The phone and its apps |
| `crime.js`, `jail.js`, `rob.js` | Farms, dirty money, jail and robbing houses |
| `cars.js`, `car.js`, `lot.js`, `race.js` | Cars, the dealership and the raceway |
| `space.js`, `rocket.js` | The rocket and the station |
| `settings.js` | Settings and keybinds |

The rest are named after what they do (`church.js`, `library.js`, `movies.js` and so on).

## Multiplayer

`net.js` expects a "room" that shares each player's state. On claude.ai the page provides one. On the website, `website/web.js` provides it with PeerJS, which connects browsers directly. Very strict wifi can block that.

One player's browser runs the shared stuff (zombies, events). If they leave, someone else's takes over.
