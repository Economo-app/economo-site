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
  // Proteção extra (App Check) DESLIGADA por enquanto: a chave antiga dava erro 401 na IA e o arquivo dela travava
  // o login e o banco no celular. O site não carrega esse arquivo. Ligar depois, testado no celular.
  var APP_CHECK = false;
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
  function docRef(path) {
    var r = fs.doc(path);
    return {
      id: r.id, path: path,
      get: function () { return r.get().then(wDoc); },
      set: function (o) { return ehMeuUsuario(path) ? gravaJuntando(r, o) : r.set(enc(o)); },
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
  var TERMOS_V = 1;
  function pedirTermos(u) {
    var ref = docRef("usuarios/" + u.uid);
    var espera = new Promise(function (r) { setTimeout(function () { r(null); }, 6000); });
    return Promise.race([ref.get(), espera]).then(function (s) {
      var cur = (s && s.exists && s.data()) || {};
      if (cur.termos && cur.termos.v >= TERMOS_V) return;
      var local = 0; try { local = +localStorage.getItem("eco.termos." + u.uid) || 0; } catch (e) {}
      // grava só o aceite; a gravação de usuarios/<id> junta com o que já existe (não apaga e-mail, dias...)
      if (local >= TERMOS_V) { if (s) ref.set({ termos: { v: TERMOS_V, em: new Date().toISOString() } }).catch(function () {}); return; }
      return new Promise(function (ok) { mostrarTermos(function () {
        // grava o aceite; se a internet demorar, segue mesmo assim (a gravação termina sozinha depois)
        var c2 = { termos: { v: TERMOS_V, em: new Date().toISOString() } };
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
        '<p>Para usar o Price City, leia e aceite como o app cuida dos seus dados.</p>' +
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
      "#ecoLogin .er{min-height:0;margin-top:10px;color:#ffd3a8;font-weight:600}#ecoLogin .er:empty{margin:0}" +
      "#ecoLogin button:disabled{opacity:.6}" +
      "#ecoLogin button.olho{position:absolute;right:4px;top:4px;width:48px;min-height:40px;height:40px;margin:0;padding:0;background:transparent;color:#1d1f1c;display:flex;align-items:center;justify-content:center;border-radius:10px}" +
      "#ecoLogin button.olho svg{width:24px;height:24px}";
    document.head.appendChild(css);
    tela = document.createElement("div");
    tela.id = "ecoLogin";
    tela.innerHTML =
      '<div class="bx" role="dialog" aria-labelledby="ecoTit">' +
      '<svg width="56" height="56" viewBox="0 0 64 64" aria-hidden="true"><path fill-rule="evenodd" d="M24 8H52a4 4 0 0 1 4 4V52a4 4 0 0 1-4 4H24L8 32ZM22.6 32a3.6 3.6 0 1 0-7.2 0a3.6 3.6 0 1 0 7.2 0Z" fill="#22B15A"/><rect x="27" y="29" width="7.5" height="18" rx="1.6" fill="#FBFBF8"/><rect x="36" y="17" width="8.5" height="30" rx="1.6" fill="#FF8A1F"/><rect x="46" y="24.5" width="6.5" height="22.5" rx="1.6" fill="#FBFBF8"/><g fill="#22B15A"><rect x="29" y="32" width="3.5" height="3" rx=".8"/><rect x="29" y="38" width="3.5" height="3" rx=".8"/><rect x="47.8" y="28" width="3" height="3" rx=".8"/><rect x="47.8" y="34" width="3" height="3" rx=".8"/><rect x="47.8" y="40" width="3" height="3" rx=".8"/></g><g fill="#FBFBF8"><rect x="38.3" y="21" width="3.9" height="3" rx=".8"/><rect x="38.3" y="27" width="3.9" height="3" rx=".8"/><rect x="38.3" y="33" width="3.9" height="3" rx=".8"/><rect x="38.3" y="39" width="3.9" height="3" rx=".8"/></g></svg>' +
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
      '<button class="lk" id="ecoEsq" type="button">Esqueci a senha</button></form></div>';
    document.body.appendChild(tela);
    var $ = function (id) { return document.getElementById(id); };
    // botões ficam desativados só enquanto o login trabalha; se passar de 20 s sem resposta, voltam com aviso
    var vigia = null;
    function ocupado(on) {
      ["ecoG", "ecoEnt", "ecoCri", "ecoEsq"].forEach(function (i) { $(i).disabled = on; });
      clearTimeout(vigia);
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
      $("ecoS").type = ver ? "text" : "password";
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
    $("ecoG").addEventListener("click", function () {
      if (IOS_ICONE) {
        $("ecoEr").textContent = "Pelo ícone da tela de início do iPhone, o Google não deixa entrar. Digite o seu e-mail e uma senha abaixo. Primeira vez? Toque em Criar conta. Já entrou antes pelo Google? Digite o mesmo e-mail e toque em Esqueci a senha para criar uma senha: é a mesma conta, com todos os seus dados.";
        try { $("ecoE").focus(); } catch (e) {}
        return;
      }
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
      if (modo === "criar") {
        if (!d.e) { $("ecoEr").textContent = "Digite o e-mail que você quer usar."; $("ecoE").focus(); return; }
        if (d.s.length < 6) { $("ecoEr").textContent = "Crie uma senha com pelo menos 6 letras ou números."; $("ecoS").focus(); return; }
        if (d.s !== d.s2) { $("ecoEr").textContent = "As duas senhas não estão iguais. Digite de novo."; $("ecoS2").focus(); return; }
        ocupado(true); auth.createUserWithEmailAndPassword(d.e, d.s).catch(falha); return;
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
      auth.sendPasswordResetEmail(d.e).then(function () { ocupado(false); $("ecoEr").textContent = "Pronto. Mandamos um e-mail para você criar uma senha nova."; }).catch(falha);
    });
  }

  auth.getRedirectResult().catch(function () {});
  auth.onAuthStateChanged(function (u) {
    if (u) {
      // outra conta neste aparelho: esquece o perfil aberto pela conta anterior (cada conta escolhe o seu)
      try { if (sessionStorage.getItem("eco.uidSessao") !== u.uid) { sessionStorage.removeItem("minhasCompras.pidSessao"); sessionStorage.setItem("eco.uidSessao", u.uid); } } catch (e) {}
      if (tela) { tela.hidden = true; try { ["ecoG", "ecoEnt", "ecoCri", "ecoEsq"].forEach(function (i) { var b = document.getElementById(i); if (b) b.disabled = false; }); } catch (e) {} }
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
  var sample = {
    limits: function () { return Promise.resolve({ images: true }); },
    json: async function (prompt, o) {
      if (!window.EcoIA) throw Object.assign(new Error("ia indisponível"), { code: "not_available" });
      if (typeof navigator !== "undefined" && navigator.onLine === false) throw Object.assign(new Error("sem internet"), { code: "offline", detalhe: "sem internet" });
      if (!fazModelo) fazModelo = window.EcoIA.criar(CFG, APP_CHECK ? CHAVE_SITE : "");
      var partes = [String(prompt)];
      var imgs = (o && o.images) || [];
      for (var i = 0; i < imgs.length; i++) partes.push(await blobParaParte(imgs[i]));
      // no limite de uso, tenta outro modelo (cada um tem a sua cota), mas no máximo 2 vezes a mais
      // (com foto, só 1 vez a mais: a mesma foto não é enviada 6 vezes)
      var ultimo = null, tipoUlt = null, limites = 0, maxLimite = imgs.length ? 1 : 2;
      var ordem = [];
      for (var k = 0; k < MODELOS.length; k++) { var j = (modeloBom + k) % MODELOS.length; if (!estaFora(MODELOS[j])) ordem.push(j); }
      if (!ordem.length) { fora = {}; for (var k2 = 0; k2 < MODELOS.length; k2++) ordem.push((modeloBom + k2) % MODELOS.length); }
      for (var n = 0; n < ordem.length; n++) {
        var idx = ordem[n];
        try {
          var r = await fazModelo(MODELOS[idx], true).generateContent(partes);
          modeloBom = idx; try { localStorage.setItem("eco.iaModelo", MODELOS[idx]); } catch (e) {}
          var t = r.response.text();
          try { return limpaJson(t); } catch (e) { throw Object.assign(new Error("json"), { text: t }); }
        } catch (e) {
          if (e && e.text) throw e;
          ultimo = e; tipoUlt = tipoErroIA(e);
          var msg = String((e && (e.message || e.code)) || "");
          try { console.warn("IA", MODELOS[idx], tipoUlt.tipo, msg.slice(0, 300)); localStorage.setItem("eco.iaErro", new Date().toISOString().slice(0, 16) + " " + MODELOS[idx] + " [" + tipoUlt.tipo + "]: " + msg.slice(0, 300)); } catch (x) {}
          if (tipoUlt.tipo === "modelo") { marcaFora(MODELOS[idx], tipoUlt.semCota ? 1 : 7); continue; }          // modelo não existe / fora do plano: próximo
          if (tipoUlt.tipo === "limite" && limites < maxLimite) { limites++; continue; } // limite: tenta outro modelo, poucas vezes
          break;                                                                        // rede, foto, permissão, servidor: para na hora
        }
      }
      var tp = tipoUlt || { tipo: "outro", st: 0 };
      throw Object.assign(new Error(tp.tipo), { code: CODIGO[tp.tipo] || "ia_erro", detalhe: erroCurto(tp) });
    }
  };

  // dono que entrou com e-mail e senha: o painel exige e-mail confirmado. Manda o link de confirmação.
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
  window.economoConfirmarConta = function () {
    var u = auth.currentUser;
    if (!u) return Promise.resolve("Entre na sua conta de novo para redefinir o PIN.");
    var prov = (u.providerData || []).map(function (x) { return x && x.providerId; });
    if (prov.indexOf("google.com") >= 0) {
      var g = new firebase.auth.GoogleAuthProvider();
      try { g.setCustomParameters({ login_hint: u.email || "" }); } catch (e) {}
      return u.reauthenticateWithPopup(g).then(function () { return true; }).catch(function (e) {
        var c = (e && e.code) || "";
        if (c === "auth/popup-closed-by-user" || c === "auth/cancelled-popup-request") return "";
        if (c === "auth/user-mismatch") return "Escolha a mesma conta do Google com que você entrou no app.";
        if (c === "auth/popup-blocked") return "O celular bloqueou a janela do Google. Toque de novo em \"Esqueci o PIN\".";
        return "Não consegui confirmar a sua conta agora. Confira a internet e tente de novo.";
      });
    }
    return new Promise(function (ok) {
      var f = document.createElement("div");
      f.setAttribute("role", "dialog");
      f.style.cssText = "position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:18px";
      f.innerHTML = '<form style="background:#fff;color:#1b1b1b;border-radius:18px;padding:20px;max-width:380px;width:100%;font:16px/1.4 Nunito,system-ui,sans-serif">' +
        '<b style="font-size:19px;display:block;margin-bottom:6px">Confirme que é você</b>' +
        '<p style="margin:0 0 12px;color:#555">Digite a senha da sua conta (' + String(u.email || "").replace(/[<>&"]/g, "") + '). Depois você cria um PIN novo.</p>' +
        '<input type="password" autocomplete="current-password" style="width:100%;box-sizing:border-box;font-size:17px;padding:12px;border:1.5px solid #ccc;border-radius:12px">' +
        '<div style="color:#b42318;min-height:20px;margin-top:6px;font-size:14px"></div>' +
        '<div style="display:flex;gap:8px;margin-top:8px"><button type="submit" style="flex:1;padding:12px;border:0;border-radius:12px;background:#22B15A;color:#fff;font-weight:800;font-size:16px">Confirmar</button>' +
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
