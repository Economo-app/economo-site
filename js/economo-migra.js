/* Ecônomo: trazer os dados do app antigo (o que rodava dentro do Claude).
   1) Desenvolvedor: painel → "Trazer dados do app antigo" (lojas, preços, folhetos, contas...).
   2) Cada pessoa: na tela de cadastro → "Já usava o Ecônomo? Traga seus dados" (compras, renda, perfis...). */
(function () {
  "use strict";
  var PUBLICAS = ["mercados", "precos", "usuarios", "sugestoes", "folhetos", "cadastros", "diretorio", "feed", "feedimg", "rcom", "rcomimg", "play"];
  function db() { return window.__ecoDB; }
  function eu() { var a = window.firebase && firebase.auth && firebase.auth(); return a && a.currentUser; }
  function el(html) { var d = document.createElement("div"); d.innerHTML = html.trim(); return d.firstChild; }
  function trocaId(obj, de, para) { return de && para && de !== para ? JSON.parse(JSON.stringify(obj).split(de).join(para)) : obj; }
  function lerArquivo(cb) {
    var i = document.createElement("input"); i.type = "file"; i.accept = ".json,application/json"; i.style.display = "none";
    i.addEventListener("change", function () {
      var f = i.files && i.files[0]; i.remove(); if (!f) return;
      var r = new FileReader(); r.onload = function () { var o = null; try { o = JSON.parse(r.result); } catch (e) {} cb(o, f.name); };
      r.onerror = function () { cb(null); }; r.readAsText(f);
    });
    document.body.appendChild(i); i.click();
  }
  async function emLotes(lista, fn, prog) {
    var feito = 0, falhas = 0;
    for (var k = 0; k < lista.length; k += 6) {
      await Promise.all(lista.slice(k, k + 6).map(function (x) { return fn(x).then(function () { feito++; }, function () { falhas++; }); }));
      if (prog) prog(feito + falhas, lista.length);
    }
    return { feito: feito, falhas: falhas };
  }

  /* ---------- 1) desenvolvedor ---------- */
  async function juntarMigradas(msg) {
    // quem trouxe os próprios dados deixa um aviso em migra/<id novo> = {de: id antigo}.
    // Aqui o painel apaga as cópias antigas e troca o id antigo pelo novo nos documentos do sistema.
    var D = db(); if (!D) return 0;
    var s = await D.collection("migra").get(), pares = [];
    s.docs.forEach(function (d) { var x = d.data() || {}; if (x.de && !x.juntado) pares.push({ novo: d.id, de: x.de }); });
    if (!pares.length) return 0;
    var sis = await D.collection("folhetos").get();
    for (var p of pares) {
      for (var c of PUBLICAS) { try { var o = await D.doc(c + "/" + p.de).get(); if (o.exists) await D.doc(c + "/" + p.de).delete(); } catch (e) {} }
      for (var d of sis.docs) {
        if (d.id.charAt(0) !== "_") continue;
        var txt = JSON.stringify(d.data());
        if (txt.indexOf(p.de) >= 0) { try { await D.doc("folhetos/" + d.id).set(trocaId(d.data(), p.de, p.novo)); } catch (e) {} }
      }
      try { var b = await D.doc("bloqueio/" + p.de).get(); if (b.exists) { await D.doc("bloqueio/" + p.novo).set(b.data()); await D.doc("bloqueio/" + p.de).delete(); } } catch (e) {}
      await D.doc("migra/" + p.novo).set({ de: p.de, juntado: new Date().toISOString() });
    }
    if (msg) msg.textContent = "Juntei " + pares.length + " conta(s) que vieram do app antigo.";
    return pares.length;
  }
  function cartaoDev() {
    var body = document.getElementById("devBody");
    if (!body || body.hidden || document.getElementById("ecoMigDev")) return;
    var bar = body.querySelector(".devBar");
    var c = el('<div class="paper" id="ecoMigDev" style="margin:12px 0"><h2>Trazer dados do app antigo</h2>' +
      '<p class="hint">Use uma vez: escolha o arquivo <b>economo-dados-app-antigo.json</b> que o Claude te mandou. Ele traz lojas, preços, folhetos, contas e cadastros. Nada do que já está aqui é apagado.</p>' +
      '<button class="btn" type="button" id="ecoMigDevGo" style="width:100%">Escolher o arquivo</button><p class="pmeta" id="ecoMigDevMsg" role="status" style="margin-top:8px"></p></div>');
    if (bar && bar.nextSibling) body.insertBefore(c, bar.nextSibling); else body.appendChild(c);
    var msg = c.querySelector("#ecoMigDevMsg");
    c.querySelector("#ecoMigDevGo").addEventListener("click", function () {
      lerArquivo(async function (o) {
        if (!o || o.tipo !== "economo-semente" || !o.docs) { msg.textContent = "Esse não é o arquivo certo. Escolha o economo-dados-app-antigo.json."; return; }
        var D = db(), lista = Object.keys(o.docs), pulados = 0;
        msg.textContent = "Trazendo… 0 de " + lista.length;
        var r = await emLotes(lista, async function (p) {
          if (p === "admin/config") { var x = await D.doc(p).get(); if (x.exists) { pulados++; return; } }
          await D.doc(p).set(o.docs[p]);
        }, function (n, t) { msg.textContent = "Trazendo… " + n + " de " + t; });
        msg.textContent = "Pronto: " + (r.feito - pulados) + " itens trazidos" + (r.falhas ? ", " + r.falhas + " não foram (tente de novo)" : "") + ". Feche e abra o app para ver tudo.";
        juntarMigradas(null).catch(function () {});
      });
    });
    juntarMigradas(null).catch(function () {});
  }

  /* ---------- 2) cada pessoa ---------- */
  async function trazerMeus(o, msg) {
    var u = eu(), D = db();
    if (!u || !D) { msg.textContent = "Entre na sua conta primeiro."; return; }
    if (!o || o.tipo !== "economo-pessoal" || !o.de || !o.docs) { msg.textContent = "Esse não é o arquivo certo. Use o arquivo que o app antigo baixou (economo-meus-dados…)."; return; }
    var novo = u.uid, base = "data/users/" + novo, tarefas = [];
    Object.keys(o.docs).forEach(function (rel) { tarefas.push([base + "/" + rel, trocaId(o.docs[rel], o.de, novo)]); });
    for (var c of Object.keys(o.pub || {})) {
      if (PUBLICAS.indexOf(c) < 0) continue;
      var velho = trocaId(o.pub[c], o.de, novo), atual = {};
      try { var x = await D.doc(c + "/" + novo).get(); if (x.exists) atual = x.data() || {}; } catch (e) {}
      // em "usuarios" ficam o aceite dos termos e o e-mail de agora; no resto vale o que a pessoa já tinha
      tarefas.push([c + "/" + novo, c === "usuarios" ? Object.assign({}, velho, atual) : Object.assign({}, atual, velho)]);
    }
    msg.textContent = "Trazendo seus dados… 0 de " + tarefas.length;
    var r = await emLotes(tarefas, function (t) { return D.doc(t[0]).set(t[1]); }, function (n, t) { msg.textContent = "Trazendo seus dados… " + n + " de " + t; });
    try { await D.doc("migra/" + novo).set({ de: o.de, em: new Date().toISOString(), itens: r.feito }); } catch (e) {}
    if (r.falhas) { msg.textContent = r.falhas + " itens não vieram. Toque de novo para tentar."; return; }
    msg.textContent = "Pronto! Seus dados chegaram. Abrindo o app…";
    setTimeout(function () { location.reload(); }, 1500);
  }
  function linkPessoa() {
    var sub = document.getElementById("cadSub");
    if (!sub || document.getElementById("ecoMigEu")) return;
    var c = el('<div id="ecoMigEu" class="cadAviso" style="margin-top:10px"><b>Já usava o Ecônomo pelo Claude?</b> Traga o seu histórico: no app antigo, toque em <b>"Levar meus dados para o app novo"</b> e depois escolha aqui o arquivo que ele baixou.' +
      '<button class="btn ghost" type="button" id="ecoMigEuGo" style="width:100%;margin-top:8px">Trazer meus dados</button><span class="pmeta" id="ecoMigEuMsg" role="status" style="display:block;margin-top:6px"></span></div>');
    sub.parentNode.insertBefore(c, sub.nextSibling);
    var msg = c.querySelector("#ecoMigEuMsg");
    c.querySelector("#ecoMigEuGo").addEventListener("click", function () { lerArquivo(function (o) { trazerMeus(o, msg).catch(function () { msg.textContent = "Não deu certo agora. Tente de novo."; }); }); });
  }
  setInterval(function () { try { cartaoDev(); } catch (e) {} }, 1200);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", linkPessoa); else linkPessoa();
  window.economoTrazerMeus = function () {
    var box = document.getElementById("ecoMigAviso");
    if (!box) { box = el('<div id="ecoMigAviso" role="status" style="position:fixed;left:12px;right:12px;bottom:calc(96px + env(safe-area-inset-bottom));z-index:99999;background:#0f3d2e;color:#fff;padding:14px 16px;border-radius:14px;font:600 15px/1.4 Figtree,system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.25)"></div>'); document.body.appendChild(box); }
    box.hidden = true;
    lerArquivo(function (o) { box.hidden = false; trazerMeus(o, box).catch(function () { box.textContent = "Não deu certo agora. Tente de novo."; }); });
  };
})();
