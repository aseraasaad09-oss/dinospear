# Real cities for the Unity game
Made from the light Aser World by `tools/unity/export.js` in the Sahra repository. Map data © OpenStreetMap contributors (ODbL): this credit must be visible in the game.

- `<city>.glb`: 2 km x 2 km, 1 unit = 1 metre, y up, the centre at 0,0,0. Mesh nodes: `city*` ground, roads, walls and roofs in 250 m blocks, `mark*` landmarks, `water*`, `prop*` one shape each (hide it, it is only the shape to instance). Quantized with KHR_mesh_quantization, vertex colours times texture.
- `<city>.json`: `props[name]` = list of 4x4 matrices (16 numbers, column by column, then a colour if there is one) for GPU instancing; `buildings` = outline `p` ([x,z] metres), height `h`, name; `roads` = points `p`, width `w`, name `n`, kind `k` (0 main, 1 street, 2 lane, 3 on foot); `souk`, `bank`, `lift`, `seats`, `marks`.
- `game.json`: places and every rules table (AW_BUILD what a ruler builds, AW_FRUIT, AW_ARMS, AW_ITEMS, AW_EAT, AW_LAW, AW_GOV, AW_ISLES, AW_DIMS, AW_STORY and so on).

The JSON uses the right-handed axes of glTF. A Unity importer that mirrors x (glTFast does) needs x mirrored in the JSON too: for a matrix M use S*M*S with S = scale(-1,1,1).
