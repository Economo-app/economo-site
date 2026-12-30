/* Price City: trazer os dados do app antigo.
   1) Desenvolvedor: painel → "Trazer dados do app antigo" (lojas, preços, folhetos, contas...).
   2) Cada pessoa: na tela de cadastro → "Já usava o Price City? Traga seus dados" (compras, renda, perfis...). */
(function () {
  "use strict";
  var ENCERRADA = true;   // 30/12/2026: todos já vieram; troque para false para mostrar de novo
  var PUBLICAS = ["mercados", "precos", "usuarios", "sugestoes", "folhetos", "cadastros", "diretorio", "feed", "feedimg", "rcom", "rcomimg", "play"];
  function db() { return window.__ecoDB; }
  function eu() { var a = window.firebase && firebase.auth && firebase.auth(); return a && a.currentUser; }
  function el(html) { var d = document.createElement("div"); d.innerHTML = html.trim(); return d.firstChild; }
  function trocaId(obj, de, para) { return de && para && de !== para ? JSON.parse(JSON.stringify(obj).split(de).join(para)) : obj; }
  // escolhe um arquivo .json. Avisa enquanto lê, quando a pessoa desiste e quando o arquivo é grande demais.
  function lerArquivo(cb, msg, maxMB) {
    var i = document.createElement("input"); i.type = "file"; i.accept = ".json,application/json"; i.style.display = "none";
    var fim = false;
    function saiu(texto) { if (fim) return; fim = true; i.remove(); if (msg && texto !== null) msg.textContent = texto; cb(null, null, true); }
    i.addEventListener("cancel", function () { saiu("Nenhum arquivo escolhido."); });
    i.addEventListener("change", function () {
      var f = i.files && i.files[0]; if (!f) { saiu("Nenhum arquivo escolhido."); return; }
      fim = true; i.remove();
      if (f.size > (maxMB || 40) * 1048576) { if (msg) msg.textContent = "Esse arquivo é grande demais (" + Math.round(f.size / 1048576) + " MB). Confira se é o arquivo certo."; cb(null, f.name, true); return; }
      if (msg) msg.textContent = "Lendo o arquivo…";
      var r = new FileReader(); r.onload = function () { var o = null; try { o = JSON.parse(r.result); } catch (e) {} cb(o, f.name); };
      r.onerror = function () { cb(null); }; r.readAsText(f);
    });
    document.body.appendChild(i); i.click();
  }
  // um botão por vez: enquanto trabalha, fica desativado (evita duas importações seguidas)
  function ocupar(btn, on, txt) { if (!btn) return; if (on) { btn.dataset.txt = btn.dataset.txt || btn.textContent; btn.disabled = true; if (txt) btn.textContent = txt; } else { btn.disabled = false; if (btn.dataset.txt) btn.textContent = btn.dataset.txt; } }
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function raw() { try { return firebase.firestore(); } catch (e) { return null; } }
  async function emLotes(lista, fn, prog) {
    var feito = 0, falhas = 0;
    for (var k = 0; k < lista.length; k += 6) {
      var antes = feito, lote = lista.slice(k, k + 6);
      await Promise.all(lote.map(function (x) { return fn(x).then(function () { feito++; }, function () { falhas++; }); }));
      if (feito === antes) { falhas += lista.length - k - lote.length; if (prog) prog(lista.length, lista.length); break; }   // ninguém respondeu: para e avisa
      if (prog) prog(feito + falhas, lista.length);
    }
    return { feito: feito, falhas: falhas };
  }

  /* ---------- 1) desenvolvedor ---------- */
  /* Quem trouxe os próprios dados deixa migra/<id novo> = {de: id antigo, email do login, ...}.
     Juntar = apagar as cópias antigas (id antigo) e trocar o id antigo pelo novo nos documentos do sistema.
     NUNCA é automático: o painel mostra cada pedido com os dados para conferir e só junta quando o dono toca
     em "Sim, juntar". Antes de apagar, guarda uma cópia de cada documento em admin/bkm-<id novo>-<n>. */
  var minusc = function (t) { return String(t || "").trim().toLowerCase(); };
  async function lerJson(path) { try { var x = await db().doc(path).get(); return x.exists ? (x.data() || {}) : null; } catch (e) { return null; } }
  async function pedidosJuntar() {
    var D = db(); if (!D) return [];
    var s = await D.collection("migra").get(), L = [], porDe = {};
    s.docs.forEach(function (d) { var x = d.data() || {}; if (x.de) { L.push({ novo: d.id, x: x }); (porDe[x.de] = porDe[x.de] || []).push(d.id); } });
    var out = [];
    for (var p of L) {
      if (p.x.juntado) continue;
      if (!/^u_[A-Za-z0-9_-]{8,40}$/.test(String(p.x.de || ""))) { out.push({ novo: p.novo, de: String(p.x.de || ""), invalido: true, emailNovo: p.x.email || "", verif: p.x.verificado === true, emailAntigo: "", nomeAntigo: "", nomeArquivo: p.x.nome || "", emailArquivo: "", itens: p.x.itens || 0, em: p.x.em || "", prova: "sem", outros: [], jaJuntado: true, temCadAntigo: false }); continue; }
      var cadAntigo = await lerJson("cadastros/" + p.x.de), usNovo = await lerJson("usuarios/" + p.novo);
      var emailNovo = p.x.email || "", verif = p.x.verificado === true;
      var emailAntigo = (cadAntigo && cadAntigo.email) || "", nomeAntigo = (cadAntigo && cadAntigo.nome) || p.x.nome || "";
      var outros = (porDe[p.x.de] || []).filter(function (i) { return i !== p.novo; });
      var jaJuntado = L.some(function (q) { return q.novo !== p.novo && q.x.de === p.x.de && q.x.juntado; });
      var prova = "sem";   // confere | diferente | sem
      if (emailNovo && emailAntigo) prova = (verif && minusc(emailNovo) === minusc(emailAntigo)) ? "confere" : "diferente";
      out.push({ novo: p.novo, de: p.x.de, emailNovo: emailNovo || (usNovo && usNovo.email) || "", verif: verif, emailAntigo: emailAntigo, nomeAntigo: nomeAntigo,
        nomeArquivo: p.x.nome || "", emailArquivo: p.x.emailArquivo || "", itens: p.x.itens || 0, em: p.x.em || "", prova: prova, outros: outros, jaJuntado: jaJuntado, temCadAntigo: !!cadAntigo });
    }
    return out;
  }
  var PASSA = ["mercados", "precos", "folhetos", "rcom", "rcomimg", "play", "feed", "feedimg"];
  async function juntarUm(p, prog) {
    if (!/^u_[A-Za-z0-9_-]{8,40}$/.test(String(p.de || ""))) throw new Error("pedido inválido");
    var D = db(), R = raw(), n = 0;
    async function copia(path, dados) { await D.doc("admin/bkm-" + p.novo + "-" + (n++)).set({ path: path, dados: dados, de: p.de, para: p.novo, em: new Date().toISOString() }); }
    for (var c of PUBLICAS) {
      var o = await D.doc(c + "/" + p.de).get();
      if (o.exists) {
        await copia(c + "/" + p.de, o.data());
        // se a conta nova ainda não tem esta parte, ela passa para lá antes de sair da antiga: a loja nunca some para os clientes
        if (PASSA.indexOf(c) >= 0) {
          var nv = await comPrazoM(D.doc(c + "/" + p.novo).get());
          if (!nv.exists) { await comPrazoM(D.doc(c + "/" + p.novo).set(trocaId(o.data(), p.de, p.novo))); nv = await comPrazoM(D.doc(c + "/" + p.novo).get()); if (!nv.exists) throw new Error("não passou"); }
        }
        await D.doc(c + "/" + p.de).delete();
      }
      if (prog) prog("Juntando… " + c);
    }
    var sis = await D.collection("folhetos").get();
    for (var d of sis.docs) {
      if (d.id.charAt(0) !== "_") continue;
      if (JSON.stringify(d.data()).indexOf(p.de) >= 0) { await copia("folhetos/" + d.id, d.data()); await D.doc("folhetos/" + d.id).set(trocaId(d.data(), p.de, p.novo)); }
    }
    var b = await D.doc("bloqueio/" + p.de).get();
    if (b.exists) { await copia("bloqueio/" + p.de, b.data()); await D.doc("bloqueio/" + p.novo).set(b.data()); await D.doc("bloqueio/" + p.de).delete(); }
    var atual = {}; try { var m = await R.doc("migra/" + p.novo).get(); if (m.exists) atual = m.data() || {}; } catch (e) {}
    await R.doc("migra/" + p.novo).set(Object.assign({}, atual, { juntado: new Date().toISOString(), copias: n }));
  }
  function linhaPedido(p, i) {
    var aviso = p.itens < 0 ? '<b style="color:#b45309">A conta antiga era usada por várias pessoas. Não dá para juntar: os dados das outras iriam junto.</b>' : p.invalido ? '<b style="color:#b91c1c">Pedido inválido: não aponta para uma conta do app antigo. Não dá para juntar.</b>' : p.jaJuntado ? '<b style="color:#b45309">Esse cadastro antigo já foi juntado com outra conta. Não dá para juntar de novo.</b>'
      : p.prova === "confere" ? '<b style="color:#15803d">Confere: o e-mail do login (confirmado) é o mesmo do cadastro antigo.</b>'
      : p.prova === "diferente" ? '<b style="color:#b91c1c">Atenção: o e-mail do login não é o mesmo do cadastro antigo' + (p.verif ? "" : " (ou não está confirmado)") + '. Só junte se você tiver certeza de que é a mesma pessoa.</b>'
      : '<b style="color:#b45309">Não dá para conferir: ' + (p.temCadAntigo ? "o cadastro antigo não tem e-mail" : "o cadastro antigo não está aqui (traga o arquivo do app antigo primeiro)") + '. Só junte se você tiver certeza.</b>';
    return '<div class="ecoMigP" style="border:1px solid var(--line,#ddd);border-radius:12px;padding:10px 12px;margin-top:8px">' +
      '<div>E-mail novo: <b>' + esc(p.emailNovo || "não informado") + '</b>' + (p.emailNovo ? (p.verif ? " (confirmado)" : " (não confirmado)") : "") + '</div>' +
      '<div>Cadastro antigo: <b>' + esc(p.nomeAntigo || "sem nome") + '</b>' + (p.emailAntigo ? " · " + esc(p.emailAntigo) : "") + '</div>' +
      (p.nomeArquivo || p.emailArquivo ? '<div class="pmeta">No arquivo da pessoa: ' + esc(p.nomeArquivo) + (p.emailArquivo ? " · " + esc(p.emailArquivo) : "") + '</div>' : "") +
      '<div class="pmeta">' + (p.itens > 0 ? p.itens + " itens trazidos" : "") + (p.em ? " · " + esc(String(p.em).slice(0, 10).split("-").reverse().join("/")) : "") + (p.outros.length ? " · outra(s) " + p.outros.length + " conta(s) pediram o mesmo cadastro antigo" : "") + '</div>' +
      '<div style="margin-top:6px">' + aviso + '</div>' +
      (p.jaJuntado || p.itens < 0 ? "" : '<button class="btn sm" type="button" data-ecojunta="' + i + '" style="margin-top:8px">Juntar esta conta</button>' +
        '<div data-ecoconf="' + i + '" hidden style="margin-top:8px"><p class="hint" style="margin:0 0 6px">Juntar apaga as cópias antigas (fica uma cópia de segurança no painel) e passa as lojas, preços e liberações para a conta nova. Confirma?</p>' +
        '<button class="btn sm" type="button" data-ecosim="' + i + '">Sim, juntar</button> <button class="btn sm ghost" type="button" data-econao="' + i + '">Cancelar</button></div>') +
      '<p class="pmeta" data-ecomsg="' + i + '" role="status" style="margin-top:6px"></p></div>';
  }
  // (Antes era automático. Desligado: ver listaPedidos.) Como era: quando o dono abre o painel, as contas que trouxeram os dados do app antigo
  // e cujo e-mail confirmado é o mesmo do cadastro antigo passam a loja/preços para a conta nova sozinhas
  // (com cópia de segurança). Qualquer outro caso fica parado, sem mexer em nada.
  // Só liga depois que as regras novas do banco estiverem coladas no Firebase.
  var JUNTAR_AUTO = false;   // decidido na auditoria: só com botão e confirmação
  async function mostrarPedidos(box) {
    if (!box) return;
    box.innerHTML = "";
    if (!JUNTAR_AUTO) return listaPedidos(box);
    var L; try { L = await pedidosJuntar(); } catch (e) { return; }
    var ok = 0;
    for (var p of L) {
      if (p.invalido || p.jaJuntado || p.prova !== "confere" || (p.outros && p.outros.length) || p.itens < 0) continue;   // itens < 0: conta antiga de várias pessoas, não junta
      try { await juntarUm(p); ok++; } catch (e) {}
    }
    if (ok) box.innerHTML = '<p class="pmeta" style="margin-top:10px">' + ok + (ok === 1 ? " conta que veio" : " contas que vieram") + ' do app antigo foi atualizada: a loja e os preços passaram para a conta nova da mesma pessoa.</p>';
  }
  function ligarPedidos(box) {
    if (!box) return;
    box.addEventListener("click", async function (e) {
      var b = e.target.closest && e.target.closest("button"); if (!b || !box.contains(b)) return;
      if (b.hasAttribute("data-ecotenta")) { mostrarPedidos(box); return; }
      var i = b.getAttribute("data-ecojunta") || b.getAttribute("data-ecosim") || b.getAttribute("data-econao"); if (i === null) return;
      var conf = box.querySelector('[data-ecoconf="' + i + '"]'), abre = box.querySelector('[data-ecojunta="' + i + '"]'), m = box.querySelector('[data-ecomsg="' + i + '"]'), p = (box.__L || [])[+i];
      if (b.hasAttribute("data-ecojunta")) { conf.hidden = false; abre.hidden = true; return; }
      if (b.hasAttribute("data-econao")) { conf.hidden = true; abre.hidden = false; return; }
      if (!p || b.disabled) return;
      ocupar(b, true, "Juntando…");
      try { await juntarUm(p, function (t) { m.textContent = t; }); conf.hidden = true; m.textContent = "Pronto: esta conta foi juntada. Ficou uma cópia de segurança de tudo."; }
      catch (er) { ocupar(b, false); m.textContent = "Não deu certo agora. O que ainda não tinha passado continua como estava. Toque de novo para tentar."; }
    });
  }
  // só mostra. Nada é juntado sem o toque do dono e a confirmação, conta por conta.
  async function listaPedidos(box) {
    box.innerHTML = '<p class="pmeta" style="margin-top:10px">Procurando contas para juntar…</p>';
    var L; try { L = await comPrazoM(pedidosJuntar()); } catch (e) { box.innerHTML = '<p class="pmeta" style="margin-top:10px">Não consegui ver agora as contas para juntar.</p><button class="btn sm ghost" type="button" data-ecotenta="1">Tentar de novo</button>'; return; }
    box.__L = L;
    box.innerHTML = L.length ? '<h3 class="sub3" style="margin-top:18px">Limpar cadastros antigos (' + L.length + ')</h3><p class="hint">Opcional. Compras, renda e finanças destas pessoas já vieram com elas. O botão Juntar passa a loja, os preços publicados e as liberações do cadastro antigo para a conta nova e apaga a cópia velha. Para quem não tinha loja nem preço publicado, pode deixar como está.</p>' + L.map(linhaPedido).join("") : "";
  }
  function cartaoDev() {
    if (ENCERRADA) return;
    var body = document.getElementById("devBody");
    if (!body || body.hidden || document.getElementById("ecoMigDev")) return;
    var bar = body.querySelector(".devBar");
    var c = el('<div class="paper" id="ecoMigDev" data-dt="antigo"><h2>Trazer dados do app antigo</h2>' +
      '<p class="hint">Use uma vez: escolha o arquivo <b>economo-dados-app-antigo.json</b>, feito no app antigo. Ele traz lojas, preços, folhetos, contas e cadastros. Nada do que já está aqui é apagado.</p>' +
      '<button class="btn" type="button" id="ecoMigDevGo" style="width:100%">Escolher o arquivo</button><p class="pmeta" id="ecoMigDevMsg" role="status" style="margin-top:8px"></p>' +
      '<div id="ecoMigLista"></div></div>');
    body.appendChild(c);
    var abaA = document.querySelector('#devTabs [data-dtab="antigo"]'); if (abaA) c.hidden = abaA.getAttribute("aria-selected") !== "true";
    var msg = c.querySelector("#ecoMigDevMsg"), btn = c.querySelector("#ecoMigDevGo"), lista = c.querySelector("#ecoMigLista");
    ligarPedidos(lista);
    btn.addEventListener("click", function () {
      if (btn.disabled) return;
      ocupar(btn, true, "Escolhendo o arquivo…"); msg.textContent = "";
      lerArquivo(async function (o, nome, parou) {
        if (parou) { ocupar(btn, false); return; }
        if (!o || o.tipo !== "economo-semente" || !o.docs) { ocupar(btn, false); msg.textContent = "Esse não é o arquivo certo. Escolha o economo-dados-app-antigo.json."; return; }
        ocupar(btn, true, "Trazendo…");
        try {
          var D = db(), lista2 = Object.keys(o.docs), pulados = 0;
          msg.textContent = "Trazendo… 0 de " + lista2.length;
          var FV = await abreVindas(D, "admin/vindas");
          var r = await emLotes(lista2, async function (p) {
            var x = await comPrazoM(D.doc(p).get()); if (x.exists || veio(FV, p)) { pulados++; anota(FV, p); return; }
            await comPrazoM(D.doc(p).set(o.docs[p])); anota(FV, p);
          }, function (n, t) { msg.textContent = "Trazendo… " + n + " de " + t; });
          await guardaVindas(FV);
          msg.textContent = "Pronto: " + (r.feito - pulados) + " itens trazidos" + (r.falhas ? ", " + r.falhas + " não foram (toque de novo para tentar)" : "") + ". Feche e abra o app para ver tudo.";
        } catch (e) { msg.textContent = "Não deu certo agora. Toque de novo para tentar."; }
        ocupar(btn, false);
        mostrarPedidos(lista);
      }, msg, 200);
    });
    mostrarPedidos(lista);
  }

  /* ---------- 2) cada pessoa ---------- */
  /*A14-34*/
  // Do app antigo entra só o que ainda não existe aqui; nada do que a pessoa já tem é trocado; e o que já veio uma vez e ela apagou não volta.
  function comPrazoM(p) { return Promise.race([p, new Promise(function (_, n) { setTimeout(function () { n(new Error("demorou")); }, 20000); })]); }
  function marca(t) { var a = 5381, b = 52711; for (var i = 0; i < t.length; i++) { var c = t.charCodeAt(i); a = (Math.imul(a, 33) ^ c) >>> 0; b = (Math.imul(b, 31) ^ c) >>> 0; } return a.toString(36) + b.toString(36); }
  async function abreVindas(D, onde) { var s = await comPrazoM(D.doc(onde).get()), v = (s.exists && s.data()) || {}, F = { tem: {}, mudou: false, ref: D.doc(onde) }; (v.itens || []).forEach(function (x) { F.tem[x] = 1; }); return F; }
  function veio(F, t) { return F.tem[marca(t)] === 1; }
  function anota(F, t) { var m = marca(t); if (!F.tem[m]) { F.tem[m] = 1; F.mudou = true; } }
  function guardaVindas(F) { if (!F.mudou) return Promise.resolve(); F.mudou = false; return comPrazoM(F.ref.set({ itens: Object.keys(F.tem).slice(-40000), em: new Date().toISOString() })).catch(function () { F.mudou = true; }); }
  function vazioV(v) { return v === undefined || v === null || v === "" || (Array.isArray(v) && !v.length) || (typeof v === "object" && !Array.isArray(v) && !Object.keys(v).length); }
  function comId(x) { return !!(x && typeof x === "object" && x.id); }
  // a = o que está aqui; v = o que vem do app antigo
  function juntar(F, p, a, v, n) {
    n = n || 0; if (vazioV(v)) return a;
    if (vazioV(a)) return n && veio(F, p) ? a : v;
    if (Array.isArray(a) && Array.isArray(v)) { var ids = {}; a.forEach(function (x) { if (comId(x)) ids[x.id] = 1; }); return a.concat(v.filter(function (x) { return comId(x) && !ids[x.id] && !veio(F, p + "#" + x.id); })); }
    if (typeof a === "object" && typeof v === "object" && !Array.isArray(a) && !Array.isArray(v) && n < 5) {
      var r = Object.assign({}, a); Object.keys(v).forEach(function (k) { if (k in a) r[k] = juntar(F, p + "/" + k, a[k], v[k], n + 1); else if (!veio(F, p + "/" + k)) r[k] = v[k]; }); return r;
    }
    return a;
  }
  function anotaTudo(F, p, v, n) { n = n || 0; anota(F, p); if (n > 4 || !v || typeof v !== "object") return; if (Array.isArray(v)) v.forEach(function (x) { if (comId(x)) anota(F, p + "#" + x.id); }); else Object.keys(v).forEach(function (k) { anotaTudo(F, p + "/" + k, v[k], n + 1); }); }
  // fichas de ajuste, cadastro, perfis e as públicas são somadas por dentro; compra, renda, fatura etc. entram inteiras ou não entram
  function ehFicha(p) { return !/^data\//.test(p) || /\/lists\/(?:[^\/]+_)?(?:config|conta|perfis)\//.test(p); }
  async function gravaVinda(D, F, p, v) {
    var x = await comPrazoM(D.doc(p).get()), fi = ehFicha(p);
    if (x.exists) {
      if (!fi) { anota(F, p); return; }
      var cur = x.data(), nv = juntar(F, p, cur, v); if (estavel(nv) !== estavel(cur)) await comPrazoM(D.doc(p).set(nv)); anotaTudo(F, p, v); return;
    }
    if (veio(F, p)) return;                       // já veio uma vez e a pessoa apagou
    await comPrazoM(D.doc(p).set(v)); if (fi) anotaTudo(F, p, v); else anota(F, p);
  }
  async function trazerMeus(o, msg) {
    var u = eu(), D = db();
    if (!u || !D) { msg.textContent = "Entre na sua conta primeiro."; return; }
    if (!o || o.tipo !== "economo-pessoal" || !o.de || !o.docs) { msg.textContent = "Esse não é o arquivo certo. Use o arquivo que o app antigo baixou (economo-meus-dados…)."; return; }
    var novo = u.uid, base = "data/users/" + novo, tarefas = [];
    // Arquivo de uma conta antiga usada por várias pessoas (vários perfis de pessoa): traz só o perfil escolhido
    if (perfisDoArquivo(o).filter(function (p) { return p.tipo === "pf"; }).length > 1) return trazerUmPerfil(o, msg, u);
    for (var rel of Object.keys(o.docs)) {
      var dd = trocaId(o.docs[rel], o.de, novo);
      // perfil que já tem PIN aqui: o PIN de agora fica (o resto vem do app antigo)
      if (/^lists\/perfis\/[^/]+$/.test(rel) && dd && typeof dd === "object") {
        try { var cur = await D.doc(base + "/" + rel).get(), cd = cur.exists ? (cur.data() || {}) : null; if (cd && cd.pin) dd = Object.assign({}, dd, { pin: cd.pin }); } catch (e) {}
      }
      tarefas.push([base + "/" + rel, dd]);
    }
    for (var c of Object.keys(o.pub || {})) {
      if (PUBLICAS.indexOf(c) < 0) continue;
      var velho = trocaId(o.pub[c], o.de, novo);
      // em "usuarios" ficam o aceite dos termos e o e-mail de agora; no resto vale o que a pessoa já tinha
      tarefas.push([c + "/" + novo, velho]);
    }
    if (navigator.onLine === false) { msg.textContent = "Sem internet agora. Nada foi mudado. Toque de novo quando ela voltar."; return; }
    msg.textContent = "Trazendo seus dados… 0 de " + tarefas.length;
    var F = await abreVindas(D, base + "/lists/conta/vindas");
    var r = await emLotes(tarefas, function (t) { return gravaVinda(D, F, t[0], t[1]); }, function (n, t) { msg.textContent = "Trazendo seus dados… " + n + " de " + t; });
    await guardaVindas(F);
    if (r.falhas && !r.feito) { msg.textContent = "Sem resposta da internet agora. Nada foi trazido. Toque de novo para tentar."; return; }
    // aviso para o painel juntar (só com o toque do dono). Gravado sem a "embalagem" do app para as regras do banco
    // conferirem que o e-mail é o do login de quem gravou.
    try {
      var cad = o.docs["lists/conta/cadastro"] || {};
      await comPrazoM(raw().doc("migra/" + novo).set({ de: String(o.de).slice(0, 80), email: u.email || "", verificado: u.emailVerified === true,
        em: new Date().toISOString(), itens: r.feito, nome: String(cad.nome || "").slice(0, 80), emailArquivo: String(cad.email || "").slice(0, 120) }));
    } catch (e) {}
    if (r.falhas) { msg.textContent = r.falhas + " itens não vieram. Toque de novo para tentar."; return; }
    // Abre direto o perfil de pessoa que a pessoa mais usava no app antigo (o que tem mais compras),
    // em vez do "Principal" vazio ou quase vazio. Só escolhe a tela de abertura: não muda nenhum dado.
    try {
      var cont = {}, tipos = {};
      Object.keys(o.docs).forEach(function (rel) {
        var m = rel.match(/^lists\/perfis\/([^/]+)$/); if (m) { tipos[m[1]] = (o.docs[rel] && o.docs[rel].tipo) || "pf"; return; }
        var c = rel.match(/^lists\/([^/_]+)_compras\/[^/]+$/); if (c) { cont[c[1]] = (cont[c[1]] || 0) + 1; return; }
        if (/^[^/]+$/.test(rel)) cont.p0 = (cont.p0 || 0) + 1;
      });
      var melhor = o.pidAtual && tipos[o.pidAtual] ? o.pidAtual : null;
      if (!melhor) Object.keys(cont).forEach(function (id) { if ((tipos[id] || "pf") === "pf" && (id === "p0" || tipos[id]) && (!melhor || cont[id] > cont[melhor])) melhor = id; });
      if (melhor) sessionStorage.setItem("minhasCompras.pidSessao", melhor);
    } catch (e) {}
    msg.textContent = "Pronto! Seus dados chegaram. Abrindo o app…";
    setTimeout(function () { location.reload(); }, 1500);
  }
  /* ---------- conta antiga com vários perfis (ex.: a família usava a mesma conta) ---------- */
  var NOMES = ["compras", "carrinho", "lista", "renda", "faturas", "contas", "extratos", "fotos", "config", "folhetos", "pendentes", "abastecidas", "anotados", "econ", "cartoes", "dieta", "energia", "lanc"];
  function perfisDoArquivo(o) {
    var L = [], cont = {};
    Object.keys(o.docs).forEach(function (rel) {
      var c = rel.match(/^lists\/([^/_]+)_compras\/[^/]+$/); if (c) { cont[c[1]] = (cont[c[1]] || 0) + 1; return; }
      if (/^[^/]+$/.test(rel)) cont.p0 = (cont.p0 || 0) + 1;
    });
    Object.keys(o.docs).forEach(function (rel) {
      var m = rel.match(/^lists\/perfis\/([^/]+)$/); if (!m) return;
      var d = o.docs[rel] || {};
      L.push({ id: m[1], nome: String(d.nome || (m[1] === "p0" ? "Principal" : "Perfil")), tipo: d.tipo === "pj" ? "pj" : "pf", foto: d.foto || "", cor: d.cor || "", n: cont[m[1]] || 0 });
    });
    if (!L.some(function (p) { return p.id === "p0"; }) && cont.p0) L.unshift({ id: "p0", nome: "Principal", tipo: "pf", foto: "", cor: "", n: cont.p0 });
    return L;
  }
  // a que perfil (do arquivo) pertence um caminho; null = da conta (cadastro, lista de perfis…)
  function donoDoCaminho(rel) {
    if (/^[^/]+$/.test(rel)) return { pid: "p0", n: "compras", id: rel };
    var m = rel.match(/^lists\/([^/]+)\/([^/]+)$/); if (!m) return null;
    if (m[1] === "perfis" || m[1] === "conta") return null;
    if (NOMES.indexOf(m[1]) >= 0) return { pid: "p0", n: m[1], id: m[2] };
    var k = m[1].indexOf("_"); if (k < 1) return null;
    var pid = m[1].slice(0, k), n = m[1].slice(k + 1);
    return NOMES.indexOf(n) >= 0 ? { pid: pid, n: n, id: m[2] } : null;
  }
  function caminho(base, pid, n, id) {
    if (pid === "p0") return n === "compras" ? base + "/" + id : base + "/lists/" + n + "/" + id;
    return base + "/lists/" + pid + "_" + n + "/" + id;
  }
  function estavel(x) {
    if (x === null || typeof x !== "object") return JSON.stringify(x);
    if (Array.isArray(x)) return "[" + x.map(estavel).join(",") + "]";
    return "{" + Object.keys(x).sort().map(function (k) { return JSON.stringify(k) + ":" + estavel(x[k]); }).join(",") + "}";
  }
  function escolherPerfil(lista) {
    return new Promise(function (ok) {
      var pf = lista.filter(function (p) { return p.tipo === "pf"; });
      var bx = el('<div id="ecoMigEsc" role="dialog" aria-modal="true" aria-labelledby="ecoMigEscT" style="position:fixed;inset:0;z-index:2147483600;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center;font:16px/1.45 Figtree,system-ui,sans-serif">' +
        '<div style="background:#fff;color:#1d1f1c;width:100%;max-width:480px;max-height:88vh;overflow:auto;border-radius:20px 20px 0 0;padding:20px 18px calc(20px + env(safe-area-inset-bottom))">' +
        '<h2 id="ecoMigEscT" style="font:800 21px/1.2 Nunito,system-ui,sans-serif;margin:0 0 6px">Qual destes perfis é o seu?</h2>' +
        '<p style="margin:0 0 14px;color:#555">No app antigo, a mesma conta tinha várias pessoas. Escolha só o seu: as compras, a renda, a fatura, a foto e os pontos dele vêm para o seu perfil aqui. Os perfis das outras pessoas ficam de fora. Se este arquivo já foi trazido antes, as cópias dos outros perfis que vieram dele e que ninguém mudou saem desta conta; o que você criou ou mudou fica.</p>' +
        '<div id="ecoMigEscL"></div>' +
        '<button type="button" id="ecoMigEscN" style="width:100%;min-height:48px;margin-top:6px;border-radius:12px;border:1.5px solid #ccc;background:#fff;font:700 16px Figtree,system-ui,sans-serif">Cancelar</button></div></div>');
      var L = bx.querySelector("#ecoMigEscL");
      pf.forEach(function (p) {
        var b = document.createElement("button"); b.type = "button";
        b.style.cssText = "display:flex;align-items:center;gap:12px;width:100%;min-height:64px;margin:0 0 10px;padding:10px 12px;border-radius:14px;border:1.5px solid #d9dcd6;background:#f7f8f5;text-align:left;font:700 17px Figtree,system-ui,sans-serif;color:#1d1f1c;cursor:pointer";
        var av = document.createElement("span");
        av.style.cssText = "flex:none;width:44px;height:44px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800;background:" + (p.cor || "#1A7A43") + " center/cover no-repeat";
        if (/^data:image\//.test(p.foto)) av.style.backgroundImage = 'url("' + p.foto.replace(/"/g, "") + '")'; else av.textContent = (p.nome.trim()[0] || "?").toUpperCase();
        var tx = document.createElement("span"); tx.innerHTML = esc(p.nome) + '<small style="display:block;font-weight:500;color:#666;font-size:14px">' + p.n + (p.n === 1 ? " compra" : " compras") + "</small>";
        b.appendChild(av); b.appendChild(tx);
        b.addEventListener("click", function () { bx.remove(); ok(p); });
        L.appendChild(b);
      });
      bx.querySelector("#ecoMigEscN").addEventListener("click", function () { bx.remove(); ok(null); });
      document.body.appendChild(bx);
    });
  }
  // lojas que estão no arquivo da conta antiga (formato novo: várias; formato antigo: uma só)
  function lojasDoArquivo(o) {
    var x = o.pub && o.pub.mercados; if (!x || typeof x !== "object") return [];
    if (x.lojas) return Object.keys(x.lojas).filter(function (k) { return x.lojas[k] && x.lojas[k].nome; }).map(function (k) { return { k: k, v: x.lojas[k] }; });
    return x.nome ? [{ k: "p0", v: x }] : [];
  }
  function escolherLojas(L) {
    return new Promise(function (ok) {
      var bx = el('<div id="ecoMigLoj" role="dialog" aria-modal="true" aria-labelledby="ecoMigLojT" style="position:fixed;inset:0;z-index:2147483600;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center;font:16px/1.45 Figtree,system-ui,sans-serif">' +
        '<div style="background:#fff;color:#1d1f1c;width:100%;max-width:480px;max-height:88vh;overflow:auto;border-radius:20px 20px 0 0;padding:20px 18px calc(20px + env(safe-area-inset-bottom))">' +
        '<h2 id="ecoMigLojT" style="font:800 21px/1.2 Nunito,system-ui,sans-serif;margin:0 0 6px">' + (L.length > 1 ? "Alguma destas lojas é sua?" : "Esta loja é sua?") + '</h2>' +
        '<p style="margin:0 0 14px;color:#555">Marque só a que é sua. Ela vem com os produtos e os preços, em um perfil de estabelecimento. A loja de outra pessoa fica de fora.</p>' +
        L.map(function (x, i) { var n = (x.v.produtos || []).length; return '<label style="display:flex;align-items:center;gap:12px;min-height:56px;margin:0 0 10px;padding:10px 12px;border-radius:14px;border:1.5px solid #d9dcd6;background:#f7f8f5;font-weight:700"><input type="checkbox" data-loja="' + i + '" style="width:24px;height:24px;flex:none"><span>' + esc(x.v.nome) + '<small style="display:block;font-weight:500;color:#666;font-size:14px">' + esc(x.v.cidade || "") + (x.v.cidade ? " · " : "") + n + (n === 1 ? " produto" : " produtos") + '</small></span></label>'; }).join("") +
        '<div id="ecoMigLojE" role="alert" style="color:#b42318;min-height:20px;font-size:14px"></div>' +
        '<button type="button" id="ecoMigLojS" style="width:100%;min-height:48px;border-radius:12px;border:0;background:#22B15A;color:#fff;font:800 16px Figtree,system-ui,sans-serif">Trazer a loja marcada</button>' +
        '<button type="button" id="ecoMigLojN" style="width:100%;min-height:48px;margin-top:8px;border-radius:12px;border:1.5px solid #ccc;background:#fff;color:#1d1f1c;font:700 16px Figtree,system-ui,sans-serif">Nenhuma é minha</button></div></div>');
      bx.querySelector("#ecoMigLojS").addEventListener("click", function () {
        var S = L.filter(function (x, i) { return bx.querySelector('[data-loja="' + i + '"]').checked; });
        if (!S.length) { bx.querySelector("#ecoMigLojE").textContent = "Marque a sua loja ou toque em “Nenhuma é minha”."; return; }
        bx.remove(); ok(S);
      });
      bx.querySelector("#ecoMigLojN").addEventListener("click", function () { bx.remove(); ok([]); });
      document.body.appendChild(bx);
    });
  }
  // a loja do "Principal" antigo ganha um perfil de estabelecimento próprio (sempre o mesmo, para não duplicar se trouxer de novo)
  function perfilDaLoja(o, k) { return k === "p0" ? "pm" + marca(o.de + "|p0") : k; }
  function docsDaLoja(o, base, novo, x) {
    var k = x.k, kk = perfilDaLoja(o, k), out = [], p = o.docs["lists/perfis/" + k] || {};
    var pf = k === "p0" ? { cor: p.cor || "" } : Object.assign({}, trocaId(p, o.de, novo));
    pf.id = kk; pf.tipo = "pj"; pf.nome = String((k !== "p0" && p.nome) || x.v.nome).slice(0, 24); if (!pf.criado) pf.criado = new Date().toISOString();
    out.push([base + "/lists/perfis/" + kk, pf]);
    Object.keys(o.docs).forEach(function (rel) {
      var d = donoDoCaminho(rel); if (!d || d.pid !== k || (k === "p0" && ["fotos", "folhetos"].indexOf(d.n) < 0)) return;
      out.push([caminho(base, kk, d.n, d.id), trocaId(o.docs[rel], o.de, novo)]);
    });
    return out;
  }
  // soma a loja (e o folheto que estava no ar) às que a conta já tem; nada do que já existe é trocado
  async function gravaLojas(D, F, o, novo, S) {
    var m = await comPrazoM(D.doc("mercados/" + novo).get()), c = m.exists ? m.data() : null, L = {}, FO = {}, fo = (o.pub.folhetos && o.pub.folhetos.lojas) || {};
    if (c && c.nome && !c.lojas) await comPrazoM(D.doc("mercados/" + novo).set({ lojas: { p0: c } }));
    S.forEach(function (x) { var kk = perfilDaLoja(o, x.k); L[kk] = trocaId(x.v, o.de, novo); if (fo[x.k]) FO[kk] = trocaId(fo[x.k], o.de, novo); });
    await gravaVinda(D, F, "mercados/" + novo, { lojas: L });
    var v = await comPrazoM(D.doc("mercados/" + novo).get()), t = (v.exists && v.data().lojas) || {};
    if (Object.keys(FO).length) try { await gravaVinda(D, F, "folhetos/" + novo, { lojas: FO }); } catch (e) {}
    return S.filter(function (x) { return !!t[perfilDaLoja(o, x.k)]; });
  }
  async function trazerUmPerfil(o, msg, u) {
    var D = db(), novo = u.uid, base = "data/users/" + novo;
    var lista = perfisDoArquivo(o), ids = {};
    lista.forEach(function (p) { ids[p.id] = true; });
    msg.textContent = "Escolha qual perfil é o seu.";
    var esc0 = await escolherPerfil(lista);
    if (!esc0) { msg.textContent = "Nada foi trazido."; return; }
    var lojArq = lojasDoArquivo(o), lojSel = lojArq.length ? await escolherLojas(lojArq) : [];
    var dest = "p0"; try { dest = sessionStorage.getItem("minhasCompras.pidSessao") || "p0"; } catch (e) {}
    if (ids[dest] && dest !== "p0") dest = "p0";   // o perfil aberto agora não pode ser um dos que vieram do arquivo
    if (navigator.onLine === false) { msg.textContent = "Sem internet agora. Nada foi mudado. Toque de novo quando ela voltar."; return; }
    msg.textContent = "Arrumando… não feche o app.";
    var F = await abreVindas(D, base + "/lists/conta/vindas");
    var apagar = [], gravar = [];
    // 1) tira desta conta as cópias que uma vinda anterior deste mesmo arquivo deixou e que não são do perfil escolhido
    //    (perfis e dados das outras pessoas). Os originais continuam no app antigo e no arquivo.
    for (var rel of Object.keys(o.docs)) {
      var pm = rel.match(/^lists\/perfis\/([^/]+)$/);
      if (pm) { if (pm[1] !== dest && pm[1] !== "p0") apagar.push({ p: base + "/" + rel, igual: trocaId(o.docs[rel], o.de, novo) }); continue; }
      var dn = donoDoCaminho(rel); if (!dn) continue;
      if (dn.pid !== "p0") { if (dn.pid !== dest) apagar.push({ p: base + "/" + rel, igual: trocaId(o.docs[rel], o.de, novo) }); continue; }
      // dados do "Principal" antigo (de outra pessoa) que caíram no seu perfil principal saem

      //    (ajustes de tela, "config", só saem se estiverem iguaizinhos ao arquivo: podem ser os seus de agora)
      if (esc0.id !== "p0" && dest === "p0") apagar.push({ p: base + "/" + rel, igual: trocaId(o.docs[rel], o.de, novo) });
    }
    // 2) os dados do perfil escolhido vão para o perfil aberto agora
    for (var rel2 of Object.keys(o.docs)) {
      var d2 = donoDoCaminho(rel2); if (!d2 || d2.pid !== esc0.id) continue;
      gravar.push([caminho(base, dest, d2.n, d2.id), trocaId(o.docs[rel2], o.de, novo)]);
    }
    lojSel.forEach(function (x) { gravar = gravar.concat(docsDaLoja(o, base, novo, x)); });
    var destinos = {}; gravar.forEach(function (g) { destinos[g[0]] = true; });
    apagar = apagar.filter(function (a) { return !destinos[a.p]; });
    var r1 = await emLotes(apagar, async function (a) {
      if (a.igual !== undefined) {
        var x = await comPrazoM(D.doc(a.p).get()); if (!x.exists) return;
        if (estavel(x.data()) !== estavel(a.igual)) return;    // mudou depois de vir: é da pessoa, fica
      }
      await D.doc(a.p).delete();
    }, function (n, t) { msg.textContent = "Arrumando… " + n + " de " + t; });
    var r2 = await emLotes(gravar, function (g) { return gravaVinda(D, F, g[0], g[1]); }, function (n, t) { msg.textContent = "Trazendo o seu perfil… " + n + " de " + t; });
    var lojOk = []; if (lojSel.length) { msg.textContent = "Trazendo a sua loja…"; try { lojOk = await gravaLojas(D, F, o, novo, lojSel); } catch (e) {} }
    await guardaVindas(F);
    if (lojOk.length < lojSel.length) { msg.textContent = "O seu perfil veio, mas a loja não. Toque de novo em Trazer meus dados e marque a mesma loja."; return; }
    // 3) a foto e a cor do perfil antigo vão para o seu perfil (o nome e o PIN de agora ficam)
    try {
      var pp = await D.doc(base + "/lists/perfis/" + dest).get(), atual = pp.exists ? (pp.data() || {}) : { id: dest, nome: esc0.nome };
      var mud = Object.assign({}, atual);
      if (esc0.foto && !atual.foto) mud.foto = esc0.foto;
      if (esc0.cor && !atual.cor) mud.cor = esc0.cor;
      if (estavel(mud) !== estavel(atual)) await D.doc(base + "/lists/perfis/" + dest).set(mud);
    } catch (e) {}
    if (r1.falhas || r2.falhas) { msg.textContent = (r1.falhas + r2.falhas) + " itens não vieram. Toque de novo em Trazer meus dados e escolha o mesmo perfil."; return; }
    // a conta antiga era de várias pessoas: marca para o painel NÃO juntar essa conta antiga com esta
    try { var mg = await raw().doc("migra/" + novo).get(); if (mg.exists) { var md = mg.data() || {}; if (!md.juntado) await raw().doc("migra/" + novo).set(Object.assign({}, md, { itens: -1 })); } } catch (e) {}
    try { sessionStorage.setItem("minhasCompras.pidSessao", dest); } catch (e) {}
    msg.textContent = "Pronto! O seu perfil chegou com " + esc0.n + (esc0.n === 1 ? " compra" : " compras") + ". Abrindo o app…" + (lojOk.length ? " Veio também a loja " + lojOk.map(function (x) { return x.v.nome; }).join(" e ") + ": para abrir, troque de perfil." : lojArq.length ? " Nenhuma loja foi trazida." : "");
    setTimeout(function () { location.reload(); }, o.pub && o.pub.mercados ? 6000 : 1800);
  }
  function linkPessoa() {
    if (ENCERRADA) return;
    var sub = document.getElementById("cadSub");
    if (!sub || document.getElementById("ecoMigEu")) return;
    var c = el('<div id="ecoMigEu" class="cadAviso" style="margin-top:10px"><b>Já usava o Price City antes?</b> Traga o seu histórico: no app antigo, toque em <b>"Levar meus dados para o app novo"</b> e depois escolha aqui o arquivo que ele baixou.' +
      '<button class="btn ghost" type="button" id="ecoMigEuGo" style="width:100%;margin-top:8px">Trazer meus dados</button><span class="pmeta" id="ecoMigEuMsg" role="status" style="display:block;margin-top:6px"></span></div>');
    sub.parentNode.insertBefore(c, sub.nextSibling);
    var msg = c.querySelector("#ecoMigEuMsg");
    var go = c.querySelector("#ecoMigEuGo");
    go.addEventListener("click", function () {
      if (go.disabled) return; ocupar(go, true, "Escolhendo o arquivo…"); msg.textContent = "";
      lerArquivo(function (o, nome, parou) {
        if (parou) { ocupar(go, false); return; }
        ocupar(go, true, "Trazendo…");
        trazerMeus(o, msg).catch(function () { msg.textContent = "Não deu certo agora. Tente de novo."; }).then(function () { ocupar(go, false); });
      }, msg);
    });
  }
  // só o painel do dono precisa deste cartão: em vez de olhar a cada segundo no aparelho de todos, espera o painel abrir
  function vigiaPainel() {
    var b = document.getElementById("devBody"); if (!b) return;
    new MutationObserver(function () { if (!b.hidden) try { cartaoDev(); } catch (e) {} }).observe(b, { attributes: true, attributeFilter: ["hidden"] });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", vigiaPainel); else vigiaPainel();
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", linkPessoa); else linkPessoa();
  window.economoTrazerMeus = function () {
    var box = document.getElementById("ecoMigAviso");
    if (!box) { box = el('<div id="ecoMigAviso" role="status" style="position:fixed;left:12px;right:12px;bottom:calc(96px + env(safe-area-inset-bottom));z-index:99999;background:#0f3d2e;color:#fff;padding:14px 16px;border-radius:14px;font:600 15px/1.4 Figtree,system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.25)"></div>'); document.body.appendChild(box); }
    if (window.__ecoTrazendo) { box.hidden = false; box.textContent = "Já estou trazendo os seus dados. Espere terminar."; return; }
    box.hidden = false; box.textContent = "Escolha o arquivo que o app antigo baixou (economo-meus-dados…).";
    window.__ecoTrazendo = true;
    lerArquivo(function (o, nome, parou) {
      if (parou) { window.__ecoTrazendo = false; setTimeout(function () { box.hidden = true; }, 2500); return; }
      trazerMeus(o, box).catch(function () { box.textContent = "Não deu certo agora. Tente de novo."; }).then(function () { window.__ecoTrazendo = false; });
    }, box);
  };
})();
