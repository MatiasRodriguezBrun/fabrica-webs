// Bidón de policarbonato en 3D (Three.js, sin modelos externos).
// El perfil sale de las fotos del catálogo 2026: 20 L, dos anillos, hombro y pico.
import * as THREE from './vendor/three.module.min.js';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';

// Colores del catálogo 2026 (naranja, azul, celeste, verde) + natural.
export const COLORES = {
  celeste: '#5fb4ea',
  azul: '#2f4fc4',
  verde: '#6cc25a',
  naranja: '#f28a3c',
  natural: '#d9e6f0'
};

// Perfil del bidón 20 L en cm: [radio, altura], de la base al pico.
const PERFIL = [
  [0, 0.3], [10.8, 0.3], [12.2, 0.8], [13.0, 2.0], [13.3, 3.6],
  [13.3, 10.2], [13.7, 10.8], [13.7, 13.2], [13.3, 13.8],
  [13.3, 26.2], [13.7, 26.8], [13.7, 29.2], [13.3, 29.8],
  [13.3, 33.4], [13.1, 35.2], [12.3, 37.2], [10.6, 39.2],
  [8.2, 41.0], [5.6, 42.4], [3.6, 43.4], [2.9, 44.2],
  [2.9, 47.0], [3.3, 47.2], [3.3, 48.6], [2.7, 48.8]
];
const ALTO = 48.8;

const perfil = (encoger = 0) => PERFIL.map(([r, y]) => new THREE.Vector2(Math.max(0, r - encoger), y));
const lerp = (a, b, t) => a + (b - a) * t;
const tinte = c => new THREE.Color(COLORES[c] || c);

export function montar(canvas, { color = 'celeste', agua = 0, fondo: fondoIni = '#F1F5F9' } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.localClippingEnabled = true;

  const scene = new THREE.Scene();
  // Fondo opaco del mismo color que la página: el policarbonato refracta ese fondo (con alfa se ve gris).
  const fondo = new THREE.Color(fondoIni), fondoMeta = fondo.clone();
  scene.background = fondo;
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(26, 1, 1, 600);
  const luz = new THREE.DirectionalLight('#ffffff', 2.2);
  luz.position.set(-40, 60, 50);
  scene.add(luz, new THREE.AmbientLight('#ffffff', 0.35));

  const pivote = new THREE.Group();   // posición y escala en pantalla
  const grupo = new THREE.Group();    // giro
  grupo.position.y = -ALTO / 2;       // gira sobre su centro
  pivote.add(grupo);
  scene.add(pivote);

  // Policarbonato: transparente, brillante, con algo de tinte.
  const pc = new THREE.MeshPhysicalMaterial({
    color: tinte(color).lerp(new THREE.Color('#ffffff'), 0.22),
    metalness: 0, roughness: 0.06,
    transmission: 1, thickness: 0.6, ior: 1.585,
    clearcoat: 1, clearcoatRoughness: 0.04,
    attenuationColor: tinte(color), attenuationDistance: 55,
    side: THREE.DoubleSide, transparent: true
  });
  grupo.add(new THREE.Mesh(new THREE.LatheGeometry(perfil(), 128), pc));

  // Agua: una sola malla hasta el hombro, cortada por un plano que sube.
  const corte = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);
  const aguaMat = new THREE.MeshPhysicalMaterial({
    color: '#d6ecff', roughness: 0.02, transmission: 1, thickness: 6, ior: 1.33,
    attenuationColor: new THREE.Color('#9ed3f7'), attenuationDistance: 120,
    transparent: true, clippingPlanes: [corte], clipShadows: true
  });
  const ptsAgua = perfil(0.5).filter(v => v.y <= 37.2);
  ptsAgua.push(new THREE.Vector2(0, 37.2));
  const aguaMesh = new THREE.Mesh(new THREE.LatheGeometry(ptsAgua, 96), aguaMat);
  grupo.add(aguaMesh);
  // La superficie del agua: un disco que acompaña al corte.
  const tapa = new THREE.Mesh(new THREE.CircleGeometry(12.8, 64), new THREE.MeshPhysicalMaterial({
    color: '#cfe8ff', roughness: 0.04, transmission: 0.9, transparent: true, opacity: 0.85, side: THREE.DoubleSide
  }));
  tapa.rotation.x = -Math.PI / 2;
  grupo.add(tapa);

  // Sombra de apoyo: un disco con degradé radial bajo la base.
  const cs = document.createElement('canvas'); cs.width = cs.height = 128;
  const cx = cs.getContext('2d'), gr = cx.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(20,40,90,.32)'); gr.addColorStop(.55, 'rgba(20,40,90,.12)'); gr.addColorStop(1, 'rgba(20,40,90,0)');
  cx.fillStyle = gr; cx.fillRect(0, 0, 128, 128);
  const sombra = new THREE.Mesh(new THREE.PlaneGeometry(44, 44), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cs), transparent: true, depthWrite: false }));
  sombra.rotation.x = -Math.PI / 2; sombra.position.y = -0.2;
  grupo.add(sombra);

  // Manija: un asa pegada al costado, entre los dos anillos.
  const curva = new THREE.CatmullRomCurve3([
    new THREE.Vector3(12.6, 25.0, 0), new THREE.Vector3(16.6, 23.6, 0),
    new THREE.Vector3(17.6, 19.5, 0), new THREE.Vector3(16.6, 15.4, 0),
    new THREE.Vector3(12.6, 14.4, 0)
  ]);
  const asa = new THREE.Mesh(new THREE.TubeGeometry(curva, 64, 1.6, 24, false), pc);
  grupo.add(asa);

  function medir() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  medir();
  new ResizeObserver(medir).observe(canvas);

  // Estado: "meta" la pone el scroll, "ahora" la persigue con inercia (pesado y smooth).
  const meta = { giro: 0, x: 0, y: 0, escala: 1, inclina: 0, agua, dist: 150 };
  const ahora = { ...meta };
  const col = pc.attenuationColor.clone(), colMeta = col.clone();
  let viva = true, visible = true;

  function aplicar() {
    pivote.position.set(ahora.x, ahora.y, 0);
    pivote.scale.setScalar(ahora.escala);
    pivote.rotation.z = ahora.inclina;
    grupo.rotation.y = ahora.giro;
    const nivel = 0.6 + ahora.agua * 36.4;
    grupo.updateMatrixWorld(true);   // el plano de corte va en coordenadas del mundo
    const p = new THREE.Vector3(0, nivel, 0).applyMatrix4(grupo.matrixWorld);
    corte.normal.set(0, -1, 0); corte.constant = p.y;
    tapa.position.y = nivel; tapa.visible = ahora.agua > 0.01 && ahora.agua < 0.995;
    const r = ptsAgua.reduce((acc, v, i, a) => (i && a[i - 1].y <= nivel && v.y >= nivel) ? lerp(a[i - 1].x, v.x, (nivel - a[i - 1].y) / Math.max(0.001, v.y - a[i - 1].y)) : acc, 12.8);
    tapa.scale.setScalar(r / 12.8);
    aguaMesh.visible = ahora.agua > 0.01;
    pc.attenuationColor.copy(col);
    pc.color.copy(col).lerp(new THREE.Color('#ffffff'), 0.22);
    camera.position.set(0, 0, ahora.dist);
    camera.lookAt(0, 0, 0);
  }

  let ultimo = performance.now();
  function cuadro(t) {
    if (!viva) return;
    requestAnimationFrame(cuadro);
    const dt = Math.min(0.05, (t - ultimo) / 1000); ultimo = t;
    if (!visible) return;
    const k = 1 - Math.pow(0.0025, dt);   // ~ seguimiento de 0,4 s
    let quieto = true;
    for (const key in meta) {
      const d = meta[key] - ahora[key];
      if (Math.abs(d) > 1e-4) { ahora[key] += d * k; quieto = false; } else ahora[key] = meta[key];
    }
    if (!col.equals(colMeta)) { col.lerp(colMeta, k); quieto = false; }
    if (!fondo.equals(fondoMeta)) { fondo.lerp(fondoMeta, k * 0.6); quieto = false; }
    if (quieto && !cuadro.sucio) return;
    cuadro.sucio = false;
    aplicar();
    renderer.render(scene, camera);
  }
  cuadro.sucio = true;
  requestAnimationFrame(cuadro);

  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) cuadro.sucio = true; }).observe(canvas);

  return {
    set(v) { Object.assign(meta, v); },
    ya(v) { Object.assign(meta, v); Object.assign(ahora, v); cuadro.sucio = true; },
    color(c) { colMeta.copy(tinte(c)); },
    colorMezcla(a, b, t) { colMeta.copy(tinte(a)).lerp(tinte(b), t); },
    fondo(c) { fondoMeta.set(c); },
    manija(on) { asa.visible = on; cuadro.sucio = true; },
    alto: ALTO,
    parar() { viva = false; renderer.dispose(); }
  };
}
