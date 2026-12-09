// sw.js — Service Worker do Entregador de Sonhos 3D.
// Estratégia: cache-first para os arquivos do jogo (app shell), com
// versionamento do cache. Ao publicar uma versão nova, suba o número em
// VERSAO: o worker antigo é descartado e o novo assume, sem misturar
// arquivos de versões diferentes. Navegações sem rede caem no index.html
// em cache. Nada aqui toca no save do jogador (localStorage).
// ⚠️ REGRA DURA (2026-12-08, 4º teste real): o navegador só instala um
// worker novo quando o sw.js MUDA de bytes — e o cache-first serve os
// arquivos da 1ª visita para sempre enquanto a VERSAO não muda. A VERSAO
// ficou no 1 desde a criação do PWA (2026-12-07) e NENHUMA publicação
// depois disso chegou a quem já tinha visitado o jogo: o 4º teste real
// jogou uma versão congelada sem nenhuma das correções de 2026-12-07
// 23h–2026-12-08 01h36 (pausa com confirmação, zona segura, jogador
// fora do menu, câmera da Agência, tutorial da entrega, barra do turbo).
// Por isso o publicar-ciclo.py SOBE a VERSAO sozinho a cada publicação —
// nunca publique arquivos do jogo sem subir este número.
const VERSAO = 36;
const CACHE = "entregador-sonhos-v" + VERSAO;

// Arquivos do jogo servidos do GitHub Pages, sempre relativos à raiz do
// app (o escopo do worker é /Entregador-de-sonhos/).
const NUCLEO = [
  "./",
  "./index.html",
  "./style.css",
  "./manifest.json",
  "./vendor/three-r128.min.js",
  "./js/sonhos.js",
  "./js/save.js",
  "./js/desafio.js",
  "./js/album.js",
  "./js/historias.js",
  "./js/titulos.js",
  "./js/nivel.js",
  "./js/missoes.js",
  "./js/oficina.js",
  "./js/criacao.js",
  "./js/loja.js",
  "./js/jogo.js",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./icons/apple-touch-icon.png",
  "./icons/favicon-48.png",
];

self.addEventListener("install", (evento) => {
  evento.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(NUCLEO))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (evento) => {
  evento.waitUntil(
    caches
      .keys()
      .then((chaves) =>
        Promise.all(
          chaves
            .filter((chave) => chave !== CACHE)
            .map((chave) => caches.delete(chave))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (evento) => {
  const req = evento.request;
  if (req.method !== "GET") return;
  // Só o que é do nosso domínio entra no cache.
  if (new URL(req.url).origin !== self.location.origin) return;
  evento.respondWith(
    caches.match(req, { ignoreSearch: true }).then((emCache) => {
      if (emCache) return emCache;
      return fetch(req)
        .then((resp) => {
          // Guarda uma cópia do que veio da rede para a próxima vez.
          if (resp && resp.ok) {
            const copia = resp.clone();
            caches.open(CACHE).then((cache) => cache.put(req, copia));
          }
          return resp;
        })
        .catch(() => {
          // Sem rede e sem cache: a navegação abre o jogo em cache.
          if (req.mode === "navigate") return caches.match("./index.html");
          return new Response("", { status: 504 });
        });
    })
  );
});
