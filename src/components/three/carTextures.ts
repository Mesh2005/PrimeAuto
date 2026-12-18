import * as THREE from "three";

/** Small lettering and screens, drawn at runtime so there is nothing to download. */
function draw(w: number, h: number, paint: (c: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const c = canvas.getContext("2d");
  if (c) paint(c);
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

export const plateTexture = () =>
  draw(1024, 226, (c) => {
    c.fillStyle = "#f3f6f8";
    c.fillRect(0, 0, 1024, 226);
    c.strokeStyle = "#0c1b33";
    c.lineWidth = 8;
    c.strokeRect(14, 14, 996, 198);
    c.fillStyle = "#0c1b33";
    c.font = "700 132px Arial, sans-serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("PRIMELINES AUTO", 512, 120, 900);
  });

/** The flare around a lit headlamp. */
export const flareTexture = () =>
  draw(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.12, "rgba(214,239,255,0.75)");
    g.addColorStop(0.4, "rgba(120,190,255,0.16)");
    g.addColorStop(1, "rgba(120,190,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
