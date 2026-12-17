import * as THREE from "three";
import { CAR_PAINTS } from "@/lib/site";
import { plateTexture } from "./carTextures";

type Uniform = { value: number };

/**
 * Wipes a material away ahead of the inspection sweep (`uScan`, a position along the car).
 * With `ghost`, what was wiped stays behind as a blue line drawing of that strength.
 */
function clipAtScan<T extends THREE.Material>(material: T, uScan: Uniform, ghost = 0) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uScan = uScan;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vObj;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvObj = position;");
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <common>",
      /* glsl */ `#include <common>
      varying vec3 vObj; uniform float uScan;
      float contour(float v){ float w = fwidth(v) + 1e-5; float d = abs(fract(v - 0.5) - 0.5); return 1.0 - smoothstep(w * 0.6, w * 1.6, d); }`
    );
    if (!ghost) {
      shader.fragmentShader = shader.fragmentShader.replace("#include <color_fragment>", "#include <color_fragment>\nif (vObj.x > uScan) discard;");
      return;
    }
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      /* glsl */ `
      {
        float drawn = smoothstep(uScan - 0.01, uScan + 0.01, vObj.x);
        float rim = pow(1.0 - clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0), 2.5);
        float lines = max(contour(vObj.x * 7.0), contour(vObj.y * 9.0)) * 0.3;
        outgoingLight = mix(outgoingLight, vec3(0.24, 0.71, 0.93) * (0.55 + rim * 0.6), drawn);
        diffuseColor.a = mix(1.0, clamp(lines + rim * 0.6 + 0.04, 0.0, 0.95) * ${ghost.toFixed(2)}, drawn);
        // The bright front edge of the sweep.
        float sweep = exp(-pow((vObj.x - uScan) * 22.0, 2.0));
        outgoingLight += vec3(0.5, 0.9, 1.0) * sweep * 1.6;
        diffuseColor.a = max(diffuseColor.a, sweep * 0.9);
      }
      #include <opaque_fragment>`
    );
  };
  material.customProgramCacheKey = () => `scan-${ghost}`;
  return material;
}

/** One material per finish used in the car files. Pass `scan` for the car the sweep takes apart. */
export function createFinishes(paint: string, scan?: Uniform) {
  const side = THREE.DoubleSide;
  // Without forceSinglePass, three.js draws every see-through two-sided mesh twice.
  const base = { side, forceSinglePass: true };
  const std = (p: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ ...base, ...p });
  const plate = plateTexture();
  const shell = {
    // Lacquer over paint is the costliest finish to draw, so only the car in the spotlight has it.
    paint: scan
      ? new THREE.MeshPhysicalMaterial({ ...base, color: paint, metalness: 0.35, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 1.15, transparent: true })
      : std({ color: paint, metalness: 0.3, roughness: 0.17, envMapIntensity: 1.25 }),
    gloss: std({ vertexColors: true, roughness: 0.16, transparent: !!scan }),
    trim: std({ vertexColors: true, roughness: 0.62 }),
    metal: std({ vertexColors: true, metalness: 1, roughness: 0.2 }),
    glass: std({ color: "#05080c", roughness: 0.04, transparent: true, opacity: 0.74, depthWrite: false }),
    lens: std({ color: "#8ea2b5", roughness: 0.04, transparent: true, opacity: 0.22, depthWrite: false }),
    lampF: std({ color: "#e9f2f8", roughness: 0.2, emissive: "#d9f1ff" }),
    lampR: std({ color: "#4a0006", roughness: 0.16, emissive: "#ff0010" }),
  };
  if (scan) for (const [name, m] of Object.entries(shell)) clipAtScan(m, scan, name === "paint" ? 1 : name === "gloss" ? 0.45 : 0);
  const wheels = {
    gloss: std({ vertexColors: true, roughness: 0.24, metalness: 0.3 }),
    trim: std({ vertexColors: true, roughness: 0.84 }),
    metal: std({ vertexColors: true, metalness: 1, roughness: 0.26 }),
    accent: std({ color: CAR_PAINTS.red, metalness: 0.3, roughness: 0.34 }),
  };
  const plates = std({ map: plate, roughness: 0.45 });
  const target = new THREE.Color();
  return {
    shell: shell as typeof shell & Record<string, THREE.Material>,
    wheels: wheels as Record<string, THREE.Material>,
    plates,
    /** Call every frame: blends towards the chosen colour. */
    repaint(colour: string, dt: number) {
      shell.paint.color.lerp(target.set(colour), 1 - Math.exp(-Math.min(dt, 0.05) * 5));
    },
    /** 0 = off, 1 = on. The tail lamps keep a faint glow of their own. */
    setLamps(on: number) {
      shell.lampF.emissiveIntensity = on * 4;
      shell.lampR.emissiveIntensity = 0.1 + on * 0.75;
    },
    dispose() {
      [...Object.values(shell), ...Object.values(wheels), plates, plate].forEach((x) => x.dispose());
    },
  };
}
