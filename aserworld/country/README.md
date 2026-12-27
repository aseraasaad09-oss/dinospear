# Country rules for the Unity game

The country part of the light Aser World (`games/aserworld/sim.js`) in plain C#. No Unity calls, no packages. C# 9, .NET Standard 2.1.

Copy this folder to `Assets/City3D/Country/`. `country.json` holds the numbers; load it as a TextAsset.

```csharp
var rules = new CountryRules(Tables.Load(countryJson.text), () => DateTimeOffset.UtcNow.ToUnixTimeMilliseconds(), () => random.NextDouble());
rules.Load(savedText);                                   // the saved countries, if there are any
Send(rules.Join(Player.FromJson(id, name, record, now))); // a player came in
Send(rules.Move(id, latitude, longitude));               // about once a second: where they stand on Earth
Send(rules.Do(id, new Command { T = "build", K = "house", X = 12, Z = -8, A = 1 }));
Send(rules.Tick());                                      // host only, every 100 ms
string save = rules.Save();
```

- Only the host runs this. `Do` and `Tick` change the state inside and return a list of `Event`. `To` is the player who hears it, and empty means everyone except `Except`.
- Before `Do`, copy the game's money and bag into `rules.Who(id)`; after a `me` event, copy them back.
- `nat` events name a country that changed: send `rules.Find(e.Nation).ToJson()` to that player and rebuild what differs.
- `Blocked(nation, kind, x, z, turns)` says why a building can't stand there, or null. Use it to colour the ghost.
- `Fits`, `BagSize` and `SecondLife` connect the game's own bag and powers.
- Building positions are metres from the palace: X is east, Z is south, as in the light version. Turn `Z` over for Unity's north.

Orders (`Command.T`): `found` (Name, Col, Coin), `coin`, `build` (K, X, Z, A, F = floors of a tower), `raze` (I), `take`, `train` (N), `gov` (K), `law` (K), `camp` (K = speech, poster, debate, tax, school, army), `ballot` (To, C = 0 the king, 1 or 2 a rival), `dip` (To, K = msg, aid, trade, untrade, ally, break, truce, yes, no), `natpick` (Id), `war` (To), `waryes` (Ok), `coup` (To), `duel` (To), `bail`.

Not here: the mayor of a real city, prices, homes, jobs, fruits.

Check after any change to `sim.js`:

```
node tools/unity/country.mjs tools/unity/Country /tmp/plays
dotnet run -c Release --project tools/unity/CountryTest -- tools/unity/Country/country.json /tmp/plays
```
