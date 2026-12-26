# DINOSPEAR

**Play:** https://aseraasaad09-oss.github.io/dinospear/

DINOSPEAR is a web game world by Aser Asaad. It has a 3D world and city, DINO WAR, City Wars, a games zone where you play with friends, chess, an arcade, a studio and a lot more. It works on phones, iPads, laptops and TVs, in Arabic and English, and many games also work offline.

## Where things are

| Folder / file | What it is |
|---|---|
| `index.html` | Entry page: sign in, then it sends you to the phone or iPad/laptop version |
| `m/` | Phone version (bottom tabs) |
| `t/` | iPad and laptop version |
| `planet/` | The Planet: an Earth-sized world; found a country, sail, fly (needs `sql/planet_v01.sql` once) |
| `world/` | Classic 3D world |
| `app/` | Site pages: profile, friends, guide, ideas, City Wars (`city.html`), **Settings center** (`settings.html`) |
| `games/`, `forgotten/`, `war/`, `town/`, `zone/`, `demo/` | Games |
| `games/sombie/` | SOMBIE: the blue wheel picks your savior, the red wheel your nightmare. Rules in `sim.js`, views in `game.js` (2D) and `r3d.js` (3D), Blender models in `models/` (built by `tools/sombie/*.py`), three.js r169 kept in `lib/` so the game plays with no internet |
| `studio/` | Creator tools |
| `assets/js/` | Shared scripts (see below) |
| `assets/img/`, `assets/models/` | Pictures, 3D icons and models |
| `sql/` | Supabase SQL to run once in the Supabase SQL editor |
| `versions/`, `versions.html` | Old versions you can still open |
| `version.json`, `changes.json` | The current update and the history of updates |
| `sw.js` | Service worker: offline play and updates |
| `tools/` | Build and release helpers |

## Shared scripts that run on most pages

- `guard.js`: copy protection, safe mode, and loads the helpers below
- `ds_look.js`: everything from the ⚙ Settings center (look, eye comfort, play time, quick search Ctrl+K, update by itself)
- `rotate.js`: the in-game ⚙ bar and settings tiles
- `ds_prefs.js`: sound volume and less motion
- `ds_sync.js`: settings and progress follow your account across devices (Supabase)
- `ds_hub.js`: the list of every place in the site, used by the phone and iPad/laptop versions and quick search

## Releasing an update

1. Bump `ver` (shown to players, VMAJOR.MINOR.PATCH) and `v` (internal tag) in `version.json`, and write the notes in Arabic and English.
2. Move the old `version.json` notes to the top of `changes.json`.
3. Set `APP_V` in `assets/js/home.js` to the same `v`, and `VER` in `assets/js/ds_ver.js` to the same `ver`.
4. Bump the cache name `V` in `sw.js`.
5. Push to `main`. GitHub Pages publishes the site in a minute or two.

## License

© Aser Asaad. All rights reserved. See `LICENSE`.
