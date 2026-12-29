import {
  BufferGeometry, Color, DirectionalLight, Euler, ExtrudeGeometry,
  Group, HemisphereLight, Line, LineBasicMaterial, Mesh, MeshStandardMaterial,
  OrthographicCamera, Quaternion, Scene, Shape, Vector3, WebGLRenderer,
} from "three";
import { modulePose, unionModules, unionSegment, unionStory } from "./union-poses";

const outlines = [
  [[[-.85, -.7], [-.62, -.7], [-.62, .62], [.78, .62]], [[-.83, -.49], [-.83, .84], [.52, .84]]],
  [[[-.55, .5], [.8, .5]], [[-.55, .68], [.56, .68]], [[-.55, .86], [.31, .86]]],
  [[[-.78, .52], [-.35, .52]], [[.05, .52], [.48, .52]], [[-.78, .82], [-.35, .82]], [[.05, .82], [.48, .82]]],
  [[[-.78, .85], [-.34, .55], [.2, .55], [.48, .68], [.8, .68]], [[-.75, -.77], [-.58, -.58], [-.58, .23], [-.34, .55]]],
];
const radians = (degrees: number) => degrees * Math.PI / 180;

type SceneOptions = {
  stage: HTMLElement;
  travel: (value: number) => number;
  onLost: () => void;
};

export function createUnionScene(canvas: HTMLCanvasElement, { stage, travel, onLost }: SceneOptions) {
  // Use the actual rendering context as the capability check.
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  const scene = new Scene();
  const camera = new OrthographicCamera(-4, 4, 4, -4, .1, 35);
  const rig = new Group();
  scene.add(rig);
  camera.position.set(3.7, -5.3, 12);
  camera.up.set(0, 1, 0);
  camera.lookAt(0, 0, 0);
  renderer.setClearAlpha(0);
  const styles = getComputedStyle(stage);
  const pigment = (token: string) => new Color(styles.getPropertyValue("--" + token).trim());
  scene.add(new HemisphereLight(pigment("cream"), pigment("white"), 1.4));
  const key = new DirectionalLight(pigment("white"), 2.05);
  key.position.set(-3, 3, 7);
  scene.add(key);

  const shape = new Shape();
  shape.moveTo(-1.08, -1.08);
  shape.lineTo(-.27, -1.08);
  shape.lineTo(-.27, .27);
  shape.lineTo(1.08, .27);
  shape.lineTo(1.08, 1.08);
  shape.lineTo(-1.08, 1.08);
  shape.closePath();
  const fine = matchMedia("(pointer: fine)").matches;
  const geometry = new ExtrudeGeometry(shape, {
    depth: .40, steps: 1, bevelEnabled: true, bevelThickness: .075, bevelSize: .075,
    bevelSegments: fine ? 3 : 2, curveSegments: 2,
  });
  geometry.translate(0, 0, -.2);

  const materials: (MeshStandardMaterial | LineBasicMaterial)[] = [];
  const engravings: BufferGeometry[] = [];
  const parts = unionModules.map(({ color }, index) => {
    const part = new Group();
    const paint = pigment("mission-" + color);
    const material = new MeshStandardMaterial({ color: paint, roughness: .58 });
    const ink = new LineBasicMaterial({ color: paint.clone().multiplyScalar(.35) });
    materials.push(material, ink);
    part.add(new Mesh(geometry, material));
    for (const outline of outlines[index]) {
      const stroke = new BufferGeometry().setFromPoints(outline.map(([x, y]) => new Vector3(x, y, .278)));
      engravings.push(stroke);
      part.add(new Line(stroke, ink));
    }
    rig.add(part);
    return part;
  });
  const poses = unionStory.map((beat) => parts.map((_, i) => {
    const value = modulePose(beat, i);
    return {
      position: new Vector3(value.x, value.y, value.z),
      rotation: new Quaternion().setFromEuler(new Euler(radians(value.rx), radians(value.ry), radians(value.rz))),
      scale: value.scale,
    };
  }));

  let cap = fine ? 1.75 : 1.35;
  let size = { width: 0, height: 0 };
  let needsResize = true;
  let visible = false;
  let disposed = false;
  let frame = 0;
  let progress = 0;
  let first = true;
  let previousDraw = 0;
  let slowStreak = 0;

  const updateSize = () => {
    renderer.setPixelRatio(Math.min(devicePixelRatio, cap));
    renderer.setSize(size.width, size.height, false);
    const aspect = size.width / size.height;
    camera.left = -3.65 * Math.max(1, aspect);
    camera.right = -camera.left;
    camera.top = 3.65 * Math.max(1, 1 / aspect);
    camera.bottom = -camera.top;
    camera.updateProjectionMatrix();
    needsResize = false;
    stage.dataset.pixelRatio = renderer.getPixelRatio().toFixed(2);
  };

  const draw = (time: number) => {
    frame = 0;
    if (!visible || disposed || !size.width || !size.height) return;
    const delta = time - previousDraw;
    slowStreak = delta > 33 && delta < 100 ? slowStreak + 1 : 0;
    previousDraw = time;
    if (slowStreak >= 8 && cap > 1) {
      cap = cap > 1.4 ? 1.25 : 1;
      needsResize = true;
      slowStreak = 0;
    }
    if (needsResize) updateSize();
    const { next, amount } = unionSegment(progress);
    const t = travel(amount);
    parts.forEach((part, index) => {
      const from = poses[next - 1][index];
      const to = poses[next][index];
      part.position.lerpVectors(from.position, to.position, t);
      part.quaternion.slerpQuaternions(from.rotation, to.rotation, t);
      part.scale.setScalar(from.scale + (to.scale - from.scale) * t);
    });
    renderer.render(scene, camera);
    if (first) {
      first = false;
      stage.dataset.drawCalls = String(renderer.info.render.calls);
      stage.dataset.triangles = String(renderer.info.render.triangles);
      stage.dataset.renderer = "webgl";
    }
  };
  const requestDraw = () => {
    if (!frame && visible && !disposed) frame = requestAnimationFrame(draw);
  };
  const resize = new ResizeObserver(([{ contentRect }]) => {
    size = { width: Math.round(contentRect.width), height: Math.round(contentRect.height) };
    needsResize = true;
    requestDraw();
  });
  resize.observe(stage);

  const lose = (event: Event) => {
    event.preventDefault();
    onLost();
  };
  canvas.addEventListener("webglcontextlost", lose);

  return {
    setProgress(value: number) {
      if (progress === value) return;
      progress = value;
      requestDraw();
    },
    setVisible(value: boolean) {
      visible = value;
      if (value) requestDraw();
      else if (frame) { cancelAnimationFrame(frame); frame = 0; }
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      if (frame) cancelAnimationFrame(frame);
      resize.disconnect();
      canvas.removeEventListener("webglcontextlost", lose);
      geometry.dispose();
      engravings.forEach((stroke) => stroke.dispose());
      materials.forEach((material) => material.dispose());
      renderer.dispose();
      // A breakpoint or motion preference can recreate the renderer on this same canvas.
      if (!canvas.isConnected) renderer.forceContextLoss();
    },
  };
}
