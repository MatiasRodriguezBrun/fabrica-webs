// Bidón de policarbonato en 3D (Three.js, sin modelos externos).
// El perfil sale de las fotos del catálogo 2026: 20 L, dos anillos, hombro y pico.
import * as THREE from './vendor/three.module.min.js';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';

export const COLORES = {
  celeste: '#7fb8e6',
  azul: '#3f63c9',
  verde: '#7fcf6a',
  naranja: '#f29a54',
  natural: '#dfe8ef'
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

function perfil(escala = 1, encoger = 0) {
  return PERFIL.map(([r, y]) => new THREE.Vector2(Math.max(0, r * escala - encoger), y));
}

export function montar(canvas, { color = 'celeste', manija = true, agua = 0.78 } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(28, 1, 1, 400);
  camera.position.set(0, 26, 118);
  camera.lookAt(0, 24, 0);

  const luz = new THREE.DirectionalLight('#ffffff', 2.2);
  luz.position.set(-40, 60, 50);
  scene.add(luz, new THREE.AmbientLight('#ffffff', 0.35));

  const grupo = new THREE.Group();
  scene.add(grupo);

  // Policarbonato: transparente, brillante, con algo de tinte.
  const pc = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(COLORES[color] || color).lerp(new THREE.Color('#ffffff'), 0.45),
    metalness: 0, roughness: 0.06,
    transmission: 1, thickness: 0.6, ior: 1.585,
    clearcoat: 1, clearcoatRoughness: 0.04,
    attenuationColor: new THREE.Color(COLORES[color] || color), attenuationDistance: 140,
    side: THREE.DoubleSide, transparent: true
  });
  const cuerpo = new THREE.Mesh(new THREE.LatheGeometry(perfil(), 128), pc);
  grupo.add(cuerpo);

  // Agua adentro, hasta el nivel pedido (0 a 1 del cuerpo).
  const aguaMat = new THREE.MeshPhysicalMaterial({
    color: '#cfe8ff', roughness: 0.02, transmission: 1, thickness: 6, ior: 1.33,
    attenuationColor: new THREE.Color('#9fd0ff'), attenuationDistance: 60, transparent: true
  });
  let aguaMesh = null;
  function ponerAgua(nivel) {
    if (aguaMesh) { grupo.remove(aguaMesh); aguaMesh.geometry.dispose(); }
    if (nivel <= 0) return;
    const tope = 0.6 + nivel * 36;
    const pts = perfil(1, 0.5).filter(v => v.y <= tope);
    const rTope = pts[pts.length - 1].x;
    pts.push(new THREE.Vector2(rTope, tope), new THREE.Vector2(0, tope));
    aguaMesh = new THREE.Mesh(new THREE.LatheGeometry(pts, 96), aguaMat);
    grupo.add(aguaMesh);
  }
  ponerAgua(agua);

  // Manija: un asa hueca pegada al costado, entre los dos anillos.
  let asa = null;
  if (manija) {
    const curva = new THREE.CatmullRomCurve3([
      new THREE.Vector3(12.6, 25.0, 0),
      new THREE.Vector3(16.6, 23.6, 0),
      new THREE.Vector3(17.6, 19.5, 0),
      new THREE.Vector3(16.6, 15.4, 0),
      new THREE.Vector3(12.6, 14.4, 0)
    ]);
    asa = new THREE.Mesh(new THREE.TubeGeometry(curva, 64, 1.6, 24, false), pc);
    grupo.add(asa);
  }

  grupo.position.y = 0;

  function medir() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  medir();
  new ResizeObserver(medir).observe(canvas);

  let giro = 0, giroVisto = -1, inclina = 0, inclinaVista = -1, sucio = true;
  function dibujar() {
    if (sucio || giro !== giroVisto || inclina !== inclinaVista) {
      grupo.rotation.y = giro;
      grupo.rotation.z = inclina;
      renderer.render(scene, camera);
      giroVisto = giro; inclinaVista = inclina; sucio = false;
    }
    requestAnimationFrame(dibujar);
  }
  dibujar();

  return {
    girar(rad) { giro = rad; },
    inclinar(rad) { inclina = rad; },
    tenir(c) {
      const col = new THREE.Color(COLORES[c] || c);
      pc.color.copy(col).lerp(new THREE.Color('#ffffff'), 0.45); pc.attenuationColor.copy(col); sucio = true;
    },
    agua(n) { ponerAgua(n); sucio = true; },
    camara(z, y = 24) { camera.position.z = z; camera.lookAt(0, y, 0); sucio = true; }
  };
}
