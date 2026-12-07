// The desktop 3D hero (spec 0001, M5, AC-5): a turning team colour ball inside a ring.
// Vanilla Three.js from the owner's lessons 1 to 33 only (vanilla-three-js-course 02-03 to 06-05):
// Scene, PerspectiveCamera, WebGLRenderer, Mesh, SphereGeometry, TorusGeometry,
// MeshLambertMaterial, AmbientLight and SpotLight. No textures, models, shadows or lil-gui.
// This module is loaded only by import() from Hero3D.tsx, after the desktop checks pass,
// so `three` is never in a first load chunk.
import {
  AmbientLight,
  Mesh,
  MeshLambertMaterial,
  PerspectiveCamera,
  Scene,
  SphereGeometry,
  SpotLight,
  TorusGeometry,
  WebGLRenderer,
} from "three";
import { BRAND } from "@/lib/brand";
import { cappedPixelRatio } from "@/lib/motion";

/**
 * Draws the scene into `box` and returns a stop function that ends the loop, removes every
 * listener and observer, frees the GPU memory and takes the canvas out again.
 * `onFail` runs once if the WebGL context is lost or a frame throws; the scene has already
 * stopped by then, so the flat hero is all that is left.
 */
export function startHeroScene(box: HTMLElement, onFail: () => void): () => void {
  // Lesson 02-03: scene, camera, renderer.
  const scene = new Scene();
  const camera = new PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.z = 7;

  // alpha: the hero's own background shows through, so the 3D layer only adds the ball.
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(cappedPixelRatio(window.devicePixelRatio));
  renderer.setClearColor(0x000000, 0);
  const canvas = renderer.domElement;
  canvas.style.display = "block";
  canvas.style.width = "100%";
  canvas.style.height = "100%";
  box.appendChild(canvas);

  // Lessons 04-04 and 04-05: the ball and its ring; Lambert material as spec 0029 picks.
  const ballGeometry = new SphereGeometry(1.25, 48, 32);
  const ballMaterial = new MeshLambertMaterial({ color: BRAND.accent });
  const ball = new Mesh(ballGeometry, ballMaterial);

  const ringGeometry = new TorusGeometry(2.1, 0.06, 16, 160);
  const ringMaterial = new MeshLambertMaterial({ color: BRAND.accentSoft });
  const ring = new Mesh(ringGeometry, ringMaterial);
  ring.rotation.x = Math.PI / 2.4; // lesson 03-03: tilt the ring like an orbit
  scene.add(ball, ring);

  // Lessons 06-02 and 06-05: soft fill plus one spot from the top right.
  const ambient = new AmbientLight(BRAND.foreground, 0.7);
  const spot = new SpotLight(0xffffff, 70, 0, Math.PI / 5, 0.6, 2);
  spot.position.set(4, 5, 6);
  scene.add(ambient, spot);

  let frame = 0;
  let stopped = false;
  let onScreen = true;
  let last = 0;
  let time = 0;

  const resize = () => {
    const width = box.clientWidth;
    const height = box.clientHeight;
    if (width === 0 || height === 0) return;
    camera.aspect = width / height; // lesson 02-04: match the box, or the ball stretches
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  };

  // Lessons 02-03 and 03-03: a requestAnimationFrame loop with a slow turn and a gentle bob.
  const tick = (now: number) => {
    frame = 0;
    if (stopped) return;
    try {
      const delta = last === 0 ? 0 : Math.min((now - last) / 1000, 0.1);
      last = now;
      time += delta;
      ball.rotation.y += delta * 0.35;
      ring.rotation.z += delta * 0.2;
      const bob = Math.sin(time * 1.2) * 0.12;
      ball.position.y = bob;
      ring.position.y = bob;
      renderer.render(scene, camera);
    } catch {
      fail();
      return;
    }
    schedule();
  };

  // Pause when the tab is hidden or the hero is scrolled away; resume where it left off.
  const running = () => !stopped && onScreen && document.visibilityState === "visible";
  function schedule() {
    if (frame === 0 && running()) frame = requestAnimationFrame(tick);
  }
  const pause = () => {
    if (frame !== 0) cancelAnimationFrame(frame);
    frame = 0;
    last = 0;
  };
  const onVisibility = () => (running() ? schedule() : pause());

  const intersection = new IntersectionObserver((entries) => {
    onScreen = entries.some((entry) => entry.isIntersecting);
    onVisibility();
  });
  // Setting the size clears the canvas, so draw again at once (also while the loop runs),
  // or the ball blinks out while the window is being resized.
  const resizer = new ResizeObserver(() => {
    if (stopped) return;
    try {
      resize();
      renderer.render(scene, camera);
    } catch {
      fail();
    }
  });

  let contextLost = false;
  const onContextLost = (event: Event) => {
    event.preventDefault();
    contextLost = true;
    fail();
  };

  function stop() {
    if (stopped) return;
    stopped = true;
    pause();
    intersection.disconnect();
    resizer.disconnect();
    document.removeEventListener("visibilitychange", onVisibility);
    canvas.removeEventListener("webglcontextlost", onContextLost);
    ballGeometry.dispose();
    ballMaterial.dispose();
    ringGeometry.dispose();
    ringMaterial.dispose();
    renderer.dispose();
    // dispose() leaves the WebGL context alive until garbage collection; release it now, so
    // turning the hero off and on (resizing across 1024 px) never piles up contexts.
    if (!contextLost) renderer.forceContextLoss();
    canvas.remove();
  }

  function fail() {
    stop();
    onFail();
  }

  try {
    canvas.addEventListener("webglcontextlost", onContextLost);
    document.addEventListener("visibilitychange", onVisibility);
    intersection.observe(box);
    resizer.observe(box);
    resize();
    schedule();
  } catch (error) {
    stop();
    throw error;
  }
  return stop;
}
