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
    c.fillText("PRIME AUTO", 512, 120, 900);
  });

export const sidewallTexture = () =>
  draw(1024, 1024, (c) => {
    c.translate(512, 512);
    c.fillStyle = "rgba(190,203,216,0.6)";
    c.font = "700 62px Arial, sans-serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    // The ring mesh maps its outer radius to the edge of the texture.
    const write = (text: string, centre: number) =>
      [...text].forEach((ch, i) => {
        c.save();
        c.rotate(centre + (i - (text.length - 1) / 2) * 0.11);
        c.translate(0, -476);
        c.fillText(ch, 0, 0);
        c.restore();
      });
    write("PRIME AUTO", 0);
    write("245/45 R19", Math.PI);
  });

export const screenTexture = () =>
  draw(512, 256, (c) => {
    c.fillStyle = "#06182f";
    c.fillRect(0, 0, 512, 256);
    c.strokeStyle = "#1a4a7c";
    c.lineWidth = 5;
    for (const [x1, y1, x2, y2] of [[0, 60, 330, 20], [0, 150, 330, 190], [70, 0, 110, 256], [220, 0, 190, 256]]) {
      c.beginPath();
      c.moveTo(x1, y1);
      c.lineTo(x2, y2);
      c.stroke();
    }
    c.strokeStyle = "#3eb6e8";
    c.lineWidth = 11;
    c.beginPath();
    c.moveTo(40, 256);
    c.lineTo(96, 166);
    c.lineTo(202, 178);
    c.lineTo(214, 36);
    c.stroke();
    c.fillStyle = "#0d2f57";
    c.fillRect(336, 0, 176, 256);
    c.fillStyle = "#e8f4fc";
    c.font = "700 64px Arial, sans-serif";
    c.fillText("21°", 366, 92);
    c.fillStyle = "#3eb6e8";
    c.fillRect(366, 136, 112, 9);
    c.fillRect(366, 172, 74, 9);
  });
