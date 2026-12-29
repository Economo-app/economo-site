"use strict";
const { initializeApp } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");
const wp = require("web-push");
const { rodar, CONTATO } = require("./nucleo");
initializeApp();
// Quem chama é o relógio do Google (8h e 18h de Cuiabá). O endereço é fechado: sem permissão do projeto, o Google recusa antes de chegar aqui.
exports.avisos = async (req, res) => {
  try {
    const r = await rodar({
      db: getFirestore(), gerar: wp.generateVAPIDKeys, log: m => console.warn(m),
      mandar: (v, texto, k) => wp.sendNotification({ endpoint: v.e, keys: { p256dh: v.p, auth: v.a } }, texto, { TTL: 36000, urgency: "normal", timeout: 10000, vapidDetails: { subject: CONTATO, publicKey: k.publica, privateKey: k.privada } })
    });
    console.log("avisos", JSON.stringify(r));   // só números, nunca nome nem conta
    res.status(200).json({ pronto: true, ...r });
  } catch (e) { console.error("avisos", e); res.status(500).json({ pronto: false, erro: String((e && (e.code || e.message)) || e).slice(0, 160) }); }
};
