"use strict";
/* Carteiro dos avisos do Price City. Sem segredo nenhum neste arquivo: a chave que assina os avisos é criada
   na primeira vez que ele roda e fica no banco, em segredos/push, onde nenhuma conta consegue ler.

   O que ele lê:
   - data/users/<conta>/lists/avisos/dv_*  aparelhos em que a pessoa ligou os avisos
   - data/users/<conta>/lists/avisos/ag_*  agenda de avisos do perfil, montada pelo próprio app (texto sem nome de conta e sem valor)
   - folhetos/_avisos                      recados que o dono publica no painel
   O que ele grava: folhetos/_push (chave pública), segredos/push e avisosEnviados/<conta> (para não repetir aviso). */
const crypto = require("crypto");
const FUSO = "America/Cuiaba", DIA = 864e5;
const CONTATO = "mailto:pricecity01@gmail.com";
// só endereços dos serviços de aviso dos navegadores: ninguém usa o carteiro para mandar pedido a outro lugar
const SERVICOS = [/^fcm\.googleapis\.com$/, /^android\.googleapis\.com$/, /^([a-z0-9-]+\.)*push\.apple\.com$/, /^([a-z0-9-]+\.)*push\.services\.mozilla\.com$/, /^([a-z0-9-]+\.)*notify\.windows\.com$/];

const abre = d => { try { const x = d && d.data ? d.data() : d; return x && typeof x.j === "string" ? JSON.parse(x.j) : null; } catch (e) { return null; } };
const fecha = o => ({ j: JSON.stringify(o), t: Date.now() });
function agoraLocal(ms) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: FUSO, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23" }).formatToParts(new Date(ms)).map(x => [x.type, x.value]));
  return { dia: `${p.year}-${p.month}-${p.day}`, parte: +p.hour < 12 ? 0 : 1 };
}
function enderecoBom(u) { try { const x = new URL(u); return x.protocol === "https:" && !x.port && SERVICOS.some(r => r.test(x.hostname)); } catch (e) { return false; } }
const curto = (s, n) => String(s == null ? "" : s).replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2066-\u2069]+/g, " ").replace(/\s+/g, " ").trim().slice(0, n);
const marca = s => crypto.createHash("sha256").update(s).digest("base64url").slice(0, 16);

async function chaves(db, gerar) {
  const r = db.doc("segredos/push"), pub = db.doc("folhetos/_push");
  const k = await db.runTransaction(async t => {
    const s = await t.get(r); if (s.exists && s.data().publica && s.data().privada) return s.data();
    const n = gerar(), o = { publica: n.publicKey, privada: n.privateKey, em: Date.now() }; t.set(r, o); return o;
  });
  const p = abre(await pub.get()); if (!p || p.k !== k.publica) await pub.set(fecha({ k: k.publica }));
  return k;
}

/* mandar(aparelho, texto, chaves) => Promise; rejeita com statusCode */
async function rodar({ db, mandar, gerar, agora = Date.now(), log = () => {} }) {
  const k = await chaves(db, gerar), { dia, parte } = agoraLocal(agora), conta = { aparelhos: 0, enviados: 0, falhas: 0, saiu: 0 };
  const q = await db.collectionGroup("avisos").get(), pessoas = new Map();
  for (const d of q.docs) {
    const m = /^data\/users\/([^/]+)\/lists\/avisos\/(dv|ag)_([A-Za-z0-9_-]{1,40})$/.exec(d.ref.path); if (!m) continue;
    const x = abre(d); if (!x) continue;
    const p = pessoas.get(m[1]) || { dv: [], ag: {} }; pessoas.set(m[1], p);
    if (m[2] === "ag") p.ag[m[3]] = x;
    else if (p.dv.length < 6 && enderecoBom(x.e) && typeof x.p === "string" && typeof x.a === "string") p.dv.push({ id: m[3], ref: d.ref, ...x });
  }
  const rec = ((abre(await db.doc("folhetos/_avisos").get()) || {}).lista || []).filter(a => a && a.id && a.t && a.ativo !== false && (!a.ate || a.ate >= dia) && Date.parse(a.em) <= agora && Date.parse(a.em) > agora - 2 * DIA).slice(-3);

  async function pessoa(uid, p) {
    if (!p.dv.length) return;
    const fila = [];
    for (const v of p.dv) {
      conta.aparelhos++;
      const poe = (chave, corpo, tag) => { corpo = curto(corpo, 180); if (corpo) fila.push({ v, m: marca(v.id + "|" + chave), corpo, tag }); };
      poe("oi", "Tudo certo: os avisos já chegam neste aparelho, mesmo com o app fechado.", "oi");
      for (const [pid, sim] of Object.entries(v.ps || {})) {
        if (!sim) continue;
        for (const a of ((p.ag[pid] || {}).l || []).slice(0, 80)) if (a && a.k && a.d === dia && (+a.p || 0) <= parte) poe(pid + "|" + a.k, a.b, pid + "|" + String(a.k).split("|")[0]);
      }
      if (v.app) for (const a of rec) if (Date.parse(a.em) > (+v.em || 0) && (!a.cid || (a.ck && a.ck === v.cid))) poe("rec|" + a.id, a.t, "rec|" + a.id);
    }
    if (!fila.length) return;
    // marca ANTES de mandar: se o carteiro cair no meio, a pessoa não recebe o mesmo aviso duas vezes
    const rl = db.doc("avisosEnviados/" + uid);
    const vai = await db.runTransaction(async t => {
      const s = await t.get(rl), f = { ...((s.exists && s.data().f) || {}) }, novo = [];
      for (const [c, d] of Object.entries(f)) if (d < agora - 90 * DIA && !fila.some(x => x.m === c)) delete f[c];
      for (const x of fila) if (!f[x.m]) { f[x.m] = agora; novo.push(x); } else if (x.tag === "oi") f[x.m] = agora;
      if (novo.length) t.set(rl, { f }); return novo;
    });
    const saiu = new Set();
    for (const x of vai) {
      if (saiu.has(x.v.id)) continue;
      try { await mandar(x.v, JSON.stringify({ b: x.corpo, g: x.tag }), k); conta.enviados++; }
      catch (e) {
        const st = +(e && e.statusCode) || 0; conta.falhas++;
        if (st === 404 || st === 410) { saiu.add(x.v.id); conta.saiu++; await x.v.ref.delete().catch(() => {}); }   // a pessoa desinstalou ou desligou no aparelho
        else log("falha " + st);
      }
    }
  }
  const L = [...pessoas]; for (let i = 0; i < L.length; i += 20) await Promise.all(L.slice(i, i + 20).map(([u, p]) => pessoa(u, p).catch(e => { conta.falhas++; log("pessoa: " + String((e && e.message) || e).slice(0, 120)); })));
  return conta;
}
module.exports = { rodar, agoraLocal, enderecoBom, abre, fecha, CONTATO, marca };
