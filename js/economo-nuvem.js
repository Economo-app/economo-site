/* Ecônomo na nuvem: liga o app ao Firebase (login + banco de dados).
   O app foi feito para rodar dentro do Claude, que oferece window.claude.use("db"|"user"|...).
   Este arquivo oferece a mesma "tomada", só que usando o Firebase do Ecônomo. */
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

  var CHAVE_SITE = "6Lcsyk4uAAAAADfUTE3n_m3D2uuO1QL70zWjVEP_"; // reCAPTCHA v3 (pública): proteção contra uso indevido
  firebase.initializeApp(CFG);
  try { if (firebase.appCheck) firebase.appCheck().activate(CHAVE_SITE, true); } catch (e) {}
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
  function docRef(path) {
    var r = fs.doc(path);
    return {
      id: r.id, path: path,
      get: function () { return r.get().then(wDoc); },
      set: function (o) { return r.set(enc(o)); },
      delete: function () { return r.delete(); },
      onSnapshot: function (cb, err) { return r.onSnapshot(function (s) { cb(wDoc(s)); }, err || function () {}); }
    };
  }
  function colRef(path) {
    var c = fs.collection(path);
    return {
      id: c.id, path: path,
      get: function () { return c.get().then(wQuery); },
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
      cur.email = u.email || ""; cur.nomeLogin = u.displayName || "";
      cur.entrouCom = (u.providerData[0] && u.providerData[0].providerId) || "";
      return ref.set(cur);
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
  var TERMOS_V = 1;
  function pedirTermos(u) {
    var ref = docRef("usuarios/" + u.uid);
    var espera = new Promise(function (r) { setTimeout(function () { r(null); }, 6000); });
    return Promise.race([ref.get(), espera]).then(function (s) {
      var cur = (s && s.exists && s.data()) || {};
      if (cur.termos && cur.termos.v >= TERMOS_V) return;
      var local = 0; try { local = +localStorage.getItem("eco.termos." + u.uid) || 0; } catch (e) {}
      if (local >= TERMOS_V) { cur.termos = { v: TERMOS_V, em: new Date().toISOString() }; ref.set(cur).catch(function () {}); return; }
      return new Promise(function (ok) { mostrarTermos(function () {
        // grava o aceite; se a internet demorar, segue mesmo assim (a gravação termina sozinha depois)
        var c2 = Object.assign({}, cur, { termos: { v: TERMOS_V, em: new Date().toISOString() } });
        try { localStorage.setItem("eco.termos." + u.uid, String(TERMOS_V)); } catch (e) {}
        var grava = ref.set(c2).catch(function () {});
        return Promise.race([grava, new Promise(function (r) { setTimeout(r, 2500); })]).then(ok);
      }); });
    }, function () { /* sem internet: segue e pergunta na próxima vez */ });
  }
  function mostrarTermos(aceitar) {
    function monta() {
      var fonte = document.querySelector("#termScr .privTxt");
      if (!document.body || !fonte || !fonte.children.length) { setTimeout(monta, 200); return; }
      montarTela(); tela.hidden = false;
      var bx = tela.querySelector(".bx");
      bx.innerHTML = '<h1 id="ecoTit" style="font-size:28px">Termos de uso e privacidade</h1>' +
        '<p>Para usar o Ecônomo, leia e aceite como o app cuida dos seus dados.</p>' +
        '<div style="background:#fff;color:#1d1f1c;border-radius:14px;padding:14px 16px 4px;max-height:52vh;overflow:auto;font-size:14px;line-height:1.5"><ul style="padding-left:18px;margin:0">' + fonte.innerHTML + '</ul></div>' +
        '<label style="display:flex;gap:10px;align-items:flex-start;margin-top:14px;font-size:15px;font-weight:600"><input type="checkbox" id="ecoTOk" style="width:22px;height:22px;min-height:0;margin:1px 0 0;flex:none"> Li e aceito os termos de uso e a política de privacidade.</label>' +
        '<button class="p" id="ecoTGo" type="button" disabled>Aceitar e continuar</button>' +
        '<button class="lk" id="ecoTSai" type="button">Agora não (sair)</button><div class="er" id="ecoTEr" role="status"></div>';
      var ck = document.getElementById("ecoTOk"), go = document.getElementById("ecoTGo");
      ck.addEventListener("change", function () { go.disabled = !ck.checked; });
      go.addEventListener("click", function () {
        go.disabled = true;
        aceitar().then(function () { tela.remove(); tela = null; }, function () { go.disabled = false; document.getElementById("ecoTEr").textContent = "Não consegui salvar agora. Confira a internet e toque de novo."; });
      });
      document.getElementById("ecoTSai").addEventListener("click", function () { auth.signOut().then(function () { location.reload(); }); });
    }
    monta();
  }

  var ERR = {
    "auth/invalid-email": "Esse e-mail não parece certo. Confira.",
    "auth/missing-password": "Digite a senha.",
    "auth/weak-password": "A senha precisa ter pelo menos 6 letras ou números.",
    "auth/email-already-in-use": "Esse e-mail já tem conta. Toque em Entrar.",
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

  function montarTela() {
    if (tela) { tela.hidden = false; return; }
    var css = document.createElement("style");
    css.textContent =
      "#ecoLogin{position:fixed;inset:0;z-index:2147483000;background:#0f3d2e;color:#fff;display:flex;align-items:center;justify-content:center;padding:24px;overflow:auto;font:16px/1.45 Figtree,system-ui,sans-serif}" +
      "#ecoLogin .bx{width:100%;max-width:380px}" +
      "#ecoLogin h1{font:900 34px/1.1 Nunito,system-ui,sans-serif;margin:14px 0 6px;letter-spacing:-.5px}" +
      "#ecoLogin p{margin:0 0 18px;opacity:.85}" +
      "#ecoLogin label{display:block;font-size:14px;font-weight:600;margin:12px 0 4px}" +
      "#ecoLogin input{width:100%;box-sizing:border-box;min-height:48px;border-radius:12px;border:0;padding:0 14px;font:16px Figtree,system-ui,sans-serif;color:#1d1f1c;background:#fff}" +
      "#ecoLogin button{width:100%;min-height:50px;border-radius:12px;border:0;font:800 16px Figtree,system-ui,sans-serif;cursor:pointer;margin-top:12px}" +
      "#ecoLogin .g{background:#fff;color:#1d1f1c;display:flex;align-items:center;justify-content:center;gap:10px}" +
      "#ecoLogin .p{background:#22b15a;color:#fff}" +
      "#ecoLogin .s{background:transparent;color:#fff;border:1.5px solid rgba(255,255,255,.5)}" +
      "#ecoLogin .lk{background:none;min-height:40px;color:#bfe9cf;font-weight:600;text-decoration:underline;margin-top:6px}" +
      "#ecoLogin .ou{display:flex;align-items:center;gap:10px;margin:18px 0 4px;opacity:.7;font-size:14px}#ecoLogin .ou:before,#ecoLogin .ou:after{content:'';flex:1;height:1px;background:rgba(255,255,255,.35)}" +
      "#ecoLogin .er{min-height:22px;margin-top:10px;color:#ffd3a8;font-weight:600}" +
      "#ecoLogin button:disabled{opacity:.6}";
    document.head.appendChild(css);
    tela = document.createElement("div");
    tela.id = "ecoLogin";
    tela.innerHTML =
      '<div class="bx" role="dialog" aria-labelledby="ecoTit">' +
      '<svg width="56" height="56" viewBox="0 0 64 64" aria-hidden="true"><path fill-rule="evenodd" d="M24 8H52a4 4 0 0 1 4 4V52a4 4 0 0 1-4 4H24L8 32ZM22.6 32a3.6 3.6 0 1 0-7.2 0a3.6 3.6 0 1 0 7.2 0Z" fill="#22B15A"/><rect x="28" y="18" width="6.5" height="28" rx="3.25" fill="#FBFBF8"/><rect x="28" y="18" width="22" height="6.5" rx="3.25" fill="#FBFBF8"/><rect x="28" y="28.75" width="18" height="6.5" rx="3.25" fill="#FBFBF8"/><rect x="28" y="39.5" width="15.5" height="6.5" rx="3.25" fill="#FF8A1F"/></svg>' +
      '<h1 id="ecoTit">Ecônomo</h1><p>Entre para guardar suas compras e ver as ofertas da sua cidade.</p>' +
      '<button class="g" id="ecoG" type="button"><svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.6l6.7-6.7C35.6 2.4 30.2 0 24 0 14.6 0 6.6 5.4 2.7 13.2l7.8 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z"/><path fill="#FBBC05" d="M10.5 28.7c-.5-1.5-.8-3-.8-4.7s.3-3.2.8-4.7l-7.8-6.1C1 16.6 0 20.2 0 24s1 7.4 2.7 10.8l7.8-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.8 2.3-8.4 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.8 6.1C6.6 42.6 14.6 48 24 48z"/></svg>Continuar com o Google</button>' +
      '<div class="ou">ou com e-mail</div>' +
      '<form id="ecoF" novalidate><label for="ecoE">E-mail</label><input id="ecoE" type="email" autocomplete="email" inputmode="email">' +
      '<label for="ecoS">Senha</label><input id="ecoS" type="password" autocomplete="current-password">' +
      '<button class="p" id="ecoEnt" type="submit">Entrar</button>' +
      '<button class="s" id="ecoCri" type="button">Criar conta</button>' +
      '<button class="lk" id="ecoEsq" type="button">Esqueci a senha</button></form>' +
      '<div class="er" id="ecoEr" role="status" aria-live="polite"></div></div>';
    document.body.appendChild(tela);
    var $ = function (id) { return document.getElementById(id); };
    function ocupado(on) { ["ecoG", "ecoEnt", "ecoCri", "ecoEsq"].forEach(function (i) { $(i).disabled = on; }); }
    function falha(e) { ocupado(false); $("ecoEr").textContent = msgErro(e); }
    function dados() { return { e: $("ecoE").value.trim(), s: $("ecoS").value }; }
    $("ecoG").addEventListener("click", function () {
      $("ecoEr").textContent = ""; ocupado(true);
      var prov = new firebase.auth.GoogleAuthProvider();
      prov.setCustomParameters({ prompt: "select_account" });
      auth.signInWithPopup(prov).catch(function (e) {
        if (e && (e.code === "auth/popup-blocked" || e.code === "auth/operation-not-supported-in-this-environment")) return auth.signInWithRedirect(prov);
        throw e;
      }).catch(falha);
    });
    $("ecoF").addEventListener("submit", function (ev) {
      ev.preventDefault(); var d = dados(); $("ecoEr").textContent = "";
      if (!d.e) { $("ecoEr").textContent = "Digite o seu e-mail."; return; }
      if (!d.s) { $("ecoEr").textContent = "Digite a senha."; return; }
      ocupado(true); auth.signInWithEmailAndPassword(d.e, d.s).catch(falha);
    });
    $("ecoCri").addEventListener("click", function () {
      var d = dados(); $("ecoEr").textContent = "";
      if (!d.e) { $("ecoEr").textContent = "Digite o e-mail que você quer usar."; return; }
      if (d.s.length < 6) { $("ecoEr").textContent = "Crie uma senha com pelo menos 6 letras ou números."; return; }
      ocupado(true); auth.createUserWithEmailAndPassword(d.e, d.s).catch(falha);
    });
    $("ecoEsq").addEventListener("click", function () {
      var d = dados();
      if (!d.e) { $("ecoEr").textContent = "Digite o seu e-mail acima e toque de novo em Esqueci a senha."; return; }
      ocupado(true);
      auth.sendPasswordResetEmail(d.e).then(function () { ocupado(false); $("ecoEr").textContent = "Pronto. Mandamos um e-mail para você criar uma senha nova."; }).catch(falha);
    });
  }

  auth.getRedirectResult().catch(function () {});
  auth.onAuthStateChanged(function (u) {
    if (u) {
      if (tela) tela.hidden = true;
      guardarEmail(u);
      preencherEmail(u);
      if (resolveUser) { var r = resolveUser; resolveUser = null; pedirTermos(u).then(function () { r(u); }); }
      else if (window.__ecoUid && window.__ecoUid !== u.uid) location.reload();
      window.__ecoUid = u.uid;
    } else {
      if (window.__ecoUid) { location.reload(); return; }
      if (document.body) montarTela(); else document.addEventListener("DOMContentLoaded", montarTela);
    }
  });

  window.economoSair = function () { auth.signOut().then(function () { location.reload(); }); };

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
  var MODELOS = ["gemini-3.5-flash-lite", "gemini-3.1-flash-lite", "gemini-2.5-flash-lite", "gemini-3.5-flash", "gemini-2.5-flash", "gemini-3.8-flash"], fazModelo = null, modeloBom = 0;
  try { var mb = localStorage.getItem("eco.iaModelo"); if (mb && MODELOS.indexOf(mb) > 0) { MODELOS.splice(MODELOS.indexOf(mb), 1); MODELOS.unshift(mb); } } catch (e) {}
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
  var sample = {
    limits: function () { return Promise.resolve({ images: true }); },
    json: async function (prompt, o) {
      if (!window.EcoIA) throw Object.assign(new Error("ia indisponível"), { code: "not_available" });
      if (!fazModelo) fazModelo = window.EcoIA.criar(CFG, CHAVE_SITE);
      var partes = [String(prompt)];
      var imgs = (o && o.images) || [];
      for (var i = 0; i < imgs.length; i++) partes.push(await blobParaParte(imgs[i]));
      var ultimo, limites = 0;
      for (var k = modeloBom; k < MODELOS.length; k++) {
        try {
          var r = await fazModelo(MODELOS[k], true).generateContent(partes);
          modeloBom = k; try { localStorage.setItem("eco.iaModelo", MODELOS[k]); } catch (e) {}
          var t = r.response.text();
          try { return limpaJson(t); } catch (e) { throw Object.assign(new Error("json"), { text: t }); }
        } catch (e) {
          if (e && e.text) throw e;
          ultimo = e;
          var msg = String((e && (e.message || e.code)) || "");
          try { console.warn("IA", MODELOS[k], msg.slice(0, 300)); localStorage.setItem("eco.iaErro", MODELOS[k] + ": " + msg.slice(0, 300)); } catch (x) {}
          // limite de uso ou modelo fora do plano grátis: tenta o próximo modelo
          if (/429|quota|RESOURCE_EXHAUSTED|rate/i.test(msg)) { limites++; continue; }
          if (/404|not found|not supported|is not available|NOT_FOUND|403|PERMISSION|billing/i.test(msg)) continue;
          throw Object.assign(e, { detalhe: msg.slice(0, 160) });
        }
      }
      modeloBom = 0;
      if (limites) throw Object.assign(new Error("limite"), { code: "rate_limited", detalhe: String((ultimo && ultimo.message) || "").slice(0, 160) });
      throw ultimo || new Error("sem modelo");
    }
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
