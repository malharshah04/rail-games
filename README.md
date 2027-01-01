# Rail Games

Four train games behind one entry page. Drive the wooden toy train to a station, and play that game in your browser.

**Play online: https://malharshah04.github.io/rail-games/**

![The entry page, a wooden toy railway](assets/home.jpg)

| Game | What you do | Opens |
| --- | --- | --- |
| **Bharat Rail Simulator** | Drive Indian electric engines in 3D | `play/bharat-rail/` |
| **Train Traffic Control** | Run the signals and crossovers of a Mumbai station | `train traffic/assets/` |
| **reSL (ShortLine)** | Lay track and send out trains in a rebuilt 1992 DOS game | `play/resl/` |
| **Orbital Rail** | Lay rails between planets and deliver freight | `orbital-rail/` |

The repository also has the source of **Radhe Bharat Rail Simulator**, a Windows game made with Godot and C#. It can't run in a browser, so it is not one of the four. See [how to open it](#radhe-bharat-rail-simulator-godot).

| Train Traffic Control | Orbital Rail |
| --- | --- |
| ![A station drawn as a signal cabin's control panel](assets/train-traffic.jpg) | ![Planets joined by rails](assets/orbital-rail.jpg) |

## Features

- **Entry page.** Press a station, use the arrow keys, or drag the train along its track. Press the engine for its whistle.
- **Train Traffic Control.** Three stations drawn as a signal cabin's control panel: easy, normal and hard. Lit slots show which crossovers are set. Works with the mouse, touch and keyboard.
- **Orbital Rail.** Six sectors. Rail is limited, so you choose where a second line is worth it, and use signals and planets to hold trains back. Finished sectors stay open, and it works without the internet once loaded.

## How the pages connect

```mermaid
flowchart LR
    Home["index.html<br/>entry page"]
    Home --> Bharat["play/bharat-rail/"]
    Home --> TMenu["train traffic/assets/<br/>index.html"]
    Home --> Resl["play/resl/"]
    Home --> Orbital["orbital-rail/"]
    TMenu --> Easy["easy.html"]
    TMenu --> Normal["nor1.html"]
    TMenu --> Hard["ver57.html"]
```

Each game's first screen has an **All rail games** link back to the entry page.

## How the games are built

```mermaid
flowchart LR
    subgraph Source
        A["bharat-rail-simulator-main/web<br/>React + Three.js"]
        B["reSL-main<br/>C++20 + SDL2"]
        C["train traffic/assets<br/>HTML + JavaScript"]
        D["orbital-rail<br/>HTML + Canvas"]
    end
    A -- "npm run build (Vite)" --> P1["play/bharat-rail"]
    B -- "Emscripten" --> P2["play/resl (WebAssembly)"]
    P1 --> Web["Web server<br/>or GitHub Pages"]
    P2 --> Web
    C --> Web
    D --> Web
```

The built versions are committed in `play/`, so you don't have to build anything to play.

## Before you run it

- **Start it through the small web server below.** Two of the games don't load if you open `index.html` from the folder.
- **No database and no account.** Scores stay in your browser.
- **Sharing a copy?** Bharat Rail Simulator and reSL are based on open-source games. Keep the [credits](#credits), and include the MIT and GPL-3.0 licence texts with their code.

## Start the project

You need a modern browser and [Python 3](https://www.python.org/downloads/), which is only used as a small web server.

```bash
git clone https://github.com/malharshah04/rail-games.git
cd rail-games
python -m http.server 8000
```

Then open http://localhost:8000. On Windows you can double-click `start.bat` instead, which does the same and opens the page.

Opening `index.html` directly from the folder isn't enough: browsers block Bharat Rail Simulator and reSL from loading their files that way.

### Database

None of the games uses a database or an account. Scores, settings and saved games stay in your own browser.

## Controls

| Game | Controls |
| --- | --- |
| Entry page | Arrow keys, or drag the train |
| Bharat Rail Simulator | `X` release brake, `Space` brake, `W`/`S` power up/down, `H` horn, `C` or `1`–`6` camera, `Esc` menu |
| Train Traffic Control | Press signals and crossovers. `Tab` and `Enter` work too, and `P` pauses |
| reSL | `Space` switches between build and run. Left click picks track or toggles a signal. Right click builds track or calls a train. Long press works as right click on touch screens |
| Orbital Rail | Drag between planets to lay rail, **Send trains**, then press signals and planets. Keys: `1` `2` lays rail between planets 1 and 2, `1` `Shift+2` changes its signal, `H` `1` holds planet 1, `Space` pauses |

## Libraries and tools

| Game | Language | Libraries and tools |
| --- | --- | --- |
| Entry page | HTML, CSS, JavaScript | none |
| Bharat Rail Simulator | JavaScript | React 19, React Three Fiber, Three.js, Vite (listed in [`package.json`](bharat-rail-simulator-main/web/package.json)) |
| Train Traffic Control | HTML, JavaScript | none |
| reSL | C++20 | SDL2, SDL2_image, CMake, Emscripten |
| Orbital Rail | HTML, JavaScript | none (Canvas, and a service worker for offline play) |
| Radhe Bharat Rail Simulator | C# | Godot 4.7 .NET, Jolt Physics |

There is no `requirements.txt`, because no game needs Python packages. reSL has optional Python scripts that regenerate its graphics; they use `numpy` and `pillow`.

## Change and rebuild a game

The entry page, Train Traffic Control and Orbital Rail have no build step: edit the files and reload.

| To change | Look in |
| --- | --- |
| The toy railway | `assets/home.js` and `assets/home.css` |
| The look of Train Traffic Control | `train traffic/assets/panel.css` |
| Orbital Rail's sectors, speed and amount of rail | `SECTORS` in `orbital-rail/rules.js` |

Test the rules of Orbital Rail with Node.js 22 or newer:

```bash
node --test orbital-rail/rules.test.js
```

### Bharat Rail Simulator

Needs Node.js 20.19 or newer.

```bash
cd bharat-rail-simulator-main/web
npm install
npm run dev      # develop at http://localhost:5173
npm test         # run the unit tests
npm run build    # writes to play/bharat-rail
```

### reSL

Needs CMake and [Emscripten](https://emscripten.org/docs/getting_started/downloads.html) (built here with 4.0.10).

```bash
cd reSL-main
mkdir -p build && cd build
emcmake cmake -DCMAKE_BUILD_TYPE=Release ..
cmake --build . -j4
cp resl.js resl.wasm ../../play/resl/
```

The [reSL README](reSL-main/README.md) has the Windows, macOS, Linux, Android and iOS builds.

### Radhe Bharat Rail Simulator (Godot)

1. Install [Godot 4.7 .NET](https://godotengine.org/download) and the .NET SDK it asks for.
2. In Godot choose **Import** and select `Radhe-Bharat-Rail-Simulator-main/project.godot`.
3. Press **F5** to run it.

It is an alpha. Its own [README](Radhe-Bharat-Rail-Simulator-main/README.md) says the **Play** button doesn't start the game yet.

## Folders

```text
rail-games/
├── index.html                        entry page
├── start.bat                         starts a local server on Windows
├── assets/                           the entry page's code, fonts and pictures
├── play/
│   ├── bharat-rail/                  built game
│   └── resl/                         built game
├── train traffic/assets/             Train Traffic Control
├── orbital-rail/                     Orbital Rail
├── bharat-rail-simulator-main/       source (web and Unity mobile versions)
├── reSL-main/                        source
└── Radhe-Bharat-Rail-Simulator-main/ source
```

## Credits

**Created by [Malhar Shah](https://github.com/malharshah04):** Train Traffic Control, Orbital Rail, the Rail Games entry page, and the changes that make all the games run together in the browser.

The other three come from open-source projects:

| Game | This version | Based on | Licence |
| --- | --- | --- | --- |
| Train Traffic Control | Malhar Shah | Original | |
| Orbital Rail | Malhar Shah | Original | |
| Bharat Rail Simulator | Modified by Malhar Shah | An open-source project | MIT. Models and sounds: [asset credits](bharat-rail-simulator-main/web/docs/ASSET_CREDITS.md) |
| reSL | Modified by Malhar Shah | [konovalov-aleks](https://github.com/konovalov-aleks/reSL); ShortLine by Andrei Snegov, DOKA, 1992 | [GPL-3.0](https://github.com/konovalov-aleks/reSL) |
| Radhe Bharat Rail Simulator | Collected by Malhar Shah | [aayushm1069-sudo](https://github.com/aayushm1069-sudo/Radhe-Bharat-Rail-Simulator) | [MIT](https://github.com/aayushm1069-sudo/Radhe-Bharat-Rail-Simulator) |

Fonts on the entry page, Train Traffic Control and Orbital Rail: Modak, Baloo 2, Barlow Condensed, Shrikhand and Albert Sans, all under the SIL Open Font License.

Changes made to the other games: a link back to the entry page in the browser games, a mouse position fix and a build fix in reSL, and no analytics in Bharat Rail Simulator.

---

<p align="center">Made with love ❤️ by <a href="https://github.com/malharshah04">Malhar Shah</a></p>
