// step 1 of the coast map: the land polygons of Natural Earth 1:50m (public domain) as plain JSON
const t=require('topojson-client'),l=require('world-atlas/land-50m.json');const f=t.feature(l,l.objects.land);const P=[];
for(const g of (f.features||[f])){const c=g.geometry.coordinates;for(const p of (g.geometry.type==='Polygon'?[c]:c))P.push(p)}
require('fs').writeFileSync('land.json',JSON.stringify(P));console.log(P.length)
