import * as THREE from "three";
import { WHEELS } from "./carGeometry";

const FX = WHEELS.front.toFixed(2);
const RX = WHEELS.rear.toFixed(2);
const WY = WHEELS.y.toFixed(2);

/** Window openings, shared by the painted skin and the cabin lining behind it. */
const WINDOWS = /* glsl */ `
  float aa(float d){ float w = fwidth(d) + 1e-5; return clamp(0.5 - d / w, 0.0, 1.0); } // 1 where d < 0
  float stroke(float d, float w){ return aa(abs(d) - w); }
  float sideWindow(vec3 p, float s){
    float front = p.x - (1.02 - (p.y - 0.93) * 1.95);
    float rear = (-1.62 + (p.y - 0.97) * 2.0) - p.x;
    return max(max(front, rear), max(7.85 - s, s - 9.15) * 0.12);
  }
  float pillar(vec3 p){ return stroke(p.x + 0.27 + (p.y - 0.9) * 0.12, 0.022); }
  float windscreen(vec3 p, float s){ return max(max(0.24 - p.x, p.x - 1.1), (9.62 - s) * 0.1); }
  float backWindow(vec3 p, float s){ return max(max(p.x + 0.78, -1.82 - p.x), (9.75 - s) * 0.1); }
  float roofGlass(vec3 p, float s){ return max(max(p.x - 0.12, -0.56 - p.x), (10.2 - s) * 0.1); }
  // Clear glass only, inside the black printed border of each pane.
  float clearGlass(vec3 p, float s){
    float g = aa(sideWindow(p, s) + 0.012) * (1.0 - pillar(p));
    return max(max(g, aa(windscreen(p, s) + 0.025)), max(aa(backWindow(p, s) + 0.03), aa(roofGlass(p, s) + 0.015)));
  }`;

/** Hides a material ahead of the inspection sweep. Positions must be in car space. */
export function clipAtScan<T extends THREE.Material>(material: T, uScan: { value: number }, extra = "") {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uScan = uScan;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", `#include <common>\nvarying vec3 vObj;${extra ? " attribute float aS; varying float vS;" : ""}`)
      .replace("#include <begin_vertex>", `#include <begin_vertex>\nvObj = position;${extra ? " vS = aS;" : ""}`);
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\nvarying vec3 vObj; uniform float uScan;${extra ? ` varying float vS;${WINDOWS}` : ""}`)
      .replace("#include <color_fragment>", `#include <color_fragment>\nif (vObj.x > uScan) discard;${extra}`);
  };
  material.customProgramCacheKey = () => `scan${extra.length}`;
  return material;
}

/** The inside of the shell: door cards below the windows, headlining above. */
export function createLiningMaterial(uScan: { value: number }) {
  return clipAtScan(
    new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.9, side: THREE.BackSide }),
    uScan,
    `
    float dWheel = min(length(vObj.xy - vec2(${FX}, ${WY})), length(vObj.xy - vec2(${RX}, ${WY})));
    if (dWheel < 0.395 && abs(vObj.z) > 0.5 && vS < 7.5) discard;
    if (clearGlass(vObj, vS) > 0.5) discard;
    float insert = step(0.5, vObj.y) * step(vObj.y, 0.74) * step(-1.0, vObj.x) * step(vObj.x, 0.8);
    diffuseColor.rgb = mix(mix(vec3(0.022, 0.028, 0.038), vec3(0.3, 0.34, 0.39), insert), vec3(0.2, 0.24, 0.29), step(7.85, vS));`
  );
}

/**
 * One physical material for the whole body. Glass, shut lines, lamps and trim are
 * masks in car space, so they stay sharp at any zoom without extra meshes.
 */
export function createBodyMaterial() {
  const uniforms = {
    uPaint: { value: new THREE.Color("#0b4f9c") },
    /** Everything ahead of this x position is shown as a line drawing. */
    uScan: { value: 3 },
    uLamps: { value: 0 },
  };
  const material = new THREE.MeshPhysicalMaterial({
    metalness: 0.35,
    roughness: 0.32,
    clearcoat: 1,
    clearcoatRoughness: 0.04,
    transparent: true,
    envMapIntensity: 1.15,
  });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nattribute float aS; varying float vS; varying vec3 vObj;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvS = aS; vObj = position;");
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        /* glsl */ `#include <common>
        varying float vS; varying vec3 vObj;
        uniform vec3 uPaint; uniform float uScan; uniform float uLamps;
        float kGlass, kTrim, kGap, kHead, kTail, kXray;
        uniform mat3 normalMatrix;
        float kClear, kRoof, kChrome, kLens;
        ${WINDOWS}
        // Pressed creases: a scallop along the doors and two ridges on the bonnet.
        float relief(vec3 p){
          float az = abs(p.z);
          float d = 0.49 + 0.05 * p.x - p.y;
          float door = smoothstep(0.0, 0.035, d) * (1.0 - smoothstep(0.035, 0.2, d));
          door *= smoothstep(-0.86, -0.5, p.x) * (1.0 - smoothstep(0.5, 0.9, p.x)) * step(0.6, az);
          float b = az - (0.34 + 0.12 * (2.2 - p.x));
          float bonnet = smoothstep(-0.03, 0.03, b) * smoothstep(1.15, 1.4, p.x) * (1.0 - smoothstep(1.9, 2.15, p.x)) * step(0.6, p.y);
          return bonnet * -0.012 - door * 0.013;
        }
        float gridLine(float v){ float w = fwidth(v) + 1e-5; float d = abs(fract(v - 0.5) - 0.5); return 1.0 - smoothstep(w * 0.6, w * 1.6, d); }`
      )
      .replace(
        "#include <color_fragment>",
        /* glsl */ `#include <color_fragment>
        {
          vec3 p = vObj; float az = abs(p.z);
          float low = step(vS, 7.0);
          float dF = length(p.xy - vec2(${FX}, ${WY}));
          float dR = length(p.xy - vec2(${RX}, ${WY}));
          float dW = min(dF, dR);
          if (dW < 0.395 && az > 0.5 && vS < 7.5) discard;

          float sideD = sideWindow(p, vS);
          float side = aa(sideD) * (1.0 - pillar(p));
          kRoof = aa(roofGlass(p, vS));
          kGlass = clamp(side + aa(windscreen(p, vS)) + aa(backWindow(p, vS)) + kRoof, 0.0, 1.0);
          kClear = clearGlass(p, vS);

          // Black trim: sills, wheel-arch edges, intake, rear diffuser and window frames.
          float intake = max(max(p.y - 0.43 + az * 0.06, 0.27 - p.y), max(az - 0.66, 1.9 - p.x));
          float diffuser = max(p.y - 0.46, p.x + 1.95);
          kTrim = max(aa(p.y - 0.255), aa(dW - 0.425) * low * step(0.5, az));
          kTrim = max(kTrim, max(aa(intake), aa(diffuser)));
          kTrim = max(kTrim, aa(sideD - 0.018) * (1.0 - side));

          kChrome = aa(abs(sideD - 0.026) - 0.0055) * step(0.5, az) * step(vS, 8.1);

          // Shut lines.
          float doorY = step(0.3, p.y) * step(3.0, vS) * step(vS, 7.85);
          float g = 0.0;
          g = max(g, stroke(p.x - 0.93 + (p.y - 0.6) * 0.1, 0.005) * doorY);
          g = max(g, stroke(p.x + 0.27 + (p.y - 0.9) * 0.1, 0.005) * doorY);
          g = max(g, stroke(dR - 0.52, 0.005) * doorY * step(0.45, p.y) * step(${RX}, p.x));
          g = max(g, stroke(p.y - 0.315, 0.004) * step(-0.93, p.x) * step(p.x, 0.95) * step(0.7, az) * low);
          g = max(g, stroke(vS - 8.35, 0.03) * step(1.14, p.x) * step(p.x, 2.0));
          g = max(g, stroke(p.x - 1.14, 0.006) * step(8.35, vS));
          g = max(g, stroke(vS - 8.9, 0.03) * step(p.x, -1.86));
          g = max(g, stroke(p.x + 1.86, 0.006) * step(8.9, vS));
          if (p.z > 0.0) g = max(g, stroke(length(p.xy - vec2(-1.66, 0.8)) - 0.062, 0.0035) * step(vS, 7.8)); // fuel flap
          kGap = g;
          // Flush door handles.
          vec2 h1 = abs(p.xy - vec2(-0.1, 0.775)) - vec2(0.085, 0.009);
          vec2 h2 = abs(p.xy - vec2(-0.82, 0.79)) - vec2(0.075, 0.009);
          kGap = max(kGap, max(aa(max(h1.x, h1.y)), aa(max(h2.x, h2.y))) * step(0.6, az) * 0.8);

          // Lamps: one thin signature line across each end, wider at the corners.
          float ly = 0.635 + (az - 0.5) * 0.07;
          float lampW = mix(0.007, 0.021, smoothstep(0.42, 0.5, az));
          kHead = aa(max(abs(p.y - ly) - lampW, 1.72 - p.x));
          kTrim = max(kTrim, aa(max(max(abs(p.y - ly + 0.02) - 0.056, 0.4 - az), 1.68 - p.x)));
          // Three projector lenses sit under each running light.
          float lens = 1.0;
          for (int i = 0; i < 3; i++) lens = min(lens, length(vec2(az - 0.5 - float(i) * 0.075, p.y - ly + 0.041)));
          kLens = aa(max(lens - 0.0125, 1.7 - p.x));
          kChrome = max(kChrome, aa(max(abs(lens - 0.0185) - 0.0028, 1.7 - p.x)));
          // Air curtains at the outer corners of the bumper.
          float duct = max(abs(p.y - 0.4) - 0.085, max(abs(az - 0.76) - 0.028, 1.9 - p.x));
          kTrim = max(kTrim, aa(duct));
          float ty = 0.795 + (az - 0.5) * 0.04;
          float led = 0.45 + 0.55 * smoothstep(0.2, 0.35, abs(fract(az * 34.0) - 0.5));
          kTail = led * aa(max(abs(p.y - ty) - mix(0.011, 0.026, smoothstep(0.4, 0.6, az)), p.x + 1.92));
          kTrim = max(kTrim, aa(max(abs(p.y - ty) - 0.05, p.x + 1.9)));

          kTrim *= 1.0 - kGlass;
          vec3 base = uPaint;
          base = mix(base, vec3(0.008, 0.01, 0.014), kTrim);
          // Honeycomb mesh in the lower intake.
          vec2 cell = vec2(p.z * 30.0, p.y * 34.0); cell.x += 0.5 * step(1.0, mod(cell.y, 2.0));
          vec2 q = abs(fract(cell) - 0.5);
          base += vec3(0.05, 0.065, 0.085) * smoothstep(0.34, 0.46, max(q.x, q.y)) * aa(intake + 0.012);
          base = mix(base, vec3(0.006, 0.012, 0.022), kGlass);
          base = mix(base, vec3(0.002), kGap);
          base = mix(base, vec3(0.62, 0.68, 0.74), kChrome);
          base = mix(base, vec3(0.25, 0.32, 0.4), kLens);
          diffuseColor.rgb = base;
          kXray = smoothstep(uScan - 0.01, uScan + 0.01, p.x);
        }`
      )
      .replace(
        "#include <roughnessmap_fragment>",
        `#include <roughnessmap_fragment>
        roughnessFactor = mix(roughnessFactor, 0.5, kTrim); roughnessFactor = mix(roughnessFactor, 0.06, kGlass);`
      )
      .replace(
        "#include <metalnessmap_fragment>",
        `#include <metalnessmap_fragment>
        metalnessFactor *= 1.0 - max(kTrim, kGlass); metalnessFactor = mix(metalnessFactor, 1.0, kChrome);`
      )
      .replace(
        "#include <clearcoat_normal_fragment_maps>",
        /* glsl */ `#include <clearcoat_normal_fragment_maps>
        {
          const float e = 0.004;
          float h = relief(vObj);
          vec3 slope = vec3(relief(vObj + vec3(e, 0, 0)), relief(vObj + vec3(0, e, 0)), relief(vObj + vec3(0, 0, e))) - h;
          slope = normalMatrix * (slope / e);
          normal = normalize(normal - (slope - dot(slope, normal) * normal));
          clearcoatNormal = normal;
        }`
      )
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
        totalEmissiveRadiance += kHead * vec3(0.85, 0.95, 1.0) * 3.2 * uLamps + kLens * vec3(0.9, 0.97, 1.0) * 5.0 * uLamps + kTail * vec3(1.0, 0.0, 0.012) * (0.2 + 0.75 * uLamps);`
      )
      .replace(
        "#include <opaque_fragment>",
        /* glsl */ `
        {
          float facing = clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0);
          float rim = pow(1.0 - facing, 2.5);
          float lines = max(gridLine(vObj.x * 7.0), gridLine(vS)) * 0.5;
          float edge = clamp(max(kGap, max(kHead, kTail)) + stroke(kGlass - 0.5, 0.4), 0.0, 1.0);
          vec3 ink = vec3(0.24, 0.71, 0.93);
          // Clear glass lets the cabin through, but keeps its reflections solid.
          float shine = max(outgoingLight.r, max(outgoingLight.g, outgoingLight.b));
          float pane = clamp(mix(0.4, 0.74, kRoof) + rim * 0.5 + shine * 0.9, 0.0, 1.0);
          float solid = mix(1.0, pane, kClear);
          float a = clamp(lines * 0.55 + edge * 0.8 + rim * 0.55 + 0.04, 0.0, 0.95);
          outgoingLight = mix(outgoingLight, ink * (0.55 + rim * 0.6), kXray);
          diffuseColor.a = mix(solid, a, kXray);
          // The bright front edge of the inspection sweep.
          float sweep = exp(-pow((vObj.x - uScan) * 22.0, 2.0));
          outgoingLight += vec3(0.5, 0.9, 1.0) * sweep * 1.6;
          diffuseColor.a = max(diffuseColor.a, sweep * 0.9);
        }
        #include <opaque_fragment>`
      );
  };
  return { material, uniforms };
}
