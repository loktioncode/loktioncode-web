import * as THREE from "three";
import { STLLoader } from "three/examples/jsm/loaders/STLLoader.js";

const BASE = `${process.env.PUBLIC_URL}/models/camera-case`;
const SPREAD = 38; // mm between parts when fully exploded
const DEPTH = 46; // mm, outer face to outer face

/* STLs are exported in assembled position. `move` is the exploded direction. */
export const PARTS = [
  { id: "road", file: "road", label: "Road shell", color: "#3b4a54", move: [0, 0, -1] },
  { id: "driver", file: "driver", label: "Driver shell", color: "#6f8796", move: [0, 0, 1] },
  { id: "core", file: "core", label: "Core", color: "#e08a2c", move: [0, 0, 0] },
  { id: "mount", file: "mount", label: "Mount", color: "#b9c4ca", move: [0, 0.6, -1] },
  { id: "clip", file: "clip", label: "Cable clip", color: "#e08a2c", move: [0, 0, 0], soloOnly: true },
  { id: "cam-road", file: "camera", color: "#24272b", move: [0, 0, -0.5] },
  { id: "cam-driver", file: "camera", color: "#24272b", move: [0, 0, 0.5], flip: true },
];

/** Adds a transparent canvas to `el`. Throws when WebGL is unavailable. */
export function createStage(el) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  el.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 1, 3000);
  scene.add(new THREE.HemisphereLight("#ffffff", "#8d99a3", 2.2));
  const key = new THREE.DirectionalLight("#ffffff", 2.6);
  key.position.set(-80, 140, 160);
  camera.add(key);
  scene.add(camera);
  return { renderer, scene, camera };
}

export async function loadCase() {
  const loader = new STLLoader();
  const files = [...new Set(PARTS.map((p) => p.file))];
  const geometries = await Promise.all(files.map((f) => loader.loadAsync(`${BASE}/${f}.stl`)));
  /* A missing file can come back as a web page, which loads as an empty part. */
  if (!geometries.every((g) => g.attributes.position?.count)) {
    throw new Error("Camera case model files are missing");
  }
  const model = new THREE.Group();
  PARTS.forEach((spec) => {
    const mesh = new THREE.Mesh(
      geometries[files.indexOf(spec.file)],
      new THREE.MeshStandardMaterial({ color: spec.color, roughness: 0.65 })
    );
    if (spec.flip) mesh.rotation.y = Math.PI;
    mesh.userData.spec = spec;
    model.add(mesh);
  });
  return model;
}

/** amount 0..1; selected is "all" or a part id. */
export function poseCase(model, amount, selected = "all") {
  const all = selected === "all";
  const d = all ? amount * SPREAD : 0;
  model.children.forEach((mesh) => {
    const { spec } = mesh.userData;
    mesh.visible = all ? !spec.soloOnly : spec.id === selected;
    mesh.position.set(
      spec.move[0] * d,
      spec.move[1] * d,
      spec.move[2] * d + (spec.flip ? DEPTH : 0)
    );
  });
}

export function visibleSphere(model) {
  model.updateMatrixWorld(true);
  const box = new THREE.Box3();
  model.children.forEach((m) => m.visible && box.expandByObject(m));
  return box.getBoundingSphere(new THREE.Sphere());
}

export function fitDistance(camera, radius) {
  const half = THREE.MathUtils.degToRad(camera.fov / 2);
  return radius / Math.sin(Math.min(half, Math.atan(Math.tan(half) * camera.aspect)));
}

export function disposeCase(model) {
  model.children.forEach((m) => {
    m.geometry.dispose();
    m.material.dispose();
  });
}
