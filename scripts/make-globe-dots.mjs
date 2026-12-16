// Regenerates src/lib/land-dots.json: evenly spaced lat/lng points that fall on land.
import { readFileSync, writeFileSync } from "node:fs";
import { feature } from "topojson-client";
import { geoContains } from "d3-geo";
const topo = JSON.parse(readFileSync("node_modules/world-atlas/land-110m.json", "utf8"));
const land = feature(topo, topo.objects.land);
const N = 15000, out = [];
for (let i = 0; i < N; i++) {
  const lat = (Math.asin(1 - (2 * (i + 0.5)) / N) * 180) / Math.PI;
  const lng = ((i * 137.50776405) % 360) - 180;
  if (lat < -60) continue;
  if (geoContains(land, [lng, lat])) out.push(+lat.toFixed(1), +lng.toFixed(1));
}
writeFileSync("src/lib/land-dots.json", JSON.stringify(out));
console.log(out.length / 2, "dots");
