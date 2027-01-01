# 🚆 Rail Games

Four train games behind one entry page. Open the page, pick a game and play it in your browser.

**▶ Play online: https://malharshah04.github.io/rail-games/**

| # | Game | What you do | Opens |
| --- | --- | --- | --- |
| 1 | **Bharat Rail Simulator** | Drive Indian electric locomotives in 3D | `play/bharat-rail/` |
| 2 | **Train Traffic Control** | Control signals and switches at a Mumbai station | `train traffic/assets/` |
| 3 | **reSL (ShortLine)** | Build track and dispatch trains in a rebuilt 1992 DOS game | `play/resl/` |
| 4 | **Orbital Rail** | Route freight between space stations | `orbital-rail/` |

The repository also contains the source of **Radhe Bharat Rail Simulator**, a Windows game made with Godot and C#. It can't run in a browser, so it is not one of the four. See [how to open it](#radhe-bharat-rail-simulator-godot).

![Bharat Rail Simulator](assets/bharat-rail.jpg)

## How the pages connect

```mermaid
flowchart LR
    Home["index.html<br/>entry page"]
    Home --> Bharat["play/bharat-rail/"]
    Home --> TMenu["train traffic/assets/<br/>index.html"]
    Home --> Resl["play/resl/"]
    Home --> Orbital["orbital-rail/"]
    TMenu --> Diff["difficulty.html"]
    Diff --> Easy["easy.html"]
    Diff --> Normal["nor1.html"]
    Diff --> Complex["ver57.html"]
    Home -. "Easy, Normal, Complex" .-> Diff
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
| Bharat Rail Simulator | `X` release brake, `Space` brake, `W`/`S` power up/down, `H` horn, `C` or `1`–`6` camera, `Esc` menu |
| Train Traffic Control | Click signals, use the switch buttons. **How to play** is inside the game |
| reSL | `Space` switches between build and run. Left click picks track or toggles a signal. Right click builds track or calls a train. Long press works as right click on touch screens |
| Orbital Rail | Drag between stations to draw track, **Launch**, then tap signals and junctions |

## Libraries and tools

| Game | Language | Libraries and tools |
| --- | --- | --- |
| Entry page | HTML, CSS | none |
| Bharat Rail Simulator | JavaScript | React 19, React Three Fiber, Three.js, Vite (listed in [`package.json`](bharat-rail-simulator-main/web/package.json)) |
| Train Traffic Control | HTML, JavaScript | none |
| reSL | C++20 | SDL2, SDL2_image, CMake, Emscripten |
| Orbital Rail | HTML, JavaScript | none (Canvas, service worker for offline play) |
| Radhe Bharat Rail Simulator | C# | Godot 4.7 .NET, Jolt Physics |

There is no `requirements.txt`, because no game needs Python packages. reSL has optional Python scripts that regenerate its graphics; they use `numpy` and `pillow`.

## Change and rebuild a game

Train Traffic Control and Orbital Rail have no build step: edit the HTML and reload.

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
├── assets/                           pictures for the entry page
├── play/
│   ├── bharat-rail/                  built game
│   └── resl/                         built game
├── train traffic/assets/             Train Traffic Control
├── orbital-rail/                     Orbital Rail
├── bharat-rail-simulator-main/       source (web and Unity mobile versions)
├── reSL-main/                        source
└── Radhe-Bharat-Rail-Simulator-main/ source
```

## Credits and licences

**Created by [Malhar Shah](https://github.com/malharshah04):** Train Traffic Control, Orbital Rail, the Rail Games entry page, and the changes that make all the games run together in the browser.

The other three come from open-source projects. Their licences require the original credits to stay:

| Game | This version | Based on | Licence |
| --- | --- | --- | --- |
| Train Traffic Control | Malhar Shah | Original | |
| Orbital Rail | Malhar Shah | Original | |
| Bharat Rail Simulator | Modified by Malhar Shah | [Nibedan Pati and contributors](https://github.com/Heisenberg300604/bharat-rail-simulator) | [MIT](bharat-rail-simulator-main/LICENSE). Models and sounds: [asset credits](bharat-rail-simulator-main/web/docs/ASSET_CREDITS.md) |
| reSL | Modified by Malhar Shah | [konovalov-aleks](https://github.com/konovalov-aleks/reSL); ShortLine by Andrei Snegov, DOKA, 1992 | [GPL-3.0](reSL-main/LICENSE) |
| Radhe Bharat Rail Simulator | Collected by Malhar Shah | [aayushm1069-sudo](https://github.com/aayushm1069-sudo/Radhe-Bharat-Rail-Simulator) | [MIT](Radhe-Bharat-Rail-Simulator-main/LICENSE) |

Changes made here: a link back to the entry page in the four browser games, a mouse position fix and a build fix in reSL, and no analytics in Bharat Rail Simulator.

---

Made with love ❤ by Malhar Shah
