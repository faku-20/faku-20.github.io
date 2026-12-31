import {
  AmbientLight, BoxGeometry, DirectionalLight, EdgesGeometry, Group, LineBasicMaterial, LineCurve3,
  LineSegments, Mesh, MeshBasicMaterial, MeshStandardMaterial, PerspectiveCamera, Raycaster, Scene,
  SphereGeometry, TubeGeometry, Vector2, Vector3, WebGLRenderer,
} from "three";
import { labNodes } from "../data/homelab";

const ACCENT = 0x59ca91;
const UNIT = 0.32;
const GAP = 0.06;
const DEPTH = 1.1;
const MAX_TURN = 0.8;
const HALF_WIDTH = 3.7;
const DRAG_THRESHOLD = 6;

/** Mounts the scene inside `root`. Throws when WebGL is not available. */
export function mountHomelab(root: HTMLElement): void {
  const stage = root.querySelector<HTMLElement>("[data-lab3d-stage]")!;
  const canvas = stage.querySelector("canvas")!;
  const title = root.querySelector<HTMLElement>("[data-lab3d-title]")!;
  const text = root.querySelector<HTMLElement>("[data-lab3d-text]")!;
  const pause = root.querySelector<HTMLButtonElement>("[data-lab3d-pause]")!;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");

  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new Scene();
  const camera = new PerspectiveCamera(36, 1, 0.1, 50);
  const lab = new Group();
  const key = new DirectionalLight(0xffffff, 2.4);
  key.position.set(3, 5, 6);
  scene.add(new AmbientLight(0xcfe8da, 1.3), key, lab);

  const blocks = labNodes.map((node) => {
    const group = new Group();
    group.position.set(...node.position);
    const body = new MeshStandardMaterial({ color: 0x22332b, roughness: 0.6, emissive: ACCENT, emissiveIntensity: 0 });
    const edge = new LineBasicMaterial({ color: 0x56866c });
    const box = new BoxGeometry(node.width, UNIT, DEPTH);
    const edges = new EdgesGeometry(box);
    const led = new BoxGeometry(0.07, 0.07, 0.03);
    const height = node.units * (UNIT + GAP) - GAP;
    for (let unit = 0; unit < node.units; unit++) {
      const y = unit * (UNIT + GAP) - (height - UNIT) / 2;
      const slab = new Mesh(box, body);
      slab.position.y = y;
      slab.userData.id = node.id;
      const light = new Mesh(led, new MeshBasicMaterial({ color: ACCENT }));
      light.position.set(node.width / 2 - 0.16, y, DEPTH / 2 + 0.01);
      const outline = new LineSegments(edges, edge);
      outline.position.y = y;
      group.add(slab, outline, light);
    }
    lab.add(group);
    const button = stage.querySelector<HTMLButtonElement>(`[data-lab3d-node="${node.id}"]`)!;
    return { node, group, body, edge, button, anchor: new Vector3(0, -height / 2, DEPTH / 2) };
  });

  const pulseGeometry = new SphereGeometry(0.075, 12, 12);
  const pulseMaterial = new MeshBasicMaterial({ color: 0x8dffc3 });
  const cableMaterial = new MeshBasicMaterial({ color: 0x3f6552 });
  const cables = labNodes.flatMap((node, index) => {
    const parent = labNodes.find((item) => item.id === node.parent);
    if (!parent) return [];
    const curve = new LineCurve3(new Vector3(...parent.position), new Vector3(...node.position));
    const pulse = new Mesh(pulseGeometry, pulseMaterial);
    lab.add(new Mesh(new TubeGeometry(curve, 1, 0.02, 6), cableMaterial), pulse);
    return [{ curve, pulse, offset: index * 0.23 }];
  });

  let visible = false;
  let paused = false;
  let frame = 0;
  let last = 0;
  let clock = 0;
  let turn = 0;
  let targetTurn = 0;
  const point = new Vector3();

  const draw = (now: number) => {
    frame = 0;
    const moving = !paused && !reduced.matches;
    // Capped so the scene does not jump after being off screen.
    const delta = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (moving) clock += delta;
    turn = reduced.matches ? targetTurn : turn + (targetTurn - turn) * Math.min(1, delta * 10);
    lab.rotation.y = turn + (reduced.matches ? 0 : Math.sin(clock * 0.5) * 0.12);
    cables.forEach(({ curve, pulse, offset }) => {
      pulse.visible = !reduced.matches;
      curve.getPoint((clock * 0.35 + offset) % 1, pulse.position);
    });
    renderer.render(scene, camera);
    blocks.forEach(({ group, anchor, button }) => {
      group.localToWorld(point.copy(anchor)).project(camera);
      const x = ((point.x + 1) / 2) * stage.clientWidth;
      const y = ((1 - point.y) / 2) * stage.clientHeight;
      button.style.transform = `translate(-50%, 4px) translate(${x}px, ${y}px)`;
      button.style.zIndex = String(Math.round((1 - point.z) * 1000));
    });
    if (visible && (moving || Math.abs(targetTurn - turn) > 0.001)) request();
  };
  const request = () => {
    if (!frame) frame = requestAnimationFrame(draw);
  };

  const select = (id: string) => {
    blocks.forEach(({ node, body, edge, button }) => {
      const active = node.id === id;
      body.emissiveIntensity = active ? 0.35 : 0;
      edge.color.set(active ? 0x8dffc3 : 0x56866c);
      button.setAttribute("aria-pressed", String(active));
      if (active) {
        title.textContent = node.title;
        text.textContent = node.text;
      }
    });
    request();
  };
  blocks.forEach(({ node, button }) => button.addEventListener("click", () => select(node.id)));

  let drag: { id: number; x: number; turn: number; moved: boolean } | undefined;
  canvas.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    drag = { id: event.pointerId, x: event.clientX, turn: targetTurn, moved: false };
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener("pointermove", (event) => {
    if (drag?.id !== event.pointerId) return;
    const distance = event.clientX - drag.x;
    if (Math.abs(distance) > DRAG_THRESHOLD) drag.moved = true;
    if (!drag.moved) return;
    targetTurn = Math.max(-MAX_TURN, Math.min(MAX_TURN, drag.turn + distance * 0.006));
    request();
  });
  const raycaster = new Raycaster();
  canvas.addEventListener("pointerup", (event) => {
    if (drag?.id !== event.pointerId) return;
    const tapped = !drag.moved;
    drag = undefined;
    if (!tapped) return;
    const box = canvas.getBoundingClientRect();
    raycaster.setFromCamera(
      new Vector2(((event.clientX - box.left) / box.width) * 2 - 1, 1 - ((event.clientY - box.top) / box.height) * 2),
      camera,
    );
    const hit = raycaster.intersectObject(lab).find(({ object }) => object.userData.id);
    if (hit) select(hit.object.userData.id);
  });
  canvas.addEventListener("pointercancel", () => (drag = undefined));
  canvas.addEventListener("webglcontextrestored", request);

  pause.hidden = reduced.matches;
  reduced.addEventListener("change", () => {
    pause.hidden = reduced.matches;
    request();
  });
  pause.addEventListener("click", () => {
    paused = !paused;
    pause.setAttribute("aria-pressed", String(paused));
    request();
  });

  new ResizeObserver(() => {
    const { clientWidth: width, clientHeight: height } = stage;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    const slope = Math.tan((camera.fov * Math.PI) / 360);
    // Far enough for the whole lab to fit in narrow screens too.
    camera.position.set(0, 1.4, Math.max(12, HALF_WIDTH / (slope * camera.aspect) + 1));
    camera.lookAt(0, -0.3, 0);
    camera.updateProjectionMatrix();
    request();
  }).observe(stage);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) request();
  }).observe(stage);

  select("proxmox");
}
