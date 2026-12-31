// La salle d'exposition en 3D. Aucun React ici : la page pilote la salle par l'objet renvoyé.
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import type { Work } from "./works";

const W = 16, D = 20, H = 4.2, EYE = 1.6;
// Une salle : trois zones de deux présentoirs, deux cadres par face, soit 24 œuvres.
const ZONES = [[-3, 2], [3, 0.2], [-4.2, -5]] as const;
const SHORT: Record<string, string> = {
  "Affiches et flyers": "AFFICHES", "Logos et identités": "LOGOS", "Mockups et packaging": "MOCKUPS", "Réseaux sociaux": "RÉSEAUX",
};

export type Gallery = {
  show(works: Work[]): void;
  view(index: number): void;
  reset(): void;
  strafe(direction: -1 | 0 | 1): void;
  step(amount: number): void;
  dispose(): void;
};

type Art = THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;

/** Lève une erreur si l'appareil n'a pas de 3D : la page montre alors la grille. */
export function createGallery(host: HTMLElement, onSelect: (index: number | null) => void): Gallery {
  const phone = matchMedia("(pointer: coarse)").matches;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.95;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const el = renderer.domElement;
  el.className = "block touch-none cursor-grab";
  host.append(el);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#d9d0c4");
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.45;
  const cam = new THREE.PerspectiveCamera(62, 1, 0.05, 60);
  cam.rotation.order = "YXZ";

  function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    draw(canvas.getContext("2d")!);
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const mat = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(o);
  function mesh<G extends THREE.BufferGeometry, M extends THREE.Material>(
    geometry: G, material: M, x: number, y: number, z: number, parent: THREE.Object3D = scene,
  ) {
    const o = new THREE.Mesh(geometry, material);
    o.position.set(x, y, z);
    parent.add(o);
    return o;
  }

  // Sol peint : grands rubans et fleurs
  const floorTex = canvasTex(1600, 2000, (g) => {
    const w = 1600, h = 2000;
    g.fillStyle = "#e9e2d6";
    g.fillRect(0, 0, w, h);
    g.lineCap = "round";
    const ribbons = [["#e8a79a", 260, 430, 230, 0], ["#c9786c", 26, 430, 230, 0], ["#7fc3ba", 210, 1180, 200, 2.4],
      ["#4f9f97", 22, 1180, 200, 2.4], ["#db9d47", 60, 800, 330, 4.1]] as const;
    for (const [color, width, x, amplitude, phase] of ribbons) {
      g.strokeStyle = color;
      g.lineWidth = width;
      g.beginPath();
      for (let y = -100; y <= h + 100; y += 20) g.lineTo(x + Math.sin(y / 330 + phase) * amplitude, y);
      g.stroke();
    }
    for (let i = 0; i < 46; i++) {
      const x = rnd() * w, y = rnd() * h, r = 16 + rnd() * 26;
      g.fillStyle = ["#f2c14e", "#e56b8c", "#8a6bb8", "#4f9f97"][i % 4];
      for (let k = 0; k < 6; k++) {
        g.beginPath();
        g.ellipse(x + Math.cos(k * 1.047) * r, y + Math.sin(k * 1.047) * r, r * 0.72, r * 0.4, k * 1.047, 0, 7);
        g.fill();
      }
      g.fillStyle = "#fbf3ea";
      g.beginPath();
      g.arc(x, y, r * 0.42, 0, 7);
      g.fill();
    }
  });
  const floor = mesh(new THREE.PlaneGeometry(W, D), mat({ map: floorTex, roughness: 0.38, metalness: 0.05 }), 0, 0, 0);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;

  // Murs, plafond, éclairage
  const wallM = mat({ color: "#e7ded1", roughness: 0.95 });
  const walls3d = [[W, 0, -D / 2, 0], [W, 0, D / 2, Math.PI], [D, -W / 2, 0, Math.PI / 2], [D, W / 2, 0, -Math.PI / 2]];
  for (const [w, x, z, r] of walls3d) {
    const wall = mesh(new THREE.PlaneGeometry(w, H), wallM, x, H / 2, z);
    wall.rotation.y = r;
    wall.receiveShadow = true;
    mesh(new THREE.BoxGeometry(w, 0.12, 0.04), mat({ color: "#8a7b69" }), x, 0.06, z).rotation.y = r;
  }
  for (const x of [-W / 2 + 0.01, W / 2 - 0.01]) {
    for (let z = -8; z <= 8; z += 4) {
      mesh(new THREE.BoxGeometry(0.02, H, 1.2), mat({ color: z % 8 ? "#c9786c" : "#3f6f73", roughness: 0.8 }), x, H / 2, z);
    }
  }
  const title = canvasTex(1400, 280, (g) => {
    g.fillStyle = "#2c3e50";
    g.textAlign = "center";
    g.font = "800 150px Manrope, system-ui";
    g.fillText("LA GALERIE", 700, 170);
    g.fillStyle = "#a8702a";
    g.font = "600 46px Manrope, system-ui";
    g.fillText("CONCEPTIONS VISUELLES · HANS DOSSOU", 700, 250);
  });
  mesh(new THREE.PlaneGeometry(7, 1.4), new THREE.MeshBasicMaterial({ transparent: true, map: title }), 0, 3, -D / 2 + 0.02);
  mesh(new THREE.PlaneGeometry(W, D), mat({ color: "#f3eee6", emissive: "#4a453d", roughness: 1 }), 0, H, 0).rotation.x = Math.PI / 2;
  const glow = new THREE.MeshBasicMaterial({ color: "#fff6e3", toneMapped: false });
  for (let x = -6; x <= 6; x += 3) {
    for (let z = -8; z <= 8; z += 3.2) mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.02, 20), glow, x, H - 0.01, z);
  }
  for (const s of [-1, 1]) {
    mesh(new THREE.BoxGeometry(0.06, 0.05, D - 1), glow, s * (W / 2 - 0.5), H - 0.03, 0);
    mesh(new THREE.BoxGeometry(W - 1, 0.05, 0.06), glow, 0, H - 0.03, s * (D / 2 - 0.5));
  }
  scene.add(new THREE.HemisphereLight("#fff4e4", "#8c7a68", 0.75));
  const sun = new THREE.DirectionalLight("#fff0da", 1.25);
  sun.position.set(3, 9, 5);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(phone ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 13, bottom: -13 });
  sun.shadow.radius = 5;
  sun.shadow.bias = -0.0005;
  scene.add(sun);
  for (const [x, z] of [[-3.6, 2.6], [3.6, 0.6], [-4, -4]]) {
    const light = new THREE.PointLight("#ffd9a8", 9, 8, 1.6);
    light.position.set(x, 3.6, z);
    scene.add(light);
  }

  // Présentoirs : reconstruits à chaque salle
  const wood = canvasTex(512, 640, (g) => {
    g.fillStyle = "#b9823f";
    g.fillRect(0, 0, 512, 640);
    for (let i = 0; i < 240; i++) {
      g.strokeStyle = rnd() > 0.5 ? "rgba(90,50,15,.28)" : "rgba(255,215,150,.2)";
      g.lineWidth = 1 + rnd() * 3;
      g.beginPath();
      const x = rnd() * 512;
      g.moveTo(x, 0);
      g.bezierCurveTo(x + rnd() * 24 - 12, 213, x + rnd() * 24 - 12, 422, x + rnd() * 16 - 8, 640);
      g.stroke();
    }
  });
  const woodM = mat({ map: wood, roughness: 0.55 });
  const metal = mat({ color: "#14100d", roughness: 0.35, metalness: 0.85 });
  const loader = new THREE.TextureLoader();
  const anisotropy = renderer.capabilities.getMaxAnisotropy();
  const sharp = (texture: THREE.Texture) => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = anisotropy;
    return texture;
  };

  let hall = new THREE.Group();
  scene.add(hall);
  let hits: THREE.Mesh[] = [];
  let arts: (Art | undefined)[] = [];
  let obstacles: number[][] = [];

  // Une seule œuvre à la fois en haute définition : la mémoire des téléphones est limitée.
  let hd: { art: Art; thumbnail: THREE.Texture | null; texture: THREE.Texture } | null = null;
  let current: Work[] = [];
  let wanted = -1;
  function restoreHd() {
    wanted = -1;
    if (!hd) return;
    hd.art.material.map = hd.thumbnail;
    hd.texture.dispose();
    hd = null;
  }
  function loadHd(index: number) {
    restoreHd();
    const work = current[index], art = arts[index], owner = hall;
    if (!art || work.image === work.thumbnail) return;
    wanted = index;
    loader.load(work.image, (texture) => {
      // Entre-temps, le visiteur a pu s'approcher d'une autre œuvre ou changer de salle.
      if (owner !== hall || wanted !== index) return texture.dispose();
      hd = { art, thumbnail: art.material.map, texture };
      art.material.map = sharp(texture);
      art.material.color.set("#fff");
      art.material.needsUpdate = true;
    });
  }

  function clearHall() {
    hall.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      o.geometry.dispose();
      const material = o.material as THREE.MeshStandardMaterial;
      // Le bois et le métal sont partagés d'une salle à l'autre.
      if (material === woodM || material === metal) return;
      material.map?.dispose();
      material.dispose();
    });
    restoreHd();
    scene.remove(hall);
    hall = new THREE.Group();
    scene.add(hall);
    hits = [];
    arts = [];
    obstacles = [];
  }

  function panel(parent: THREE.Group, y: number, faces: (number | null)[], works: Work[]) {
    const p = new THREE.Group();
    p.position.y = y;
    parent.add(p);
    const board = mesh(new THREE.BoxGeometry(1.12, 1.3, 0.07), woodM, 0, 0, 0, p);
    board.castShadow = true;
    for (const x of [-0.38, 0.38]) mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.2, 6), metal, x, 0.74, 0, p);
    hits.push(board);
    faces.forEach((index, side) => {
      if (index === null) return;
      const s = side ? -1 : 1;
      // Ni éclairage ni correction des couleurs : le visuel s'affiche tel que créé.
      const material = new THREE.MeshBasicMaterial({ color: "#2c3e50", toneMapped: false });
      const art: Art = mesh(new THREE.PlaneGeometry(1, 1), material, 0, 0, s * 0.037, p);
      art.scale.set(0.9, 0.9, 1);
      art.rotation.y = side ? Math.PI : 0;
      art.userData.index = index;
      hits.push(art);
      arts[index] = art;
      const owner = hall;
      loader.load(works[index].thumbnail, (texture) => {
        // La salle a pu changer pendant le chargement.
        if (owner !== hall) return texture.dispose();
        sharp(texture);
        const image = texture.image as HTMLImageElement;
        const ratio = image.width / image.height;
        // Le cadre suit les proportions du visuel : rien n'est coupé.
        const width = Math.min(0.96, 1.1 * ratio);
        art.scale.set(width, width / ratio, 1);
        material.color.set("#fff");
        // La haute définition est peut-être déjà affichée : la vignette attend son tour.
        if (hd?.art === art) hd.thumbnail = texture;
        else material.map = texture;
        material.needsUpdate = true;
      });
    });
  }

  function bay(x: number, z: number, angle: number, faces: (number | null)[], works: Work[]) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = angle;
    hall.add(g);
    const width = 1.5, height = 3.15;
    for (const px of [-width / 2, width / 2]) {
      mesh(new THREE.BoxGeometry(0.05, height, 0.05), metal, px, height / 2, 0, g).castShadow = true;
      mesh(new THREE.BoxGeometry(0.05, 0.04, 0.6), metal, px, 0.02, 0, g);
    }
    for (const y of [0.12, 1.66, height]) mesh(new THREE.BoxGeometry(width, 0.045, 0.045), metal, 0, y, 0, g).castShadow = true;
    panel(g, 2.4, [faces[0], faces[2]], works);
    panel(g, 0.92, [faces[1], faces[3]], works);
    const dx = (Math.cos(angle) * width) / 2, dz = (-Math.sin(angle) * width) / 2;
    obstacles.push([x - dx, z - dz, x + dx, z + dz]);
  }

  function zoneSign(x: number, z: number, name: string) {
    const texture = canvasTex(680, 136, (g) => {
      g.fillStyle = "#080e15";
      g.fillRect(0, 0, 680, 136);
      g.fillStyle = "#e4b374";
      g.textAlign = "center";
      g.font = "800 62px Manrope, system-ui";
      g.fillText(name, 340, 90, 640);
    });
    mesh(new THREE.PlaneGeometry(1.7, 0.34), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, map: texture }), x, 3.6, z + 0.3, hall);
    for (const dx of [-0.7, 0.7]) mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.45, 6), metal, x + dx, 3.98, z + 0.3, hall);
  }

  // Déplacements
  const home = () => new THREE.Vector3(0, EYE, phone ? 9.4 : 7.6);
  const pos = new THREE.Vector3(0, EYE, phone ? 9.4 : 8);
  let yaw = 0, pitch = -0.03;
  let goal: THREE.Vector3 | null = null;
  let fly: null | { t: number; from: THREE.Vector3; to: THREE.Vector3; y0: number; dy: number; p0: number; p1: number; done?: () => void } = null;
  let push = 0, slide = 0, side = 0;
  const pushDir = new THREE.Vector3();
  const keys = new Set<string>();

  const ring = mesh(new THREE.RingGeometry(0.2, 0.27, 32), new THREE.MeshBasicMaterial({ color: "#080e15", transparent: true, opacity: 0.55 }), 0, 0.012, 0);
  ring.rotation.x = -Math.PI / 2;
  ring.visible = false;

  function collide(p: THREE.Vector3) {
    p.x = THREE.MathUtils.clamp(p.x, -W / 2 + 0.5, W / 2 - 0.5);
    p.z = THREE.MathUtils.clamp(p.z, -D / 2 + 0.5, D / 2 - 0.5);
    for (const [ax, az, bx, bz] of obstacles) {
      const vx = bx - ax, vz = bz - az;
      const t = THREE.MathUtils.clamp(((p.x - ax) * vx + (p.z - az) * vz) / (vx * vx + vz * vz), 0, 1);
      const dx = p.x - ax - vx * t, dz = p.z - az - vz * t, d = Math.hypot(dx, dz);
      if (d < 0.4 && d > 1e-4) {
        p.x += (dx / d) * (0.4 - d);
        p.z += (dz / d) * (0.4 - d);
      }
    }
  }
  function stop() {
    fly = null;
    goal = null;
    ring.visible = false;
    onSelect(null);
  }
  function flyTo(to: THREE.Vector3, toYaw: number, toPitch: number, done?: () => void) {
    goal = null;
    ring.visible = false;
    const dy = Math.atan2(Math.sin(toYaw - yaw), Math.cos(toYaw - yaw));
    fly = { t: 0, from: pos.clone(), to, y0: yaw, dy, p0: pitch, p1: toPitch, done };
  }

  const ray = new THREE.Raycaster();
  const pointer = (e: { clientX: number; clientY: number }) => {
    const box = el.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(((e.clientX - box.left) / box.width) * 2 - 1, (-(e.clientY - box.top) / box.height) * 2 + 1), cam);
  };
  let down: null | { x: number; y: number; lx: number; ly: number; moved: boolean; walk: boolean } = null;
  let holdTimer = 0;

  const listeners = new AbortController();
  const { signal } = listeners;
  // Molette : avancer (ou reculer) vers ce que montre la souris.
  el.addEventListener("wheel", (e) => {
    e.preventDefault();
    stop();
    pointer(e);
    pushDir.copy(ray.ray.direction).setY(0).normalize();
    const unit = e.deltaMode === 1 ? 40 : 1;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) slide = THREE.MathUtils.clamp(slide + e.deltaX * unit * 0.006, -2.5, 2.5);
    else push = THREE.MathUtils.clamp(push - e.deltaY * unit * 0.006, -2.5, 2.5);
  }, { passive: false, signal });
  el.addEventListener("pointerdown", (e) => {
    if (!e.isPrimary) return;
    down = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, moved: false, walk: false };
    el.setPointerCapture(e.pointerId);
    push = 0;
    clearTimeout(holdTimer);
    holdTimer = window.setTimeout(() => {
      if (down && !down.moved) {
        down.walk = true;
        stop();
      }
    }, 300);
  }, { signal });
  el.addEventListener("pointermove", (e) => {
    if (!down || !e.isPrimary) return;
    if (!down.moved && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 8) {
      down.moved = true;
      clearTimeout(holdTimer);
      fly = null;
      onSelect(null);
    }
    if (down.moved) {
      yaw += (e.clientX - down.lx) * 0.005;
      pitch = THREE.MathUtils.clamp(pitch + (e.clientY - down.ly) * 0.004, -0.7, 0.6);
    }
    down.lx = e.clientX;
    down.ly = e.clientY;
  }, { signal });
  el.addEventListener("pointerup", (e) => {
    if (!down || !e.isPrimary) return;
    const tap = !down.moved && !down.walk;
    down = null;
    clearTimeout(holdTimer);
    if (!tap) return;
    pointer(e);
    const hit = ray.intersectObjects([...hits, floor])[0];
    if (!hit) return;
    if (typeof hit.object.userData.index === "number") return view(hit.object.userData.index);
    if (hit.object === floor) {
      fly = null;
      onSelect(null);
      goal = hit.point.clone().setY(EYE);
      ring.position.set(hit.point.x, 0.012, hit.point.z);
      ring.visible = true;
    }
  }, { signal });
  el.addEventListener("pointercancel", () => {
    down = null;
    clearTimeout(holdTimer);
  }, { signal });
  el.addEventListener("contextmenu", (e) => e.preventDefault(), { signal });
  addEventListener("keydown", (e) => {
    // Les touches ne pilotent pas la salle pendant une saisie ou quand elle est masquée.
    if (e.target instanceof HTMLInputElement || host.closest("[inert]") || e.ctrlKey || e.metaKey || e.altKey) return;
    keys.add(e.key.toLowerCase());
    if (e.key.startsWith("Arrow")) e.preventDefault();
  }, { signal });
  addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()), { signal });
  addEventListener("blur", () => keys.clear(), { signal });

  function resize() {
    const width = host.clientWidth, height = host.clientHeight;
    renderer.setSize(width, height);
    cam.aspect = width / height;
    cam.fov = cam.aspect < 0.8 ? 74 : 60;
    cam.updateProjectionMatrix();
  }
  addEventListener("resize", resize, { signal });
  resize();

  const clock = new THREE.Clock();
  renderer.setAnimationLoop(() => {
    const dt = Math.min(clock.getDelta(), 0.05);
    const any = (...names: string[]) => (names.some((n) => keys.has(n)) ? 1 : 0);
    const forward = any("arrowup", "z", "w") - any("arrowdown", "s");
    const turn = any("a") - any("e");
    const lateral = any("arrowright", "d") - any("arrowleft", "q") + side;
    const walk = (speed: number) => {
      pos.x -= Math.sin(yaw) * speed * dt;
      pos.z -= Math.cos(yaw) * speed * dt;
      pos.y += (EYE - pos.y) * 0.1;
      collide(pos);
    };
    if (forward || turn) {
      stop();
      yaw += turn * 1.8 * dt;
      walk(forward * 2.6);
    }
    if (down?.walk) walk(2.2);
    if (lateral || Math.abs(slide) > 0.005) {
      if (lateral) stop();
      const part = slide * Math.min(1, dt * 6);
      slide -= part;
      const move = lateral * 2.2 * dt + part;
      pos.x += Math.cos(yaw) * move;
      pos.z -= Math.sin(yaw) * move;
      pos.y += (EYE - pos.y) * 0.15;
      collide(pos);
    }
    if (Math.abs(push) > 0.005) {
      const part = push * Math.min(1, dt * 6);
      push -= part;
      pos.addScaledVector(pushDir, part);
      pos.y += (EYE - pos.y) * 0.15;
      collide(pos);
    }
    if (fly) {
      fly.t = reduce ? 1 : Math.min(1, fly.t + dt / 1.4);
      const k = fly.t < 0.5 ? 4 * fly.t ** 3 : 1 - (-2 * fly.t + 2) ** 3 / 2;
      pos.lerpVectors(fly.from, fly.to, k);
      yaw = fly.y0 + fly.dy * k;
      pitch = fly.p0 + (fly.p1 - fly.p0) * k;
      if (fly.t === 1) {
        const { done } = fly;
        fly = null;
        done?.();
      }
    } else if (goal) {
      const v = goal.clone().sub(pos).setY(0);
      const d = v.length();
      const before = pos.clone();
      if (d >= 0.08) {
        pos.addScaledVector(v.normalize(), Math.min(d, 2.6 * dt));
        pos.y += (EYE - pos.y) * 0.1;
        collide(pos);
      }
      if (d < 0.08 || before.distanceTo(pos) < 0.004) {
        goal = null;
        ring.visible = false;
      }
    }
    cam.position.copy(pos);
    cam.rotation.set(pitch, yaw, 0);
    renderer.render(scene, cam);
  });

  function view(index: number) {
    const art = arts[index];
    if (!art) return;
    hall.updateMatrixWorld(true);
    const centre = art.getWorldPosition(new THREE.Vector3());
    const normal = new THREE.Vector3(0, 0, 1).applyQuaternion(art.getWorldQuaternion(new THREE.Quaternion()));
    const distance = cam.aspect < 0.8 ? 2.3 : 1.75;
    const to = centre.clone().addScaledVector(normal, distance);
    to.y = THREE.MathUtils.clamp(centre.y, 1.15, 2.1);
    onSelect(null);
    loadHd(index);
    flyTo(to, Math.atan2(normal.x, normal.z), Math.atan2(centre.y - to.y, distance) - (cam.aspect < 0.8 ? 0.04 : 0.08), () => onSelect(index));
  }

  return {
    show(works) {
      clearHall();
      current = works;
      // Les faces visibles depuis l'entrée sont remplies d'abord (12), puis les dos (12).
      const slot = (n: number) => (n < works.length ? n : null);
      ZONES.forEach(([cx, cz], z) => {
        const inZone: number[] = [];
        for (let k = 0; k < 2; k++) {
          const b = z * 2 + k;
          const faces = [slot(b * 2), slot(b * 2 + 1), slot(12 + b * 2), slot(13 + b * 2)];
          const used = faces.filter((n): n is number => n !== null);
          if (used.length === 0) continue;
          bay(cx + (k ? 0.72 : -0.72), cz, k ? -0.4 : 0.4, faces, works);
          inZone.push(...used);
        }
        if (inZone.length) {
          const categories = [...new Set(inZone.map((n) => works[n].category))];
          const projects = [...new Set(inZone.map((n) => works[n].project ?? ""))];
          // Une zone d'un seul projet porte son nom, sinon le type de visuels.
          const name = projects.length === 1 && projects[0] && projects[0].length <= 22 ? projects[0].toLocaleUpperCase("fr") : "";
          zoneSign(cx, cz, name || (categories.length === 1 && SHORT[categories[0]]) || "SÉLECTION");
        }
      });
    },
    view,
    reset() {
      onSelect(null);
      flyTo(home(), 0, -0.03);
    },
    strafe(direction) {
      if (direction) stop();
      side = direction;
    },
    step(amount) {
      stop();
      slide += amount;
    },
    dispose() {
      listeners.abort();
      clearTimeout(holdTimer);
      renderer.setAnimationLoop(null);
      clearHall();
      scene.environment?.dispose();
      pmrem.dispose();
      renderer.dispose();
      el.remove();
    },
  };
}
