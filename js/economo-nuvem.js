/* Price City na nuvem: liga o app ao Firebase (login + banco de dados).
   O app foi feito para rodar dentro do Claude, que oferece window.claude.use("db"|"user"|...).
   Este arquivo oferece a mesma "tomada", só que usando o Firebase do Price City. */
(function () {
  "use strict";
  var CFG = {
    apiKey: "AIzaSyCVrygpaqBqmN_vvXQXiw34ZFPHl3MWwEA",
    authDomain: "economo-app.firebaseapp.com",
    projectId: "economo-app",
    storageBucket: "economo-app.firebasestorage.app",
    messagingSenderId: "278440008432",
    appId: "1:278440008432:web:1b48e6f59e0a0c2bca8035"
  };
  // e-mails que abrem o painel do desenvolvedor (iguais aos das regras do banco)
  var DONOS = (window.ECONOMO_DONOS || []).map(function (e) { return String(e).toLowerCase(); });

  var CHAVE_SITE = "6Le4sU4uAAAAAPWezGalA0lg7Sd_l0kFjlxEkLzF"; // reCAPTCHA Enterprise (pública): proteção contra uso indevido
  firebase.initializeApp(CFG);
  // Proteção extra (App Check): só na IA, nunca no login nem no banco. "dono" = em teste, só para a conta do dono;
  // "todos" = todo mundo; "" = desligada. Se ela falhar, o pedido é refeito sem ela e ninguém fica sem a IA.
  var APP_CHECK = "todos", AC_FORA = false, AC_DISSE = "", fazProt = null;
  var auth = firebase.auth();
  var fs = firebase.firestore();
  try { fs.settings({ ignoreUndefinedProperties: true, experimentalAutoDetectLongPolling: true, merge: true }); } catch (e) {}
  try { auth.languageCode = "pt"; } catch (e) {}

  /* ---------- dados: cada documento é guardado como texto (JSON) ---------- */
  function enc(o) { return { j: JSON.stringify(o === undefined ? null : o), t: Date.now() }; }
  function dec(raw) {
    if (!raw) return raw;
    if (typeof raw.j === "string") { try { return JSON.parse(raw.j); } catch (e) { return null; } }
    return raw;
  }
  function wDoc(s) {
    var raw = s.exists ? s.data() : undefined, cache;
    return {
      id: s.id, exists: !!s.exists, metadata: s.metadata,
      data: function () { if (cache === undefined) cache = dec(raw); return raw === undefined ? undefined : JSON.parse(JSON.stringify(cache)); }
    };
  }
  function wQuery(q) {
    var docs = q.docs.map(wDoc);
    return { docs: docs, size: docs.length, empty: !docs.length, metadata: q.metadata, forEach: function (f) { docs.forEach(f); } };
  }
  /* usuarios/<meu id> é gravado por várias partes do app (e-mail, termos, uso, erros).
     Cada uma lia uma cópia e gravava tudo por cima: com internet lenta, uma apagava o que a outra
     tinha gravado. Agora cada gravação lê o documento de novo, junta os campos e grava uma de cada vez.
     Se não der para ler, não grava (melhor perder uma contagem do que apagar o cadastro). */
  var filaUsuario = Promise.resolve();
  function ehMeuUsuario(path) { var u = auth && auth.currentUser; return !!(u && path === "usuarios/" + u.uid); }
  function comPrazo(p, ms) { return Promise.race([p, new Promise(function (_, n) { setTimeout(function () { n(Object.assign(new Error("demorou"), { code: "deadline-exceeded" })); }, ms); })]); }
  function gravaJuntando(r, o) {
    var vez = filaUsuario.then(function () {
      return comPrazo(r.get(), 15000).then(function (s) {
        var atual = s.exists ? dec(s.data()) : null;
        var novo = (o && typeof o === "object" && !Array.isArray(o) && atual && typeof atual === "object") ? Object.assign({}, atual, o) : o;
        return r.set(enc(novo));
      });
    });
    filaUsuario = vez.catch(function () {});
    return vez;
  }
  /*A14-20*/
  /* O pacote do Google guarda a gravação só na memória e fica calado enquanto não há internet: se o app for fechado antes, ela some.
     Aqui o app conta o que ainda não foi confirmado pelo banco e avisa a pessoa. Só conta o que é dela (não as anotações internas do app). */
  var falta = {}, copia = {}, faltaN = 0, seqF = 0, relF = null, avisou = false, naoFoi = false, avF = 0;
  /*A14-59*/ var DELA = /^(data\/users|mercados|folhetos|play|feed|feedimg|rcom|rcomimg|sugestoes)\//;
  function pend() {
    var ks = Object.keys(falta), velha = ks.length ? Math.min.apply(null, ks.map(function (k) { return falta[k]; })) : 0;
    return { n: ks.length, guardado: ks.length > 0 && ks.every(function (k) { return copia[k]; }), falhou: naoFoi, demorou: ks.length > 0 && (navigator.onLine === false || Date.now() - velha > 7000) };
  }
  window.economoPend = pend;
  function faixaPend(txt, bom) {
    var e = document.getElementById("ecoPend");
    if (!txt) { if (e) e.remove(); return; }
    if (!e) {
      if (!document.body) return;
      e = document.createElement("div"); e.id = "ecoPend"; e.setAttribute("role", "status");
      e.style.cssText = "position:fixed;left:12px;right:12px;bottom:calc(86px + env(safe-area-inset-bottom));z-index:2147483000;pointer-events:none;color:#fff;font:600 14px/1.35 system-ui,-apple-system,sans-serif;padding:10px 14px;border-radius:12px;box-shadow:0 6px 24px rgba(0,0,0,.28);text-align:center";
      document.body.appendChild(e);
    }
    e.style.background = bom ? "#14603f" : "#8a2f0b"; if (e.textContent !== txt) e.textContent = txt;
  }
  function vePend() {
    var p = pend();
    if (p.demorou) { avisou = true; faixaPend((navigator.onLine === false ? "Sem internet" : "Internet lenta") + (p.guardado ? ": guardado neste aparelho. Vai para a sua conta quando a internet voltar." : ": ainda não foi salvo. Não feche o app.")); }
    else if (!p.n && avisou) { avisou = false; faixaPend("Pronto, salvo na sua conta.", true); setTimeout(function () { if (!avisou) faixaPend(""); }, 3000); }
    if (p.n && !relF) relF = setInterval(vePend, 1000);
    if (!p.n && relF) { clearInterval(relF); relF = null; }
    try { window.dispatchEvent(new Event("eco:pend")); } catch (e) {}
  }
  window.addEventListener("online", vePend); window.addEventListener("offline", vePend);
  /*A14-55*/
  /* SEM SINAL: o que a pessoa grava fica copiado neste aparelho (eco.fila.<conta>|<onde>) até o banco confirmar. Se o app for fechado
     antes, ele manda na próxima vez que ela abrir com internet. Cada cópia leva o código da conta: nunca vai para outra conta, e tudo
     some quando a pessoa sai da conta. Se outro aparelho gravou algo mais novo no mesmo lugar, o mais novo fica. */
  var FILA = "eco.fila.", seqTok = 0, emVoo = {};
  function filaGuarda(path, raw) {
    var u = auth.currentUser; if (!u || !DELA.test(path)) return "";
    var k = FILA + u.uid + "|" + path, tok = Date.now() + "." + (++seqTok) + "." + Math.random().toString(36).slice(2, 7);
    try { var tx = JSON.stringify({ p: path, r: raw, em: Date.now(), k: tok }); if (tx.length > 1500000) throw 0; localStorage.setItem(k, tx); emVoo[tok] = 1; return tok; }
    catch (e) { try { localStorage.removeItem(k); } catch (x) {} return ""; }   // não coube: segue avisando para não fechar o app
  }
  function filaTira(uid, path, tok) {
    delete emVoo[tok]; var k = FILA + uid + "|" + path;
    try { var x = JSON.parse(localStorage.getItem(k) || "null"); if (x && x.k === tok) localStorage.removeItem(k); } catch (e) {}
  }
  function filaLimpa(menos) { try { Object.keys(localStorage).forEach(function (k) { if (k.indexOf(FILA) === 0 && !(menos && k.indexOf(FILA + menos + "|") === 0)) localStorage.removeItem(k); }); } catch (e) {} }
  function filaEnvia(u) {
    filaLimpa(u.uid);   // sobra de outra conta neste aparelho não fica
    var pre = FILA + u.uid + "|", L = [];
    try { Object.keys(localStorage).forEach(function (k) { if (k.indexOf(pre) !== 0) return; var x = null; try { x = JSON.parse(localStorage.getItem(k)); } catch (e) {}
      var certo = x && x.p === k.slice(pre.length) && DELA.test(x.p) && (/^data\/users\//.test(x.p) ? x.p.indexOf("data/users/" + u.uid + "/") === 0 : x.p.split("/")[1] === u.uid);
      if (!certo) { localStorage.removeItem(k); return; } if (!emVoo[x.k]) L.push(x); }); } catch (e) {}
    if (!L.length) return Promise.resolve(0);
    L.sort(function (a, b) { return a.em - b.em; }); var n = 0;
    return Promise.all(L.map(function (x) {
      emVoo[x.k] = 1; var r = fs.doc(x.p);
      return comPrazo(r.get(), 10000).then(function (s) {
        if (s.metadata && s.metadata.fromCache) throw new Error("sem internet");
        var raw = s.exists ? s.data() : null;
        if (raw && +raw.t > (x.r ? +x.r.t : x.em)) { filaTira(u.uid, x.p, x.k); return; }
        n++; return comPrazo(conta(x.p, x.r ? r.set(x.r) : r.delete(), x.k), 10000);
      }).catch(function () { if (!n) delete emVoo[x.k]; });
    })).then(function () { if (n && !pend().n) { faixaPend(n === 1 ? "Pronto: o que você fez sem internet foi salvo na sua conta." : "Pronto: " + n + " mudanças feitas sem internet foram salvas na sua conta.", true); setTimeout(function () { if (!avisou) faixaPend(""); }, 5000); } return n; });
  }
  window.addEventListener("online", function () { var u = auth.currentUser; if (u && window.__ecoUid === u.uid) setTimeout(function () { filaEnvia(u); }, 1500); });
  function conta(path, p, tok) {
    if (!DELA.test(path)) return p;
    var k = ++seqF, dq = (auth.currentUser || {}).uid; falta[k] = Date.now(); if (tok) copia[k] = 1; vePend();
    var fim = function () { delete falta[k]; delete copia[k]; if (tok) filaTira(dq, path, tok); vePend(); };
    p.then(function () { naoFoi = false; fim(); }, function (e) {
      fim(); if (/permission-denied|unauthenticated/.test(String((e && e.code) || ""))) return;   // sem permissão: a própria tela explica
      naoFoi = true; avisou = false; var q = ++avF; faixaPend("Isso não foi salvo. Espere um pouco e faça de novo."); setTimeout(function () { if (q === avF && !avisou) faixaPend(""); }, 9000); try { window.dispatchEvent(new Event("eco:pend")); } catch (x) {}
    }); return p;
  }
  /* 08seg: ficha pública de preços sem o código da conta.
     precos/<código da conta> vira precos/<mistura do código com um segredo que só a pessoa lê>. O app continua pedindo
     "precos/<código>" e a troca acontece aqui. A ficha antiga só é apagada depois que a nova foi gravada (e ela é só uma
     cópia: as compras continuam na área particular). Se as regras novas ainda não foram coladas, tudo segue como antes. */
  var PZ = { uid: "", p: null, limpo: false, contas: {} };
  function hexa(b) { return Array.prototype.map.call(new Uint8Array(b), function (x) { return ("0" + x.toString(16)).slice(-2); }).join(""); }
  function meuCodigoPreco() {
    var u = auth.currentUser.uid;
    if (PZ.p && PZ.uid === u) return PZ.p;
    var r = fs.doc("data/users/" + u + "/lists/privado/precos");
    PZ.uid = u; PZ.limpo = false;
    PZ.p = r.get().then(function (s) {
      var d = s.exists ? s.data() : null;
      if (d && typeof d.s === "string" && d.s.length >= 32) return d.s;
      return r.set({ s: hexa(crypto.getRandomValues(new Uint8Array(32))), t: Date.now() }).then(function () { return r.get(); }).then(function (x) { return x.data().s; });
    }).then(function (seg) { return crypto.subtle.digest("SHA-256", new TextEncoder().encode(u + seg)); }).then(function (h) { return hexa(h); });
    PZ.p.catch(function () { PZ.p = null; });
    return PZ.p;
  }
  function anotaCodigoPreco(id) {   // só a própria pessoa e o dono leem usuarios/<conta>: é como o dono ainda consegue bloquear quem abusa
    window.__ecoMeuPreco = id; var r = docRef("usuarios/" + auth.currentUser.uid);
    r.get().then(function (s) { var d = (s.exists && s.data()) || {}; if (d.pz !== id) return r.set({ pz: id }); }).catch(function () {});
  }
  function precoRef(conta) {
    var eu = auth.currentUser.uid === conta, velho = fs.doc("precos/" + conta);
    function novo() {
      if (eu) return meuCodigoPreco().then(function (id) { return fs.doc("precos/" + id); });
      return fs.doc("usuarios/" + conta).get().then(function (s) { var d = s.exists ? dec(s.data()) : null; return d && d.pz ? fs.doc("precos/" + d.pz) : null; }, function () { return null; });
    }
    // um aparelho com a versão antiga pode ter gravado na ficha velha: junta o que falta (ou é mais novo) antes de apagar a velha
    function juntaVelha(n, s) {
      if (!eu || PZ.limpo) return Promise.resolve(s);
      return velho.get().then(function (v) {
        if (!v.exists) return s;
        var a = dec(s.data()) || {}, b = dec(v.data()) || {}, r = Object.assign({}, a), mudou = false;
        Object.keys(b).forEach(function (k) { if (!(k in a) || (b[k] && a[k] && String(b[k].atualizado || "") > String(a[k].atualizado || ""))) { r[k] = b[k]; mudou = true; } });
        return mudou ? n.set(enc(r)).then(function () { return n.get(); }) : s;
      });
    }
    function semRegra(e) { return !!(e && e.code === "permission-denied"); }
    function pronto(n) { if (eu) anotaCodigoPreco(n.id); if (PZ.limpo && eu) return Promise.resolve(); return velho.delete().then(function () { if (eu) PZ.limpo = true; }, function () {}); }
    return {
      id: conta, path: "precos/" + conta,
      get: function () {
        return novo().then(function (n) {
          if (!n) return velho.get().then(wDoc);
          return n.get().then(function (s) {
            if (s.exists) return juntaVelha(n, s).then(function (s2) { return pronto(n).then(function () { return wDoc(s2); }); });
            return velho.get().then(function (v) {
              if (!v.exists || !eu) return wDoc(v);
              return n.set(v.data()).then(function () { return pronto(n); }, function (e) { if (!semRegra(e)) throw e; }).then(function () { return wDoc(v); });
            });
          });
        });
      },
      set: function (o) {
        if (window.__ecoExcl) return Promise.reject(Object.assign(new Error("conta sendo excluída"), { code: "cancelled" }));
        return novo().then(function (n) {
          if (!n) return velho.set(enc(o));
          return n.set(enc(o)).then(function () { return pronto(n); }, function (e) { if (eu && semRegra(e)) return velho.set(enc(o)); throw e; });
        });
      },
      update: function (parte) {/*A14-35*/   // junta só a parte deste perfil, sem apagar a publicada por outro aparelho
        return novo().then(function (n) { if (!n) throw new Error("sem ficha");
          return comPrazo(fs.runTransaction(function (tx) { return tx.get(n).then(function (s) {
            var atual = s.exists ? dec(s.data()) : null; if (!atual) throw new Error("sem ficha");
            tx.set(n, enc(Object.assign({}, atual, parte)));
          }); }), 15000).then(function () { return pronto(n); }); });
      },
      delete: function () { return novo().then(function (n) { return Promise.all([n ? n.delete().catch(function (e) { if (!semRegra(e)) throw e; }) : null, velho.delete()]).then(function () {}); }); },
      onSnapshot: function (cb, err) { return velho.onSnapshot(function (s) { cb(wDoc(s)); }, err || function () {}); }
    };
  }
  // painel do dono: de quem é a ficha sem nome (só funciona para quem as regras deixam ler "usuarios")
  function anotaContas(q) { PZ.lido = true; q.docs.forEach(function (d) { var x = dec(d.data()); if (x && x.pz) PZ.contas[x.pz] = d.id; }); return q; }
  window.economoContaDoPreco = function (id) { return PZ.contas[id] || id; };
  function docRef(path) {
    var mp = /^precos\/([^\/]+)$/.exec(path);
    if (mp && !/^[0-9a-f]{64}$/.test(mp[1]) && auth.currentUser) return precoRef(mp[1]);
    var r = fs.doc(path);
    return {
      id: r.id, path: path,
      get: function () { return r.get().then(wDoc); },
      set: function (o) { if (window.__ecoExcl) return Promise.reject(Object.assign(new Error("conta sendo excluída"), { code: "cancelled" })); return ehMeuUsuario(path) ? gravaJuntando(r, o) : (function () { var raw = enc(o), t = filaGuarda(path, raw); return conta(path, r.set(raw), t); })(); },
      delete: function () { var t = window.__ecoExcl ? "" : filaGuarda(path, null); return conta(path, r.delete(), t); },
      update: function (parte) {   // junta só a parte deste perfil, sem apagar a publicada por outro aparelho
        return Promise.resolve().then(function () {
          return comPrazo(fs.runTransaction(function (tx) { return tx.get(r).then(function (s) {
            var atual = s.exists ? dec(s.data()) : null; if (!atual) throw new Error("sem ficha");
            tx.set(r, enc(Object.assign({}, atual, parte)));
          }); }), 15000); });
      },
      onSnapshot: function (cb, err) { return r.onSnapshot(function (s) { cb(wDoc(s)); }, err || function () {}); }
    };
  }
  function colRef(path) {
    var c = fs.collection(path);
    return {
      id: c.id, path: path,
      get: function () {
        var antes = path === "precos" && !PZ.lido && ehDonoEmail(auth.currentUser) ? fs.collection("usuarios").get().then(anotaContas).catch(function () {}) : Promise.resolve();
        return antes.then(function () { return c.get(); }).then(function (q) { return wQuery(path === "usuarios" ? anotaContas(q) : q); });
      },
      doc: function (id) { return docRef(path + "/" + id); },
      onSnapshot: function (cb, err) { return c.onSnapshot(function (q) { cb(wQuery(q)); }, err || function () {}); }
    };
  }
  var DB = { doc: docRef, collection: colRef };
  window.__ecoDB = DB;

  /* ---------- login ---------- */
  var resolveUser, userPronto = new Promise(function (r) { resolveUser = r; });
  var tela = null;

  function ehDonoEmail(u) { return !!(u && u.email && u.emailVerified !== false && DONOS.indexOf(u.email.toLowerCase()) >= 0); }

  function guardarEmail(u) {
    // grava nome e e-mail de quem entrou, para o painel do desenvolvedor
    var ref = docRef("usuarios/" + u.uid);
    ref.get().then(function (s) {
      var cur = (s.exists && s.data()) || {};
      if (cur.email === u.email && cur.nomeLogin === (u.displayName || "")) return;
      return ref.set({ email: u.email || "", nomeLogin: u.displayName || "",
        entrouCom: (u.providerData && u.providerData[0] && u.providerData[0].providerId) || "" });
    }).catch(function () {});
  }

  // já deixa o e-mail do login no cadastro (a pessoa pode trocar)
  function preencherEmail(u) {
    if (!u.email) return;
    var n = 0, t = setInterval(function () {
      var el = document.getElementById("cadEmail");
      if (++n > 180) { clearInterval(t); return; }
      if (el && el.offsetParent && !el.value && document.activeElement !== el) {
        el.value = u.email; el.dispatchEvent(new Event("input", { bubbles: true })); clearInterval(t);
      }
    }, 1000);
  }

  /* ---------- termos de uso: aceitar uma vez (e de novo quando mudarem) ---------- */
  var TERMOS_V = 5;   /*A14-P2*/ /*A14-61*/ // 2 (24/12/2026): os preços dos cupons ajudam a cidade automaticamente
                      // 3 (24/12/2026): quem mantém o app, uso do Google na leitura e no Assistente, 18 anos, dado de saúde, guarda sem prazo, excluir a conta
                      // 5 (26/12/2026): dados fora do Brasil, regras de uso, preços e contas são estimativa, conta de luz, limite diário da IA
  window.economoTermos = { v: 0 };   // versão que esta conta aceitou: o app só compartilha preços a partir da 2
  /*A14-32*/
  // lê até conseguir; enquanto não consegue, mostra "Não consegui abrir os seus dados agora" (nunca os termos nem o cadastro)
  function telaFalha(tentar) {
    var e = document.getElementById("ecoFalha"); if (!tentar) { if (e) e.remove(); return; }
    if (!e) { e = document.createElement("div"); e.id = "ecoFalha"; e.setAttribute("role", "alertdialog"); e.setAttribute("aria-label", "Não consegui abrir os seus dados agora");
      e.style.cssText = "position:fixed;inset:0;z-index:100001;display:flex;padding:24px;background:#f6f7f3;color:#1d1f1c;font:16px/1.5 Figtree,system-ui,sans-serif;text-align:center";
      e.innerHTML = '<div style="margin:auto;max-width:360px"><b style="display:block;font-size:22px;line-height:1.25">Não consegui abrir os seus dados agora</b><p style="margin:10px 0 18px">Nada foi apagado. Confira a internet e toque em Tentar de novo.</p><button type="button" style="width:100%;min-height:50px;border:0;border-radius:12px;background:#0f3d2e;color:#fff;font:700 17px Figtree,system-ui,sans-serif">Tentar de novo</button></div>';
      document.body.appendChild(e); }
    var b = e.querySelector("button"); b.disabled = false; b.textContent = "Tentar de novo";
    b.onclick = function () { b.disabled = true; b.textContent = "Abrindo…"; tentar(); };
  }
  function abreComCerteza(ref) {
    return comPrazo(ref.get(), 12000).then(function (s) { telaFalha(null); return s; }, function () {
      return new Promise(function (ok) { var feito = false, vai = function () { if (feito) return; feito = true; window.removeEventListener("online", vai); ok(abreComCerteza(ref)); }; telaFalha(vai); window.addEventListener("online", vai); });
    });
  }
  function pedirTermos(u) {
    var ref = docRef("usuarios/" + u.uid);
    var jaLocal = 0; try { jaLocal = +localStorage.getItem("eco.termos." + u.uid) || 0; } catch (e) {}
    if (jaLocal >= TERMOS_V) { window.economoTermos.v = jaLocal;   /* 301: já aceitou neste aparelho: abre na hora; confere/grava no banco depois */
      ref.get().then(function (s) { var c = (s && s.exists && s.data()) || {}; if (!(c.termos && c.termos.v >= TERMOS_V)) ref.set({ termos: { v: TERMOS_V, em: new Date().toISOString() } }).catch(function () {}); }).catch(function () {});
      return Promise.resolve();
    }
    return abreComCerteza(ref).then(function (s) {
      var cur = (s && s.exists && s.data()) || {};
      if (cur.termos && cur.termos.v >= TERMOS_V) { window.economoTermos.v = cur.termos.v; try { localStorage.setItem("eco.termos." + u.uid, String(cur.termos.v)); } catch (e) {} return; }
      var local = 0; try { local = +localStorage.getItem("eco.termos." + u.uid) || 0; } catch (e) {}
      // grava só o aceite; a gravação de usuarios/<id> junta com o que já existe (não apaga e-mail, dias...)
      if (local >= TERMOS_V) { window.economoTermos.v = local; if (s) ref.set({ termos: { v: TERMOS_V, em: new Date().toISOString() } }).catch(function () {}); return; }
      // quem já usava o app e não quiser aceitar agora segue usando, sem compartilhar preços; o app pergunta de novo na próxima abertura
      var antes = Math.max(local, +(cur.termos && cur.termos.v) || 0), jaUsava = antes > 0;
      window.economoTermos.v = antes;   // quem não aceitar agora continua com o que já tinha aceitado
      return new Promise(function (ok) { mostrarTermos(function () {
        // grava o aceite; se a internet demorar, segue mesmo assim (a gravação termina sozinha depois)
        var c2 = { termos: { v: TERMOS_V, em: new Date().toISOString() } };
        try { localStorage.setItem("eco.termos." + u.uid, String(TERMOS_V)); } catch (e) {}
        window.economoTermos.v = TERMOS_V;
        var grava = ref.set(c2).catch(function () {});
        return Promise.race([grava, new Promise(function (r) { setTimeout(r, 2500); })]).then(ok);
      }, jaUsava ? ok : null, antes); });
    }, function () { /* sem internet: segue e pergunta na próxima vez */ });
  }
  function mostrarTermos(aceitar, depois, antes) {
    function monta() {
      var fonte = document.querySelector("#termScr .privTxt");
      if (!document.body || !fonte || !fonte.children.length) { setTimeout(monta, 200); return; }
      montarTela(); tela.hidden = false;
      var bx = tela.querySelector(".bx");
      bx.innerHTML = '<h1 id="ecoTit" style="font-size:28px">Termos de uso e privacidade</h1>' +
        (depois ? '<p><b>Os termos mudaram.</b> ' + (antes < 2 ? 'Os preços dos produtos dos seus cupons passam a ajudar a cidade automaticamente. Vão só data, cidade, mercado, produto e preço. Seu nome não aparece. ' : '') +
          (antes >= 4 ? 'Agora eles dizem que os dados podem ficar em computadores do Google fora do Brasil; trazem as regras de uso do app; explicam que preços e simulações são estimativas; o que fica guardado da conta de luz; e o limite diário da leitura automática. Nada do que você cadastrou muda.</p>' : 'Agora eles dizem quem mantém o app e o contato; que a leitura automática e o Assistente enviam o conteúdo ao Google, que no plano grátis pode usá-lo para melhorar os produtos dele; que o app é para quem tem 18 anos ou mais; que dado de saúde só é guardado com a sua autorização; que nada é apagado sozinho; como excluir a sua conta; que os dados podem ficar em computadores do Google fora do Brasil; e as regras de uso do app.</p>') : '<p>Para usar o Price City, leia e aceite como o app cuida dos seus dados.</p>') +
        '<div style="background:#fff;color:#1d1f1c;border-radius:14px;padding:14px 16px 4px;max-height:52vh;overflow:auto;font-size:14px;line-height:1.5"><ul style="padding-left:18px;margin:0">' + fonte.innerHTML + '</ul></div>' +
        '<label style="display:flex;gap:10px;align-items:flex-start;margin-top:14px;font-size:15px;font-weight:600"><input type="checkbox" id="ecoTOk" style="width:22px;height:22px;min-height:0;margin:1px 0 0;flex:none"> Li e aceito os termos de uso e a política de privacidade.</label>' +
        '<button class="p" id="ecoTGo" type="button" disabled>Aceitar e continuar</button>' +
        '<button class="lk" id="ecoTSai" type="button">' + (depois ? (antes < 2 ? 'Agora não: continuar sem compartilhar' : 'Agora não: perguntar depois') : 'Agora não (sair)') + '</button><div class="er" id="ecoTEr" role="status"></div>';
      var ck = document.getElementById("ecoTOk"), go = document.getElementById("ecoTGo");
      ck.addEventListener("change", function () { go.disabled = !ck.checked; });
      go.addEventListener("click", function () {
        go.disabled = true;
        aceitar().then(function () { tela.remove(); tela = null; }, function () { go.disabled = false; document.getElementById("ecoTEr").textContent = "Não consegui salvar agora. Confira a internet e toque de novo."; });
      });
      document.getElementById("ecoTSai").addEventListener("click", function () { if (depois) { tela.remove(); tela = null; depois(); return; } auth.signOut().then(function () { location.reload(); }); });
    }
    monta();
  }

  var ERR = {
    "auth/invalid-email": "Esse e-mail não parece certo. Confira.",
    "auth/missing-password": "Digite a senha.",
    "auth/weak-password": "A senha precisa ter pelo menos 6 letras ou números.",
    "auth/email-already-in-use": "Esse e-mail já tem conta. Toque em \"Já tenho conta: entrar\". Se entrava pelo Google, use Esqueci a senha.",
    "auth/invalid-credential": "E-mail ou senha não conferem.",
    "auth/wrong-password": "E-mail ou senha não conferem.",
    "auth/user-not-found": "Não achei conta com esse e-mail. Toque em Criar conta.",
    "auth/too-many-requests": "Muitas tentativas. Espere alguns minutos e tente de novo.",
    "auth/network-request-failed": "Sem internet agora. Confira a conexão.",
    "auth/popup-closed-by-user": "A janela do Google foi fechada antes de terminar.",
    "auth/cancelled-popup-request": "",
    "auth/unauthorized-domain": "Este endereço ainda não foi liberado no login. Avise o suporte."
  };
  function msgErro(e) { var m = e && ERR[e.code]; return m === undefined ? "Não deu certo agora. Tente de novo." : m; }

  var OLHO_ABERTO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  var OLHO_FECHADO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3l18 18"/><path d="M10.6 5.1A10.8 10.8 0 0 1 12 5c6.4 0 10 7 10 7a17.6 17.6 0 0 1-3.2 4.1M6.6 6.6C3.8 8.4 2 12 2 12s3.6 7 10 7a9.9 9.9 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';
  function montarTela() {
    if (tela) { tela.hidden = false; return; }
    var css = document.createElement("style");
    css.textContent =
      "#ecoLogin{position:fixed;inset:0;z-index:2147483000;background:#0f3d2e;color:#fff;/*A02-05*/display:flex;padding:24px;overflow:auto;font:16px/1.45 Figtree,system-ui,sans-serif}" +
      "#ecoLogin .bx{width:100%;max-width:380px;margin:auto}" +
      "#ecoLogin h1{font:900 34px/1.1 Nunito,system-ui,sans-serif;margin:14px 0 6px;letter-spacing:-.5px}" +
      "#ecoLogin p{margin:0 0 18px;opacity:.85}" +
      "#ecoLogin label{display:block;font-size:14px;font-weight:600;margin:12px 0 4px}" +
      "#ecoLogin input{width:100%;box-sizing:border-box;min-height:48px;border-radius:12px;border:0;padding:0 14px;font:16px Figtree,system-ui,sans-serif;color:#1d1f1c;background:#fff}" +
      "#ecoLogin button{width:100%;min-height:50px;border-radius:12px;border:0;font:800 16px Figtree,system-ui,sans-serif;cursor:pointer;margin-top:12px}" +
      "#ecoLogin .g{background:#fff;color:#1d1f1c;display:flex;align-items:center;justify-content:center;gap:10px}" +
      "#ecoLogin .p{background:#15803d;color:#fff}" +
      "#ecoLogin .s{background:transparent;color:#fff;border:1.5px solid rgba(255,255,255,.5)}" +
      "#ecoLogin .lk{background:none;min-height:44px;color:#bfe9cf;font-weight:600;text-decoration:underline;margin-top:6px}" +
      "#ecoLogin .ou{display:flex;align-items:center;gap:10px;margin:18px 0 4px;opacity:.7;font-size:14px}#ecoLogin .ou:before,#ecoLogin .ou:after{content:'';flex:1;height:1px;background:rgba(255,255,255,.35)}" +
      "#ecoLogin .er{min-height:0;margin-top:10px;color:#ffd3a8;font-weight:600}#ecoLogin .er:empty{margin:0}" +
      "#ecoLogin button:disabled{opacity:.6}" +
      "#ecoLogin button.olho{position:absolute;right:4px;top:2px;width:48px;min-height:44px;height:44px;margin:0;padding:0;background:transparent;color:#1d1f1c;display:flex;align-items:center;justify-content:center;border-radius:10px}" +
      "#ecoLogin button.olho svg{width:24px;height:24px}";
    document.head.appendChild(css);
    tela = document.createElement("div");
    tela.id = "ecoLogin";
    tela.innerHTML =
      '<div class="bx" role="dialog" aria-labelledby="ecoTit">' +
      '<svg width="56" height="56" viewBox="0 0 64 64" aria-hidden="true"><path fill-rule="evenodd" d="M24 8H52a4 4 0 0 1 4 4V52a4 4 0 0 1-4 4H24L8 32ZM22.6 32a3.6 3.6 0 1 0-7.2 0a3.6 3.6 0 1 0 7.2 0Z" fill="#15803d"/><rect x="27" y="29" width="7.5" height="18" rx="1.6" fill="#FBFBF8"/><rect x="36" y="17" width="8.5" height="30" rx="1.6" fill="#FF8A1F"/><rect x="46" y="24.5" width="6.5" height="22.5" rx="1.6" fill="#FBFBF8"/><g fill="#15803d"><rect x="29" y="32" width="3.5" height="3" rx=".8"/><rect x="29" y="38" width="3.5" height="3" rx=".8"/><rect x="47.8" y="28" width="3" height="3" rx=".8"/><rect x="47.8" y="34" width="3" height="3" rx=".8"/><rect x="47.8" y="40" width="3" height="3" rx=".8"/></g><g fill="#FBFBF8"><rect x="38.3" y="21" width="3.9" height="3" rx=".8"/><rect x="38.3" y="27" width="3.9" height="3" rx=".8"/><rect x="38.3" y="33" width="3.9" height="3" rx=".8"/><rect x="38.3" y="39" width="3.9" height="3" rx=".8"/></g></svg>' +
      '<h1 id="ecoTit">Price <span style="color:#FF8A1F">City</span></h1><p id="ecoSub">Entre para guardar suas compras e ver as ofertas da sua cidade.</p>' +
      '<button class="g" id="ecoG" type="button"><svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.6l6.7-6.7C35.6 2.4 30.2 0 24 0 14.6 0 6.6 5.4 2.7 13.2l7.8 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z"/><path fill="#FBBC05" d="M10.5 28.7c-.5-1.5-.8-3-.8-4.7s.3-3.2.8-4.7l-7.8-6.1C1 16.6 0 20.2 0 24s1 7.4 2.7 10.8l7.8-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.8 2.3-8.4 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.8 6.1C6.6 42.6 14.6 48 24 48z"/></svg>Continuar com o Google</button>' +
      '<div class="ou">ou com e-mail</div>' +
      '<form id="ecoF" novalidate><label for="ecoE">E-mail</label><input id="ecoE" type="email" autocomplete="email" inputmode="email">' +
      '<label for="ecoS">Senha</label><div style="position:relative"><input id="ecoS" type="password" autocomplete="current-password" style="padding-right:56px">' +
      '<button type="button" id="ecoOlho" class="olho" aria-label="Mostrar a senha" aria-pressed="false">' + OLHO_ABERTO + '</button></div>' +
      '<div id="ecoConfBx" hidden><label for="ecoS2">Repita a senha</label><input id="ecoS2" type="password" autocomplete="new-password"></div>' +
      '<div class="er" id="ecoEr" role="status" aria-live="polite"></div>' +
      '<button class="p" id="ecoEnt" type="submit">Entrar</button>' +
      '<button class="s" id="ecoCri" type="button">Criar conta</button>' +
      '<button class="lk" id="ecoEsq" type="button">Esqueci a senha</button></form><p id="ecoAj" style="margin:14px 0 0;font-size:15px"></p></div>';
    document.body.appendChild(tela);
    var $ = function (id) { return document.getElementById(id); };
    try { // quem não consegue entrar também tem suporte: e-mail sempre; WhatsApp quando o aparelho já conhece o número
      var ajZ = (localStorage.getItem("priceCity.suporte") || "").replace(/\D/g, "");
      $("ecoAj").innerHTML = 'Não consegue entrar? <a href="mailto:pricecity01@gmail.com" style="color:inherit;font-weight:700">Escreva para o suporte</a>' + (/^\d{10,11}$/.test(ajZ) ? ' ou <a target="_blank" rel="noopener" href="https://wa.me/55' + ajZ + '" style="color:inherit;font-weight:700">chame no WhatsApp</a>' : "") + ".";
    } catch (e) {}
    // aberto de dentro do Instagram, Facebook ou TikTok: o Google não deixa entrar por ali. Explica e ajuda a abrir no navegador.
    var dentro = /Instagram|FBAN|FBAV|FB_IAB|musical_ly|Bytedance|TikTok|LinkedInApp|; wv\)/i.test(navigator.userAgent), andr = /Android/i.test(navigator.userAgent);
    if (dentro) {
      var dx = document.createElement("div"); dx.id = "ecoDentro"; dx.setAttribute("role", "note");
      dx.style.cssText = "background:#fff;color:#1d1f1c;border-radius:14px;padding:14px;margin:0 0 14px;font-size:15px;line-height:1.45";
      dx.innerHTML = '<b style="display:block;font-size:16px;margin-bottom:4px">Abra no ' + (andr ? "Chrome" : "Safari") + ' para entrar com o Google</b>' +
        'Você está no navegador de outro aplicativo, e o Google não deixa entrar por aqui. Toque nos <b>três pontinhos</b> no alto da tela e em <b>Abrir no navegador</b>.' +
        (andr ? '<a id="ecoAbre" href="intent://' + location.host + '/#Intent;scheme=https;end" style="display:block;text-align:center;background:#15803d;color:#fff;font-weight:800;text-decoration:none;border-radius:12px;padding:13px;margin-top:10px">Abrir no navegador</a>' : "") +
        '<button type="button" id="ecoCopia" style="margin-top:10px;background:#e9efe9;color:#1d1f1c">Copiar o endereço</button>';
      $("ecoG").insertAdjacentElement("beforebegin", dx);
      $("ecoCopia").addEventListener("click", function () {
        var b = this, end = location.origin + "/", ok = function () { b.textContent = "Copiado. Agora cole no " + (andr ? "Chrome" : "Safari"); }, nao = function () { b.textContent = "Digite no " + (andr ? "Chrome" : "Safari") + ": " + location.host; };
        try { navigator.clipboard.writeText(end).then(ok, nao); } catch (e) { nao(); }
      });
      $("ecoG").addEventListener("click", function (e) { e.stopImmediatePropagation(); dx.scrollIntoView({ block: "center" }); $("ecoEr").textContent = "Para entrar com o Google, abra no navegador, como explicado acima. Com e-mail e senha dá para entrar por aqui."; });
    }
    // botões ficam desativados só enquanto o login trabalha; se passar de 20 s sem resposta, voltam com aviso
    var vigia = null;
    function ocupado(on) {
      ["ecoG", "ecoEnt", "ecoCri", "ecoEsq"].forEach(function (i) { $(i).disabled = on; });
      clearTimeout(vigia);
      $("ecoEnt").textContent = on ? (modo === "criar" ? "Criando a conta…" : "Entrando…") : (modo === "criar" ? "Criar minha conta" : "Entrar");
      if (on) vigia = setTimeout(function () {
        if (auth.currentUser) return;
        ocupado(false); $("ecoEr").textContent = "Está demorando demais. Confira a internet e toque de novo.";
      }, 20000);
    }
    function falha(e) { ocupado(false); $("ecoEr").textContent = msgErro(e); }
    function dados() { return { e: $("ecoE").value.trim(), s: $("ecoS").value, s2: $("ecoS2").value }; }
    // Dois modos na mesma tela: "entrar" (padrão) e "criar" (cadastro novo, com senha repetida)
    var modo = "entrar";
    function trocaModo(m) {
      modo = m; var cri = m === "criar";
      $("ecoTit").innerHTML = cri ? "Criar sua conta" : 'Price <span style="color:#FF8A1F">City</span>';
      $("ecoSub").textContent = cri ? "Digite o seu e-mail e escolha uma senha (pelo menos 6 letras ou números)." : "Entre para guardar suas compras e ver as ofertas da sua cidade.";
      $("ecoConfBx").hidden = !cri;
      $("ecoS").setAttribute("autocomplete", cri ? "new-password" : "current-password");
      $("ecoEnt").textContent = cri ? "Criar minha conta" : "Entrar";
      $("ecoCri").textContent = cri ? "Já tenho conta: entrar" : "Criar conta";
      $("ecoEsq").hidden = cri;
      $("ecoEr").textContent = "";
      try { tela.scrollTop = 0; $("ecoE").focus(); } catch (e) {}
    }
    $("ecoOlho").addEventListener("click", function () {
      var ver = $("ecoS").type === "password";
      $("ecoS").type = $("ecoS2").type = ver ? "text" : "password";
      this.innerHTML = ver ? OLHO_FECHADO : OLHO_ABERTO;
      this.setAttribute("aria-label", ver ? "Esconder a senha" : "Mostrar a senha");
      this.setAttribute("aria-pressed", ver ? "true" : "false");
    });
    // iPhone/iPad com o app aberto pelo ícone da tela de início: a janela do Google abre separada,
    // sem acesso à memória do app, e o login dá erro ("Unable to save initial state"). Nesse caso, explica
    // e usa e-mail e senha (quem criou a conta pelo Google cria uma senha pelo "Esqueci a senha": é a mesma conta).
    var IOS_ICONE = (navigator.standalone === true) ||
      (/iPhone|iPad|iPod/.test(navigator.userAgent) && window.matchMedia && matchMedia("(display-mode: standalone)").matches);
    if (IOS_ICONE) {
      var aviso = document.createElement("p");
      aviso.id = "ecoIosAviso";
      aviso.style.cssText = "margin:10px 0 0;font-size:14px;opacity:.9";
      aviso.textContent = "No iPhone, pelo ícone da tela de início, entre com e-mail e senha.";
      $("ecoG").insertAdjacentElement("afterend", aviso);
    }
    document.addEventListener("visibilitychange", function () {
      // voltou de outra janela (ex.: a do Google) sem terminar o login: libera os botões
      if (document.visibilityState === "visible" && !auth.currentUser && $("ecoG") && $("ecoG").disabled)
        setTimeout(function () { if (!auth.currentUser && $("ecoG").disabled) { ocupado(false); $("ecoEr").textContent = "O login com o Google não terminou. Toque de novo ou entre com e-mail e senha."; } }, 2500);
    });
    // janela do Google bloqueada: explica e oferece os dois caminhos (levar para a página do Google não funciona nos navegadores atuais)
    function uso4Janela(cod) {
      var b = $("uso4Jan"); if (b) b.remove(); b = document.createElement("div"); b.id = "uso4Jan"; b.setAttribute("role", "alert");
      b.style.cssText = "margin:12px 0 0;padding:14px;border-radius:14px;background:rgba(255,255,255,.12)";
      var nao = cod === "auth/operation-not-supported-in-this-environment";
      b.innerHTML = '<b style="display:block;margin-bottom:4px">' + (nao ? "Este navegador não abre a janela do Google" : "O celular bloqueou a janela do Google") + '</b><span style="font-size:15px">' +
        (nao ? "Abra o Price City no Safari ou no Chrome, ou entre com e-mail e senha." : "Toque em Tentar de novo e, se o celular perguntar, permita a janela. Ou entre com e-mail e senha.") +
        ' Já entrava pelo Google? Use o mesmo e-mail e toque em Esqueci a senha para criar uma: é a mesma conta.</span>' +
        '<button type="button" class="g">Tentar de novo com o Google</button><button type="button" class="s">Entrar com e-mail e senha</button>';
      $("ecoG").insertAdjacentElement("afterend", b); var bt = b.querySelectorAll("button");
      bt[0].addEventListener("click", function () { b.remove(); $("ecoG").click(); });
      bt[1].addEventListener("click", function () { b.remove(); if (modo === "criar") trocaModo("entrar"); $("ecoE").focus(); });
      try { b.scrollIntoView({ block: "nearest" }); } catch (e) {}
    }
    $("ecoG").addEventListener("click", function () { var u4 = $("uso4Jan"); if (u4) u4.remove();
      if (IOS_ICONE) {
        $("ecoEr").textContent = "Pelo ícone da tela de início do iPhone, o Google não deixa entrar. Digite o seu e-mail e uma senha abaixo. Primeira vez? Toque em Criar conta. Já entrou antes pelo Google? Digite o mesmo e-mail e toque em Esqueci a senha para criar uma senha: é a mesma conta, com todos os seus dados.";
        try { $("ecoE").focus(); } catch (e) {}
        return;
      }
      $("ecoEr").textContent = ""; ocupado(true);
      var prov = new firebase.auth.GoogleAuthProvider();
      prov.setCustomParameters({ prompt: "select_account" });
      auth.signInWithPopup(prov).catch(function (e) {
        if (e && (e.code === "auth/popup-blocked" || e.code === "auth/operation-not-supported-in-this-environment")) { ocupado(false); uso4Janela(e.code); return; }
        throw e;
      }).catch(falha);
    });
    $("ecoF").addEventListener("submit", function (ev) {
      ev.preventDefault(); var d = dados(); $("ecoEr").textContent = "";
      if (modo === "criar") {
        if (!d.e) { $("ecoEr").textContent = "Digite o e-mail que você quer usar."; $("ecoE").focus(); return; }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(d.e)) { $("ecoEr").textContent = ERR["auth/invalid-email"]; $("ecoE").focus(); return; }
        if (d.s.length < 6) { $("ecoEr").textContent = "Crie uma senha com pelo menos 6 letras ou números."; $("ecoS").focus(); return; }
        if (d.s !== d.s2) { $("ecoEr").textContent = "As duas senhas não estão iguais. Digite de novo."; $("ecoS2").focus(); return; }
        /*A14-58*/ try { sessionStorage.setItem("eco.contaNova", d.e.toLowerCase()); } catch (e) {}   // o link sai quando a conta abrir (a página pode recarregar antes)
        ocupado(true); auth.createUserWithEmailAndPassword(d.e, d.s).catch(function (e) { try { sessionStorage.removeItem("eco.contaNova"); } catch (x) {} return falha(e); }); return;
      }
      if (!d.e) { $("ecoEr").textContent = "Digite o seu e-mail."; $("ecoE").focus(); return; }
      if (!d.s) { $("ecoEr").textContent = "Digite a senha."; $("ecoS").focus(); return; }
      ocupado(true); auth.signInWithEmailAndPassword(d.e, d.s).catch(falha);
    });
    $("ecoCri").addEventListener("click", function () { trocaModo(modo === "criar" ? "entrar" : "criar"); });
    $("ecoEsq").addEventListener("click", function () {
      var d = dados();
      if (!d.e) { $("ecoEr").textContent = "Digite o seu e-mail acima e toque de novo em Esqueci a senha."; $("ecoE").focus(); return; }
      ocupado(true);
      auth.sendPasswordResetEmail(d.e).then(function () { ocupado(false); $("ecoEr").textContent = "Pronto. Se " + d.e + " já tem conta, o e-mail para criar uma senha nova chega em alguns minutos. Olhe também o lixo eletrônico (spam)."; }).catch(falha);
    });
  }

  auth.getRedirectResult().catch(function () {});
  auth.onAuthStateChanged(function (u) {
    if (u) {
      // outra conta neste aparelho: esquece o perfil aberto pela conta anterior (cada conta escolhe o seu)
      try { if (sessionStorage.getItem("eco.uidSessao") !== u.uid) { sessionStorage.removeItem("minhasCompras.pidSessao"); sessionStorage.setItem("eco.uidSessao", u.uid); } } catch (e) {}
      try { var ultU = localStorage.getItem("eco.uidAparelho"); if (ultU !== u.uid) { localStorage.setItem("eco.uidAparelho", u.uid); if (ultU) { Object.keys(localStorage).forEach(function (k) { if (/^(minhasCompras\.(pref|lgpd|ocultar)|finIntroVisto|ocCidBusca|apMercAtual)(@|$)/.test(k)) localStorage.removeItem(k); }); location.reload(); return; } } } catch (e) {}
      if (tela) { tela.hidden = true; try { ["ecoG", "ecoEnt", "ecoCri", "ecoEsq"].forEach(function (i) { var b = document.getElementById(i); if (b) b.disabled = false; }); } catch (e) {} }
      try { var nv = sessionStorage.getItem("eco.contaNova"); if (nv) { sessionStorage.removeItem("eco.contaNova"); if (nv === String(u.email || "").toLowerCase() && !u.emailVerified) mandaLink(u).then(function (ok) { if (ok) { faixaPend("Mandamos um link para " + u.email + ". Abra o e-mail e toque nele para confirmar. Você já pode usar o app.", true); setTimeout(function () { if (!avisou) faixaPend(""); }, 9000); } }); } } catch (e) {}
      guardarEmail(u);
      preencherEmail(u);
      if (resolveUser) { var r = resolveUser; resolveUser = null; filaEnvia(u).catch(function () {}).then(function () { return pedirTermos(u); }).then(function () { r(u); }); }
      else if (window.__ecoUid && window.__ecoUid !== u.uid) location.reload();
      window.__ecoUid = u.uid;
    } else {
      if (window.__ecoExcl) return;   // conta excluída: a tela de despedida fica até a pessoa fechar
      if (window.__ecoUid) { location.reload(); return; }
      if (document.body) montarTela(); else document.addEventListener("DOMContentLoaded", montarTela);
    }
  });

  var saiMesmo = 0;
  window.economoSair = function () {
    if (pend().n && Date.now() - saiMesmo > 8000) { saiMesmo = Date.now(); avisou = true; faixaPend("A sua última mudança ainda não foi salva. Se sair agora, ela se perde. Para sair assim mesmo, toque de novo."); return; }
    filaLimpa(); try { Object.keys(localStorage).forEach(function (k) { if (k.indexOf("eco.rasc.") === 0) localStorage.removeItem(k); }); } catch (e) {}
    var tchau = Promise.resolve(); try { if (window.pushSai) tchau = Promise.race([window.pushSai(), new Promise(function (r) { setTimeout(r, 2500); })]); } catch (e) {}
    tchau.catch(function () {}).then(function () { return auth.signOut(); }).then(function () { location.reload(); }); };

  /* ---------- outras "tomadas" que o app pede ---------- */
  var downloads = {
    save: function (o) {
      return new Promise(function (ok) {
        var blob = o.data instanceof Blob ? o.data : new Blob([o.data], { type: /\.json$/.test(o.filename) ? "application/json" : /\.csv$/.test(o.filename) ? "text/csv" : "application/octet-stream" });
        var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = o.filename || "arquivo";
        document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); ok(); }, 800);
      });
    }
  };

  /* ---------- inteligência artificial (Gemini pelo Firebase) ---------- */
  // Lista conferida em 24/12/2026 em firebase.google.com/docs/ai-logic/models. Saíram o 2.5-flash e o 3.5-flash (o Google já desvia para outros).
  // O 3.1-flash-lite e o 2.5-flash-lite têm substituto indicado (3.5-flash-lite): ficam de reserva; se saírem do ar, o app pula para o próximo sozinho.
  var MODELOS = ["gemini-3.5-flash-lite", "gemini-3.1-flash-lite", "gemini-2.5-flash-lite", "gemini-3.8-flash"], fazModelo = null, modeloBom = 0;
  // Assistente (plano pago desde 28/12/2026): começa no modelo mais esperto, pensando pouco para responder rápido; se falhar, usa os outros.
  // Cupom, extrato e fatura seguem no modelo leve. Cada conta tem MELHOR_DIA respostas do modelo esperto por dia; depois disso, a assistente continua no leve.
  var MELHOR = "gemini-3.8-flash", MELHOR_CFG = { thinkingConfig: { thinkingLevel: "LOW" } }, MELHOR_DIA = 0;   // 0 = modo econômico (escolha do dono em 28/12/2026); 15 = liga o esperto de novo
  function melhorN(u) { try { var x = JSON.parse(localStorage.getItem("eco.iaMelhor." + u.uid) || "null"); return x && x.d === iaHoje() ? +x.n || 0 : 0; } catch (e) { return 0; } }
  function melhorSoma(u) { try { localStorage.setItem("eco.iaMelhor." + u.uid, JSON.stringify({ d: iaHoje(), n: melhorN(u) + 1 })); } catch (e) {} }
  // o plano mudou: esquece os modelos marcados como "sem cota" ou preferidos no plano grátis
  try { if (localStorage.getItem("eco.iaPlano") !== "pago") { localStorage.removeItem("eco.iaFora"); localStorage.removeItem("eco.iaModelo"); localStorage.setItem("eco.iaPlano", "pago"); } } catch (e) {}
  try { var mb = localStorage.getItem("eco.iaModelo"); if (mb && mb !== MELHOR && MODELOS.indexOf(mb) > 0) { MODELOS.splice(MODELOS.indexOf(mb), 1); MODELOS.unshift(mb); } } catch (e) {}
  // modelos que responderam "não existe" ficam de fora por 7 dias (não gastam uma chamada a cada pedido)
  var FORA_K = "eco.iaFora", fora = {};
  try { fora = JSON.parse(localStorage.getItem(FORA_K) || "{}") || {}; } catch (e) { fora = {}; }
  // fora[m] = até quando o modelo fica de fora (inexistente: 7 dias; sem cota no plano: 1 dia)
  function estaFora(m) { return fora[m] && Date.now() < fora[m]; }
  function marcaFora(m, dias) { fora[m] = Date.now() + (dias || 7) * 864e5; try { localStorage.setItem(FORA_K, JSON.stringify(fora)); } catch (e) {} }
  /* Tipo do erro da IA, pelo código HTTP que o SDK devolve (nunca procurando palavras soltas no endereço).
     limite: 429 / RESOURCE_EXHAUSTED · modelo: 404 ou modelo indisponível · rede: sem internet
     entrada: 400 (foto ou texto que a IA não aceitou) · permissao: 401/403 · servidor: 5xx */
  function tipoErroIA(e) {
    var cd = (e && e.customErrorData) || {}, st = +(cd.status || (e && e.status) || 0) || 0, msg = String((e && e.message) || "");
    if (!st) { var m = msg.match(/:\s*\[(\d{3})\b/); if (m) st = +m[1]; }
    var det = ""; try { det = JSON.stringify(cd.errorDetails || ""); } catch (x) {}
    var corpo = msg.replace(/https?:\/\/\S+/g, " ") + " " + det;   // tira o endereço (ele contém "generateContent")
    // 429 com "limit: 0" = esse modelo não tem cota no plano (é como não existir para o app): tenta o próximo
    if ((st === 429 || /RESOURCE_EXHAUSTED/.test(corpo)) && /limit:?\s*0(?![\d.])/i.test(corpo)) return { tipo: "modelo", st: 429, semCota: true };
    if (st === 402 || /prepay|credits? (are|is|has|have)? ?(been )?(depleted|exhausted)|insufficient (credit|balance)/i.test(corpo)) return { tipo: "credito", st: st || 402 };   // acabou o crédito pré-pago
    if (st === 429 || /RESOURCE_EXHAUSTED/.test(corpo)) return { tipo: "limite", st: st || 429 };
    if (st === 404 || (/\bmodels?\b/i.test(corpo) && /not (found|supported)|is not available|NOT_FOUND/i.test(corpo) && (st === 400 || st === 403 || !st))) return { tipo: "modelo", st: st };
    if (st === 403 && /billing|free tier/i.test(corpo)) return { tipo: "modelo", st: st };
    if (!st && ((typeof navigator !== "undefined" && navigator.onLine === false) || /Failed to fetch|NetworkError|Load failed|network|ERR_INTERNET|ERR_NAME|offline/i.test(corpo))) return { tipo: "rede", st: 0 };
    if (st === 400) return { tipo: "entrada", st: st };
    if (st === 401 || st === 403) return { tipo: "permissao", st: st, ac: /app\s*check/i.test(corpo), chave: /API[_ ]?key|referer|API_KEY/i.test(corpo) };
    if (st >= 500) return { tipo: "servidor", st: st };
    return { tipo: "outro", st: st };
  }
  var CODIGO = { limite: "rate_limited", rede: "offline", entrada: "bad_input", permissao: "ia_bloqueada", servidor: "ia_fora", modelo: "ia_fora", outro: "ia_erro" };
  function erroCurto(t) { return t.tipo === "rede" ? "sem internet" : t.st ? "erro " + t.st + (t.ac ? " (App Check ligado no Firebase)" : t.chave ? " (restrição da chave)" : "") : "erro"; }
  function blobParaParte(b) {
    if (typeof b === "string") { var m = b.match(/^data:([^;]+);base64,(.*)$/); return Promise.resolve(m ? { inlineData: { mimeType: m[1], data: m[2] } } : b); }
    return new Promise(function (ok, erro) {
      var r = new FileReader();
      r.onload = function () { var m = String(r.result).match(/^data:([^;]*);base64,(.*)$/); ok({ inlineData: { mimeType: (b && b.type) || (m && m[1]) || "image/jpeg", data: m ? m[2] : "" } }); };
      r.onerror = erro; r.readAsDataURL(b);
    });
  }
  function limpaJson(t) {
    t = String(t || "").trim().replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/, "").trim();
    return JSON.parse(t);
  }
  /* Limite por pessoa: a cota grátis é uma só para todo mundo; assim ninguém gasta sozinho a de todos.
     Conta o que o Google respondeu, por conta e por dia, na área privada da pessoa (lists/privado/ia) e no aparelho; vale o maior. */
  var IA_DIA = 60, iaMem = null;
  function iaHoje() { var d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function iaDono() { var u = auth.currentUser; return !!(u && u.email && DONOS.indexOf(u.email.toLowerCase()) >= 0); }
  async function iaUso(u) {
    var h = iaHoje(); if (iaMem && iaMem.u === u.uid && iaMem.d === h) return iaMem;
    var n = 0; try { var l = JSON.parse(localStorage.getItem("eco.iaUso." + u.uid) || "null"); if (l && l.d === h) n = +l.n || 0; } catch (e) {}
    try { var s = await comPrazo(fs.doc("data/users/" + u.uid + "/lists/privado/ia").get(), 4000), x = s && s.exists && s.data(); if (x && x.d === h) n = Math.max(n, +x.n || 0); } catch (e) {}
    if (!(iaMem && iaMem.u === u.uid && iaMem.d === h)) iaMem = { u: u.uid, d: h, n: n };
    return iaMem;
  }
  function iaSoma(u) {
    var h = iaHoje(); if (!iaMem || iaMem.u !== u.uid || iaMem.d !== h) iaMem = { u: u.uid, d: h, n: 0 };
    iaMem.n++; var o = { d: h, n: iaMem.n };
    try { localStorage.setItem("eco.iaUso." + u.uid, JSON.stringify(o)); } catch (e) {}
    try { fs.doc("data/users/" + u.uid + "/lists/privado/ia").set(o).catch(function () {}); } catch (e) {}
  }
  // só o dono vê: diz uma vez por abertura se a proteção funcionou neste aparelho
  function acDiz(ok, motivo) {
    if (!ok) AC_FORA = true;
    var tx = ok ? "Proteção do Google: funcionou neste aparelho." : "Proteção do Google: ainda não funcionou aqui (" + String(motivo || "erro").slice(0, 80) + "). A leitura seguiu sem ela.";
    try { localStorage.setItem("eco.protecao", new Date().toISOString().slice(0, 16) + " " + (ok ? "ok" : "falhou: " + String(motivo || "").slice(0, 120))); } catch (e) {}
    if (AC_DISSE === tx || !iaDono()) return; AC_DISSE = tx;
    setTimeout(function () { faixaPend(tx, ok); setTimeout(function () { if (!avisou) faixaPend(""); }, 12000); }, 300);
  }
  var sample = {
    limits: function () { return Promise.resolve({ images: true }); },
    json: async function (prompt, o) {
      if (!window.EcoIA) throw Object.assign(new Error("ia indisponível"), { code: "not_available" });
      if (typeof navigator !== "undefined" && navigator.onLine === false) throw Object.assign(new Error("sem internet"), { code: "offline", detalhe: "sem internet" });
      var quemIA = auth.currentUser;
      if (quemIA && !iaDono() && (await iaUso(quemIA)).n >= IA_DIA) throw Object.assign(new Error("Você já usou as " + IA_DIA + " leituras e perguntas de hoje. Elas voltam amanhã. Enquanto isso, dá para digitar."), { code: "ia_dia" });
      if (!fazModelo) fazModelo = window.EcoIA.criar(CFG, "");
      var prot = !AC_FORA && (APP_CHECK === "todos" || (APP_CHECK === "dono" && iaDono()));
      if (prot && !fazProt) { try { fazProt = window.EcoIA.criar(CFG, CHAVE_SITE); } catch (e) { prot = false; acDiz(false, String((e && e.message) || "não iniciou")); } }
      var partes = [String(prompt)];
      var imgs = (o && o.images) || [];
      for (var i = 0; i < imgs.length; i++) partes.push(await blobParaParte(imgs[i]));
      // no limite de uso, tenta outro modelo (cada um tem a sua cota), mas no máximo 2 vezes a mais
      // (com foto, só 1 vez a mais: a mesma foto não é enviada 6 vezes)
      var ultimo = null, tipoUlt = null, limites = 0, maxLimite = imgs.length ? 1 : 2;
      var ordem = [];
      for (var k = 0; k < MODELOS.length; k++) { var j = (modeloBom + k) % MODELOS.length; if (!estaFora(MODELOS[j])) ordem.push(j); }
      if (!ordem.length) { fora = {}; for (var k2 = 0; k2 < MODELOS.length; k2++) ordem.push((modeloBom + k2) % MODELOS.length); }
      var iM = MODELOS.indexOf(MELHOR), querMelhor = MELHOR_DIA > 0 && !!(o && o.assist) && quemIA && !estaFora(MELHOR) && (iaDono() || melhorN(quemIA) < MELHOR_DIA);
      if (querMelhor) { ordem = [iM].concat(ordem.filter(function (x) { return x !== iM; })); maxLimite++; }
      for (var n = 0; n < ordem.length; n++) {
        var idx = ordem[n], cfgM = querMelhor && n === 0 ? MELHOR_CFG : true;
        try {
          var r = null;
          if (prot) {
            try { r = await fazProt(MODELOS[idx], cfgM).generateContent(partes); var ac = window.__ecoAC; acDiz(!(ac && ac.ok === false), ac && ac.m); }
            catch (e) {
              var tA = tipoErroIA(e), acR = window.__ecoAC;
              if (!(tA.tipo === "permissao" || (acR && acR.ok === false && tA.tipo !== "limite" && tA.tipo !== "modelo"))) throw e;
              prot = false; acDiz(false, (acR && acR.ok === false && acR.m) || "erro " + (tA.st || "?")); r = null;   // refaz sem a proteção
            }
          }
          if (!r) r = await fazModelo(MODELOS[idx], cfgM).generateContent(partes);
          if (quemIA) iaSoma(quemIA);
          if (cfgM !== true) melhorSoma(quemIA); else if (MODELOS[idx] !== MELHOR) modeloBom = idx;
          if (MODELOS[idx] !== MELHOR) try { localStorage.setItem("eco.iaModelo", MODELOS[idx]); } catch (e) {}
          var t = r.response.text();
          try { return limpaJson(t); } catch (e) { throw Object.assign(new Error("json"), { text: t }); }
        } catch (e) {
          if (e && e.text) throw e;
          ultimo = e; tipoUlt = tipoErroIA(e);
          var msg = String((e && (e.message || e.code)) || "");
          try { console.warn("IA", MODELOS[idx], tipoUlt.tipo, msg.slice(0, 300)); localStorage.setItem("eco.iaErro", new Date().toISOString().slice(0, 16) + " " + MODELOS[idx] + " [" + tipoUlt.tipo + "]: " + msg.slice(0, 300)); } catch (x) {}
          if (tipoUlt.tipo === "modelo") { marcaFora(MODELOS[idx], tipoUlt.semCota ? 1 : 7); continue; }          // modelo não existe / fora do plano: próximo
          if (tipoUlt.tipo === "limite" && limites < maxLimite) { limites++; continue; } // limite: tenta outro modelo, poucas vezes
          if (cfgM !== true && (tipoUlt.tipo === "servidor" || tipoUlt.tipo === "entrada" || tipoUlt.tipo === "outro")) continue;   // o modelo esperto falhou: tenta o leve
          break;                                                                        // rede, foto, permissão, servidor: para na hora
        }
      }
      var tp = tipoUlt || { tipo: "outro", st: 0 };
      if (tp.tipo === "credito") throw Object.assign(new Error("A leitura e a assistente por IA estão em pausa agora. O resto do app funciona normal e dá para digitar os itens à mão."), { code: "ia_dia" });
      throw Object.assign(new Error(tp.tipo), { code: CODIGO[tp.tipo] || "ia_erro", detalhe: erroCurto(tp) });
    }
  };

  // dono que entrou com e-mail e senha: o painel exige e-mail confirmado. Manda o link de confirmação.
  // link de confirmação do e-mail: ajuda a recuperar a conta. Não tranca nada de quem não confirmou.
  function mandaLink(u) { return Promise.resolve().then(function () { return u.sendEmailVerification(); }).then(function () { try { localStorage.setItem("eco.verifEnviado", String(Date.now())); } catch (e) {} return true; }, function () { return false; }); }
  window.economoEmail = function () { var u = auth.currentUser; return u && u.email ? { email: u.email, ok: u.emailVerified !== false } : null; };
  window.economoMandarLink = async function () {
    var u = auth.currentUser; if (!u || !u.email) return "Entre na sua conta de novo.";
    try { if (typeof u.reload === "function") await comPrazo(u.reload(), 8000); u = auth.currentUser || u; } catch (e) {}
    if (u.emailVerified) return "ok";
    var ult = 0; try { ult = +localStorage.getItem("eco.verifEnviado") || 0; } catch (e) {}
    if (Date.now() - ult < 2 * 60000) return "O link já foi enviado para " + u.email + ". Olhe também o lixo eletrônico (spam).";
    return (await mandaLink(u)) ? "Link enviado para " + u.email + ". Abra o e-mail e toque nele. Olhe também o lixo eletrônico (spam)." : "Não consegui mandar agora. Tente de novo em alguns minutos.";
  };
  // Rota de carro pelo Google Maps: quem fala com o Google é o servidor "rota" (nenhuma chave fica no app). Precisa estar com a conta aberta.
  window.economoRota = async function (o) {
    var u = auth.currentUser, F = function (c) { return Object.assign(new Error(c), { cod: c }); }; if (!u) throw F("entrar");
    var c = new AbortController(), t = setTimeout(function () { c.abort(); }, 25000);
    try {
      var tk = await comPrazo(u.getIdToken(), 10000), R;
      try { R = await fetch("https://us-central1-economo-app.cloudfunctions.net/rota", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + tk }, body: JSON.stringify(o), signal: c.signal }); }
      catch (e) { throw F(navigator.onLine === false ? "rede" : "google"); }
      var J = await R.json().catch(function () { return {}; }); if (!R.ok) throw F(J.erro || "google"); return J;
    } finally { clearTimeout(t); }
  };
  // o servidor da rota já está ligado? (a resposta dele a uma visita simples é {"erro":"pedido"}; se não existe, o navegador recusa)
  window.economoRotaLigada = async function () {
    var c = new AbortController(), t = setTimeout(function () { c.abort(); }, 10000);
    try { var R = await fetch("https://us-central1-economo-app.cloudfunctions.net/rota", { signal: c.signal }), J = await R.json(); return J.erro === "pedido"; } catch (e) { return false; } finally { clearTimeout(t); }
  };

  window.economoVerificarDono = async function () {
    var u = auth.currentUser;
    if (!u || !u.email || DONOS.indexOf(u.email.toLowerCase()) < 0) return "";
    try { if (typeof u.reload === "function") await u.reload(); u = auth.currentUser || u; } catch (e) {}
    if (u.emailVerified) { try { await u.getIdToken(true); } catch (e) {} return "Seu e-mail já está confirmado. Toque de novo em Desenvolvedor."; }
    var ult = 0; try { ult = +localStorage.getItem("eco.verifEnviado") || 0; } catch (e) {}
    if (Date.now() - ult > 10 * 60000 && typeof u.sendEmailVerification === "function") {
      try { await u.sendEmailVerification(); try { localStorage.setItem("eco.verifEnviado", String(Date.now())); } catch (e) {} }
      catch (e) { return "Para abrir o painel, o seu e-mail precisa estar confirmado. Não consegui mandar o link agora. Tente de novo em alguns minutos."; }
    }
    return "Para abrir o painel, confirme o seu e-mail: mandamos um link para " + u.email + ". Abra o link e depois toque de novo em Desenvolvedor.";
  };

  // "Esqueci o PIN": confirma que é o dono da conta (entra de novo com o Google ou com a senha da conta)
  /*A14-52*/
  window.economoExcluirLogin = function () { var u = auth.currentUser; if (!u) return Promise.resolve(true); window.__ecoExcl = true; return comPrazo(u.delete(), 20000).then(function () { return true; }); };
  window.economoConfirmarConta = function (motivo) {
    var u = auth.currentUser;
    if (!u) return Promise.resolve("Entre na sua conta de novo e repita.");
    var prov = (u.providerData || []).map(function (x) { return x && x.providerId; });
    if (prov.indexOf("google.com") >= 0) {
      var g = new firebase.auth.GoogleAuthProvider();
      try { g.setCustomParameters({ login_hint: u.email || "" }); } catch (e) {}
      return u.reauthenticateWithPopup(g).then(function () { return true; }).catch(function (e) {
        var c = (e && e.code) || "";
        if (c === "auth/popup-closed-by-user" || c === "auth/cancelled-popup-request") return "";
        if (c === "auth/user-mismatch") return "Escolha a mesma conta do Google com que você entrou no app.";
        if (c === "auth/popup-blocked") return "O celular bloqueou a janela do Google. Toque de novo no botão.";
        return "Não consegui confirmar a sua conta agora. Confira a internet e tente de novo.";
      });
    }
    return new Promise(function (ok) {
      var f = document.createElement("div");
      f.setAttribute("role", "dialog");
      f.style.cssText = "position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:18px";
      f.innerHTML = '<form style="background:#fff;color:#1b1b1b;border-radius:18px;padding:20px;max-width:380px;width:100%;font:16px/1.4 Nunito,system-ui,sans-serif">' +
        '<b style="font-size:19px;display:block;margin-bottom:6px">Confirme que é você</b>' +
        '<p style="margin:0 0 12px;color:#555">Digite a senha da sua conta (' + String(u.email || "").replace(/[<>&"]/g, "") + '). ' + (motivo === "excluir" ? "Depois disso a conta é excluída para sempre." : "Depois você cria um PIN novo.") + '</p>' +
        '<input type="password" autocomplete="current-password" style="width:100%;box-sizing:border-box;font-size:17px;padding:12px;border:1.5px solid #ccc;border-radius:12px">' +
        '<div style="color:#b42318;min-height:20px;margin-top:6px;font-size:14px"></div>' +
        '<div style="display:flex;gap:8px;margin-top:8px"><button type="submit" style="flex:1;padding:12px;border:0;border-radius:12px;background:#15803d;color:#fff;font-weight:800;font-size:16px">Confirmar</button>' +
        '<button type="button" style="flex:1;padding:12px;border:1.5px solid #ccc;border-radius:12px;background:#fff;font-weight:800;font-size:16px">Cancelar</button></div></form>';
      document.body.appendChild(f);
      var fm = f.querySelector("form"), inp = f.querySelector("input"), er = fm.children[3], bts = f.querySelectorAll("button");
      function fim(r) { try { f.remove(); } catch (e) {} ok(r); }
      bts[1].onclick = function () { fim(""); };
      fm.onsubmit = function (ev) {
        ev.preventDefault(); if (!inp.value) { er.textContent = "Digite a senha."; return; }
        bts[0].disabled = true; er.textContent = "Conferindo…";
        var cred = firebase.auth.EmailAuthProvider.credential(u.email, inp.value);
        u.reauthenticateWithCredential(cred).then(function () { fim(true); }).catch(function (e) {
          bts[0].disabled = false; inp.value = "";
          var c = (e && e.code) || "";
          er.textContent = (c === "auth/wrong-password" || c === "auth/invalid-credential" || c === "auth/invalid-login-credentials") ? "Senha errada. Se não lembra, saia do app e use \"Esqueci a senha\"." :
            c === "auth/too-many-requests" ? "Muitas tentativas. Espere alguns minutos." : "Não consegui conferir agora. Confira a internet.";
        });
      };
      setTimeout(function () { inp.focus(); }, 50);
    });
  };

  window.claude = {
    economoNuvem: true,
    use: function (nome) {
      if (nome === "db") return userPronto.then(function () { return DB; });
      if (nome === "user") return userPronto.then(function (u) {
        return {
          id: function () { return Promise.resolve(u.uid); },
          isOwner: function () { return Promise.resolve(ehDonoEmail(auth.currentUser)); },
          email: function () { return Promise.resolve(u.email || ""); }
        };
      });
      if (nome === "downloads") return Promise.resolve(downloads);
      if (nome === "sample") return window.EcoIA ? Promise.resolve(sample) : Promise.reject(new Error("sem ia"));
      return Promise.reject(Object.assign(new Error("indisponível"), { code: "not_available" }));
    }
  };
})();
