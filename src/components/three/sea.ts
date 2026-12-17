import * as THREE from "three";
import { Water } from "three/examples/jsm/objects/Water.js";

/** Towards the sun: high, and behind the viewer's left shoulder, so the near side of the hull is lit. */
export const SUN = new THREE.Vector3(-0.28, 0.62, 0.74).normalize();
/** Half beam, bow and stern of the hull where it meets the water, in scene units (one is about 4 m). */
const HULL = { beam: 6.4, bow: 43.4, stern: -45.6 };

const NOISE = /* glsl */ `
  float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6. - 15.) + 10.);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y); }
  float fbm(vec2 p){ float v = 0., a = .5; for(int i = 0; i < 7; i++){ v += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p; a *= .5; } return v; }`;

/** A fair-weather sky. Painted once onto a cube map that also lights the ship. */
export const createSky = () =>
  new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: { uSun: { value: SUN } },
    vertexShader: "varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: `varying vec3 vDir; uniform vec3 uSun; ${NOISE}
      void main(){
        vec3 d = normalize(vDir);
        float up = max(d.y, 0.);
        vec3 c = mix(vec3(.27, .53, .86), vec3(.03, .14, .48), pow(up, .5));
        c = mix(c, vec3(.60, .77, .92), exp(-up * 15.));
        // cumulus: dense cores shaded grey, sunlit edges
        vec2 p = d.xz / (up + .16) * 1.5 + 3.1;
        float warp = fbm(p * .7);
        float n = fbm(p + warp * .9), lit = fbm(p + warp * .9 + normalize(uSun.xz) * .16);
        float cover = smoothstep(.47, .66, n) * smoothstep(.02, .12, d.y);
        vec3 cloud = mix(vec3(.56, .66, .78), vec3(1.5), clamp(.55 + (n - lit) * 5., 0., 1.));
        c = mix(c, cloud, cover * .92);
        float s = max(dot(d, uSun), 0.);
        c += vec3(1., .93, .82) * (pow(s, 700.) * 30. + pow(s, 24.) * .35);
        if (d.y < 0.) c = mix(vec3(.60, .77, .92), vec3(.05, .14, .22), smoothstep(-.02, -.2, d.y));
        gl_FragColor = vec4(c, 1.);
      }`,
  });

/** Open sea that mirrors the ship and the sky, with foam along the hull and a wake. `uTime` runs it. */
export function createSea(waves: THREE.Texture) {
  // Water draws the mirror image; the look is our own.
  const sea = new Water(new THREE.PlaneGeometry(12000, 12000), { textureWidth: 900, textureHeight: 650, clipBias: 0.002 });
  const { mirrorSampler, textureMatrix, eye } = sea.material.uniforms;
  sea.material.dispose();
  sea.material = new THREE.ShaderMaterial({
    uniforms: { mirrorSampler, textureMatrix, eye, uWaves: { value: waves }, uTime: { value: 0 }, uSun: { value: SUN } },
    vertexShader: `uniform mat4 textureMatrix; varying vec4 vMirror; varying vec3 vPos;
      void main(){ vec4 w = modelMatrix * vec4(position, 1.); vPos = w.xyz; vMirror = textureMatrix * w; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform sampler2D mirrorSampler, uWaves; uniform vec3 eye, uSun; uniform float uTime;
      varying vec4 vMirror; varying vec3 vPos; ${NOISE}
      vec2 slope(vec2 uv){ return texture2D(uWaves, uv).xy * 2. - 1.; }
      float lace(vec2 p){ return 1. - abs(noise(p) * 2. - 1.); }
      float halfBeam(float x){
        float bow = clamp((${HULL.bow.toFixed(1)} - x) / 19.5, 0., 1.), stern = clamp((x - (${HULL.stern.toFixed(1)})) / 12., 0., 1.);
        return ${HULL.beam.toFixed(1)} * (1. - pow(1. - bow, 2.3)) * (1. - pow(1. - stern, 2.6));
      }
      void main(){
        vec3 toEye = eye - vPos; float far = length(toEye); vec3 v = toEye / far;
        vec2 p = vPos.xz, flow = p + vec2(uTime * 3.4, 0.); // the ship stays put, the sea runs past it

        // swell, chop and ripples, each drifting its own way
        vec2 s = slope(flow / 52. + uTime * vec2(.004, .007)) * .6
               + slope(flow.yx / 19. + uTime * vec2(-.011, .009)) * .42
               + slope(flow / 6.7 + uTime * vec2(.021, -.026)) * .3;

        // wake: arms spreading from the bow, churned water astern
        float side = abs(p.y), back = ${HULL.bow.toFixed(1)} - p.x, aft = ${HULL.stern.toFixed(1)} + 3. - p.x;
        float edge = side - halfBeam(p.x);
        float alongside = step(0., back) * step(aft, 4.);
        float arm = side - (halfBeam(min(p.x, 24.)) * smoothstep(0., 19., back) + back * .27);
        float armOn = step(0., back) * exp(-back / 40.);
        s.y += sign(p.y) * exp(-arm * arm / 14.) * armOn * cos(arm * 1.1) * .7;
        float spread = 5.2 + max(aft, 0.) * .06;
        float astern = smoothstep(-2., 4., aft) * smoothstep(spread, spread * .55, side);

        float calm = 1. / (1. + far * .0042);
        vec3 n = normalize(vec3(s.x * .15 * calm, 1., s.y * .15 * calm));

        float facing = max(dot(n, v), 0.);
        float fresnel = .02 + .98 * pow(1. - facing, 5.) * mix(1., .62, smoothstep(60., 500., far));
        vec2 uv = vMirror.xy / vMirror.w + n.xz * vec2(.12, .40);
        vec3 mirror = min(texture2D(mirrorSampler, clamp(uv, .002, .998)).rgb, vec3(2.));
        vec3 deep = mix(vec3(.004, .034, .066), vec3(.012, .105, .15), clamp(.35 + s.x * .5 + s.y * .4, 0., 1.));
        deep = mix(deep, vec3(.06, .27, .31), astern * .55);
        vec3 c = mix(deep, mirror, clamp(fresnel, 0., 1.));
        c += vec3(1., .95, .85) * pow(max(dot(reflect(-uSun, normalize(vec3(s.x * .5, 1., s.y * .5))), v), 0.), 340.) * 1.2 * calm;

        // foam
        vec2 f = flow * vec2(.55, 1.);
        float web = lace(f * 1.7 + s * .6) * .5 + lace(f * 4.1 - s) * .32 + noise(f * 9.) * .3;
        float hull = alongside * smoothstep(1.3 + 2.6 * exp(-back / 16.), 0., edge) * step(-1.2, edge) * (.72 + .5 * exp(-back / 26.));
        float crest = armOn * exp(-arm * arm / (1.4 + back * .16)) * 1.2;
        float churn = astern * exp(-max(aft, 0.) / 95.) * 1.05;
        float caps = smoothstep(1.12, 1.5, length(slope(flow / 52. + uTime * vec2(.004, .007)) + slope(flow.yx / 19. + uTime * vec2(-.011, .009)))) * .35;
        float foam = smoothstep(.62, 1.15, web + max(max(hull, crest), max(churn, caps)) * .95 - .28) * smoothstep(.02, .3, max(max(hull, crest), max(churn, caps)));
        c = mix(c, vec3(.86, .92, .95), clamp(foam, 0., 1.) * .92);

        c = mix(c, vec3(.60, .77, .92), smoothstep(200., 1900., far)); // haze
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  sea.rotation.x = -Math.PI / 2;
  return sea;
}
