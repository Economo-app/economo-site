"use strict";
// Mede a rota pelo Google Maps (Routes API). Não guarda localização, rota nem resultado: só conta quantos pedidos já foram feitos.
const MES_MAX = 9000, CONTA_DIA = 25, TESTE_DIA = 5;   // o Google dá 10.000 por mês sem cobrar; aqui para em 9.000
const SITES = ["https://pricecity.com.br", "https://www.pricecity.com.br", "https://economo-app.web.app", "https://economo-app.firebaseapp.com"];
const HOST_MAPA = /^(maps\.app\.goo\.gl|goo\.gl|maps\.google\.com|maps\.google\.com\.br|www\.google\.com|google\.com|www\.google\.com\.br)$/;
const falha = (cod, st) => Object.assign(new Error(cod), { cod, st });
const num = v => typeof v === "number" && isFinite(v) ? v : NaN;
function ponto(la, lo) { la = num(la); lo = num(lo); return Math.abs(la) <= 90 && Math.abs(lo) <= 180 && !(la === 0 && lo === 0) ? { la, lo } : null; }
const txt = (v, n) => String(typeof v === "string" ? v : "").replace(/[\u0000-\u001f]+/g, " ").replace(/\s+/g, " ").trim().slice(0, n);
function linkOk(u) { try { const x = new URL(u); return x.protocol === "https:" && !x.port && !x.username && HOST_MAPA.test(x.hostname) && (x.hostname !== "goo.gl" || x.pathname.startsWith("/maps")) ? x : null; } catch (e) { return null; } }
// tira do endereço do mapa o ponto exato do lugar, ou o texto do endereço
function lerMapa(u) {
  let s = String(u); try { s = decodeURIComponent(s); } catch (e) {}
  const p = [...s.matchAll(/!3d(-?\d{1,2}\.\d+)!4d(-?\d{1,3}\.\d+)/g)].pop(); if (p) return { p: ponto(+p[1], +p[2]) };
  const x = linkOk(u); if (!x) return null;
  const q = x.searchParams.get("q") || x.searchParams.get("query") || x.searchParams.get("destination") || (x.pathname.match(/\/maps\/(?:search|place)\/([^/@]+)/) || [])[1] || "";
  let t = q.replace(/\+/g, " "); try { t = decodeURIComponent(t); } catch (e) {}
  const c = t.match(/^\s*(-?\d{1,2}\.\d+)\s*,\s*(-?\d{1,3}\.\d+)\s*$/); if (c) return { p: ponto(+c[1], +c[2]) };
  const a = s.match(/\/@(-?\d{1,2}\.\d+),(-?\d{1,3}\.\d+)/); if (a && /\/place\//.test(s)) return { p: ponto(+a[1], +a[2]) };
  return t.trim().length > 5 ? { t: txt(t, 200) } : null;
}
async function abrirLink(u, buscar) {
  let x = linkOk(u);
  for (let i = 0; i < 5 && x; i++) {
    const r = lerMapa(x.href); if (r && (r.p || r.t)) return r;
    let R; try { R = await buscar(x.href, { redirect: "manual", signal: AbortSignal.timeout(5000) }); } catch (e) { return null; }
    const l = R.headers.get("location"); if (!l) return null;
    try { x = linkOk(new URL(l, x.href).href); } catch (e) { return null; }
  }
  return null;
}
const dataEm = (d, tz) => new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
async function contar(db, quem, max, agora) {
  const ref = db.doc("segredos/rota"), mes = dataEm(agora, "America/Los_Angeles").slice(0, 7), dia = dataEm(agora, "America/Cuiaba");   // o mês da cobrança do Google vira no horário da Califórnia
  await db.runTransaction(async t => {
    const s = await t.get(ref), v = (s.exists && s.data()) || {}, n = v.mes === mes ? +v.n || 0 : 0, u = v.dia === dia && v.u ? { ...v.u } : {};
    if (n >= MES_MAX) throw falha("mes", 429);
    if ((u[quem] || 0) >= max) throw falha("dia", 429);
    u[quem] = (u[quem] || 0) + 1; t.set(ref, { mes, n: n + 1, dia, u });
  });
}
const onde = o => o.p ? { location: { latLng: { latitude: o.p.la, longitude: o.p.lo } } } : { address: o.t };
async function rota(corpo, quem, max, { db, buscar, chave, agora = new Date() }) {
  const b = corpo && typeof corpo === "object" ? corpo : {}, o = b.de || {}, d = b.para || {};
  const pt = ponto(o.la, o.lo), cid = txt(o.cid, 80), uf = /^[A-Z]{2}$/.test(o.uf) ? o.uf : "";
  const de = pt ? { p: pt } : cid && uf ? { t: `${cid}, ${uf}, Brasil` } : null;
  const nome = [txt(d.n, 80), txt(d.end, 120), txt(d.cid, 80), /^[A-Z]{2}$/.test(d.uf) ? d.uf : ""].filter(Boolean).join(", ");
  if (!de || (!nome && !d.maps)) throw falha("pedido", 400);
  await contar(db, quem, max, agora);
  let para = d.maps ? await abrirLink(txt(d.maps, 1500), buscar) : null;
  if (!para || (!para.p && !para.t)) para = nome ? { t: nome + ", Brasil" } : null;
  if (!para) throw falha("lugar", 422);
  let R; try {
    R = await buscar("https://routes.googleapis.com/directions/v2:computeRoutes", {
      method: "POST", signal: AbortSignal.timeout(10000),
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + await chave(), "X-Goog-User-Project": "economo-app", "X-Goog-FieldMask": "routes.distanceMeters,routes.duration,geocodingResults" },
      body: JSON.stringify({ origin: onde(de), destination: onde(para), travelMode: "DRIVE", routingPreference: "TRAFFIC_UNAWARE", languageCode: "pt-BR", regionCode: "br", units: "METRIC" })   // só o básico: é a faixa com 10.000 grátis
    });
  } catch (e) { throw falha("google", 502); }
  const J = await R.json().catch(() => ({}));
  if (!R.ok) { const e = falha(R.status === 429 ? "mes" : R.status === 400 || R.status === 404 ? "lugar" : "google", R.status === 429 ? 429 : 502); e.det = R.status + " " + String((J.error && J.error.status) || ""); throw e; }
  const r = (J.routes || [])[0]; if (!r) throw falha("lugar", 422);
  const g = J.geocodingResults && J.geocodingResults.destination, tipos = (g && g.type) || [];
  // sem o ponto exato do lugar, o Google pode ter medido só até a cidade: avisa em vez de fingir precisão
  const soCidade = !para.p && (!g || tipos.some(t => /^(locality|administrative_area|political|country)/.test(t))), incerto = !para.p && (soCidade || !!(g && g.partialMatch));
  return { km: Math.round((+r.distanceMeters || 0) / 100) / 10, min: Math.round((parseFloat(r.duration) || 0) / 60), incerto, soCidade };
}
module.exports = { rota, lerMapa, abrirLink, linkOk, contar, falha, SITES, MES_MAX, CONTA_DIA, TESTE_DIA };
