/* La scène 3D : vingt bots et une pluie de feuilles.
   Chaque section est une « formation » ; le défilement fait passer feuilles et bots de l'une à l'autre. */
import * as T from "./vendor/three.js";

const petit = matchMedia("(max-width:900px)").matches;
const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
const N = petit ? 800 : 1500;
const toile = document.getElementById("toile"), racine = document.documentElement;
const lerp = (a, b, u) => a + (b - a) * u;
const borne = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const doux = u => u * u * (3 - 2 * u);
const amorti = (a, b, v, dt) => lerp(a, b, 1 - Math.exp(-v * dt));

/* Hasard reproductible : la même scène à chaque visite. */
let graine = 7;
const alea = () => { graine = (graine * 16807) % 2147483647; return graine / 2147483647; };

/* Une couleur de ciel par section : nuit, journée des bots de 7 h 30 à 19 h 30, puis Stocklear, Alfred, projets, convention. */
const teintes = l => l.map(c => new T.Color(c));
const CIEL = teintes(["#2b0a1e", "#5c1236", "#ffd45c", "#ff9a80", "#ffe7b8", "#ffb988", "#4d1039", "#2b0a1e", "#ffe1d8", "#ffbfae", "#ffffff", "#ffd95e"]);
const LUEUR = teintes(["#7d2145", "#c93b48", "#ffeb9c", "#ffcbb5", "#fff8e4", "#ffe0c4", "#a3264f", "#64203f", "#fff7f3", "#ffe0d3", "#ffffff", "#ffeb9c"]);
const NUIT = k => k < 1.5 || (k > 5.5 && k < 7.5);
const PAPIER = teintes(["#fffaf5", "#ffd84a", "#ff9db4", "#a9c8ff"]);
const VIF = new T.Color("#ffd21f"), ROUGE = new T.Color("#ff3d55");
const HEURES = [7.5, 7.5, 8.5, 8.5, 11, 16, 19.5, 19.5];
const DERNIER = CIEL.length - 1, AUSSI = 10;

export const etat = { langue: "fr" };
const vues = { k: 0, voix: 0, outil: 0, change: 1, sc: [-3.4, 0.5, 13], sv: [0, 0, 0] };
let temps = 0;

let rendu;
try { rendu = new T.WebGLRenderer({ canvas: toile, antialias: true, alpha: true, powerPreference: "high-performance" }); } catch { racine.classList.add("sans3d"); }

const scene = new T.Scene(), camera = new T.PerspectiveCamera(32, 1, 0.1, 80);
const feuilles = creerFeuilles();
const sol = new T.Mesh(new T.PlaneGeometry(80, 80), new T.ShadowMaterial({ color: "#2b0a1e", opacity: 0.22 }));
sol.rotation.x = -Math.PI / 2; sol.position.y = -3; sol.receiveShadow = true; scene.add(sol);

const ciel = new T.HemisphereLight("#fff4ee", "#7a2445", 1.1);
const soleil = new T.DirectionalLight("#fff1e0", 2.6); soleil.position.set(-5, 10, 8);
soleil.castShadow = !petit; soleil.shadow.mapSize.set(2048, 2048); soleil.shadow.bias = -0.0006; soleil.shadow.normalBias = 0.03; soleil.shadow.radius = 6;
Object.assign(soleil.shadow.camera, { left: -10, right: 10, top: 10, bottom: -8, near: 1, far: 34 });
scene.add(ciel, soleil);

/* ---------- Les feuilles ---------- */
function dessinFeuilles() {
  const c = document.createElement("canvas"), g = c.getContext("2d"); c.width = c.height = 1024;
  const encre = "rgba(43,10,30,", mots = ["Ticket", "Facture", "Litige", "Relance"];
  for (let k = 0; k < 4; k++) {
    g.save(); g.translate((k % 2) * 512, (k >> 1) * 512); g.fillStyle = "#fff"; g.fillRect(0, 0, 512, 512);
    g.fillStyle = encre + ".86)"; g.font = "700 62px 'Funnel Display', sans-serif"; g.fillText(mots[k], 40, 92);
    g.fillStyle = encre + ".28)";
    if (k === 1) for (let i = 0; i < 7; i++) { g.fillRect(40, 140 + i * 40, 250, 12); g.fillRect(380, 140 + i * 40, 92, 12); }
    else if (k === 2) { g.fillRect(40, 132, 200, 170); for (let i = 0; i < 4; i++) g.fillRect(268, 140 + i * 42, 200 - i * 26, 12); for (let i = 0; i < 3; i++) g.fillRect(40, 338 + i * 38, 430 - i * 70, 12); }
    else for (let i = 0; i < 8; i++) g.fillRect(40, 140 + i * 38, 432 - ((i * 97 + k * 60) % 190), 12);
    g.fillStyle = k % 2 ? "rgba(214,24,74,.85)" : encre + ".7)"; g.fillRect(40, 446, 130, 26);
    g.restore();
  }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
}

function creerFeuilles() {
  const geo = new T.PlaneGeometry(0.74, 1, 8, 2);
  const u = { uPli: { value: 0.1 }, uTemps: { value: 0 } };
  const mat = new T.MeshStandardMaterial({ map: dessinFeuilles(), roughness: 0.78, side: T.DoubleSide });
  document.fonts?.load("700 62px 'Funnel Display'").then(() => { mat.map = dessinFeuilles(); }).catch(() => {});
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = "attribute vec2 aFeuille; uniform float uPli, uTemps;\n" + s.vertexShader
      .replace("#include <uv_vertex>", "#include <uv_vertex>\n vMapUv = uv * 0.5 + vec2(mod(aFeuille.x, 2.0), floor(aFeuille.x / 2.0)) * 0.5;")
      .replace("#include <beginnormal_vertex>", "#include <beginnormal_vertex>\n float onde = position.x * 4.2 + aFeuille.y + uTemps * 1.7; objectNormal.x -= cos(onde) * uPli * 4.2;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\n transformed.z += sin(position.x * 4.2 + aFeuille.y + uTemps * 1.7) * uPli;");
  };
  const m = new T.InstancedMesh(geo, mat, N);
  m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.frustumCulled = false; m.castShadow = m.receiveShadow = !petit;
  const a = new Float32Array(N * 2);
  m.donnees = Array.from({ length: N }, (_, i) => {
    a[i * 2] = Math.floor(alea() * 4); a[i * 2 + 1] = alea() * 6.28;
    const r = alea(), couleur = PAPIER[r < 0.6 ? 0 : r < 0.75 ? 1 : r < 0.9 ? 2 : 3];
    m.setColorAt(i, couleur);
    return { a: alea(), b: alea(), c: alea(), d: alea(), retard: alea(), axe: new T.Vector3(alea() - .5, alea() - .5, alea() - .5).normalize(), couleur, jaune: couleur === PAPIER[1], teinte: couleur.clone(), vif: 0 };
  });
  geo.setAttribute("aFeuille", new T.InstancedBufferAttribute(a, 2));
  m.instanceColor.setUsage(T.DynamicDrawUsage); m.uniformes = u;
  scene.add(m); return m;
}

/* ---------- Où se tiennent les bots ---------- */
/* La photo d'équipe : trois rangs sur des marches de papier (cinq rangs plus étroits sur téléphone). */
const rang = petit ? [4, 4, 4, 4, 4] : [6, 7, 7], PHOTO = [];
rang.forEach((n, r) => { for (let i = 0; i < n; i++) PHOTO.push({ x: (i - (n - 1) / 2) * (petit ? 1.42 : 2.02) + (petit && r % 2 ? 0.35 : 0), y: -3 + r * (petit ? 0.95 : 0.98), z: 1.2 - r * 1.5, s: petit ? 0.92 : 1.06, r: 0 }); });
/* Autour de la convention : groupe serré, tourné vers la feuille. */
const TEMOINS = []; (petit ? [4, 5, 5, 6] : [4, 5, 5, 6]).forEach((n, r) => { for (let i = 0; i < n; i++) TEMOINS.push({ x: (i - (n - 1) / 2) * 1.32 + (r % 2) * 0.2, y: -3 + r * 0.98, z: 1.4 - r * 1.35, s: 0.92, r: petit ? 0 : -0.55 }); });
/* Pendant la journée : un bot devant, les autres attendent au fond. */
const FOND = i => ({ x: -3.4 + (i % 7) * 1.55 + (i % 14 > 6 ? 0.7 : 0), y: -3, z: -7.5 - Math.floor(i / 7) * 1.9, s: 0.86, r: 0 });
const PILES = [{ n: 237, x: -2.5, t: ["Moi : 237", "Me: 237"] }, { n: 132, x: -0.7, t: ["Un bot : 132", "A bot: 132"] }, { n: 99, x: 1.1, t: ["Horloge : 99", "Clock: 99"] }, { n: 16, x: 2.9, t: ["Autres : 16", "Other: 16"] }];
const EP = 0.0155, sommet = p => -3 + 0.02 + p.n * EP;
const CACHE = i => ({ x: PHOTO[i].x, y: -4.2, z: -3, s: 0, r: 0 });
function place(k, i) {
  if (k === 0) return PHOTO[i];
  if (k <= 6) return i === k - 1 ? { x: 0, y: -3, z: 0.4, s: 1.95, r: -0.12 } : FOND(i > k - 1 ? i - 1 : i);
  if (k === 7) { const j = [1, 0, 4, 9].indexOf(i); return j < 0 ? CACHE(i) : { x: PILES[j].x, y: sommet(PILES[j]), z: 0, s: 0.8, r: 0 }; }
  if (k === DERNIER) return TEMOINS[i];
  return CACHE(i);
}

/* ---------- Les formations de feuilles ---------- */
/* Chacune écrit la place (p), l'orientation (q), la taille et l'éclat d'une feuille. */
const e = new T.Euler(), Z = new T.Vector3(0, 0, 1), v = new T.Vector3(), COL = petit ? 28 : 44, LIG = Math.ceil(N / COL);
const aPlat = (o, tourne) => { e.set(-Math.PI / 2, 0, tourne); o.q.setFromEuler(e); };
const debout = (o, x = 0, y = 0, z = 0) => { e.set(x, y, z); o.q.setFromEuler(e); };
const tapis = (o, f, i) => { const r = 1.1 + Math.sqrt(f.a) * 3.6, tour = f.b * 6.283, x = Math.cos(tour) * r; o.p.set(petit || x > 0 ? x * 1.2 : x * 0.62, -2.985 + i * 0.00001, Math.sin(tour) * r - 0.9); aPlat(o, f.d * 6.28); o.s = 0.42; o.vif = 0; };
/* Feuilles qui tombent doucement derrière l'équipe. */
const pluie = (o, f, t, large, haut, x0 = 0) => { const h = (f.a + t * (0.018 + f.c * 0.016)) % 1; o.p.set(x0 + (f.b - .5) * large + Math.sin(t * 0.7 + f.d * 20) * 0.5, haut - h * (haut + 4), -4.5 - f.c * 6); o.q.setFromAxisAngle(f.axe, t * (0.4 + f.c * 0.6) + f.d * 6.28); o.s = 0.5 * Math.min(1, h * 12, (1 - h) * 8); o.vif = 0; };
/* Les marches sous les bots. */
const marches = (places, x0) => (o, f, i, t) => {
  if (i < N * 0.24) return petit ? pluie(o, f, t, 9, 2.4) : x0 ? pluie(o, f, t, 10, 8, x0) : pluie(o, f, t, 24, 7);
  const b = places[i % 20], haut = b.y + 3;
  if (haut < 0.1) { tapis(o, f, i); if (Math.abs(o.p.z) > 2.6) o.p.z *= 0.6; return; }
  o.p.set(b.x + (f.a - .5) * 0.12, -3 + 0.01 + Math.floor(i / 20) / (N / 20) * haut, b.z + (f.b - .5) * 0.12); aPlat(o, (f.c - .5) * 0.5 + (i % 2) * 1.57); o.s = petit ? 1.12 : 1.4; o.vif = 0;
};

const PAS = [
  /* Research Agent : les pages du web tournent autour de lui, il en retient quelques-unes. */
  (o, f, i, t) => {
    if (i > N * 0.42) return tapis(o, f, i);
    const bon = i % 70 === 0, tour = f.b * 6.283 + t * (0.16 + f.c * 0.1), r = bon ? 1.75 : 2.7 + f.a * 1.7, h = bon ? 1.75 + Math.sin(t + i) * 0.12 : -2.4 + f.d * (petit ? 4.2 : 5.4);
    const x = Math.cos(tour) * r; o.p.set(petit || x > 0 ? x : x * 0.7, h, Math.sin(tour) * r - 0.6); /* à gauche, la ronde se resserre pour laisser la place au texte */ debout(o, 0, -tour + Math.PI / 2 + (bon ? 0 : f.c), Math.sin(t + i) * 0.12); o.s = bon ? 0.66 : 0.42 * (1 - borne((Math.sin(tour) - 0.1) * 5) * borne((2.6 - Math.abs(o.p.x)) * 2)); o.vif = bon ? 1 : 0;
  },
  /* Chief : le courrier descend en spirale et se range en trois piles. */
  (o, f, i, t) => {
    if (i < N * 0.14) { const h = (f.a + t * 0.07) % 1, tour = h * 12 + f.b * 1.2, r = 2.6 - h * 0.5; o.p.set(Math.cos(tour) * r, 3.6 - h * 5.6, Math.sin(tour) * r * 0.5 - 2); o.q.setFromAxisAngle(f.axe, t + f.d * 6); o.s = 0.42 * Math.min(1, (1 - h) * 6, h * 8); o.vif = 0; return; }
    if (i < N * 0.62) { const j = i % 3; o.p.set([-2.15, 2.0, 2.95][j] + (f.a - .5) * 0.05, -2.98 + Math.floor(i / 3) / (N * 0.207) * [1.9, 1.35, 0.7][j], [0.7, 0.9, -0.3][j] + (f.b - .5) * 0.05); aPlat(o, (f.c - .5) * 0.25); o.s = 0.86; o.vif = 0; return; }
    tapis(o, f, i);
  },
  /* Chasseur d'économies : un mur de factures, quelques-unes sortent du rang. */
  (o, f, i, t) => {
    if (i >= (petit ? 154 : 220)) return tapis(o, f, i);
    const c = i % 22, l = Math.floor(i / 22), pris = (i * 7919) % 31 === 0, a = (c - 7.5) * 0.115;
    o.p.set(Math.sin(a) * 4.6, -2.4 + l * 0.56, -Math.cos(a) * 3.4 + 0.9 + (pris ? 0.75 + Math.sin(t * 1.6 + i) * 0.14 : 0)); debout(o, 0, -a, pris ? Math.sin(t * 2 + i) * 0.08 : 0); o.s = pris ? 0.66 : 0.5; o.vif = pris ? 1 : 0;
  },
  /* GitPilote : une branche quitte la ligne principale, puis attend d'être fusionnée. */
  (o, f, i, t) => {
    if (i >= 260) return tapis(o, f, i);
    const br = i >= 150, u = br ? ((i - 150) / 110 + t * 0.02) % 1 : (i / 150 + t * 0.02) % 1, x = br ? lerp(-2.6, 3.0, u) : lerp(-3.6, 6.2, u);
    o.p.set(x, br ? -0.35 + Math.sin(u * Math.PI) ** 0.6 * 2.1 : -0.35, -1.5 + (br ? 0.02 : 0)); debout(o, 0, 0.5, 0); o.s = 0.46 * Math.min(1, u * 14, (1 - u) * 14); o.vif = br ? 1 : 0;
  },
  /* Secréta Meet : la voix devient une onde de feuilles. */
  (o, f, i, t) => {
    if (i >= 480) return tapis(o, f, i);
    const c = i % 40, l = Math.floor(i / 40), x = (c - 13) * 0.24, amp = (0.25 + Math.abs(Math.sin(c * 0.9 + t * 1.7) * Math.sin(c * 0.37 - t * 1.1))) * Math.exp(-x * x * 0.03);
    o.p.set(x, 0.1 + (l - 5.5) * 0.42 * amp, -1.6); debout(o, 0, 0.35, 0); o.s = 0.4; o.vif = 0;
  },
  /* AgentEval : les copies d'examen s'ouvrent en éventail derrière lui. */
  (o, f, i, t) => {
    if (i >= 66) return tapis(o, f, i);
    const l = Math.floor(i / 22), a = ((i % 22) - 8.5) * 0.12, r = petit ? 2.2 + l * 0.45 : 2.45 + l * 0.62;
    o.p.set(Math.sin(a) * r, -1.5 + Math.cos(a) * r, -1.1 - l * 0.5 - (i % 22) * 0.012); debout(o, 0, 0, -a + Math.sin(t * 0.8 + l) * 0.02); o.s = 0.92; o.vif = l === 0 && i % 22 === 11 ? 1 : 0;
  },
];

const OUTILS = [
  /* Du ticket au SQL : un mur de données, les réponses s'allument. */
  (o, f, i, t) => {
    const c = i % COL, l = Math.floor(i / COL), x = (c - (COL - 1) / 2) / COL, k = ((i * 7919) % 1000) / 1000 < 0.045 ? 1 : 0;
    o.p.set(petit ? x * 11 : x * 7.4 + 1.05, (l - (LIG - 1) / 2) * (petit ? 0.27 : 0.235), -Math.cos(x * 2.2) * 2.4 + 2.2 + k * 1.1 + Math.sin(t * 1.2 + c * 0.35 + l * 0.2) * 0.04); debout(o, 0, -x * 1.5); o.s = 0.2 + k * 0.13; o.vif = k;
  },
  /* Les litiges : le plateau sous la chaise au pied manquant. */
  (o, f, i) => { const r = Math.sqrt((i + 0.5) / N) * 4.6, tour = i * 2.39996; o.p.set(Math.cos(tour) * r, -2.98 + i * 0.00002, Math.sin(tour) * r); aPlat(o, -tour + Math.PI / 2 + f.d * 0.25); o.s = 0.34; o.vif = 0; },
  /* Le CRM : cinq acheteurs, le meilleur en jaune. */
  (o, f, i) => { const k = i % 5; o.p.set((k - 2) * 1.45 + (f.a - .5) * 0.05, -3 + 0.02 + Math.floor(i / 5) / (N / 5) * NOTES[k] * 5.2, (f.b - .5) * 0.05 + Math.abs(k - 2) * 0.25); aPlat(o, (f.c - .5) * 0.22); o.s = 1.02; o.vif = k === 3 ? 1 : 0; },
  /* Repryce : le nuage des ventes passées, la ligne du juste prix. */
  (o, f, i, t) => {
    const ligne = i < N * 0.09, x = (ligne ? i / (N * 0.09) : f.a) * 8 - 4, y = -1.9 + (x + 4) * 0.42 + Math.sin(x * 1.3) * 0.45, g = (f.b + f.c + f.d - 1.5) * 1.9;
    o.p.set(x, ligne ? y : y + g, ligne ? 0.9 : (f.d - .5) * 2.4 - 0.4); debout(o, 0, ligne ? 0.55 : f.c - 0.5, ligne ? 0.2 : Math.sin(t + i) * 0.15); o.s = ligne ? 0.42 : 0.2; o.vif = ligne ? 1 : 0;
  },
  /* Le prix dans le lot : un bloc qui se sépare en huit produits. */
  (o, f, i, t) => {
    const b = i % 8, ouvre = doux(borne(0.5 + Math.sin(t * 0.8) * 0.9)), h = [1, .55, .8, .35, .7, .95, .45, .62][b], c = b % 4, haut = b >> 2;
    const j = Math.floor(i / 8) / (N / 8), w = 0.52 + ouvre * 0.42;
    o.p.set((c % 2 ? 1 : -1) * w + (f.a - .5) * 0.03, -2.4 + haut * (1.5 + ouvre * 1.15) + j * lerp(1.5, 0.4 + h * 1.4, ouvre), (c > 1 ? 1 : -1) * (0.66 + ouvre * 0.42) + (f.b - .5) * 0.03); aPlat(o, (f.c - .5) * 0.06); o.s = 1.28; o.vif = b === 5 ? ouvre : 0;
  },
  /* Jira : un fouillis d'un côté, trois colonnes rangées de l'autre. */
  (o, f, i, t) => {
    if (i % 5 < 2) { const a = f.b * 6.283 + t * 0.2, r = 0.4 + f.a * 1.5; o.p.set(-1.75 + Math.cos(a) * r * 0.85, 0 + (f.c - .5) * 4 + Math.sin(t + i) * 0.1, Math.sin(a) * r - 0.5); o.q.setFromAxisAngle(f.axe, t * 0.4 + f.d * 6.28); o.s = 0.36; o.vif = 0; return; }
    const n = Math.floor(i / 5) * 3 + (i % 5) - 2, c = n % 3, l = Math.floor(n / 3), plein = [7, 5, 3][c]; o.p.set(0.95 + c * 1.02, 1.9 - (l % plein) * 0.68, -Math.floor(l / plein) * 0.012); debout(o, 0, -0.12, Math.PI / 2); o.s = 0.6; o.vif = c === 0 && l % plein === 0 ? 1 : 0;
  },
];
const NOTES = [0.42, 0.62, 0.36, 0.86, 0.52];
const VUES_OUTILS = [
  { c: [-3.4, 0.5, 13], v: [0, 0, 0] }, { c: [-2.4, 1.5, 11], v: [0, -1.4, 0] }, { c: [-3.4, 2.6, 15.6], v: [0, -0.6, 0] },
  { c: [-3, 0.6, 14], v: [0, -0.2, 0] }, { c: [4, 2.6, 12.5], v: [0, -0.7, 0] }, { c: [-1.5, 0.4, 14], v: [0, -0.1, 0] },
];

const FORMATIONS = [
  marches(PHOTO, 11.5), ...PAS,
  /* Le bilan : 484 feuilles, une par tâche. */
  (o, f, i) => {
    if (i >= 484) { o.p.set((f.a - .5) * 8, -3.4, (f.b - .5) * 5); aPlat(o, 0); o.s = 0; o.vif = 0; return; }
    let j = 0, n = i; while (n >= PILES[j].n) n -= PILES[j++].n;
    o.p.set(PILES[j].x + (f.a - .5) * 0.06, -3 + 0.02 + n * EP, (f.b - .5) * 0.06); aPlat(o, (f.c - .5) * 0.2); o.s = 1.3; o.vif = j === 0 ? 1 : 0;
  },
  /* Stocklear : on part de la place actuelle de chaque feuille, même si on change d'outil en plein mouvement. */
  (o, f, i, t) => {
    const x = doux(borne(vues.change * 1.5 - f.retard * 0.5)); OUTILS[vues.outil](o, f, i, t);
    if (x < 1 && f.p0) { const arc = Math.sin(x * Math.PI); o.p.lerpVectors(f.p0, v.copy(o.p), x); o.p.y += (f.c - .2) * arc * 1.6; o.p.z += (f.d - .3) * arc * 2.2; Q.copy(o.q); o.q.copy(f.q0).slerp(Q, x); o.s = lerp(f.s0, o.s, x); o.vif *= x; }
  },
  /* La voix d'Alfred */
  (o, f, i, t) => {
    const y = 1 - 2 * (i + 0.5) / N, w = Math.sqrt(1 - y * y), tour = i * 2.39996; v.set(Math.cos(tour) * w, y, Math.sin(tour) * w);
    const onde = Math.sin(y * 7 + t * 5) * 0.5 + Math.sin(tour * 3 + t * 7) * 0.5, r = 1.75 + 0.05 * Math.sin(t * 1.3 + y * 4) + vues.voix * (0.45 + onde * 0.75), c = Math.cos(t * 0.12), s = Math.sin(t * 0.12);
    o.p.set((v.x * c - v.z * s) * r, v.y * r + 0.15, (v.x * s + v.z * c) * r);
    v.copy(o.p); v.y -= 0.15; v.normalize(); v.y += 0.75; v.x += (f.a - .5) * 0.5; v.normalize(); o.q.setFromUnitVectors(Z, v); o.s = 0.44 + vues.voix * 0.12; o.vif = borne(vues.voix * onde * 1.4);
  },
  null,
  marches(TEMOINS),
];
FORMATIONS[AUSSI] = FORMATIONS[DERNIER];
const Q = new T.Quaternion();

/* Où se tient la caméra, et de quel côté de l'écran se place le sujet. */
const pas = { c: [-0.6, 0.4, 13], v: [0, -0.35, 0], x: 0.235, pli: 0.02 };
const fin = { c: [-0.4, 0.8, 15.5], v: [0, -0.3, 0], x: 0.26, pli: 0.03, m: [1.75, 0.3] };
const VUES = [
  { c: [0, 1.3, 18.5], v: [0, 1.72, 0], x: 0, pli: 0.04, m: [1.3, -0.12] }, pas, pas, pas, pas, pas, pas,
  { c: [-2.4, 1.6, 15], v: [0.2, -0.5, 0], x: 0.24, pli: 0, m: [1.9, 0.24] },
  { c: vues.sc, v: vues.sv, x: 0.24, pli: 0.004, m: [2.1, 0.35] },
  { c: [0, 0.6, 11.5], v: [0, 0.1, 0], x: 0.21, pli: 0.03 }, fin, fin,
];
export function choisirOutil(n) {
  if (n === vues.outil) return;
  feuilles.donnees.forEach(f => { f.p0 = (f.p0 || new T.Vector3()).copy(f.p); f.q0 = (f.q0 || new T.Quaternion()).copy(f.q); f.s0 = f.s; });
  vues.outil = n; vues.change = calme ? 1 : 0; if (n === 1) setTimeout(() => chaise.examiner(), 900);
}

/* ---------- La chaise du litige ---------- */
const laque = c => new T.MeshPhysicalMaterial({ color: c, roughness: 0.32, clearcoat: 0.6, clearcoatRoughness: 0.25 });
const ombrer = o => { o.traverse(m => { if (m.isMesh) m.castShadow = m.receiveShadow = !petit; }); return o; };
const chaise = (() => {
  const g = new T.Group(), jaune = laque("#ffc91f"), bois = laque("#f3d3b0");
  const assise = new T.Mesh(new T.RoundedBoxGeometry(1.7, 0.2, 1.6, 5, 0.09), jaune); assise.position.y = 1.55;
  const dossier = new T.Mesh(new T.RoundedBoxGeometry(1.7, 0.85, 0.17, 5, 0.08), jaune); dossier.position.set(0, 2.95, -0.76); dossier.rotation.x = -0.1;
  g.add(assise, dossier);
  const pieds = [[-.68, .62], [.68, .62], [-.68, -.62], [.68, -.62]].map(([x, z]) => {
    const p = new T.Mesh(new T.CylinderGeometry(0.085, 0.06, 1.5, 20), bois); p.position.set(x, 0.75, z); g.add(p); return p;
  });
  for (const x of [-.68, .68]) { const m = new T.Mesh(new T.CylinderGeometry(0.065, 0.075, 1.4, 18), bois); m.position.set(x, 2.25, -0.7); m.rotation.x = -0.1; g.add(m); }
  const rayure = new T.Group();
  for (const [x, z, l, r] of [[-.1, .1, 1.05, .5], [.12, .22, .7, .62], [.05, -.1, .5, .4]]) { const m = new T.Mesh(new T.BoxGeometry(l, 0.012, 0.035), new T.MeshBasicMaterial({ color: "#7a1030" })); m.position.set(x, 1.655, z); m.rotation.y = r; rayure.add(m); }
  g.add(rayure); ombrer(g); g.position.y = -3; scene.add(g);
  const trait = new T.Mesh(new T.TorusGeometry(1.55, 0.022, 8, 90), new T.MeshBasicMaterial({ color: "#ffffff" })); trait.rotation.x = Math.PI / 2; trait.visible = false; scene.add(trait);
  let scan = -1, penche = 0, vers = 0;
  return {
    g, montrer(q) { pieds[1].visible = q !== "pied"; rayure.visible = q === "rayure"; vers = q === "pied" ? 1 : 0; },
    examiner() { scan = 0; },
    maj(dt, la) {
      g.visible = la > 0.01; if (!g.visible) { trait.visible = false; return; }
      const s = doux(la); g.scale.setScalar(s); penche = amorti(penche, vers, 6, dt);
      g.rotation.set(penche * 0.1, 0.5 + Math.sin(temps * 0.35) * 0.7, -penche * 0.12); g.position.y = -2.98;
      if (scan >= 0) { scan += dt / 1.3; trait.visible = true; trait.position.y = -3 + 3.5 * (1 - Math.abs(scan % 2 - 1)); if (scan > 2) { scan = -1; trait.visible = false; } }
    },
  };
})();
chaise.montrer("pied");

/* ---------- L'équipe ---------- */
/* Profil lissé, sinon les reflets du vernis montrent des facettes. */
const lisse = pts => { const s = []; for (let i = 0; i < pts.length - 1; i++) { const [a, b, c, d] = [-1, 0, 1, 2].map(k => pts[Math.min(pts.length - 1, Math.max(0, i + k))]); for (let n = 0; n < 6; n++) { const t = n / 6; s.push([0, 1].map(j => Math.max(0, 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)))); } } s.push(pts[pts.length - 1]); return s; };
const galbe = new T.LatheGeometry(lisse([[0, 0], [.3, .015], [.52, .1], [.66, .28], [.7, .5], [.66, .75], [.54, 1], [.44, 1.18], [.415, 1.34], [.405, 1.5], [.36, 1.68], [.25, 1.82], [.11, 1.89], [0, 1.9]]).map(p => new T.Vector2(...p)), petit ? 40 : 72);
const partage = {}, garder = (cle, f) => partage[cle] ??= f(), D = petit ? 0.6 : 1, seg = n => Math.max(6, Math.round(n * D));
const G = {
  oeil: new T.SphereGeometry(0.062, seg(18), seg(14)), bouche: new T.TorusGeometry(0.06, 0.016, 8, seg(20), Math.PI), main: new T.SphereGeometry(0.13, seg(20), seg(16)),
};
const noir = new T.MeshPhysicalMaterial({ color: "#2b0a1e", roughness: 0.15, clearcoat: 1 });
const vernis = c => garder(c, () => laque(c));
/* Le ventre clair est peint dans la matière du corps : contour net, sans pièce en plus. */
const robe = c => garder("robe" + c, () => {
  const m = laque(c); m.customProgramCacheKey = () => "robe";
  m.onBeforeCompile = s => {
    s.vertexShader = "varying vec3 vLieu;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n vLieu = position;");
    s.fragmentShader = "varying vec3 vLieu;\n" + s.fragmentShader.replace("#include <color_fragment>", "#include <color_fragment>\n { float d = length(vec2(vLieu.x, (vLieu.y - 0.56) * 0.94)), a = fwidth(d) + 0.002; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0, 0.92, 0.86), (1.0 - smoothstep(0.33 - a, 0.33 + a, d)) * step(0.0, vLieu.z)); }");
  };
  return m;
});
/* Chapeaux et accessoires : chaque bot se reconnaît de loin. */
const COIFFES = {
  beret: (c, m) => { const o = m(new T.SphereGeometry(0.4, seg(28), 14), c); o.scale.set(1, 0.32, 1); o.position.set(0.07, 1.86, 0); o.rotation.z = -0.2; },
  lunettes: (c, m) => { for (const x of [-.16, .16]) m(new T.TorusGeometry(0.115, 0.018, 10, seg(28)), c).position.set(x, 1.45, 0.42); },
  casquette: (c, m) => { m(new T.SphereGeometry(0.385, seg(28), 14, 0, 6.3, 0, 1.57), c).position.y = 1.6; m(new T.CylinderGeometry(0.3, 0.3, 0.035, seg(28)), c).position.set(0, 1.62, 0.33); },
  casque: (c, m) => { m(new T.TorusGeometry(0.43, 0.04, 12, seg(40), Math.PI), c).position.y = 1.5; for (const s of [-1, 1]) { const o = m(new T.CylinderGeometry(0.13, 0.13, 0.1, seg(24)), c); o.rotation.z = Math.PI / 2; o.position.set(s * 0.43, 1.5, 0); } const p = m(new T.CylinderGeometry(0.014, 0.014, 0.42, 8), c); p.position.set(-0.3, 1.3, 0.24); p.rotation.set(1.1, 0, -0.75); m(new T.SphereGeometry(0.045, 12, 10), c).position.set(-0.14, 1.22, 0.42); },
  explorateur: (c, m) => { m(new T.CylinderGeometry(0.6, 0.62, 0.04, seg(40)), c).position.y = 1.66; const o = m(new T.SphereGeometry(0.37, seg(28), 14, 0, 6.3, 0, 1.57), c); o.position.y = 1.66; o.scale.y = 0.95; },
  melon: (c, m) => { m(new T.CylinderGeometry(0.5, 0.5, 0.045, seg(36)), c).position.y = 1.68; const o = m(new T.SphereGeometry(0.35, seg(28), 14, 0, 6.3, 0, 1.57), c); o.position.y = 1.68; o.scale.y = 1.15; },
  haut: (c, m) => { m(new T.CylinderGeometry(0.48, 0.48, 0.045, seg(36)), c).position.y = 1.74; m(new T.CylinderGeometry(0.33, 0.29, 0.52, seg(32)), c).position.y = 2.0; },
  aviateur: (c, m) => { m(new T.SphereGeometry(0.42, seg(32), 16, 0, 6.3, 0, 1.5), c).position.y = 1.53; for (const x of [-.15, .15]) { const o = m(new T.TorusGeometry(0.11, 0.03, 10, seg(28)), "#ffd21f"); o.position.set(x, 1.73, 0.42); o.rotation.x = -0.6; } },
  antenne: (c, m) => { m(new T.CylinderGeometry(0.018, 0.018, 0.34, 8), c).position.y = 2.03; m(new T.SphereGeometry(0.08, 16, 12), c).position.y = 2.24; },
  bonnet: (c, m) => { const o = m(new T.SphereGeometry(0.4, seg(28), 14, 0, 6.3, 0, 1.57), c); o.position.y = 1.62; o.scale.y = 0.95; m(new T.SphereGeometry(0.1, 16, 12), "#fff6ee").position.y = 2.04; },
  noeud: (c, m) => { for (const s of [-1, 1]) { const o = m(new T.SphereGeometry(0.12, 16, 12), c); o.scale.set(1.15, 0.75, 0.5); o.position.set(s * 0.12, 1.13, 0.47); } m(new T.SphereGeometry(0.055, 12, 10), c).position.set(0, 1.13, 0.52); },
  loupe: (c, m) => { const o = m(new T.TorusGeometry(0.21, 0.035, 12, seg(36)), c); o.position.set(0.82, 1.32, 0.4); const p = m(new T.CylinderGeometry(0.032, 0.032, 0.42, 12), c); p.position.set(0.76, 0.93, 0.36); p.rotation.z = -0.16; },
  crayon: (c, m) => { const o = m(new T.CylinderGeometry(0.05, 0.05, 0.62, 12), c); o.position.set(-0.76, 1.05, 0.34); o.rotation.z = 0.3; },
};
function creerBot([nom, couleur, ...coiffes]) {
  const g = new T.Group(), corps = new T.Group(), peau = vernis(couleur), pose = (geo, c) => { const o = new T.Mesh(geo, vernis(c)); corps.add(o); return o; };
  corps.add(new T.Mesh(galbe, robe(couleur)));
  const yeux = [-.15, .15].map(x => { const o = new T.Mesh(G.oeil, noir); o.position.set(x, 1.45, 0.385); o.scale.z = 0.5; corps.add(o); return o; });
  const bouche = new T.Mesh(G.bouche, noir); bouche.position.set(0, 1.34, 0.41); bouche.rotation.z = Math.PI; corps.add(bouche);
  const mains = [-1, 1].map(s => { const m = new T.Mesh(G.main, peau); m.position.set(s * 0.68, 0.82, 0.2); corps.add(m); return m; });
  coiffes.forEach(([t, c]) => COIFFES[t](c, pose));
  g.add(corps); ombrer(g); scene.add(g);
  return { nom, g, corps, yeux, mains, saut: 0, salut: 0, phase: alea() * 6, retard: alea(), tenu: coiffes.some(c => c[0] === "loupe") };
}
const EQUIPE = [
  ["Research Agent", "#ff5eb1", ["loupe", "#2b0a1e"], ["beret", "#8c1238"]], ["Chief", "#ff781c", ["noeud", "#8c1238"], ["lunettes", "#2b0a1e"]],
  ["Chasseur d’économies", "#ffaf38", ["explorateur", "#8a5a2b"]], ["GitPilote", "#94a3b8", ["aviateur", "#6b3a1f"]],
  ["Secréta Meet", "#1cc3b0", ["casque", "#2b0a1e"], ["crayon", "#ffd21f"]], ["AgentEval", "#a97efe", ["lunettes", "#ffd21f"], ["antenne", "#ffd21f"]],
  ["CEO", "#fff6ee", ["haut", "#2b0a1e"]], ["Project Manager", "#ff3e51", ["casquette", "#ffd21f"]], ["Assistant mails", "#2a92fe", ["melon", "#2b0a1e"], ["noeud", "#ffd21f"]],
  ["Idées Projets", "#1cc3b0", ["antenne", "#ffd21f"]], ["Veille Rakazo", "#ff5eb1", ["bonnet", "#2a92fe"]], ["Studio Créa", "#ffaf38", ["beret", "#d6184a"]], ["GitHub Manager", "#2a92fe", ["casquette", "#fff6ee"]],
  ["Calculation Bot", "#a97efe", ["noeud", "#2b0a1e"]], ["Calendar & Scheduling", "#ff781c", ["bonnet", "#fff6ee"]], ["Browser Automation", "#94a3b8", ["antenne", "#ff3e51"]], ["File & Knowledge Manager", "#ffaf38", ["lunettes", "#8c1238"]],
  ["Notification Manager", "#ff3e51", ["antenne", "#fff6ee"], ["bonnet", "#8c1238"]], ["Prospection", "#a27952", ["melon", "#fff6ee"]], ["Plume", "#ff9db4", ["beret", "#2b0a1e"], ["crayon", "#ffd21f"]],
].map(creerBot);
export const bots = { feter() { EQUIPE.forEach((b, i) => setTimeout(() => { b.saut = 1; b.salut = 1; }, (i * 53) % 420)); } };

function majBots(t, dt, i0, i1, u) {
  const devant = Math.round(vues.k) - 1;
  EQUIPE.forEach((b, i) => {
    const x = doux(borne(u * 1.35 - b.retard * 0.35)), A = place(i0, i), B = place(i1, i), s = lerp(A.s, B.s, x); b.g.visible = s > 0.02; b.s = s; if (!b.g.visible) return;
    b.saut = Math.max(0, b.saut - dt * 1.7); b.salut = Math.max(0, b.salut - dt * 0.55);
    const h = Math.sin(b.saut * Math.PI), respire = calme ? 0 : Math.sin(t * 2 + b.phase), loin = Math.hypot(B.x - A.x, B.z - A.z, B.y - A.y);
    b.g.position.set(lerp(A.x, B.x, x), lerp(A.y, B.y, x) + Math.abs(Math.sin(x * Math.PI * 2)) * Math.min(0.9, loin * 0.2) + h * 0.55 * s, lerp(A.z, B.z, x)); b.g.scale.setScalar(s);
    b.g.rotation.y = lerp(A.r, B.r, x) + pointeur.x * 0.3 - b.g.position.x * 0.03;
    b.corps.rotation.z = respire * 0.03; b.corps.scale.set(1 + respire * 0.006 - h * 0.05, 1 - respire * 0.008 + h * 0.08, 1 + respire * 0.006 - h * 0.05);
    const cligne = calme || Math.sin(t * 0.9 + b.phase * 3) < 0.992 ? 1 : 0.1; b.yeux.forEach(y => { y.scale.y = cligne; });
    b.mains.forEach((m, j) => { const leve = b.salut > 0 || (i === devant && !j && Math.sin(t * 0.5) > 0.2); const y = b.tenu && j ? 0.86 : 0.82 + (leve ? 0.62 + Math.sin(t * 9 + j * 3) * 0.1 : 0); m.position.y = amorti(m.position.y, y, 10, dt); });
  });
}

/* ---------- Pointeur : les bots suivent du regard ; celui qu'on survole saute et dit son nom ---------- */
const pointeur = { x: 0, y: 0, vx: 0, vy: 0, px: -1, py: -1, neuf: false };
const viser = ev => { pointeur.vx = ev.clientX / innerWidth * 2 - 1; pointeur.vy = ev.clientY / innerHeight * 2 - 1; pointeur.px = ev.clientX; pointeur.py = ev.clientY; pointeur.neuf = ev.target === toile || ev.target === racine || ev.target === document.body; };
addEventListener("pointermove", viser, { passive: true }); addEventListener("pointerdown", viser, { passive: true });
let survol = null;
function survoler() {
  let mieux = null, d = 1e9;
  if (pointeur.neuf) for (const b of EQUIPE) if (b.g.visible && b.s > 0.5) {
    v.copy(b.g.position); v.y += b.s * 0.95; const z = v.distanceTo(camera.position); v.project(camera);
    const r = b.s * 0.95 / (z * 0.2867) * H / 2, dx = ((v.x + 1) / 2 * L - pointeur.px) / (r * 0.72), dy = ((1 - v.y) / 2 * H - pointeur.py) / r, q = dx * dx + dy * dy; if (q < 1 && z + q < d) { d = z + q; mieux = b; }
  }
  if (mieux && mieux !== survol) { mieux.saut = 0.75; mieux.salut = 0.7; }
  survol = mieux;
}

/* ---------- Défilement ---------- */
const chapitres = [...document.querySelectorAll("[data-chapitre]")], textes = chapitres.map(c => c.querySelector(".scene"));
/* Les bots tiennent dans un seul chapitre : la scène y passe de la formation 1 à la formation 6. */
const DEBUTS = [0, 1, 7, 8, 9, 10, 11], FINS = [0, 6, 7, 8, 9, 10, 11], lignes = [...document.querySelectorAll("#equipe li")];
const heure = document.getElementById("heure"), etiquettes = [...document.querySelectorAll(".etiquette")];
function position() {
  const h = innerHeight; let k = 0;
  chapitres.forEach((s, i) => {
    if (!i) return;
    const r = s.getBoundingClientRect(), u = borne((h * 0.98 - r.top) / (h * 0.86)); if (u <= 0) return;
    k = lerp(FINS[i - 1], DEBUTS[i], u);
    if (u === 1 && FINS[i] > DEBUTS[i]) { // chaque bot tient sa pose un moment, puis laisse la place au suivant
      const n = FINS[i] - DEBUTS[i], x = borne((h * 0.12 - r.top) / (r.height - h * 0.86) * (n + 1) - 0.5, 0, n), a = Math.floor(x); k += a + borne((x - a - 0.25) * 2);
    }
  });
  return k;
}
const etiqueter = (el, texte, x, y, z) => { v.set(x, y, z).project(camera); if (el.textContent !== texte) el.textContent = texte; el.style.opacity = 1; el.style.transform = `translate(${borne((v.x + 1) / 2 * L, 70, L - 70).toFixed(1)}px,${((1 - v.y) / 2 * H).toFixed(1)}px) translate(-50%,-100%)`; };

/* ---------- Image par image ---------- */
const A = { p: new T.Vector3(), q: new T.Quaternion(), s: 1, vif: 0 }, B = { p: new T.Vector3(), q: new T.Quaternion(), s: 1, vif: 0 };
const mat4 = new T.Matrix4(), taille = new T.Vector3(), fond = new T.Color(), melange = new T.Color(), halo = new T.Color(), c1 = new T.Vector3(), c2 = new T.Vector3();
let L = 0, H = 0, avant = 0, densite = Math.min(petit ? 1.5 : 1.75, devicePixelRatio || 1), lentes = 0, mesurees = 0, premiere = true;

function cadre() { L = innerWidth; H = toile.clientHeight || innerHeight; rendu.setPixelRatio(densite); rendu.setSize(L, H, false); camera.aspect = L / H; }

/* Couleur du ciel, horloge et apparition des textes : marche aussi sans carte graphique. */
function ambiance(k, i0, u) {
  fond.lerpColors(CIEL[i0], CIEL[i0 + 1], u); halo.lerpColors(LUEUR[i0], LUEUR[i0 + 1], u);
  racine.style.setProperty("--ciel", "#" + fond.getHexString()); racine.style.setProperty("--halo", "#" + halo.getHexString()); racine.classList.toggle("nuit", NUIT(k));
  const clair = chapitres[5].getBoundingClientRect(); racine.classList.toggle("blanc", clair.top <= 0 && clair.bottom > 80); // la barre devient opaque sur la partie blanche
  textes.forEach((x, n) => { if (x) { const la = borne((0.5 - Math.max(DEBUTS[n] - k, k - FINS[n], 0)) * 5).toFixed(2); if (x.la !== la) { x.la = la; x.style.setProperty("--la", la); x.style.visibility = la === "0.00" ? "hidden" : ""; } } });
  const actif = borne(Math.round(k), 1, 6) - 1; lignes.forEach((x, n) => x.classList.toggle("actif", n === actif));
  const j = borne(k, 0, 6), a = Math.floor(j), m = Math.round(lerp(HEURES[a], HEURES[a + 1], doux(j - a)) * 60), txt = String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0"); if (heure.textContent !== txt) heure.textContent = txt;
}

function image(ms) {
  requestAnimationFrame(image);
  const brut = (ms - avant) / 1000; avant = ms;
  const dt = Math.min(0.05, brut || 0.016); if (!calme) temps += dt;
  const vise = position(); vues.k = premiere || calme ? vise : amorti(vues.k, vise, 7, dt); if (Math.abs(vues.k - vise) < 0.0005) vues.k = vise; premiere = false;
  const k = vues.k, i0 = Math.min(DERNIER - 1, Math.floor(k)), u = k - i0, i1 = i0 + 1;
  ambiance(k, i0, u);
  if (!rendu || document.hidden || !L) return;
  if (k > AUSSI - 0.02 && k < AUSSI + 0.02) { etiquettes.forEach(x => { x.style.opacity = 0; }); return; } // la partie claire couvre tout l'écran

  vues.change = Math.min(1, vues.change + dt / 1.25);
  const vo = VUES_OUTILS[vues.outil]; for (let j = 0; j < 3; j++) { vues.sc[j] = amorti(vues.sc[j], vo.c[j], 4, dt); vues.sv[j] = amorti(vues.sv[j], vo.v[j], 4, dt); }
  const parle = calme ? 0.25 : Math.sin(temps * 0.6) > -0.35 ? 0.25 + Math.abs(Math.sin(temps * 5.1) * Math.sin(temps * 2.3)) * 0.6 : 0; vues.voix = amorti(vues.voix, parle, 9, dt);
  pointeur.x = amorti(pointeur.x, pointeur.vx, 3, dt); pointeur.y = amorti(pointeur.y, pointeur.vy, 3, dt);

  const Va = VUES[i0], Vb = VUES[i1], w = doux(u), large = L > 900;
  const ma = Va.m || [1.5, 0.13], mb = Vb.m || [1.5, 0.13]; // téléphone : recul et hauteur du sujet
  const etroit = Math.max(1, 0.5 / camera.aspect), recul = large ? Math.max(1, i0 === 0 ? lerp(1.5 / camera.aspect, 1, w) : 1) : lerp(ma[0], mb[0], w) * etroit;
  c1.fromArray(Va.c).lerp(v.fromArray(Vb.c), w); c2.fromArray(Va.v).lerp(v.fromArray(Vb.v), w);
  c1.sub(c2).multiplyScalar(recul * (1 + (i0 ? Math.sin(w * Math.PI) * 0.1 : 0))).add(c2); c1.x += pointeur.x * 0.6; c1.y -= pointeur.y * 0.3;
  camera.position.copy(c1); camera.lookAt(c2);
  camera.setViewOffset(L, H, large ? -lerp(Va.x, Vb.x, w) * L : 0, large ? 0 : H * lerp(ma[1], mb[1], w) * (L > 600 ? 0.72 : 1), L, H);
  soleil.intensity = NUIT(k) ? 2.3 : 2.6; ciel.intensity = amorti(ciel.intensity, NUIT(k) ? 1 : 1.5, 4, dt);
  feuilles.uniformes.uPli.value = lerp(Va.pli, Vb.pli, w) + Math.sin(w * Math.PI) * 0.06; feuilles.uniformes.uTemps.value = temps;
  sol.material.opacity = 0.2;

  /* Le jaune désigne la réponse : ailleurs que dans la photo et la convention, le papier jaune redevient blanc. */
  const sobre = borne(Math.min(k, DERNIER - k) * 2); melange.lerpColors(PAPIER[1], PAPIER[0], sobre);
  const eclat = (k > 2.5 && k < 3.5) || (k > 8.5 && k < 9.5) ? ROUGE : VIF;
  const FA = FORMATIONS[i0], FB = FORMATIONS[i1], liste = feuilles.donnees;
  for (let i = 0; i < N; i++) {
    const f = liste[i], x = doux(borne(u * 1.55 - f.retard * 0.55));
    if (x < 1) FA(A, f, i, temps); if (x > 0) FB(B, f, i, temps);
    let r = A;
    if (x >= 1) r = B;
    else if (x > 0) {
      const arc = Math.sin(x * Math.PI);
      A.p.lerp(B.p, x); A.p.x += (f.b - .5) * arc * 2.6; A.p.y += (f.c - .1) * arc * 1.8; A.p.z += (f.d - .5) * arc * 3;
      A.q.slerp(B.q, x); A.s = lerp(A.s, B.s, x); A.vif = lerp(A.vif, B.vif, x);
    }
    (f.p ||= new T.Vector3()).copy(r.p); (f.q ||= new T.Quaternion()).copy(r.q); f.s = r.s;
    taille.setScalar(r.s); mat4.compose(r.p, r.q, taille); feuilles.setMatrixAt(i, mat4);
    f.vif = amorti(f.vif, r.vif, 9, dt); f.teinte.lerpColors(f.jaune && sobre > 0 ? melange : f.couleur, eclat, borne(f.vif)); feuilles.setColorAt(i, f.teinte);
  }
  feuilles.instanceMatrix.needsUpdate = feuilles.instanceColor.needsUpdate = true;

  const pres = n => borne(1 - Math.abs(k - n) * 2.2);
  chaise.maj(dt, vues.outil === 1 ? Math.min(pres(8), borne(vues.change * 2 - 0.6)) : pres(8) * borne(1 - vues.change * 4) * (vues.avant === 1 ? 1 : 0)); if (vues.change === 1) vues.avant = vues.outil;
  majBots(temps, dt, i0, i1, u); camera.updateMatrixWorld(); survoler();
  const ici = etat.langue === "fr" ? 0 : 1; etiquettes.forEach(x => { x.style.opacity = 0; });
  if (pres(7) > 0.7) PILES.forEach((p, j) => etiqueter(etiquettes[j], p.t[ici], p.x, sommet(p) + 1.72, 0));
  else if (survol) etiqueter(etiquettes[0], survol.nom, survol.g.position.x, survol.g.position.y + survol.s * 2.3, survol.g.position.z);
  else if (pres(8) > 0.7 && vues.outil === 2 && vues.change > 0.8) etiqueter(etiquettes[0], ["À appeler en premier", "Call first"][ici], 1.45, -3 + NOTES[3] * 5.2 + 0.5, 0.25);
  rendu.render(scene, camera);

  /* Machine lente : on allège l'image plutôt que de saccader. */
  if (brut < 0.25 && ++mesurees > 30) { lentes += brut > 0.026 ? 1 : -0.5; lentes = Math.max(0, lentes); if (lentes > 45) { lentes = 0; if (densite > 1) { densite = 1; cadre(); } else if (soleil.castShadow) { soleil.castShadow = false; } } }
}

if (rendu) {
  rendu.toneMapping = T.NeutralToneMapping; rendu.shadowMap.enabled = !petit;
  const p = new T.PMREMGenerator(rendu); scene.environment = p.fromScene(new T.RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.42;
  cadre(); new ResizeObserver(cadre).observe(toile);
}
requestAnimationFrame(image);
export { vues, rendu };
