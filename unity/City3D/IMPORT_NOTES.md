# City 3D for Aser World (Unity)

المدينة 3D جوه Aser World. كلها مكتوبة كود، فمش محتاجة صور ولا موديلات من برا، ومش بتلمس أي حاجة موجودة في المشروع.

## Install (one step)
1. Double-click `City3D.unitypackage` (or drag it into the Unity editor) with the Aser World project open, then press **Import**.
2. That's it. After the import a setup runs by itself: it makes `Assets/City3D/Scenes/City3D.unity`, the URP materials it needs, a physical sky, finds an Arabic font in the project, and adds the scene to Build Settings (Aser World's own first scene stays first).
3. Press Play in Aser World and press **F8** to go into City 3D. F8 again (or Menu > "اخرج من المدينة 3D") brings you back.

If anything did not run, use the menu **Aser World > City 3D > Set up**.

Made for Unity 6.3 + URP (what Aser World uses). Also builds with the built-in pipeline and Unity 2021.3+. Works with the new Input System and with the old Input Manager. Phones get a joystick, drag-to-look and buttons.

## What is inside (Assets/City3D/Runtime)
| File | What it does |
|---|---|
| `City3DGame.cs` | The game: player (walk, run, jump), camera, cars, plane, the action button (E), saving |
| `CityWorld.cs` | 8x8 blocks (46 m, roads 16 m), raised pavements, buildings taller toward the centre (every building starts at its own window cell, so nothing repeats), 28 cafés + 2 on the island, council hall with a gold dome, 2 parks, plaza with a working fountain, benches, 256 street lamps, palms and trees, beach and sea, airport (runway with lights, glass terminal, control tower, hangar, security desk), your land (20 m grid, fence, sign), the island, and the oasis country in the north |
| `RealArea.cs` | A real district copied from OpenStreetMap (default: Cairo downtown, Talaat Harb): every building in its real place and real height, real roads. Loaded once, then kept on the device. Change `realLat/realLon/realName` on the City3D object for any other place |
| `CityLook.cs` | Day and night (16 real minutes a day): sun, moon, sky, fog, windows light up, lamps light the street near you, headlights; URP post-processing (ACES tone mapping, bloom, colour grading, vignette); graphics levels Low / Medium / High / Ultra (shadows, draw distance, post-processing, crowd and traffic size) |
| `CityVehicles.cs` | Traffic that drives on the lanes, turns at crossings and stops for you; parked cars and taxis you can drive; the plane (throttle, pitch, roll, take off, land on any runway; crashing sends you back) |
| `CityPeople.cs` | 18–45 people walking round the blocks, stopping and looking around; thieves that run from you |
| `CityModels.cs` | People with real proportions (head = 1/7.5 of the height, neck, shoulders, a small belly only on the older looks, arms to mid-thigh, walking animation), 6 looks (young man, man, galabeya, woman with scarf, woman in long dress, thief), cars, the plane, trees, the night creature |
| `CityJobs.cs` | Street guard (+40 a thief, 3 in a shift = +60 bonus), taxi fares, airport security X-ray game (15 per right bag), flights between regions (+50 landing in another country), building on your land (house, shop, tower, garden, fountain; selling gives the full price back), cafés (250 + id×90, pay 4 + id×0.9 a minute, also while closed up to 8 hours, can't be sold), the council: a vote every 6 minutes, run for 200 (back if you lose), recall with 15 reputation and 60 coins, the mayor sets the tax and collects 14 a minute |
| `NightShade.cs` | The night creature: after midnight it follows you only when you are not looking, lamps flicker, a heartbeat grows, colours drain; if it reaches you it is suddenly in your face with a scream. Can be switched off in the menu |
| `CityUI.cs` | Coins, clock, region, mayor, messages, minimap and big map (M), the action button, phone controls, the panels and the menu (graphics, your look, horror on/off, back to your land, leave) |
| `City3DPortal.cs` | F8, `City3DPortal.Open()`, and `City3DPortalDoor` (a trigger that opens City 3D) |
| `CityState.cs` | Save (PlayerPrefs) and `City3DBridge` |

## Connecting it to Aser World's own money and UI
City 3D keeps its own coins until you connect it. From any Aser World script:
```csharp
AserCity3D.City3DBridge.GetCoins = () => myWallet.Coins;          // long
AserCity3D.City3DBridge.AddCoins = n => myWallet.Add(n);          // n can be negative
AserCity3D.City3DBridge.OnToast  = msg => myUi.Toast(msg);        // optional
AserCity3D.City3DBridge.OnLeave  = () => { /* your own way back, e.g. Mirror scene change */ };
```
A door into the city: add a trigger collider to any object, then `Add Component > City3DPortalDoor`.

## Optional
- **Arabic font**: if the setup found none, drag a font with Arabic letters (Cairo, Tajawal, Noto Naskh Arabic) onto the City3D object > Arabic Font.
- **Your own characters**: drag prefabs with an Animator that has a float `Speed` (Idle/Walk/Run) into `Character Prefabs` / `Player Prefab`.
- **Multiplayer**: City 3D is single player. Aser World uses Mirror; if you open City 3D while connected, set `City3DBridge.OnLeave` and load the scene the way your NetworkManager expects.
