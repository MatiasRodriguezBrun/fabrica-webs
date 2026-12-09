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
// Sale de las fotos del catálogo (tradicional manija recta / HQ): base con anillo,
// dos anillos que encierran la manija, hombro plano y pico con rosca.
const PERFIL = [
  [0, 0.3], [11.6, 0.3], [12.6, 0.9], [13.2, 2.2], [13.4, 4.0], [13.4, 7.4], [13.1, 8.2],
  [13.1, 16.8], [13.5, 17.4], [13.5, 19.2], [13.1, 19.8],
  [13.1, 32.0], [13.5, 32.6], [13.5, 34.4], [13.2, 35.2],
  [12.6, 36.6], [11.2, 38.2], [9.2, 39.8], [6.8, 41.2], [4.6, 42.4], [3.4, 43.3], [3.0, 44.2],
  [3.0, 46.6], [3.4, 46.8], [3.4, 48.4], [2.8, 48.8]
];
const ALTO = 48.8;

// La manija: un hueco hundido en el costado (+x) entre los dos anillos,
// y adentro una "aleta" con ventana redondeada cuyo borde de afuera es la manija.
const MANIJA = { y0: 20.4, y1: 31.4, ancho: 0.46, fondo: 8.3 };

// Más puntos en altura para poder hundir el costado.
function densificar(pts, paso = 0.35) {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [r0, y0] = pts[i], [r1, y1] = pts[i + 1];
    const n = Math.max(1, Math.ceil(Math.hypot(r1 - r0, y1 - y0) / paso));
    for (let k = 0; k < n; k++) out.push([r0 + (r1 - r0) * k / n, y0 + (y1 - y0) * k / n]);
  }
  out.push(pts[pts.length - 1]);
  return out;
}
const perfil = (encoger = 0) => densificar(PERFIL).map(([r, y]) => new THREE.Vector2(Math.max(0, r - encoger), y));
const suave = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// Hunde el costado de una malla torneada donde va la manija.
function hundir(geo, encoger = 0) {
  const pos = geo.attributes.position, v = new THREE.Vector3();
  const { y0, y1, ancho, fondo } = MANIJA;
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const r = Math.hypot(v.x, v.z); if (r < 1) continue;
    const ang = Math.abs(Math.atan2(v.z, v.x));           // 0 = costado +x
    const fa = 1 - suave(ancho * 0.55, ancho, ang);
    const fy = suave(y0 - 1.4, y0 + 0.6, v.y) * (1 - suave(y1 - 0.6, y1 + 1.4, v.y));
    const f = fa * fy; if (f <= 0) continue;
    const nr = r + (Math.min(r, fondo - encoger) - r) * f;
    v.x *= nr / r; v.z *= nr / r;
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}

function aleta() {
  const { y0, y1, fondo } = MANIJA, r0 = fondo - 0.4, r1 = 13.3;
  const rr = (sh, x0, ya, x1, yb, rad) => {
    sh.moveTo(x0 + rad, ya); sh.lineTo(x1 - rad, ya); sh.quadraticCurveTo(x1, ya, x1, ya + rad);
    sh.lineTo(x1, yb - rad); sh.quadraticCurveTo(x1, yb, x1 - rad, yb); sh.lineTo(x0 + rad, yb);
    sh.quadraticCurveTo(x0, yb, x0, yb - rad); sh.lineTo(x0, ya + rad); sh.quadraticCurveTo(x0, ya, x0 + rad, ya);
    return sh;
  };
  const forma = rr(new THREE.Shape(), r0, y0 - 0.2, r1, y1 + 0.2, 2.2);
  forma.holes.push(rr(new THREE.Path(), r0 + 1.5, y0 + 1.5, r1 - 2.1, y1 - 1.5, 1.3));
  const g = new THREE.ExtrudeGeometry(forma, { depth: 1.6, bevelEnabled: true, bevelThickness: 0.5, bevelSize: 0.45, bevelSegments: 4, curveSegments: 24 });
  g.translate(0, 0, -0.8);
  return g;
}

const lerp = (a, b, t) => a + (b - a) * t;
const tinte = c => new THREE.Color(COLORES[c] || c);

export function montar(canvas, { color = 'celeste', agua = 0, fondo: fondoIni = '#F1F5F9', oscuro = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.localClippingEnabled = true;

  const scene = new THREE.Scene();
  // Fondo opaco del mismo color que la página: el policarbonato refracta ese fondo (con alfa se ve gris).
  const fondo = new THREE.Color(fondoIni), fondoMeta = fondo.clone();
  // Profundidad (Mati, 09/12): el fondo no es plano. Luz detrás del bidón, bordes y piso apenas más oscuros.
  const fc = document.createElement('canvas'), fx = fc.getContext('2d');
  const fondoTex = new THREE.CanvasTexture(fc); fondoTex.colorSpace = THREE.SRGBColorSpace;
  scene.background = fondoTex;
  const claro = new THREE.Color(), oscu = new THREE.Color(), BORDE = new THREE.Color(oscuro ? '#03051A' : '#A9BCD4'), BLANCO = new THREE.Color('#ffffff');
  const centro = new THREE.Vector3(), pintado = { c: '', x: -1, y: -1 };
  function pintarFondo() {
    centro.set(ahora.x, ahora.y, 0).project(camera);
    const cxp = (centro.x + 1) / 2, cyp = (1 - centro.y) / 2;
    const hex = fondo.getHexString();
    if (hex === pintado.c && Math.abs(cxp - pintado.x) < 0.004 && Math.abs(cyp - pintado.y) < 0.004) return;
    pintado.c = hex; pintado.x = cxp; pintado.y = cyp;
    const W = fc.width, H = fc.height, R = Math.hypot(W, H) * 0.62;
    claro.copy(fondo).lerp(BLANCO, oscuro ? 0.06 : 0.75); oscu.copy(fondo).lerp(BORDE, oscuro ? 0.5 : 0.42);
    fx.fillStyle = '#' + hex; fx.fillRect(0, 0, W, H);
    const g = fx.createRadialGradient(cxp * W, cyp * H, 0, cxp * W, cyp * H, R);
    g.addColorStop(0, '#' + claro.getHexString()); g.addColorStop(0.32, '#' + fondo.getHexString()); g.addColorStop(1, '#' + oscu.getHexString());
    fx.fillStyle = g; fx.fillRect(0, 0, W, H);
    const p = fx.createLinearGradient(0, H * 0.62, 0, H);   // el piso: abajo apenas más denso
    p.addColorStop(0, 'rgba(20,40,90,0)'); p.addColorStop(1, oscuro ? 'rgba(0,0,0,.25)' : 'rgba(20,40,90,.07)');
    fx.fillStyle = p; fx.fillRect(0, 0, W, H);
    fondoTex.needsUpdate = true;
  }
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
  grupo.add(new THREE.Mesh(hundir(new THREE.LatheGeometry(perfil(), 192)), pc));

  // Agua: una sola malla hasta el hombro, cortada por un plano que sube.
  const corte = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);
  const aguaMat = new THREE.MeshPhysicalMaterial({
    color: '#d6ecff', roughness: 0.02, transmission: 1, thickness: 6, ior: 1.33,
    attenuationColor: new THREE.Color('#9ed3f7'), attenuationDistance: 120,
    transparent: true, clippingPlanes: [corte], clipShadows: true
  });
  const ptsAgua = perfil(0.5).filter(v => v.y <= 37.2);
  ptsAgua.push(new THREE.Vector2(0, 37.2));
  const aguaMesh = new THREE.Mesh(hundir(new THREE.LatheGeometry(ptsAgua, 128), 0.5), aguaMat);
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
  const sc = oscuro ? '0,0,0' : '20,40,90', sa = oscuro ? 0.55 : 0.32;
  gr.addColorStop(0, `rgba(${sc},${sa})`); gr.addColorStop(.55, `rgba(${sc},${sa * 0.38})`); gr.addColorStop(1, `rgba(${sc},0)`);
  cx.fillStyle = gr; cx.fillRect(0, 0, 128, 128);
  const sombra = new THREE.Mesh(new THREE.PlaneGeometry(44, 44), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cs), transparent: true, depthWrite: false }));
  sombra.rotation.x = -Math.PI / 2; sombra.position.y = -0.2;
  grupo.add(sombra);

  // Manija: aleta con ventana, dentro del hueco del costado.
  const asa = new THREE.Mesh(aleta(), pc);
  grupo.add(asa);

  function medir() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    fc.width = 384; fc.height = Math.round(384 * h / w); pintado.c = '';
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
    camera.updateMatrixWorld();
    pintarFondo();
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
