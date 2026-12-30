/* Langue, outils Stocklear et convention de stage. */
import { etat, bots, choisirOutil } from "./scene.js";

const $ = id => document.getElementById(id), racine = document.documentElement;
const fr = () => racine.lang === "fr", dire = (a, b) => fr() ? a : b;
const relire = c => { try { return localStorage.getItem(c); } catch { return null; } };

/* ---------- Langue ---------- */
function langue(l) { racine.lang = l; $("langue").setAttribute("aria-label", l === "fr" ? "Read in English" : "Lire en français"); $("entreprise").placeholder = dire("Votre entreprise", "Your company"); etat.langue = l; }
langue(relire("langue") || (/^fr/i.test(navigator.language) ? "fr" : "en"));
$("langue").addEventListener("click", () => { langue(fr() ? "en" : "fr"); try { localStorage.setItem("langue", racine.lang); } catch {} });

/* ---------- Stocklear : un outil ouvert à la fois ---------- */
const outils = [...document.querySelectorAll("[data-outil]")];
outils.forEach((b, n) => b.addEventListener("click", () => {
  outils.forEach((x, i) => { x.setAttribute("aria-expanded", String(i === n)); $("outil-" + i).hidden = i !== n; });
  choisirOutil(n);
}));

/* ---------- La convention ---------- */
let saut = 0;
$("entreprise").addEventListener("input", () => { clearTimeout(saut); saut = setTimeout(() => { if ($("entreprise").value.trim()) bots.feter(); }, 450); });
$("convention").addEventListener("submit", ev => {
  ev.preventDefault(); bots.feter();
  const nom = $("entreprise").value.trim();
  const sujet = dire("Stage en IA et automatisation", "AI and automation internship") + (nom ? ` : ${nom}`.replace(" :", dire(" :", ":")) : "");
  const corps = dire(
    `Bonjour Ethan,\n\n${nom ? `Je vous écris de la part de ${nom}. ` : ""}Nous aimerions vous rencontrer au sujet d’un stage de six mois à Montréal, à partir de mars 2027.\n\nVoici mes disponibilités : `,
    `Hi Ethan,\n\n${nom ? `I’m writing from ${nom}. ` : ""}We’d like to meet you about a six-month internship in Montréal, starting March 2027.\n\nHere is when I’m available: `);
  location.href = `mailto:ethan.petain@gmail.com?subject=${encodeURIComponent(sujet)}&body=${encodeURIComponent(corps)}`;
});
$("copier").addEventListener("click", async () => { try { await navigator.clipboard.writeText("ethan.petain@gmail.com"); $("copie").hidden = false; } catch { getSelection().selectAllChildren($("adresse")); } });
