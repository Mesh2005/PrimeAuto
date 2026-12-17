import * as THREE from "three";

/**
 * Setting up a 3D scene takes a few hundred milliseconds. Done in one go it freezes the page,
 * so everything here works in small steps and lets the page draw in between.
 */
export const nextFrame = () => new Promise<number>(requestAnimationFrame);
type Cancelled = () => boolean;
type Target = THREE.WebGLRenderTarget | null;

/** Longest stretch of work before the page gets to draw again, in milliseconds. */
const SLICE = 7;

function within<T>(gl: THREE.WebGLRenderer, target: Target, work: () => T) {
  const before = gl.getRenderTarget();
  gl.setRenderTarget(target);
  const result = work();
  gl.setRenderTarget(before);
  return result;
}

/** Waits, without blocking, until the graphics card has finished what it was given. */
async function caughtUp(gl: THREE.WebGLRenderer) {
  const context = gl.getContext() as WebGL2RenderingContext;
  const done = context.fenceSync(context.SYNC_GPU_COMMANDS_COMPLETE, 0);
  context.flush();
  do await nextFrame();
  while (done && context.clientWaitSync(done, 0, 0) === context.TIMEOUT_EXPIRED);
  context.deleteSync(done);
}

/** Gets a scene's shaders ready. Drawing to the screen (null) and into a texture each need their own. */
export async function compileGently(gl: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera, cancelled: Cancelled, targets: Target[] = [null]) {
  const users = new Map<THREE.Material, THREE.Object3D>();
  scene.traverse((o) => {
    const { material } = o as THREE.Mesh;
    if (material) for (const m of [material].flat()) if (!users.has(m)) users.set(m, o);
  });
  for (const target of targets) {
    let start = performance.now();
    for (const object of new Set(users.values())) {
      if (cancelled()) return;
      within(gl, target, () => gl.compile(object, camera, scene));
      if (performance.now() - start < SLICE) continue;
      await nextFrame();
      start = performance.now();
    }
    if (cancelled()) return;
    await within(gl, target, () => gl.compileAsync(scene, camera)); // waits for the graphics card to finish
  }
}

type Pass = { target: THREE.WebGLCubeRenderTarget; lod: number; material: THREE.ShaderMaterial; values: Record<string, unknown> };
type Generator = THREE.PMREMGenerator & {
  _renderCube(target: Pass["target"], lod: number, material: Pass["material"]): void;
  _boxMesh: THREE.Mesh;
  _cubeCamera: THREE.CubeCamera;
};

/**
 * The blurred copies of the surroundings that rough materials reflect. three.js makes them by itself
 * on first use, all at once. This notes down its drawing steps instead, then plays them one at a time.
 */
async function blurGently(gl: THREE.WebGLRenderer, cube: THREE.CubeTexture, cancelled: Cancelled) {
  const generator = new THREE.PMREMGenerator(gl) as Generator;
  if (!generator._renderCube) return cube; // another three.js version: leave it to do this itself
  const passes: Pass[] = [];
  generator._renderCube = (target, lod, material) => {
    passes.push({ target, lod, material, values: Object.fromEntries(Object.entries(material.uniforms).map(([k, u]) => [k, u.value])) });
  };
  const { texture } = generator.fromCubemap(cube);
  delete (generator as Partial<Generator>)._renderCube; // back to the real one

  const box = generator._boxMesh;
  const [camera] = generator._cubeCamera.children as THREE.Camera[];
  for (const material of new Set(passes.map((p) => p.material))) {
    box.material = material;
    await within(gl, passes[0].target, () => gl.compileAsync(box, camera));
    if (cancelled()) return null;
  }
  for (const { target, lod, material, values } of passes) {
    for (const key in values) material.uniforms[key].value = values[key];
    generator._renderCube(target, lod, material);
    await caughtUp(gl);
    if (cancelled()) return null;
  }
  generator.dispose();
  return texture;
}

/** Photographs a scene from its centre, as the surroundings of another one. */
export async function surroundings(gl: THREE.WebGLRenderer, scene: THREE.Scene, size: number, cancelled: Cancelled) {
  const cube = new THREE.WebGLCubeRenderTarget(size, { type: THREE.HalfFloatType });
  const rig = new THREE.CubeCamera(0.1, 1000, cube);
  rig.coordinateSystem = gl.coordinateSystem;
  rig.updateCoordinateSystem();
  rig.updateMatrixWorld();
  const sides = rig.children as THREE.Camera[];
  await compileGently(gl, scene, sides[0], cancelled, [cube]);
  for (const [i, side] of sides.entries()) {
    if (cancelled()) return null;
    const before = gl.getRenderTarget();
    gl.setRenderTarget(cube, i);
    gl.render(scene, side);
    gl.setRenderTarget(before);
    await caughtUp(gl);
  }
  if (cancelled()) return null;
  const environment = await blurGently(gl, cube.texture, cancelled);
  return environment && { environment, background: cube.texture };
}
