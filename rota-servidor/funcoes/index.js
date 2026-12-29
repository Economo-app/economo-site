"use strict";
const { initializeApp } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");
const { getAuth } = require("firebase-admin/auth");
const { GoogleAuth } = require("google-auth-library");
const { rota, falha, SITES, CONTA_DIA, TESTE_DIA } = require("./nucleo");
initializeApp({ projectId: "economo-app" });
const ga = new GoogleAuth({ scopes: "https://www.googleapis.com/auth/cloud-platform" });
const uso = { db: getFirestore(), buscar: fetch, chave: () => ga.getAccessToken() };
exports.rota = async (req, res) => {
  const site = req.get("origin"); res.set("Vary", "Origin"); res.set("Cache-Control", "no-store");
  if (SITES.includes(site)) { res.set("Access-Control-Allow-Origin", site); res.set("Access-Control-Allow-Headers", "authorization,content-type"); res.set("Access-Control-Allow-Methods", "POST"); res.set("Access-Control-Max-Age", "3600"); }
  if (req.method === "OPTIONS") return res.status(204).send("");
  try {
    if (req.method !== "POST") throw falha("pedido", 405);
    const b = req.body || {};
    // teste da instalação: rota fixa, no máximo 5 por dia
    if (b.teste === 1) return res.json({ pronto: true, ...await rota({ de: { cid: "Araputanga", uf: "MT" }, para: { cid: "Reserva do Cabaçal", uf: "MT" } }, "teste", TESTE_DIA, uso) });
    const m = String(req.get("authorization") || "").match(/^Bearer (.+)$/); if (!m) throw falha("entrar", 401);
    let u; try { u = await getAuth().verifyIdToken(m[1]); } catch (e) { throw falha("entrar", 401); }
    res.json(await rota(b, u.uid, CONTA_DIA, uso));
  } catch (e) {
    if (!e.cod || e.cod === "google") console.error("rota", e.cod || "", e.det || (e.cod ? "" : e.message));   // nunca registra de onde a pessoa sai nem para onde vai
    res.status(e.st || 500).json({ erro: e.cod || "interno", ...(e.det ? { det: e.det } : {}) });
  }
};
