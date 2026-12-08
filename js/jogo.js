// jogo.js — ENTREGADOR DE SONHOS 3D (Three.js)
// Cenário 3D, voo com física suave, entregas, Comedores com IA, loja, save e áudio.
(() => {
  if (typeof THREE === 'undefined') {
    // 🌙 Sem o motor 3D o jogo nem roda: tira a tela de carregamento
    // (que ficaria parada para sempre) e mostra a tela de erro.
    document.addEventListener('DOMContentLoaded', () => {
      const c = document.getElementById('tela-carregamento');
      if (c) c.style.display = 'none';
      document.getElementById('tela-erro').style.display = 'flex';
    });
    return;
  }

  // ================= ÁUDIO (sintetizado, sem arquivos) =================
  const Audio3 = (() => {
    let ctx = null, musicaTimer = null, acordeIdx = 0, ventoGain = null, ventoSrc = null;
    // 🎵 Música por noite: o tema atual (1–4 ou 'infinito'), a config
    // dele (MUSICA_NOITES), quantos acordes já tocaram e as frequências
    // do último acorde — contagem e notas em JS puro, como a tensão,
    // para o teste verificar o tema sem AudioContext.
    let musicaNoite = 1, musicaInfinito = false, musicaCfg = MUSICA_NOITES[1];
    let acordesTocados = 0, ultimoAcorde = null;
    let chuvaGain = null, chuvaSrc = null, ruidoBuf = null;
    // último fator de tom da entrega (1 = tom base; sobe com o combo)
    let ultimoFatorEntrega = 1;
    // último fator de tom do fragmento (1 = tom base; sobe com coletas rápidas)
    let ultimoFatorFragmento = 1;
    // último fator de tom do anel (1 = tom base; sobe com a cadeia)
    let ultimoFatorAnel = 1;
    // último ganho pedido ao vento do voo (0 = parado ou sons
    // desligados; o teste lê sem AudioContext — mesmo padrão dos tons)
    let ultimoVento = 0;
    // 🎵 Música reativa: nível atual da tensão (0 calmo, 1 alerta, 2
    // perseguição), tempo acumulado desde o último pulso e pulsos
    // tocados. A contagem roda em JS puro, então o teste verifica o
    // ritmo mesmo sem AudioContext — só as notas precisam dele.
    let tensaoNivel = 0, tensaoAcum = 0, tensaoPulsos = 0;
    // 🧱 Colisão suave: quantos sons de raspão já tocaram (contagem em
    // JS puro, mesmo padrão da tensão — o teste verifica que o som
    // respeita "sons desligados" sem precisar de AudioContext).
    let raspoesSom = 0;
    // 🌆 Limite do voo: quantos avisos de borda já tocaram (mesmo
    // padrão do raspão — contagem em JS puro, para o teste verificar
    // que o som respeita "sons desligados" sem AudioContext).
    let limitesSom = 0;
    // 🔥 Farejo de segredos: quantos sons de farejo já tocaram (mesmo
    // padrão do raspão — contagem em JS puro, para o teste verificar
    // que o som respeita "sons desligados" sem AudioContext).
    let farejosSom = 0;
    // 🧚 Comemoração do Pirilampo: quantos chilros de festa já tocaram
    // (mesmo padrão do farejo — contagem em JS puro, para o teste
    // verificar que o som respeita "sons desligados" sem AudioContext).
    let comemoracoesSom = 0;
    // 🐾 Farejo do Comedor: quantos sons de farejo do Comedor já
    // tocaram (mesmo padrão — contagem em JS puro, para o teste
    // verificar que o som respeita "sons desligados" sem AudioContext).
    let farejosComedorSom = 0;
    // 🌙 Sons da noite: cama de grilos (oscilador + LFO) e o relógio do
    // pio da coruja — contagem e ritmo em JS puro, como a tensão, para
    // o teste verificar sem AudioContext; só as notas precisam dele.
    let grilosGain = null, grilosLfo = null, grilosLfoGain = null;
    let grilosAlvo = 0, corujaAcum = 0, proximaCoruja = 25, corujasTocadas = 0, trovoesTocados = 0;
    // ☀️ Pássaros da manhã: o relógio do trinado do dia — mesma ideia
    // do pio da coruja, mas diurno: a primeira espera é curta (6 s, o
    // jogador ouve o primeiro pássaro logo que o dia começa) e depois o
    // intervalo sorteia entre SONS_DIA.passaroMin e passaroMax.
    let passaroAcum = 0, proximaPassaro = 6, passarosTocados = 0;
    // 💡 Postes apagados: quantos sons de apagar e de reacender já
    // tocaram (mesmo padrão do raspão — contagem em JS puro, para o
    // teste verificar sem AudioContext).
    let apagouSom = 0, reacendeuSom = 0;
    // 🛫 Voo Rasante: quantos sons de rasante já tocaram (mesmo padrão
    // do raspão — contagem em JS puro, para o teste verificar sem
    // AudioContext).
    let rasantesSom = 0;
    // ☄️ Chuva de Meteoros: quantos sons de queda e de coleta já
    // tocaram (mesmo padrão do raspão — contagem em JS puro, para o
    // teste verificar sem AudioContext).
    let quedasSom = 0, meteorosSom = 0;
    // 👹 Investida do Alfa: quantos rugidos de mira e assobios de
    // investida já tocaram (mesmo padrão do raspão — contagem em JS
    // puro, para o teste verificar sem AudioContext).
    let alfaMirarSom = 0, alfaInvestidaSom = 0;
    // 🌕 Lua Vermelha: quantos gongos da lua de sangue já tocaram
    // (mesmo padrão do raspão — contagem em JS puro, para o teste
    // verificar sem AudioContext).
    let luaVermelhaSom = 0;
    // 🌑 Noite sem Lua: quantos sons da noite sem lua já tocaram
    // (mesmo padrão do gongo — contagem em JS puro, para o teste
    // verificar sem AudioContext).
    let semLuaSom = 0;
    // 🔗 Entregas em cadeia: quantos sinos de cadeia já tocaram (mesmo
    // padrão do raspão — contagem em JS puro, para o teste verificar
    // sem AudioContext).
    let cadeiaSom = 0;
    // ✨ Criação de Sonhos: quantos arpejos de criação já tocaram
    // (mesmo padrão do raspão — contagem em JS puro, para o teste
    // verificar que o som respeita "sons desligados" sem AudioContext).
    let criacoesSom = 0;
    // 🕊️ mergulho: quantos "fius" de mergulho já tocaram (mesmo padrão
    // do raspão — contagem em JS puro, para o teste verificar sem
    // AudioContext).
    let mergulhosSom = 0;
    // 😖 Reação ao roubo: quantos sons de roubo já tocaram (mesmo
    // padrão do raspão — contagem em JS puro, para o teste verificar
    // sem AudioContext; conta mesmo com a mochila vazia).
    let roubosSom = 0;
    // 🌅 Celebração da vitória: quantas fanfarras e quantas notas de
    // estrela já tocaram (mesmo padrão do raspão — contagem em JS puro,
    // para o teste verificar sem AudioContext; a fanfarra é o arpejo
    // ascendente que já existia, agora contado).
    let vitoriasSom = 0, estrelasSom = 0;
    let cfg = { musica: true, sons: true };
    const ACORDES = [[220, 261.6, 329.6], [174.6, 220, 261.6], [196, 246.9, 293.7], [164.8, 196, 246.9]];
    function garantir() {
      if (!ctx) {
        try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return false; }
        // vento do voo: ruído filtrado, ganho segue a velocidade
        const len = ctx.sampleRate * 2;
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
        ruidoBuf = buf; // ⚡ o trovão reusa o mesmo ruído branco (one-shot com passa-baixa grave)
        ventoSrc = ctx.createBufferSource(); ventoSrc.buffer = buf; ventoSrc.loop = true;
        const filtro = ctx.createBiquadFilter(); filtro.type = 'lowpass'; filtro.frequency.value = 420;
        ventoGain = ctx.createGain(); ventoGain.gain.value = 0;
        ventoSrc.connect(filtro); filtro.connect(ventoGain); ventoGain.connect(ctx.destination);
        ventoSrc.start();
        // chuva: o mesmo ruído branco, filtrado para soar como pingos (banda média)
        chuvaSrc = ctx.createBufferSource(); chuvaSrc.buffer = buf; chuvaSrc.loop = true;
        chuvaSrc.playbackRate.value = 0.9;
        const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1100; bp.Q.value = 0.5;
        const lp2 = ctx.createBiquadFilter(); lp2.type = 'lowpass'; lp2.frequency.value = 3200;
        chuvaGain = ctx.createGain(); chuvaGain.gain.value = 0;
        chuvaSrc.connect(bp); bp.connect(lp2); lp2.connect(chuvaGain); chuvaGain.connect(ctx.destination);
        chuvaSrc.start();
        // 🌙 grilos: um seno agudo (~4,2 kHz) pulsando — o LFO abre e
        // fecha o ganho 18x por segundo, como o trem de pulsos do canto
        // de um grilo de verdade. Começa mudo; o ambiente() abre o ganho.
        const grilosOsc = ctx.createOscillator(); grilosOsc.type = 'sine'; grilosOsc.frequency.value = SONS_NOITE.grilosFreq;
        grilosGain = ctx.createGain(); grilosGain.gain.value = 0;
        grilosOsc.connect(grilosGain); grilosGain.connect(ctx.destination);
        grilosOsc.start();
        grilosLfo = ctx.createOscillator(); grilosLfo.type = 'sine'; grilosLfo.frequency.value = SONS_NOITE.grilosPulso;
        grilosLfoGain = ctx.createGain(); grilosLfoGain.gain.value = 0;
        grilosLfo.connect(grilosLfoGain); grilosLfoGain.connect(grilosGain.gain);
        grilosLfo.start();
      }
      if (ctx.state === 'suspended') ctx.resume();
      return true;
    }
    function nota(freq, t0, dur, tipo = 'sine', vol = 0.12, dest) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = tipo; o.frequency.value = freq;
      g.gain.setValueAtTime(0, t0);
      g.gain.linearRampToValueAtTime(vol, t0 + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g); g.connect(dest || ctx.destination);
      o.start(t0); o.stop(t0 + dur + 0.05);
    }
    // 🎵 o loop de acordes, transposto pela raiz do tema da noite: a
    // progressão é sempre a mesma (Lá menor em 220 Hz), mas cada noite
    // a ouve no seu tom, no seu andamento e no seu volume — e na lua
    // cheia um sino agudo (a nota mais alta ×2) brilha por cima de cada
    // acorde. Sem música ligada, nem conta (o silêncio é o teste); sem
    // AudioContext, conta e guarda as notas, mas não toca.
    function tocarAcorde() {
      if (!cfg.musica) return;
      const r = musicaCfg.raiz / 220;
      const acorde = ACORDES[acordeIdx % ACORDES.length];
      const freqs = acorde.map(f => +(f * r).toFixed(2));
      if (musicaCfg.brilho) freqs.push(+(acorde[2] * r * 2).toFixed(2));
      ultimoAcorde = freqs; acordesTocados++;
      acordeIdx++;
      if (!ctx) return;
      const t = ctx.currentTime;
      acorde.forEach(f => { nota(f * r, t, 3.8, 'triangle', musicaCfg.volume); nota(f * r / 2, t, 3.8, 'sine', musicaCfg.volume * 2 / 3); });
      if (musicaCfg.brilho) nota(acorde[2] * r * 2, t, 2.5, 'sine', 0.015);
    }
    // 🎵 Música por noite: troca o tema da noite — a noite recomeça do
    // 1º acorde do tema novo (a intro da noite, como em Temtem) e o
    // timer recomeça no andamento dela; o acorde que está tocando
    // termina primeiro, então a troca cai no próximo compasso, sem
    // corte no meio do acorde. Sem timer (música desligada ou sem
    // áudio), só o estado muda — o próximo acorde já nasce no tema novo.
    function definirMusicaNoite(noite, infinito) {
      musicaInfinito = !!infinito;
      musicaNoite = musicaInfinito ? 'infinito' : Math.min(Math.max(noite | 0, 1), 4);
      musicaCfg = MUSICA_NOITES[musicaNoite];
      acordeIdx = 0;
      if (musicaTimer) {
        clearInterval(musicaTimer);
        musicaTimer = setInterval(tocarAcorde, musicaCfg.intervalo);
      }
    }
    // ☀️ Tema da manhã: o dia tem tema próprio — a mesma progressão de
    // 4 acordes, na raiz do dia (Dó, mais clara que o Lá da noite), com
    // o 1º acorde recomeçando e o timer no andamento dele, como a troca
    // de noite. Não passa por definirMusicaNoite (ela trava noite|0 em
    // 1..4, então 'dia' não cabe lá): quem chama é iniciarDia, e a volta
    // à noite (comecarNoite) e ao menu (voltarMenu) repõem o tema delas.
    function definirMusicaDia() {
      musicaInfinito = false;
      musicaNoite = 'dia';
      musicaCfg = MUSICA_NOITES.dia;
      acordeIdx = 0;
      if (musicaTimer) {
        clearInterval(musicaTimer);
        musicaTimer = setInterval(tocarAcorde, musicaCfg.intervalo);
      }
    }
    // tema atual da música (só para o teste) — notasTensao = o pulso
    // da tensão transposto pela raiz da noite (na Noite 1, [55, 82.41])
    function estadoMusicaNoite() {
      const r = musicaCfg.raiz / 220;
      return {
        noite: musicaNoite, infinito: musicaInfinito, nome: musicaCfg.nome,
        raiz: musicaCfg.raiz, intervalo: musicaCfg.intervalo,
        volume: musicaCfg.volume, brilho: musicaCfg.brilho,
        acordes: acordesTocados, acordeAtual: ultimoAcorde ? [...ultimoAcorde] : null,
        notasTensao: [+(MUSICA_REATIVA.notas[0] * r).toFixed(2), +(MUSICA_REATIVA.notas[1] * r).toFixed(2)],
      };
    }
    // 🌙 grilos: abre/fecha a cama — o LFO acompanha o alvo (metade
    // dele), para o pulso sumir junto quando a cama cala (se só o ganho
    // base zerasse, o LFO continuaria somando ±metade do volume)
    function definirGrilos(alvo) {
      grilosAlvo = alvo;
      if (grilosGain && ctx) {
        grilosGain.gain.setTargetAtTime(alvo, ctx.currentTime, 0.8);
        grilosLfoGain.gain.setTargetAtTime(alvo * 0.5, ctx.currentTime, 0.8);
      }
    }
    // sorteia o próximo pio (intervalo irregular, nunca igual — a
    // coruja não pode virar metrônomo)
    function sortearProximaCoruja(chovendo) {
      const base = SONS_NOITE.corujaMin + Math.random() * (SONS_NOITE.corujaMax - SONS_NOITE.corujaMin);
      return chovendo ? base * SONS_NOITE.corujaChuva : base;
    }
    // 🌙 coruja: "hu-hu" — duas notas graves e suaves, a segunda um fio
    // mais baixa, com o lado sorteado (a coruja nunca pia do mesmo lugar)
    function tocarCoruja() {
      corujasTocadas++; // conta mesmo sem AudioContext, como o raspão
      if (!ctx || !cfg.sons) return;
      const t = ctx.currentTime;
      let dest = ctx.destination;
      if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = (Math.random() * 2 - 1) * 0.6; p.connect(ctx.destination); dest = p; }
      nota(SONS_NOITE.corujaFreq, t, 0.22, 'sine', SONS_NOITE.corujaVolume, dest);
      nota(SONS_NOITE.corujaFreq * 0.89, t + 0.3, 0.34, 'sine', SONS_NOITE.corujaVolume, dest);
    }
    // sorteia o próximo trinado (intervalo irregular, nunca igual — o
    // pássaro não pode virar metrônomo, como a coruja)
    function sortearProximoPassaro() {
      return SONS_DIA.passaroMin + Math.random() * (SONS_DIA.passaroMax - SONS_DIA.passaroMin);
    }
    // ☀️ pássaro da manhã: 2–4 trinados curtos e agudos, cada um um fio
    // mais alto que o anterior, com o lado sorteado (o pássaro nunca
    // canta do mesmo lugar) — o espelho diurno do "hu-hu" da coruja.
    function tocarPassaro() {
      passarosTocados++; // conta mesmo sem AudioContext, como a coruja
      if (!ctx || !cfg.sons) return;
      const t = ctx.currentTime;
      let dest = ctx.destination;
      if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = (Math.random() * 2 - 1) * 0.6; p.connect(ctx.destination); dest = p; }
      const n = 2 + Math.floor(Math.random() * 3);
      let f = SONS_DIA.passaroFreqMin + Math.random() * (SONS_DIA.passaroFreqMax - SONS_DIA.passaroFreqMin);
      for (let i = 0; i < n; i++) {
        nota(f, t + i * 0.14, 0.09, 'sine', SONS_DIA.passaroVolume, dest);
        f *= 1.06 + Math.random() * 0.06;
      }
    }
    return {
      iniciar(c) { cfg = c; if (!garantir()) return; if (cfg.musica && !musicaTimer) { tocarAcorde(); musicaTimer = setInterval(tocarAcorde, musicaCfg.intervalo); } },
      setConfig(c) { cfg = c; if (!c.musica && musicaTimer) { clearInterval(musicaTimer); musicaTimer = null; } if (c.musica && ctx && !musicaTimer) { tocarAcorde(); musicaTimer = setInterval(tocarAcorde, musicaCfg.intervalo); } },
      // 🎵 troca o tema da música (só para o teste — o jogo troca sozinho
      // no início de cada noite e na volta ao menu)
      definirMusicaNoite,
      // ☀️ põe o tema da manhã (só para o teste — o jogo põe sozinho
      // ao entrar no dia, em iniciarDia)
      definirMusicaDia,
      // tema atual da música (só para o teste)
      estadoMusicaNoite,
      // toca um acorde agora e devolve quantos já tocaram (só para o teste)
      acordeAgora() { tocarAcorde(); return acordesTocados; },
      vento(v) {
        // 💨 o vento do voo cresce com a velocidade — mas respeita
        // "sons desligados" (antes ignorava o cfg.sons e o ruído ficava
        // tocando mesmo com os sons off) e zera na pausa/menu/fim de
        // noite, quando o loop para de chamar com a velocidade
        ultimoVento = cfg.sons ? Math.min(0.06, v * 0.004) : 0;
        if (ventoGain && ctx) ventoGain.gain.setTargetAtTime(ultimoVento, ctx.currentTime, 0.2);
      },
      // último ganho pedido ao vento (só para o teste)
      ventoAlvo() { return ultimoVento; },
      // chuva: intensidade 0 = sem chuva; 0.6 leve, 1 mais presente. Sem AudioContext, não faz nada.
      chuva(i) {
        if (!chuvaGain || !ctx) return;
        const alvo = (cfg.sons && i > 0) ? 0.015 + i * 0.035 : 0;
        chuvaGain.gain.setTargetAtTime(alvo, ctx.currentTime, 0.6);
      },
      // 🌙 Sons da noite: a cama de grilos e o pio da coruja — a
      // paisagem sonora da noite, por baixo da música. Só existe com os
      // sons ligados e só durante o voo (esta função só roda no bloco
      // jogando && !pausado do loop): congela na pausa e no modo foto,
      // e some no menu e no fim da noite com zerarAmbiente(). Com chuva,
      // os grilos cantam mais baixo e a coruja pia menos (o intervalo
      // multiplica) — a chuva cobre o som da noite. O relógio da coruja
      // roda em JS puro, como a tensão: o teste verifica o ritmo sem
      // AudioContext e só as notas precisam dele.
      // ☀️ De dia (emDia) a paisagem muda: os grilos calam e a coruja
      // dorme — o relógio dela fica parado e volta na próxima noite de
      // onde parou (a próxima noite começa com zerarAmbiente() de
      // qualquer jeito) — e quem canta é o pássaro, no mesmo relógio
      // irregular do pio, sem metrônomo.
      ambiente(dt, chovendo, emDia) {
        if (!cfg.sons) { definirGrilos(0); return; }
        if (emDia) {
          definirGrilos(0); // ☀️ de dia os grilos calam
          passaroAcum += dt;
          if (passaroAcum >= proximaPassaro) {
            passaroAcum = 0;
            proximaPassaro = sortearProximoPassaro();
            tocarPassaro();
          }
          return;
        }
        definirGrilos(SONS_NOITE.grilosVolume * (chovendo ? SONS_NOITE.grilosChuva : 1));
        corujaAcum += dt;
        if (corujaAcum >= proximaCoruja) {
          corujaAcum = 0;
          proximaCoruja = sortearProximaCoruja(chovendo);
          tocarCoruja();
        }
      },
      // zera a ambiência (pausa, modo foto, menu, fim de noite/corrida):
      // a cama cala na hora e o relógio da coruja recomeça do zero, para
      // a próxima noite não começar com um pio imediato; o relógio do
      // pássaro também recomeça (6 s — o primeiro trinado do dia chega
      // logo, sem esperar o intervalo sorteado)
      zerarAmbiente() { definirGrilos(0); corujaAcum = 0; proximaCoruja = sortearProximaCoruja(false); passaroAcum = 0; proximaPassaro = 6; },
      // força um pio agora (só para o teste) — respeita sons desligados
      corujaAgora(chovendo) { if (!cfg.sons) return corujasTocadas; corujaAcum = 0; proximaCoruja = sortearProximaCoruja(!!chovendo); tocarCoruja(); return corujasTocadas; },
      // ☀️ força um trinado agora (só para o teste) — mesmo padrão do
      // pio: com os sons off, não conta (o trinado não rolou)
      passaroAgora() { if (!cfg.sons) return passarosTocados; passaroAcum = 0; proximaPassaro = sortearProximoPassaro(); tocarPassaro(); return passarosTocados; },
      // ⚡ trovão distante: um estrondo grave e longo — o mesmo ruído
      // branco da chuva e do vento, com passa-baixa em 120 Hz e
      // decaimento exponencial de 2,5s (a cauda longa é o que faz soar
      // distante, não um estalo). Com sons off, nem conta (o estrondo
      // não rolou) — mesmo padrão do pio da coruja.
      trovao() {
        if (!cfg.sons) return;
        trovoesTocados++;
        if (!ctx || !ruidoBuf) return;
        const t = ctx.currentTime;
        const src = ctx.createBufferSource(); src.buffer = ruidoBuf; src.loop = true;
        const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 120;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(TROVAO.volume, t + 0.08);
        g.gain.exponentialRampToValueAtTime(0.0001, t + TROVAO.duracaoSom);
        src.connect(lp); lp.connect(g); g.connect(ctx.destination);
        src.start(t); src.stop(t + TROVAO.duracaoSom + 0.1);
      },
      // quantos trovões já rolaram (só para o teste)
      trovoesTocados() { return trovoesTocados; },
      // estado da ambiência (só para o teste) — proximaCoruja é o tempo
      // que falta para o próximo pio (o alvo menos o relógio acumulado);
      // passaros/proximaPassaro são o espelho diurno dele
      estadoAmbiente() { return { ativo: grilosAlvo > 0, grilos: grilosAlvo, corujas: corujasTocadas, proximaCoruja: Math.max(0, proximaCoruja - corujaAcum), passaros: passarosTocados, proximaPassaro: Math.max(0, proximaPassaro - passaroAcum), sonsLigados: cfg.sons }; },
      // 🎵 Música reativa: a batida da tensão — nivel 0 = calmo (só os
      // acordes, o pulso some), 1 = alerta (um Comedor perto, sem
      // perseguir — pulso lento e baixo), 2 = perseguição (pulso rápido
      // e mais forte, como um coração). O pulso é grave e usa Lá e Mi,
      // raízes dos acordes da música, para a camada entrar e sair sem
      // trocar de tom ou de andamento: a densidade muda, a melodia não
      // (música adaptativa: o ouvido avisa o perigo antes do olho, como
      // em Ocarina of Time). Cada pulso é "tum-tum": a nota grave e, um
      // fio depois, a quinta um pouco mais baixa. Sem música ligada não
      // há pulso; sem AudioContext a contagem continua (para o teste) e
      // só as notas não tocam.
      tensao(nivel, dt) {
        // a mudança de nível reinicia a batida: o coração acelera (ou
        // acalma) no compasso novo, sem um pulso fora do ritmo herdado
        // do nível anterior — a transição de andamento fica limpa
        if (nivel !== tensaoNivel) tensaoAcum = 0;
        tensaoNivel = nivel;
        if (!cfg.musica || nivel === 0) { tensaoAcum = 0; return; }
        const intervalo = nivel === 2 ? MUSICA_REATIVA.pulsoPerseguicao : MUSICA_REATIVA.pulsoAlerta;
        tensaoAcum += dt;
        if (tensaoAcum < intervalo) return;
        tensaoAcum -= intervalo;
        tensaoPulsos++;
        if (!ctx) return;
        const t = ctx.currentTime;
        const vol = nivel === 2 ? MUSICA_REATIVA.volumePerseguicao : MUSICA_REATIVA.volumeAlerta;
        // 🎵 o pulso transpõe com o tema da noite (raiz/220): na Noite 1
        // é Lá e Mi como sempre; nas outras, a tensão continua no tom
        // da música — a camada entra e sai sem trocar de tom, como antes.
        const rTensao = musicaCfg.raiz / 220;
        nota(MUSICA_REATIVA.notas[0] * rTensao, t, 0.5, 'sine', vol);
        nota(MUSICA_REATIVA.notas[1] * rTensao, t + 0.12, 0.4, 'sine', vol * 0.7);
      },
      // zera a tensão (fim de noite, fim da corrida, menu): a batida
      // some junto com a noite, sem deixar pulso pendurado para a próxima
      zerarTensao() { tensaoNivel = 0; tensaoAcum = 0; },
      // nível atual da tensão e pulsos tocados (só para o teste)
      nivelTensao() { return tensaoNivel; },
      pulsosTensao() { return tensaoPulsos; },
      // entrega: o tom sobe um semitom a cada entrega seguida (passo =
      // o combo antes desta entrega) e volta ao tom base quando o combo
      // zera — o ouvido sente o combo crescer sem ler o HUD (game feel:
      // "rising pitch for combos"). O fator fica guardado para o teste.
      entrega(passo = 0) { if (!ctx || !cfg.sons) { ultimoFatorEntrega = Math.pow(2, Math.min(Math.max(passo, 0), 12) / 12); return; } const t = ctx.currentTime; const f = Math.pow(2, Math.min(Math.max(passo, 0), 12) / 12); ultimoFatorEntrega = f; [523.3, 659.3, 784, 1046.5].forEach((b, i) => nota(b * f, t + i * 0.07, 0.5, 'sine', 0.11)); },
      // último fator de tom da entrega (1 = tom base; só para o teste)
      fatorEntrega() { return ultimoFatorEntrega; },
      // fragmento de sonho: sino brilhante e curto; o tom sobe um
      // semitom por coleta rápida seguida (passo = coletas no último
      // 0,8s) e volta ao tom base quando a sequência esfria — coletar
      // vários de uma vez vira uma melodia ascendente.
      fragmento(passo = 0) { if (!ctx || !cfg.sons) { ultimoFatorFragmento = Math.pow(2, Math.min(Math.max(passo, 0), 12) / 12); return; } const t = ctx.currentTime; const f = Math.pow(2, Math.min(Math.max(passo, 0), 12) / 12); ultimoFatorFragmento = f; nota(1046.5 * f, t, 0.35, 'sine', 0.09); nota(1568 * f, t + 0.04, 0.3, 'sine', 0.06); },
      // último fator de tom do fragmento (1 = tom base; só para o teste)
      fatorFragmento() { return ultimoFatorFragmento; },
      // anel de sonho: arpejo cintilante que sobe de tom com a cadeia —
      // cada anel emendado soa um semitom acima do anterior, como o
      // fragmento, e a cadeia vira uma melodia ascendente
      anel(cadeia = 1) { if (!ctx || !cfg.sons) { ultimoFatorAnel = Math.pow(2, Math.min(Math.max(cadeia - 1, 0), 12) / 12); return; } const t = ctx.currentTime; const f = Math.pow(2, Math.min(Math.max(cadeia - 1, 0), 12) / 12); ultimoFatorAnel = f; [1046.5, 1318.5, 1568].forEach((b, i) => nota(b * f, t + i * 0.06, 0.45, 'triangle', 0.1)); },
      // último fator de tom do anel (1 = tom base; só para o teste)
      fatorAnel() { return ultimoFatorAnel; },
      // corrente de sonho aproveitada: sino quente e ascendente — o ar
      // te levanta e o jogo te paga por ter lido o céu
      corrente() { if (!ctx || !cfg.sons) return; const t = ctx.currentTime; [523.3, 784, 1046.5].forEach((f, i) => nota(f, t + i * 0.09, 0.55, 'triangle', 0.1)); },
      // fuga na névoa: duas notas suaves e descendentes — o Comedor
      // perdeu seu rastro e o perigo passou (tom calmo, como o aviso)
      nevoa() { if (!ctx || !cfg.sons) return; const t = ctx.currentTime; nota(784, t, 0.3, 'sine', 0.07); nota(587.3, t + 0.16, 0.45, 'sine', 0.07); },
      // sonho dourado: arpejo ascendente mais alto e brilhante que a entrega normal
      dourado() { if (!ctx || !cfg.sons) return; const t = ctx.currentTime; [1046.5, 1318.5, 1568, 2093].forEach((f, i) => nota(f, t + i * 0.08, 0.7, 'triangle', 0.12)); },
      // estrela cadente surgindo: dois sinos agudos e suaves — chamam a atenção para o céu
      estrelaSurgir() { if (!ctx || !cfg.sons) return; const t = ctx.currentTime; nota(1568, t, 0.5, 'sine', 0.07); nota(2093, t + 0.12, 0.6, 'sine', 0.07); },
      // estrela cadente coletada: arpejo cintilante ascendente
      estrela() { if (!ctx || !cfg.sons) return; const t = ctx.currentTime; [1318.5, 1568, 2093, 2637].forEach((f, i) => nota(f, t + i * 0.06, 0.5, 'triangle', 0.1)); },
      // ☄️ meteoro caindo: "fiu" quente e descendente — o céu riscou e
      // alguma coisa pousou na rua (baixo, para não brigar com a música)
      meteoroQueda() { if (cfg.sons) quedasSom++; if (!ctx || !cfg.sons) return; const t = ctx.currentTime; nota(523.3, t, 0.25, 'sine', 0.06); nota(392, t + 0.12, 0.35, 'sine', 0.06); },
      // quantos sons de queda já tocaram (só para o teste)
      quedasSom() { return quedasSom; },
      // ☄️ fragmento de meteoro coletado: sino quente e brilhante — o
      // achado no chão pede um som de "achou!", mais grave que o da
      // estrela cadente (o meteoro é pedra quente, não luz fria)
      meteoro() { if (cfg.sons) meteorosSom++; if (!ctx || !cfg.sons) return; const t = ctx.currentTime; [1174.7, 1568, 2093].forEach((f, i) => nota(f, t + i * 0.07, 0.5, 'triangle', 0.1)); },
      // quantos sons de coleta de meteoro já tocaram (só para o teste)
      meteorosSom() { return meteorosSom; },
      // 🌕 Lua Vermelha surgindo: gongo grave e longo — duas notas
      // baixas (98 e 73,4 Hz, a oitava grave do sino do nevoeiro) com
      // cauda de 1,2s, como um sino de igreja distante. A lua sangrou:
      // o som tem que pesar, não brilhar — nada de sino agudo aqui.
      luaVermelha() { if (cfg.sons) luaVermelhaSom++; if (!ctx || !cfg.sons) return; const t = ctx.currentTime; nota(98, t, 1.2, 'sine', 0.12); nota(73.4, t + 0.15, 1.2, 'sine', 0.1); },
      // quantos gongos da lua vermelha já tocaram (só para o teste)
      luaVermelhaSom() { return luaVermelhaSom; },
      // 🌑 Noite sem Lua: duas notas graves e lentas, baixinhas, como
      // um sino distante na escuridão — a lua sumiu, então o som não
      // brilha: ele pesa pouco e some devagar, para não assustar. A
      // contagem roda mesmo sem AudioContext, como a do gongo.
      semLua() { if (cfg.sons) semLuaSom++; if (!ctx || !cfg.sons) return; const t = ctx.currentTime; nota(196, t, 1.4, 'sine', 0.07); nota(147, t + 0.25, 1.6, 'sine', 0.06); },
      // quantos sons da noite sem lua já tocaram (só para o teste)
      semLuaSom() { return semLuaSom; },
      // 🛫 rasante pago: assobio rápido e ascendente — o vento do voo
      // baixo e rápido, curto para não brigar com a música (o rasante
      // paga a cada 2s, então o som não pode ser longo)
      rasante() { if (cfg.sons) rasantesSom++; if (!ctx || !cfg.sons) return; const t = ctx.currentTime; nota(587.3, t, 0.18, 'sine', 0.08); nota(880, t + 0.09, 0.25, 'sine', 0.08); },
      // quantos sons de rasante já tocaram (só para o teste)
      rasantesSom() { return rasantesSom; },
      // 🕊️ mergulho engatado: "fiu" rápido e descendente — o espelho do
      // assobio do rasante (que sobe): o mergulho desce, então o som
      // desce junto. A contagem roda mesmo sem AudioContext, para o
      // teste verificar que o som respeita "sons desligados" (mesmo
      // padrão do raspão). Toca uma vez por mergulho, não a cada frame.
      mergulho() { if (cfg.sons) mergulhosSom++; if (!ctx || !cfg.sons) return; const t = ctx.currentTime; nota(880, t, 0.18, 'sine', 0.08); nota(587.3, t + 0.09, 0.25, 'sine', 0.08); },
      // quantos "fius" de mergulho já tocaram (só para o teste)
      mergulhosSom() { return mergulhosSom; },
      // entrega relâmpago a tempo: "zap" rápido e agudo — recompensa a pressa
      relampago() { if (!ctx || !cfg.sons) return; const t = ctx.currentTime; [2093, 1568, 2093, 2637].forEach((f, i) => nota(f, t + i * 0.05, 0.4, 'square', 0.07)); },
      // pedido especial entregue: sino quente e carinhoso — o morador
      // agradece (duas notas ascendentes suaves, como a lua cheia)
      especial() { if (!ctx || !cfg.sons) return; const t = ctx.currentTime; nota(659.3, t, 0.4, 'sine', 0.08); nota(880, t + 0.16, 0.6, 'sine', 0.08); },
      // 🔗 Entregas em cadeia: sino claro e ascendente — o vizinho
      // "ouviu o sino" e pede um sonho também (duas notas suaves, uma
      // oitava acima do sino do especial, para soar como um eco dele)
      cadeia() { if (cfg.sons) cadeiaSom++; if (!ctx || !cfg.sons) return; const t = ctx.currentTime; nota(1046.5, t, 0.4, 'sine', 0.08); nota(1318.5, t + 0.14, 0.55, 'sine', 0.08); },
      // quantos sinos de cadeia já tocaram (só para o teste)
      cadeiaSom() { return cadeiaSom; },
      // ✨ Criação de Sonhos: arpejo ascendente de 3 notas — o sonho
      // novo nasce com um som de "achou!" mais longo que o do fragmento
      // (523 → 659 → 1046, em triangle, para soar como um sino de vidro)
      criacao() { if (cfg.sons) criacoesSom++; if (!ctx || !cfg.sons) return; const t = ctx.currentTime; nota(523.3, t, 0.5, 'triangle', 0.09); nota(659.3, t + 0.12, 0.5, 'triangle', 0.09); nota(1046.5, t + 0.24, 0.7, 'triangle', 0.09); },
      // quantos arpejos de criação já tocaram (só para o teste)
      criacoesSom() { return criacoesSom; },
      // morador na janela: dois sinos suaves e agudos — o morador acena
      // e agradece (baixo, para não brigar com o som da entrega que já
      // tocou por cima do combo)
      aceno() { if (!ctx || !cfg.sons) return; const t = ctx.currentTime; nota(987.8, t, 0.35, 'sine', 0.06); nota(1318.5, t + 0.14, 0.5, 'sine', 0.06); },
      // segredo do bairro: arpejo dourado e ascendente — a descoberta
      // pede um som de "achou!", mais brilhante que o do fragmento
      segredo() { if (!ctx || !cfg.sons) return; const t = ctx.currentTime; [880, 1174.7, 1568].forEach((f, i) => nota(f, t + i * 0.08, 0.6, 'triangle', 0.1)); },
      // Comedor Alfa escapou sem roubar: fanfarra curta e alegre —
      // sobreviver ao Alfa merece comemoração (e o bônus de +6 ⭐)
      alfa() { if (!ctx || !cfg.sons) return; const t = ctx.currentTime; [392, 523.3, 659.3, 784].forEach((f, i) => nota(f, t + i * 0.09, 0.5, 'triangle', 0.1)); },
      // 👹 Investida do Alfa — mira: rugido grave e longo, que desce —
      // o aviso sonoro da investida (o telegraph se ouve antes de se
      // ver, como o rugido da perseguição). A contagem roda mesmo sem
      // AudioContext, para o teste verificar que o som respeita "sons
      // desligados" (mesmo padrão do raspão).
      alfaMirar() { if (cfg.sons) alfaMirarSom++; if (!ctx || !cfg.sons) return; const t = ctx.currentTime; nota(82, t, 0.8, 'sawtooth', 0.07); nota(61, t + 0.1, 0.8, 'sawtooth', 0.06); },
      // quantos rugidos de mira já tocaram (só para o teste)
      alfaMirarSom() { return alfaMirarSom; },
      // 👹 Investida do Alfa — investida: assobio rápido que sobe — o
      // "fiu" do Alfa passando voando (baixo, para não brigar com o
      // rugido que acabou de tocar). Mesma contagem do rugido.
      alfaInvestida() { if (cfg.sons) alfaInvestidaSom++; if (!ctx || !cfg.sons) return; const t = ctx.currentTime; [220, 330, 494].forEach((f, i) => nota(f, t + i * 0.08, 0.12, 'sawtooth', 0.045)); },
      // quantos assobios de investida já tocaram (só para o teste)
      alfaInvestidaSom() { return alfaInvestidaSom; },
      // tique do cronômetro do relâmpago nos últimos 5 segundos
      tique() { if (!ctx || !cfg.sons) return; const t = ctx.currentTime; nota(1568, t, 0.08, 'square', 0.05); },
      // lua cheia: duas notas suaves e ascendentes — a noite especial
      // começa e o céu clareia (tom calmo, como a névoa e o aviso)
      lua() { if (!ctx || !cfg.sons) return; const t = ctx.currentTime; nota(392, t, 0.5, 'sine', 0.08); nota(523.3, t + 0.18, 0.7, 'sine', 0.08); },
      // aviso do Pirilampo: duas notas suaves e descendentes — um Comedor
      // está perto, mas o tom continua calmo (o jogo é de sonhos, não de susto)
      aviso() { if (!ctx || !cfg.sons) return; const t = ctx.currentTime; nota(880, t, 0.25, 'sine', 0.08); nota(659.3, t + 0.14, 0.35, 'sine', 0.08); },
      // 🔥 farejo de segredos: duas notas suaves e ascendentes, baixinhas —
      // o Pirilampo sentiu um segredo por perto. A contagem roda mesmo
      // sem AudioContext, para o teste verificar que o som respeita
      // "sons desligados" (mesmo padrão do raspão).
      farejo() { if (cfg.sons) farejosSom++; if (!ctx || !cfg.sons) return; const t = ctx.currentTime; nota(1174.7, t, 0.3, 'sine', 0.05); nota(1568, t + 0.14, 0.4, 'sine', 0.05); },
      // quantos sons de farejo já tocaram (só para o teste)
      farejosSom() { return farejosSom; },
      // 🧚 comemoração do Pirilampo: duas notas suaves e ascendentes, um
      // pouco mais agudas que o sino do farejo — o chilro alegre do
      // companheiro quando o jogador entrega (a festa tem voz própria,
      // para não se confundir com o aviso de perigo, que desce, nem com
      // o sino do farejo). A contagem roda mesmo sem AudioContext, para
      // o teste verificar que o som respeita "sons desligados" (mesmo
      // padrão do farejo).
      comemoracao() { if (cfg.sons) comemoracoesSom++; if (!ctx || !cfg.sons) return; const t = ctx.currentTime; nota(1318.5, t, 0.25, 'sine', 0.06); nota(1760, t + 0.12, 0.35, 'sine', 0.06); },
      // quantos chilros de comemoração já tocaram (só para o teste)
      comemoracoesSom() { return comemoracoesSom; },
      // 🐾 farejo do Comedor: dois "snf" baixinhos e curtos (nota que
      // cai, duas vezes) — o Comedor farejando se ouve de perto, sem
      // susto (o jogo é de sonhos, não de susto). Toca só uma vez por
      // entrada no alcance, para não virar ruído. A contagem roda mesmo
      // sem AudioContext, para o teste verificar que o som respeita
      // "sons desligados" (mesmo padrão do raspão).
      farejoComedor() { if (cfg.sons) farejosComedorSom++; if (!ctx || !cfg.sons) return; const t = ctx.currentTime; nota(300, t, 0.07, 'triangle', 0.05); nota(190, t + 0.05, 0.09, 'triangle', 0.045); nota(300, t + 0.16, 0.07, 'triangle', 0.05); nota(190, t + 0.21, 0.09, 'triangle', 0.045); },
      // quantos sons de farejo do Comedor já tocaram (só para o teste)
      farejoComedorSom() { return farejosComedorSom; },
      // 🧱 raspão na parede: "thup" grave e curto — o jogador sente o
      // encontro com a casa ou a árvore sem susto (o jogo é de sonhos,
      // não de susto). A contagem roda mesmo sem AudioContext, para o
      // teste verificar que o som respeita "sons desligados".
      raspao() { if (cfg.sons) raspoesSom++; if (!ctx || !cfg.sons) return; const t = ctx.currentTime; nota(190, t, 0.14, 'triangle', 0.08); nota(140, t + 0.05, 0.18, 'triangle', 0.06); },
      // quantos sons de raspão já tocaram (só para o teste)
      raspoesSom() { return raspoesSom; },
      // 🌆 limite do voo: duas notas graves e suaves que descem devagar
      // — um "bump" baixo, sem susto (o jogo é de sonhos, não de susto):
      // a borda do bairro não é perigo, é só o fim do mapa, então o som
      // informa em vez de alarmar. A contagem roda mesmo sem
      // AudioContext, para o teste verificar que o som respeita "sons
      // desligados" (mesmo padrão do raspão).
      limite() { if (cfg.sons) limitesSom++; if (!ctx || !cfg.sons) return; const t = ctx.currentTime; nota(196, t, 0.25, 'sine', 0.08); nota(147, t + 0.12, 0.35, 'sine', 0.07); },
      // quantos avisos de borda já tocaram (só para o teste)
      limitesSom() { return limitesSom; },
      // 💡 poste apagado: "fiu" grave e curto que desce — a luz se foi,
      // sem susto (o jogo é de sonhos, não de susto). A contagem roda
      // mesmo sem AudioContext, para o teste verificar sem som.
      apagar() { if (cfg.sons) apagouSom++; if (!ctx || !cfg.sons) return; const t = ctx.currentTime; nota(330, t, 0.2, 'triangle', 0.07); nota(220, t + 0.1, 0.3, 'triangle', 0.06); },
      // 💡 poste reacendido: sino claro que sobe — a luz voltou.
      reacender() { if (cfg.sons) reacendeuSom++; if (!ctx || !cfg.sons) return; const t = ctx.currentTime; nota(660, t, 0.2, 'sine', 0.08); nota(990, t + 0.09, 0.3, 'sine', 0.08); },
      // quantos sons de poste já tocaram (só para o teste)
      sonsPostes() { return { apagou: apagouSom, reacendeu: reacendeuSom }; },
      // 😖 Roubo: o "tum" grave do susto sob as duas notas descendentes
      // que já existiam — o golpe tem peso (o grave) e direção (o
      // descendente). A contagem roda mesmo sem AudioContext, para o
      // teste verificar sem som; e conta com a mochila vazia também
      // (antes o som só tocava quando havia sonho para roubar).
      roubo() { if (cfg.sons) roubosSom++; if (!ctx || !cfg.sons) return; const t = ctx.currentTime; nota(90, t, 0.3, 'sine', 0.14); nota(65, t + 0.05, 0.35, 'sine', 0.1); nota(320, t, 0.35, 'sawtooth', 0.07); nota(210, t + 0.12, 0.45, 'sawtooth', 0.07); },
      // quantos sons de roubo já tocaram (só para o teste)
      roubosSom() { return roubosSom; },
      // Bolha de Sonho estourando: "pop" agudo que cai — protegeu o jogador
      bolha() { if (!ctx || !cfg.sons) return; const t = ctx.currentTime; nota(880, t, 0.1, 'sine', 0.12); nota(520, t + 0.06, 0.22, 'sine', 0.1); },
      rugido() { if (!ctx || !cfg.sons) return; const t = ctx.currentTime; nota(98, t, 0.5, 'sawtooth', 0.05); nota(110, t + 0.08, 0.5, 'sawtooth', 0.045); },
      compra() { if (!ctx || !cfg.sons) return; const t = ctx.currentTime; nota(784, t, 0.25, 'square', 0.06); nota(1174.7, t + 0.09, 0.4, 'square', 0.06); },
      clique() { if (!ctx || !cfg.sons) return; const t = ctx.currentTime; nota(660, t, 0.12, 'square', 0.06); },
      vitoria() { if (cfg.sons) vitoriasSom++; if (!ctx || !cfg.sons) return; const t = ctx.currentTime; [392, 523.3, 659.3, 784, 1046.5].forEach((f, i) => nota(f, t + i * 0.11, 0.7, 'triangle', 0.1)); },
      // quantas fanfarras já tocaram (só para o teste)
      vitoriasSom() { return vitoriasSom; },
      // 🌅 estrela do resumo: uma nota por estrela, subindo (523 → 659 →
      // 784 Hz) — cada estrela estala com a sua própria nota, como no
      // Jelly Mix. Conta mesmo sem AudioContext, no padrão do raspão.
      estrela(i) { if (cfg.sons) estrelasSom++; if (!ctx || !cfg.sons) return; const t = ctx.currentTime; nota([523.3, 659.3, 784][Math.min(i, 2)], t, 0.5, 'triangle', 0.1); },
      // quantas notas de estrela já tocaram (só para o teste)
      estrelasSom() { return estrelasSom; },
      derrota() { if (!ctx || !cfg.sons) return; const t = ctx.currentTime; [392, 329.6, 261.6].forEach((f, i) => nota(f, t + i * 0.16, 0.6, 'triangle', 0.09)); },
    };
  })();
  window.__somCompra = () => Audio3.compra();

  // som curto dos botões (pausa, menu, estatísticas): os botões já
  // chamavam tocarSom('clique'), mas a função não existia — o clique
  // quebrava silenciosamente no navegador. Agora ela existe de verdade.
  function tocarSom(nome) { if (nome === 'clique') Audio3.clique(); }

  // ================= ESTADO =================
  let save, noiteAtual = 1, cfg;
  let jogando = false, tempoRestante = 0, inicioNoite = 0;
  // 🌅 Celebração da vitória: a última entrega não corta para o resumo
  // — celebrando=true segura a cena por CELEBRACAO.duracao ms (o voo,
  // os Comedores e o cronômetro ficam parados; só a festa anda) e só
  // então fimDaNoite(true) mostra o resumo. 🎉 Na Noite 4 é o Grande
  // Final: dura CELEBRACAO.duracaoFinal ms e solta os fogos em
  // sequência. kCeuAtual guarda o nível
  // da alvorada do frame anterior, para a festa subir o sol de onde a
  // noite parou. O resumo animado tem o seu próprio relógio (rAF, não
  // o loop do jogo): as estrelas estalam uma a uma e o total conta de
  // 0 até o alvo — finalizarResumo() pula para o estado final.
  let celebrando = false, celebrandoAte = 0, celebracaoDesafio = null, kCeuAtual = 0,
    celebracaoFinal = false, celebracaoFogos = 0, celebracaoFogosEstourados = 0, celebracaoProximoFogo = 0;
  let resumoAnimando = false, resumoInicio = 0, resumoEstrelasTocadas = 0, resumoEstrelasTotal = 0, resumoMoedasAlvo = 0;
  let mochila = [], entregasFeitas = 0, pedidosRestantes = 0, moedasNoite = 0;
  // combo: entregas seguidas sem ser pego por um Comedor (um roubo zera)
  let comboAtual = 0;
  // 🔥 Combo paga ⭐: bônus de combo desta noite/onda e o melhor combo
  // dela (para o resumo) — o bônus entra na base da entrega (ver COMBO
  // em sonhos.js) e o roubo zera o combo junto com ele.
  let comboBonusNoite = 0, melhorComboNoite = 0;
  // 🌅 Preparação da manhã: quantos ⭐ o tipo preparado pagou a mais
  // nesta noite (para o resumo do fim de noite) — zera na noite nova,
  // como o bônus do combo.
  let preparadoBonusNoite = 0;
  // roubos desta noite: o Desafio Diário "noite sem roubos" precisa deles
  let roubosNaNoite = 0;
  // Oficina de Sonhos: entregas por tipo nesta noite — no fim da noite
  // viram save.oficina.ultimaNoite (a base para lapidar um sonho)
  let entregasTipoNoite = {};
  // 🏅 Títulos de Entregador: o título novo desta noite/onda (null =
  // nenhum) — o resumo do fim de noite anuncia a subida
  let tituloSubiuNoite = null;
  // 📈 XP + Nível de Entregador: o XP ganho nesta noite/corrida e os
  // níveis subidos nela — o resumo do fim de noite anuncia os dois
  let xpNoite = 0, niveisSubidosNoite = [];
  // 🎯 Missões: as concluídas nesta noite/corrida — o resumo do fim de
  // noite anuncia cada uma com a recompensa (⭐ e XP)
  let missoesConcluidasNoite = [];
  let usosPo = 0, congeladoAte = 0, invulneravelAte = 0, animEntregaAte = 0;
  // Bolha de Sonho: cargas restantes nesta noite (recarregam a cada noite)
  let bolhasRestantes = 0;
  // sonho dourado raro: id do tipo dourado da noite e a casa dele (null = sem dourado nesta noite)
  let douradoId = null, douradoCasa = null;
  // Noite de Lua Cheia: a noite atual é de lua cheia (Noite 4, ou onda
  // múltipla de 4 na Infinita) — entregas valem 50% a mais e os Comedores
  // voam 10% mais rápido. velPerseguicao/velPatrulha são as velocidades
  // reais do voo do Comedor (perseguição e patrulha); o velComedor da
  // configuração da noite é só um número de referência e não move o Comedor.
  let luaCheia = false;
  let velPerseguicao = 10.6, velPatrulha = 5.5;
  // Entrega Relâmpago: a casa do pedido relâmpago da noite (null = sem
  // relâmpago nesta noite), os segundos restantes do cronômetro e o
  // último segundo em que o tique tocou (para ticar 1x por segundo).
  // O cronômetro só anda com o jogo rodando (dt do loop): pausa e modo
  // foto congelam o tempo, então o jogador nunca perde segundos parado.
  let relampagoCasa = null, relampagoRestante = 0, relampagoUltimoTique = -1;
  // Pedidos Especiais dos Moradores: quantos especiais foram entregues
  // nesta noite/onda e quantos ⭐ de bônus eles pagaram (para o resumo
  // do fim de noite). O especial vive na casa (c.especial), não numa
  // variável própria: o morador quer o tipo do pedido da casa dele.
  let especiaisNoite = 0, especiaisBonusNoite = 0;
  // 🔗 Entregas em cadeia: quantas cadeias foram entregues nesta
  // noite/onda e quantos ⭐ de bônus elas pagaram (para o resumo do
  // fim de noite). A cadeia vive na casa (c.cadeia), como o especial:
  // é um pedido extra, opcional, que não conta nos pedidos da noite.
  let cadeiasNoite = 0, cadeiasBonusNoite = 0;
  // Estrela Cadente: evento-surpresa do céu — grupo 3D da estrela ativa
  // (null = nenhuma no céu), quando a próxima nasce (performance.now) e
  // quantas foram coletadas nesta noite (para o resumo do fim de noite)
  let estrelaCadente = null, proximaEstrelaEm = 0, estrelasCadentes = 0;
  // Fragmentos de Sonho: pedacinhos de sonho que flutuam no céu — cada
  // um vale +1 ⭐. fragmentos3d = os ativos na cena (com baseY para o
  // balanço e fase para o pulso); fragmentosNoite = coletados nesta
  // noite; proximoFragmentoEm = quando nasce o próximo no lugar de um
  // coletado; ultimoFragmentoEm/passosFragmento = a sequência rápida
  // que faz o som subir de tom (janela de 0,8s entre coletas).
  let fragmentos3d = [], fragmentosNoite = 0, proximoFragmentoEm = 0;
  let ultimoFragmentoEm = 0, passosFragmento = 0;
  // Correntes de Sonho: colunas douradas de ar ascendente — voar
  // dentro empurra para cima e recarrega o turbo. correntes3d = as
  // ativas na cena (com pontos dourados que sobem em espiral e a
  // bandeira usada = se a recompensa desta noite já foi paga);
  // correntesNoite = quantas foram aproveitadas nesta noite (para o
  // chip do HUD e o resumo do fim de noite).
  let correntes3d = [], correntesNoite = 0;
  // 🛫 Voo Rasante: voar baixo (y <= alturaMax) e rápido (velocidade
  // horizontal >= velMin) por RASANTE.dwell ms seguidos paga +1 ⭐.
  // emRasante = o jogador está no rasante agora (com histerese: entra
  // em 3,5u/12 u/s, só sai acima de 4,0u ou abaixo de 10,5 u/s — a
  // flutuação idle não pisca o estado) · rasanteMs = ms acumulados no
  // rasante atual (zera ao sair, ao raspar a parede ou ao ser roubado)
  // · rasantesNoite = quantos rasantes pagaram nesta noite/onda (resumo)
  // · rasanteGanhosNoite = ⭐ pagos pelo rasante (o teto: por noite na
  // campanha, por corrida na Infinita — como os postes) ·
  // rasanteAvisou = a explicação do primeiro rasante já apareceu (uma
  // só vez por sessão) · rasanteAvisouMax = o aviso do teto já apareceu.
  let emRasante = false, rasanteMs = 0, rasantesNoite = 0, rasanteGanhosNoite = 0;
  let rasanteAvisou = false, rasanteAvisouMax = false;
  // Anéis de Sonho: argolas douradas no céu — atravessar uma paga ⭐ e
  // enche o turbo. aneis3d = os ativos na cena (com baseY para o balanço
  // e fase para o giro das faíscas); aneisNoite = coletados nesta noite
  // (para o chip do HUD e o resumo do fim de noite); proximoAnelEm =
  // quando nasce o próximo no lugar de um coletado; cadeiaAneis /
  // ultimoAnelEm = a cadeia de anéis emendados (janela de 8s entre um
  // anel e o próximo).
  let aneis3d = [], aneisNoite = 0, proximoAnelEm = 0;
  let cadeiaAneis = 0, ultimoAnelEm = 0;
  // Segredos do Bairro: estrelas douradas escondidas no bairro — 3 por
  // noite, 1 por onda na Infinita, sem renascer. segredos3d = as ativas
  // na cena (com baseY para o balanço e fase para o pulso); segredosNoite
  // = coletados nesta noite (para o chip do HUD e o resumo do fim de noite).
  let segredos3d = [], segredosNoite = 0;
  // 💡 Comedores apagam postes: postes3d = os postes do bairro (com a
  // lâmpada, a poça de luz, se está aceso, se o ⭐ da primeira vez já
  // foi pago e o nível do fade); postesNoite = reacendidos nesta
  // noite/onda (para o resumo); postesAvisouApagou = o aviso do
  // primeiro poste apagado da noite já apareceu (uma só vez por noite).
  let postes3d = [], postesNoite = 0, postesAvisouApagou = false;
  // 🪟 Morador na janela: ao entregar, o morador da casa aparece na
  // janela de cima e acena. moradores3d = um grupo por casa (criado em
  // criarCasas, escondido até a entrega — corpo, cabeça, cabelo, braço
  // que acena e brilho da janela); moradorAtivo = o que está acenando
  // agora { m, t, duracao, especial } ou null (só 1 por vez); acenosNoite
  // = acenos nesta noite (para o resumo do fim de noite).
  let moradores3d = [], moradorAtivo = null, acenosNoite = 0;
  // 🪟 Janelas vivas — a rotina na janela: silhuetasRotina = um
  // registro por casa (criado em criarCasas, junto com o morador):
  // { acordado, dormindo, z } = os 3 sprites na janela de cima da
  // esquerda · estado = 'nenhum' | 'esperando' | 'trabalhando' |
  // 'dormindo' (derivado de c.pedido/c.entregue a cada quadro, sem
  // estado guardado; 'trabalhando' é o noturno com pedido pendente —
  // o sprite do acordado dele usa a textura trabalhando, sentada com
  // a lamparina, em vez da em pé) · zT = o relógio do "Z" (segundos
  // desde o início do ciclo dele) · baseY = o y da janela (a respiração
  // do acordado e a subida do Z somam a partir daqui). As 4 texturas
  // são partilhadas pelo bairro todo (1 canvas de cada) e os sprites
  // não contam no censo de meshes — a rotina custa 0 meshes novas.
  let silhuetasRotina = [], texSilhuetaAcordado = null, texSilhuetaDormindo = null, texSilhuetaTrabalhando = null, texZ = null;
  // Nuvens de Névoa: nuvens fofas no céu onde o jogador se esconde dos
  // Comedores. nevoas3d = as ativas na cena (com os puffs que formam a
  // nuvem); nuvensNoite = fugas nesta noite (para o resumo do fim de
  // noite); nuvemFugaContada = a fuga deste esconderijo já contou (um
  // esconderijo vale 1 fuga, mesmo que 2 Comedores percam o rastro).
  let nevoas3d = [], nuvensNoite = 0, nuvemFugaContada = false;
  // 🛡️ Zona Segura da Agência: anelZonaMesh = o círculo dourado no chão
  // que marca até onde a Agência protege (1 mesh, sem luz nova);
  // zonaSeguraAvisada = a mensagem de estreia já tocou (uma só vez por
  // sessão, quando a zona quebra uma perseguição de verdade).
  let anelZonaMesh = null, zonaSeguraAvisada = false;
  // 🌆 Limite do voo: limiteBordas = as 4 faixas luminosas no chão que
  // marcam o retângulo do clamp (norte/sul/leste/oeste, 1 mesh cada, com
  // material próprio — a opacidade de cada uma sobe sozinha perto
  // daquela borda); limiteAvisado = o aviso desta aproximação já tocou
  // (rearma quando o jogador se afasta 6u de todas as bordas).
  let limiteBordas = [], limiteAvisado = false;
  // 🌠 Eventos Noturnos Imprevisíveis: a partir da Noite 2, cada noite
  // sorteia um evento no meio (chuva/alfa/nevoeiro). eventoSorteado = o
  // tipo sorteado desta noite/onda (null = noite sem evento — a Noite 1
  // nunca tem, para o jogador novo aprender em paz) · eventoAtivo = o
  // tipo ativo agora (null = ainda não começou ou já acabou) ·
  // eventoRestante = segundos até o evento acabar · estrelasChuva3d =
  // as estrelinhas caindo no céu durante a Chuva · chuvaColetadas /
  // chuvaGanhas = coletadas e ⭐ da chuva nesta noite · alfa = o Comedor
  // Alfa (null = sem Alfa no céu) · alfaRoubou = o Alfa roubou um sonho
  // nesta noite (sem bônus de fuga) · alfaBonus = ⭐ pagos por escapar
  // do Alfa · investidasNoite = investidas do Alfa desviadas nesta
  // noite/onda (para o resumo do fim de noite e as estatísticas — o
  // desvio é a vitória pequena dentro do evento, mesmo quando o Alfa
  // rouba depois) · nevoeiroEntregas / nevoeiroBonus = entregas e ⭐ de bônus
  // feitas no Nevoeiro nesta noite · semLuaSegredos / semLuaBonus =
  // segredos coletados e ⭐ extras pagos na Noite sem Lua nesta noite ·
  // semLuaExtra = 1 quando o evento fez nascer 1 estrela escondida a
  // mais (só quando todos os segredos já tinham sido coletados — a
  // noite sem lua nunca começa vazia).
  let eventoSorteado = null, eventoAtivo = null, eventoRestante = 0;
  let estrelasChuva3d = [], chuvaColetadas = 0, chuvaGanhas = 0, proximaChuvaEm = 0;
  // ☄️ Chuva de Meteoros: os rastros de luz do céu (1 LineSegments, pool
  // reciclado como o vento) e os fragmentos caídos nas ruas ·
  // meteorosColetados/meteorosGanhos = fragmentos pegos e ⭐ pagos
  // nesta noite (sem bônus de fuga) · proximaQuedaEm = quando o próximo
  // meteoro cai (relógio do evento, congela na pausa/modo foto).
  let meteoros3d = [], meteorosColetados = 0, meteorosGanhos = 0, proximaQuedaEm = 0;
  let meteorosStreaks = null, meteorosTracos = [];
  let alfa = null, alfaRoubou = false, alfaBonus = 0, investidasNoite = 0;
  let nevoeiroEntregas = 0, nevoeiroBonus = 0;
  // 🌕 Lua Vermelha: entregas feitas durante o evento e ⭐ extras
  // pagos por elas nesta noite (o bônus de +50% é por entrega, não
  // um prêmio no fim — como o nevoeiro, conta na noite e no resumo).
  let luaVermelhaEntregas = 0, luaVermelhaBonus = 0;
  // 🌑 Noite sem Lua: segredos coletados e ⭐ extras durante o evento
  // nesta noite/onda, e se o evento fez nascer 1 segredo a mais.
  let semLuaSegredos = 0, semLuaBonus = 0, semLuaExtra = 0;
  // Noite Infinita: modo sem fim desbloqueado ao completar as 4 noites.
  // modoInfinito = corrida em andamento; ondaInfinita = onda atual (1, 2, ...);
  // vidasInfinito = ❤ restantes (cada roubo tira 1); pontosInfinito e
  // entregasInfinito acumulam na corrida; fimInfinito = a tela de fim de
  // noite está mostrando o fim de uma corrida (o botão de ação recomeça).
  let modoInfinito = false, ondaInfinita = 1, vidasInfinito = INFINITO.vidas;
  let pontosInfinito = 0, entregasInfinito = 0, fimInfinito = false;
  // Bairro maior na Noite 4 (8 casas até x=±45): limites do voo alargados.
  const LIM = { x: 68, z: 46, yMin: 1.6, yMax: 20 };
  // vento da noite atual (x/z em u/s²); zero nas noites sem vento
  let ventoAtual = { x: 0, z: 0 };

  // ================= CENA =================
  let renderer, scene, camera, relogio;
  let luzLua, luzAmb, ceuCorNoite, ceuCorAlvorada;
  // 📊 Desempenho — medidor de FPS com qualidade automática (Missão 02,
  // Fase F, 2026-12-07): o estado do medidor. nivel = nível de qualidade
  // em vigor (0 = total) · fps = média da última janela de 1s · pior =
  // pior média de janela da sessão (o número que o Isaac reporta) ·
  // quadros/acumMs = contagem da janela atual · janelasBaixas/Altas =
  // janelas seguidas abaixo/acima dos pisos (a histerese) · inicio =
  // quando o medidor começou (o aquecimento ignora o começo) ·
  // ultimoNivel = nível anterior à última mudança (-1 = nenhuma) ·
  // tSintetico = relógio do alimentador de teste (só o teste usa).
  // O medidor mede SEMPRE (mesmo com a qualidade automática desligada,
  // para o "Mostrar FPS" continuar valendo); só a DECISÃO de mudar de
  // nível depende da configuração.
  let desempenho = {
    nivel: 0, fps: 0, pior: 0, quadros: 0, acumMs: 0,
    janelasBaixas: 0, janelasAltas: 0, inicio: 0, ultimoNivel: -1, tSintetico: 0,
  };
  // lua e halo guardados: na lua cheia a lua cresce e brilha mais
  let luaMesh = null, luaHalo = null;
  // ☀️ O Dia (Fase 1, fatia 1, 2026-12-08): emDia = o jogador está no
  // dia (voo livre depois de uma noite completa); solMesh = o sprite
  // do sol, escondido à noite e aceso no dia (0 meshes novas).
  // 🐦 passarosDia (Fase 5, fatia 2, 2026-12-08): o bando que cruza o
  // céu de dia — o corpo do canto que o jogador ouve desde a fatia 1.
  // O líder manda a travessia (passarosLiderX/Y/Z/Vel) e cada ave segue
  // com um desvio fixo (dx/dy/dz) — a formação solta nunca se espalha.
  // As duas texturas (asaCima/asaBaixo) são partilhadas; cada ave tem o
  // seu material (a troca de asa é por ave, com fase própria) e o seu
  // relógio de asa. passarosDiaTrocas conta as batidas desde o boot (só
  // para o teste). Escondidos no boot (a noite e o menu não têm
  // pássaros): iniciarDia mostra, encerrarDiaVisual esconde.
  let emDia = false, solMesh = null;
  // 🌅🌇 Amanhecer e entardecer (Fase 5, fatia 3, 2026-12-08): o ciclo
  // visual dia/noite completo. nascerK0 = o nível da alvorada quando o
  // dia começou (o da festa, ~1) — o sol sobe enquanto o kCeuAtual
  // desce dele até 0; entardecerAtivo/entardecerK = o pôr-do-sol em
  // andamento (0→1 em DIA.porSolSeg). Os dois congelam na pausa e no
  // modo foto porque só andam dentro do ramo do jogando.
  let nascerK0 = 0, entardecerAtivo = false, entardecerK = 0;
  let passarosDia = [], passarosDiaTexCima = null, passarosDiaTexBaixo = null;
  let passarosLiderX = -DIA.passaros.limiteX, passarosLiderY = 36, passarosLiderZ = -20, passarosLiderVel = 7.5;
  let passarosDiaTrocas = 0;
  // 🕵️ Desejos da manhã (Fase 1, fatia 2, 2026-12-08): desejosDia = os
  // desejos sorteados no dia ({ noite, lista: [{ casa, tipo, emocao,
  // descoberto }] }) — a noite seguinte honra a lista (cada desejo vira
  // um Pedido Especial na casa dele); moradoresDia = as figuras dos
  // moradores acordados no jardim (só existem no dia).
  let desejosDia = null, moradoresDia = [];
  // 😴 Dorminhoco diurno (Fase 1, fatia 3, 2026-12-08): dorminhocoDia
  // = o morador que dorme de dia ({ casa, tipo, entregue, marcador })
  // — a entrega do dia, sorteada no iniciarDia junto com os desejos.
  let dorminhocoDia = null;
  // 🌅 Essências da manhã (Fase 1, fatia 4, 2026-12-08): essenciasDia
  // = o que coletar no dia ({ lista: [{ grupo, halo, baseY, fase }],
  // coletadas, avisoTodas }) — 3 essências douradas por dia, sem
  // respawn; coletar as 3 destrava a preparação na Oficina. Os passos
  // do sino (passosEssencia) são próprios, para o tom ascendente não
  // se misturar com a sequência dos fragmentos da noite.
  let essenciasDia = null, passosEssencia = 0, ultimoEssenciaEm = 0;
  // 🌕 Lua que atravessa o céu: o progresso do arco (0 = nascendo no
  // leste, 1 = se pondo no oeste) — o mesmo do relógio da noite.
  let luaProgresso = 0;
  // 🌌 Passe de luz e céu: domo de céu em gradiente, estrelas em 2 camadas
  // que cintilam, e contadores de janelas/poças de luz (para o teste).
  let ceuDom = null, ceuUniformes = null, ceuCores = null;
  let estrelasMatA = null, estrelasMatB = null;
  let janelasContagem = { acesa: 0, morna: 0, apagada: 0 };
  let pocasLuz = 0;
  const tmpCorCeu = new THREE.Color(); // reutilizada no lerp do céu (sem alocar por frame)
  const LUZ_LUA_BASE = 0.85; // intensidade da luz da lua numa noite comum
  const LUZ_LUA_CHUVA = 0.6; // a chuva enfraquece a luz da lua (regra pré-existente)
  let player, asas = [], casas3d = [], comedores3d = [], nuvens = [], particulas = [], voosMagicos = [];
  // 🧱 Colisão suave: colisores do bairro (caixas das casas, esferas das
  // copas, cilindros dos troncos e do torreão) e as árvores registradas
  // em criarPostesEArvores (x, z e raio da copa).
  let colisores = [], arvores3d = [];
  // 🔍 Malhas fundidas (orçamento de meshes): troncos e copas das
  // árvores e postes das ruas, fundidos numa malha só cada — guardadas
  // aqui para a recriação remover a antiga antes de criar a nova.
  let troncosMesh = null, copasMesh = null, postesMesh = null;
  // luz da lanterninha do jogador (o raio cresce com a Lanterna Lunar)
  let luzJogador = null;
  // bolha 3D da Bolha de Sonho (esfera translúcida ao redor do jogador)
  let bolhaMesh = null;
  // 🔤 Prioridade de leitura: o letreiro da Agência é um sprite criado
  // dentro de criarAgencia() — a referência fica aqui para o gancho
  // estadoLeitura provar a ordem dele sem varrer a cena.
  let letreiroAgencia = null;
  // Pirilampo, o vaga-lume companheiro: grupo 3D (corpo, halo e luz), o
  // ângulo da órbita preguiçosa e se ele está em alerta (Comedor perto).
  // vagalumeFarejo = ele sentiu um segredo por perto agora ·
  // farejoAvisados = os segredos que já tiveram o aviso (som + mensagem)
  // nesta noite — o aviso toca uma só vez por segredo por noite ·
  // farejoMensagemMostrada = a mensagem de texto do farejo já apareceu
  // nesta sessão — ela é tutorial e aparece uma só vez; depois disso o
  // visual + o sino bastam (e a mensagem única não engole a mensagem de
  // outro sistema, que divide a mesma linha de msg).
  let vagalume = null, vagalumeAng = 0, vagalumeAlerta = false;
  let vagalumeFarejo = false, farejoAvisados = new Set(), farejoMensagemMostrada = false;
  // 🌑 Raio do farejo de segredos: sem lua o Pirilampo sente o segredo
  // de mais longe (30u → 45u) — o escuro afina o faro dele. Um só
  // lugar calcula o raio: o loop e o gancho de teste usam ele.
  function raioFarejoEfetivo() {
    return VAGALUME.farejo.raio * (eventoAtivo === 'semLua' ? EVENTOS.semLua.farejoMult : 1);
  }
  // 🧚 Pirilampo comemora junto: a festa da entrega — vagalumeComemora
  // = ele está comemorando agora · comemoraRestante/comemoraDuracao =
  // o relógio da festa (de dt, como o gesto: congela na pausa e no
  // modo foto) · comemoraNivel = 1 normal, 2 grande (mesmo nível do
  // gesto do jogador, para os dois comemorarem em sincronia).
  let vagalumeComemora = false, comemoraRestante = 0, comemoraDuracao = 0, comemoraNivel = 1;
  // 🦉 Coruja do bairro: grupo 3D (corpo, cabeça com olhos e bico,
  // asas e rabo), a casa onde ela está pousada e o estado ('pousada'
  // ou 'voando'). pioAte = até quando dura o gesto do pio (ms) ·
  // piscar/proxVirada = os relógios do piscar e da virada de cabeça
  // (ms, performance.now) · cabecaAlvo = para onde a cabeça está
  // virando · vooT/vooDe/vooPara/vooMeio = o voo de fuga (t 0..1 e os
  // 3 pontos do arco) · gracaAte = até quando ela não foge de novo
  // depois de pousar · piosVistos = quantos pios do Audio3 a coruja
  // já viu (o gesto do pio dispara quando o contador cresce) ·
  // corujasNoite = quantas vezes ela foi assustada nesta noite.
  let coruja = null, corujaEstado = 'pousada', corujaCasa = -1;
  let corujaPioAte = 0, corujaPiscarAte = 0, corujaProxPiscar = 0;
  let corujaProxVirada = 0, corujaCabecaAlvo = 0;
  let corujaVooT = 0, corujaVooDe = null, corujaVooPara = null, corujaVooMeio = null;
  let corujaGracaAte = 0, corujaPiosVistos = 0, corujasNoite = 0;
  // 🔦 Luz do sonho: o halo e a poça de luz da mochila carregada, com
  // a cor do sonho que o jogador leva agora (corAtual = a cor aplicada
  // nos dois materiais, para trocar só quando o sonho muda).
  let luzSonho = null;
  // 🧚 Personagens com vida: cachecol em 3 segmentos, olhos do jogador
  // que piscam, asinhas do Pirilampo e reação de caça do Comedor.
  // cachecolSegs = pivôs da cauda do cachecol · olhosJogador = pares
  // {olho, brilho} dos olhos do jogador · proximoPiscar/piscandoAte =
  // o relógio do piscar (ms, performance.now).
  let cachecolSegs = [], olhosJogador = [], proximoPiscar = 0, piscandoAte = 0;
  // 🎉 Gesto de alegria na entrega: bracosJogador = pivôs dos ombros
  // (o braço e a mão são filhos do pivô e sobem juntos) · modeloJogador
  // = o grupo do modelo (o pulinho e a esticada são visuais, não mexem
  // na física) · gestoRestante/gestoDuracao = o relógio do gesto (s,
  // contado com o dt do jogo — congela na pausa) · gestoNivel = 1
  // (entrega normal) ou 2 (entrega grande: dourado, relâmpago, especial,
  // cadeia ou combo x3+).
  let bracosJogador = [], modeloJogador = null;
  let gestoRestante = 0, gestoDuracao = 0, gestoNivel = 1;
  // 😖 Reação ao roubo: reacaoRestante/reacaoDuracao = o relógio da
  // reação (s, contado com o dt do jogo — congela na pausa, como o
  // gesto). O último evento vence: a reação cancela o gesto e o gesto
  // cancela a reação, para os dois nunca escreverem na mesma pose.
  let reacaoRestante = 0, reacaoDuracao = 0;
  // Rastros de Sonho: próxima soltura (ms) e a cor da última nuvenzinha
  // (o teste lê a cor para confirmar o rastro equipado)
  let rastroAte = 0, rastroCorUltima = null;
  let agenciaPos;
  const vel = new THREE.Vector3();
  // Câmera: o ponto que ela olha é suavizado (não pula com o rumo) e
  // avança com a velocidade — olhar para onde o jogador vai, sem balanço.
  const olharSuave = new THREE.Vector3(0, 7, 0);
  // Tutorial de voo: dicas vivas na tela na Noite 1 (só para quem ainda
  // não completou nenhuma noite). ativo = mostrando agora · passo = qual
  // dica (0..3) · tPasso = segundos neste passo · x0/y0/z0 = posição do
  // jogador quando o passo começou (para medir se ele se moveu/subiu).
  let tutorial = { ativo: false, passo: 0, tPasso: 0, x0: 0, y0: 0, z0: 0 };
  let rumo = 0, rumoAlvo = 0; // direção do personagem (rad)
  // 🎯 direção firme: taxa de giro aplicada no último frame (rad/s) e
  // lateral do joystick filtrada — o tremor do polegar não vira rumo
  let giroAtual = 0, joyLateralSuave = 0;
  // 🎥 câmera respeita a Agência: fator de proximidade da Agência no
  // último frame (1 colado, 0 a agenciaRaio) — o teste lê pelo estadoVoo
  let proxAg = 0;
  const teclas = {};
  const joy = { ativo: false, dx: 0, dy: 0, id: null, cx: 0, cy: 0 };
  const botoesVoo = { cima: false, baixo: false, turbo: false };
  let stamina = 1;
  // 🕊️ mergulho: quanto do teto extra de velocidade o jogador tem no
  // momento (0 a MERGULHO.extraMax) e se o "fiu" do mergulho atual já
  // tocou — o orçamento enche mergulhando e esvazia nivelado/subindo.
  let mergulhoExtra = 0, mergulhoAtivo = false;
  // ⚖️ afinação do teto por arrasto: o arrasto com entrada do frame
  // atual (aceleracao / teto) — o teste lê aqui o valor em vigor.
  let arrastoVoo = VOO.aceleracao / 13.5;
  let pausado = false;
  // 🔔 Confirmar antes de sair da noite: qual botão da pausa está
  // armado (null | 'menu' | 'reiniciar') — o 1º toque só arma, o 2º sai.
  let pausaConfirmar = null;
  // modo foto: interface escondida e jogo congelado para tirar print
  let modoFoto = false;
  let setaGuia = null;
  let setaAlvoAgencia = false; // 🧳 a seta aponta a Agência (sem casa entregável na mochila)
  // Minimapa: contexto 2D do canvas e o último desenho (para o teste
  // verificar o que foi desenhado sem ler pixels do canvas)
  let minimapaCtx = null, minimapaUltimo = null;
  let casaPerto = null;
  // chuva: pingos em linhas, poças no asfalto e rua molhada (noites 2 e 3)
  let chuvaPts = null, chuvaGotas = [], chuvaIntensidade = 0;
  // ⚡ Trovão distante: o relógio do próximo trovão (s, sorteado a cada
  // vez — nunca metrônomo) · trovaoTempo = segundos desde o clarão
  // (-1 = nenhum clarão acontecendo) · trovaoSomEm = segundos até o
  // estrondo do clarão atual (-1 = nenhum pendente) · trovaoNivel =
  // quanto o céu está clareado agora (0 = noite normal, 1 = pico).
  let trovaoProximoEm = 0, trovaoTempo = -1, trovaoSomEm = -1, trovaoNivel = 0;
  let pocas = [], ruaMat = null, ruaMat2 = null, chaoMat = null, matNuvem = null;
  // 💧 reflexos na rua molhada: um risco de luz por poste, só com chuva
  let reflexos = [];
  // 🛣️ chão e ruas com vida: vaga-lumes do bairro — pontos de luz que
  // dançam baixo sobre os jardins e as ruas (só visual, sem coleta)
  let vagalumesPts = null, vagalumes = [];
  // 🌱 histórias sem texto nos jardins: um objeto por casa que conta
  // quem mora ali (só visual, sem regra) — ver HISTORIAS_JARDIM
  let historiasJardim = [];
  // 💨 vento e velocidade visíveis: traços que correm para trás conforme
  // a velocidade — o pool é reciclado, como a chuva (nada de alocar por
  // frame); cada traço guarda sua posição RELATIVA ao jogador, e o grupo
  // fica centrado nele (igual à chuva)
  let ventoPts = null, ventoTracos = [];

  const mat = (cor, opts = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: cor, roughness: 0.85, metalness: 0.05 }, opts));

  // 🔍 Orçamento de meshes (censo 2026-12-07): a Noite 4 passava de 900
  // malhas no total (910–914) e a hospedada media 921 VISÍVEIS na Noite
  // 3 — o teto foi furado sem ninguém perceber porque o teste só media
  // o total em estados leves. Cada malha é 1 draw call no celular do
  // Isaac, então fundir geometria estática é FPS de verdade, não só um
  // número bonito. Esta função junta peças que partilham o MESMO
  // material numa só geometria (e, portanto, numa só malha): só vale
  // para peças que nunca se mexem sozinhas nem mudam de material —
  // árvores, postes, faixas da rua, calçadas e nuvens decorativas. O
  // visual é idêntico (mesmas geometrias, mesmas posições, mesmo
  // material) e a geometria original não é alterada (clonada antes de
  // aplicar a matriz). Peças com material próprio (lâmpadas e poças dos
  // postes, que apagam uma a uma) NÃO entram aqui: continuam separadas.
  function fundirGeometrias(pecas) {
    // pecas: [{ geo, matriz }] — a matriz leva a peça para o lugar dela
    // no mundo (posição, rotação e escala já combinados nela).
    let nVert = 0, nInd = 0;
    const prontas = pecas.map(p => {
      const g = p.geo.clone();
      if (p.matriz) g.applyMatrix4(p.matriz);
      nVert += g.attributes.position.count;
      nInd += g.index.count;
      return g;
    });
    const pos = new Float32Array(nVert * 3);
    const nor = new Float32Array(nVert * 3);
    const uv = new Float32Array(nVert * 2);
    const Indice = nVert < 65536 ? Uint16Array : Uint32Array;
    const ind = new Indice(nInd);
    let vo = 0, io = 0;
    for (const g of prontas) {
      const n = g.attributes.position.count;
      pos.set(g.attributes.position.array, vo * 3);
      if (g.attributes.normal) nor.set(g.attributes.normal.array, vo * 3);
      if (g.attributes.uv) uv.set(g.attributes.uv.array, vo * 2);
      const ia = g.index.array;
      for (let i = 0; i < ia.length; i++) ind[io + i] = ia[i] + vo;
      vo += n; io += ia.length;
    }
    const out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    out.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    out.setIndex(new THREE.BufferAttribute(ind, 1));
    return out;
  }

  // Seta do HUD para a direção do vento (8 direções, no plano do chão).
  function setaVento(dir) {
    const dx = Math.sin(dir), dz = Math.cos(dir);
    if (Math.abs(dx) > Math.abs(dz)) return dx > 0 ? '→' : '←';
    return dz > 0 ? '↓' : '↑';
  }

  // FOV base da câmera pela orientação: em retrato o FOV é mais aberto
  // (76°) porque a tela é estreita — com 58° fixo o campo horizontal
  // ficava um túnel de ~35° e era difícil enxergar para onde voar.
  function fovBase() { return camera.aspect < 1 ? VOO.fovRetrato : VOO.fovPaisagem; }

  // Zona morta do joystick: o dedo treme um pouco parado — sem ela o
  // jogador deriva sem querer. O resto do curso é reescalado para 0..1,
  // para não perder alcance: empurrar até o fim continua sendo 100%.
  function aplicarZonaMorta(dx, dy) {
    const m = Math.hypot(dx, dy);
    if (m <= VOO.zonaMortaJoy) return [0, 0];
    const s = Math.min(1, (m - VOO.zonaMortaJoy) / (1 - VOO.zonaMortaJoy)) / m;
    return [dx * s, dy * s];
  }

  // ================= TUTORIAL DE VOO =================
  // Dicas vivas na tela na Noite 1, só para quem ainda não completou
  // nenhuma noite: ensina a pilotar na prática, sem pausar o jogo e sem
  // bloquear nada. Cada passo some quando o jogador cumpre o gesto (ou
  // depois de alguns segundos, para a dica nunca travar a tela).
  function iniciarTutorial() {
    if (!player) return;
    tutorial = { ativo: true, passo: 0, tPasso: 0, x0: player.position.x, y0: player.position.y, z0: player.position.z };
    const el = $('dica-voo');
    el.textContent = TUTORIAL_VOO[0].texto;
    el.style.display = 'block';
  }
  function esconderTutorial() {
    tutorial.ativo = false;
    $('dica-voo').style.display = 'none';
  }
  function avancarTutorial() {
    tutorial.passo++;
    tutorial.tPasso = 0;
    if (player) { tutorial.x0 = player.position.x; tutorial.y0 = player.position.y; tutorial.z0 = player.position.z; }
    if (tutorial.passo >= TUTORIAL_VOO.length) { esconderTutorial(); return; }
    $('dica-voo').textContent = TUTORIAL_VOO[tutorial.passo].texto;
  }
  // 🟢 passo 4 com recuo (E/P4, 2026-12-08): o espelho do avancar — o
  // passo volta um degrau quando o jogador sai da janela sem entregar.
  // Sem ele a dica "Perto da janela" ficava na tela para sempre, mesmo
  // com o jogador do outro lado do mapa (a pílula mentia). O texto volta
  // a ser o do passo 3 ("siga a seta") e o tPasso zera, para o passo 3
  // recomeçar do zero como se fosse a primeira vez.
  function recuarTutorial() {
    tutorial.passo--;
    tutorial.tPasso = 0;
    if (player) { tutorial.x0 = player.position.x; tutorial.y0 = player.position.y; tutorial.z0 = player.position.z; }
    $('dica-voo').textContent = TUTORIAL_VOO[tutorial.passo].texto;
  }
  function atualizarTutorial(dt) {
    if (!tutorial.ativo || !player) return;
    tutorial.tPasso += dt;
    const passo = tutorial.passo;
    const perto = (x, y, z, d) => player.position.distanceTo(new THREE.Vector3(x, y, z)) < d;
    let cumpriu = false;
    if (passo === 0) cumpriu = Math.hypot(player.position.x - tutorial.x0, player.position.z - tutorial.z0) > 6;
    else if (passo === 1) cumpriu = Math.abs(player.position.y - tutorial.y0) > 2;
    // passo 2 = a Agência: o coração do jogo é carregar sonhos antes de
    // entregar — a mochila cheia (qualquer sonho) faz o passo avançar
    else if (passo === 2) cumpriu = mochila.length > 0;
    // passo 3 = chegar à janela: o raio é 7u, o MESMO da entrega
    // (casaPerto, no loop principal) — antes era 20u e a dica pulava
    // para "Perto da janela, toque em ENTREGAR" com o jogador longe
    // demais para entregar: o botão prometia o que não podia cumprir
    // (achado do teste real no navegador, 2026-12-08: 12 toques em
    // ENTREGAR sem nenhuma entrega, com a dica acesa).
    else if (passo === 3) cumpriu = casas3d.some(c => c.pedido && !c.entregue && perto(c.janelaPos.x, c.janelaPos.y, c.janelaPos.z, 7));
    else if (passo === 4) cumpriu = entregasFeitas > 0;
    // 🟢 recuo do passo 4: a dica "Perto da janela" só vale colada na
    // janela — se o jogador voar para longe sem entregar (além de
    // recuoU, o raio da entrega + 2u de folga contra o pisca-pisca na
    // borda), o passo volta para o 3 e a dica volta a ser "siga a seta".
    // O recuo é checado ANTES do avanço: entregar encerra o tutorial
    // (cumpriu) e voar para longe recua — os dois nunca competem, porque
    // a entrega só acontece dentro do raio e o recuo só fora dele.
    if (passo === 4 && !cumpriu) {
      const pertoJanela = casas3d.some(c => c.pedido && !c.entregue && perto(c.janelaPos.x, c.janelaPos.y, c.janelaPos.z, TUTORIAL_VOO[4].recuoU || 9));
      if (!pertoJanela) { recuarTutorial(); return; }
    }
    // minSeg = tempo mínimo de leitura: o passo da Agência já nasce
    // cumprido (a mochila carrega sozinha ao nascer na Agência), então
    // sem ele a dica piscaria e o jogador não leria nada
    const minSeg = TUTORIAL_VOO[passo].minSeg || 0;
    if ((cumpriu && tutorial.tPasso > minSeg) || tutorial.tPasso > TUTORIAL_VOO[passo].maxSeg) avancarTutorial();
  }

  // ================= GUIAS DE PRIMEIRA VEZ =================
  // Dicas de sistema que aparecem na hora em que cada coisa surge pela
  // primeira vez (e só uma vez): o turbo quando o jogador usa o turbo,
  // o Comedor quando um Comedor começa a perseguir. O save guarda o que
  // já foi explicado, para a dica nunca repetir. Some sozinha em 7s e
  // nunca aparece no modo foto, no menu nem no fim da noite.
  let guiaAtiva = null;
  function mostrarGuia(id) {
    if (!GUIAS[id] || !save.guias || save.guias[id]) return false;
    save.guias[id] = true; Save.save(save);
    guiaAtiva = id;
    const el = $('dica-guia');
    el.textContent = GUIAS[id].texto;
    el.classList.remove('guia-mochila'); // 🧳 a guia de sistema não herda o pulso dourado da mochila
    el.style.display = 'block';
    clearTimeout(mostrarGuia._t);
    mostrarGuia._t = setTimeout(() => esconderGuia(), GUIAS[id].duracaoMs);
    return true;
  }
  function esconderGuia() {
    guiaAtiva = null;
    clearTimeout(mostrarGuia._t);
    $('dica-guia').style.display = 'none';
  }
  // 🧳 Guia da mochila vazia: enquanto a noite corre e a mochila está
  // vazia (e ainda há pedidos), a linha da guia de sistema mostra o
  // caminho de volta à Agência — a guia de sistema (turbo, Comedor,
  // mergulho) tem prioridade e usa a mesma linha, por isso a mochila
  // espera a vez dela; quando a guia some, a mochila volta no quadro
  // seguinte. Sem pedido pendente e fora da Infinita não há para onde
  // voltar — a noite já está acabando.
  function atualizarGuiaMochila() {
    if (guiaAtiva) return; // a guia de sistema está na linha agora
    const el = $('dica-guia');
    const precisa = jogando && !pausado && !celebrando && !modoFoto && tempoRestante > 0
      && mochila.length === 0
      && (casas3d.some(c => c.pedido && !c.entregue) || modoInfinito);
    if (precisa) {
      if (el.textContent !== GUIA_MOCHILA.texto) el.textContent = GUIA_MOCHILA.texto;
      el.style.display = 'block';
      el.classList.add('guia-mochila');
    } else if (el.textContent === GUIA_MOCHILA.texto) {
      esconderGuiaMochila();
    }
  }
  // Esconde a guia da mochila (menu, fim de noite/corrida): só toca na
  // linha se ela estiver mostrando a mochila — a guia de sistema, se
  // estiver lá, não é nossa para apagar.
  function esconderGuiaMochila() {
    const el = $('dica-guia');
    if (el.textContent !== GUIA_MOCHILA.texto) return;
    el.style.display = 'none';
    el.classList.remove('guia-mochila');
  }

  function textoSprite(texto, corFundo = '#6a4fd0', tamanho = 44) {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 128;
    const g = cv.getContext('2d');
    g.fillStyle = corFundo;
    g.beginPath(); g.roundRect ? g.roundRect(6, 14, 500, 100, 40) : g.rect(6, 14, 500, 100); g.fill();
    g.fillStyle = '#fff'; g.font = `bold ${tamanho}px system-ui, Arial`;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(texto, 256, 66);
    const tex = new THREE.CanvasTexture(cv);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
    // 🔤 Prioridade de leitura (LEITURA em sonhos.js): o rótulo desenha
    // por último, por cima das nuvens, do tubo e da bolha — sem isso um
    // volume translúcido com o centro mais perto da câmera lavava a
    // placa por cima (achado do 4º teste real, 2026-12-08).
    sp.renderOrder = LEITURA.ordem;
    sp.scale.set(10, 2.5, 1);
    return sp;
  }

  // 🌌 Textura da lua: disco dourado com crateras suaves e escurecimento
  // na borda (limb darkening) — desenhada num canvas, sem arquivo externo.
  // As crateras são fixas (não sorteadas) para a lua ser sempre a mesma.
  function criarTexturaLua() {
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256;
    const g = cv.getContext('2d');
    g.fillStyle = '#f7e8a0'; g.fillRect(0, 0, 256, 256);
    const crateras = [[70, 80, 26], [150, 60, 18], [180, 140, 30], [90, 170, 20],
      [130, 120, 12], [200, 90, 14], [60, 130, 14], [160, 190, 22], [110, 210, 15], [40, 60, 12]];
    crateras.forEach(([cx, cy, r]) => {
      const grad = g.createRadialGradient(cx, cy, r * 0.2, cx, cy, r);
      grad.addColorStop(0, 'rgba(198,168,96,0.5)');
      grad.addColorStop(1, 'rgba(198,168,96,0)');
      g.fillStyle = grad;
      g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
    });
    // escurecimento na borda do disco
    const borda = g.createRadialGradient(128, 128, 90, 128, 128, 128);
    borda.addColorStop(0, 'rgba(190,160,90,0)');
    borda.addColorStop(1, 'rgba(190,160,90,0.45)');
    g.fillStyle = borda;
    g.beginPath(); g.arc(128, 128, 128, 0, Math.PI * 2); g.fill();
    return new THREE.CanvasTexture(cv);
  }
  // 🌌 Halo da lua: gradiente radial dourado que some devagar no céu.
  function criarTexturaHalo() {
    const cv = document.createElement('canvas'); cv.width = 128; cv.height = 128;
    const g = cv.getContext('2d');
    const grad = g.createRadialGradient(64, 64, 4, 64, 64, 64);
    grad.addColorStop(0, 'rgba(247,232,160,0.9)');
    grad.addColorStop(0.4, 'rgba(247,232,160,0.35)');
    grad.addColorStop(1, 'rgba(247,232,160,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(cv);
  }
  // 🐾 "?" do farejo: interrogação âmbar com brilho suave, desenhada
  // num canvas (sem arquivo externo, como a lua e o halo) — o sinal do
  // Comedor farejando. Âmbar, não vermelho: é curiosidade, não perigo
  // (o vermelho é da caçada). A cor vem de IA_COMEDORES.sinalFarejo.
  function criarTexturaInterrogacao() {
    const cv = document.createElement('canvas'); cv.width = 128; cv.height = 128;
    const g = cv.getContext('2d');
    g.fillStyle = IA_COMEDORES.sinalFarejo.cor;
    g.font = 'bold 96px system-ui, Arial';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.shadowColor = IA_COMEDORES.sinalFarejo.cor; g.shadowBlur = 16;
    g.fillText('?', 64, 62);
    return new THREE.CanvasTexture(cv);
  }
  // 🐾 "!" da pinça: exclamação laranja com brilho suave, desenhada
  // num canvas (mesmo padrão do "?" do farejo) — o sinal do Comedor
  // interceptador, o que corta o caminho do jogador em vez de correr
  // atrás dele. Laranja, não âmbar nem vermelho: é alerta (ele está
  // vindo pela frente), distinto da curiosidade do farejo e da caçada
  // direta. A cor vem de IA_COMEDORES.sinalPinca.
  function criarTexturaExclamacao() {
    const cv = document.createElement('canvas'); cv.width = 128; cv.height = 128;
    const g = cv.getContext('2d');
    g.fillStyle = IA_COMEDORES.sinalPinca.cor;
    g.font = 'bold 96px system-ui, Arial';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.shadowColor = IA_COMEDORES.sinalPinca.cor; g.shadowBlur = 16;
    g.fillText('!', 64, 62);
    return new THREE.CanvasTexture(cv);
  }
  // 🐦 Pássaro do dia (Fase 5, fatia 2, 2026-12-08): a silhueta do
  // pássaro em voo, desenhada num canvas como o "?" do farejo — duas
  // curvas em "V" (asaCima: o V fundo, asas para cima; asaBaixo: o V
  // raso, asas para baixo). A troca entre as duas texturas é a batida
  // da asa. Silhueta escura (DIA.passaros.cor) contra o céu claro: o
  // pássaro lê-se de longe sem cor, luz ou mesh nenhuma — é um sprite,
  // como os sinais dos Comedores. O traço grosso (lineWidth 10, com
  // sombra suave) é para o V não sumir a 30u de distância.
  function criarTexturaPassaro(asaCima) {
    const cv = document.createElement('canvas'); cv.width = 128; cv.height = 64;
    const g = cv.getContext('2d');
    g.strokeStyle = DIA.passaros.cor;
    g.lineWidth = 10; g.lineCap = 'round';
    g.shadowColor = DIA.passaros.cor; g.shadowBlur = 6;
    g.beginPath();
    if (asaCima) {
      g.moveTo(6, 44);
      g.quadraticCurveTo(36, 10, 64, 32);
      g.quadraticCurveTo(92, 10, 122, 44);
    } else {
      g.moveTo(6, 20);
      g.quadraticCurveTo(36, 52, 64, 32);
      g.quadraticCurveTo(92, 52, 122, 20);
    }
    g.stroke();
    return new THREE.CanvasTexture(cv);
  }
  // 🪟 Silhueta acordada: quem se debruça na janela esperando o
  // sonho — cabeça, ombros e tronco numa só cor escura (a cor vem de
  // JANELA_ROTINA), desenhada num canvas como o "?" do farejo. A
  // silhueta é sombra, não modelo: lê-se como "alguém lá dentro"
  // contra a janela quente, sem custar mesh nenhuma.
  function criarTexturaSilhuetaAcordado() {
    const cv = document.createElement('canvas'); cv.width = 96; cv.height = 160;
    const g = cv.getContext('2d');
    g.fillStyle = JANELA_ROTINA.cor;
    // cabeça
    g.beginPath(); g.arc(48, 32, 17, 0, Math.PI * 2); g.fill();
    // ombros: elipse larga, como quem se inclina no peitoril
    g.beginPath(); g.ellipse(48, 74, 25, 15, 0, 0, Math.PI * 2); g.fill();
    // tronco: retângulo arredondado até embaixo do quadro
    g.beginPath();
    g.moveTo(26, 82); g.lineTo(70, 82); g.lineTo(70, 160); g.lineTo(26, 160);
    g.closePath(); g.fill();
    return new THREE.CanvasTexture(cv);
  }
  // 🕰️ Silhueta trabalhando: quem trabalha à noite na janela — sentado
  // à mesa, com a lamparina acesa. O mesmo canvas e a mesma cor escura
  // das outras silhuetas, a outra pose: a cabeça mais baixa, o tronco
  // inclinado para a frente e a mesa cortando o quadro na horizontal.
  // A lamparina é o único ponto quente (#ffcf8a, a cor do brilho da
  // janela) — é ela que diz "alguém trabalhando até tarde", sem texto.
  // A textura só vai para o sprite do acordado das casas noturnas; o
  // resto do bairro continua com a silhueta em pé.
  function criarTexturaSilhuetaTrabalhando() {
    const cv = document.createElement('canvas'); cv.width = 96; cv.height = 160;
    const g = cv.getContext('2d');
    g.fillStyle = JANELA_ROTINA.cor;
    // cabeça, mais baixa que a do acordado em pé (sentado)
    g.beginPath(); g.arc(44, 46, 16, 0, Math.PI * 2); g.fill();
    // ombros inclinados para a frente, como quem lê ou escreve
    g.beginPath(); g.ellipse(46, 84, 24, 16, 0.25, 0, Math.PI * 2); g.fill();
    // tronco até a mesa
    g.beginPath();
    g.moveTo(24, 92); g.lineTo(68, 92); g.lineTo(68, 118); g.lineTo(24, 118);
    g.closePath(); g.fill();
    // a mesa: tábua horizontal cortando o quadro
    g.fillRect(10, 118, 76, 8);
    // o corpo some atrás da mesa — só um pedaço do colo abaixo dela
    g.fillRect(26, 126, 40, 34);
    // a lamparina: pontinho quente sobre a mesa, com brilho leve
    g.fillStyle = '#ffcf8a';
    g.beginPath(); g.arc(72, 108, 5, 0, Math.PI * 2); g.fill();
    g.shadowColor = '#ffcf8a'; g.shadowBlur = 8;
    g.beginPath(); g.arc(72, 108, 3, 0, Math.PI * 2); g.fill();
    return new THREE.CanvasTexture(cv);
  }
  // 🪟 Silhueta dormindo: quem já recebeu o sonho e dorme — cabeça no
  // travesseiro à esquerda e corpo deitado sob o cobertor, na metade
  // de baixo da janela. O mesmo canvas, a mesma cor, a outra pose:
  // a rotina se lê na forma, sem texto.
  function criarTexturaSilhuetaDormindo() {
    const cv = document.createElement('canvas'); cv.width = 160; cv.height = 72;
    const g = cv.getContext('2d');
    g.fillStyle = JANELA_ROTINA.cor;
    // travesseiro: retângulo claro do cobertor não — o travesseiro é
    // parte da silhueta: um retângulo baixo sob a cabeça
    g.fillRect(8, 44, 34, 14);
    // cabeça deitada, encostada no travesseiro
    g.beginPath(); g.arc(32, 38, 13, 0, Math.PI * 2); g.fill();
    // corpo deitado: retângulo comprido com uma corcunda suave (o
    // cobertor) no meio — o arco de cima é a respiração do sono
    g.beginPath();
    g.moveTo(44, 58); g.lineTo(44, 40);
    g.quadraticCurveTo(90, 26, 138, 40); g.lineTo(152, 40);
    g.lineTo(152, 58); g.closePath(); g.fill();
    return new THREE.CanvasTexture(cv);
  }
  // 🪟 O "Z" do sono: a letra em azul-claro suave (a cor vem de
  // JANELA_ROTINA), com brilho leve — sobe da janela da casa dormindo
  // e some no ar, como o ronco desenhado dos gibis. Só uma letra:
  // o sono não precisa de palavra.
  function criarTexturaZ() {
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 64;
    const g = cv.getContext('2d');
    g.fillStyle = JANELA_ROTINA.corZ;
    g.font = 'bold 46px system-ui, Arial';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.shadowColor = JANELA_ROTINA.corZ; g.shadowBlur = 10;
    g.fillText('Z', 32, 32);
    return new THREE.CanvasTexture(cv);
  }
  // 🕵️ Balão de desejo do dia: um balãozinho branco de pensamento com
  // o estado do morador e o sonho que ele quer (😊 🌊) — desenhado num
  // canvas, como o "?" do farejo. O balão é a investigação de longe: o
  // jogador voa pelo bairro, lê os balões no céu e sabe o que cada casa
  // quer hoje à noite — de perto, a descoberta registra o desejo. O
  // balão nasce opaco por cima (renderOrder 10, como os rótulos) para
  // não sumir lavado dentro de nuvem nenhuma — de dia não há névoa,
  // mas a regra é a mesma dos rótulos: o que informa, desenha por último.
  function criarTexturaBalao(emocaoEmoji, sonhoEmoji) {
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128;
    const g = cv.getContext('2d');
    // o balão: retângulo arredondado branco, quase opaco, com borda
    // suave — de dia, contra o céu azul, o branco lê de longe
    g.fillStyle = 'rgba(255, 252, 240, 0.95)';
    g.strokeStyle = 'rgba(90, 70, 40, 0.45)'; g.lineWidth = 4;
    const rx = 8, ry = 8, rw = 240, rh = 96;
    g.beginPath();
    g.moveTo(rx + 20, ry); g.lineTo(rx + rw - 20, ry); g.quadraticCurveTo(rx + rw, ry, rx + rw, ry + 20);
    g.lineTo(rx + rw, ry + rh - 20); g.quadraticCurveTo(rx + rw, ry + rh, rx + rw - 20, ry + rh);
    g.lineTo(rx + 20, ry + rh); g.quadraticCurveTo(rx, ry + rh, rx, ry + rh - 20);
    g.lineTo(rx, ry + 20); g.quadraticCurveTo(rx, ry, rx + 20, ry);
    g.fill(); g.stroke();
    // a rabinha do pensamento: dois círculos descendo para o morador
    g.beginPath(); g.arc(52, 112, 9, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(38, 122, 5, 0, Math.PI * 2); g.fill();
    g.font = '64px system-ui, Arial';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(emocaoEmoji, 72, 58);
    g.fillText(sonhoEmoji, 176, 58);
    return new THREE.CanvasTexture(cv);
  }
  // 🔦 Brilho branco (mesmo desenho do halo, sem cor): o sprite da luz
  // do sonho usa esta textura e ganha a cor do sonho no material — com
  // o halo dourado da lua, um sonho azul viraria verde-musgo.
  function criarTexturaBrilho() {
    const cv = document.createElement('canvas'); cv.width = 128; cv.height = 128;
    const g = cv.getContext('2d');
    const grad = g.createRadialGradient(64, 64, 4, 64, 64, 64);
    grad.addColorStop(0, 'rgba(255,255,255,0.9)');
    grad.addColorStop(0.4, 'rgba(255,255,255,0.35)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(cv);
  }
  // 🛣️ Textura da grama: verde-escuro com manchas e pintinhas — o chão
  // deixa de ser um plano liso. Desenhada num canvas, sem arquivo
  // externo (o jogo continua offline). O sorteio é por textura: cada
  // textura é única, mas o padrão se repete no chão inteiro.
  function criarTexturaGrama() {
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256;
    const g = cv.getContext('2d');
    g.fillStyle = '#1d3320'; g.fillRect(0, 0, 256, 256);
    // manchas mais escuras e mais claras (grama pisada, sombra de árvore)
    for (let i = 0; i < 14; i++) {
      const x = Math.random() * 256, y = Math.random() * 256, r = 18 + Math.random() * 42;
      const grad = g.createRadialGradient(x, y, r * 0.2, x, y, r);
      const escura = Math.random() < 0.5;
      grad.addColorStop(0, escura ? 'rgba(12,24,14,0.35)' : 'rgba(44,74,48,0.30)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = grad;
      g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    }
    // pintinhas: grama mais clara e mais escura, para o chão não parecer plástico
    const tons = ['#24402a', '#16281a', '#2c4a30', '#1a2e1e'];
    for (let i = 0; i < 500; i++) {
      g.fillStyle = tons[Math.floor(Math.random() * tons.length)];
      g.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
    }
    const tex = new THREE.CanvasTexture(cv);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(6, 4);
    return tex;
  }
  // 🛣️ Textura do asfalto: cinza-azulado com grão, remendos mais
  // escuros e rachaduras finas — a rua ganha leitura de rua de verdade.
  // repX/repY = repetições da textura no plano (cada rua tem a sua, para
  // o grão não esticar: a principal é comprida, a transversal é estreita).
  function criarTexturaAsfalto(repX, repY) {
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256;
    const g = cv.getContext('2d');
    g.fillStyle = '#232733'; g.fillRect(0, 0, 256, 256);
    const tons = ['#2a2f3d', '#1c2029', '#262b38', '#20242f'];
    for (let i = 0; i < 500; i++) {
      g.fillStyle = tons[Math.floor(Math.random() * tons.length)];
      g.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
    }
    // remendos escuros (asfalto refeito) e rachaduras finas
    for (let i = 0; i < 6; i++) {
      const x = Math.random() * 256, y = Math.random() * 256, r = 14 + Math.random() * 26;
      const grad = g.createRadialGradient(x, y, r * 0.2, x, y, r);
      grad.addColorStop(0, 'rgba(14,17,24,0.4)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = grad;
      g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    }
    g.strokeStyle = 'rgba(10,12,18,0.55)'; g.lineWidth = 1;
    for (let i = 0; i < 7; i++) {
      let x = Math.random() * 256, y = Math.random() * 256;
      g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 4; k++) { x += (Math.random() - 0.5) * 40; y += (Math.random() - 0.5) * 40; g.lineTo(x, y); }
      g.stroke();
    }
    const tex = new THREE.CanvasTexture(cv);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repX, repY);
    return tex;
  }

  // 🌌 Céu: aplica as cores do modo atual (noite comum ou lua cheia) ao
  // domo; kAmanhecer 0 = noite, 1 = alvorada — interpola cada parada do
  // gradiente e a cor da névoa (que segue o horizonte).
  function aplicarCeuModo() {
    if (!ceuCores) return;
    // 🌕 a Lua Vermelha pinta o céu por cima da lua cheia: a lua de
    // sangue manda mais que a lua cheia (as duas podem coincidir na
    // Noite 4) — o vermelho é o modo da noite enquanto o evento dura.
    // ☀️ no dia o modo é o dia: o céu diurno manda mais que a lua
    // cheia e a vermelha (as duas são da noite — no dia não há evento).
    // 🌑 a Noite sem Lua escurece o céu por cima da lua cheia: sem lua
    // no céu, o modo escuro manda mais que a lua cheia (as duas podem
    // coincidir na Noite 4) — o escuro é o modo da noite enquanto o
    // evento dura. Os dois eventos nunca estão ativos juntos (uma noite
    // sorteia um só), então a ordem entre eles não importa.
    const modo = emDia ? VISUAL.ceu.dia : eventoAtivo === 'semLua' ? VISUAL.ceu.semLua : eventoAtivo === 'luaVermelha' ? VISUAL.ceu.luaVermelha : luaCheia ? VISUAL.ceu.luaCheia : VISUAL.ceu.normal;
    ceuCores.topo.setHex(modo.topo);
    ceuCores.meio.setHex(modo.meio);
    ceuCores.horizonte.setHex(modo.horizonte);
  }
  function atualizarCeu(kAmanhecer) {
    if (!ceuUniformes || !ceuCores) return;
    const alv = VISUAL.ceu.alvorada;
    ceuUniformes.corTopo.value.copy(ceuCores.topo).lerp(tmpCorCeu.setHex(alv.topo), kAmanhecer);
    ceuUniformes.corMeio.value.copy(ceuCores.meio).lerp(tmpCorCeu.setHex(alv.meio), kAmanhecer);
    ceuUniformes.corHorizonte.value.copy(ceuCores.horizonte).lerp(tmpCorCeu.setHex(alv.horizonte), kAmanhecer);
    // ⚡ o clarão do trovão levanta o céu para o azul-claro — mais no
    // horizonte (onde o relâmpago cai, longe) e menos no zênite. Como o
    // atualizarCeu recopia as cores base a cada chamada, o clarão nunca
    // acumula de um frame para o outro; a névoa segue o horizonte e
    // clareia junto (a linha abaixo copia o horizonte para a névoa).
    if (trovaoNivel > 0) {
      ceuUniformes.corHorizonte.value.lerp(tmpCorCeu.setHex(TROVAO.corClarao), trovaoNivel * TROVAO.horizonte);
      ceuUniformes.corMeio.value.lerp(tmpCorCeu.setHex(TROVAO.corClarao), trovaoNivel * TROVAO.meio);
      ceuUniformes.corTopo.value.lerp(tmpCorCeu.setHex(TROVAO.corClarao), trovaoNivel * TROVAO.topo);
    }
    scene.fog.color.copy(ceuUniformes.corHorizonte.value);
  }
  // 🌇 Pinta o domo interpolando duas paletas de céu (topo/meio/
  // horizonte) — o entardecer é dia → entardecer → noite, e nenhuma
  // das três paradas é a base do aplicarCeuModo, então o atualizarCeu
  // (base → alvorada) não serve aqui. A névoa segue o horizonte, como
  // no atualizarCeu.
  function pintarCeuPaletas(palA, palB, t) {
    if (!ceuUniformes) return;
    ceuUniformes.corTopo.value.setHex(palA.topo).lerp(tmpCorCeu.setHex(palB.topo), t);
    ceuUniformes.corMeio.value.setHex(palA.meio).lerp(tmpCorCeu.setHex(palB.meio), t);
    ceuUniformes.corHorizonte.value.setHex(palA.horizonte).lerp(tmpCorCeu.setHex(palB.horizonte), t);
    scene.fog.color.copy(ceuUniformes.corHorizonte.value);
  }

  // 🌕 Lua que atravessa o céu: a lua nasce no leste, sobe até o meio
  // da noite e se põe no oeste — o céu vira o relógio da noite. O
  // progresso p é 1 − tempoRestante/cfg.tempo, o mesmo do relógio do
  // HUD: p=0 nascendo (leste, baixa), p=0,5 no alto do céu, p=1 se
  // pondo (oeste, baixa). O halo viaja junto (copia a posição); a
  // escala e a cor são da lua cheia e da lua vermelha e não mudam aqui.
  // Congela na pausa, no modo foto e na festa porque só anda no ramo
  // do voo; no menu a lua fica na posição de criação. Na Infinita cada
  // onda é um relógio novo e a lua recomeça o arco junto com ele — como
  // o "2:00" do HUD, que também recomeça a cada onda.
  function atualizarLua(p) {
    if (!luaMesh || !luaHalo) return;
    luaProgresso = Math.min(1, Math.max(0, p));
    const a = VISUAL.lua.arco;
    const ang = Math.PI * luaProgresso;
    luaMesh.position.set(a.x * Math.cos(ang), a.yBase + (a.yTopo - a.yBase) * Math.sin(ang), a.z);
    luaHalo.position.copy(luaMesh.position);
  }

  // ================= TELA DE CARREGAMENTO REAL =================
  // Missão 02, Fase F (2026-12-07): o boot era síncrono — a página
  // congelava na abertura enquanto o motor e o bairro eram construídos,
  // sem tela, sem barra, sem feedback. Agora o boot é fatiado em etapas
  // e cede o quadro entre elas (ceder), para a barra avançar de verdade
  // a cada recurso que fica pronto — não é animação falsa. O estado fica
  // guardado aqui para o teste de fumaça esperar o boot terminar.
  let carregPct = 0, carregRotulo = 'Acendendo as estrelas…';
  const carregPassos = [];
  let bootPronto = false;
  // O display do menu no instante em que o boot termina (o teste só lê
  // o menu depois de clicar em JOGAR, quando ele já sumiu de novo).
  let menuAoFim = '';
  // Cede um quadro ao navegador (o requestAnimationFrame só resolve
  // depois que a pintura da barra aconteceu) — no teste de fumaça o
  // rAF é uma fila que o rodarFrames() drena.
  const ceder = () => new Promise(res => requestAnimationFrame(() => res()));
  function passoCarregamento(pct, rotulo) {
    carregPct = pct; carregRotulo = rotulo;
    carregPassos.push({ pct, rotulo });
    const fill = document.getElementById('carreg-fill');
    if (fill) fill.style.width = pct + '%';
    const rot = document.getElementById('carreg-rotulo');
    if (rot) rot.textContent = rotulo;
    const pc = document.getElementById('carreg-pct');
    if (pc) pc.textContent = pct + '%';
  }

  async function criarCena(aoPasso) {
    // 🌙 O passo é o passoCarregamento do boot (com guarda, para a cena
    // continuar construível sem ele): cada fase avisa a barra ANTES de
    // ceder o quadro, para a pintura da etapa anterior acontecer antes
    // do trabalho pesado da próxima.
    const passo = aoPasso || (() => {});
    const cont = document.getElementById('gl');
    passo(12, 'Ligando o motor 3D…');
    await ceder();
    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(cont.clientWidth, cont.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    // 🌌 Tone mapping cinematográfico: o ACES comprime os brilhos sem
    // estourar o branco e dá contraste de filme à noite. Sem
    // outputEncoding sRGB: no r128 não há ColorManagement e o sRGBEncoding
    // lavaria todas as cores hex do jogo (escolhidas à mão no espaço sRGB).
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = VISUAL.exposicao;
    cont.appendChild(renderer.domElement);

    scene = new THREE.Scene();
    ceuCorNoite = new THREE.Color(VISUAL.ceu.normal.topo);
    ceuCorAlvorada = new THREE.Color(VISUAL.ceu.alvorada.horizonte);
    // 🌌 Céu em gradiente: domo gigante com shader de 3 paradas (zênite
    // índigo → azul-petróleo → brilho quente no horizonte), em vez de cor
    // sólida. O ShaderMaterial não passa por tone mapping, então as cores
    // saem exatamente como escritas — previsível no celular e no teste.
    ceuCores = {
      topo: new THREE.Color(VISUAL.ceu.normal.topo),
      meio: new THREE.Color(VISUAL.ceu.normal.meio),
      horizonte: new THREE.Color(VISUAL.ceu.normal.horizonte),
    };
    ceuUniformes = {
      corTopo: { value: ceuCores.topo.clone() },
      corMeio: { value: ceuCores.meio.clone() },
      corHorizonte: { value: ceuCores.horizonte.clone() },
    };
    ceuDom = new THREE.Mesh(
      new THREE.SphereGeometry(190, 24, 16),
      new THREE.ShaderMaterial({
        side: THREE.BackSide, depthWrite: false, fog: false,
        uniforms: ceuUniformes,
        vertexShader: 'varying vec3 vPos; void main() { vPos = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: 'varying vec3 vPos; uniform vec3 corTopo; uniform vec3 corMeio; uniform vec3 corHorizonte;'
          + ' void main() { float h = normalize(vPos).y;'
          + ' vec3 c = h > 0.25 ? mix(corMeio, corTopo, smoothstep(0.25, 0.8, h))'
          + ' : mix(corHorizonte, corMeio, smoothstep(-0.05, 0.25, h));'
          + ' gl_FragColor = vec4(c, 1.0); }',
      }));
    ceuDom.userData.ceu = true;
    scene.add(ceuDom);
    scene.background = null; // o domo cobre toda a vista
    scene.fog = new THREE.Fog(VISUAL.ceu.normal.horizonte, 55, 150);

    camera = new THREE.PerspectiveCamera(58, cont.clientWidth / cont.clientHeight, 0.1, 400);
    camera.position.set(-40, 14, 26);

    luzAmb = new THREE.HemisphereLight(0x8fb7ff, 0x1a1430, VISUAL.luzAmbiente);
    scene.add(luzAmb);
    luzLua = new THREE.DirectionalLight(0xbdd7ff, LUZ_LUA_BASE);
    luzLua.position.set(40, 60, -30);
    luzLua.castShadow = !!(save && save.config.sombras);
    luzLua.shadow.mapSize.set(1024, 1024);
    luzLua.shadow.camera.left = -70; luzLua.shadow.camera.right = 70;
    luzLua.shadow.camera.top = 70; luzLua.shadow.camera.bottom = -70;
    scene.add(luzLua);
    const luzQuente = new THREE.PointLight(0xffb45c, 0.7, 60);
    luzQuente.position.set(0, 8, 0); scene.add(luzQuente);

    passo(25, 'Acendendo as estrelas…');
    await ceder();
    // 🌌 estrelas em 2 camadas que cintilam fora de fase — o céu parece
    // vivo sem custar nada (2 draw calls, sem textura): as miúdas e as
    // maiores. O loop anima a opacidade de cada camada (ver loop()).
    function criarCamadaEstrelas(qtd, tamanho, opacidade) {
      const pos = new Float32Array(qtd * 3);
      for (let i = 0; i < qtd; i++) {
        pos[i * 3] = (Math.random() - 0.5) * 320;
        pos[i * 3 + 1] = 45 + Math.random() * 90;
        pos[i * 3 + 2] = (Math.random() - 0.5) * 320;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const m = new THREE.PointsMaterial({ color: 0xffffff, size: tamanho, sizeAttenuation: true, transparent: true, opacity: opacidade });
      const pts = new THREE.Points(geo, m);
      pts.userData.estrela = true;
      scene.add(pts);
      return m;
    }
    estrelasMatA = criarCamadaEstrelas(VISUAL.estrelas.camadaA, 0.6, 0.75);
    estrelasMatB = criarCamadaEstrelas(VISUAL.estrelas.camadaB, 1.15, 0.9);
    // 🌌 lua com crateras suaves (textura de canvas) e halo de verdade —
    // um sprite com gradiente radial, não uma esfera sólida: o brilho some
    // devagar no céu. (luaMesh/luaHalo ficam guardados: na lua cheia a lua
    // cresce e brilha mais — aplicarLuaCheia escala os dois.)
    luaMesh = new THREE.Mesh(new THREE.SphereGeometry(VISUAL.lua.raio, 24, 24),
      new THREE.MeshBasicMaterial({ map: criarTexturaLua() }));
    luaMesh.position.set(95, 62, -110); scene.add(luaMesh);
    luaHalo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: criarTexturaHalo(), color: 0xf7e8a0, transparent: true,
      opacity: VISUAL.lua.opacidadeHalo, blending: THREE.AdditiveBlending, depthWrite: false,
    }));
    luaHalo.scale.set(VISUAL.lua.halo, VISUAL.lua.halo, 1);
    luaHalo.position.copy(luaMesh.position); scene.add(luaHalo);
    // ☀️ O sol do dia (Fase 1, fatia 1, 2026-12-08): um sprite aditivo
    // com o mesmo gradiente radial do halo da lua — 0 meshes novas (o
    // sprite não é malha) — escondido à noite, aceso no dia. A posição
    // é alta e fixa: o dia não tem relógio, então o sol não atravessa
    // o céu — ele só está lá, iluminando a manhã.
    solMesh = new THREE.Sprite(new THREE.SpriteMaterial({
      map: criarTexturaHalo(), color: DIA.solCor, transparent: true,
      opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false,
    }));
    solMesh.scale.set(DIA.solTamanho, DIA.solTamanho, 1);
    solMesh.position.set(DIA.solPos.x, DIA.solPos.y, DIA.solPos.z);
    solMesh.visible = false;
    scene.add(solMesh);

    // 🐦 Pássaros do dia (Fase 5, fatia 2, 2026-12-08): o bando nasce
    // aqui, escondido — só o dia o mostra. Cada ave é um sprite com o
    // seu material (a troca de asa é por ave) e um desvio fixo da
    // formação (dx atrás do líder, dy/dz ao lado): o líder manda a
    // travessia e as aves seguem juntas, sem se espalhar. A escala é
    // achatada em y (a textura é 128×64) e a opacidade nasce em 0 — o
    // fade das bordas é quem acende e apaga cada ave na travessia.
    criarPassarosDia();

    // nuvens decorativas: as esferas de cada nuvem são fundidas numa só
    // malha (mesmo material, mesmo lugar, mesmo achatamento) — o grupo
    // continua se mexendo inteiro no loop, como antes; só o número de
    // malhas cai (~37 esferas viram 9 malhas, uma por nuvem).
    // 🔤 Prioridade de leitura (LEITURA em sonhos.js): a nuvem
    // decorativa é translúcida e NÃO escreve profundidade — sem isso
    // ela deixava uma parede de profundidade no céu e descartava o
    // rótulo e o anel mesmo desenhados depois dela (achado do 4º teste
    // real, 2026-12-08). O teste de profundidade contra a casa continua
    // valendo: a nuvem atrás da casa segue escondida por ela.
    matNuvem = new THREE.MeshLambertMaterial({ color: DIA.nuvens.noite.cor, transparent: true, opacity: DIA.nuvens.noite.opacidade, depthWrite: false });
    for (let i = 0; i < 9; i++) {
      const grp = new THREE.Group();
      const qtd = 3 + Math.floor(Math.random() * 3);
      const pecasNuvem = [];
      for (let j = 0; j < qtd; j++) {
        // a esfera era achatada (scale.y 0,45) e posicionada dentro do
        // grupo: a matriz junta os dois (escala e depois translação)
        const mNuvem = new THREE.Matrix4().makeScale(1, 0.45, 1);
        mNuvem.setPosition(j * 3 - qtd * 1.4, Math.random() * 0.8, Math.random() * 1.6);
        pecasNuvem.push({ geo: new THREE.SphereGeometry(2.4 + Math.random() * 2.2, 12, 12), matriz: mNuvem });
      }
      const nuvemMesh = new THREE.Mesh(fundirGeometrias(pecasNuvem), matNuvem);
      nuvemMesh.userData.fundido = 'nuvem';
      grp.add(nuvemMesh);
      grp.position.set((Math.random() - 0.5) * 150, 26 + Math.random() * 12, (Math.random() - 0.5) * 130);
      grp.userData.vel = 0.4 + Math.random() * 0.5;
      nuvens.push(grp); scene.add(grp);
    }

    passo(45, 'Construindo as ruas…');
    await ceder();
    // 🛣️ chão e ruas com vida: grama e asfalto com textura procedural
    // (canvas, sem arquivo externo) — o chão deixa de ser um plano liso.
    // ruaMat e ruaMat2 ficam guardadas: na chuva o asfalto fica molhado
    // e brilhante (as duas ruas mudam juntas, ver configurarChuva).
    chaoMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: criarTexturaGrama(), roughness: 1 });
    const chao = new THREE.Mesh(new THREE.PlaneGeometry(150, 110), chaoMat);
    chao.rotation.x = -Math.PI / 2; chao.receiveShadow = true; scene.add(chao);
    ruaMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: criarTexturaAsfalto(10, 1), roughness: 1, metalness: 0.05 });
    const rua = new THREE.Mesh(new THREE.PlaneGeometry(150, 13), ruaMat);
    rua.rotation.x = -Math.PI / 2; rua.position.y = 0.02; rua.receiveShadow = true; scene.add(rua);
    ruaMat2 = new THREE.MeshStandardMaterial({ color: 0xffffff, map: criarTexturaAsfalto(1, 8), roughness: 1, metalness: 0.05 });
    const rua2 = new THREE.Mesh(new THREE.PlaneGeometry(11, 110), ruaMat2);
    rua2.rotation.x = -Math.PI / 2; rua2.position.y = 0.02; rua2.receiveShadow = true; scene.add(rua2);
    // faixas da rua: as 35 listras (17 da principal + 12 da transversal
    // + 6 da faixa de pedestres) partilham o mesmo material e nunca se
    // mexem — fundidas numa só malha, nas mesmas posições de antes
    const faixaMat = new THREE.MeshBasicMaterial({ color: 0xd8d8c8 });
    const pecasFaixa = [];
    const matrizFaixa = (x, z) => new THREE.Matrix4().makeRotationX(-Math.PI / 2).setPosition(x, 0.04, z);
    for (let x = -70; x <= 70; x += 8) {
      if (x === 0) continue; // o cruzamento é da faixa de pedestres
      pecasFaixa.push({ geo: new THREE.PlaneGeometry(4, 0.5), matriz: matrizFaixa(x, 0) });
    }
    // 🛣️ a rua transversal ganha as faixas dela (antes só a principal tinha)
    for (let z = -48; z <= 48; z += 8) {
      if (z === 0) continue; // o cruzamento é da faixa de pedestres
      pecasFaixa.push({ geo: new THREE.PlaneGeometry(0.5, 4), matriz: matrizFaixa(0, z) });
    }
    // 🛣️ faixa de pedestres no cruzamento: 6 listras sobre a rua principal
    for (let i = 0; i < 6; i++) {
      pecasFaixa.push({ geo: new THREE.PlaneGeometry(0.9, 11), matriz: matrizFaixa(-4.5 + i * 1.8, 0) });
    }
    const faixasMesh = new THREE.Mesh(fundirGeometrias(pecasFaixa), faixaMat);
    faixasMesh.userData.fundido = 'faixas';
    scene.add(faixasMesh);
    // calçadas: as 6 lajes (2 da principal + 4 da transversal) partilham
    // a mesma cor e nunca se mexem — fundidas numa só malha, com a mesma
    // sombra recebida de antes (receiveShadow, sem castShadow)
    const calcadaMat = mat(0x3c4152);
    const pecasCalcada = [];
    [-8.2, 8.2].forEach(z => {
      pecasCalcada.push({ geo: new THREE.BoxGeometry(150, 0.24, 2.4), matriz: new THREE.Matrix4().makeTranslation(0, 0.12, z) });
    });
    // 🛣️ a rua transversal ganha as calçadas dela — em 4 trechos, para
    // não sobrepor as calçadas da rua principal no cruzamento (as
    // árvores crescem através delas, como numa rua de verdade)
    [-6.7, 6.7].forEach(x => {
      [[-55, -9.4], [9.4, 55]].forEach(([z0, z1]) => {
        pecasCalcada.push({ geo: new THREE.BoxGeometry(2.4, 0.24, z1 - z0), matriz: new THREE.Matrix4().makeTranslation(x, 0.12, (z0 + z1) / 2) });
      });
    });
    const calcadasMesh = new THREE.Mesh(fundirGeometrias(pecasCalcada), calcadaMat);
    calcadasMesh.receiveShadow = true;
    calcadasMesh.userData.fundido = 'calcadas';
    scene.add(calcadasMesh);

    passo(55, 'Plantando árvores e postes…');
    await ceder();
    criarPostesEArvores();
    passo(65, 'Erguendo a Agência…');
    await ceder();
    criarAgencia();
    criarLimiteVoo(); // 🌆 a borda luminosa do bairro nasce com a cena
    passo(78, 'Acendendo as janelas…');
    await ceder();
    criarCasas();
    construirColisores(); // 🧱 casas e árvores viram colisores do bairro
    passo(90, 'Chamando a chuva e o vento…');
    await ceder();
    criarChuva();
    criarVentoVisual();
    criarMeteorosStreaks(); // ☄️ os rastros da Chuva de Meteoros (só visíveis no evento)
    relogio = new THREE.Clock();
    addEventListener('resize', () => {
      const c2 = document.getElementById('gl');
      camera.aspect = c2.clientWidth / c2.clientHeight;
      // o FOV base depende da orientação — em retrato é mais aberto;
      // durante o voo o loop ajusta o FOV fino por velocidade
      camera.fov = fovBase();
      camera.updateProjectionMatrix();
      renderer.setSize(c2.clientWidth, c2.clientHeight);
    });
  }

  // ================= CHUVA =================
  // Pingos como traços (LineSegments) que caem numa caixa ao redor do jogador
  // e poças brilhantes no asfalto. Começa escondida; novaNoite() liga por noite.
  function criarChuva() {
    const QTD = 520;
    const pos = new Float32Array(QTD * 2 * 3);
    chuvaGotas = [];
    for (let i = 0; i < QTD; i++) {
      chuvaGotas.push({
        x: (Math.random() - 0.5) * 70,
        y: Math.random() * 26,
        z: (Math.random() - 0.5) * 50,
        v: 18 + Math.random() * 9, // velocidade de queda
      });
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    chuvaPts = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({
      color: 0xaac4e8, transparent: true, opacity: 0.5,
    }));
    chuvaPts.visible = false;
    chuvaPts.frustumCulled = false; // os pingos se movem com o jogador
    scene.add(chuvaPts);
    // poças: discos achatados e bem lisos, que refletem a luz da lua e dos postes
    const pocaMat = new THREE.MeshStandardMaterial({ color: 0x16283f, roughness: 0.08, metalness: 0.85 });
    [[-45, 0], [-20, 0], [10, 0], [38, 0], [58, 0], [0, -28], [0, 20]].forEach(([px, pz]) => {
      const p = new THREE.Mesh(new THREE.CircleGeometry(1, 20), pocaMat);
      p.rotation.x = -Math.PI / 2;
      p.position.set(px, 0.05, pz);
      p.scale.set(2.4 + Math.random() * 1.2, 1.3 + Math.random() * 0.6, 1);
      p.visible = false;
      scene.add(p); pocas.push(p);
    });
  }
  // Liga/desliga a chuva: pingos, poças, asfalto molhado, névoa mais perto e lua mais fraca.
  function configurarChuva(intensidade) {
    chuvaIntensidade = intensidade || 0;
    if (!chuvaPts) return;
    chuvaPts.visible = chuvaIntensidade > 0;
    pocas.forEach(p => p.visible = chuvaIntensidade > 0);
    if (ruaMat) {
      // 🛣️ a chuva molha as duas ruas juntas (a transversal tem o material próprio)
      [ruaMat, ruaMat2].forEach(m => {
        if (!m) return;
        m.roughness = chuvaIntensidade > 0 ? 0.25 : 1;
        m.metalness = chuvaIntensidade > 0 ? 0.45 : 0.05;
        m.needsUpdate = true;
      });
    }
    if (chuvaIntensidade > 0) {
      scene.fog.near = 40; scene.fog.far = 115;
    } else {
      scene.fog.near = 55; scene.fog.far = 150;
    }
    aplicarLuaCheia(); // a luz da lua respeita a chuva E a lua cheia
  }
  // Cai os pingos e recentra a caixa de chuva no jogador.
  function atualizarChuva(dt) {
    if (!chuvaPts || !chuvaPts.visible || !player) return;
    chuvaPts.position.set(player.position.x, 0, player.position.z);
    const arr = chuvaPts.geometry.attributes.position.array;
    for (let i = 0; i < chuvaGotas.length; i++) {
      const g = chuvaGotas[i];
      g.y -= g.v * dt;
      g.x -= (2 + ventoAtual.x * 0.6) * dt; // vento empurra os pingos de lado, deixando o traço inclinado
      g.z -= ventoAtual.z * 0.6 * dt;
      if (g.y < 0.2) { g.y = 24 + Math.random() * 3; g.x = (Math.random() - 0.5) * 70; g.z = (Math.random() - 0.5) * 50; }
      arr[i * 6] = g.x; arr[i * 6 + 1] = g.y; arr[i * 6 + 2] = g.z;
      arr[i * 6 + 3] = g.x - 0.18; arr[i * 6 + 4] = g.y + 0.85; arr[i * 6 + 5] = g.z;
    }
    chuvaPts.geometry.attributes.position.needsUpdate = true;
  }
  // 💧 Reflexos na rua molhada: um risco de luz quente no chão sob cada
  // poste, alongado ao longo da rua — o asfalto molhado "empresta" a luz
  // da lâmpada. O brilho é o mesmo radial da luz do sonho, esticado
  // (12u × 1,6u): no meio fica a poça de luz redonda e as pontas do
  // risco passam dela, como o reflexo comprido de uma lâmpada na rua
  // molhada. Sem luz nova, sem textura nova, 1 malha por poste.
  function criarReflexos() {
    // recriação (a função roda junto com criarPostesEArvores): tira os
    // riscos antigos antes, para não duplicar nada no chão
    reflexos.forEach(r => scene.remove(r.mesh));
    reflexos = [];
    const tex = criarTexturaBrilho();
    for (const p of postes3d) {
      // cada risco tem o material próprio: a opacidade é dele (o tremor
      // tem fase própria e o poste dele pode estar apagado) — sem ele,
      // apagar um poste apagaria todos os reflexos
      const matR = new THREE.MeshBasicMaterial({
        map: tex, color: REFLEXOS.cor, transparent: true, opacity: 0,
        blending: THREE.AdditiveBlending, depthWrite: false,
      });
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(REFLEXOS.comprimento, REFLEXOS.largura), matR);
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.set(p.x, REFLEXOS.altura, p.z);
      mesh.visible = false;
      mesh.userData.reflexoRua = true;
      scene.add(mesh);
      reflexos.push({ mesh, mat: matR, poste: p, fase: Math.random() * Math.PI * 2 });
    }
  }
  // Move os reflexos: a opacidade mira a chuva da noite × o nível do
  // poste (o reflexo morre junto com a lâmpada apagada e volta ao
  // reacender) e respira de leve, para o brilho não parecer pintado.
  // Só roda com o jogo em andamento — na pausa e no modo foto o reflexo
  // congela junto com o resto (o loop só chama com jogando).
  function atualizarReflexos(dt, agora) {
    if (!jogando) return;
    const t = agora / 1000;
    for (const r of reflexos) {
      const alvo = (chuvaIntensidade > 0 && r.poste.nivel > 0.02)
        ? REFLEXOS.opacidadeMax * chuvaIntensidade * r.poste.nivel
          * (1 + REFLEXOS.tremor * Math.sin(t * REFLEXOS.tremorVel + r.fase))
        : 0;
      r.mat.opacity += (alvo - r.mat.opacity) * Math.min(1, REFLEXOS.fade * dt);
      if (Math.abs(alvo - r.mat.opacity) < 0.005) r.mat.opacity = alvo;
      r.mesh.visible = r.mat.opacity > 0.005;
    }
  }
  // Esconde os reflexos na hora (menu, fim de noite, fim da corrida):
  // a rua seca do menu não reflete nada, sem esperar o fade.
  function esconderReflexos() {
    reflexos.forEach(r => { r.mat.opacity = 0; r.mesh.visible = false; });
  }

  // 🪟 Janelas que escurecem com o perigo: quando um Comedor está caçando,
  // as janelas acesas das casas perto dele escurecem — os moradores se
  // escondem e o bairro prende a respiração — e voltam quando a caçada
  // passa. A luz do bairro passa a ler o perigo sem texto e sem HUD: a
  // onda de escuridão mostra onde está a caçada, até fora da câmera.
  // Cada casa tem os próprios materiais de janela (criados em criarCasas),
  // então uma casa escurece sem apagar as outras; a casa do pedido atual
  // e a do morador acenando ficam acesas — a janela de entrega tem que
  // continuar legível — e a Agência nunca escurece (é o porto seguro).
  // 🏠 O bairro acorda com as entregas: a casa entregue fica com as
  // janelas mais quentes (BAIRRO_ACORDA.brilho) e a poça de luz do
  // jardim acende — o progresso da noite se lê no mundo, sem HUD. A
  // casa com pedido pendente não está acordada (a cadeia reabre a casa:
  // ela ganha um pedido novo e o brilho apaga até a entrega da cadeia).
  // O perigo vale por cima do acordar: a casa acordada também escurece
  // na caçada (janelas E poça) e volta ao brilho quente depois.
  // Só roda com o jogo em andamento (o loop só chama com jogando &&
  // !pausado), então congela na pausa e no modo foto; o Pó congela os
  // Comedores e a caçada acaba, então as janelas voltam sozinhas; a névoa
  // quebra a perseguição e também devolve a luz. Sem luz ou som
  // novo, nenhuma regra muda — só o brilho das janelas e 1 poça por casa.
  function atualizarJanelasPerigo(dt, agora) {
    if (!jogando) return;
    for (const c of casas3d) {
      if (!c.janelas) continue;
      // isenta: casa do pedido atual (janela de entrega legível) e casa
      // do morador acenando (o brilho do agradecimento não apaga)
      const isenta = (c.pedido && !c.entregue) || (moradorAtivo && moradorAtivo.casa === c);
      let perto = false;
      if (!isenta) {
        for (const com of comedores3d) {
          if (com.perseguindo && Math.hypot(com.grupo.position.x - c.x, com.grupo.position.z - c.z) <= JANELAS_PERIGO.raio) { perto = true; break; }
        }
      }
      const alvo = perto ? JANELAS_PERIGO.fator : 1;
      c.janelas.nivel += (alvo - c.janelas.nivel) * Math.min(1, JANELAS_PERIGO.fade * dt);
      if (Math.abs(alvo - c.janelas.nivel) < 0.01) c.janelas.nivel = alvo;
      // 🏠 o acordar segue c.entregue (o mesmo flag da entrega — a
      // cadeia o zera ao reabrir a casa, e a noite nova o zera em todas):
      // o brilho multiplica a emissiva e a poça acende junto, no mesmo
      // fade do perigo (~1s até o brilho cheio)
      const alvoAcordar = c.entregue ? 1 : 0;
      c.janelas.acordar += (alvoAcordar - c.janelas.acordar) * Math.min(1, BAIRRO_ACORDA.fade * dt);
      if (Math.abs(alvoAcordar - c.janelas.acordar) < 0.01) c.janelas.acordar = alvoAcordar;
      const fatorAcordar = 1 + (BAIRRO_ACORDA.brilho - 1) * c.janelas.acordar;
      c.janelas.acesa.emissiveIntensity = 1.1 * c.janelas.nivel * fatorAcordar;
      c.janelas.morna.emissiveIntensity = 0.45 * c.janelas.nivel * fatorAcordar;
      // a poça é a luz que transborda da casa acordada: acende com o
      // acordar e escurece junto com as janelas na caçada
      c.janelas.pocaMat.opacity = BAIRRO_ACORDA.pocaOp * c.janelas.acordar * c.janelas.nivel;
      c.janelas.poca.visible = c.janelas.pocaMat.opacity > 0.01;
    }
  }
  // Restaura todas as janelas na hora (menu, fim de noite, fim da corrida,
  // noite nova): o bairro do menu está todo aceso, sem esperar o fade —
  // e nenhuma casa está acordada (a noite nova começa do zero).
  function resetarJanelasPerigo() {
    for (const c of casas3d) {
      if (!c.janelas) continue;
      c.janelas.nivel = 1;
      c.janelas.acesa.emissiveIntensity = 1.1;
      c.janelas.morna.emissiveIntensity = 0.45;
      c.janelas.acordar = 0;
      c.janelas.pocaMat.opacity = 0;
      c.janelas.poca.visible = false;
    }
  }

  // ================= VENTO E VELOCIDADE VISÍVEIS =================
  // Traços de vento que correm para trás conforme a velocidade — o voo
  // rápido passa a PARECER rápido (antes só o FOV mudava). Segue o mesmo
  // padrão da chuva: um LineSegments só, com o grupo centrado no jogador
  // e um pool reciclado de traços (nada de alocar por frame, para não
  // pesar no celular). Os traços nascem sempre à frente do jogador e
  // correm para trás na direção contrária à velocidade — o ar passa por
  // ele, não o contrário. Abaixo de VENTO.velMin não há traço nenhum
  // (parado, o ar parece parado e a tela fica limpa); a opacidade e o
  // comprimento crescem com a velocidade, e o turbo deixa o vento no
  // máximo. Cor azul-clara e opacidade com teto baixo de propósito: o
  // vento é ar, não sonho — sutil, para não poluir a tela em paisagem.
  function criarVentoVisual() {
    const pos = new Float32Array(VENTO.qtd * 2 * 3);
    ventoTracos = [];
    for (let i = 0; i < VENTO.qtd; i++) ventoTracos.push(nascerTracoVento(true));
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    ventoPts = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({
      color: VENTO.cor, transparent: true, opacity: 0,
    }));
    ventoPts.visible = false;
    ventoPts.frustumCulled = false; // os traços se movem com o jogador
    scene.add(ventoPts);
  }
  // Um traço novo nasce à frente do jogador, numa caixa (frente/lado/
  // altura) — sempre de encontro a ele, para correr para trás. No boot
  // os traços já nascem espalhados pela caixa (primeiro = true), para o
  // vento não começar vazio; no voo, nascem só na borda da frente.
  function nascerTracoVento(espalhado) {
    const fx = Math.sin(rumo), fz = Math.cos(rumo);
    const d = espalhado
      ? (Math.random() * 1.4 - 0.4) * VENTO.frente // -10..26u à frente
      : VENTO.frente * (0.85 + Math.random() * 0.15); // 22..26u à frente
    const lat = (Math.random() - 0.5) * 2 * VENTO.lado;
    return {
      x: fx * d + (-fz) * lat,
      y: (Math.random() - 0.5) * 2 * VENTO.altura,
      z: fz * d + fx * lat,
    };
  }
  // Esconde o vento (pausa, modo foto, fim de noite, menu): o ar parado
  // não deixa traço congelado na tela — o próximo frame de voo mostra
  // de novo, se houver velocidade.
  function esconderVentoVisual() { if (ventoPts) ventoPts.visible = false; }
  // Move os traços contra a velocidade e escreve os dois vértices de
  // cada um (cabeça e cauda, ao longo da direção do voo). Só é chamada
  // dentro do bloco jogando && !pausado do loop — congela na pausa e
  // no modo foto, como o rastro e os Comedores.
  function atualizarVentoVisual(dt, rapidez) {
    if (!ventoPts || !player) return;
    // baixo desempenho (sombras desligadas — manual ou pela qualidade
    // automática): o vento some — é o botão de desempenho que já existe
    const ativo = sombrasEfetivas() && rapidez > VENTO.velMin;
    if (!ativo) { ventoPts.visible = false; ventoPts.material.opacity = 0; return; }
    ventoPts.visible = true;
    ventoPts.position.copy(player.position);
    // opacidade cresce com a velocidade (0 no mínimo, teto no turbo)
    const f = Math.min(1, (rapidez - VENTO.velMin) / (VENTO.velMax - VENTO.velMin));
    ventoPts.material.opacity = f * VENTO.opacidadeMax;
    // o traço estica com a velocidade — mais rápido, mais comprido
    const comp = 0.4 + f * VENTO.comprimento;
    const inv = 1 / rapidez; // rapidez > velMin aqui, nunca zero
    const dirX = vel.x * inv, dirY = vel.y * inv, dirZ = vel.z * inv;
    const fx = Math.sin(rumo), fz = Math.cos(rumo);
    const arr = ventoPts.geometry.attributes.position.array;
    for (let i = 0; i < ventoTracos.length; i++) {
      const tr = ventoTracos[i];
      // o ar passa pelo jogador: o traço corre no sentido contrário
      // à velocidade (para trás, em relação a ele)
      tr.x -= vel.x * dt; tr.y -= vel.y * dt; tr.z -= vel.z * dt;
      // ficou para trás ou saiu da caixa de lado: renasce à frente
      const proj = tr.x * fx + tr.z * fz;
      if (proj < -10 || Math.abs(tr.x) > 30 || Math.abs(tr.z) > 30 || Math.abs(tr.y) > 12) {
        const novo = nascerTracoVento(false);
        tr.x = novo.x; tr.y = novo.y; tr.z = novo.z;
      }
      // cabeça e cauda: a cauda fica para o lado do movimento (como o
      // pingo de chuva, que tem a cauda para cima, contra a queda)
      arr[i * 6] = tr.x; arr[i * 6 + 1] = tr.y; arr[i * 6 + 2] = tr.z;
      arr[i * 6 + 3] = tr.x + dirX * comp; arr[i * 6 + 4] = tr.y + dirY * comp; arr[i * 6 + 5] = tr.z + dirZ * comp;
    }
    ventoPts.geometry.attributes.position.needsUpdate = true;
  }
  // Gancho para o teste de fumaça (node teste-fumaca.js) verificar a chuva sem navegador.
  window.__jogoTeste = {
    configurarChuva,
    novaNoite,
    estadoChuva: () => chuvaPts ? {
      ativa: chuvaPts.visible,
      gotas: chuvaGotas.length,
      pocas: pocas.filter(p => p.visible).length,
      ruaRugosidade: ruaMat ? ruaMat.roughness : null,
    } : null,
    // 🌙 Tela de carregamento real: o boot fatiado registra cada passo
    // (porcentagem + rótulo) e avisa quando termina — o teste de fumaça
    // espera por ele antes de clicar em JOGAR.
    estadoCarregamento: () => ({ pronto: bootPronto, pct: carregPct, rotulo: carregRotulo, passos: carregPassos.slice(), menuAoFim }),
    // 📊 Desempenho: o estado do medidor de FPS + qualidade automática
    // (para o teste de fumaça provar os limiares sem depender do
    // relógio falso) — pixelRatio lido do renderer de verdade e a
    // sombra efetiva (o que a lua projeta de fato, não a configuração).
    estadoDesempenho: () => ({
      nivel: desempenho.nivel, fps: desempenho.fps, pior: desempenho.pior,
      quadros: desempenho.quadros, janelasBaixas: desempenho.janelasBaixas,
      janelasAltas: desempenho.janelasAltas, ultimoNivel: desempenho.ultimoNivel,
      auto: save ? save.config.qualidadeAuto : null,
      mostrarFps: save ? save.config.mostrarFps : null,
      tetoPixelRatio: (DESEMPENHO.niveis[desempenho.nivel] || {}).tetoPixelRatio,
      sombrasEfetivas: sombrasEfetivas(),
      pixelRatio: renderer && renderer.getPixelRatio ? renderer.getPixelRatio() : null,
      sombraLua: luzLua ? luzLua.castShadow : null,
      chip: (() => { const el = $('hud-fps'); return el ? { texto: el.textContent, visivel: el.style.display !== 'none' } : null; })(),
    }),
    // alimenta o medidor com n quadros sintéticos de intervaloMs cada:
    // o relógio sintético começa depois do aquecimento, para a decisão
    // valer desde o primeiro quadro alimentado — o teste prova a queda
    // (40ms = 25 FPS) e a recuperação (16ms ≈ 62 FPS) sem depender do
    // relógio falso, que avança 16ms por chamada de performance.now().
    alimentarDesempenho: (n, intervaloMs) => {
      if (!desempenho.tSintetico) desempenho.tSintetico = desempenho.inicio + DESEMPENHO.aquecimentoMs + 1000;
      for (let i = 0; i < n; i++) { desempenho.tSintetico += intervaloMs; registrarQuadro(desempenho.tSintetico, intervaloMs / 1000); }
      return null;
    },
    // volta a um nível conhecido (o teste começa cada cenário do zero
    // e restaura a qualidade total no fim — o nível é só da sessão).
    // Zera também a janela em curso, para cada cenário medir só os
    // quadros dele (sem a sobra da janela anterior misturar os FPS).
    definirQualidade: nivel => { aplicarQualidade(nivel); desempenho.fps = 0; desempenho.pior = 0; desempenho.ultimoNivel = -1; desempenho.quadros = 0; desempenho.acumMs = 0; return null; },
    // liga/desliga a qualidade automática (o teste de fumaça desliga
    // logo após o boot: o relógio falso faz o jogo "rodar" a ~21-31 FPS
    // nas seções pesadas e a automática degradaria sem motivo — o
    // relógio falso não é um aparelho de verdade; a seção do medidor
    // liga de novo para os cenários dela).
    definirQualidadeAuto: on => {
      save.config.qualidadeAuto = !!on; Save.save(save);
      if (!on) aplicarQualidade(0);
      else { desempenho.inicio = performance.now(); desempenho.fps = 0; desempenho.pior = 0; desempenho.quadros = 0; desempenho.acumMs = 0; }
      return null;
    },
    // estado da noite atual (para o teste verificar a Noite 4)
    estadoNoite: () => ({
      noite: noiteAtual,
      infinito: modoInfinito,
      onda: ondaInfinita,
      entregas: cfg ? cfg.entregas : 0,
      comedores: comedores3d.length,
      vento: Math.hypot(ventoAtual.x, ventoAtual.z),
      marcadores: casas3d.filter(c => c.marcador).length,
      casas: casas3d.length,
      jogadorX: player ? player.position.x : null,
      // ids dos sonhos pedidos nas casas (para o teste verificar o tipo novo)
      pedidos: casas3d.filter(c => c.pedido).map(c => c.pedido.id),
      // Lanterna Lunar: raio da luz do jogador e Comedores com sinal visível
      raioLuz: luzJogador ? luzJogador.distance : null,
      sinaisVisiveis: comedores3d.filter(c => c.sinal.visible).length,
      // sonho dourado raro: quantos marcadores dourados há no bairro e o tipo dele
      dourado: casas3d.filter(c => c.marcador && c.marcador.userData.dourado).length,
      douradoTipo: douradoId,
      // Entrega Relâmpago: quantos marcadores relâmpago há no bairro (no máximo 1)
      relampago: casas3d.filter(c => c.marcador && c.marcador.userData.relampago).length,
      // Noite de Lua Cheia: a noite atual é de lua cheia (Noite 4, ou onda múltipla de 4)
      luaCheia,
    }),
    // ☀️ O Dia (Fase 1, fatia 1, 2026-12-08): o estado do dia para o
    // teste — céu de dia (cores do domo), sol aceso, lua e estrelas
    // escondidas, sem Comedores nem marcadores, cronômetro parado, voo
    // livre funcionando, chip e barra do dia visíveis, save intacto.
    estadoDia: () => ({
      emDia,
      kCeu: kCeuAtual,
      ceu: ceuUniformes ? {
        topo: '#' + ceuUniformes.corTopo.value.getHexString(),
        meio: '#' + ceuUniformes.corMeio.value.getHexString(),
        horizonte: '#' + ceuUniformes.corHorizonte.value.getHexString(),
      } : null,
      solVisivel: solMesh ? solMesh.visible : null,
      // 🌅🌇 Amanhecer e entardecer (Fase 5, fatia 3): o sol com posição,
      // cor e escala (nasce laranja e grande no leste, se põe laranja e
      // grande no oeste) e o estado das duas transições — o nascer é
      // medido pelo nascerK0, o pôr-do-sol pelo entardecerK.
      sol: solMesh ? {
        x: solMesh.position.x, y: solMesh.position.y, z: solMesh.position.z,
        cor: '#' + solMesh.material.color.getHexString(),
        escala: solMesh.scale.x,
      } : null,
      nascerK0,
      entardecerAtivo,
      entardecerK,
      // ☁️ nuvens do dia: a cor e a opacidade do material único das
      // nuvens decorativas — brancas e opacas de dia, azul-pálidas e
      // translúcidas à noite (Fase 5, fatia 2)
      nuvens: matNuvem ? { cor: '#' + matNuvem.color.getHexString(), opacidade: matNuvem.opacity } : null,
      luaVisivel: luaMesh ? luaMesh.visible : null,
      haloVisivel: luaHalo ? luaHalo.visible : null,
      estrelasA: estrelasMatA ? estrelasMatA.opacity : null,
      estrelasB: estrelasMatB ? estrelasMatB.opacity : null,
      luzAmb: luzAmb ? luzAmb.intensity : null,
      luzLua: luzLua ? { intensidade: luzLua.intensity, cor: '#' + luzLua.color.getHexString(), x: luzLua.position.x, y: luzLua.position.y, z: luzLua.position.z } : null,
      comedores: comedores3d.length,
      marcadores: casas3d.filter(c => c.marcador).length,
      pedidos: casas3d.filter(c => c.pedido).length,
      tempoRestante,
      anelVisivel: anelZonaMesh ? anelZonaMesh.visible : null,
      setaVisivel: setaGuia ? setaGuia.visible : null,
      chipDia: (() => { const el = $('hud-dia'); return el ? { texto: el.textContent, visivel: el.style.display !== 'none' } : null; })(),
      barraDia: (() => { const el = $('dia-barra'); return el ? el.style.display : null; })(),
      botaoDia: (() => { const el = $('btn-fim-dia'); return el ? el.style.display : null; })(),
      tempoBar: (() => { const el = $('tempo-bar'); return el ? el.style.display : null; })(),
      btnEntregar: (() => { const el = $('btn-entregar'); return el ? el.style.display : null; })(),
      hudNoite: (() => { const el = $('hud-noite'); return el ? el.textContent : null; })(),
      jogando,
      saveNoite: save ? save.noite : null,
      saveMoedas: save ? save.moedas : null,
      // 🕵️ Desejos da manhã: a lista sorteada no dia (casa, tipo,
      // emoção, descoberto), a conta e o bônus — e os moradores do dia
      // com a posição no mundo, para o teste voar até eles
      desejos: desejosDia ? {
        noite: desejosDia.noite,
        total: desejosDia.lista.length,
        descobertos: desejosDia.lista.filter(d => d.descoberto).length,
        bonusPago: !!desejosDia.bonusPago,
        lista: desejosDia.lista.map(d => ({ casa: d.casa, tipo: d.tipo.id, emocao: d.emocao.id, descoberto: d.descoberto })),
      } : null,
      moradoresDia: moradoresDia.length,
      moradoresDiaPos: moradoresDia.map(m => ({ casa: m.casa, x: m.mundoX, z: m.mundoZ })),
      // 😴 Dorminhoco diurno: a casa, o tipo, se já entregou, o
      // marcador (placa) e a posição da janela — e a dica do ENTREGAR
      dorminhoco: dorminhocoDia ? {
        casa: dorminhocoDia.casa,
        tipo: dorminhocoDia.tipo.id,
        tipoNome: dorminhocoDia.tipo.nome,
        morador: (MORADORES[dorminhocoDia.casa] || MORADORES[0]).nome,
        entregue: !!dorminhocoDia.entregue,
        marcador: !!dorminhocoDia.marcador,
        placa: dorminhocoDia.marcador ? dorminhocoDia.marcador.userData.placa : null,
        janela: (() => { const c = casas3d[dorminhocoDia.casa]; return c ? { x: c.janelaPos.x, y: c.janelaPos.y, z: c.janelaPos.z, frente: c.frente } : null; })(),
      } : null,
      dicaEntregar: (() => { const el = $('dica-entregar'); return el ? { texto: el.textContent, visivel: el.style.display !== 'none' } : null; })(),
      // 🌅 Essências da manhã: o total do dia, quantas foram coletadas,
      // quantas ainda flutuam e onde estão — e o sonho preparado (se há)
      essencias: essenciasDia ? {
        total: Nivel.essenciasQuantidade(save),
        coletadas: essenciasDia.coletadas,
        ativas: essenciasDia.lista.length,
        pos: essenciasDia.lista.map(e => ({ x: e.grupo.position.x, y: e.grupo.position.y, z: e.grupo.position.z, baseY: e.nascY })),
      } : null,
      preparado: save.preparadoDia ? { tipo: save.preparadoDia.tipo, noite: save.preparadoDia.noite } : null,
      preparadoBonusNoite,
      oficinaDia: (() => { const el = $('tela-oficina'); return el ? { visivel: el.style.display !== 'none', preparacao: (document.getElementById('oficina-preparacao') || {}).innerHTML || '' } : null; })(),
      pausado,
    }),
    // 😴 voa até a janela do dorminhoco (2u à frente dela, dentro do
    // raio de entrega — só para o teste)
    voarAteDorminhoco: () => {
      if (!dorminhocoDia) return false;
      const c = casas3d[dorminhocoDia.casa];
      if (!c) return false;
      player.position.set(c.janelaPos.x, c.janelaPos.y, c.janelaPos.z + c.frente * 2);
      return true;
    },
    // 🌅 voa até a primeira essência do dia (em cima dela, dentro do
    // raio de coleta — só para o teste)
    voarAteEssenciaDia: () => {
      if (!essenciasDia || !essenciasDia.lista.length) return false;
      const e = essenciasDia.lista[0];
      player.position.set(e.grupo.position.x, e.grupo.position.y, e.grupo.position.z);
      return true;
    },
    prepararSonhoDia,
    // 🌅 força um preparado (tipo e noite) para o teste — sem passar
    // pelo dia (só para o teste)
    definirPreparadoDia: (tipo, noite) => { save.preparadoDia = tipo ? { tipo, noite } : null; Save.save(save); return save.preparadoDia; },
    voltarDia,
    iniciarDia,
    encerrarDia,
    // 🐦 pássaros do dia (Fase 5, fatia 2): o estado do bando para o
    // teste — quantos são visíveis, onde está o líder, a velocidade da
    // travessia, quantas batidas de asa já houve, a opacidade do líder
    // (o fade das bordas) e a posição de cada ave
    estadoPassarosDia: () => ({
      visiveis: passarosDia.filter(p => p.sprite.visible).length,
      quantidade: passarosDia.length,
      liderX: passarosLiderX,
      liderY: passarosLiderY,
      liderZ: passarosLiderZ,
      vel: passarosLiderVel,
      trocasAsa: passarosDiaTrocas,
      opacidade: passarosDia.length ? passarosDia[0].sprite.material.opacity : null,
      asaCima: passarosDia.length ? passarosDia[0].asaCima : null,
      pos: passarosDia.map(p => ({ x: p.sprite.position.x, y: p.sprite.position.y, z: p.sprite.position.z, visivel: p.sprite.visible })),
    }),
    // 🐦 põe o líder do bando num x para o teste (só para o teste) — o
    // fade e o teleporte das bordas se provam sem esperar a travessia
    moverPassarosDia: (x) => { passarosLiderX = x; return passarosLiderX; },
    // O censo de 2026-12-07 mostrou o problema: Noite 1 tem 721 no
    // total, mas a Noite 4 chega a 910–914 e a Infinita a 902 — os
    // sistemas da noite (correntes, anéis, névoas, fragmentos,
    // segredos, Comedores) somam ~190 malhas ao longo da campanha.
    estadoMeshes: () => {
      const contarGrupo = g => { let n = 0; if (g && g.traverse) g.traverse(o => { if (o.isMesh) n++; }); return n; };
      const contarLista = lista => lista.reduce((n, e) => n + contarGrupo(e && e.grupo ? e.grupo : e), 0);
      let total = 0, visiveis = 0;
      const fundidos = {};
      scene.traverse(o => {
        if (!o.isMesh) return;
        total++;
        if (o.userData.fundido) fundidos[o.userData.fundido] = (fundidos[o.userData.fundido] || 0) + 1;
        let vis = o.visible, p = o.parent;
        while (vis && p) { vis = p.visible; p = p.parent; }
        if (vis) visiveis++;
      });
      const porSistema = {
        casas: contarLista(casas3d),
        comedores: contarLista(comedores3d),
        correntes: contarLista(correntes3d),
        aneis: contarLista(aneis3d),
        fragmentos: contarLista(fragmentos3d),
        // 🌅 essências da manhã: 2 meshes cada (núcleo + halo), só no dia
        essencias: essenciasDia ? essenciasDia.lista.reduce((n, e) => n + contarGrupo(e.grupo), 0) : 0,
        segredos: contarLista(segredos3d),
        nevoas: contarLista(nevoas3d),
        nuvens: nuvens.reduce((n, g) => n + contarGrupo(g), 0),
        // postes: 1 malha fundida + 1 lâmpada e 1 poça por poste (as
        // duas têm material próprio, porque apagam uma a uma)
        postes: (fundidos.postes || 0) + postes3d.length * 2,
        // árvores: troncos e copas fundidos — 2 malhas no total
        arvores: (fundidos.troncos || 0) + (fundidos.copas || 0),
        faixas: fundidos.faixas || 0,
        calcadas: fundidos.calcadas || 0,
      };
      const contados = Object.values(porSistema).reduce((a, b) => a + b, 0);
      return { total, visiveis, ...porSistema, fundidos, outros: total - contados };
    },
    // Noite de Lua Cheia: estado da lua no céu, da luz e do chip no HUD
    // (só para o teste). escalaLua 1 = lua normal, 1.6 = lua cheia.
    estadoLuaCheia: () => ({
      ativa: luaCheia,
      escalaLua: luaMesh ? luaMesh.scale.x : null,
      luzLua: luzLua ? luzLua.intensity : null,
      ceu: ceuCorNoite ? '#' + ceuCorNoite.getHexString() : null,
      velPerseguicao, velPatrulha,
      hud: document.getElementById('hud-lua').style.display,
      luasCheias: save.estatisticas.luasCheias || 0,
      msg: document.getElementById('msg').textContent,
    }),
    // 🌌 Passe de luz e céu: estado do céu, da lua, das estrelas, das
    // janelas e das poças de luz (só para o teste).
    estadoCeu: () => ({
      toneMapping: renderer ? renderer.toneMapping : null,
      exposicao: renderer ? renderer.toneMappingExposure : null,
      fundoNulo: scene ? scene.background === null : null,
      domo: !!ceuDom,
      ceuTopo: ceuUniformes ? '#' + ceuUniformes.corTopo.value.getHexString() : null,
      ceuMeio: ceuUniformes ? '#' + ceuUniformes.corMeio.value.getHexString() : null,
      ceuHorizonte: ceuUniformes ? '#' + ceuUniformes.corHorizonte.value.getHexString() : null,
      // 🌑 Noite sem Lua: as cores BASE do modo (sem a alvorada, que
      // avança com a noite e desloca os uniforms) — o modo escuro e a
      // volta ao normal se provam aqui, sem o amanhecer no meio.
      ceuBaseTopo: ceuCores ? '#' + ceuCores.topo.getHexString() : null,
      ceuBaseMeio: ceuCores ? '#' + ceuCores.meio.getHexString() : null,
      ceuBaseHorizonte: ceuCores ? '#' + ceuCores.horizonte.getHexString() : null,
      nevoaCor: scene && scene.fog ? '#' + scene.fog.color.getHexString() : null,
      luaTextura: !!(luaMesh && luaMesh.material.map),
      haloEhSprite: luaHalo ? !!luaHalo.isSprite : null,
      haloAditivo: luaHalo ? luaHalo.material.blending === THREE.AdditiveBlending : null,
      // 🌕 Lua que atravessa o céu: posição da lua e do halo no arco e
      // o progresso da noite (0 = nascendo, 1 = se pondo).
      luaPos: luaMesh ? { x: luaMesh.position.x, y: luaMesh.position.y, z: luaMesh.position.z } : null,
      luaHaloPos: luaHalo ? { x: luaHalo.position.x, y: luaHalo.position.y, z: luaHalo.position.z } : null,
      luaProgresso,
      estrelasCamadas: [estrelasMatA, estrelasMatB].filter(Boolean).length,
      estrelaTamanhos: [estrelasMatA, estrelasMatB].filter(Boolean).map(m => m.size),
      opacidadeA: estrelasMatA ? estrelasMatA.opacity : null,
      opacidadeB: estrelasMatB ? estrelasMatB.opacity : null,
      janelas: { ...janelasContagem },
      pocasLuz,
      luzAmbiente: luzAmb ? luzAmb.intensity : null,
    }),
    // 🏠 Casas com identidade: arquétipo de cada casa (só para o teste) —
    // telhado, varanda, jardim e chaminé, filhos no grupo e morador presente.
    estadoCasas: () => casas3d.map((c, i) => ({
      i, telhado: c.arq.telhado, varanda: c.arq.varanda,
      jardim: c.arq.jardim, chamine: c.arq.chamine,
      filhos: c.grupo.children.length,
      morador: !!moradores3d[i],
      x: c.x, z: c.z,
      // 🌅 a janela de entrega (para o teste conferir as folgas de nascimento)
      janela: c.janelaPos ? { x: c.janelaPos.x, y: c.janelaPos.y, z: c.janelaPos.z } : null,
    })),
    // Lanterna Lunar: muda o nível comprado e aplica (só para o teste)
    definirLanterna: nv => { save.niveis.lanterna = nv; aplicarLanterna(); },
    // ⚖️ Afinação do teto por arrasto: muda o nível da Asa Veloz (só
    // para o teste medir o cruzeiro de cada nível sem passar pela loja)
    definirAsa: nv => { save.niveis.asa = nv; return save.niveis.asa; },
    // Bolha de Sonho: estado da bolha na noite atual (só para o teste)
    estadoBolha: () => ({
      nivel: save.niveis.bolha,
      restantes: bolhasRestantes,
      visivel: bolhaMesh ? bolhaMesh.visible : false,
      mochila: mochila.length,
      hud: document.getElementById('hud-bolha').style.display,
      hudTexto: document.getElementById('hud-bolha').textContent,
    }),
    // Bolha de Sonho: muda o nível comprado e recarrega as cargas da
    // noite (só para o teste)
    definirBolha: nv => { save.niveis.bolha = nv; aplicarBolha(); atualizarHUD(); },
    // Sonho dourado raro: força um pedido dourado na noite atual (só para
    // o teste). Limpa um dourado sorteado (pode estar numa casa fora do
    // alcance da mochila Nv.1) e escolhe a primeira casa com tipo único,
    // que é sempre uma das 3 primeiras com pedido — cabe na mochila ao
    // recarregar. Forçar de novo não duplica: limpa e escolhe a mesma casa.
    forcarDourado: () => {
      if (douradoCasa) {
        const antiga = douradoCasa;
        if (antiga.marcador) scene.remove(antiga.marcador);
        antiga.dourado = false;
        antiga.marcador = criarMarcador(antiga); // volta o marcador normal dela
        douradoCasa = null; douradoId = null;
      }
      const comPedido = casas3d.filter(c => c.pedido && !c.entregue);
      if (!comPedido.length) return null;
      const contagem = {};
      comPedido.forEach(c => contagem[c.pedido.id] = (contagem[c.pedido.id] || 0) + 1);
      const candidatas = comPedido.filter(c => contagem[c.pedido.id] === 1);
      const alvo = (candidatas.length ? candidatas : comPedido)[0];
      if (alvo.marcador) scene.remove(alvo.marcador);
      // um pedido nunca é dourado e relâmpago ao mesmo tempo: se o
      // sorteio da noite tinha marcado esta casa como relâmpago, limpa
      if (alvo.relampago) { alvo.relampago = false; limparRelampago(); }
      // nem dourado e especial ao mesmo tempo: o pedido especial sai
      // da casa (o sorteio da noite já evita isso; o gancho garante)
      if (alvo.especial) { alvo.especial = false; }
      alvo.dourado = true;
      douradoCasa = alvo; douradoId = alvo.pedido.id;
      alvo.marcador = criarMarcador(alvo);
      atualizarHUD(); // a mochila pode já estar carregada: o ★ tem que aparecer nela
      return alvo;
    },
    // Sonho dourado raro: limpa um dourado sorteado na noite atual (só
    // para o teste ter entregas normais determinísticas — o ganho de uma
    // entrega dourada é o triplo, e bagunçaria a conta do teste do popup)
    limparDourado: () => {
      if (!douradoCasa) return false;
      const antiga = douradoCasa;
      if (antiga.marcador) scene.remove(antiga.marcador);
      antiga.dourado = false;
      antiga.marcador = criarMarcador(antiga); // volta o marcador normal dela
      douradoCasa = null; douradoId = null;
      atualizarHUD();
      return true;
    },
    estadoDourado: () => {
      if (!douradoCasa) return { presente: false };
      const m = douradoCasa.marcador;
      return {
        presente: true,
        tipo: douradoId,
        marcador: !!m,
        // orbe dourado de verdade: cor ouro, brilho forte e faíscas orbitando
        orbeDourado: !!m && m.userData.dourado === true
          && m.userData.orbe.material.color.getHex() === 0xffd700
          && m.userData.orbe.material.emissiveIntensity >= 2,
        faiscas: !!m && !!m.userData.faiscas,
      };
    },
    // Entrega Relâmpago: força um pedido relâmpago na noite atual (só
    // para o teste). Limpa um relâmpago sorteado e escolhe a primeira
    // casa com pedido que não seja a dourada — nunca há dois relâmpagos
    // ao mesmo tempo, como no sorteio de verdade.
    forcarRelampago: () => {
      if (relampagoCasa) {
        const antiga = relampagoCasa;
        if (antiga.marcador) scene.remove(antiga.marcador);
        antiga.relampago = false;
        antiga.marcador = criarMarcador(antiga); // volta o marcador normal dela
        limparRelampago();
      }
      const comPedido = casas3d.filter(c => c.pedido && !c.entregue && !c.dourado);
      if (!comPedido.length) return null;
      const alvo = comPedido[0];
      if (alvo.marcador) scene.remove(alvo.marcador);
      // nem relâmpago e especial ao mesmo tempo: o pedido especial sai
      // da casa (o sorteio da noite já evita isso; o gancho garante)
      if (alvo.especial) { alvo.especial = false; }
      alvo.relampago = true;
      relampagoCasa = alvo; relampagoRestante = RELAMPAGO.tempo; relampagoUltimoTique = -1;
      alvo.marcador = criarMarcador(alvo);
      atualizarHUD();
      return alvo;
    },
    // Entrega Relâmpago: limpa um relâmpago sorteado na noite atual (só
    // para o teste ter entregas normais determinísticas — o bônus de +5 ⭐
    // bagunçaria a conta do teste do popup)
    limparRelampago: () => {
      if (!relampagoCasa) return false;
      const antiga = relampagoCasa;
      if (antiga.marcador) scene.remove(antiga.marcador);
      antiga.relampago = false;
      antiga.marcador = criarMarcador(antiga); // volta o marcador normal dela
      limparRelampago();
      atualizarHUD();
      return true;
    },
    estadoRelampago: () => {
      if (!relampagoCasa) return { presente: false };
      const m = relampagoCasa.marcador;
      return {
        presente: true,
        tipo: relampagoCasa.pedido.id,
        restante: relampagoRestante,
        restanteInteiro: Math.ceil(relampagoRestante),
        marcador: !!m,
        // marcador relâmpago de verdade: cor vermelho-laranja e placa com ⚡
        marcadorRelampago: !!m && m.userData.relampago === true
          && m.userData.orbe.material.color.getHex() === 0xff5e3a,
        hud: document.getElementById('hud-relampago').style.display,
        hudTexto: document.getElementById('hud-relampago').textContent,
      };
    },
    // Entrega Relâmpago: muda os segundos restantes do cronômetro (só
    // para o teste acelerar a expiração sem rodar milhares de frames)
    definirRelampagoRestante: s => { relampagoRestante = s; },
    // Pedidos Especiais dos Moradores: estado dos especiais da noite
    // atual (só para o teste) — quantos há, quem quer o quê e o chip.
    estadoEspeciais: () => ({
      quantidade: casas3d.filter(c => c.especial).length,
      restantes: casas3d.filter(c => c.especial && !c.entregue).length,
      lista: casas3d.filter(c => c.especial).map(c => ({
        morador: (MORADORES[casas3d.indexOf(c)] || {}).nome || null,
        curto: (MORADORES[casas3d.indexOf(c)] || {}).curto || null,
        tipo: c.pedido ? c.pedido.id : null,
        entregue: !!c.entregue,
        placa: c.marcador ? c.marcador.userData.placa : null,
        marcadorRosa: !!c.marcador && c.marcador.userData.especial === true
          && c.marcador.userData.orbe.material.color.getHex() === 0xff7ab8,
        // o especial nunca é dourado nem relâmpago ao mesmo tempo
        dourado: !!c.marcador && !!c.marcador.userData.dourado,
        relampago: !!c.marcador && !!c.marcador.userData.relampago,
      })),
      entreguesNoite: especiaisNoite,
      bonusNoite: especiaisBonusNoite,
      total: save.estatisticas.especiais || 0,
      hud: document.getElementById('hud-especial').style.display,
      hudTexto: document.getElementById('hud-especial').textContent,
    }),
    // Pedidos Especiais: força um pedido especial na noite atual (só
    // para o teste). Limpa os especiais sorteados e marca a primeira
    // casa com pedido que não seja dourada nem relâmpago — nunca há
    // dois especiais na mesma casa, como no sorteio de verdade.
    forcarEspecial: () => {
      casas3d.forEach(c => {
        if (c.especial) {
          if (c.marcador) scene.remove(c.marcador);
          c.especial = false;
          c.marcador = criarMarcador(c); // volta o marcador normal dela
        }
      });
      const comPedido = casas3d.filter(c => c.pedido && !c.entregue && !c.dourado && !c.relampago);
      if (!comPedido.length) return null;
      const alvo = comPedido[0];
      if (alvo.marcador) scene.remove(alvo.marcador);
      alvo.especial = true;
      alvo.marcador = criarMarcador(alvo);
      atualizarHUD();
      return alvo;
    },
    // Pedidos Especiais: limpa os especiais da noite atual (só para o
    // teste ter entregas normais determinísticas — o bônus de +8 ⭐
    // bagunçaria a conta de outros testes de ganho)
    limparEspecial: () => {
      let limpou = false;
      casas3d.forEach(c => {
        if (c.especial) {
          if (c.marcador) scene.remove(c.marcador);
          c.especial = false;
          c.marcador = criarMarcador(c);
          limpou = true;
        }
      });
      atualizarHUD();
      return limpou;
    },
    // 🔗 Entregas em cadeia: estado das cadeias da noite atual (só
    // para o teste) — quantas há, quem quer o quê e o sino.
    estadoCadeias: () => ({
      quantidade: casas3d.filter(c => c.cadeia).length,
      restantes: casas3d.filter(c => c.cadeia && !c.entregue).length,
      lista: casas3d.filter(c => c.cadeia).map(c => ({
        indice: casas3d.indexOf(c),
        morador: (MORADORES[casas3d.indexOf(c)] || {}).nome || null,
        curto: (MORADORES[casas3d.indexOf(c)] || {}).curto || null,
        tipo: c.pedido ? c.pedido.id : null,
        entregue: !!c.entregue,
        placa: c.marcador ? c.marcador.userData.placa : null,
        marcadorMenta: !!c.marcador && c.marcador.userData.cadeia === true
          && c.marcador.userData.orbe.material.color.getHex() === 0x8affd1,
        // a cadeia nunca é dourada, relâmpago nem especial ao mesmo tempo
        dourado: !!c.marcador && !!c.marcador.userData.dourado,
        relampago: !!c.marcador && !!c.marcador.userData.relampago,
        especial: !!c.marcador && !!c.marcador.userData.especial,
      })),
      entreguesNoite: cadeiasNoite,
      bonusNoite: cadeiasBonusNoite,
      total: save.estatisticas.cadeias || 0,
      som: Audio3.cadeiaSom(),
    }),
    // Teletransporta o jogador para a Agência (recarrega a mochila),
    // depois para a janela da casa da cadeia e entrega — devolve o
    // ganho, quantos pedidos restam na noite e quantas cadeias já
    // foram entregues no total.
    entregarCadeia: () => {
      const alvo = casas3d.find(c => c.cadeia && !c.entregue);
      if (!alvo || !jogando) return null;
      const antes = moedasNoite;
      const restantesAntes = pedidosRestantes;
      player.position.set(agenciaPos.x, 5, agenciaPos.z);
      tentarRecarregar();
      if (!mochila.includes(alvo.pedido.id)) return { ganho: null, motivo: 'sonho da cadeia não entrou na mochila' };
      player.position.copy(alvo.janelaPos);
      casaPerto = alvo;
      tentarEntregar();
      return { ganho: moedasNoite - antes, cadeiaEntregue: alvo.entregue, cadeias: save.estatisticas.cadeias || 0, restantesAntes, restantesDepois: pedidosRestantes, msg: document.getElementById('msg').textContent };
    },
    // Teletransporta o jogador para a Agência (recarrega a mochila),
    // depois para a janela da casa do pedido especial e entrega —
    // devolve o ganho e quantos especiais já foram entregues no total.
    entregarEspecial: () => {
      const alvo = casas3d.find(c => c.especial && !c.entregue);
      if (!alvo || !jogando) return null;
      const antes = moedasNoite;
      player.position.set(agenciaPos.x, 5, agenciaPos.z);
      tentarRecarregar();
      if (!mochila.includes(alvo.pedido.id)) return { ganho: null, motivo: 'sonho especial não entrou na mochila' };
      player.position.copy(alvo.janelaPos);
      casaPerto = alvo;
      tentarEntregar();
      return { ganho: moedasNoite - antes, especialEntregue: alvo.entregue, especiais: save.estatisticas.especiais || 0, msg: document.getElementById('msg').textContent };
    },
    // Teletransporta o jogador para a Agência (recarrega a mochila),
    // depois para a janela da casa relâmpago e entrega — devolve o ganho
    // e quantos relâmpagos já foram entregues no total.
    entregarRelampago: () => {
      if (!relampagoCasa || !jogando) return null;
      const antes = moedasNoite;
      player.position.set(agenciaPos.x, 5, agenciaPos.z);
      tentarRecarregar();
      if (!mochila.includes(relampagoCasa.pedido.id)) return { ganho: null, motivo: 'sonho relâmpago não entrou na mochila' };
      player.position.copy(relampagoCasa.janelaPos);
      casaPerto = relampagoCasa;
      const casaAlvo = relampagoCasa; // tentarEntregar limpa relampagoCasa ao entregar
      tentarEntregar();
      return { ganho: moedasNoite - antes, relampagoEntregue: casaAlvo.entregue, relampagos: save.estatisticas.relampagos };
    },
    // estatísticas: entregas, melhor combo, estrelas, noites, dourados e roubos
    estadoEstatisticas: () => Object.assign(
      { estrelas: save.estrelasTotal, comboAtual }, save.estatisticas),
    // Números flutuantes: último popup criado, quantos estão ativos e o
    // fator de tom do som da última entrega (1 = tom base; só para o teste).
    // lista = todos os popups ativos (texto e classe), na ordem em que
    // nasceram — um fragmento coletado no caminho também mostra popup,
    // então o teste procura a entrega entre os popups novos, não só no último
    estadoPopup: () => ({
      ultimo: ultimoPopup,
      ativos: popupsAtivos.length,
      lista: popupsAtivos.map(p => ({ texto: p.texto, classe: p.classe })),
      fatorSom: Audio3.fatorEntrega(),
    }),
    // Noite Infinita: começa uma corrida (desbloqueia no save do teste) e o estado dela
    iniciarInfinito: () => { save.infinitoDesbloqueado = true; Save.save(save); iniciarInfinito(); return true; },
    // Noite de Lua Cheia: pula direto para a onda N da corrida (só para
    // o teste verificar a lua cheia das ondas múltiplas de 4 sem jogar
    // as ondas anteriores)
    irParaOndaInfinita: n => { if (!modoInfinito) return false; novaOndaInfinita(n); return true; },
    estadoInfinito: () => ({
      ativo: modoInfinito, onda: ondaInfinita, vidas: vidasInfinito,
      pontos: pontosInfinito, entregas: entregasInfinito,
      melhor: save.estatisticas.melhorInfinito,
      desbloqueado: !!save.infinitoDesbloqueado, jogando,
    }),
    // zera as estatísticas (só para o teste começar do zero)
    zerarEstatisticas: () => {
      save.estatisticas = Save.padrao().estatisticas;
      comboAtual = 0;
      Save.save(save);
    },
    // Entrega a primeira casa pendente: recarrega na Agência, voa até a
    // janela e entrega — usa o mesmo caminho de tentarEntregar() do jogo.
    entregarPrimeira: () => {
      if (!jogando) return null;
      // 🔗 a cadeia é um pedido extra e opcional — o helper entrega os
      // pedidos da noite (os testes contam entregas fixas por noite,
      // e a cadeia não pode ocupar o lugar de um deles nem travar o
      // fim da noite; a cadeia tem o gancho próprio entregarCadeia)
      const alvo = casas3d.find(c => c.pedido && !c.entregue && !c.cadeia);
      if (!alvo) return null;
      const antes = moedasNoite;
      player.position.set(agenciaPos.x, 5, agenciaPos.z);
      tentarRecarregar();
      if (!mochila.includes(alvo.pedido.id)) return { ganho: null, motivo: 'sonho não entrou na mochila' };
      player.position.copy(alvo.janelaPos);
      casaPerto = alvo;
      tentarEntregar();
      return { ganho: moedasNoite - antes, entregue: alvo.entregue };
    },
    // Simula um Comedor pegando o jogador (mesma função do roubo de verdade)
    simularRoubo: () => {
      if (!comedores3d.length) return null;
      aplicarRoubo(comedores3d[0]);
      return true;
    },
    // Teletransporta o jogador para a Agência (recarrega a mochila),
    // depois para a janela da casa dourada e entrega — devolve o ganho
    // e se o HUD da mochila mostrava o ★ do sonho dourado.
    entregarDourada: () => {
      if (!douradoCasa || !jogando) return null;
      const antes = moedasNoite;
      player.position.set(agenciaPos.x, 5, agenciaPos.z);
      tentarRecarregar();
      const hudComDourado = document.getElementById('hud-mochila').textContent.includes('★');
      if (!mochila.includes(douradoId)) return { ganho: null, motivo: 'sonho dourado não entrou na mochila', hudComDourado };
      player.position.copy(douradoCasa.janelaPos);
      casaPerto = douradoCasa;
      const casaAlvo = douradoCasa; // tentarEntregar zera douradoCasa ao entregar o dourado
      tentarEntregar();
      return { ganho: moedasNoite - antes, douradoEntregue: casaAlvo.entregue, hudComDourado };
    },
    // modo foto: entra/sai e o estado da interface (só para o teste)
    estadoFoto: () => ({
      ativo: modoFoto,
      pausado,
      hud: document.getElementById('hud').style.display,
      controles: document.getElementById('controles').style.display,
      msg: document.getElementById('msg').style.display,
      dicaFoto: document.getElementById('dica-foto').style.display,
      tempo: tempoRestante,
    }),
    alternarFoto: () => { modoFoto ? sairModoFoto() : entrarModoFoto(); return modoFoto; },
    // Minimapa: estado do desenho e da configuração (só para o teste).
    // O desenho guarda o último estado em minimapaUltimo, porque o
    // stub de canvas do teste não permite ler pixels de volta.
    estadoMinimapa: () => ({
      config: save.config.minimapa,
      canvas: !!document.getElementById('minimapa'),
      display: document.getElementById('minimapa').style.display,
      desenhado: !!minimapaUltimo,
      jogador: minimapaUltimo ? minimapaUltimo.jogador : null,
      casas: minimapaUltimo ? minimapaUltimo.casas : 0,
      pedidos: minimapaUltimo ? minimapaUltimo.pedidos : 0,
      comedores: minimapaUltimo ? minimapaUltimo.comedores : 0,
      estrela: minimapaUltimo ? minimapaUltimo.estrela : false,
      fragmentos: minimapaUltimo ? minimapaUltimo.fragmentos : 0,
      correntes: minimapaUltimo ? minimapaUltimo.correntes : 0,
      nuvens: minimapaUltimo ? minimapaUltimo.nuvens : 0,
      aneis: minimapaUltimo ? minimapaUltimo.aneis : 0,
      meteoros: minimapaUltimo ? minimapaUltimo.meteoros : 0,
      dourado: minimapaUltimo ? minimapaUltimo.dourado : false,
      relampago: minimapaUltimo ? minimapaUltimo.relampago : false,
      especiais: minimapaUltimo ? minimapaUltimo.especiais : 0,
      cadeias: minimapaUltimo ? minimapaUltimo.cadeias : 0,
      dorminhoco: minimapaUltimo ? minimapaUltimo.dorminhoco : false,
      anelAgencia: minimapaUltimo ? minimapaUltimo.anelAgencia : false,
      rumo,
    }),
    definirMinimapa: on => { save.config.minimapa = !!on; Save.save(save); atualizarVisibilidadeMinimapa(); },
    desenharMinimapa: () => { desenharMinimapa(performance.now() / 1000); return minimapaUltimo; },
    // Noite Infinita: deixa o tempo quase no fim (só para o teste do amanhecer)
    forcarTempo: s => { tempoRestante = s; },
    // 🌅 ajusta as ⭐ da noite (só para o teste da concordância do resumo
    // da derrota: 0 e 1 ⭐ não levam artigo — "Você manteve 0 ⭐")
    definirMoedasNoite: n => { moedasNoite = n; return moedasNoite; },
    // Estrela Cadente: estado da estrela, forçar o nascimento e voar
    // até ela (só para o teste)
    estadoEstrela: () => ({
      ativa: !!estrelaCadente,
      visivel: estrelaCadente ? estrelaCadente.grupo.visible : false,
      cabeca: estrelaCadente
        ? { x: estrelaCadente.grupo.position.x, y: estrelaCadente.grupo.position.y, z: estrelaCadente.grupo.position.z }
        : null,
      coletadas: estrelasCadentes,
      moedas: save.moedas,
      moedasNoite,
      proximaEm: Math.max(0, proximaEstrelaEm - performance.now()),
    }),
    forcarEstrela: () => { esconderEstrelaCadente(); nascerEstrelaCadente(); return !!estrelaCadente; },
    voarAteEstrela: () => {
      if (!estrelaCadente) return false;
      player.position.copy(estrelaCadente.grupo.position);
      return true;
    },
    // Fragmentos de Sonho: estado, forçar um fragmento perto do jogador
    // (deslocamento em u a partir dele), voar até o primeiro e comprar
    // o Ímã de Sonhos na loja (mesmas regras da Loja.comprar — só para
    // o teste)
    estadoFragmentos: () => ({
      ativos: fragmentos3d.length,
      coletados: fragmentosNoite,
      totalEstatisticas: save.estatisticas.fragmentos,
      moedas: save.moedas,
      moedasNoite,
      raioIma: LOJA.ima.valor(save.niveis.ima),
      nivelIma: save.niveis.ima,
      proximoEm: Math.max(0, proximoFragmentoEm - performance.now()),
      primeiro: fragmentos3d.length
        ? { x: fragmentos3d[0].grupo.position.x, y: fragmentos3d[0].grupo.position.y, z: fragmentos3d[0].grupo.position.z }
        : null,
      posicoes: fragmentos3d.map(f => ({ x: f.grupo.position.x, y: f.grupo.position.y, z: f.grupo.position.z })),
      jogador: { x: player.position.x, y: player.position.y, z: player.position.z },
      // janelas de entrega (para o teste confirmar que nenhum fragmento
      // nasce colado numa janela — sem coleta grátis ao entregar)
      janelas: casas3d.filter(c => c.janelaPos).map(c => ({ x: c.janelaPos.x, z: c.janelaPos.z })),
      fatorSom: Audio3.fatorFragmento(),
    }),
    forcarFragmento: (dx = 0, dy = 0, dz = 0) => {
      esconderFragmentos();
      const f = nascerFragmento();
      if (!f) return false;
      f.grupo.position.set(player.position.x + dx, player.position.y + dy, player.position.z + dz);
      f.baseY = f.grupo.position.y;
      return true;
    },
    voarAteFragmento: () => {
      if (!fragmentos3d.length) return false;
      player.position.copy(fragmentos3d[0].grupo.position);
      return true;
    },
    // Correntes de Sonho: estado, voar até a primeira e forçar uma
    // corrente no jogador (só para o teste). definirStamina zera o
    // turbo para o teste medir a recarga dentro da corrente.
    estadoCorrentes: () => ({
      ativas: correntes3d.length,
      aproveitadas: correntesNoite,
      totalEstatisticas: save.estatisticas.correntes,
      moedas: save.moedas,
      moedasNoite,
      stamina,
      dentro: !!correnteSobJogador(),
      jogador: player ? { x: player.position.x, y: player.position.y, z: player.position.z } : null,
      primeira: correntes3d.length
        ? { x: correntes3d[0].grupo.position.x, z: correntes3d[0].grupo.position.z, usada: correntes3d[0].usada,
          derivaRaio: correntes3d[0].derivaRaio, centroX: correntes3d[0].derivaCentroX, centroZ: correntes3d[0].derivaCentroZ,
          derivaPeriodo: correntes3d[0].derivaPeriodo }
        : null,
      posicoes: correntes3d.map(c => ({ x: c.grupo.position.x, z: c.grupo.position.z, usada: c.usada,
        derivaRaio: c.derivaRaio, centroX: c.derivaCentroX, centroZ: c.derivaCentroZ, derivaPeriodo: c.derivaPeriodo })),
      hud: document.getElementById('hud-corrente').style.display,
      hudTexto: document.getElementById('hud-corrente').textContent,
    }),
    voarAteCorrente: () => {
      if (!correntes3d.length) return false;
      player.position.set(correntes3d[0].grupo.position.x, 10, correntes3d[0].grupo.position.z);
      vel.set(0, 0, 0);
      return true;
    },
    forcarCorrente: () => {
      esconderCorrentes();
      const c = nascerCorrente();
      if (!c) return false;
      c.grupo.position.set(player.position.x, 0, player.position.z);
      // a corrente forçada não vaga: o cenário de teste mede a subida,
      // a pausa e a tolerância com a coluna parada, como antes da
      // deriva — sem isso, o próximo frame a devolveria para a órbita
      // e o jogador ficaria fora dela.
      c.derivaRaio = 0;
      c.derivaCentroX = player.position.x; c.derivaCentroZ = player.position.z;
      // altura determinística para o teste medir a subida: y=10, no meio da coluna
      player.position.y = 10;
      vel.set(0, 0, 0);
      return true;
    },
    // 🌬️ deriva (só para o teste): fixa o raio e o ângulo da órbita da
    // corrente i, para medir a fórmula da posição e o movimento natural
    // sem depender do sorteio do nascimento.
    forcarDeriva: (i, raio, fase) => {
      const c = correntes3d[i];
      if (!c) return false;
      c.derivaRaio = Math.max(0, Math.min(CORRENTES.deriva.raioMax, raio));
      c.derivaFase = fase;
      c.derivaAng = fase;
      return true;
    },
    limparCorrentes: () => { esconderCorrentes(); return true; },
    // ✨ Fragmentos de Sonho: limpa os fragmentos do céu (só para o
    // teste — o cenário do teto do rasante mede moedas e um fragmento
    // no caminho do voo pagaria +1 ⭐ junto, como a corrente e o
    // segredo já limpados ali; o respawn é de 6–10s, então nada renasce
    // dentro da janela de ~3s do teste)
    limparFragmentos: () => { esconderFragmentos(); return true; },
    definirStamina: v => { stamina = v; return stamina; },
    // 🛫 Voo Rasante: estado, e o contador de ⭐ do teto da noite (só
    // para o teste chegar perto do teto sem voar 10 rasantes).
    estadoRasante: () => ({
      emRasante,
      rasanteMs: Math.round(rasanteMs),
      rasantesNoite,
      ganhosNoite: rasanteGanhosNoite,
      totalEstatisticas: save.estatisticas.rasantes || 0,
      moedas: save.moedas,
      moedasNoite,
      velHorizontal: player ? Math.hypot(vel.x, vel.z) : 0,
      jogador: player ? { x: player.position.x, y: player.position.y, z: player.position.z } : null,
      hud: document.getElementById('hud-rasante').style.display,
      hudTexto: document.getElementById('hud-rasante').textContent,
      sonsRasante: Audio3.rasantesSom(),
    }),
    definirRasanteGanhos: v => { rasanteGanhosNoite = v; return rasanteGanhosNoite; },
    // Anéis de Sonho: estado, voar até o primeiro e forçar um anel no
    // jogador (só para o teste). definirStamina zera o turbo para o
    // teste medir o enchimento instantâneo ao atravessar o anel.
    estadoAneis: () => ({
      ativos: aneis3d.length,
      coletados: aneisNoite,
      cadeia: cadeiaAneis,
      totalEstatisticas: save.estatisticas.aneis,
      moedas: save.moedas,
      moedasNoite,
      stamina,
      proximoEm: Math.max(0, proximoAnelEm - performance.now()),
      primeiro: aneis3d.length
        ? { x: aneis3d[0].grupo.position.x, y: aneis3d[0].grupo.position.y, z: aneis3d[0].grupo.position.z }
        : null,
      posicoes: aneis3d.map(a => ({ x: a.grupo.position.x, y: a.grupo.position.y, z: a.grupo.position.z })),
      jogador: player ? { x: player.position.x, y: player.position.y, z: player.position.z } : null,
      hud: document.getElementById('hud-anel').style.display,
      hudTexto: document.getElementById('hud-anel').textContent,
      fatorSom: Audio3.fatorAnel(),
    }),
    voarAteAnel: () => {
      if (!aneis3d.length) return false;
      player.position.copy(aneis3d[0].grupo.position);
      vel.set(0, 0, 0);
      return true;
    },
    forcarAnel: () => {
      esconderAneis();
      const a = nascerAnel();
      if (!a) return false;
      a.grupo.position.copy(player.position);
      a.baseY = player.position.y;
      vel.set(0, 0, 0);
      return true;
    },
    limparAneis: () => { esconderAneis(); return true; },
    // Segredos do Bairro: estado, voar até o primeiro e forçar um
    // segredo no jogador (só para o teste). escondido = o segredo está
    // num esconderijo de verdade (alto, na borda ou atrás de uma casa),
    // não no meio do céu aberto.
    estadoSegredos: () => ({
      ativos: segredos3d.length,
      coletados: segredosNoite,
      totalEstatisticas: save.estatisticas.segredos,
      moedas: save.moedas,
      moedasNoite,
      jogador: player ? { x: player.position.x, y: player.position.y, z: player.position.z } : null,
      primeiro: segredos3d.length
        ? { x: segredos3d[0].grupo.position.x, y: segredos3d[0].grupo.position.y, z: segredos3d[0].grupo.position.z }
        : null,
      posicoes: segredos3d.map(s => ({
        x: s.grupo.position.x, y: s.grupo.position.y, z: s.grupo.position.z,
        escondido: segredoEscondido(s.grupo.position.x, s.grupo.position.y, s.grupo.position.z),
      })),
      // brilho do primeiro segredo: o halo fica mais forte (0,45) quando
      // o jogador está perto (15u) e fraco (0,22) de longe — é a pista
      // de que há algo escondido ali
      brilho: segredos3d.length ? segredos3d[0].halo.material.opacity : null,
      hud: document.getElementById('hud-segredo').style.display,
      hudTexto: document.getElementById('hud-segredo').textContent,
    }),
    voarAteSegredo: () => {
      if (!segredos3d.length) return false;
      player.position.copy(segredos3d[0].grupo.position);
      vel.set(0, 0, 0);
      return true;
    },
    forcarSegredo: (dx = 2, dy = 0, dz = 0) => {
      esconderSegredos();
      const s = nascerSegredo();
      if (!s) return false;
      s.grupo.position.set(player.position.x + dx, player.position.y + dy, player.position.z + dz);
      s.baseY = s.grupo.position.y;
      vel.set(0, 0, 0);
      return true;
    },
    limparSegredos: () => { esconderSegredos(); return true; },
    // 💡 Comedores apagam postes: estado, apagar um poste à força, voar
    // até um poste e mover um Comedor para perto de um poste (só para
    // o teste). emissiva = brilho da lâmpada (1,6 acesa, 0,05 apagada)
    // · poca = opacidade da poça de luz no chão (0,10 acesa, 0 apagada).
    estadoPostes: () => ({
      total: postes3d.length,
      acesos: postes3d.filter(p => p.aceso).length,
      apagados: postes3d.filter(p => !p.aceso).length,
      reacendidos: postesNoite,
      totalEstatisticas: save.estatisticas.postes || 0,
      moedas: save.moedas,
      moedasNoite,
      pontosInfinito,
      jogador: player ? { x: player.position.x, y: player.position.y, z: player.position.z } : null,
      postes: postes3d.map(p => ({
        x: p.x, z: p.z, aceso: p.aceso, pago: p.pago, nivel: p.nivel,
        emissiva: p.lampMat.emissiveIntensity, poca: p.pocaMat.opacity, pocaVisivel: p.poca.visible,
      })),
      comedores: comedores3d.map(c => ({ x: c.grupo.position.x, y: c.grupo.position.y, z: c.grupo.position.z, apagouEm: c.apagouEm || 0 })),
      msg: document.getElementById('msg').textContent,
      sons: Audio3.sonsPostes(),
    }),
    apagarPosteTeste: i => { const p = postes3d[i]; if (!p) return false; apagarPoste(p); return true; },
    // 💧 Reflexos na rua molhada: estado dos riscos de luz (só para o
    // teste). opacidades = uma por poste, na ordem dos postes.
    estadoReflexos: () => ({
      qtd: reflexos.length,
      visiveis: reflexos.filter(r => r.mesh.visible).length,
      chuva: chuvaIntensidade,
      altura: REFLEXOS.altura,
      comprimento: REFLEXOS.comprimento,
      opacidades: reflexos.map(r => r.mat.opacity),
    }),
    // 🪟 Janelas que escurecem com o perigo: nível de luz de cada casa
    // (só para o teste). nivel 1 = toda acesa, 0.25 = escura com o
    // perigo · pedido = casa do pedido atual (isenta) · acenando = o
    // morador dela está na janela (isenta) · perseguindo = quantos
    // Comedores estão caçando agora. 🏠 acordar = quanto a casa já
    // acordou (0 apagada, 1 entregue) · pocaOp/pocaVisivel = a poça de
    // luz do jardim · entregue = o pedido dela já foi entregue.
    estadoJanelasPerigo: () => ({
      raio: JANELAS_PERIGO.raio,
      fator: JANELAS_PERIGO.fator,
      brilhoAcordar: BAIRRO_ACORDA.brilho,
      pocaOpMax: BAIRRO_ACORDA.pocaOp,
      casas: casas3d.map(c => ({
        x: c.x, z: c.z,
        nivel: c.janelas ? c.janelas.nivel : null,
        acesa: c.janelas ? c.janelas.acesa.emissiveIntensity : null,
        morna: c.janelas ? c.janelas.morna.emissiveIntensity : null,
        acordar: c.janelas ? c.janelas.acordar : null,
        pocaOp: c.janelas ? c.janelas.pocaMat.opacity : null,
        pocaVisivel: c.janelas ? c.janelas.poca.visible : null,
        entregue: !!c.entregue,
        pedido: !!(c.pedido && !c.entregue),
        acenando: !!(moradorAtivo && moradorAtivo.casa === c),
      })),
      perseguindo: comedores3d.filter(c => c.perseguindo).length,
    }),
    voarAtePoste: i => {
      const p = postes3d[i]; if (!p || !player) return false;
      player.position.set(p.x, 5.7, p.z); vel.set(0, 0, 0);
      return true;
    },
    moverComedorPertoPoste: (ci, pi) => {
      const c = comedores3d[ci], p = postes3d[pi];
      if (!c || !p) return false;
      c.grupo.position.set(p.x + 2, 5.7, p.z);
      return true;
    },
    // 🛣️ Chão e ruas com vida: estado do chão, das ruas e dos vaga-lumes
    // (só para o teste). brilho = brilho de cada vaga-lume (0,15..1, da
    // cor do ponto) · y = altura de cada um (base ± balanço).
    estadoRuas: () => {
      const corArr = vagalumesPts ? vagalumesPts.geometry.attributes.color.array : null;
      const posArr = vagalumesPts ? vagalumesPts.geometry.attributes.position.array : null;
      const brilho = [], ys = [];
      if (corArr) for (let i = 0; i < corArr.length; i += 3) brilho.push(Math.max(corArr[i], corArr[i + 1], corArr[i + 2]));
      if (posArr) for (let i = 1; i < posArr.length; i += 3) ys.push(posArr[i]);
      return {
        texturaGrama: !!(chaoMat && chaoMat.map),
        texturaAsfalto: !!(ruaMat && ruaMat.map && ruaMat2 && ruaMat2.map),
        repeticaoGrama: chaoMat && chaoMat.map ? [chaoMat.map.repeat.x, chaoMat.map.repeat.y] : null,
        repeticaoAsfalto: ruaMat && ruaMat.map ? [ruaMat.map.repeat.x, ruaMat.map.repeat.y] : null,
        repeticaoAsfalto2: ruaMat2 && ruaMat2.map ? [ruaMat2.map.repeat.x, ruaMat2.map.repeat.y] : null,
        ruaRugosidade2: ruaMat2 ? ruaMat2.roughness : null,
        vagalumesTotal: vagalumes.length,
        vagalumesVisiveis: !!(vagalumesPts && vagalumesPts.visible),
        vagalumesBrilho: brilho,
        vagalumesY: ys,
        vagalumesDentroDeCasa: vagalumes.filter(v => [-45, -15, 15, 45].some(hx => Math.abs(v.base.x - hx) < 6.5) && Math.abs(Math.abs(v.base.z) - 24) < 6).length,
        vagalumesDentroDaAgencia: vagalumes.filter(v => Math.abs(v.base.x + 52) < 8 && Math.abs(v.base.z + 20) < 7).length,
      };
    },
    // 🌱 Histórias sem texto nos jardins: um objeto por casa, tipo,
    // morador e posição no mundo (só para o teste). pos = posição do
    // objeto no mundo (do grupo animado, ou da primeira malha quando é
    // estático) · meshes = malhas do objeto (só ele, sem a casa) ·
    // corda = comprimento da corda da pipa (null nos outros).
    estadoJardins: () => ({
      total: historiasJardim.length,
      historias: historiasJardim.map(h => {
        const alvo = h.animado || h.grupo.children[0];
        const v = new THREE.Vector3();
        if (alvo) alvo.getWorldPosition(v);
        let meshes = 0;
        h.grupo.traverse(o => { if (o.isMesh) meshes++; });
        return {
          casa: h.casa, morador: (MORADORES[h.casa] || {}).nome || null,
          tipo: h.tipo, anim: h.anim,
          dx: h.dx, dz: h.dz,
          x: v.x, y: v.y, z: v.z,
          rotX: h.animado ? h.animado.rotation.x : 0,
          rotY: h.animado ? h.animado.rotation.y : 0,
          rotZ: h.animado ? h.animado.rotation.z : 0,
          meshes,
          corda: h.corda ? h.corda.scale.y : null,
        };
      }),
    }),
    // 🌠 Eventos Noturnos Imprevisíveis: estado, forçar um evento,
    // voar até uma estrela da chuva, mover o Alfa para perto e encerrar
    // o evento (só para o teste). setaCor = cor da seta-guia (dourada
    // clara no nevoeiro, dourada normal fora dele) · setaEscala = o
    // pulso da seta no nevoeiro (1 fora do nevoeiro).
    estadoEventos: () => ({
      sorteado: eventoSorteado,
      ativo: eventoAtivo,
      restante: eventoRestante,
      alfa: alfa ? {
        escala: alfa.grupo.scale.x,
        perseguindo: alfa.perseguindo,
        x: alfa.grupo.position.x, y: alfa.grupo.position.y, z: alfa.grupo.position.z,
        coroa: alfa.grupo.children.filter(o => o.geometry && o.geometry.type === 'ConeGeometry').length,
        roubou: alfaRoubou, bonus: alfaBonus,
        // 👹 Investida do Alfa: fase, relógios, ponto travado, brilho
        // da mira, olho e inclinação (só para o teste)
        investida: alfa.investida,
        investidaTempo: alfa.investidaTempo,
        investidaEspera: alfa.investidaEspera,
        investidaAlvo: { x: alfa.investidaAlvo.x, y: alfa.investidaAlvo.y, z: alfa.investidaAlvo.z },
        investidaBrilho: alfa.investidaBrilho.visible,
        investidaOlho: alfa.olhosC.length ? alfa.olhosC[0].scale.x : null,
        investidaRotZ: alfa.grupo.rotation.z,
        interceptando: alfa.interceptando,
      } : null,
      investidasEstatisticas: save.estatisticas.investidas || 0,
      investidasNoite,
      alfaMirarSom: Audio3.alfaMirarSom(), alfaInvestidaSom: Audio3.alfaInvestidaSom(),
      comedores: comedores3d.length,
      alfaBonus,
      chuvaAtivas: estrelasChuva3d.length,
      chuvaPrimeira: estrelasChuva3d.length
        ? { x: estrelasChuva3d[0].grupo.position.x, y: estrelasChuva3d[0].grupo.position.y, z: estrelasChuva3d[0].grupo.position.z }
        : null,
      jogador: player ? { x: player.position.x, y: player.position.y, z: player.position.z } : null,
      chuvaColetadas, chuvaGanhas,
      // ☄️ Chuva de Meteoros: fragmentos no chão, coletas, rastros no céu
      meteorosAtivos: meteoros3d.length,
      meteorosPrimeiro: meteoros3d.length
        ? { x: meteoros3d[0].grupo.position.x, y: meteoros3d[0].grupo.position.y, z: meteoros3d[0].grupo.position.z }
        : null,
      meteorosPosicoes: meteoros3d.map(m => ({ x: m.grupo.position.x, y: m.grupo.position.y, z: m.grupo.position.z })),
      meteorosColetados, meteorosGanhos,
      streaksVisiveis: !!(meteorosStreaks && meteorosStreaks.visible),
      streaksQtd: meteorosTracos.length,
      streaksPrimeiro: meteorosTracos.length ? { x: meteorosTracos[0].x, y: meteorosTracos[0].y, z: meteorosTracos[0].z } : null,
      quedasSom: Audio3.quedasSom(), meteorosSom: Audio3.meteorosSom(),
      nevoeiroEntregas, nevoeiroBonus,
      // 🌕 Lua Vermelha: entregas e bônus da noite, gongo, multiplicador
      // da velocidade e as cores da lua, do halo e da luz da lua
      luaVermelhaEntregas, luaVermelhaBonus,
      luaVermelhaSom: Audio3.luaVermelhaSom(),
      // 🌑 Noite sem Lua: segredos e bônus da noite, som, lua escondida
      // e luz da lua enfraquecida (0,85 × 0,35 ≈ 0,30 na noite comum)
      semLuaSegredos, semLuaBonus, semLuaExtra,
      semLuaSom: Audio3.semLuaSom(),
      luaVisivel: luaMesh ? luaMesh.visible : null,
      luzLuaInt: luzLua ? luzLua.intensity : null,
      velComedorMult: eventoAtivo === 'luaVermelha' ? EVENTOS.luaVermelha.velComedor : 1,
      luaCor: luaMesh ? '#' + luaMesh.material.color.getHexString() : null,
      luaHaloCor: luaHalo ? '#' + luaHalo.material.color.getHexString() : null,
      luzLuaCor: luzLua ? '#' + luzLua.color.getHexString() : null,
      nevoaPerto: scene && scene.fog ? scene.fog.near : null,
      nevoaLonge: scene && scene.fog ? scene.fog.far : null,
      setaCor: setaGuia ? '#' + setaGuia.line.material.color.getHexString() : null,
      setaEscala: setaGuia ? setaGuia.scale.x : null,
      hud: document.getElementById('hud-evento').style.display,
      hudTexto: document.getElementById('hud-evento').textContent,
      eventosEstatisticas: save.estatisticas.eventos || 0,
      moedas: save.moedas,
      moedasNoite,
      pontosInfinito,
      msg: document.getElementById('msg').textContent,
    }),
    forcarEvento: tipo => {
      if (!EVENTOS.tipos.includes(tipo)) return false;
      if (eventoAtivo) encerrarEvento('fim');
      eventoSorteado = tipo;
      iniciarEvento();
      return eventoAtivo === tipo;
    },
    voarAteEstrelaChuva: () => {
      if (!estrelasChuva3d.length) return false;
      player.position.copy(estrelasChuva3d[0].grupo.position);
      vel.set(0, 0, 0);
      return true;
    },
    // ☄️ Chuva de Meteoros: voar até o primeiro fragmento caído e
    // forçar a queda de um meteoro (só para o teste — o jogo sorteia
    // as quedas a cada intervalo durante o evento)
    voarAteMeteoro: () => {
      if (!meteoros3d.length) return false;
      player.position.copy(meteoros3d[0].grupo.position);
      vel.set(0, 0, 0);
      return true;
    },
    forcarMeteoro: () => !!nascerMeteoro(),
    moverAlfaPerto: dist => {
      if (!alfa || !player) return false;
      alfa.grupo.position.set(player.position.x + dist, player.position.y, player.position.z);
      return true;
    },
    // 👹 Investida do Alfa: força a mira agora (só para o teste — o
    // jogo só começa a investida com a recarga pronta, perseguindo
    // direto e na faixa de distância) · define a recarga acumulada
    // (para testar o começo natural sem esperar 7s) · o aviso da
    // primeira investida é marcado como já dado no forçar, para o
    // teste da mensagem usar o começo natural com a recarga definida.
    forcarInvestida: () => {
      if (!alfa) return false;
      alfa.investida = 'mirar'; alfa.investidaTempo = 0; alfa.investidaRoubou = false;
      alfa.investidaAvisada = true;
      return true;
    },
    definirInvestidaEspera: s => {
      if (!alfa) return false;
      alfa.investidaEspera = s;
      return true;
    },
    definirEventoRestante: s => { eventoRestante = s; return true; },
    encerrarEventoTeste: () => { encerrarEvento('tempo'); return true; },
    // Pó do Sono: muda o nível comprado e recarrega os usos da noite
    // (só para o teste — o Nv.1 não tem nenhum uso)
    definirPo: nv => { save.niveis.po = nv; usosPo = LOJA.po.valor(nv) + Nivel.usosPoExtra(save); atualizarHUD(); return usosPo; },
    // 👆 Ação no toque (Missão 02, Fase D, 2026-12-07): o estado do Pó
    // para o teste conferir que um toque gasta exatamente 1 dose e
    // congela os Comedores (só para o teste)
    estadoPo: () => ({ usos: usosPo, congelado: congeladoAte > performance.now() }),
    // Nuvens de Névoa: estado, voar até a primeira e forçar uma nuvem
    // no jogador (só para o teste). comedores traz o estado de cada
    // Comedor (perseguindo ou patrulhando) para o teste confirmar que
    // a perseguição quebra dentro da nuvem.
    estadoNuvens: () => ({
      ativas: nevoas3d.length,
      dentro: !!nuvemSobJogador(),
      fugas: nuvensNoite,
      totalEstatisticas: save.estatisticas.nuvens,
      jogador: player ? { x: player.position.x, y: player.position.y, z: player.position.z } : null,
      primeira: nevoas3d.length
        ? { x: nevoas3d[0].grupo.position.x, y: nevoas3d[0].grupo.position.y, z: nevoas3d[0].grupo.position.z }
        : null,
      posicoes: nevoas3d.map(n => ({ x: n.grupo.position.x, y: n.grupo.position.y, z: n.grupo.position.z })),
      hud: document.getElementById('hud-nuvem').style.display,
      comedores: comedores3d.map(c => ({
        perseguindo: c.perseguindo,
        x: c.grupo.position.x, y: c.grupo.position.y, z: c.grupo.position.z,
      })),
    }),
    voarAteNuvem: () => {
      if (!nevoas3d.length) return false;
      player.position.copy(nevoas3d[0].grupo.position);
      vel.set(0, 0, 0);
      return true;
    },
    forcarNuvem: () => {
      esconderNevoas();
      const n = nascerNevoa();
      if (!n) return false;
      n.grupo.position.copy(player.position);
      return true;
    },
    limparNuvens: () => { esconderNevoas(); return true; },
    // 🛡️ Zona Segura da Agência: estado, voar até a Agência, sair da
    // zona e carregar a mochila (só para o teste). protegida = perto da
    // Agência (sem condição de mochila — o recarregamento automático
    // enche a mochila no 1º frame dentro de 7,5u) · anel = o círculo
    // dourado no chão · avisada = a mensagem de estreia já tocou ·
    // comedores traz o estado de cada Comedor para o teste confirmar
    // que a caçada não começa na zona e que se quebra ao entrar nela.
    // sairDaZona leva o jogador para 30u a leste da Agência (céu
    // aberto, fora da zona e fora de qualquer nuvem por construção — o
    // ponto fica no meio do bairro, longe das nuvens que nascem no céu).
    estadoZona: () => ({
      raio: ZONA_SEGURA.raio,
      protegida: zonaSeguraAtiva(),
      distAgencia: player && agenciaPos ? Math.hypot(player.position.x - agenciaPos.x, player.position.z - agenciaPos.z) : null,
      mochila: mochila.length,
      hud: document.getElementById('hud-zona').style.display,
      anel: anelZonaMesh ? { opacidade: anelZonaMesh.material.opacity, cor: anelZonaMesh.material.color.getHexString(), aditivo: anelZonaMesh.material.blending === THREE.AdditiveBlending, x: anelZonaMesh.position.x, z: anelZonaMesh.position.z } : null,
      avisada: zonaSeguraAvisada,
      comedores: comedores3d.map(c => ({
        perseguindo: c.perseguindo,
        x: c.grupo.position.x, y: c.grupo.position.y, z: c.grupo.position.z,
      })),
    }),
    voarAteAgencia: () => {
      if (!agenciaPos) return false;
      player.position.set(agenciaPos.x, 5, agenciaPos.z);
      vel.set(0, 0, 0);
      return true;
    },
    sairDaZona: () => {
      if (!agenciaPos) return false;
      player.position.set(agenciaPos.x + 30, 6, agenciaPos.z);
      vel.set(0, 0, 0);
      return true;
    },
    carregarMochila: () => { tentarRecarregar(); return mochila.length; },
    // 🌆 Limite do voo: estado da borda luminosa + aviso (só para o
    // teste). bordas = as 4 faixas com lado, opacidade, distância do
    // jogador até aquela borda, cor, aditivo e posição · noLimite = o
    // jogador está encostado numa borda (distância ≤ 0,05u) ·
    // distMaisPerto = distância até a borda mais próxima · avisado =
    // o aviso desta aproximação já tocou · avisos = quantos avisos de
    // borda já tocaram na sessão (o som conta mesmo sem AudioContext) ·
    // msg = o texto atual da linha de mensagem.
    estadoLimite: () => ({
      x: LIM.x, z: LIM.z,
      bordas: limiteBordas.map(b => ({
        lado: b.lado,
        opacidade: b.mesh.material.opacity,
        distancia: distanciaAteBorda(b.lado),
        cor: b.mesh.material.color.getHexString(),
        aditivo: b.mesh.material.blending === THREE.AdditiveBlending,
        x: b.mesh.position.x, z: b.mesh.position.z,
      })),
      noLimite: Math.abs(distanciaAteBordaMaisPerto()) <= 0.05,
      distMaisPerto: distanciaAteBordaMaisPerto(),
      avisado: limiteAvisado,
      avisos: Audio3.limitesSom(),
      msg: document.getElementById('msg').textContent,
    }),
    // teleporta o jogador para 2u ALÉM da borda pedida — o clamp do
    // próximo frame segura na borda e o aviso dispara (o teletransporte
    // em si não encosta no clamp: é o frame seguinte que segura).
    voarAteLimite: (lado) => {
      if (!player) return false;
      if (lado === 'norte') player.position.set(0, 5, LIM.z + 2);
      else if (lado === 'sul') player.position.set(0, 5, -LIM.z - 2);
      else if (lado === 'leste') player.position.set(LIM.x + 2, 5, 0);
      else player.position.set(-LIM.x - 2, 5, 0);
      vel.set(0, 0, 0);
      return true;
    },
    // 🪟 Placa na janela: a posição da placa de cada marcador no mundo
    // (grupo + local, sem depender de matrixWorld — o teste roda sem
    // renderer) e os dados da casa, para o teste provar que a placa está
    // na fachada da casa certa, acima da janela de entrega, abaixo do
    // telhado e parada no mundo enquanto o orbe balança.
    estadoPlacas: () => casas3d.filter(c => c.marcador).map(c => {
      const u = c.marcador.userData;
      const p = u.placaObj;
      return {
        casa: casas3d.indexOf(c),
        placa: p ? {
          x: c.marcador.position.x + p.position.x,
          y: c.marcador.position.y + p.position.y,
          z: c.marcador.position.z + p.position.z,
        } : null,
        placaLocalY: p ? p.position.y : null,
        grupoY: c.marcador.position.y,
        baseY: u.baseY,
        janela: c.janelaPos ? { x: c.janelaPos.x, y: c.janelaPos.y, z: c.janelaPos.z } : null,
        frente: c.frente, altura: c.altura, largura: c.largura,
        topo: topoCasa(c.altura, c.arq.telhado),
        texto: u.placa,
      };
    }),
    // 🔤 Prioridade de leitura (LEITURA em sonhos.js): os valores que
    // provam que os marcadores e os anéis-guia desenham por último e
    // que os volumes translúcidos não escrevem profundidade — o teste
    // lê daqui em vez de adivinhar pela fonte. null = o objeto ainda
    // não existe na noite (sem marcador, sem anel, sem Comedor...).
    estadoLeitura: () => {
      const marcador = casas3d.find(c => c.marcador);
      const u = marcador ? marcador.marcador.userData : null;
      const anel = aneis3d[0];
      const nuvemDecor = nuvens[0];
      const nevoa = nevoas3d[0];
      const corrente = correntes3d[0];
      const comedor = comedores3d[0];
      return {
        ordem: LEITURA.ordem,
        placa: u && u.placaObj ? u.placaObj.renderOrder : null,
        orbe: u ? u.orbe.renderOrder : null,
        anelMarcador: u ? {
          ordem: u.anel.renderOrder,
          transparente: u.anel.material.transparent,
          opacidade: u.anel.material.opacity,
        } : null,
        anelSonho: anel ? {
          aro: anel.aro.renderOrder,
          aroTransparente: anel.aro.material.transparent,
          aroOpacidade: anel.aro.material.opacity,
          brilho: anel.brilho.renderOrder,
          faisca: anel.faiscas[0] ? anel.faiscas[0].renderOrder : null,
        } : null,
        letreiro: letreiroAgencia ? letreiroAgencia.renderOrder : null,
        farejo: comedor && comedor.farejoSinal ? comedor.farejoSinal.renderOrder : null,
        pinca: comedor && comedor.pincaSinal ? comedor.pincaSinal.renderOrder : null,
        nuvemDecorativa: nuvemDecor && nuvemDecor.children[0]
          ? nuvemDecor.children[0].material.depthWrite : null,
        bolha: bolhaMesh ? bolhaMesh.material.depthWrite : null,
        tubo: corrente ? corrente.tubo.material.depthWrite : null,
        nevoa: nevoa ? nevoa.puffs[0].material.depthWrite : null,
      };
    },
    definirIma: nv => { save.niveis.ima = nv; Save.save(save); return save.niveis.ima; },
    comprarIma: () => {
      const nv = save.niveis.ima;
      if (nv >= LOJA.ima.max) return false;
      const preco = LOJA.ima.custos[nv - 1];
      if (save.moedas < preco) return false;
      save.moedas -= preco;
      save.niveis.ima = nv + 1;
      Save.save(save);
      return true;
    },
    // Pirilampo, o vaga-lume companheiro: estado, mover o primeiro
    // Comedor para perto do jogador (só para o teste) e ligar/desligar
    // (só para o teste)
    estadoVagalume: () => (!vagalume ? null : {
      visivel: vagalume.grupo.visible,
      alerta: vagalumeAlerta,
      // 🔥 farejo de segredos: animado agora? a que distância está o
      // segredo mais perto (null = nenhum na noite) · prox = 1 − d/30 ·
      // luzInt = intensidade da luz do Pirilampo (0,55 calmo, até 1,0
      // em cima do segredo) · farejoAvisos = quantos sons de farejo
      // já tocaram (conta mesmo sem AudioContext).
      farejo: vagalumeFarejo,
      farejoDist: segredos3d.length ? Math.min(...segredos3d.map(s => s.grupo.position.distanceTo(player.position))) : null,
      farejoProx: vagalumeFarejo ? 1 - Math.min(...segredos3d.map(s => s.grupo.position.distanceTo(player.position))) / raioFarejoEfetivo() : 0,
      farejoRaio: raioFarejoEfetivo(),
      luzInt: vagalume.luz.intensity,
      haloOp: vagalume.halo.material.opacity,
      farejoAvisos: Audio3.farejosSom(),
      // 🧚 comemoração: comemora = o Pirilampo está comemorando uma
      // entrega agora · comemoraNivel = 1 normal, 2 grande ·
      // comemoraRestante = segundos que faltam da festa ·
      // comemoracoesSom = quantos chilros já tocaram (conta mesmo sem
      // AudioContext, como o farejo).
      comemora: vagalumeComemora && comemoraRestante > 0,
      comemoraNivel,
      comemoraRestante,
      comemoraDuracao,
      comemoracoesSom: Audio3.comemoracoesSom(),
      // segundos desde o começo da noite (o relógio falso do teste
      // avança em ritmo variável, então a espera do teste usa isto)
      tempoNoite: (performance.now() - inicioNoite) / 1000,
      x: vagalume.grupo.position.x, y: vagalume.grupo.position.y, z: vagalume.grupo.position.z,
      corCorpo: '#' + vagalume.corpo.material.color.getHexString(),
      jogador: player ? { x: player.position.x, y: player.position.y, z: player.position.z } : null,
      comedores: comedores3d.length,
      distComedor: comedores3d.length ? Math.min(...comedores3d.map(c => c.grupo.position.distanceTo(player.position))) : null,
      config: !!save.config.vagalume,
    }),
    moverComedorPerto: dist => {
      if (!comedores3d.length || !player) return false;
      const c = comedores3d[0];
      c.grupo.position.set(player.position.x + dist, player.position.y, player.position.z);
      return true;
    },
    // 🧭 IA menos previsível: estado dos Comedores (farejo, pinça,
    // ponto previsto), forçar um farejo, mover um Comedor por índice
    // e teletransportar um Comedor para um ponto (só para o teste).
    // farejando = parado farejando agora · previsto* = o ponto para
    // onde o interceptador está voando (só vale com interceptando).
    // 🐾 farejoSinal = o "?" âmbar está visível · pincaSinal = o "!"
    // laranja está visível (o Comedor está interceptando, cortando o
    // caminho) · alfa = este Comedor é o Alfa do evento · inclinacao
    // = quanto o nariz está para baixo (rotation.z, negativo =
    // farejando) · farejoComedorSom = quantos "snf" já tocaram nesta
    // sessão.
    estadoIA: () => ({
      farejoComedorSom: Audio3.farejoComedorSom(),
      comedores: comedores3d.map(c => ({
        perseguindo: c.perseguindo,
        interceptando: c.interceptando,
        farejando: performance.now() < c.pausaAte,
        farejoSinal: c.farejoSinal.visible,
        pincaSinal: c.pincaSinal.visible,
        alfa: !!c.alfa,
        // 👹 personalidade do Comedor ('cacador' | 'emboscador' |
        // 'voluvel' | 'timido') · medo = o Tímido está fugindo agora ·
        // olhoCor = a cor dos olhos (a identidade visual da
        // personalidade, em hex minúsculo com '#')
        personalidade: c.personalidade,
        medo: performance.now() < (c.medoAte || 0),
        olhoCor: c.olhosC.length ? '#' + c.olhosC[0].material.color.getHexString() : null,
        inclinacao: c.grupo.rotation.z,
        pausaAte: c.pausaAte,
        rotY: c.grupo.rotation.y,
        x: c.grupo.position.x, y: c.grupo.position.y, z: c.grupo.position.z,
        alvoX: c.alvo.x, alvoY: c.alvo.y, alvoZ: c.alvo.z,
        previstoX: c.alvoPrevisto.x, previstoY: c.alvoPrevisto.y, previstoZ: c.alvoPrevisto.z,
      })),
      jogador: player ? { x: player.position.x, y: player.position.y, z: player.position.z } : null,
      velJogador: vel ? { x: vel.x, y: vel.y, z: vel.z } : null,
    }),
    forcarFarejo: (ms = 5000) => {
      if (!comedores3d.length) return false;
      comedores3d[0].pausaAte = performance.now() + ms;
      return true;
    },
    moverComedorIndice: (i, dist) => {
      if (!comedores3d[i] || !player) return false;
      const c = comedores3d[i];
      c.grupo.position.set(player.position.x + dist, player.position.y, player.position.z);
      return true;
    },
    moverComedorPara: (i, x, y, z) => {
      if (!comedores3d[i]) return false;
      comedores3d[i].grupo.position.set(x, y, z);
      return true;
    },
    // muda o alvo da patrulha do primeiro Comedor (só para o teste)
    definirAlvoPatrulha: (x, y, z) => {
      if (!comedores3d.length) return false;
      comedores3d[0].alvo.set(x, y, z);
      return true;
    },
    // 👹 Personalidades: troca a personalidade de um Comedor (só para
    // o teste — a noite sorteia pela ordem) e recolore os olhos e os
    // chifres para o visual acompanhar o comportamento
    definirPersonalidade: (i, id) => {
      if (!comedores3d[i] || !PERSONALIDADES[id]) return false;
      const c = comedores3d[i];
      c.personalidade = id;
      const P = PERSONALIDADES[id];
      c.olhosC.forEach(o => { o.material.color.setHex(P.corOlho); o.material.emissive.setHex(P.corOlho); });
      c.chifresC.forEach(ch => ch.material.color.setHex(P.corChifre));
      return true;
    },
    // 🧚 Personagens com vida: estado do cachecol, do piscar, das
    // asinhas do Pirilampo e da reação de caça do Comedor (só para o
    // teste). cachecolZ0 = ângulo do 1º elo (a onda e o caimento
    // aparecem nele) · olhoEscalaY = 0,12 piscando, 1 aberto.
    // 🎉 Gesto de alegria: gestoAtivo = o entregador está comemorando ·
    // gestoBracoZ = o ângulo do pivô do ombro (0 em repouso, >0 com os
    // braços para cima) · gestoModeloY = o pulinho (0 em repouso) ·
    // gestoEscalaY = a esticada (1 em repouso).
    estadoPersonagens: () => ({
      cachecolSegmentos: cachecolSegs.length,
      cachecolZ0: cachecolSegs.length ? cachecolSegs[0].rotation.z : null,
      cachecolY0: cachecolSegs.length ? cachecolSegs[0].rotation.y : null,
      olhos: olhosJogador.length,
      olhoEscalaY: olhosJogador.length ? olhosJogador[0].olho.scale.y : null,
      piscando: performance.now() < piscandoAte,
      bracos: bracosJogador.length,
      // 🎉 a lanterna (e a luz do jogador) mora dentro do pivô do braço
      // direito: luzPaiBraco confirma o parentesco e luzRepouso é a
      // posição dela em repouso no espaço do modelo (0,95, 0,12 — a
      // mesma de antes da mudança, para a luz não ter andado).
      luzPaiBraco: luzJogador ? luzJogador.parent === bracosJogador[1] : null,
      luzRepouso: luzJogador && bracosJogador[1] ? [
        +(bracosJogador[1].position.x + luzJogador.position.x).toFixed(2),
        +(bracosJogador[1].position.y + luzJogador.position.y).toFixed(2)] : null,
      gestoAtivo: gestoRestante > 0,
      gestoNivel,
      gestoRestante,
      gestoDuracao,
      gestoBracoZ: bracosJogador.length ? bracosJogador[0].rotation.z : null,
      gestoModeloY: modeloJogador ? modeloJogador.position.y : null,
      gestoEscalaY: modeloJogador ? modeloJogador.scale.y : null,
      // 😖 Reação ao roubo: reacaoAtiva = o entregador está reagindo ao
      // roubo · reacaoModeloZ = o tremor lateral (0 em repouso — é o
      // único canal que só a reação escreve) · roubosSom = quantos sons
      // de roubo já tocaram (o braço, o modeloY e a escalaY são os
      // mesmos canais do gesto e já são lidos acima).
      reacaoAtiva: reacaoRestante > 0,
      reacaoRestante,
      reacaoDuracao,
      reacaoModeloZ: modeloJogador ? modeloJogador.position.z : null,
      reacaoEscalaX: modeloJogador ? modeloJogador.scale.x : null,
      roubosSom: Audio3.roubosSom(),
      vagalumeAsas: vagalume ? vagalume.asas.length : null,
      vagalumeAsaX0: vagalume && vagalume.asas.length ? vagalume.asas[0].piv.rotation.x : null,
      vagalumeOlhos: vagalume ? vagalume.olhos.length : null,
      vagalumeCorpoEscala: vagalume ? vagalume.corpo.scale.x : null,
      comedores: comedores3d.map(c => ({
        perseguindo: c.perseguindo,
        fase: c.fase,
        olhoEscala: c.olhosC.length ? c.olhosC[0].scale.x : null,
        olhoBrilho: c.olhosC.length ? c.olhosC[0].material.emissiveIntensity : null,
        corpoX: c.corpo.scale.x,
        tremor: performance.now() < c.tremorAte,
        rotZ: c.grupo.rotation.z,
      })),
    }),
    // força um piscar agora (só para o teste) e adia o próximo piscar
    // natural por 10s, para o teste medir o fechar e o abrir sem um
    // piscar sorteado entrar no meio da medição
    piscarAgora: () => {
      piscandoAte = performance.now() + PERSONAGENS.piscar.duracao * 1000;
      proximoPiscar = performance.now() + 10000;
      return true;
    },
    // 🎉 força o gesto de alegria agora (só para o teste medir o gesto
    // sem precisar entregar de verdade — nível 2 = gesto grande)
    forcarGesto: (nivel) => {
      if (!jogando) return false;
      iniciarGesto(nivel);
      return true;
    },
    // 😖 força a reação ao roubo agora (só para o teste medir o susto
    // sem precisar ser roubado de verdade)
    forcarReacaoRoubo: () => {
      if (!jogando) return false;
      iniciarReacaoRoubo();
      return true;
    },
    // 🧚 força a comemoração do Pirilampo agora (só para o teste medir
    // a festa sem precisar entregar de verdade — nível 2 = festa grande)
    forcarComemoracao: (nivel) => {
      if (!jogando) return false;
      return iniciarComemoracaoPirilampo(nivel);
    },
    // 🌅 Celebração da vitória: estado da festa na cena e do resumo
    // animado (só para o teste) — celebrando = a festa está rolando;
    // kCeu = nível da alvorada (0 noite, 1 sol nascido); fanfarra =
    // quantas vezes o arpejo da vitória tocou; resumo = estrelas que
    // já estalaram, total exibido e se a contagem ainda rola.
    // 🎉 final = a festa é o Grande Final da Noite 4; fogos = quantos
    // fogos dourados já estouraram nesta festa (1 na normal, 3 no final).
    estadoCelebracao: () => ({
      celebrando,
      final: celebracaoFinal,
      fogos: celebracaoFogosEstourados,
      kCeu: kCeuAtual,
      gestoNivel,
      gestoRestante,
      fanfarra: Audio3.vitoriasSom(),
      telaFim: document.getElementById('tela-fim-noite').style.display,
      jogando,
    }),
    estadoResumo: () => ({
      animando: resumoAnimando,
      estrelasTocadas: resumoEstrelasTocadas,
      estrelasTotal: resumoEstrelasTotal,
      estrelasNotas: Audio3.estrelasSom(),
      moedasTexto: document.getElementById('fim-moedas').textContent,
      estrelasQtd: document.getElementById('fim-estrelas').children.length,
      estrelasCheias: [...document.getElementById('fim-estrelas').children].filter(s => s.className.includes('cheia')).length,
      detalhe: document.getElementById('fim-detalhe').textContent,
      // 🔥 Combo paga ⭐: bônus de combo da noite/onda e o melhor combo dela
      comboBonus: comboBonusNoite,
      melhorCombo: melhorComboNoite,
      // 🌅 Preparação da manhã: ⭐ a mais que o tipo preparado pagou na noite
      preparadoBonus: preparadoBonusNoite,
    }),
    // 🌅 pula a festa agora (só para o teste medir o pulo sem tocar na tela)
    pularCelebracao: () => { encerrarCelebracao(); return !celebrando; },
    // 🌅 pula o resumo animado agora (só para o teste medir o pulo)
    pularResumo: () => { finalizarResumo(); return !resumoAnimando; },
    // 🎵 Música reativa: nível da tensão (0 calmo, 1 alerta, 2
    // perseguição), pulsos da batida e se a música está ligada; comedores
    // e distComedor para o teste confirmar o que dispara cada nível —
    // e o tema da noite (🎵 Música por noite: noite, raiz, andamento,
    // volume, brilho, acordes tocados, último acorde e o pulso da
    // tensão transposto) — só para o teste
    estadoMusica: () => ({
      nivel: Audio3.nivelTensao(),
      pulsos: Audio3.pulsosTensao(),
      musicaLigada: !!save.config.musica,
      comedores: comedores3d.length,
      perseguindo: comedores3d.some(c => c.perseguindo),
      distComedor: comedores3d.length ? Math.min(...comedores3d.map(c => c.grupo.position.distanceTo(player.position))) : null,
      ...Audio3.estadoMusicaNoite(),
    }),
    // 🎵 toca um acorde agora e devolve quantos já tocaram (só para o teste)
    acordeAgora: () => Audio3.acordeAgora(),
    // 🎵 troca o tema da música direto (só para o teste — o jogo troca
    // sozinho no início de cada noite e na volta ao menu)
    definirMusicaNoite: (n, inf) => { Audio3.definirMusicaNoite(n, inf); return Audio3.estadoMusicaNoite(); },
    definirMusicaDia: () => { Audio3.definirMusicaDia(); return Audio3.estadoMusicaNoite(); },
    // 🎵 Música reativa: liga/desliga a música no save e aplica (só
    // para o teste — o mesmo que o botão das configurações faz)
    definirMusica: ligada => { save.config.musica = !!ligada; Audio3.setConfig(save.config); return save.config.musica; },
    // 🌙 Sons da noite: estado da ambiência (cama de grilos, pios da
    // coruja, próximo pio e se os sons estão ligados), forçar um pio
    // agora e ligar/desligar os sons no save — só para o teste
    estadoAmbiente: () => Audio3.estadoAmbiente(),
    corujaAgora: (chovendo) => Audio3.corujaAgora(chovendo),
    passaroAgora: () => Audio3.passaroAgora(),
    definirSons: ligada => { save.config.sons = !!ligada; Audio3.setConfig(save.config); return save.config.sons; },
    // ⚡ Trovão distante (só para o teste): chovendo = a noite tem
    // chuva (sem chuva não há trovão) · proximoEm = segundos até o
    // próximo clarão · nivel = quanto o céu está clareado agora (0 =
    // noite normal, 1 = pico do clarão) · flashAtivo = o clarão está
    // acontecendo · somEm = segundos até o estrondo do clarão atual
    // (-1 = nenhum pendente) · trovoes = quantos estrondos já rolaram
    // (conta em JS puro, com sons ligados) · ceuHorizonte/luzAmbiente
    // = o céu e a luz como o jogador vê agora (com o clarão aplicado).
    estadoTrovao: () => ({
      chovendo: chuvaIntensidade > 0,
      proximoEm: trovaoProximoEm,
      nivel: trovaoNivel,
      flashAtivo: trovaoTempo >= 0,
      somEm: trovaoSomEm,
      trovoes: Audio3.trovoesTocados(),
      ceuHorizonte: ceuUniformes ? '#' + ceuUniformes.corHorizonte.value.getHexString() : null,
      ceuMeio: ceuUniformes ? '#' + ceuUniformes.corMeio.value.getHexString() : null,
      luzAmbiente: luzAmb ? luzAmb.intensity : null,
    }),
    // força um trovão agora (só para o teste) — o clarão começa e o
    // estrondo chega no atraso sorteado (1–3s). Sem chuva, não faz nada.
    forcarTrovao() {
      if (chuvaIntensidade <= 0) return false;
      trovaoTempo = 0;
      trovaoSomEm = TROVAO.atrasoSomMin + Math.random() * (TROVAO.atrasoSomMax - TROVAO.atrasoSomMin);
      return true;
    },
    // 🦉 Coruja do bairro: estado (visível, pousada/voando, casa do
    // poleiro, posição, cabeça, gesto do pio e asas) e pousar a coruja
    // numa casa à escolha (só para o teste). piando = o gesto do pio
    // está ativo agora · cabecaPitch = inclinação da cabeça (-0,5 no
    // pio) · asaAngulo = abertura da asa (|rotação|, 0,15 dobrada,
    // ~1,05 batendo no voo).
    estadoCoruja: () => (!coruja ? null : {
      visivel: coruja.grupo.visible,
      estado: corujaEstado,
      casa: corujaCasa,
      x: coruja.grupo.position.x, y: coruja.grupo.position.y, z: coruja.grupo.position.z,
      cabecaYaw: coruja.cabeca.rotation.y,
      cabecaPitch: coruja.cabeca.rotation.x,
      piando: performance.now() < corujaPioAte,
      asaAngulo: coruja.asas.length ? Math.abs(coruja.asas[0].piv.rotation.z) : null,
      assustadas: corujasNoite,
      total: save.estatisticas.corujas || 0,
      jogador: player ? { x: player.position.x, y: player.position.y, z: player.position.z } : null,
    }),
    pousarCoruja: (i) => {
      if (!coruja || !casas3d[i]) return false;
      corujaCasa = i;
      corujaEstado = 'pousada';
      corujaVooT = 0;
      corujaGracaAte = 0;
      corujaPioAte = 0;
      coruja.grupo.position.copy(poleiroCasa(casas3d[i]));
      coruja.grupo.rotation.set(0, 0, 0);
      coruja.cabeca.rotation.set(0, 0, 0);
      coruja.grupo.visible = true;
      return true;
    },
    // 🔦 Luz do sonho: estado (visível, cor, força do brilho, casa-alvo
    // e distância até ela) e esvaziar a mochila (só para o teste).
    // visivel = halo e poça acesos · proximidade = 0 longe (a 60u ou
    // mais) a 1 colado na casa · alvoCasa = índice da casa-alvo, ou -1
    // quando o alvo é a Agência (voltar para recarregar).
    estadoLuzSonho: () => {
      if (!luzSonho) return null;
      const alvo = alvoLuzSonho();
      return {
        visivel: luzSonho.halo.visible && luzSonho.poca.visible,
        haloVisivel: luzSonho.halo.visible,
        pocaVisivel: luzSonho.poca.visible,
        cor: luzSonho.corAtual,
        opacidade: luzSonho.haloMat.opacity,
        escala: luzSonho.halo.scale.x,
        pocaRaio: luzSonho.poca.scale.x,
        pocaOpacidade: luzSonho.pocaMat.opacity,
        proximidade: alvo ? 1 - Math.min(1, alvo.dist / LUZ_SONHO.distMax) : null,
        distAlvo: alvo ? alvo.dist : null,
        alvoCasa: alvo ? (alvo.casa ? casas3d.indexOf(alvo.casa) : -1) : null,
        mochila: mochila.length,
      };
    },
    esvaziarMochila: () => { mochila = []; return true; },
    // teletransporta o jogador (só para o teste do Pirilampo seguir ele)
    moverJogador: (x, y, z) => { if (!player) return false; player.position.set(x, y, z); vel.set(0, 0, 0); return true; },
    // 📦 ENTREGAR legível: a janela de uma casa (só para o teste medir
    // a dica e o botão perto da janela, com e sem o sonho na mochila)
    janelaDe: i => {
      const c = casas3d[i];
      return c && c.janelaPos ? {
        x: c.janelaPos.x, y: c.janelaPos.y, z: c.janelaPos.z,
        pedido: c.pedido ? c.pedido.id : null, nome: c.pedido ? c.pedido.nome : null,
        entregue: !!c.entregue, frente: c.frente,
      } : null;
    },
    // 🪟 Morador na janela: estado, forçar o morador de uma casa a
    // aparecer (só para o teste) e esconder todos (só para o teste).
    // brilhoCor = cor do brilho da janela · bracoZ = ângulo do braço
    // (muda a cada frame enquanto acena) · escala = tamanho do grupo
    estadoMorador: () => ({
      ativos: moradores3d.length,
      visiveis: moradores3d.filter(m => m.grupo.visible).length,
      ativo: !!moradorAtivo,
      casa: moradorAtivo ? casas3d.indexOf(moradorAtivo.casa) : null,
      t: moradorAtivo ? moradorAtivo.t : null,
      duracao: moradorAtivo ? moradorAtivo.duracao : null,
      especial: moradorAtivo ? moradorAtivo.especial : null,
      brilho: moradorAtivo ? moradorAtivo.m.brilho.material.opacity : null,
      brilhoCor: moradorAtivo ? '#' + moradorAtivo.m.brilho.material.color.getHexString() : null,
      bracoZ: moradorAtivo ? moradorAtivo.m.braco.rotation.z : null,
      escala: moradorAtivo ? moradorAtivo.m.grupo.scale.x : null,
      acenosNoite,
      totalEstatisticas: save.estatisticas.acenos,
      moradores: moradores3d.map((m, i) => ({
        casa: i, visivel: m.grupo.visible,
        x: m.grupo.position.x, y: m.grupo.position.y, z: m.grupo.position.z,
        filhos: m.grupo.children.length,
      })),
    }),
    mostrarMoradorTeste: (idx, especial = false) => {
      const c = casas3d[idx];
      if (!c) return false;
      mostrarMorador(c, especial);
      return true;
    },
    limparMoradores: () => { esconderMoradores(); return true; },
    // 🪟 Janelas vivas — a rotina na janela: estado por casa (só para
    // o teste medir a rotina sem navegador) — pedido/entregue (a base
    // da derivação), estado ('nenhum' | 'esperando' | 'trabalhando' |
    // 'dormindo'), trabalhando (o sprite do acordado usa a textura
    // trabalhando — sentada, com a lamparina — em vez da em pé) e a
    // visibilidade/geometria dos 3 sprites (posição, escala, ordem de
    // desenho e depthWrite do acordado; y e opacidade do "Z").
    estadoRotinaJanelas: () => ({
      casas: casas3d.map((c, i) => {
        const s = silhuetasRotina[i];
        const spr = sp => sp ? {
          visivel: sp.visible,
          x: sp.position.x, y: sp.position.y, z: sp.position.z,
          escalaX: sp.scale.x, escalaY: sp.scale.y,
          ordem: sp.renderOrder, depthWrite: sp.material.depthWrite,
          opacidade: sp.material.opacity,
        } : null;
        return {
          casa: i, x: c.x, z: c.z, frente: c.frente,
          altura: c.altura, largura: c.largura,
          pedido: c.pedido ? c.pedido.id : null, entregue: !!c.entregue,
          estado: s ? s.estado : null, zT: s ? s.zT : null,
          // 🕰️ trabalhando = o sprite do acordado desta casa usa a
          // textura trabalhando (a identidade do mapa prova qual
          // silhueta o jogador vê — em pé ou sentada com a lamparina)
          trabalhando: !!(s && s.acordado && s.acordado.material.map === texSilhuetaTrabalhando),
          acordado: spr(s && s.acordado),
          dormindo: spr(s && s.dormindo),
          z: spr(s && s.z),
        };
      }),
    }),
    // Voo e pilotagem: estado do voo (velocidade, FOV, inclinação, arfagem,
    // rumo e joystick) e do tutorial (passo e texto na tela), zona morta
    // pura (sem tocar no joystick) e controle do joystick/teclas — só
    // para o teste verificar a física nova sem navegador.
    estadoVoo: () => ({
      vel: vel.length(), velX: vel.x, velY: vel.y, velZ: vel.z,
      // ⚖️ afinação do teto por arrasto: o arrasto com entrada em vigor
      // (aceleracao / teto) — o teste mede se ele casa com a asa e o turbo
      arrastoVoo,
      // 🕊️ mergulho: orçamento extra de velocidade no momento, se o
      // jogador está mergulhando e se o "fiu" deste mergulho já tocou
      mergulhoExtra, mergulhando: vel.y < MERGULHO.velYMin, mergulhoAtivo,
      mergulhosSom: Audio3.mergulhosSom(),
      fov: camera ? camera.fov : null,
      fovBase: camera ? fovBase() : null,
      aspecto: camera ? camera.aspect : null,
      rumo, pitch: player ? player.rotation.x : null,
      banco: player ? player.rotation.z : null,
      joyDx: joy.dx, joyDy: joy.dy,
      // 🎯 direção firme: taxa de giro aplicada e lateral filtrado (só
      // para o teste medir a direção firme sem navegador)
      giro: giroAtual, joyLatSuave: joyLateralSuave,
      jogador: player ? { x: player.position.x, y: player.position.y, z: player.position.z } : null,
      olhar: { x: olharSuave.x, y: olharSuave.y, z: olharSuave.z },
      // 🎥 câmera com antecipação vertical: altura da câmera e rolagem
      // nas curvas (só para o teste medir a antecipação do olhar e o
      // amortecimento vertical sem navegador). A rolagem é medida na
      // orientação real da câmera (ângulo entre o "para cima" dela e o
      // para cima nivelado ao redor da direção do olhar) — ler
      // camera.rotation.z não serve, porque o lookAt com arfagem
      // contamina o z de Euler com a guinada.
      camY: camera ? camera.position.y : null,
      camX: camera ? camera.position.x : null,
      camZ: camera ? camera.position.z : null,
      // 🎥 câmera respeita a Agência: fator de proximidade no último
      // frame (1 colado, 0 a agenciaRaio) — só para o teste medir o
      // levantamento sem navegador
      proxAg,
      rolagem: camera ? (() => {
        const v = olharSuave.clone().sub(camera.position).normalize();
        const up = new THREE.Vector3(0, 1, 0).applyQuaternion(camera.quaternion);
        const ref = new THREE.Vector3(0, 1, 0).addScaledVector(v, -v.y).normalize();
        const s = new THREE.Vector3().crossVectors(ref, up).dot(v);
        return Math.atan2(s, THREE.MathUtils.clamp(ref.dot(up), -1, 1));
      })() : null,
      stamina,
    }),
    // 🙈 o entregador fora do menu (Missão 02, Fase F, 2026-12-08): se
    // o jogador está visível na cena — só para o teste provar que o
    // menu e o resumo nunca mostram o modelo por trás do texto.
    estadoJogador: () => (player ? { visivel: player.visible, x: player.position.x, y: player.position.y, z: player.position.z } : null),
    // 🎯 Joystick flutuante (Missão 02, Fase D, 2026-12-07): o centro
    // atual da base (o ponto do toque que pilota), se o joystick está
    // ativo e a direção — só para o teste medir que a base segue o
    // polegar, sem navegador.
    estadoJoy: () => ({ ativo: joy.ativo, cx: joy.cx, cy: joy.cy, dx: joy.dx, dy: joy.dy }),
    // 💨 Vento e velocidade visíveis: estado dos traços de vento (só
    // para o teste) — proj0 = projeção do traço 0 na direção do rumo
    // (diminui quando o traço corre para trás, em relação ao jogador)
    estadoVento: () => {
      if (!ventoPts) return null;
      const fx = Math.sin(rumo), fz = Math.cos(rumo);
      const t0 = ventoTracos[0] || null;
      return {
        visivel: ventoPts.visible,
        tracos: ventoTracos.length,
        opacidade: ventoPts.material.opacity,
        ventoSonoro: Audio3.ventoAlvo(),
        proj0: t0 ? t0.x * fx + t0.z * fz : null,
        traco0: t0 ? { x: t0.x, y: t0.y, z: t0.z } : null,
        // comprimento do traço 0 (distância cabeça-cauda no buffer):
        // cresce com a velocidade — o vento "estica" no turbo
        comp0: (() => {
          const a = ventoPts.geometry.attributes.position.array;
          const dx = a[3] - a[0], dy = a[4] - a[1], dz = a[5] - a[2];
          return Math.sqrt(dx * dx + dy * dy + dz * dz);
        })(),
      };
    },
    estadoTutorial: () => ({
      ativo: tutorial.ativo, passo: tutorial.passo,
      texto: document.getElementById('dica-voo').textContent,
      visivel: document.getElementById('dica-voo').style.display,
      noitesCompletas: save.estatisticas.noites,
    }),
    forcarTutorial: () => { iniciarTutorial(); return tutorial.ativo; },
    // Introdução e tutorial guiado: estado das guias e da intro, abrir
    // a intro num modo, redefinir as guias e voltar a ser jogador novo
    // (só para o teste)
    estadoGuias: () => ({
      guias: save.guias ? { intro: save.guias.intro, turbo: save.guias.turbo, comedor: save.guias.comedor, mergulho: save.guias.mergulho } : null,
      guiaAtiva,
      texto: document.getElementById('dica-guia').textContent,
      visivel: document.getElementById('dica-guia').style.display,
    }),
    // 🧳 Guia da mochila vazia: o que a linha da guia mostra, se a seta
    // aponta a Agência e a escala dela (só para o teste)
    estadoGuiaMochila: () => ({
      visivel: document.getElementById('dica-guia').style.display,
      texto: document.getElementById('dica-guia').textContent,
      pulso: document.getElementById('dica-guia').classList.contains('guia-mochila'),
      mochila: mochila.length,
      alvoAgencia: setaAlvoAgencia,
      escalaSeta: setaGuia ? setaGuia.scale.x : null,
    }),
    estadoIntro: () => ({
      visivel: document.getElementById('tela-intro').style.display,
      menu: document.getElementById('tela-inicial').style.display,
      titulo: document.getElementById('intro-titulo').textContent,
      comecar: document.getElementById('btn-intro-comecar').style.display,
      voltar: document.getElementById('btn-intro-voltar').style.display,
      jogadorNovo: ehJogadorNovo(),
    }),
    mostrarIntro: modo => { mostrarIntro(modo); return document.getElementById('tela-intro').style.display; },
    redefinirGuias: () => { save.guias = { intro: false, turbo: false, comedor: false, mergulho: false }; Save.save(save); esconderGuia(); return true; },
    redefinirJogadorNovo: () => { save.estatisticas.noites = 0; save.noite = 1; save.guias = { intro: false, turbo: false, comedor: false, mergulho: false }; Save.save(save); esconderGuia(); return true; },
    esconderGuia: () => { esconderGuia(); return true; },
    posAgencia: () => agenciaPos ? { x: agenciaPos.x, y: agenciaPos.y, z: agenciaPos.z } : null,
    zonaMorta: (dx, dy) => aplicarZonaMorta(dx, dy),
    definirJoy: (dx, dy) => { joy.dx = dx; joy.dy = dy; return true; },
    // 🛫 Voo Rasante: aponta o rumo do jogador (só para o teste voar
    // ao longo da rua principal, sem depender do rumo inicial da noite)
    definirRumo: r => { rumo = r; rumoAlvo = r; return rumo; },
    segurarTecla: code => { teclas[code] = true; return true; },
    soltarTecla: code => { teclas[code] = false; return true; },
    segurarBotaoVoo: chave => { botoesVoo[chave] = true; return true; },
    soltarBotaoVoo: chave => { botoesVoo[chave] = false; return true; },
    // volta ao menu (só para o teste verificar que o Pirilampo some)
    voltarMenu: () => { voltarMenu(); return true; },
    // 🧹 Toast sobre o menu: o toast visível, o texto e o temporizador pendente (só para o teste)
    estadoMsg: () => ({ visivel: $('msg').style.opacity, texto: $('msg').textContent, temporizador: msg._t }),
    // 🔔 Confirmar antes de sair da noite: o botão armado, os textos e o subtítulo (só para o teste)
    estadoPausa: () => ({
      confirmar: pausaConfirmar,
      menuTexto: $('btn-pausa-menu').textContent,
      menuArmado: $('btn-pausa-menu').classList.contains('armado'),
      reiniciarTexto: $('btn-reiniciar-noite').textContent,
      reiniciarArmado: $('btn-reiniciar-noite').classList.contains('armado'),
      subTexto: $('pausa-sub').textContent,
      pausado,
    }),
    definirVagalume: on => { save.config.vagalume = !!on; Save.save(save); if (vagalume) vagalume.grupo.visible = !!on && jogando; return save.config.vagalume; },
    // Desafio Diário: estado de hoje, forçar um desafio, simular outro
    // dia e redesenhar o cartão do menu (só para o teste)
    estadoDesafio: () => Desafio.estado(save),
    forcarDesafio: (id, manter) => Desafio.forcar(save, id, manter),
    desafioEmDia: data => Desafio.garantirHoje(save, data),
    simularData: data => Desafio.definirDataSimulada(data),
    escolherDificuldadeDesafio: nivel => Desafio.escolherDificuldade(save, nivel),
    opcoesDesafio: () => Desafio.opcoes(save),
    // Asas de Sonho: estado da coleção, comprar e equipar (só para o
    // teste). Comprar cobra as ⭐, guarda na coleção e já equipa.
    estadoAsas: () => ({
      compradas: (save.asas.compradas || []).slice(),
      equipada: save.asas.equipada,
      total: ASAS.length,
      corAsa: asas.length && asas[0].mat ? '#' + asas[0].mat.color.getHexString() : null,
      matizAsa: asas.length && asas[0].mat ? asas[0].mat.color.getHSL({}).h : null,
      moedas: save.moedas,
    }),
    comprarAsa: id => {
      const asa = ASAS.find(a => a.id === id);
      if (!asa || save.asas.compradas.includes(id)) return false;
      if (save.moedas < asa.preco) return false;
      save.moedas -= asa.preco;
      save.asas.compradas.push(id);
      save.asas.equipada = id;
      Save.save(save);
      aplicarAsaEquipada();
      return true;
    },
    equiparAsa: id => {
      if (!save.asas.compradas.includes(id)) return false;
      save.asas.equipada = id;
      Save.save(save);
      aplicarAsaEquipada();
      return true;
    },
    // Rastros de Sonho: estado da coleção, comprar e equipar (só para o
    // teste). Comprar cobra as ⭐, guarda na coleção e já equipa.
    estadoRastros: () => ({
      comprados: (save.rastros.comprados || []).slice(),
      equipado: save.rastros.equipado,
      total: RASTROS.length,
      corUltima: rastroCorUltima,
      puffs: particulas.filter(p => p.rastro).length,
      moedas: save.moedas,
    }),
    comprarRastro: id => {
      const rastro = RASTROS.find(r => r.id === id);
      if (!rastro || save.rastros.comprados.includes(id)) return false;
      if (save.moedas < rastro.preco) return false;
      save.moedas -= rastro.preco;
      save.rastros.comprados.push(id);
      save.rastros.equipado = id;
      Save.save(save);
      return true;
    },
    equiparRastro: id => {
      if (!save.rastros.comprados.includes(id)) return false;
      save.rastros.equipado = id;
      Save.save(save);
      return true;
    },
    darMoedas: n => { save.moedas += n; Save.save(save); return save.moedas; },
    moedas: () => save.moedas,
    mostrarDesafioMenu: () => { mostrarDesafioMenu(); return true; },
    // Álbum de Sonhos: estado da coleção, registrar um tipo e redesenhar
    // o cartão do menu (só para o teste)
    estadoAlbum: () => Album.estado(save),
    registrarAlbum: id => Album.registrar(save, id),
    zerarAlbum: () => { save.album = { tipos: [], recompensa: false }; Save.save(save); },
    mostrarAlbumMenu: () => { mostrarAlbumMenu(); return true; },
    // 📖 Histórias dos Moradores: estado da coleção, revelar um
    // capítulo, zerar (só para o teste) e redesenhar o cartão do menu
    estadoHistorias: () => Historias.estado(save),
    revelarHistoria: idx => Historias.revelar(save, idx),
    zerarHistorias: () => { save.historias = { caps: {}, recompensa: {}, ultima: null }; Save.save(save); },
    mostrarHistoriasMenu: () => { mostrarHistoriasMenu(); return true; },
    // 🏅 Títulos de Entregador: estado do título, ajuste do contador de
    // entregas (só para o teste — deixa o save no marco certo, com o
    // título correspondente) e render do cartão do menu (só para o teste)
    estadoTitulos: () => {
      const t = Titulos.estado(save);
      return {
        indice: t.indice, icone: t.icone, nome: t.nome, entregas: t.entregas,
        tituloSalvo: t.tituloSalvo, maximo: t.maximo,
        proximo: t.proximo ? t.proximo.nome : null,
        faltam: t.proximo ? t.proximo.faltam : 0,
        bonusProximo: t.proximo ? t.proximo.bonus : 0,
        moedas: save.moedas,
        msg: document.getElementById('msg').textContent,
        fimDetalhe: document.getElementById('fim-detalhe').textContent,
      };
    },
    definirEntregas: n => {
      save.estatisticas.entregas = n;
      save.titulo = Titulos.indicePara(n);
      Save.save(save);
      return true;
    },
    mostrarTituloMenu: () => { mostrarTituloMenu(); return document.getElementById('titulo-menu').innerHTML; },
    // 🏠 Painel da Agência: redesenhar o cartão e ler o HTML, e abrir a
    // Loja pelo painel (só para o teste)
    mostrarPainelMenu: () => { mostrarPainelMenu(); return document.getElementById('painel-menu').innerHTML; },
    abrirLojaDoMenu: () => { abrirLojaDoMenu(); return document.getElementById('tela-loja').style.display; },
    // 📈 Nível de Entregador: ganchos do teste — definir o XP ou o
    // nível direto (o nível é recalculado do XP), ler o estado e ganhar
    // XP pelo caminho do jogo (soma no xpNoite e guarda as subidas)
    mostrarNivelMenu: () => { mostrarNivelMenu(); return document.getElementById('nivel-menu').innerHTML; },
    definirXp: xp => { const nv = Nivel.garantir(save); nv.xp = Math.max(0, Math.floor(xp) || 0); nv.nivel = Nivel.nivelPara(nv.xp); Save.save(save); return Nivel.estado(save); },
    definirNivel: n => { const nv = Nivel.garantir(save); nv.xp = Nivel.xpAcumulado(n); nv.nivel = Nivel.nivelPara(nv.xp); Save.save(save); return Nivel.estado(save); },
    estadoNivel: () => Object.assign(Nivel.estado(save), { xpNoite, niveisSubidos: niveisSubidosNoite.slice() }),
    ganharXpTeste: qtd => ganharXp(qtd),
    // 🎯 Missões: estado, registrar um evento pelo caminho do jogo
    // (paga ⭐ e XP, avisa e guarda para o resumo), forçar o progresso
    // para meta − 1, zerar e redesenhar o cartão do menu (só para o teste)
    estadoMissoes: () => Missoes.estado(save),
    missoesFeitas: () => [...save.missoes.feitas],
    estadoMissao: id => { const m = Missoes.porId(id); return m ? { id: m.id, texto: m.texto, meta: m.meta, progresso: Missoes.progresso(save, m), feita: Missoes.concluida(save, m) } : null; },
    registrarMissaoTeste: (tipo, valor, avisar) => registrarMissao(tipo, valor, avisar),
    forcarMissao: id => Missoes.forcar(save, id),
    zerarMissoes: () => Missoes.zerar(save),
    mostrarMissoesMenu: () => { mostrarMissoesMenu(); return document.getElementById('missoes-menu').innerHTML; },
    // Oficina de Sonhos: estado, melhorar, lapidar, abrir a tela,
    // forçar um pedido de um tipo e entregar um tipo (só para o teste)
    estadoOficina: () => Oficina.estado(save),
    melhorarSonho: id => Oficina.melhorar(save, id),
    lapidarSonho: id => Oficina.lapidar(save, id),
    // ✨ Criação de Sonhos: estado, criar (com o som), forçar elementos
    // e forçar um sonho pronto (só para o teste)
    estadoCriacao: () => Criacao.estado(save),
    criarSonho: id => { const r = Criacao.criar(save, id); if (r.ok) { Audio3.criacao(); registrarMissao('criado', 1); } return r; },
    sonsCriacao: () => Audio3.criacoesSom(),
    definirElementos: mapa => {
      const c = Criacao.garantir(save);
      Object.keys(mapa || {}).forEach(k => {
        if (SONHOS.some(s => s.id === k)) c.elementos[k] = Math.max(0, Math.min(CRIACAO.tetoElemento, Math.floor(mapa[k])));
      });
      Save.save(save); return true;
    },
    definirPronto: id => {
      const c = Criacao.garantir(save);
      c.pronto = Criacao.receita(id) ? id : null; Save.save(save); return c.pronto;
    },
    // Desbloqueios cruzados da fatia 2 (só para o teste): forçar o
    // nº de sonhos criados, as entregas totais da carreira e completar
    // a história de um morador (os 3 capítulos de uma vez)
    definirCriados: n => {
      const c = Criacao.garantir(save);
      c.criados = Math.max(0, Math.floor(n || 0)); Save.save(save); return c.criados;
    },
    completarHistoria: idx => {
      const h = Historias.garantir(save);
      h.caps[idx] = HISTORIAS.capitulosPorMorador; Save.save(save); return Historias.estado(save).completos;
    },
    mostrarOficina: origem => { mostrarOficina(origem || 'menu'); return document.getElementById('tela-oficina').style.display; },
    definirUltimaNoite: mapa => { Oficina.garantir(save).ultimaNoite = Object.assign({}, mapa); Save.save(save); return true; },
    // Força um pedido de um tipo na primeira casa pendente (só para o
    // teste): troca o pedido, limpa dourado/relâmpago se era aquela casa
    // e reconstrói o marcador — como forcarDourado faz para o dourado
    forcarPedido: tipoId => {
      if (!SONHOS.some(s => s.id === tipoId)) return null;
      const alvo = casas3d.find(c => c.pedido && !c.entregue);
      if (!alvo) return null;
      if (alvo.dourado) { alvo.dourado = false; douradoCasa = null; douradoId = null; }
      if (alvo.relampago) { alvo.relampago = false; limparRelampago(); }
      if (alvo.marcador) scene.remove(alvo.marcador);
      // a mochila já nasce carregada (o jogador começa ao lado da
      // Agência e o loop recarrega sozinho): se o tipo antigo estava
      // nela, troca pelo tipo forçado — senão o pedido forçado nunca
      // entraria na mochila, que já está cheia
      const idxMochila = mochila.indexOf(alvo.pedido.id);
      alvo.pedido = SONHOS.find(s => s.id === tipoId);
      if (idxMochila !== -1) mochila[idxMochila] = tipoId;
      alvo.marcador = criarMarcador(alvo);
      atualizarHUD();
      return alvo;
    },
    // Entrega o pedido de um tipo: recarrega na Agência, voa até a
    // janela e entrega — usa o mesmo caminho de tentarEntregar() do jogo
    entregarTipo: tipoId => {
      if (!jogando) return null;
      const alvo = casas3d.find(c => c.pedido && c.pedido.id === tipoId && !c.entregue);
      if (!alvo) return null;
      const antes = moedasNoite;
      player.position.set(agenciaPos.x, 5, agenciaPos.z);
      tentarRecarregar();
      // ✨ o sonho criado é curinga: ele entra no lugar do tipo pedido
      if (!mochila.includes(tipoId) && !mochila.some(id => Criacao.ehCriado(id))) return { ganho: null, motivo: 'sonho não entrou na mochila' };
      player.position.copy(alvo.janelaPos);
      casaPerto = alvo;
      tentarEntregar();
      return { ganho: moedasNoite - antes, entregue: alvo.entregue };
    },
    // Recarrega a mochila na Agência e devolve o que entrou nela (só
    // para o teste verificar o HUD da mochila)
    recarregar: () => {
      if (!jogando) return null;
      player.position.set(agenciaPos.x, 5, agenciaPos.z);
      tentarRecarregar();
      atualizarHUD();
      return mochila.slice();
    },
    // Estado do marcador de um tipo: nível, lapidado e tamanho do orbe
    // (só para o teste verificar o visual da Oficina no céu) — mais a
    // identidade do orbe (tipo, pulso, anel, balanço, inclinação) e a
    // rotação atual do anel, para o teste verificar que cada tipo gira
    // no seu ritmo
    estadoMarcador: tipoId => {
      const c = casas3d.find(x => x.pedido && x.pedido.id === tipoId && !x.entregue);
      if (!c || !c.marcador) return null;
      const m = c.marcador;
      const p = m.userData.perfil || ORBES.voar;
      return {
        nivel: m.userData.nivel, lapidado: !!m.userData.lapidado,
        raioOrbe: m.userData.orbe.geometry.parameters.radius,
        tipo: m.userData.tipo, freq: p.freq, forma: p.forma,
        anel: p.anel, balanco: p.balanco, tamanho: p.tamanho,
        inclinacao: m.userData.anel.rotation.x, anelZ: m.userData.anel.rotation.z,
        escalaOrbe: m.userData.orbe.scale.x,
      };
    },
    // Pulso do orbe de um tipo num instante t (escala do orbe, sem a
    // fase da casa): puro, para o teste comparar os 7 tipos sem rodar
    // a cena — espelha a fórmula do loop principal
    pulsoOrbe: (tipoId, t) => {
      const p = ORBES[tipoId];
      if (!p) return null;
      return 1 + p.amp * (2 * ondaOrbe(p.forma, t * p.freq * Math.PI * 2) - 1);
    },
    // 🧱 Colisão suave com casas e árvores: estado dos colisores e dos
    // raspões (só para o teste) — as casas com topo por arquétipo e a
    // árvore 0, para o teste mirar nelas sem decorar as posições
    estadoColisao: () => ({
      colisores: colisores.length,
      caixas: colisores.filter(c => c.tipo === 'caixa').length,
      esferas: colisores.filter(c => c.tipo === 'esfera').length,
      cilindros: colisores.filter(c => c.tipo === 'cilindro').length,
      jogadorRaio: COLISAO.jogadorRaio,
      raspoes: save.estatisticas.raspoes || 0,
      raspoesNoite,
      copaDeslizando: escorregandoCopa,
      escorregadasCopa,
      sonsRaspao: Audio3.raspoesSom(),
      jogador: player ? { x: player.position.x, y: player.position.y, z: player.position.z } : null,
      vel: vel.length(),
      casas: casas3d.map(c => ({
        x: c.x, z: c.z, frente: c.frente, altura: c.altura, largura: c.largura,
        telhado: c.arq.telhado, topo: topoCasa(c.altura, c.arq.telhado),
        janela: c.janelaPos ? { x: c.janelaPos.x, y: c.janelaPos.y, z: c.janelaPos.z } : null,
      })),
      arvores: arvores3d.map(a => ({ x: a.x, z: a.z, copa: a.copa })),
    }),
    // define a velocidade do jogador (só para o teste mirar numa parede
    // sem precisar pilotar o joystick até lá)
    definirVel: (x, y, z) => { vel.set(x, y, z); return true; },
    // todos os alvos do céu estão fora dos colisores (só para o teste):
    // nenhum fragmento, anel, segredo, corrente ou nuvem nasce dentro de
    // uma casa ou de uma copa de árvore, onde o jogador nunca chegaria.
    // A folga é 1,5u na posição ATUAL (o alvo balança depois de nascer,
    // então o nascimento usa uma folga maior: fragmento 2,0, anel 2,1 e
    // segredo 1,9, para o balanço nunca fechar a folga para menos de 1,5)
    alvosForaDeColisao: () => {
      const fora = [];
      fragmentos3d.forEach(f => { if (!pontoLivreDeColisao(f.grupo.position.x, f.grupo.position.y, f.grupo.position.z, 1.5)) fora.push('fragmento'); });
      aneis3d.forEach(a => { if (!pontoLivreDeColisao(a.grupo.position.x, a.grupo.position.y, a.grupo.position.z, 1.5)) fora.push('anel'); });
      segredos3d.forEach(s => { if (!pontoLivreDeColisao(s.grupo.position.x, s.grupo.position.y, s.grupo.position.z, 1.5)) fora.push('segredo'); });
      correntes3d.forEach(c => { if (!pontoLivreDeColisao(c.grupo.position.x, 11, c.grupo.position.z, CORRENTES.raio)) fora.push('corrente'); });
      nevoas3d.forEach(n => { if (!pontoLivreDeColisao(n.grupo.position.x, n.grupo.position.y, n.grupo.position.z, 3)) fora.push('nuvem'); });
      return { ok: fora.length === 0, fora };
    },
    // 🧰 passo de teste com o portão da pausa (I, 2026-12-08): um quadro
    // do loop real — o mesmo quadroLoop() que loop() roda a cada quadro —
    // mas só quando o jogo está em andamento (jogando && !pausado &&
    // !celebrando), o mesmo portão do ramo do jogo dentro do loop. Na
    // pausa, no menu e no fim de noite o passo é um não-op e devolve
    // false: o mundo nunca anda por baixo do teste (a hospedada tinha o
    // gancho sem o portão e o relógio andava pausado — já mordeu duas
    // vezes: o relógio no ciclo da tecla P e o aviso de borda). Devolve
    // true quando avançou um quadro de verdade.
    passo: () => {
      if (!(jogando && player && !pausado && !celebrando)) return false;
      quadroLoop();
      return true;
    },
  };

  function criarPostesEArvores() {
    pocasLuz = 0; // recriação das árvores/postes zera o contador
    arvores3d = []; // recriação zera as árvores junto com os postes
    postes3d = []; // 💡 recriação zera os postes junto com as árvores
    const troncoMat = mat(0x5a4230);
    const folhaMat = mat(0x2c5d33);
    const posteMat = mat(0x30364a);
    // 🔍 os postes das ruas são fundidos numa só malha (mesmo material,
    // nunca se mexem) — a lâmpada continua separada, com material
    // próprio, porque é ela que escurece quando o Comedor apaga o poste
    const pecasPoste = [];
    for (let x = -64; x <= 64; x += 16) {
      [-9.5, 9.5].forEach(z => {
        if (Math.abs(x) < 8) return;
        const p = new THREE.Group();
        pecasPoste.push({ geo: new THREE.CylinderGeometry(0.14, 0.18, 5.6, 8), matriz: new THREE.Matrix4().makeTranslation(x, 2.8, z) });
        // 💡 cada lâmpada tem o material próprio (não partilhado): é ele
        // que escurece quando um Comedor apaga o poste e volta quando o
        // jogador reacende — sem ele, apagar um poste apagaria todos.
        const lampMat = new THREE.MeshStandardMaterial({ color: 0xffd9a0, emissive: 0xffb45c, emissiveIntensity: 1.6 });
        const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 12), lampMat);
        lamp.position.y = 5.7; p.add(lamp);
        p.position.set(x, 0, z); scene.add(p);
        // 🌌 poça de luz: círculo quente e suave no chão sob o poste — luz
        // falsa, sem PointLight: o bairro ganha calor sem custar FPS.
        // 💡 a poça também tem material próprio: é ela que some quando o
        // poste apaga e volta quando o jogador reacende.
        const pocaMat = new THREE.MeshBasicMaterial({ color: 0xffb45c, transparent: true, opacity: VISUAL.pocaLuz.opacidade, depthWrite: false });
        const poca = new THREE.Mesh(new THREE.CircleGeometry(VISUAL.pocaLuz.raio, 20), pocaMat);
        poca.rotation.x = -Math.PI / 2;
        poca.position.set(x, 0.06, z);
        poca.userData.pocaLuz = true;
        scene.add(poca);
        pocasLuz++;
        // 💡 o poste entra na lista dos apagáveis: lampPos é a posição
        // da lâmpada no mundo (o poste fica em y=0, a lâmpada em y=5.7)
        // — é dela que se mede a distância do Comedor e do jogador.
        postes3d.push({
          x, z, lamp, lampMat, poca, pocaMat,
          lampPos: new THREE.Vector3(x, 5.7, z),
          aceso: true, pago: false, nivel: 1, alvo: 1,
        });
      });
    }
    // os 16 postes viram 1 malha só (com a mesma sombra de antes); se a
    // função rodar de novo, a malha antiga sai antes, sem duplicar nada
    if (postesMesh) scene.remove(postesMesh);
    postesMesh = new THREE.Mesh(fundirGeometrias(pecasPoste), posteMat);
    postesMesh.castShadow = true;
    postesMesh.userData.fundido = 'postes';
    scene.add(postesMesh);
    // 🔍 as árvores também são fundidas: todos os troncos numa malha só
    // e todas as copas noutra (mesmo material, nunca se mexem) — 26
    // árvores deixam de custar 52 malhas e passam a custar 2. A lista
    // arvores3d (x, z e raio da copa) não muda: é ela que a colisão usa
    const pecasTronco = [], pecasCopa = [];
    for (let i = 0; i < 26; i++) {
      const lado = i % 2 ? 1 : -1;
      const x = -66 + (i * 5.3) % 132;
      const z = lado * (15 + (i * 7) % 20);
      if (Math.abs(x) < 9 && Math.abs(z) < 14) continue;
      pecasTronco.push({ geo: new THREE.CylinderGeometry(0.28, 0.4, 2.6, 8), matriz: new THREE.Matrix4().makeTranslation(x, 1.3, z) });
      const copaR = 2.1 + (i % 3) * 0.4;
      pecasCopa.push({ geo: new THREE.SphereGeometry(copaR, 12, 12), matriz: new THREE.Matrix4().makeTranslation(x, 4.1, z) });
      // 🧱 a árvore entra na lista de colisores: a copa é uma esfera e
      // o tronco um cilindro — o jogador não atravessa mais as árvores
      arvores3d.push({ x, z, copa: copaR });
    }
    if (troncosMesh) scene.remove(troncosMesh);
    troncosMesh = new THREE.Mesh(fundirGeometrias(pecasTronco), troncoMat);
    troncosMesh.castShadow = true;
    troncosMesh.userData.fundido = 'troncos';
    scene.add(troncosMesh);
    if (copasMesh) scene.remove(copasMesh);
    copasMesh = new THREE.Mesh(fundirGeometrias(pecasCopa), folhaMat);
    copasMesh.castShadow = true;
    copasMesh.userData.fundido = 'copas';
    scene.add(copasMesh);
    // 💧 os reflexos nascem junto com os postes (um por poste) — se a
    // função rodar de novo, criarReflexos tira os antigos antes
    criarReflexos();
  }

  // ================= 💡 POSTES APAGADOS =================
  // O Comedor apaga a luz do poste por onde passa (a poça de luz some
  // e a lâmpada escurece); voar perto do poste apagado reacende a luz.
  // A luz apagada é o sinal legível de onde o perigo esteve — e
  // reacender paga +1 ⭐ na primeira vez de cada poste por noite (na
  // Infinita, por corrida). Reacender de novo o mesmo poste não paga,
  // para não virar fazenda de ⭐. As janelas das casas continuam acesas:
  // só a rua escurece, a identidade "Noite Acolhedora" não se perde.
  function aplicarPoste(p) {
    // a lâmpada escurece e a poça some junto — sem PointLight nova, só
    // o brilho que já existe. A poça some de vez abaixo de 0,02 para
    // não deixar um disco fantasma no chão; a lâmpada apagada guarda
    // um fio de luz (nunca preto total).
    p.lampMat.emissiveIntensity = POSTES.lampadaApagada + p.nivel * (1.6 - POSTES.lampadaApagada);
    p.pocaMat.opacity = p.nivel * VISUAL.pocaLuz.opacidade;
    p.poca.visible = p.nivel > 0.02;
  }
  function apagarPoste(p) {
    if (!p.aceso) return;
    p.aceso = false; p.alvo = 0;
    explosaoMagica(p.lampPos.clone(), 0x8a5cff, 10, 2.5);
    Audio3.apagar();
    // o aviso do primeiro poste apagado da noite explica a mecânica
    // uma só vez — depois disso, a rua escura fala por si
    if (!postesAvisouApagou) {
      postesAvisouApagou = true;
      msg('💡 Um Comedor apagou um poste! Voe perto dele para reacendê-lo!');
    }
  }
  function reacenderPoste(p) {
    if (p.aceso) return;
    p.aceso = true; p.alvo = 1;
    explosaoMagica(p.lampPos.clone(), 0xffd97a, 12, 3);
    Audio3.reacender();
    if (navigator.vibrate) navigator.vibrate(20);
    if (!p.pago) {
      p.pago = true;
      const ganho = POSTES.recompensa;
      moedasNoite += ganho; save.moedas += ganho;
      if (modoInfinito) pontosInfinito += ganho;
      postesNoite++;
      save.estatisticas.postes = (save.estatisticas.postes || 0) + 1;
      mostrarPopupPontos(`+${ganho} ⭐ 💡`, p.lampPos, 'poste');
      Save.save(save);
      atualizarHUD();
    }
  }
  // Acende todos os postes na hora (menu, fim de noite, fim da corrida):
  // a rua volta a ficar quente fora da noite, sem mexer no pago.
  function acenderPostes() {
    postes3d.forEach(p => { p.aceso = true; p.alvo = 1; p.nivel = 1; aplicarPoste(p); });
  }
  // Noite nova: postes acesos, aviso zerado e o contador da noite zerado.
  // O pago só zera na noite normal ou na onda 1 da Infinita — nas ondas
  // seguintes o poste já pago não paga de novo (a corrida é uma só).
  function resetarPostes() {
    const zerarPago = !modoInfinito || ondaInfinita === 1;
    postes3d.forEach(p => { p.aceso = true; p.alvo = 1; p.nivel = 1; aplicarPoste(p); if (zerarPago) p.pago = false; });
    postesNoite = 0; postesAvisouApagou = false;
  }
  // Move os postes: o fade do apagar/acender e o reacender ao voar
  // perto. Só roda com o jogo em andamento — na pausa e no modo foto
  // os postes congelam junto com o resto (o loop só chama com jogando).
  function atualizarPostes(dt, agora) {
    if (!jogando) return;
    for (const p of postes3d) {
      if (p.nivel !== p.alvo) {
        p.nivel += (p.alvo - p.nivel) * Math.min(1, dt / POSTES.fade * 2);
        if (Math.abs(p.alvo - p.nivel) < 0.01) p.nivel = p.alvo;
        aplicarPoste(p);
      }
      if (!p.aceso && player && player.position.distanceTo(p.lampPos) <= POSTES.reacenderDist) reacenderPoste(p);
    }
  }

  function criarAgencia() {
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(13, 8, 10), mat(0x5a48c8));
    base.position.y = 4; base.castShadow = true; base.receiveShadow = true; g.add(base);
    const telhado = new THREE.Mesh(new THREE.ConeGeometry(9.6, 3.6, 4), mat(0x3a2f8f));
    telhado.position.y = 9.8; telhado.rotation.y = Math.PI / 4; telhado.castShadow = true; g.add(telhado);
    const porta = new THREE.Mesh(new THREE.BoxGeometry(3, 4.6, 0.3),
      new THREE.MeshStandardMaterial({ color: 0xffe27a, emissive: 0xffc94d, emissiveIntensity: 0.9 }));
    porta.position.set(0, 2.3, 5.1); g.add(porta);
    const placa = textoSprite('AGÊNCIA DOS SONHOS', '#3a2f8f', 40);
    placa.position.set(0, 10.6, 6.4); placa.scale.set(13, 3.2, 1); g.add(placa);
    letreiroAgencia = placa; // 🔤 Prioridade de leitura: ver estadoLeitura
    // beiral: laje que ultrapassa as paredes, sob o telhado
    const beiralAg = new THREE.Mesh(new THREE.BoxGeometry(14.4, 0.4, 11.4), mat(0x2e2560));
    beiralAg.position.y = 8.2; beiralAg.castShadow = true; g.add(beiralAg);
    // batente da porta + janelas da frente com moldura
    const batenteAg = new THREE.Mesh(new THREE.BoxGeometry(3.6, 5.0, 0.2), mat(0xf5ead0));
    batenteAg.position.set(0, 2.5, 5.06); g.add(batenteAg);
    const janAgMat = new THREE.MeshStandardMaterial({ color: 0xffd9a0, emissive: 0xffb45c, emissiveIntensity: 1.1 });
    [-4.2, 4.2].forEach(wx => {
      const mold = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.3, 0.14), mat(0xf5ead0));
      mold.position.set(wx, 5.4, 5.04); g.add(mold);
      const jan = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.9), janAgMat);
      jan.position.set(wx, 5.4, 5.12); g.add(jan);
    });
    // cúpula de cristal no topo
    const cupula = new THREE.Mesh(new THREE.SphereGeometry(2.2, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2),
      new THREE.MeshStandardMaterial({ color: 0x9fd8ff, transparent: true, opacity: 0.55, roughness: 0.15, metalness: 0.3 }));
    cupula.position.y = 11.4; g.add(cupula);
    g.position.set(-52, 0, -20);
    scene.add(g);
    agenciaPos = new THREE.Vector3(-52, 5, -13);
    // 🛡️ anel da zona segura: o círculo dourado no chão marca até onde
    // a Agência protege (1 mesh, sem luz nova) — o refúgio precisa se
    // ler no mundo, não só no HUD. Centrado no ponto de recarga, não
    // no prédio: é onde o jogador fica para carregar a mochila. O
    // pulso (calmo 0,55, protegido 0,75 ± 0,12) vive em
    // atualizarZonaSegura. O material é aditivo e a cor é o dourado
    // saturado da config — com mistura normal e opacidade baixa o anel
    // lia pálido/cinza sobre o chão escuro (sonda ao vivo, 2026-12-08).
    anelZonaMesh = new THREE.Mesh(new THREE.RingGeometry(ZONA_SEGURA.raio - 0.7, ZONA_SEGURA.raio, 48),
      new THREE.MeshBasicMaterial({ color: 0xffc93c, transparent: true, opacity: ZONA_SEGURA.opacidadeCalma, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }));
    anelZonaMesh.rotation.x = -Math.PI / 2;
    anelZonaMesh.position.set(agenciaPos.x, 0.06, agenciaPos.z);
    scene.add(anelZonaMesh);
  }

  // 🌆 Limite do voo: a borda luminosa do bairro — 4 faixas aditivas no
  // chão sobre o retângulo do clamp (x ±68, z ±46), no mesmo idioma do
  // anel da zona segura (âmbar quente, blending aditivo — sobre o chão
  // escuro da noite soma luz, nunca vira mancha cinza). As faixas
  // norte/sul cobrem os cantos (comprimento 2×68 + largura); as de
  // leste/oeste ficam entre elas (2×46) para o canto não somar duas
  // camadas. Cada faixa tem material próprio: a opacidade de cada uma
  // sobe sozinha quando o jogador chega perto daquela borda (ver
  // atualizarLimiteVoo). 4 meshes, sem luz nova, sem regra nova.
  function criarLimiteVoo() {
    limiteBordas = [];
    const geoNS = new THREE.PlaneGeometry(LIM.x * 2 + LIMITE_VOO.largura, LIMITE_VOO.largura);
    const geoLO = new THREE.PlaneGeometry(LIMITE_VOO.largura, LIM.z * 2);
    const bordas = [
      { lado: 'norte', geo: geoNS, x: 0, z: LIM.z },
      { lado: 'sul', geo: geoNS, x: 0, z: -LIM.z },
      { lado: 'leste', geo: geoLO, x: LIM.x, z: 0 },
      { lado: 'oeste', geo: geoLO, x: -LIM.x, z: 0 },
    ];
    for (const b of bordas) {
      const faixa = new THREE.Mesh(b.geo, new THREE.MeshBasicMaterial({
        color: new THREE.Color(LIMITE_VOO.cor), transparent: true,
        opacity: LIMITE_VOO.opacidadeBase, side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending, depthWrite: false,
      }));
      faixa.rotation.x = -Math.PI / 2;
      faixa.position.set(b.x, 0.06, b.z);
      scene.add(faixa);
      limiteBordas.push({ lado: b.lado, mesh: faixa });
    }
  }

  const CORES_CASAS = [0x7a5a48, 0x4a6b8a, 0x8a4a5e, 0x5e7a4a, 0x746a9a, 0x9a7a3c, 0x6b4a8a, 0x4a8a7a];
  function criarCasas() {
    casas3d = [];
    moradores3d = []; // recriação zera os moradores junto com as casas
    silhuetasRotina = []; // idem: as silhuetas da rotina são filhas das casas
    historiasJardim = []; // idem: as histórias são filhas das casas
    janelasContagem = { acesa: 0, morna: 0, apagada: 0 }; // recriação zera o contador
    // 🌌 janelas com variação de vida: nem toda casa está acordada — 60%
    // acesas (quente), 20% mornas (luz baixa) e 20% apagadas (vidro
    // escuro). O sorteio é determinístico por casa, para o bairro ser
    // sempre o mesmo (ver o padrão (i*7+k)%5 no laço das janelas).
    // 🪟 a janela apagada é um material só para o bairro todo (ela nunca
    // muda); a acesa e a morna são clonadas POR CASA, dentro do laço —
    // sem isso, uma casa não conseguiria escurecer com o perigo sem
    // apagar as janelas de todas as outras junto.
    const janelaApagada = new THREE.MeshStandardMaterial({ color: 0x2a3348, emissive: 0x1a2233, emissiveIntensity: 0.08 });
    const molduraMat = mat(0xf5ead0); // madeira clara do acabamento
    const telhadoMat = mat(0x4a3040);
    const beiralMat = mat(0x2e2233);
    const chamineMat = mat(0x6b5a52);
    const persianaMat = mat(0x33415e);
    const madeiraMat = mat(0x8a6a48); // piso e colunas da varanda
    // 🏠 Casas com identidade: materiais partilhados pelos detalhes novos
    // (ouro dos pináculos, luz quente das lanternas de jardim, cerca
    // branca, caixa d'água, pedras e arbustos) — sem luz nova, só cor e
    // brilho, para não pesar no Redmi Note 8 Pro.
    const ouroMat = new THREE.MeshStandardMaterial({ color: 0xffd34a, emissive: 0xffb02e, emissiveIntensity: 0.8 });
    const lanternaMat = new THREE.MeshStandardMaterial({ color: 0xffe0a0, emissive: 0xffb45c, emissiveIntensity: 1.2 });
    const cercaMat = mat(0xf5f0e0);
    const caixaMat = mat(0x9ab8c8);
    const pedraMat = mat(0x9a8a7a);
    const arbustoMat = mat(0x3a6a3a, { roughness: 1 });
    // 8 casas: 4 de cada lado da rua, de x=-45 a x=+45 (bairro maior, Noite 4)
    for (let i = 0; i < 8; i++) {
      const norte = i < 4;
      const x = -45 + (i % 4) * 30;
      const z = norte ? -24 : 24;
      const g = new THREE.Group();
      // 🏠 o arquétipo da casa (ver CASAS em sonhos.js): telhado, varanda,
      // jardim e chaminé próprios — a casa da Dona Lúcia não é a do Beto.
      const arq = (typeof CASAS !== 'undefined' && CASAS[i]) || { telhado: 'piramide', varanda: 'padrao', jardim: 'pedras', chamine: 'direita' };
      // 🪟 materiais de janela SÓ desta casa (acesa 1.1, morna 0.45 — os
      // mesmos valores de antes, agora por casa): é o que deixa as
      // janelas dela escurecerem com o perigo sem tocar nas outras.
      const janelaAcesa = new THREE.MeshStandardMaterial({ color: 0xffd9a0, emissive: 0xffb45c, emissiveIntensity: 1.1 });
      const janelaMorna = new THREE.MeshStandardMaterial({ color: 0xd9b47a, emissive: 0xffb45c, emissiveIntensity: 0.45 });
      // cada casa tem largura e altura próprias, para o bairro não parecer repetido
      const altura = 5 + (i % 3);
      const largura = 8.5 + (i % 3) * 0.7;
      const prof = 8;
      const frente = norte ? 1 : -1;
      const faceZ = frente * (prof / 2); // plano da parede da frente
      const base = new THREE.Mesh(new THREE.BoxGeometry(largura, altura, prof), mat(CORES_CASAS[i]));
      base.position.y = altura / 2; base.castShadow = true; base.receiveShadow = true; g.add(base);
      // beiral: laje que ultrapassa as paredes e protege da chuva, sob o telhado
      const beiral = new THREE.Mesh(new THREE.BoxGeometry(largura + 1.4, 0.35, prof + 1.4), beiralMat);
      beiral.position.y = altura + 0.15; beiral.castShadow = true; g.add(beiral);
      // 🏠 telhado: cada casa tem a sua silhueta no céu do bairro
      if (arq.telhado === 'duas-aguas') {
        // telhado de duas águas: duas águas inclinadas com cumeeira e
        // frontão triangular fechando o vão entre a parede e as águas
        const subida = 2.4, beirada = prof / 2 + 0.8; // 4.8
        const comp = Math.sqrt(beirada * beirada + subida * subida);
        const ang = Math.atan2(subida, beirada);
        [1, -1].forEach(lado => {
          const agua = new THREE.Mesh(new THREE.BoxGeometry(largura + 1.2, 0.28, comp), telhadoMat);
          agua.position.set(0, altura + 0.3 + subida / 2, frente * lado * beirada / 2);
          agua.rotation.x = frente * lado * ang; agua.castShadow = true; g.add(agua);
        });
        const triangulo = new THREE.Shape();
        triangulo.moveTo(-largura / 2, 0); triangulo.lineTo(largura / 2, 0); triangulo.lineTo(0, subida); triangulo.closePath();
        const geoFrontao = new THREE.ExtrudeGeometry(triangulo, { depth: 0.15, bevelEnabled: false });
        [1, -1].forEach(lado => {
          const frontao = new THREE.Mesh(geoFrontao, mat(CORES_CASAS[i]));
          frontao.position.set(0, altura + 0.3, frente * lado * (prof / 2 - 0.2));
          if (frente * lado < 0) frontao.rotation.y = Math.PI;
          g.add(frontao);
        });
        const cumeeira = new THREE.Mesh(new THREE.BoxGeometry(largura + 1.3, 0.22, 0.5), telhadoMat);
        cumeeira.position.y = altura + 0.3 + subida + 0.02; g.add(cumeeira);
        [-1, 1].forEach(s => {
          const bola = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), ouroMat);
          bola.position.set(s * (largura / 2 + 0.15), altura + 0.3 + subida + 0.05, 0); g.add(bola);
        });
      } else if (arq.telhado === 'inclinado') {
        // telhado de uma água só: uma laje inclinada, baixa na frente
        const laje = new THREE.Mesh(new THREE.BoxGeometry(largura + 1.2, 0.28, prof + 1.6), telhadoMat);
        laje.position.set(0, altura + 0.3 + 0.9, 0); laje.rotation.x = frente * 0.18; laje.castShadow = true; g.add(laje);
      } else if (arq.telhado === 'plano') {
        // telhado plano: laje + platibanda + caixa d'água (bem brasileira)
        const laje = new THREE.Mesh(new THREE.BoxGeometry(largura + 1.0, 0.3, prof + 1.0), telhadoMat);
        laje.position.y = altura + 0.45; laje.castShadow = true; g.add(laje);
        [[0, prof / 2 + 0.38, largura + 1.0, 0.25], [0, -(prof / 2 + 0.38), largura + 1.0, 0.25]].forEach(([px, pz, w, d]) => {
          const mureta = new THREE.Mesh(new THREE.BoxGeometry(w, 0.7, d), telhadoMat);
          mureta.position.set(px, altura + 0.95, pz); g.add(mureta);
        });
        [[largura / 2 + 0.38, 0], [-(largura / 2 + 0.38), 0]].forEach(([px, pz]) => {
          const mureta = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.7, prof + 1.0), telhadoMat);
          mureta.position.set(px, altura + 0.95, pz); g.add(mureta);
        });
        const caixa = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 1.5, 12), caixaMat);
        caixa.position.set(largura / 2 - 2.0, altura + 0.6 + 0.75, -1.5); caixa.castShadow = true; g.add(caixa);
        const tampaCaixa = new THREE.Mesh(new THREE.ConeGeometry(1.15, 0.5, 12), telhadoMat);
        tampaCaixa.position.set(largura / 2 - 2.0, altura + 0.6 + 1.5 + 0.25, -1.5); g.add(tampaCaixa);
      } else {
        // 'piramide' (e 'torre', que usa a pirâmide no corpo principal):
        // telhado piramidal com cumeeira (ornamento dourado no ápice)
        const raioTelhado = Math.max(largura, prof) / Math.SQRT2 + 0.9;
        const telhado = new THREE.Mesh(new THREE.ConeGeometry(raioTelhado, 3.4, 4), telhadoMat);
        telhado.position.y = altura + 0.3 + 1.7; telhado.rotation.y = Math.PI / 4; telhado.castShadow = true; g.add(telhado);
        const pinaculo = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 10), ouroMat);
        pinaculo.position.y = altura + 0.3 + 3.4 + 0.15; g.add(pinaculo);
        if (arq.telhado === 'torre') {
          // torreão redondo na lateral, com telhado cônico e janela redonda
          // ("olho de boi") — a casa da Luna se reconhece de qualquer lado
          const torreX = -(largura / 2 + 1.0);
          const torre = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.1, altura + 2.5, 14), mat(CORES_CASAS[i]));
          torre.position.set(torreX, (altura + 2.5) / 2, 0); torre.castShadow = true; g.add(torre);
          const coneTorre = new THREE.Mesh(new THREE.ConeGeometry(2.7, 2.6, 12), telhadoMat);
          coneTorre.position.set(torreX, altura + 2.5 + 1.3, 0); coneTorre.castShadow = true; g.add(coneTorre);
          const bolaTorre = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), ouroMat);
          bolaTorre.position.set(torreX, altura + 2.5 + 2.6 + 0.1, 0); g.add(bolaTorre);
          const aroJanela = new THREE.Mesh(new THREE.CircleGeometry(0.8, 20), molduraMat);
          aroJanela.position.set(torreX, altura - 1.6, frente * 2.02);
          if (!norte) aroJanela.rotation.y = Math.PI;
          g.add(aroJanela);
          const olhoBoi = new THREE.Mesh(new THREE.CircleGeometry(0.65, 20), janelaAcesa);
          olhoBoi.position.set(torreX, altura - 1.6, frente * 2.06);
          if (!norte) olhoBoi.rotation.y = Math.PI;
          g.add(olhoBoi);
        }
      }
      // 🏠 chaminé: a posição muda por casa — algumas têm duas, duas não têm
      const criarChamine = (cx, hCham) => {
        const cham = new THREE.Mesh(new THREE.BoxGeometry(1.1, hCham, 1.1), chamineMat);
        cham.position.set(cx, altura + 0.7 + hCham / 2, -1.2); cham.castShadow = true; g.add(cham);
        const bocaCham = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.25, 0.8), mat(0x1a1210));
        bocaCham.position.set(cx, altura + 0.7 + hCham + 0.12, -1.2); g.add(bocaCham);
        const tampaCham = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.22, 1.5), mat(0x8a7a6a));
        tampaCham.position.set(cx, altura + 0.7 + hCham + 0.32, -1.2); tampaCham.castShadow = true; g.add(tampaCham);
      };
      if (arq.chamine === 'esquerda') criarChamine(-(largura / 2 - 2.2), 2.4);
      else if (arq.chamine === 'direita') criarChamine(largura / 2 - 2.2, 2.4);
      else if (arq.chamine === 'dupla') { criarChamine(-(largura / 2 - 2.2), 2.0); criarChamine(largura / 2 - 2.2, 2.0); }
      // 'nenhuma': sem chaminé — a casa do Beto e a do Theo se aquecem de outro jeito
      // janelas iluminadas com moldura, cruzeta e peitoril — cada uma com
      // seu estado de luz: (casa*7 + janela)%5 dá 0,1,2 acesa, 3 morna e 4
      // apagada (20 acesas, 6 mornas e 6 apagadas no bairro de 8 casas).
      const wx = largura / 2 - 2.1;
      [[-wx, altura - 1.6, true], [wx, altura - 1.6, true], [-wx, 1.9, false], [wx, 1.9, false]].forEach(([jx, wy, emCima], k) => {
        const mold = new THREE.Mesh(new THREE.BoxGeometry(1.95, 2.15, 0.14), molduraMat);
        mold.position.set(jx, wy, faceZ + frente * 0.02);
        if (!norte) mold.rotation.y = Math.PI;
        g.add(mold);
        const sorteio = (i * 7 + k) % 5;
        const janelaMat = sorteio < 3 ? janelaAcesa : sorteio === 3 ? janelaMorna : janelaApagada;
        janelasContagem[sorteio < 3 ? 'acesa' : sorteio === 3 ? 'morna' : 'apagada']++;
        const j = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.7), janelaMat);
        j.position.set(jx, wy, faceZ + frente * 0.1);
        if (!norte) j.rotation.y = Math.PI;
        g.add(j);
        // cruzeta: divide o vidro em 4 quadrados, como janela de casa de verdade
        const cruzV = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.7, 0.04), molduraMat);
        cruzV.position.set(jx, wy, faceZ + frente * 0.13); g.add(cruzV);
        const cruzH = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.09, 0.04), molduraMat);
        cruzH.position.set(jx, wy, faceZ + frente * 0.13); g.add(cruzH);
        const peitoril = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.16, 0.3), molduraMat);
        peitoril.position.set(jx, wy - 1.12, faceZ + frente * 0.1); peitoril.castShadow = true; g.add(peitoril);
        // persianas laterais nas janelas de cima
        if (emCima) {
          [-1.28, 1.28].forEach(dx => {
            const pers = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.9, 0.08), persianaMat);
            pers.position.set(jx + dx, wy, faceZ + frente * 0.06); g.add(pers);
          });
        }
      });
      // porta com batente e maçaneta dourada
      const batente = new THREE.Mesh(new THREE.BoxGeometry(2.4, 3.5, 0.18), molduraMat);
      batente.position.set(0, 1.75, faceZ + frente * 0.02); g.add(batente);
      const porta = new THREE.Mesh(new THREE.BoxGeometry(1.8, 3, 0.25), mat(0x2c2135));
      porta.position.set(0, 1.5, faceZ + frente * 0.1); g.add(porta);
      const macaneta = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10),
        new THREE.MeshStandardMaterial({ color: 0xffd34a, metalness: 0.7, roughness: 0.3 }));
      macaneta.position.set(0.62, 1.5, faceZ + frente * 0.28); g.add(macaneta);
      // 🏠 varanda: cada casa recebe a sua — corrida, sacada, toldo ou a padrão
      if (arq.varanda === 'corrida') {
        // varanda corrida: ocupa a frente toda, com 4 colunas
        const piso = new THREE.Mesh(new THREE.BoxGeometry(largura + 1.6, 0.3, 2.6), madeiraMat);
        piso.position.set(0, 0.15, frente * (prof / 2 + 1.3)); piso.castShadow = true; piso.receiveShadow = true; g.add(piso);
        [-1, 1].forEach(s => [0.8, 3.4].forEach(dx => {
          const col = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 2.7, 10), molduraMat);
          col.position.set(s * (largura / 2 - dx), 1.65, frente * (prof / 2 + 2.2)); col.castShadow = true; g.add(col);
        }));
        const telhadinho = new THREE.Mesh(new THREE.BoxGeometry(largura + 2.0, 0.22, 3.0), telhadoMat);
        telhadinho.position.set(0, 3.05, frente * (prof / 2 + 1.3));
        telhadinho.rotation.x = -frente * 0.12; telhadinho.castShadow = true; g.add(telhadinho);
      } else if (arq.varanda === 'sacada') {
        // sacada no andar de cima: balcão com grade, apoiado em 2 colunas,
        // e um toldo sobre a porta no lugar da varanda de baixo
        const sacada = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.25, 1.8), madeiraMat);
        sacada.position.set(0, altura - 2.5, frente * (prof / 2 + 0.9)); sacada.castShadow = true; g.add(sacada);
        [-2.3, 2.3].forEach(cx => {
          const col = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, altura - 2.5, 8), molduraMat);
          col.position.set(cx, (altura - 2.5) / 2, frente * (prof / 2 + 1.7)); col.castShadow = true; g.add(col);
        });
        const grade = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.09, 0.09), molduraMat);
        grade.position.set(0, altura - 1.55, frente * (prof / 2 + 1.72)); g.add(grade);
        [-2.1, -0.7, 0.7, 2.1].forEach(bx => {
          const bala = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.85, 0.08), molduraMat);
          bala.position.set(bx, altura - 2.0, frente * (prof / 2 + 1.72)); g.add(bala);
        });
        [-2.76, 2.76].forEach(bx => {
          const lateral = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 1.8), molduraMat);
          lateral.position.set(bx, altura - 1.55, frente * (prof / 2 + 0.9)); g.add(lateral);
        });
        const toldo = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.18, 1.2), telhadoMat);
        toldo.position.set(0, 3.6, frente * (prof / 2 + 0.55)); toldo.rotation.x = -frente * 0.15; toldo.castShadow = true; g.add(toldo);
      } else if (arq.varanda === 'toldo') {
        // só um toldo sobre a porta, sem varanda — a casa respira mais
        const toldo = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.18, 1.2), telhadoMat);
        toldo.position.set(0, 3.6, frente * (prof / 2 + 0.55)); toldo.rotation.x = -frente * 0.15; toldo.castShadow = true; g.add(toldo);
      } else {
        // 'padrao': piso de madeira, duas colunas, telhadinho inclinado
        const piso = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.3, 2.6), madeiraMat);
        piso.position.set(0, 0.15, frente * (prof / 2 + 1.3)); piso.castShadow = true; piso.receiveShadow = true; g.add(piso);
        [-2.3, 2.3].forEach(cx => {
          const col = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 2.7, 10), molduraMat);
          col.position.set(cx, 1.65, frente * (prof / 2 + 2.2)); col.castShadow = true; g.add(col);
        });
        const telhadinho = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.22, 3.0), telhadoMat);
        telhadinho.position.set(0, 3.05, frente * (prof / 2 + 1.3));
        telhadinho.rotation.x = -frente * 0.12; telhadinho.castShadow = true; g.add(telhadinho);
      }
      // degrau na porta, em todas as casas
      const degrau = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.16, 1.0), mat(0x9a8a7a));
      degrau.position.set(0, 0.08, frente * (prof / 2 + 3.0)); g.add(degrau);
      // jardim
      const jardim = new THREE.Mesh(new THREE.PlaneGeometry(10, 5), mat(0x2e5231, { roughness: 1 }));
      jardim.rotation.x = -Math.PI / 2; jardim.position.set(0, 0.03, frente * 6.4); g.add(jardim);
      // 🏠 jardim: cada casa cuida do seu de um jeito — flores, pedras,
      // arbustos, lampioezinhos ou cerca branca
      if (arq.jardim === 'flores') {
        const coresFlor = [0xff6bd5, 0xffd34a, 0xff8a5e];
        for (let k = 0; k < 6; k++) {
          const fx = -3.6 + (k % 3) * 3.6, fz = frente * (5.2 + Math.floor(k / 3) * 2.2);
          const haste = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.55, 6), mat(0x3a6a3a));
          haste.position.set(fx, 0.28, fz); g.add(haste);
          const flor = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), mat(coresFlor[k % 3]));
          flor.position.set(fx, 0.62, fz); g.add(flor);
        }
      } else if (arq.jardim === 'pedras') {
        for (let k = 0; k < 5; k++) {
          const pedra = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.75, 0.1, 10), pedraMat);
          pedra.position.set(k % 2 ? 0.4 : -0.4, 0.06, frente * (7.4 + k * 1.4)); g.add(pedra);
        }
      } else if (arq.jardim === 'arbusto') {
        [[-(largura / 2 + 1.2), 5.5], [largura / 2 + 1.2, 5.5], [largura / 2 - 1.5, 7.8]].forEach(([ax, az]) => {
          const arb = new THREE.Mesh(new THREE.SphereGeometry(0.75, 10, 10), arbustoMat);
          arb.scale.y = 0.8; arb.position.set(ax, 0.55, frente * az); arb.castShadow = true; g.add(arb);
        });
      } else if (arq.jardim === 'lanterna') {
        [-3.2, 3.2].forEach(lx => {
          const poste = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 1.1, 8), mat(0x2e2233));
          poste.position.set(lx, 0.55, frente * 7.0); g.add(poste);
          const globo = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 10), lanternaMat);
          globo.position.set(lx, 1.25, frente * 7.0); g.add(globo);
        });
      } else if (arq.jardim === 'cerca') {
        for (let k = 0; k < 9; k++) {
          const ripa = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.95, 0.14), cercaMat);
          ripa.position.set(-4.4 + k * 1.1, 0.48, frente * 8.6); g.add(ripa);
        }
        [0.35, 0.8].forEach(ry => {
          const trilho = new THREE.Mesh(new THREE.BoxGeometry(9.9, 0.1, 0.08), cercaMat);
          trilho.position.set(0, ry, frente * 8.6); g.add(trilho);
        });
      }
      // 🪟 morador da casa: aparece na janela de cima quando o sonho
      // dele é entregue — um grupo por casa, escondido até a entrega
      const morador = criarMorador(i, altura, largura, frente, faceZ);
      g.add(morador.grupo);
      moradores3d.push(morador);
      // 🪟 rotina na janela: as 3 silhuetas da casa (acordado, dormindo
      // e o "Z") moram na mesma janela de cima — escondidas até a noite
      // dizer o estado da casa; o atualizarRotinaJanelas decide
      const silhueta = criarSilhuetaRotina(i, altura, largura, frente, faceZ);
      g.add(silhueta.acordado); g.add(silhueta.dormindo); g.add(silhueta.z);
      silhuetasRotina.push(silhueta);
      // 🌱 história do jardim: um objeto que conta quem mora ali
      criarHistoriaJardim(g, i, frente);
      // 🏠 poça de luz quente no jardim da frente: apagada até a entrega
      // (o material é só desta casa — a opacidade anima com o acordar
      // dela; o padrão é o da poça do poste, só que quente e maior)
      const pocaCasaMat = new THREE.MeshBasicMaterial({ color: 0xffb45c, transparent: true, opacity: 0, depthWrite: false });
      const pocaCasa = new THREE.Mesh(new THREE.CircleGeometry(BAIRRO_ACORDA.pocaRaio, 20), pocaCasaMat);
      pocaCasa.rotation.x = -Math.PI / 2;
      pocaCasa.position.set(0, 0.07, frente * 6.5);
      pocaCasa.visible = false;
      g.add(pocaCasa);
      g.position.set(x, 0, z);
      scene.add(g);
      casas3d.push({
        grupo: g, x, z, frente, altura, largura, arq,
        janelaPos: new THREE.Vector3(x, altura - 1.2, z + frente * 4.6),
        pedido: null, entregue: false, marcador: null, dourado: false,
        // 🪟 materiais de janela desta casa + nível de luz atual (1 = toda
        // acesa; o perigo baixa para JANELAS_PERIGO.fator e volta a 1)
        // 🏠 acordar = quanto a casa já acordou (0 apagada, 1 entregue —
        // o brilho das janelas multiplica por BAIRRO_ACORDA.brilho e a
        // poça do jardim acende junto); poca/pocaMat = a poça de luz
        janelas: { acesa: janelaAcesa, morna: janelaMorna, nivel: 1, acordar: 0, poca: pocaCasa, pocaMat: pocaCasaMat },
      });
    }
  }

  // 🌱 Histórias sem texto nos jardins: cada casa ganha UM objeto no
  // jardim da frente que conta quem mora ali — a casinha de passarinho
  // da Dona Lúcia, o banco do Seu Tonho, a cadeira de balanço da Vovó
  // Nina, a bicicleta do Beto, o regador da Dona Cida, a vara de pescar
  // do Seu Zé, o telescópio da Luna e a pipa do Theo. Sem texto, sem
  // placa e sem regra nova: o jogador lê a história no cenário (um
  // objeto deliberado lê-se como intenção; um monte de enfeite vira
  // textura). Os objetos ficam no jardim da frente — por onde passa
  // toda aproximação de entrega — e três se mexem (a pipa voa, a
  // cadeira balança, o telescópio varre o céu), porque o movimento é o
  // que o olho pega de longe. Sem luz nova, sem som novo, sem textura
  // nova — só geometria simples com materiais partilhados; os objetos
  // não têm colisor (como as flores, os arbustos e os vaga-lumes do
  // jardim: são pequenos e baixos, e o voo passa por cima deles). As
  // posições (dx, dz) vêm de HISTORIAS_JARDIM e foram escolhidas fora
  // das varandas, dos caminhos de pedra, das flores, dos arbustos, das
  // lanternas e da cerca de cada jardim.
  function criarHistoriaJardim(g, i, frente) {
    const h = (typeof HISTORIAS_JARDIM !== 'undefined' && HISTORIAS_JARDIM[i]) || null;
    if (!h) return;
    const grupo = new THREE.Group(); // filho da casa: tudo em coordenadas locais
    const dz = frente * h.dz; // o jardim fica sempre do lado da rua
    const madeira = mat(0x8a6a48), madeiraEscura = mat(0x6a4a30);
    let animado = null, corda = null, ancora = null;
    const fase = Math.random() * Math.PI * 2;
    if (h.tipo === 'passarinho') {
      // casinha de passarinho num poste: poste + caixa + telhadinho + buraquinho
      const poste = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 1.7, 8), madeiraEscura);
      poste.position.set(h.dx, 0.85, dz); grupo.add(poste);
      const caixa = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.6, 0.6), madeira);
      caixa.position.set(h.dx, 1.95, dz); caixa.castShadow = true; grupo.add(caixa);
      const telhadinho = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.4, 4), mat(0x4a3040));
      telhadinho.position.set(h.dx, 2.45, dz); telhadinho.rotation.y = Math.PI / 4; grupo.add(telhadinho);
      const buraco = new THREE.Mesh(new THREE.CircleGeometry(0.12, 12), mat(0x1a1210));
      buraco.position.set(h.dx, 1.95, dz + frente * 0.31);
      if (frente < 0) buraco.rotation.y = Math.PI;
      grupo.add(buraco);
    } else if (h.tipo === 'banco') {
      // banco de jardim: assento + encosto levemente inclinado + 2 pés
      const assento = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.12, 0.6), madeira);
      assento.position.set(h.dx, 0.55, dz); assento.castShadow = true; grupo.add(assento);
      const encosto = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.7, 0.1), madeira);
      encosto.position.set(h.dx, 1.0, dz - frente * 0.28); encosto.rotation.x = -frente * 0.12; grupo.add(encosto);
      [-0.75, 0.75].forEach(off => {
        const pe = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.55, 0.5), madeiraEscura);
        pe.position.set(h.dx + off, 0.275, dz); grupo.add(pe);
      });
    } else if (h.tipo === 'balanco') {
      // cadeira de balanço: balança de leve para frente e para trás —
      // o grupo gira em volta da linha do chão, onde os balanços tocam
      animado = new THREE.Group();
      animado.position.set(h.dx, 0, dz);
      const arco = Math.PI * 0.75;
      const geoBalanco = new THREE.TorusGeometry(0.75, 0.06, 8, 16, arco);
      geoBalanco.rotateZ(Math.PI * 1.5 - arco / 2); // arco centrado embaixo
      [-0.42, 0.42].forEach(off => {
        const balanco = new THREE.Mesh(geoBalanco, madeiraEscura);
        balanco.position.set(off, 0.75, 0); balanco.rotation.y = Math.PI / 2; animado.add(balanco);
      });
      [-0.42, 0.42].forEach(off => {
        const lateral = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.45, 0.7), madeira);
        lateral.position.set(off, 0.28, 0); animado.add(lateral);
      });
      const assento = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.09, 0.75), madeira);
      assento.position.set(0, 0.52, 0); assento.castShadow = true; animado.add(assento);
      const encosto = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.85, 0.09), madeira);
      encosto.position.set(0, 1.0, -frente * 0.32); encosto.rotation.x = -frente * 0.15; animado.add(encosto);
      grupo.add(animado);
    } else if (h.tipo === 'bicicleta') {
      // bicicleta parada no jardim: 2 rodas + quadro + guidão + selim
      const bici = new THREE.Group();
      bici.position.set(h.dx, 0, dz); bici.rotation.y = 0.5;
      [-0.55, 0.55].forEach(wx => {
        const roda = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.05, 8, 18), mat(0x1a1210));
        roda.position.set(wx, 0.5, 0); bici.add(roda);
      });
      const tubo1 = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.06, 0.06), mat(0x3a6a8a));
      tubo1.position.set(-0.05, 0.7, 0); tubo1.rotation.z = 0.38; bici.add(tubo1);
      const tubo2 = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.06, 0.06), mat(0x3a6a8a));
      tubo2.position.set(-0.35, 0.725, 0); tubo2.rotation.z = 0.84; bici.add(tubo2);
      const guidao = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.5, 8), mat(0x8a8a9a));
      guidao.position.set(0.55, 0.95, 0); guidao.rotation.x = Math.PI / 2; bici.add(guidao);
      const selim = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.06, 0.15), mat(0x1a1210));
      selim.position.set(-0.15, 0.98, 0); bici.add(selim);
      grupo.add(bici);
    } else if (h.tipo === 'regador') {
      // regador: corpo + bico inclinado para a rua + alça em arco
      const corpo = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.5, 12), mat(0x4a7ab0));
      corpo.position.set(h.dx, 0.25, dz); corpo.castShadow = true; grupo.add(corpo);
      const bico = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.09, 0.7, 8), mat(0x4a7ab0));
      bico.position.set(h.dx, 0.45, dz + frente * 0.35); bico.rotation.x = frente * 0.9; grupo.add(bico);
      const alca = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.04, 8, 12, Math.PI), mat(0x3a5a80));
      alca.position.set(h.dx, 0.5, dz); alca.rotation.y = Math.PI / 2; grupo.add(alca);
    } else if (h.tipo === 'pesca') {
      // vara de pescar fincada na grama + balde ao lado
      const vara = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 2.6, 8), madeira);
      vara.position.set(h.dx, 1.25, dz); vara.rotation.x = frente * 0.3; grupo.add(vara);
      const balde = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.24, 0.45, 12), mat(0x9a7a3c));
      balde.position.set(h.dx + 0.55, 0.225, dz + frente * 0.2); balde.castShadow = true; grupo.add(balde);
    } else if (h.tipo === 'telescopio') {
      // telescópio apontado para o céu: tripé + tubo inclinado — o
      // grupo gira devagar, varrendo o céu como quem procura estrelas
      animado = new THREE.Group();
      animado.position.set(h.dx, 0, dz);
      for (let k = 0; k < 3; k++) {
        const a = k * Math.PI * 2 / 3;
        const perna = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 1.3, 8), madeiraEscura);
        perna.position.set(Math.cos(a) * 0.28, 0.6, Math.sin(a) * 0.28);
        perna.rotation.x = -Math.sin(a) * 0.35; perna.rotation.z = Math.cos(a) * 0.35;
        animado.add(perna);
      }
      const tubo = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 1.7, 12), mat(0x2c3a5e));
      tubo.position.set(0, 1.35, 0); tubo.rotation.x = 0.9; tubo.castShadow = true; animado.add(tubo);
      grupo.add(animado);
    } else if (h.tipo === 'pipa') {
      // pipa voando sobre o jardim: losango colorido + rabiola, presa
      // por uma corda a uma estaca no chão — a corda estica a cada frame
      animado = new THREE.Group();
      animado.position.set(h.dx, 3.4, dz);
      const losango = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.4), mat(0xff5e7a, { side: THREE.DoubleSide }));
      losango.rotation.set(0.5, 0.3, Math.PI / 4); animado.add(losango);
      const rabiola = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.1, 0.02), mat(0xffd34a));
      rabiola.position.set(0, -1.05, 0); rabiola.rotation.z = 0.1; animado.add(rabiola);
      grupo.add(animado);
      ancora = new THREE.Vector3(h.dx, 0.15, dz);
      corda = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 4), mat(0xd8d0c0));
      grupo.add(corda);
      const estaca = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.35, 8), madeiraEscura);
      estaca.position.set(h.dx, 0.17, dz); grupo.add(estaca);
    }
    g.add(grupo);
    const entrada = { casa: i, tipo: h.tipo, anim: h.anim, grupo, animado, corda, ancora, fase, dx: h.dx, dz: h.dz };
    if (corda) esticarCorda(entrada); // a corda já nasce esticada até a pipa
    historiasJardim.push(entrada);
  }

  // a corda da pipa liga a estaca no chão à pipa — estica a cada frame
  // (a pipa balança, então a corda acompanha; o cilindro tem altura 1
  // e a escala y vira o comprimento).
  const _cimaCorda = new THREE.Vector3(0, 1, 0);
  const _dirCorda = new THREE.Vector3();
  function esticarCorda(h) {
    if (!h.corda || !h.animado) return;
    const a = h.ancora, b = h.animado.position;
    _dirCorda.set(b.x - a.x, b.y - a.y, b.z - a.z);
    const comp = _dirCorda.length() || 1;
    h.corda.position.set((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
    h.corda.scale.set(1, comp, 1);
    h.corda.quaternion.setFromUnitVectors(_cimaCorda, _dirCorda.multiplyScalar(1 / comp));
  }

  // 🌱 histórias do jardim: a pipa voa, a cadeira balança e o
  // telescópio varre o céu — só roda com o jogo em andamento (o loop só
  // chama com jogando && !pausado), então congela na pausa e no modo foto.
  function atualizarHistoriasJardim(dt, agora) {
    const t = agora / 1000;
    for (const h of historiasJardim) {
      if (!h.animado) continue;
      if (h.anim === 'pipa') {
        h.animado.position.x = h.dx + Math.sin(t * 0.9 + h.fase) * 0.35;
        h.animado.position.y = 3.4 + Math.sin(t * 1.3 + h.fase * 2) * 0.3;
        h.animado.rotation.z = Math.sin(t * 0.9 + h.fase) * 0.18;
        h.animado.rotation.x = 0.5 + Math.sin(t * 0.7 + h.fase) * 0.08;
        esticarCorda(h);
      } else if (h.anim === 'balanco') {
        h.animado.rotation.x = Math.sin(t * 0.7 + h.fase) * 0.05;
      } else if (h.anim === 'telescopio') {
        h.animado.rotation.y = Math.sin(t * 0.25 + h.fase) * 0.35;
      }
    }
  }

  // ================= COLISÃO SUAVE COM CASAS E ÁRVORES =================
  // 🧱 O bairro é sólido: cada casa é uma caixa (o corpo + o telhado, com
  // o topo conforme o arquétipo — a pirâmide é mais alta que a laje
  // plana), cada árvore é a copa (esfera) + o tronco (cilindro), e o
  // torreão da Luna, que sai do corpo da casa, é um cilindro próprio.
  // Nada de mesh nova, nada de luz nova: só geometria de colisão sobre
  // o modelo que já existe — 61 checagens baratas por frame, sem pesar
  // no Redmi Note 8 Pro. As varandas e os telhadinhos finos ficam fora:
  // são abertos e baixos, e o jogador passa por cima deles sem notar.
  function topoCasa(altura, telhado) {
    if (telhado === 'duas-aguas') return altura + 3.0; // cumeeira + bolas douradas
    if (telhado === 'inclinado') return altura + 2.3; // laje inclinada, borda alta
    if (telhado === 'plano') return altura + 2.7; // caixa d'água com tampa cônica
    return altura + 3.7; // 'piramide' e 'torre' (o torreão é outro colisor)
  }
  function construirColisores() {
    colisores = [];
    casas3d.forEach(c => {
      colisores.push({ tipo: 'caixa', x: c.x, z: c.z, mx: c.largura / 2, mz: 4, yMin: 0, yMax: topoCasa(c.altura, c.arq.telhado) });
      // o torreão da Luna sai do corpo da casa para o lado: cilindro próprio
      if (c.arq.telhado === 'torre') {
        colisores.push({ tipo: 'cilindro', x: c.x - (c.largura / 2 + 1.0), z: c.z, r: 2.1 + COLISAO.jogadorRaio, yMin: 0, yMax: c.altura + 5.2 });
      }
    });
    arvores3d.forEach(a => {
      colisores.push({ tipo: 'esfera', x: a.x, y: 4.1, z: a.z, r: a.copa + COLISAO.jogadorRaio });
      colisores.push({ tipo: 'cilindro', x: a.x, z: a.z, r: 0.4 + COLISAO.jogadorRaio, yMin: 0, yMax: 2.6 });
    });
  }

  // Um ponto do céu está livre quando está fora de todo colisor, com a
  // folga pedida — os alvos do céu (fragmentos, anéis, segredos,
  // correntes, nuvens) usam isto para nunca nascer dentro de uma casa
  // ou de uma copa de árvore, onde o jogador nunca conseguiria chegar
  // (a colisão empurra ele para fora antes de alcançar o alvo).
  function pontoLivreDeColisao(x, y, z, folga) {
    for (const c of colisores) {
      if (c.tipo === 'caixa') {
        if (x > c.x - c.mx - folga && x < c.x + c.mx + folga
          && z > c.z - c.mz - folga && z < c.z + c.mz + folga
          && y > c.yMin - folga && y < c.yMax + folga) return false;
      } else if (c.tipo === 'esfera') {
        const dx = x - c.x, dy = y - c.y, dz = z - c.z;
        if (dx * dx + dy * dy + dz * dz < (c.r + folga) * (c.r + folga)) return false;
      } else { // 'cilindro': círculo no plano XZ, dentro da faixa de altura
        const dx = x - c.x, dz = z - c.z;
        if (y > c.yMin - folga && y < c.yMax + folga
          && dx * dx + dz * dz < (c.r + folga) * (c.r + folga)) return false;
      }
    }
    return true;
  }

  // 🧱 Colisão suave: resolve o contato do jogador com casas e árvores.
  // Empurra o corpo para fora do colisor (ponto mais próximo, em 3D) e
  // cancela só a velocidade que aponta para dentro — o resto vira
  // deslize ao longo da parede, sem travar o jogador: voar encostado na
  // parede e contornar a casa continua fluindo. O raspão (som baixo +
  // poeira dourada + contagem nas estatísticas) só dispara ao ENCOSTAR
  // com força (impacto >= somMinimo), nunca enquanto o jogador desliza
  // grudado na parede — senão o som ficaria repetindo a cada 800 ms
  // enquanto ele empurra a parede. A fuga para dentro da caixa sai pela
  // face mais próxima, nunca pelo chão: o chão é sólido, empurrar para
  // baixo colocaria o jogador debaixo dele e o teletransporte do teste
  // (ou um frame de penetração profunda) viraria uma oscilação.
  let raspoesNoite = 0, ultimoRaspaoEm = 0, tocandoParede = false;
  // 🌳 Copa escorrega: a esfera não segura o jogador parado no topo —
  // o escorregamento conta os episódios (borda de subida) para o teste
  let escorregandoCopa = false, escorregadasCopa = 0;
  function resolverColisoes(agora) {
    if (!player) return;
    const R = COLISAO.jogadorRaio;
    let impactoMax = 0, tocando = false, deslizandoCopa = false;
    for (const c of colisores) {
      let nx = 0, ny = 0, nz = 0, pen = 0;
      if (c.tipo === 'caixa') {
        const px = Math.max(c.x - c.mx, Math.min(player.position.x, c.x + c.mx));
        const py = Math.max(c.yMin, Math.min(player.position.y, c.yMax));
        const pz = Math.max(c.z - c.mz, Math.min(player.position.z, c.z + c.mz));
        const dx = player.position.x - px, dy = player.position.y - py, dz = player.position.z - pz;
        const d = Math.hypot(dx, dy, dz);
        if (d >= R) continue;
        if (d < 1e-6) {
          // centro dentro da caixa: sai pela face mais próxima (nunca o chão)
          const ex = c.mx + R - Math.abs(player.position.x - c.x);
          const ez = c.mz + R - Math.abs(player.position.z - c.z);
          const et = c.yMax + R - player.position.y;
          if (ex <= ez && ex <= et) { nx = player.position.x >= c.x ? 1 : -1; pen = ex; }
          else if (ez <= et) { nz = player.position.z >= c.z ? 1 : -1; pen = ez; }
          else { ny = 1; pen = et; }
        } else { nx = dx / d; ny = dy / d; nz = dz / d; pen = R - d; }
      } else if (c.tipo === 'esfera') {
        const dx = player.position.x - c.x, dy = player.position.y - c.y, dz = player.position.z - c.z;
        const d = Math.hypot(dx, dy, dz);
        // 🌳 a casca do escorregamento vai 0,3u para fora da esfera: andar
        // ao longo da tangente afasta o jogador da superfície em 2ª ordem,
        // e sem a casca o contato se perderia no quadro seguinte e o freio
        // pararia o deslize. Fora da esfera só o escorregamento age — o
        // empurrão e o raspão continuam só dentro dela (d < r).
        if (d >= c.r + COLISAO.copa.casca) continue;
        if (d < 1e-6) { ny = 1; pen = c.r; }
        else { nx = dx / d; ny = dy / d; nz = dz / d; pen = c.r - d; }
        // 🌳 a copa escorrega: o contato por cima (ny alto) é o topo da
        // esfera — redondo, sem plataforma. Em vez de segurar o jogador
        // parado, a copa impõe uma velocidade mínima ao longo da tangente
        // à esfera (para fora e para baixo): ele desliza pela lateral da
        // copa até o chão. A tangente é perpendicular à normal, então o
        // empurrão da colisão não cancela o deslize — e andar ao longo
        // da tangente mantém o contato com a esfera, em vez de sair dela
        // no quadro seguinte (só empurrar para o lado deixaria o jogador
        // pairando sobre a copa, sem contato e sem descer). Perto do topo
        // exato não há direção definida — o rumo do jogador decide para
        // que lado escorregar. Voando rápido não muda nada (a velocidade
        // ao longo da tangente já passa de velMin).
        if (ny > COLISAO.copa.nyMin) {
          let ex = player.position.x - c.x, ez = player.position.z - c.z;
          let h = Math.hypot(ex, ez);
          if (h < COLISAO.copa.folgaEixo) { ex = Math.sin(rumo); ez = Math.cos(rumo); h = 1; }
          else { ex /= h; ez /= h; }
          // tangente à esfera: o horizontal para fora menos a parte ao
          // longo da normal (a tangente aponta para fora e para baixo)
          const un = ex * nx + ez * nz;
          let tx = ex - un * nx, ty = -un * ny, tz = ez - un * nz;
          const tl = Math.hypot(tx, ty, tz) || 1;
          tx /= tl; ty /= tl; tz /= tl;
          const aoLongo = vel.x * tx + vel.y * ty + vel.z * tz;
          if (aoLongo < COLISAO.copa.velMin) {
            const falta = COLISAO.copa.velMin - aoLongo;
            vel.x += tx * falta; vel.y += ty * falta; vel.z += tz * falta;
            // o episódio conta só quando o deslize empurra de verdade —
            // só estar em contato por cima, sem impor velocidade, não é
            // escorregar (senão o contador marcaria até com velMin 0)
            deslizandoCopa = true;
          }
        }
        // fora da esfera (só na casca): o escorregamento já agiu — o
        // empurrão e o raspão não valem aqui, senão o jogador seria
        // empurrado para fora da casca sem nunca ter encostado na copa
        if (d >= c.r) continue;
      } else { // 'cilindro': círculo no plano XZ, dentro da faixa de altura
        if (player.position.y < c.yMin - R || player.position.y > c.yMax + R) continue;
        const dx = player.position.x - c.x, dz = player.position.z - c.z;
        const d = Math.hypot(dx, dz);
        if (d >= c.r) continue;
        if (d < 1e-6) { nx = 1; pen = c.r; }
        else { nx = dx / d; nz = dz / d; pen = c.r - d; }
      }
      tocando = true;
      player.position.x += nx * pen;
      player.position.y += ny * pen;
      player.position.z += nz * pen;
      const vn = vel.x * nx + vel.y * ny + vel.z * nz;
      if (vn < 0) {
        vel.x -= nx * vn; vel.y -= ny * vn; vel.z -= nz * vn;
        if (-vn > impactoMax) impactoMax = -vn;
      }
    }
    // raspão: só ao encostar (não estava tocando no frame anterior) e
    // com força — o som, a poeira e a contagem marcam o encontro, não o
    // deslize. O ponto do raspão é o jogador, já empurrado para fora.
    if (tocando && !tocandoParede && impactoMax >= COLISAO.somMinimo
      && agora - ultimoRaspaoEm >= COLISAO.somIntervalo) {
      ultimoRaspaoEm = agora;
      raspoesNoite++;
      save.estatisticas.raspoes = (save.estatisticas.raspoes || 0) + 1;
      Audio3.raspao();
      explosaoMagica(player.position.clone(), 0xffd97a, 6, 2);
      if (navigator.vibrate) navigator.vibrate(10);
      Save.save(save);
      // 🛫 um raspão de verdade quebra o rasante em andamento — voar
      // rente à parede tem risco, e o risco cobra o relógio (o deslize
      // suave, sem impacto, não quebra: raspar a parede de leve e
      // continuar voando baixo e rápido ainda é rasante)
      zerarRasante();
    }
    tocandoParede = tocando;
    // 🌳 o episódio do escorregamento conta na borda de subida — o
    // jogador que escorrega e volta a pousar na mesma copa conta de
    // novo, mas os frames do mesmo deslize contam uma vez só
    if (deslizandoCopa && !escorregandoCopa) escorregadasCopa++;
    escorregandoCopa = deslizandoCopa;
  }

  // ================= PERSONAGEM =================
  // Modelo refeito com formas arredondadas e rosto, em vez de blocos:
  // tronco de pijama, braços estendidos em pose de voo, pernas para trás,
  // cabeça com olhos, nariz, boca e bochechas, gorro com barra dobrada,
  // asas com penas recortadas e mochila arredondada.
  // (Corrige ainda um bug antigo: o grupo do modelo nunca era adicionado
  // ao grupo do jogador, então o personagem não aparecia na cena.)
  function criarJogador() {
    const g = new THREE.Group();
    const modelo = new THREE.Group(); modelo.rotation.y = -Math.PI / 2;
    g.add(modelo); // sem isto o modelo não entra na cena
    // 🧚 Personagens com vida: o jogador nasce de novo aqui (só no boot),
    // então os registros da animação são zerados — sem isto, recriar o
    // jogador duplicaria os olhos e os elos do cachecol.
    olhosJogador = []; cachecolSegs = []; bracosJogador = []; modeloJogador = modelo;
    const peleMat = mat(0xffd9a0);
    const pijamaMat = mat(0x2f6fd0);
    // tronco arredondado de pijama, com barriga mais clara na frente (+x)
    const corpo = new THREE.Mesh(new THREE.SphereGeometry(0.62, 18, 14), pijamaMat);
    corpo.scale.set(1, 1.25, 0.85); corpo.position.y = 0; corpo.castShadow = true; modelo.add(corpo);
    const barriga = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 12), mat(0x9fc4ff));
    barriga.scale.set(0.55, 1.15, 0.85); barriga.position.set(0.32, -0.05, 0); modelo.add(barriga);
    const pescoco = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.3, 10), peleMat);
    pescoco.position.y = 0.82; modelo.add(pescoco);
    // cabeça com rosto (a frente do modelo é +x)
    const cabeca = new THREE.Mesh(new THREE.SphereGeometry(0.52, 18, 16), peleMat);
    cabeca.position.y = 1.05; cabeca.castShadow = true; modelo.add(cabeca);
    const olhoMat = mat(0x1c1430, { roughness: 0.3 });
    const brilhoOlhoMat = mat(0xffffff, { emissive: 0xffffff, emissiveIntensity: 0.6 });
    [-0.19, 0.19].forEach(oz => {
      const olho = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), olhoMat);
      olho.position.set(0.44, 1.14, oz); modelo.add(olho);
      const brilhoOlho = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), brilhoOlhoMat);
      brilhoOlho.position.set(0.51, 1.18, oz); modelo.add(brilhoOlho);
      // 🧚 o par olho+brilho fica registrado para o piscar (o loop
      // achata os dois juntos por 0,12s)
      olhosJogador.push({ olho, brilho: brilhoOlho });
      const bochecha = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), mat(0xff9fb0));
      bochecha.scale.set(0.5, 1, 1); bochecha.position.set(0.42, 0.98, oz * 1.7); modelo.add(bochecha);
      const orelha = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 10), peleMat);
      orelha.position.set(0, 1.05, oz * 2.6); modelo.add(orelha);
    });
    const nariz = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 10), mat(0xffb98a));
    nariz.position.set(0.52, 1.04, 0); modelo.add(nariz);
    const boca = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), mat(0x8a2f3c));
    boca.scale.set(0.5, 1, 1.8); boca.position.set(0.48, 0.9, 0); modelo.add(boca);
    // gorro de dormir com barra dobrada e pompom
    const gorro = new THREE.Mesh(new THREE.ConeGeometry(0.52, 1.1, 14), mat(0x24306e));
    gorro.position.set(0.12, 1.62, 0); gorro.rotation.z = -0.35; modelo.add(gorro);
    const barraGorro = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.13, 8, 16), mat(0x3a4a9e));
    barraGorro.rotation.x = Math.PI / 2; barraGorro.position.y = 1.35; modelo.add(barraGorro);
    const pompom = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 10), mat(0xffffff));
    pompom.position.set(0.5, 2.05, 0); modelo.add(pompom);
    // cachecol ao redor do pescoço, com a ponta esvoaçando para trás:
    // cauda de 3 segmentos encadeados (cada pivô é filho do anterior,
    // na ponta do elo de trás) — o loop anima cada um com uma onda
    // defasada, para o tecido ondular de verdade em vez de ser um bloco
    // parado atrás do pescoço. A cauda nasce na borda de trás do
    // cachecol e estica ~1u para trás.
    const cachecol = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.14, 8, 16), mat(0xff5a78));
    cachecol.rotation.x = Math.PI / 2; cachecol.position.y = 0.62; modelo.add(cachecol);
    let paiCachecol = modelo;
    for (let i = 0; i < PERSONAGENS.cachecol.segmentos; i++) {
      const piv = new THREE.Group();
      if (i === 0) piv.position.set(-0.35, 0.62, 0.25);
      else piv.position.set(-PERSONAGENS.cachecol.comp, 0, 0);
      const elo = new THREE.Mesh(new THREE.BoxGeometry(PERSONAGENS.cachecol.comp, 0.16, 0.1), mat(0xff5a78));
      elo.position.x = -PERSONAGENS.cachecol.comp / 2; piv.add(elo);
      paiCachecol.add(piv); cachecolSegs.push(piv); paiCachecol = piv;
    }
    // braços estendidos para a frente, em pose de voo (Super-homem).
    // Cada braço vive num pivô no ombro (braço e mão são filhos dele):
    // o pivô é o que o gesto de alegria gira para levantar os braços —
    // sem ele, a mão ficaria flutuando no lugar ao girar só o braço.
    // O pivô nasce na ponta de trás do braço (o ombro, x≈0,13) e o
    // braço e a mão entram com a posição relativa a ele, para a pose de
    // voo ficar idêntica à de antes (braço em (0,55, 0,1), mão em
    // (0,95, -0,05)).
    [-0.5, 0.5].forEach(oz => {
      const piv = new THREE.Group();
      piv.position.set(0.13, 0.15, oz); modelo.add(piv);
      const braco = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.11, 0.85, 10), pijamaMat);
      braco.position.set(0.42, -0.05, 0); braco.rotation.z = -1.7; braco.castShadow = true; piv.add(braco);
      const mao = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), peleMat);
      mao.position.set(0.82, -0.2, 0); piv.add(mao);
      bracosJogador.push(piv);
    });
    // pernas para trás com pantufas
    [-0.26, 0.26].forEach(oz => {
      const perna = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.13, 0.75, 10), pijamaMat);
      perna.position.set(-0.5, -0.3, oz); perna.rotation.z = 1.6; perna.castShadow = true; modelo.add(perna);
      const pantufa = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.14, 0.22), mat(0xff5a78));
      pantufa.position.set(-0.92, -0.38, oz); modelo.add(pantufa);
    });
    // mochila arredondada, com aba e fecho brilhante
    const moch = new THREE.Mesh(new THREE.SphereGeometry(0.55, 16, 12), mat(0xff9a3c));
    moch.scale.set(0.75, 1.05, 0.9); moch.position.set(-0.62, 0.1, 0); moch.castShadow = true; modelo.add(moch);
    const abaMoch = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.35, 0.5), mat(0xe07b1f));
    abaMoch.position.set(-0.62, 0.58, 0); modelo.add(abaMoch);
    const brilho = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 10),
      new THREE.MeshStandardMaterial({ color: 0xffe27a, emissive: 0xffd34a, emissiveIntensity: 1.8 }));
    brilho.position.set(-0.95, 0.55, 0); modelo.add(brilho);
    // asas com penas: silhueta recortada em 3 penas, deitada na horizontal
    // (a geometria é desenhada no plano XY e girada para o plano XZ)
    function criarAsa() {
      const s = new THREE.Shape();
      s.moveTo(0.15, 0);
      s.quadraticCurveTo(0.55, 0.25, 0.6, 0.8);   // bordo de ataque
      s.quadraticCurveTo(0.62, 1.25, 0.45, 1.7);  // rumo à ponta
      s.quadraticCurveTo(0.5, 1.45, 0.28, 1.9);   // pena 1
      s.quadraticCurveTo(0.18, 1.6, 0.05, 1.85);  // recorte
      s.quadraticCurveTo(-0.05, 1.55, -0.18, 1.75); // pena 2
      s.quadraticCurveTo(-0.22, 1.5, -0.32, 1.6); // recorte
      s.quadraticCurveTo(-0.38, 1.2, -0.4, 0.7);  // pena 3 e bordo de fuga
      s.quadraticCurveTo(-0.35, 0.25, 0.15, 0);   // volta à raiz
      const geo = new THREE.ShapeGeometry(s, 12);
      return new THREE.Mesh(geo,
        new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, side: THREE.DoubleSide, emissive: 0xbfd9ff, emissiveIntensity: 0.35 }));
    }
    asas = [];
    [-1, 1].forEach(lado => {
      const piv = new THREE.Group(); piv.position.set(0, 0.55, lado * 0.35);
      const asa = criarAsa();
      asa.rotation.x = lado * Math.PI / 2; // deita a asa na horizontal, para fora
      asa.castShadow = true; piv.add(asa);
      // guarda o material da asa: aplicarAsaEquipada() troca a cor dele
      modelo.add(piv); asas.push({ piv, lado, mat: asa.material });
    });
    // lanterninha na mão direita (luz do jogador): ela mora dentro do
    // pivô do braço direito, para subir junto com a mão no gesto de
    // alegria em vez de ficar flutuando no ar — a posição de repouso é
    // a mesma de antes (0,95, 0,12, 0,5), só relativa ao ombro.
    const lanterna = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.24, 10),
      new THREE.MeshStandardMaterial({ color: 0xffe27a, emissive: 0xffb02e, emissiveIntensity: 1.6 }));
    lanterna.position.set(0.82, -0.03, 0); bracosJogador[1].add(lanterna);
    const luz = new THREE.PointLight(0xffe2a8, 0.9, LOJA.lanterna.valor(save.niveis.lanterna));
    luz.position.set(0.82, -0.03, 0); bracosJogador[1].add(luz);
    luzJogador = luz;
    // Bolha de Sonho: esfera translúcida azul-clara ao redor do jogador,
    // visível só enquanto houver cargas na noite (aplicarBolha controla).
    // 🔤 Prioridade de leitura (LEITURA em sonhos.js): a bolha é
    // translúcida e NÃO escreve profundidade — sem isso ela deixava uma
    // parede de profundidade ao redor do jogador e descartava o rótulo
    // e o anel mesmo desenhados depois dela (achado do 4º teste real,
    // 2026-12-08). A bolha continua cobrindo o jogador por cima das
    // casas, como antes — só não apaga mais os marcadores.
    bolhaMesh = new THREE.Mesh(new THREE.SphereGeometry(1.7, 24, 18),
      new THREE.MeshStandardMaterial({ color: 0x9fe8ff, transparent: true, opacity: 0.28, depthWrite: false, emissive: 0x4fb8e8, emissiveIntensity: 0.5, roughness: 0.15, metalness: 0 }));
    bolhaMesh.position.set(0, 0.7, 0);
    bolhaMesh.visible = false;
    g.add(bolhaMesh);
    aplicarAsaEquipada(); // a asa comprada na loja já vale ao criar o jogador
    scene.add(g);
    return g;
  }

  // Bolha de Sonho: recarrega as cargas da noite conforme o nível comprado
  // na loja e mostra/esconde a bolha 3D. Chamado a cada nova noite e onda,
  // como os usos do Pó do Sono.
  function aplicarBolha() {
    bolhasRestantes = LOJA.bolha.valor(save.niveis.bolha);
    if (bolhaMesh) bolhaMesh.visible = bolhasRestantes > 0;
  }

  // Lanterna Lunar: aplica o raio da luz do jogador conforme o nível
  // comprado na loja. Chamado ao criar o jogador e a cada nova noite,
  // para a compra feita entre as noites valer já na próxima.
  function aplicarLanterna() {
    if (luzJogador) luzJogador.distance = LOJA.lanterna.valor(save.niveis.lanterna);
  }

  // Asas de Sonho: aplica a asa equipada nas asas 3D do jogador (cor e
  // brilho do material). Chamado ao criar o jogador e a cada nova noite,
  // para a compra feita entre as noites valer já na próxima. A asa
  // Arco-íris não fixa cor aqui: o loop principal gira o matiz dela.
  function aplicarAsaEquipada() {
    const id = (save.asas && save.asas.equipada) || 'padrao';
    const asa = ASAS.find(a => a.id === id) || ASAS[0];
    asas.forEach(a => {
      if (!a.mat) return;
      a.mat.color.set(asa.cor);
      a.mat.emissive.set(asa.emissiva);
      a.mat.emissiveIntensity = asa.id === 'lua' ? 0.7 : 0.35;
    });
  }

  // ================= COMEDORES =================
  // 👹 Personalidades dos Comedores: cada Comedor nasce com um jeito
  // próprio de caçar (PERSONALIDADES, em sonhos.js) e a personalidade
  // se LÊ na cor dos olhos e dos chifres — o jogador aprende quem é
  // quem sem ler nada (Pac-Man: a cor do fantasma É a personalidade).
  // O Caçador mantém o vermelho de sempre; o Alfa também é Caçador
  // (o padrão quando nenhuma personalidade é passada).
  function criarComedor(personalidadeId = 'cacador') {
    const P = PERSONALIDADES[personalidadeId] || PERSONALIDADES.cacador;
    const personalidade = PERSONALIDADES[personalidadeId] ? personalidadeId : 'cacador';
    const g = new THREE.Group();
    const corpoMat = new THREE.MeshStandardMaterial({ color: 0x2a2438, roughness: 0.6, emissive: 0x120a24, emissiveIntensity: 0.7 });
    const corpo = new THREE.Mesh(new THREE.SphereGeometry(1.05, 16, 16), corpoMat);
    corpo.castShadow = true; g.add(corpo);
    // chifres na cor da personalidade (guardados para o gancho de
    // teste trocar a personalidade e o visual acompanhar o comportamento)
    const chifresC = [];
    [-0.55, 0.55].forEach(z => {
      const ch = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.9, 8), mat(P.corChifre));
      ch.position.set(0, 1.05, z); ch.rotation.x = z > 0 ? 0.3 : -0.3; g.add(ch); chifresC.push(ch);
    });
    // olhos na cor da personalidade, brilhantes
    // 🧚 Personagens com vida: os olhos ficam guardados para a reação
    // de caça (inflam e brilham mais em perseguição)
    const olhosC = [];
    [-0.38, 0.38].forEach(z => {
      const olho = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 10),
        new THREE.MeshStandardMaterial({ color: P.corOlho, emissive: P.corOlho, emissiveIntensity: 2.4 }));
      olho.position.set(0.92, 0.25, z); g.add(olho); olhosC.push(olho);
    });
    // boca com dentes
    const boca = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.28, 0.7), mat(0x0a0616));
    boca.position.set(1.0, -0.35, 0); g.add(boca);
    [-0.2, 0, 0.2].forEach(z => {
      const dente = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.24, 6), mat(0xffffff));
      dente.position.set(1.12, -0.22, z); dente.rotation.z = Math.PI; g.add(dente);
    });
    // asinhas sombrias
    const asasC = [];
    [-1, 1].forEach(lado => {
      const piv = new THREE.Group(); piv.position.set(-0.2, 0.6, lado * 0.7);
      const asa = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.9),
        new THREE.MeshStandardMaterial({ color: 0x1c1830, side: THREE.DoubleSide, transparent: true, opacity: 0.92 }));
      asa.position.z = lado * 0.7; piv.add(asa); g.add(piv); asasC.push({ piv, lado });
    });
    // cauda
    const cauda = new THREE.Mesh(new THREE.ConeGeometry(0.3, 1.4, 8), corpoMat);
    cauda.position.set(-1.4, -0.2, 0); cauda.rotation.z = Math.PI / 2.3; g.add(cauda);
    // sinal da Lanterna Lunar: orbe + anel vermelhos pulsantes acima do
    // Comedor. Começa escondido; atualizarComedores() mostra quando a
    // lanterna do jogador revela o Comedor (Nv.2 perto, Nv.3 de longe).
    const sinal = new THREE.Group();
    const orbeSinal = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 12),
      new THREE.MeshStandardMaterial({ color: 0xff2233, emissive: 0xff2233, emissiveIntensity: 2.4, transparent: true, opacity: 0.95 }));
    sinal.add(orbeSinal);
    const anelSinal = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.07, 8, 24),
      new THREE.MeshStandardMaterial({ color: 0xff2233, emissive: 0xff2233, emissiveIntensity: 1.6 }));
    anelSinal.rotation.x = Math.PI / 2.4; sinal.add(anelSinal);
    sinal.position.set(0, 2.4, 0); sinal.visible = false; g.add(sinal);
    // 🐾 sinal do farejo: "?" âmbar acima da cabeça enquanto fareja —
    // o estado do Comedor precisa se ler de longe (a rotação lenta
    // sozinha não se lê a distância). Sprite, não mesh: não conta no
    // orçamento de meshes. Começa escondido; atualizarComedores()
    // mostra quando ele para para cheirar o ar. Fica acima do sinal da
    // lanterna (2,4) para os dois não se sobreporem quando coexistem.
    const farejoSinal = new THREE.Sprite(new THREE.SpriteMaterial({
      map: criarTexturaInterrogacao(), transparent: true, depthWrite: false, opacity: 0.85,
    }));
    // 🔤 Prioridade de leitura (LEITURA em sonhos.js): o "?" informa o
    // jogador e desenha por último, como a placa.
    farejoSinal.renderOrder = LEITURA.ordem;
    farejoSinal.position.set(0, IA_COMEDORES.sinalFarejo.altura, 0);
    farejoSinal.scale.setScalar(IA_COMEDORES.sinalFarejo.escala);
    farejoSinal.visible = false; g.add(farejoSinal);
    // 🐾 sinal da pinça: "!" laranja acima da cabeça enquanto
    // intercepta — o papel do Comedor na caçada precisa se ler de
    // longe: o perseguidor direto e o interceptador parecem iguais
    // sem ele, e o jogador só percebe o cerco quando o segundo
    // aparece na frente. Sprite, não mesh: não conta no orçamento
    // de meshes. Começa escondido; atualizarComedores() mostra
    // quando ele corta o caminho. Na mesma altura do "?" (3,2) sem
    // sobrepor: os dois nunca coexistem, porque a caçada cancela o
    // farejo; e fica acima do sinal da lanterna (2,4), como o "?".
    const pincaSinal = new THREE.Sprite(new THREE.SpriteMaterial({
      map: criarTexturaExclamacao(), transparent: true, depthWrite: false, opacity: 0.85,
    }));
    // 🔤 Prioridade de leitura (LEITURA em sonhos.js): o "!" informa o
    // jogador e desenha por último, como a placa.
    pincaSinal.renderOrder = LEITURA.ordem;
    pincaSinal.position.set(0, IA_COMEDORES.sinalPinca.altura, 0);
    pincaSinal.scale.setScalar(IA_COMEDORES.sinalPinca.escala);
    pincaSinal.visible = false; g.add(pincaSinal);
    scene.add(g);
    return {
      grupo: g, asasC, corpo, olhosC, chifresC, corpoMat, sinal, farejoSinal, pincaSinal, velPatrulha: 5.5,
      // 👹 personalidade do Comedor ('cacador' | 'emboscador' |
      // 'voluvel' | 'timido') — decide o papel dele na caçada ·
      // medoAte = até quando (ms) o Tímido está fugindo · medoProximoAte
      // = a partir de quando (ms) ele pode se assustar de novo
      personalidade, medoAte: 0, medoProximoAte: 0,
      alvo: new THREE.Vector3((Math.random() - 0.5) * 80, 7 + Math.random() * 5, (Math.random() - 0.5) * 50),
      perseguindo: false, rugiuEm: 0, fase: Math.random() * 6,
      // 🧚 tremor do rugido: até quando (ms) o Comedor treme ao começar
      // a perseguição (0 = sem tremor agora)
      tremorAte: 0,
      // 🧭 farejo e pinça: até quando (ms) o Comedor fareja parado no
      // ponto de patrulha (0 = sem pausa) · se está interceptando em
      // vez de perseguir direto · o ponto previsto do jogador,
      // reutilizado sem alocar um vetor novo a cada frame
      pausaAte: 0, interceptando: false, alvoPrevisto: new THREE.Vector3(),
      // 🐾 sinal do farejo: se o "snf" já tocou nesta entrada no
      // alcance (para tocar uma só vez por entrada) · quanto o nariz
      // está inclinado para baixo agora (radianos, 0 = sem inclinação)
      farejoSomTocou: false, inclinacaoFarejo: 0,
      // 👹 inclinação da investida: quanto o corpo está recuado agora
      // (radianos, 0 = sem recuo) — só o Alfa usa, na mira
      inclinacaoInvestida: 0,
      // Nuvens de Névoa: onde o Comedor viu o jogador pela última vez
      // (null = não está procurando) e quando começou a procurar
      ultimoVisto: null, perdeuDesde: 0,
    };
  }

  // ================= PARTÍCULAS E EFEITOS =================
  function explosaoMagica(pos, cor, qtd = 26, velBase = 5) {
    const geo = new THREE.BufferGeometry();
    const p = new Float32Array(qtd * 3), v = [];
    for (let i = 0; i < qtd; i++) {
      p[i * 3] = pos.x; p[i * 3 + 1] = pos.y; p[i * 3 + 2] = pos.z;
      const a = Math.random() * Math.PI * 2, e = (Math.random() - 0.5) * 2, s = velBase * (0.4 + Math.random());
      v.push(new THREE.Vector3(Math.cos(a) * s, e * s * 0.7 + 2, Math.sin(a) * s));
    }
    geo.setAttribute('position', new THREE.BufferAttribute(p, 3));
    const m = new THREE.PointsMaterial({ color: cor, size: 0.55, transparent: true, opacity: 1 });
    const pts = new THREE.Points(geo, m);
    scene.add(pts);
    particulas.push({ pts, v, vida: 1 });
  }
  function atualizarParticulas(dt) {
    for (let i = particulas.length - 1; i >= 0; i--) {
      const P = particulas[i]; P.vida -= dt * 1.1;
      const arr = P.pts.geometry.attributes.position.array;
      for (let j = 0; j < P.v.length; j++) {
        // a poeira do rastro cai devagar (0.8), a explosão despenca (3.5)
        P.v[j].y -= (P.rastro ? 0.8 : 3.5) * dt;
        arr[j * 3] += P.v[j].x * dt; arr[j * 3 + 1] += P.v[j].y * dt; arr[j * 3 + 2] += P.v[j].z * dt;
      }
      P.pts.geometry.attributes.position.needsUpdate = true;
      P.pts.material.opacity = Math.max(0, P.vida);
      if (P.vida <= 0) { scene.remove(P.pts); P.pts.geometry.dispose(); P.pts.material.dispose(); particulas.splice(i, 1); }
    }
    for (let i = voosMagicos.length - 1; i >= 0; i--) {
      const V = voosMagicos[i]; V.t += dt * 1.6;
      if (V.t >= 1) {
        explosaoMagica(V.para, V.cor, 34, 6);
        scene.remove(V.mesh); voosMagicos.splice(i, 1);
        continue;
      }
      V.mesh.position.lerpVectors(V.de, V.para, V.t);
      V.mesh.position.y += Math.sin(V.t * Math.PI) * 2.2;
    }
  }
  function vooMagico(de, para, cor) {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 12),
      new THREE.MeshStandardMaterial({ color: cor, emissive: cor, emissiveIntensity: 2 }));
    mesh.position.copy(de); scene.add(mesh);
    voosMagicos.push({ mesh, de: de.clone(), para: para.clone(), cor, t: 0 });
  }

  // Rastros de Sonho: uma nuvenzinha de poeira brilhante — os pontos
  // nascem com uma dispersão pequena e descem devagar, como poeira no
  // ar. Reaproveita o sistema de partículas (atualizarParticulas cuida
  // do sumiço), marcado com rastro: true para o teto de puffs e o teste.
  function criarRastroPuff(pos, cor) {
    const qtd = RASTRO.pontos;
    const geo = new THREE.BufferGeometry();
    const p = new Float32Array(qtd * 3), v = [];
    for (let i = 0; i < qtd; i++) {
      p[i * 3] = pos.x + (Math.random() - 0.5) * 0.7;
      p[i * 3 + 1] = pos.y + (Math.random() - 0.5) * 0.7;
      p[i * 3 + 2] = pos.z + (Math.random() - 0.5) * 0.7;
      // o rastro fica parado no ar e desce devagar (a gravidade dele é
      // menor, em atualizarParticulas, para não despencar como explosão)
      v.push(new THREE.Vector3((Math.random() - 0.5) * 0.4, -0.6 - Math.random() * 0.4, (Math.random() - 0.5) * 0.4));
    }
    geo.setAttribute('position', new THREE.BufferAttribute(p, 3));
    const m = new THREE.PointsMaterial({ color: cor, size: RASTRO.tamanho, transparent: true, opacity: 1 });
    const pts = new THREE.Points(geo, m);
    scene.add(pts);
    particulas.push({ pts, v, vida: 1, rastro: true });
  }

  // Solta o rastro atrás do jogador, na cor do rastro equipado — o
  // Arco-íris gira de cor no mesmo ritmo das asas. Só é chamado dentro
  // do bloco jogando && !pausado do loop, então congela na pausa e no
  // modo foto; o teto de puffs impede que o rastro pese no celular.
  function soltarRastro(agora, t) {
    if (agora < rastroAte) return;
    rastroAte = agora + RASTRO.intervalo * 1000;
    if (particulas.filter(p => p.rastro).length >= RASTRO.maxPuffs) return;
    const id = (save.rastros && save.rastros.equipado) || 'padrao';
    const rastro = RASTROS.find(r => r.id === id) || RASTROS[0];
    let cor = rastro.cor;
    if (rastro.arcoiris) {
      cor = '#' + new THREE.Color().setHSL((t * 0.08) % 1, 0.8, 0.62).getHexString();
    }
    rastroCorUltima = cor;
    // 1,1u atrás do jogador no rumo do voo, um pouco abaixo do corpo
    const tras = new THREE.Vector3(-Math.sin(rumo), 0, -Math.cos(rumo));
    const pos = player.position.clone().addScaledVector(tras, 1.1);
    pos.y -= 0.3;
    criarRastroPuff(pos, cor);
  }

  // ================= MARCADORES DE PEDIDO =================
  // Marcador de pedido sobre a casa. O pedido dourado raro usa ouro em
  // tudo: orbe maior e mais brilhante, anel mais grosso, placa dourada
  // com ★, luz mais forte e faíscas douradas orbitando o marcador.
  // O pedido relâmpago usa vermelho-laranja de alerta: orbe brilhante,
  // anel mais grosso e placa com ⚡ — o jogador vê de longe que há
  // pressa (o cronômetro fica no chip do HUD).
  function criarMarcador(casa) {
    const sonho = casa.pedido;
    const dourado = !!casa.dourado;
    const relampago = !!casa.relampago;
    // Pedido Especial: a casa tem um morador que quer aquele sonho — o
    // marcador fica rosa, com a placa do morador (nunca é dourado nem
    // relâmpago ao mesmo tempo: os bônus não se misturam)
    const especial = !!casa.especial;
    // 🔗 Entrega em cadeia: a casa vizinha também quer um sonho — o
    // marcador fica verde-menta, com a placa do morador (nunca é
    // dourado, relâmpago nem especial ao mesmo tempo: a cadeia nasce
    // de um especial já entregue, numa casa sem pedido pendente)
    const cadeia = !!casa.cadeia;
    const morador = MORADORES[casas3d.indexOf(casa)] || MORADORES[0];
    // Oficina de Sonhos: o nível do tipo deixa o orbe maior e mais
    // brilhante (o jogador vê de longe o sonho que vale mais), e o
    // sonho lapidado ganha a placa 💎 e um orbe ainda maior
    const nv = Oficina.nivel(save, sonho.id);
    const lapidado = !!(save.oficina && save.oficina.lapidado === sonho.id);
    const esc = (1 + 0.14 * (nv - 1)) * (lapidado ? 1.2 : 1);
    // Orbes com identidade: cada tipo tem pulso, anel, balanço, tamanho
    // e inclinação próprios (ORBES em sonhos.js) — o sonho se reconhece
    // de longe, sem ler a placa. O dourado, o relâmpago e o especial
    // mantêm o tamanho e a inclinação próprios deles (o estado grita
    // mais alto que o tipo), mas o especial herda o ritmo do tipo —
    // o jogador vê de longe QUAL sonho o morador quer. A cadeia é igual
    // ao especial (cor e tamanho próprios, ritmo do tipo).
    const perfil = ORBES[sonho.id] || ORBES.voar;
    const cor = dourado ? DOURADO.cor : relampago ? RELAMPAGO.cor : especial ? ESPECIAIS.cor : cadeia ? CADEIA.cor : sonho.cor;
    const g = new THREE.Group();
    const orbe = new THREE.Mesh(new THREE.SphereGeometry((dourado ? 0.85 : relampago || especial || cadeia ? 0.75 : 0.62 * perfil.tamanho) * esc, 16, 16),
      new THREE.MeshStandardMaterial({ color: cor, emissive: cor, emissiveIntensity: (dourado ? 2.6 : relampago || especial || cadeia ? 2.2 : 1.5) + 0.4 * (nv - 1) + (lapidado ? 0.5 : 0), transparent: true, opacity: 0.95 }));
    // 🔤 Prioridade de leitura (LEITURA em sonhos.js): o orbe desenha
    // por último, por cima das nuvens, do tubo e da bolha.
    orbe.renderOrder = LEITURA.ordem;
    g.add(orbe);
    const anel = new THREE.Mesh(new THREE.TorusGeometry((dourado ? 1.3 : relampago || especial || cadeia ? 1.15 : 1.0) * esc, dourado ? 0.14 : relampago || especial || cadeia ? 0.12 : 0.09, 8, 24),
      // 🔤 Prioridade de leitura: o anel era opaco e desenhava no passe
      // opaco, antes de qualquer transparente — a névoa lavava por cima
      // dele. Com transparent:true e opacidade 1 ele entra no passe
      // tardio e a mistura é idêntica à opaca.
      new THREE.MeshStandardMaterial({ color: cor, emissive: cor, emissiveIntensity: dourado ? 1.8 : relampago || especial || cadeia ? 1.5 : 1, transparent: true, opacity: 1 }));
    anel.renderOrder = LEITURA.ordem;
    anel.rotation.x = dourado || relampago || especial || cadeia ? Math.PI / 2.4 : perfil.inclinacao; g.add(anel);
    const textoPlaca = dourado ? `★ ${sonho.nome.toUpperCase()} ★` : relampago ? `⚡ ${sonho.nome.toUpperCase()} ⚡` : especial ? `💗 ${morador.curto} · ${sonho.nome.toUpperCase()}` : cadeia ? `🔗 ${morador.curto} · ${sonho.nome.toUpperCase()}` : lapidado ? `💎 ${sonho.nome.toUpperCase()} 💎` : sonho.nome.toUpperCase() + (nv > 1 ? ' ' + '★'.repeat(nv - 1) : '');
    const placa = textoSprite(textoPlaca,
      dourado ? '#8a6d00' : relampago ? '#3d0a00' : '#10162e', dourado ? 44 : relampago || especial || cadeia ? 48 : 52);
    // 🪟 a placa mora na fachada, acima da janela de entrega — não mais
    // flutuando sobre o telhado (PLACA em sonhos.js). A posição é local
    // ao grupo (origem em casa.x, altura + 4,6, casa.z): y = janela + 1,6u
    // menos a origem; z = a janela (frente × 4,6) + 0,6u para fora, para
    // a placa não encostar no beiral (que sai 0,7u da parede). A placa
    // continua sprite (sempre de frente para a câmera), mas presa à
    // casa: de lado, ela está na fachada da casa certa, nunca no céu
    // sobre a vizinha. O balanço do grupo é compensado no loop — a placa
    // é uma placa de verdade e não flutua na parede.
    placa.position.set(0, (casa.janelaPos.y + PLACA.acimaJanela) - (casa.altura + 4.6),
      (casa.janelaPos.z - casa.z) + casa.frente * PLACA.afastamento);
    placa.scale.set(6.4, 1.6, 1); g.add(placa);
    const luz = new THREE.PointLight(cor, dourado ? 1.5 : relampago || especial || cadeia ? 1.2 : 0.8, dourado ? 16 : relampago || especial || cadeia ? 14 : 11); g.add(luz);
    // faíscas douradas: pontinhos que orbitam o orbe (só no dourado)
    let faiscas = null;
    if (dourado) {
      const qtd = 16, pos = new Float32Array(qtd * 3);
      for (let i = 0; i < qtd; i++) {
        const a = (i / qtd) * Math.PI * 2;
        pos[i * 3] = Math.cos(a) * 1.5;
        pos[i * 3 + 1] = Math.sin(i * 1.7) * 0.7;
        pos[i * 3 + 2] = Math.sin(a) * 1.5;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      faiscas = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffd700, size: 0.32, transparent: true, opacity: 0.95 }));
      // 🔤 Prioridade de leitura (LEITURA em sonhos.js).
      faiscas.renderOrder = LEITURA.ordem;
      g.add(faiscas);
    }
    g.position.set(casa.x, casa.altura + 4.6, casa.z);
    g.userData = { orbe, anel, baseY: casa.altura + 4.6, dourado, relampago, especial, cadeia, placa: textoPlaca, placaObj: placa, placaLocalY: placa.position.y, faiscas, nivel: nv, lapidado, tipo: sonho.id, perfil };
    scene.add(g);
    return g;
  }

  // ================= ESTRELA CADENTE =================
  // Cria o visual da estrela cadente: cabeça brilhante branco-dourada,
  // um halo para ela brilhar mesmo de longe e um rastro de pontinhos
  // dourados que somem atrás dela. O grupo voa em linha reta pelo céu.
  function criarEstrelaCadente() {
    const g = new THREE.Group();
    const cabeca = new THREE.Mesh(new THREE.SphereGeometry(0.7, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0xfff6c0 }));
    g.add(cabeca);
    const halo = new THREE.Mesh(new THREE.SphereGeometry(1.4, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0xffe27a, transparent: true, opacity: 0.25 }));
    g.add(halo);
    // rastro: 10 pontinhos dourados cada vez menores e mais transparentes
    const rastro = new THREE.Group();
    for (let i = 0; i < 10; i++) {
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.5 - i * 0.04, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xffd34a, transparent: true, opacity: 0.8 - i * 0.07 }));
      p.position.set(-(i + 1) * 0.9, 0, 0);
      rastro.add(p);
    }
    g.add(rastro);
    scene.add(g);
    return { grupo: g, cabeca, rastro };
  }

  // Faz uma estrela cadente nascer: sorteia o lado, a altura e a
  // direção do cruzeiro, e avisa com som e mensagem para o jogador
  // olhar para o céu. Só nasce uma por vez (o loop verifica isso).
  function nascerEstrelaCadente() {
    if (estrelaCadente) return;
    const daEsquerda = Math.random() < 0.5;
    const y = ESTRELA_CADENTE.altura[0] + Math.random() * (ESTRELA_CADENTE.altura[1] - ESTRELA_CADENTE.altura[0]);
    const z = (Math.random() - 0.5) * 60;
    const visual = criarEstrelaCadente();
    // o cruzeiro vai de -72 a +72: o jogador só voa até x=±68, então a
    // estrela nasce e some sempre ao alcance dele (com o raio de coleta)
    visual.grupo.position.set(daEsquerda ? -72 : 72, y, z);
    // o rastro fica atrás: aponta na direção contrária ao voo
    visual.grupo.rotation.y = daEsquerda ? 0 : Math.PI;
    visual.grupo.rotation.z = daEsquerda ? -0.12 : 0.12; // leve descida
    estrelaCadente = {
      grupo: visual.grupo, cabeca: visual.cabeca,
      dir: daEsquerda ? 1 : -1, vel: ESTRELA_CADENTE.velocidade,
    };
    Audio3.estrelaSurgir();
    msg('🌠 Uma estrela cadente cruza o céu! Voe até ela!', 3200);
  }

  // Esconde a estrela ativa (fim de noite, menu, nova noite). Sem
  // estrela ativa, não faz nada.
  function esconderEstrelaCadente() {
    if (estrelaCadente) {
      scene.remove(estrelaCadente.grupo);
      estrelaCadente = null;
    }
  }

  // ================= ENTREGA RELÂMPAGO =================
  // Limpa o relâmpago da noite (fim de noite, menu, nova noite): sem
  // casa, sem cronômetro e sem chip no HUD. Não reconstrói o marcador —
  // a cena é refeita no início da próxima noite.
  function limparRelampago() {
    relampagoCasa = null; relampagoRestante = 0; relampagoUltimoTique = -1;
    const hr = $('hud-relampago');
    if (hr) hr.style.display = 'none';
  }

  // Limpa os pedidos especiais da noite (fim de noite, menu, nova
  // noite): as casas perdem a marca rosa e o chip do HUD some. Os
  // contadores da noite (especiaisNoite) não são zerados aqui — o
  // resumo do fim de noite lê eles depois da limpeza.
  function limparEspeciais() {
    casas3d.forEach(c => { c.especial = false; });
    const he = $('hud-especial');
    if (he) he.style.display = 'none';
  }

  // Limpa as entregas em cadeia da noite (fim de noite, menu, nova
  // noite): as casas perdem a marca verde-menta. Os contadores da
  // noite (cadeiasNoite) não são zerados aqui — o resumo do fim de
  // noite lê eles depois da limpeza. Os marcadores são refeitos no
  // início da próxima noite, como os dos especiais.
  function limparCadeias() {
    casas3d.forEach(c => { c.cadeia = false; });
  }

  // Cronômetro do pedido relâmpago: só anda com o jogo rodando (o loop
  // só chama esta função sem pausa), atualiza o chip ⚡ Ns do HUD e
  // tica 1x por segundo nos últimos 5s. Quando o tempo acaba, o pedido
  // volta ao normal: o marcador é reconstruído sem o ⚡ e não há
  // punição nenhuma — só se perde o bônus.
  function atualizarRelampago(dt) {
    if (!jogando || !relampagoCasa) return;
    relampagoRestante -= dt;
    const hr = $('hud-relampago');
    if (hr) {
      const seg = Math.max(0, Math.ceil(relampagoRestante));
      hr.style.display = 'inline';
      hr.textContent = `⚡ ${seg}s`;
      hr.style.color = seg <= 5 ? '#ff5e3a' : '';
    }
    const segInteiro = Math.ceil(relampagoRestante);
    if (relampagoRestante <= 5 && segInteiro !== relampagoUltimoTique && relampagoRestante > 0) {
      relampagoUltimoTique = segInteiro;
      Audio3.tique();
    }
    if (relampagoRestante > 0) return;
    const casa = relampagoCasa;
    casa.relampago = false;
    if (casa.marcador) { scene.remove(casa.marcador); casa.marcador = criarMarcador(casa); }
    limparRelampago();
    msg(`⚡ O pedido relâmpago de ${casa.pedido.nome} esfriou — agora vale o normal.`);
    atualizarHUD();
  }

  // Agenda a próxima estrela para depois de um intervalo sorteado.
  // primeira = true usa a espera da primeira estrela da noite.
  function agendarEstrelaCadente(primeira) {
    const faixa = primeira ? ESTRELA_CADENTE.primeiraEspera : ESTRELA_CADENTE.espera;
    proximaEstrelaEm = performance.now() + faixa[0] + Math.random() * (faixa[1] - faixa[0]);
  }

  // Move a estrela cadente, nasce uma nova quando chega a hora e coleta
  // quando o jogador voa perto da cabeça dela (+10 ⭐, com brilho e som).
  // Só roda com o jogo em andamento e sem pausa — na pausa e no modo
  // foto a estrela congela junto com o resto (o guarda !jogando cobre
  // o fim de noite que acontece no meio do mesmo frame do loop).
  function atualizarEstrelaCadente(dt, agora) {
    if (!jogando) return;
    if (!estrelaCadente) {
      if (agora >= proximaEstrelaEm) nascerEstrelaCadente();
      return;
    }
    const g = estrelaCadente.grupo;
    g.position.x += estrelaCadente.dir * estrelaCadente.vel * dt;
    g.position.y -= estrelaCadente.vel * 0.08 * dt; // a estrela desce enquanto cruza o céu
    // a estrela atravessou o bairro: some e agenda a próxima
    if (Math.abs(g.position.x) > 74 || g.position.y < 4) {
      esconderEstrelaCadente();
      agendarEstrelaCadente(false);
      return;
    }
    // coleta: o jogador voou até a cabeça da estrela
    if (player.position.distanceTo(g.position) <= ESTRELA_CADENTE.raioColeta) {
      const ganho = ESTRELA_CADENTE.recompensa;
      moedasNoite += ganho; save.moedas += ganho;
      // na Noite Infinita a estrela também soma nos pontos da corrida
      if (modoInfinito) pontosInfinito += ganho;
      estrelasCadentes++;
      explosaoMagica(g.position.clone(), 0xffd700, 34, 6);
      // o ganho da estrela também aparece flutuando, como nas entregas
      mostrarPopupPontos(`+${ganho} ⭐`, g.position, 'estrela');
      Audio3.estrela();
      if (navigator.vibrate) navigator.vibrate(30);
      esconderEstrelaCadente();
      agendarEstrelaCadente(false);
      msg(`🌠 Estrela cadente! +${ganho} ⭐`);
      Save.save(save);
      atualizarHUD();
    }
  }

  // ================= EVENTOS NOTURNOS IMPREVISÍVEIS =================
  // A partir da Noite 2 (e da onda 2 na Infinita), cada noite sorteia um
  // evento no meio — Chuva de Estrelas, Comedor Alfa ou Nevoeiro Espesso
  // — para nenhuma noite se repetir. O evento começa quando 45% da noite
  // já passou (tempoRestante <= 55% do total) e dura o tempo da config;
  // o relógio é o tempoRestante, que congela na pausa e no modo foto,
  // então o evento nunca começa (nem anda) com o jogo parado. Todos os
  // eventos recompensam, nunca punem: a Chuva paga por coletar, o Alfa
  // paga por escapar sem roubo e o Nevoeiro paga por entregar no escuro.
  function sortearEvento() {
    // a Noite 1 é só para aprender a voar e entregar — sem surpresa
    const pode = modoInfinito ? ondaInfinita >= EVENTOS.aPartirDeOnda : noiteAtual >= EVENTOS.aPartirDeNoite;
    eventoSorteado = pode ? EVENTOS.tipos[Math.floor(Math.random() * EVENTOS.tipos.length)] : null;
    eventoAtivo = null; eventoRestante = 0;
    chuvaColetadas = 0; chuvaGanhas = 0;
    meteorosColetados = 0; meteorosGanhos = 0;
    alfaBonus = 0; alfaRoubou = false;
    nevoeiroEntregas = 0; nevoeiroBonus = 0;
    luaVermelhaEntregas = 0; luaVermelhaBonus = 0;
    semLuaSegredos = 0; semLuaBonus = 0; semLuaExtra = 0;
    const he = $('hud-evento');
    if (he) he.style.display = 'none';
  }
  // Começa o evento sorteado: anuncia com som e mensagem, liga o efeito
  // e conta nas estatísticas (eventos vividos). O Alfa nasce longe do
  // jogador; o Nevoeiro fecha a névoa e deixa a seta-guia mais brilhante.
  function iniciarEvento() {
    if (!eventoSorteado || eventoAtivo) return;
    eventoAtivo = eventoSorteado;
    eventoRestante = EVENTOS[eventoAtivo].duracao;
    save.estatisticas.eventos = (save.estatisticas.eventos || 0) + 1;
    Save.save(save);
    if (eventoAtivo === 'chuva') {
      proximaChuvaEm = performance.now();
      Audio3.estrelaSurgir();
      msg(`🌠 Chuva de Estrelas! Estrelas caem do céu — voe até elas e ganhe +${EVENTOS.chuva.recompensa} ⭐ cada!`, 3600);
    } else if (eventoAtivo === 'alfa') {
      alfa = criarAlfa();
      alfaRoubou = false;
      Audio3.rugido();
      msg('👹 Um Comedor Alfa apareceu! Maior e mais rápido! Fuja dele até ele ir embora!', 3600);
    } else if (eventoAtivo === 'nevoeiro') {
      if (scene.fog) { scene.fog.near = EVENTOS.nevoeiro.nevoaPerto; scene.fog.far = EVENTOS.nevoeiro.nevoaLonge; }
      if (setaGuia) setaGuia.setColor(new THREE.Color(0xfff3a0));
      Audio3.nevoa();
      msg(`🌫️ Nevoeiro Espesso! A névoa fechou — siga a seta dourada: cada entrega no nevoeiro vale +${EVENTOS.nevoeiro.bonus} ⭐!`, 3600);
    } else if (eventoAtivo === 'meteoros') {
      // ☄️ Chuva de Meteoros: o céu risca de meteoros e o primeiro
      // fragmento já cai na hora — o jogador vê o espetáculo e o alvo
      // juntos, sem esperar 4s para entender o evento
      proximaQuedaEm = performance.now();
      if (meteorosStreaks) meteorosStreaks.visible = true;
      Audio3.estrelaSurgir();
      msg(`☄️ Chuva de Meteoros! Meteoros riscam o céu e caem nas ruas — voe baixo e pegue os fragmentos, +${EVENTOS.meteoros.recompensa} ⭐ cada!`, 3600);
    } else if (eventoAtivo === 'luaVermelha') {
      // 🌕 Lua Vermelha: a lua sangra e a noite inteira muda de cor —
      // o céu avermelha, a lua fica vermelha e a luz dela banha o
      // bairro. O anúncio diz as duas metades do evento (o risco E a
      // recompensa) para a escolha ser informada: entregar valendo
      // +50% ou se esconder até passar.
      aplicarLuaVermelha();
      Audio3.luaVermelha();
      msg(`🌕 Lua Vermelha! A lua sangrou — os Comedores voam mais rápido, mas cada entrega vale +${Math.round((EVENTOS.luaVermelha.multGanho - 1) * 100)}%! Esconda-se ou aproveite!`, 4200);
    } else if (eventoAtivo === 'semLua') {
      // 🌑 Noite sem Lua: a lua some, o céu escurece e as estrelas
      // brilham mais forte — e os segredos do bairro valem o dobro
      // por 30s. O anúncio diz as duas metades do evento (o escuro E
      // a recompensa) para a escolha ser informada: caçar segredos
      // valendo o dobro ou entregar como sempre. Se o jogador já
      // coletou todos os segredos da noite, o evento faz nascer 1
      // estrela escondida a mais — a noite sem lua nunca começa vazia
      // (o segredo extra conta no total da noite, como o 4º de 3).
      aplicarSemLua();
      Audio3.semLua();
      let extraTxt = '';
      if (segredos3d.length === 0) {
        semLuaExtra = 1;
        if (!nascerSegredo()) semLuaExtra = 0;
        else extraTxt = ' Uma estrela escondida a mais acordou no escuro!';
      }
      msg(`🌑 Noite sem Lua! A lua sumiu — o céu escureceu e as estrelas brilham mais forte: os segredos do bairro valem o dobro por 30s!${extraTxt}`, 4200);
    }
    atualizarHUD();
  }
  // Termina o evento: limpa o efeito e, se foi pelo tempo (não pelo fim
  // da noite), paga o bônus de fuga do Alfa. motivo 'tempo' = o evento
  // acabou sozinho · 'fim' = a noite (ou a corrida) acabou antes dele.
  function encerrarEvento(motivo) {
    if (!eventoAtivo) return;
    const tipo = eventoAtivo;
    eventoAtivo = null;
    if (tipo === 'chuva') esconderEstrelasChuva();
    if (tipo === 'meteoros') esconderMeteoros();
    if (tipo === 'alfa') {
      if (alfa) {
        const idx = comedores3d.indexOf(alfa);
        if (idx !== -1) comedores3d.splice(idx, 1);
        scene.remove(alfa.grupo);
        alfa = null;
      }
      // escapar do Alfa sem nenhum roubo paga o bônus — só quando ele
      // vai embora pelo tempo (se a noite acabou antes, a noite já
      // pagou o prêmio dela e não há bônus extra)
      if (motivo === 'tempo' && !alfaRoubou) {
        alfaBonus = EVENTOS.alfa.bonus;
        moedasNoite += alfaBonus; save.moedas += alfaBonus;
        if (modoInfinito) pontosInfinito += alfaBonus;
        explosaoMagica(player.position.clone().add(new THREE.Vector3(0, 1, 0)), 0xffd700, 26, 5);
        Audio3.alfa();
        msg(`👹 Você escapou do Comedor Alfa! +${alfaBonus} ⭐`, 3000);
        Save.save(save);
        atualizarHUD();
      }
    }
    if (tipo === 'nevoeiro') {
      restaurarNevoa();
      if (setaGuia) { setaGuia.setColor(new THREE.Color(0xffe27a)); setaGuia.scale.setScalar(1); }
    }
    // 🌕 a Lua Vermelha acaba: o céu, a lua, o halo e a luz voltam ao
    // normal da noite (lua cheia ou comum). Sem bônus no fim — o bônus
    // da lua é por entrega, já pago na hora de cada uma.
    if (tipo === 'luaVermelha') restaurarLuaVermelha();
    // 🌑 a Noite sem Lua acaba: a lua volta ao céu, a luz volta à
    // força da noite e o céu volta ao modo da noite. Sem bônus no
    // fim — o bônus da noite sem lua é por segredo, já pago na hora
    // de cada um. O segredo extra, se nasceu e não foi coletado, some
    // junto com os outros no fim da noite (esconderSegredos).
    if (tipo === 'semLua') restaurarSemLua();
    const he = $('hud-evento');
    if (he) he.style.display = 'none';
  }
  // A névoa volta ao normal da noite: perto/longe com chuva ou sem ela
  // (os mesmos valores que configurarChuva() usa).
  function restaurarNevoa() {
    if (!scene || !scene.fog) return;
    if (chuvaIntensidade > 0) { scene.fog.near = 40; scene.fog.far = 115; }
    else { scene.fog.near = 55; scene.fog.far = 150; }
  }
  // Cria o Comedor Alfa: um Comedor normal, maior, com coroa dourada de
  // espinhos e barriga vermelha — nasce longe do jogador e some quando
  // o evento acaba. Ele é um Comedor de verdade (entra em comedores3d):
  // o Pó do Sono congela ele, a névoa esconde você dele e a Bolha
  // bloqueia o roubo dele, como qualquer Comedor.
  function criarAlfa() {
    const c = criarComedor();
    c.alfa = true;
    c.grupo.scale.set(EVENTOS.alfa.escala, EVENTOS.alfa.escala, EVENTOS.alfa.escala);
    const coroaMat = new THREE.MeshStandardMaterial({ color: 0xffd700, emissive: 0xaa7700, emissiveIntensity: 0.8 });
    [-0.5, 0, 0.5].forEach(z => {
      const espinho = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.7, 6), coroaMat);
      espinho.position.set(-0.1, 1.5, z);
      c.grupo.add(espinho);
    });
    // 👹 Investida do Alfa: o brilho roxo da mira — um sprite com a
    // textura de brilho da Luz do Sonho, tingido de roxo (a cor do
    // Comedor), na mesma altura do "?" e do "!" para os três sinais
    // falarem a mesma língua. Sprite, não mesh: não conta no orçamento
    // de meshes. Começa escondido; atualizarComedores() mostra só
    // durante a mira da investida.
    const brilhoInv = new THREE.Sprite(new THREE.SpriteMaterial({
      map: criarTexturaBrilho(), color: new THREE.Color(EVENTOS.alfa.investida.cor),
      transparent: true, depthWrite: false, opacity: 0.85,
    }));
    brilhoInv.position.set(0, EVENTOS.alfa.investida.brilhoAltura, 0);
    brilhoInv.scale.setScalar(2.2);
    brilhoInv.visible = false; c.grupo.add(brilhoInv);
    // 👹 estado da investida: investida = fase atual ('nenhuma' =
    // caçada normal · 'mirar' = parado, brilhando roxo · 'investir' =
    // voando em linha reta para o ponto travado · 'recuperar' =
    // parado, recuperando o fôlego) · investidaTempo = segundos na
    // fase atual (relógio por dt — congela na pausa e no modo foto,
    // porque a função só roda com o jogo em andamento) ·
    // investidaEspera = segundos desde a última investida (a recarga)
    // · investidaAlvo = o ponto travado na mira (posição + velocidade
    // do jogador × antecipação, preso aos limites do voo) ·
    // investidaRoubou = um roubo (ou Bolha) aconteceu nesta investida
    // (não conta desvio) · investidaAvisada = o aviso da primeira
    // investida do evento já apareceu (uma só vez por evento).
    c.investidaBrilho = brilhoInv;
    c.investida = 'nenhuma'; c.investidaTempo = 0; c.investidaEspera = 0;
    c.investidaAlvo = new THREE.Vector3(); c.investidaRoubou = false; c.investidaAvisada = false;
    c.corpoMat.emissive.setHex(0x3a0a1a);
    c.velPatrulha = cfg.velComedor * EVENTOS.alfa.vel;
    c.grupo.position.set(
      Math.max(-60, Math.min(60, player.position.x + (Math.random() < 0.5 ? -38 : 38))),
      10, (Math.random() - 0.5) * 60);
    comedores3d.push(c);
    return c;
  }
  // Estrela da Chuva: menor que a Estrela Cadente (cabeça 0,5u, halo
  // 0,9u) e caindo, não cruzando — nasce no alto do céu e desce devagar
  // para o jogador ter tempo de ir até ela.
  function criarEstrelaChuva() {
    const g = new THREE.Group();
    const cabeca = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0xfff6c0 }));
    g.add(cabeca);
    const halo = new THREE.Mesh(new THREE.SphereGeometry(0.9, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0xffe27a, transparent: true, opacity: 0.3 }));
    g.add(halo);
    scene.add(g);
    return { grupo: g };
  }
  // Faz uma estrela da chuva nascer: alto no céu, num ponto sorteado do
  // bairro — sempre ao alcance do voo (o jogador voa até y=20 e o raio
  // de coleta é 4, então uma estrela a y=24 ainda dá para pegar).
  function nascerEstrelaChuva() {
    const visual = criarEstrelaChuva();
    const y = EVENTOS.chuva.altura[0] + Math.random() * (EVENTOS.chuva.altura[1] - EVENTOS.chuva.altura[0]);
    visual.grupo.position.set((Math.random() - 0.5) * 120, y, (Math.random() - 0.5) * 80);
    estrelasChuva3d.push(visual);
  }
  // Esconde as estrelas da chuva (fim do evento, fim de noite, menu).
  function esconderEstrelasChuva() {
    estrelasChuva3d.forEach(e => scene.remove(e.grupo));
    estrelasChuva3d = [];
  }
  // Coleta da estrela da chuva: +2 ⭐ (soma nos pontos da Infinita),
  // com brilho, popup e o som da estrela.
  function coletarEstrelaChuva(e) {
    const ganho = EVENTOS.chuva.recompensa;
    moedasNoite += ganho; save.moedas += ganho;
    if (modoInfinito) pontosInfinito += ganho;
    chuvaColetadas++; chuvaGanhas += ganho;
    explosaoMagica(e.grupo.position.clone(), 0xffd700, 22, 5);
    mostrarPopupPontos(`+${ganho} ⭐`, e.grupo.position, 'chuva');
    Audio3.estrela();
    if (navigator.vibrate) navigator.vibrate(20);
    scene.remove(e.grupo);
    estrelasChuva3d.splice(estrelasChuva3d.indexOf(e), 1);
    Save.save(save);
    atualizarHUD();
  }
  // Move as estrelas da chuva (nascem de tempos em tempos, caem devagar
  // e somem ao chegar perto do chão) e coleta quando o jogador voa perto.
  function atualizarEstrelasChuva(dt, agora) {
    if (!jogando) return;
    if (agora >= proximaChuvaEm) {
      nascerEstrelaChuva();
      proximaChuvaEm = agora + EVENTOS.chuva.intervalo * 1000;
    }
    for (let i = estrelasChuva3d.length - 1; i >= 0; i--) {
      const e = estrelasChuva3d[i];
      e.grupo.position.y -= EVENTOS.chuva.velocidade * dt;
      e.grupo.position.x += 1.5 * dt; // cai de lado, como uma estrela de verdade
      if (e.grupo.position.y < 3) {
        scene.remove(e.grupo);
        estrelasChuva3d.splice(i, 1);
        continue;
      }
      if (player.position.distanceTo(e.grupo.position) <= EVENTOS.chuva.raioColeta) coletarEstrelaChuva(e);
    }
  }
  // ================= CHUVA DE METEOROS =================
  // O 4º evento noturno: o céu inteiro risca de meteoros e alguns CAEM
  // de verdade — o fragmento fica brilhando no chão da rua até ser
  // coletado. É o oposto da Chuva de Estrelas (que se coleta lá no
  // alto, a y 20-24): aqui o jogador precisa DESCER até o chão, voando
  // baixo entre as casas — a noite muda de altitude, não só de cor. Os
  // rastros são 1 LineSegments só com pool reciclado (mesmo padrão do
  // vento, sem alocar por frame); os fragmentos são pedra quente com
  // halo laranja, no mesmo padrão visual dos fragmentos de sonho
  // (núcleo + halo). Só espetáculo + coleta: nenhuma regra muda.
  function criarMeteorosStreaks() {
    const pos = new Float32Array(EVENTOS.meteoros.streaks * 2 * 3);
    meteorosTracos = [];
    for (let i = 0; i < EVENTOS.meteoros.streaks; i++) meteorosTracos.push(nascerTracoMeteoro(true));
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    meteorosStreaks = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({
      color: 0xffb35c, transparent: true, opacity: 0.55,
    }));
    meteorosStreaks.visible = false;
    meteorosStreaks.frustumCulled = false; // os rastros se movem com o jogador
    scene.add(meteorosStreaks);
  }
  // Um rastro novo nasce no alto do céu, espalhado ao redor do jogador
  // (a chuva cai sobre o bairro inteiro, não só na frente dele) — no
  // boot já nasce espalhado, para o céu não começar vazio; durante o
  // evento, nasce só no topo.
  function nascerTracoMeteoro(espalhado) {
    return {
      x: (Math.random() - 0.5) * 90,
      y: espalhado ? 4 + Math.random() * 24 : 24 + Math.random() * 6,
      z: (Math.random() - 0.5) * 70,
    };
  }
  // Move os rastros: caem na diagonal (para baixo e de lado, como um
  // meteoro de verdade) e renascem no topo ao passar do chão. Só roda
  // durante o evento — fora dele o LineSegments fica invisível.
  function atualizarMeteorosStreaks(dt) {
    if (!meteorosStreaks || !player || !meteorosStreaks.visible) return;
    meteorosStreaks.position.copy(player.position);
    const arr = meteorosStreaks.geometry.attributes.position.array;
    const vx = 9, vy = 30, vz = 4; // queda rápida na diagonal
    for (let i = 0; i < meteorosTracos.length; i++) {
      const tr = meteorosTracos[i];
      tr.x += vx * dt; tr.y -= vy * dt; tr.z += vz * dt;
      if (tr.y < -4) {
        const novo = nascerTracoMeteoro(false);
        tr.x = novo.x; tr.y = novo.y; tr.z = novo.z;
      }
      // cabeça e cauda: a cauda fica para cima e para trás, contra a queda
      arr[i * 6] = tr.x; arr[i * 6 + 1] = tr.y; arr[i * 6 + 2] = tr.z;
      arr[i * 6 + 3] = tr.x - vx * 0.12; arr[i * 6 + 4] = tr.y + vy * 0.12; arr[i * 6 + 5] = tr.z - vz * 0.12;
    }
    meteorosStreaks.geometry.attributes.position.needsUpdate = true;
  }
  // Cria o visual de um fragmento de meteoro: pedra quente laranja com
  // halo — pequeno, mas visível de longe no chão escuro (o brilho é o
  // que guia o jogador até onde o meteoro caiu).
  function criarMeteoro() {
    const g = new THREE.Group();
    const nucleo = new THREE.Mesh(new THREE.SphereGeometry(0.5, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0xffd27a }));
    g.add(nucleo);
    const halo = new THREE.Mesh(new THREE.SphereGeometry(1.0, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0xff9a3c, transparent: true, opacity: 0.3 }));
    g.add(halo);
    scene.add(g);
    return { grupo: g, halo };
  }
  // Faz um meteoro cair: o fragmento pousa numa rua — a rua principal
  // (z perto de 0) ou a transversal (x perto de 0), sempre no asfalto
  // livre (fora das casas e das árvores, com a mesma folga da colisão)
  // e longe da Agência e dos outros fragmentos, para cada queda ter o
  // seu lugar. Sem ponto livre em 20 tentativas, não cai nada desta vez.
  function nascerMeteoro() {
    if (meteoros3d.length >= EVENTOS.meteoros.maxFragmentos) return null;
    for (let t = 0; t < 20; t++) {
      let x, z;
      if (Math.random() < 0.5) { x = (Math.random() * 2 - 1) * 60; z = (Math.random() * 2 - 1) * 5; }
      else { x = (Math.random() * 2 - 1) * 5; z = (Math.random() * 2 - 1) * 40; }
      const y = 0.8;
      const longeDaAgencia = !agenciaPos || Math.hypot(agenciaPos.x - x, agenciaPos.z - z) > 10;
      const longeDosOutros = meteoros3d.every(m => Math.hypot(m.grupo.position.x - x, m.grupo.position.z - z) > 6);
      if (!longeDaAgencia || !longeDosOutros) continue;
      if (!pontoLivreDeColisao(x, y, z, 1.5)) continue;
      const visual = criarMeteoro();
      visual.grupo.position.set(x, y, z);
      meteoros3d.push(visual);
      explosaoMagica(new THREE.Vector3(x, y + 0.5, z), 0xff9a3c, 18, 4);
      Audio3.meteoroQueda();
      return visual;
    }
    return null;
  }
  // Esconde os meteoros (fim do evento, fim de noite, menu): os
  // fragmentos somem do chão e os rastros apagam do céu.
  function esconderMeteoros() {
    meteoros3d.forEach(m => scene.remove(m.grupo));
    meteoros3d = [];
    if (meteorosStreaks) meteorosStreaks.visible = false;
  }
  // Coleta do fragmento de meteoro: +3 ⭐ (soma nos pontos da
  // Infinita), com brilho, popup e o sino quente do meteoro.
  function coletarMeteoro(m) {
    const ganho = EVENTOS.meteoros.recompensa;
    moedasNoite += ganho; save.moedas += ganho;
    if (modoInfinito) pontosInfinito += ganho;
    meteorosColetados++; meteorosGanhos += ganho;
    // 📈 pegar um fragmento de meteoro também rende XP
    ganharXp(NIVEL.xp.meteoro);
    explosaoMagica(m.grupo.position.clone(), 0xff9a3c, 22, 5);
    mostrarPopupPontos(`+${ganho} ⭐`, m.grupo.position, 'meteoro');
    Audio3.meteoro();
    if (navigator.vibrate) navigator.vibrate(20);
    scene.remove(m.grupo);
    meteoros3d.splice(meteoros3d.indexOf(m), 1);
    Save.save(save);
    atualizarHUD();
  }
  // Relógio da Chuva de Meteoros: um meteoro cai a cada intervalo (o
  // primeiro já cai na abertura do evento), os rastros riscam o céu sem
  // parar e o jogador coleta voando baixo até o fragmento. Só roda com
  // o jogo em andamento — na pausa e no modo foto o evento congela
  // junto (o guarda !jogando e a chamada dentro de atualizarEvento,
  // que só roda jogando e sem pausa).
  function atualizarMeteoros(dt, agora) {
    if (!jogando) return;
    atualizarMeteorosStreaks(dt);
    if (agora >= proximaQuedaEm) {
      nascerMeteoro();
      proximaQuedaEm = agora + EVENTOS.meteoros.intervalo * 1000;
    }
    for (const m of meteoros3d) {
      // o fragmento pousado pulsa devagar — o brilho chama o olho de longe
      m.halo.material.opacity = 0.22 + Math.sin(agora / 1000 * 3 + m.grupo.position.x) * 0.08;
    }
    for (let i = meteoros3d.length - 1; i >= 0; i--) {
      const m = meteoros3d[i];
      if (player.position.distanceTo(m.grupo.position) <= EVENTOS.meteoros.raioColeta) coletarMeteoro(m);
    }
  }
  // Relógio do evento: começa no meio da noite, conta os segundos no
  // chip do HUD e termina sozinho. Só roda com o jogo em andamento e
  // sem pausa — na pausa e no modo foto o evento congela junto.
  function atualizarEvento(dt, agora) {
    if (!jogando) return;
    if (!eventoAtivo && eventoSorteado && tempoRestante <= cfg.tempo * EVENTOS.inicioFrac) iniciarEvento();
    if (!eventoAtivo) return;
    eventoRestante -= dt;
    const he = $('hud-evento');
    if (he) {
      const seg = Math.max(0, Math.ceil(eventoRestante));
      he.style.display = 'inline';
      he.textContent = eventoAtivo === 'chuva' ? `🌠 Chuva ${seg}s` : eventoAtivo === 'alfa' ? `👹 Alfa ${seg}s` : eventoAtivo === 'meteoros' ? `☄️ Meteoros ${seg}s` : eventoAtivo === 'luaVermelha' ? `🌕 Lua Vermelha ${seg}s` : eventoAtivo === 'semLua' ? `🌑 Sem Lua ${seg}s` : `🌫️ Nevoeiro ${seg}s`;
    }
    if (eventoAtivo === 'chuva') atualizarEstrelasChuva(dt, agora);
    // ☄️ na Chuva de Meteoros os rastros riscam o céu e os fragmentos
    // caem nas ruas — o chip mostra o evento e o tempo dele
    if (eventoAtivo === 'meteoros') atualizarMeteoros(dt, agora);
    // no nevoeiro a seta-guia pulsa para brilhar mais — é a bússola do
    // jogador no escuro (o tamanho volta ao normal no encerrarEvento)
    if (eventoAtivo === 'nevoeiro' && setaGuia) setaGuia.scale.setScalar(1 + Math.sin(agora / 1000 * 4) * 0.15);
    if (eventoRestante <= 0) encerrarEvento('tempo');
  }

  // ================= FRAGMENTOS DE SONHO =================
  // Cria o visual de um fragmento: núcleo branco-azulado brilhante com
  // um halo ciano transparente — pequeno, mas visível de longe no céu
  // escuro. O grupo balança no lugar até ser atraído ou coletado.
  function criarFragmento() {
    const g = new THREE.Group();
    const nucleo = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0xd8fbff }));
    g.add(nucleo);
    const halo = new THREE.Mesh(new THREE.SphereGeometry(0.95, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0x7fe7ff, transparent: true, opacity: 0.3 }));
    g.add(halo);
    scene.add(g);
    return { grupo: g, halo };
  }

  // Faz um fragmento nascer num ponto aleatório do céu, dentro dos
  // limites do voo e sempre ao alcance (y 5–18, o jogador voa de 1.6 a
  // 20). Não nasce colado no jogador — um fragmento que aparece em cima
  // dele seria uma coleta grátis sem voar — nem colado noutro fragmento,
  // para os 8 ficarem espalhados pelo céu (e uma coleta nunca levar dois
  // de uma vez sem querer). Também não nasce colado na Agência: a noite
  // começa com o jogador teletransportado para lá, e um fragmento em
  // cima do ponto de partida seria outra coleta grátis (os fragmentos
  // nascem antes do teletransporte, quando o jogador ainda está onde a
  // noite anterior terminou).
  function nascerFragmento() {
    if (fragmentos3d.length >= FRAGMENTOS.quantidade) return null;
    let x = 0, y = 0, z = 0;
    // 40 tentativas (eram 8): com o céu cheio de alvos, 8 tentativas nem
    // sempre achavam um ponto longe de tudo — a última sorteada era aceita
    // mesmo colada numa corrente, e o teste de fumaça falhava 1 vez em
    // ~6 rodadas por causa disso; sortear é barato, então tenta bastante
    for (let t = 0; t < 40; t++) {
      x = (Math.random() * 2 - 1) * 60;
      z = (Math.random() * 2 - 1) * 40;
      y = FRAGMENTOS.altura[0] + Math.random() * (FRAGMENTOS.altura[1] - FRAGMENTOS.altura[0]);
      const pos = new THREE.Vector3(x, y, z);
      const longeDoJogador = !player || player.position.distanceTo(pos) > 8;
      const longeDosOutros = fragmentos3d.every(f => f.grupo.position.distanceTo(pos) > 6);
      const longeDaAgencia = !agenciaPos || Math.hypot(agenciaPos.x - x, agenciaPos.z - z) > 10;
      // um fragmento não nasce colado numa janela de entrega: quem voa
      // até a janela para entregar coletaria o fragmento sem querer
      // junto, e a recompensa exata da entrega ficaria poluída (+1 ⭐
      // que nenhum contador explica — foi o que o teste de fumaça
      // expôs no ciclo dos Segredos: a conta de moedas do desafio
      // fechava 1 ⭐ acima do esperado). A regra é a mesma das
      // correntes (9u no plano XZ da janela).
      const longeDasJanelas = casas3d.every(c =>
        !c.janelaPos || Math.hypot(c.janelaPos.x - x, c.janelaPos.z - z) > 9);
      // um fragmento não nasce dentro da coluna de uma corrente nem
      // colado num anel: quem cavalga a corrente (ou atravessa o anel)
      // coletaria o fragmento sem querer, e a recompensa exata da
      // corrente (+2 ⭐) e do anel (+2 ⭐) ficaria poluída — cada alvo
      // do céu é uma decisão de rota separada (a coluna tem raio 5 e
      // o fragmento se coleta a 3u, então 8u deixam folga; o anel se
      // atravessa a 3,2u, então 6u em 3D deixam folga). A distância é
      // medida à órbita da corrente (distanciaDaCorrente), não à
      // posição dela agora — a coluna vaga e engoliria o fragmento
      // quando derivasse para cima dele.
      const longeDasCorrentes = correntes3d.every(c =>
        distanciaDaCorrente(c, x, z) > 8);
      const longeDosAneis = aneis3d.every(a => a.grupo.position.distanceTo(pos) > 6);
      // um fragmento não nasce colado num segredo: quem voa até o
      // segredo coletaria o fragmento sem querer junto, e a recompensa
      // exata do segredo (+5 ⭐) ficaria poluída — cada alvo do céu é
      // uma decisão de rota separada (o segredo se coleta a 3,5u e o
      // fragmento a 3u; a folga é 7,5u porque o fragmento balança ±0,5u
      // e o segredo ±0,4u no lugar)
      const longeDosSegredos = segredos3d.every(s => s.grupo.position.distanceTo(pos) > 7.5);
      // 🧱 um fragmento não nasce dentro de uma casa ou de uma copa de
      // árvore: a colisão suave empurra o jogador para fora antes de
      // chegar perto, e o fragmento seria inalcançável (a folga é 2,0u:
      // 1,5u para chegar perto + 0,5u do balanço vertical do fragmento,
      // para ele nunca balançar para dentro do colisor depois de nascer)
      const foraDasColisoes = pontoLivreDeColisao(x, y, z, 2.0);
      if (longeDoJogador && longeDosOutros && longeDaAgencia && longeDasJanelas && longeDasCorrentes && longeDosAneis && longeDosSegredos && foraDasColisoes) break;
    }
    const visual = criarFragmento();
    visual.grupo.position.set(x, y, z);
    const f = { grupo: visual.grupo, halo: visual.halo, baseY: y, fase: Math.random() * Math.PI * 2, magnetizado: false };
    fragmentos3d.push(f);
    return f;
  }

  // Esconde todos os fragmentos (fim de noite, menu, nova noite). Sem
  // fragmentos ativos, não faz nada.
  function esconderFragmentos() {
    fragmentos3d.forEach(f => scene.remove(f.grupo));
    fragmentos3d = [];
    proximoFragmentoEm = 0;
  }

  // Agenda o nascimento do próximo fragmento no lugar de um coletado.
  function agendarFragmento(agora) {
    const faixa = FRAGMENTOS.respawn;
    proximoFragmentoEm = agora + faixa[0] + Math.random() * (faixa[1] - faixa[0]);
  }

  // Coleta um fragmento: +1 ⭐ (na Noite Infinita também soma nos pontos
  // da corrida), brilho, popup flutuante e sino — o tom sobe um semitom
  // por coleta rápida seguida (janela de 0,8s) e volta ao tom base
  // quando a sequência esfria. Depois da coleta, outro fragmento nasce
  // em outro lugar do céu após alguns segundos.
  function coletarFragmento(f, agora) {
    const ganho = FRAGMENTOS.recompensa;
    moedasNoite += ganho; save.moedas += ganho;
    if (modoInfinito) pontosInfinito += ganho;
    fragmentosNoite++;
    save.estatisticas.fragmentos++;
    passosFragmento = (agora - ultimoFragmentoEm < 800) ? passosFragmento + 1 : 0;
    ultimoFragmentoEm = agora;
    explosaoMagica(f.grupo.position.clone(), 0x7fe7ff, 10, 3);
    mostrarPopupPontos(`+${ganho} ⭐`, f.grupo.position, 'fragmento');
    Audio3.fragmento(passosFragmento);
    if (navigator.vibrate) navigator.vibrate(15);
    scene.remove(f.grupo);
    fragmentos3d.splice(fragmentos3d.indexOf(f), 1);
    agendarFragmento(agora);
    Save.save(save);
    atualizarHUD();
  }

  // Move os fragmentos: balanço suave no lugar, atração do Ímã de
  // Sonhos (o fragmento dentro do raio voa até o jogador, cada vez mais
  // rápido conforme se aproxima) e coleta ao voar perto. Só roda com o
  // jogo em andamento — na pausa e no modo foto os fragmentos congelam
  // junto com o resto (o guarda !jogando cobre o fim de noite que
  // acontece no meio do mesmo frame do loop).
  function atualizarFragmentos(dt, agora) {
    if (!jogando) return;
    // renascimento espaçado: um fragmento por vez, 6–10s depois do
    // anterior — o céu nunca fica vazio de uma vez, nem enche de repente
    if (fragmentos3d.length < FRAGMENTOS.quantidade && agora >= proximoFragmentoEm) {
      nascerFragmento();
      if (fragmentos3d.length < FRAGMENTOS.quantidade) agendarFragmento(agora);
    }
    const raioIma = LOJA.ima.valor(save.niveis.ima);
    // itera de trás para frente: a coleta remove o fragmento da lista
    for (let i = fragmentos3d.length - 1; i >= 0; i--) {
      const f = fragmentos3d[i];
      const g = f.grupo;
      const d = player.position.distanceTo(g.position);
      if (d <= FRAGMENTOS.raioColeta) { coletarFragmento(f, agora); continue; }
      if (d <= raioIma) {
        // ímã: a atração acelera conforme o fragmento se aproxima do
        // jogador (ease-in) e mira na posição atual dele, não num ponto
        // fixo — o jogador está sempre se movendo
        f.magnetizado = true;
        const dir = player.position.clone().sub(g.position).normalize();
        const vel = 6 + (1 - d / raioIma) * 18;
        g.position.addScaledVector(dir, vel * dt);
        f.baseY = g.position.y; // o balanço recomeça daqui, sem pulo
      } else {
        f.magnetizado = false;
        g.position.y = f.baseY + Math.sin(agora / 1000 * 2 + f.fase) * 0.5;
      }
      const pulso = 1 + Math.sin(agora / 1000 * 3 + f.fase) * 0.15;
      f.halo.scale.set(pulso, pulso, pulso);
    }
  }

  // ================= SEGREDOS DO BAIRRO =================
  // Quantos segredos tem a noite: 3 na campanha, 1 por onda na Infinita
  // — mais 1 quando a Noite sem Lua fez nascer uma estrela escondida
  // extra (o HUD e a mensagem contam o 4º, não um 4/3).
  function qtdSegredosNoite() {
    return (modoInfinito ? SEGREDOS.infinito : Nivel.segredosQuantidade(save)) + semLuaExtra;
  }

  // Cria o visual de um segredo: uma estrelinha dourada (octaedro) com
  // halo suave e 4 faíscas orbitando — pequena de propósito: de longe
  // ela some no céu, e é o brilho de perto que entrega o esconderijo.
  function criarSegredo() {
    const g = new THREE.Group();
    const nucleo = new THREE.Mesh(new THREE.OctahedronGeometry(0.55),
      new THREE.MeshBasicMaterial({ color: 0xffe9a8 }));
    g.add(nucleo);
    const halo = new THREE.Mesh(new THREE.SphereGeometry(1.5, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0xffd97a, transparent: true, opacity: 0.22 }));
    g.add(halo);
    const faiscas = [];
    for (let i = 0; i < 4; i++) {
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.12, 6, 6),
        new THREE.MeshBasicMaterial({ color: 0xfff6c9 }));
      const ang = (i / 4) * Math.PI * 2;
      p.position.set(Math.cos(ang) * 1.1, Math.sin(ang * 2) * 0.4, Math.sin(ang) * 1.1);
      p.userData.ang = ang;
      g.add(p);
      faiscas.push(p);
    }
    scene.add(g);
    return { grupo: g, nucleo, halo, faiscas };
  }

  // Um ponto é um esconderijo de verdade quando não está no meio do céu
  // aberto: no alto (acima do voo comum), nas bordas do bairro, ou atrás
  // de uma casa (anel de 9–14u do centro — a janela fica na fachada,
  // então o fundo da casa é o esconderijo, e a regra das janelas abaixo
  // garante que o segredo nunca nasce colado numa entrega).
  function segredoEscondido(x, y, z) {
    if (y >= 14) return true;
    if (Math.abs(x) > 48 || Math.abs(z) > 34) return true;
    return casas3d.some(c => {
      const d = Math.hypot(c.x - x, c.z - z);
      return d >= 9 && d <= 14;
    });
  }

  // Faz um segredo nascer num esconderijo do céu, dentro dos limites do
  // voo e sempre ao alcance (y 6–19, o jogador voa de 1,6 a 20). Não
  // nasce colado no jogador (não pode ser um presente grátis), na
  // Agência, numa janela de entrega, noutro segredo, nem colado em
  // nenhum outro alvo do céu — um segredo que nasce em cima de um
  // fragmento, anel ou corrente seria coletado sem querer junto com
  // ele, e a recompensa exata (+5 ⭐) ficaria poluída. 60 tentativas:
  // com o céu cheio, poucas tentativas nem sempre acham um ponto
  // escondido e longe de tudo — a última sorteada é aceita mesmo assim,
  // como nos fragmentos, para a noite nunca ficar sem segredo.
  function nascerSegredo() {
    if (segredos3d.length >= qtdSegredosNoite()) return null;
    let x = 0, y = 0, z = 0;
    for (let t = 0; t < 60; t++) {
      x = (Math.random() * 2 - 1) * 60;
      z = (Math.random() * 2 - 1) * 40;
      y = SEGREDOS.altura[0] + Math.random() * (SEGREDOS.altura[1] - SEGREDOS.altura[0]);
      const pos = new THREE.Vector3(x, y, z);
      const longeDoJogador = !player || player.position.distanceTo(pos) > 10;
      // o jogador nasce ao lado da Agência (agenciaPos + 4, 6, +4) — o
      // segredo tem que ficar longe DESSE ponto também: na hora do
      // nascimento o jogador ainda está onde a noite anterior terminou,
      // então só a distância dele não basta para não virar um presente
      // grátis no primeiro segundo da noite
      const longeDoComeco = !agenciaPos || new THREE.Vector3(agenciaPos.x + 4, 6, agenciaPos.z + 4).distanceTo(pos) > 10;
      const longeDaAgencia = !agenciaPos || Math.hypot(agenciaPos.x - x, agenciaPos.z - z) > 10;
      const longeDasJanelas = casas3d.every(c =>
        !c.janelaPos || Math.hypot(c.janelaPos.x - x, c.janelaPos.z - z) > 8);
      const longeDosOutros = segredos3d.every(s => s.grupo.position.distanceTo(pos) > 10);
      // medida à órbita da corrente (distanciaDaCorrente): a coluna
      // vaga e engoliria o segredo quando derivasse para cima dele.
      const longeDasCorrentes = correntes3d.every(c =>
        distanciaDaCorrente(c, x, z) > 8);
      // 7,5u dos anéis e dos fragmentos (não 6u): o anel balança ±0,6u
      // e o fragmento ±0,5u no lugar, e o segredo balança ±0,4u — a
      // folga de 1,5u é o balanço dos dois somado, para a distância
      // nunca fechar abaixo dos 6u que o teste e a coleta exigem
      const longeDosAneis = aneis3d.every(a => a.grupo.position.distanceTo(pos) > 7.5);
      const longeDosFragmentos = fragmentos3d.every(f => f.grupo.position.distanceTo(pos) > 7.5);
      const longeDasNuvens = nevoas3d.every(n => n.grupo.position.distanceTo(pos) > 8);
      // 🧱 um segredo não nasce dentro de uma casa ou de uma copa de
      // árvore: a colisão suave empurra o jogador para fora antes de
      // chegar perto, e o segredo seria inalcançável (a folga é 1,9u:
      // 1,5u para chegar perto + 0,4u do balanço vertical do segredo;
      // o anel de 9–14u do centro já deixa ele fora das casas, e a
      // regra cobre as copas)
      const foraDasColisoes = pontoLivreDeColisao(x, y, z, 1.9);
      if (longeDoJogador && longeDoComeco && longeDaAgencia && longeDasJanelas && longeDosOutros
        && longeDasCorrentes && longeDosAneis && longeDosFragmentos && longeDasNuvens && foraDasColisoes
        && segredoEscondido(x, y, z)) break;
    }
    const visual = criarSegredo();
    visual.grupo.position.set(x, y, z);
    const s = { grupo: visual.grupo, nucleo: visual.nucleo, halo: visual.halo, faiscas: visual.faiscas, baseY: y, fase: Math.random() * Math.PI * 2 };
    segredos3d.push(s);
    return s;
  }

  // Esconde todos os segredos (fim de noite, menu, nova noite). Sem
  // segredos ativos, não faz nada.
  function esconderSegredos() {
    segredos3d.forEach(s => scene.remove(s.grupo));
    segredos3d = [];
    // os segredos da noite morreram: os avisos de farejo deles também
    // (a próxima noite nasce segredos novos, com avisos novos)
    farejoAvisados.clear();
    vagalumeFarejo = false;
  }

  // Coleta um segredo: +5 ⭐ (na Noite Infinita também soma nos pontos
  // da corrida), explosão dourada, popup flutuante e arpejo ascendente.
  // O segredo não renasce: achou, achou — a noite tem 3, e só. 🌑 Na
  // Noite sem Lua ele vale o dobro (+5 ⭐ de bônus do evento, 10 no
  // total) — o bônus conta em semLuaBonus para o resumo e soma nos
  // pontos da Infinita junto com o ganho, como os outros eventos.
  function coletarSegredo(s) {
    const ganho = SEGREDOS.recompensa + (eventoAtivo === 'semLua' ? EVENTOS.semLua.bonusSegredo : 0);
    if (eventoAtivo === 'semLua') { semLuaSegredos++; semLuaBonus += EVENTOS.semLua.bonusSegredo; }
    moedasNoite += ganho; save.moedas += ganho;
    if (modoInfinito) pontosInfinito += ganho;
    segredosNoite++;
    save.estatisticas.segredos++;
    // 📈 achar um segredo também rende XP
    ganharXp(NIVEL.xp.segredo);
    explosaoMagica(s.grupo.position.clone(), 0xffd97a, 16, 4);
    mostrarPopupPontos(`+${ganho} ⭐ 🔍`, s.grupo.position, 'segredo');
    Audio3.segredo();
    if (navigator.vibrate) navigator.vibrate(25);
    // 🎯 Missões: o segredo conta para a missão de segredos — o registro
    // vem ANTES da mensagem, para o aviso da missão concluída não cobrir
    // a mensagem do segredo (que diz o ganho e, sem lua, que vale o dobro)
    registrarMissao('segredo', 1);
    msg(`🔍 Segredo do bairro encontrado! (${segredosNoite}/${qtdSegredosNoite()})${eventoAtivo === 'semLua' ? ' 🌑 Vale o dobro sem a lua!' : ''}`);
    scene.remove(s.grupo);
    segredos3d.splice(segredos3d.indexOf(s), 1);
    Save.save(save);
    atualizarHUD();
  }

  // Move os segredos: balanço suave no lugar e coleta ao voar perto.
  // O brilho "acende" quando o jogador chega perto (15u): o halo pulsa
  // mais rápido e mais forte, o núcleo gira mais depressa e as faíscas
  // orbitam mais rápido — é a pista de que há algo escondido ali, sem
  // entregar o lugar de longe. Só roda com o jogo em andamento — na
  // pausa e no modo foto os segredos congelam junto com o resto.
  function atualizarSegredos(dt, agora) {
    if (!jogando) return;
    for (let i = segredos3d.length - 1; i >= 0; i--) {
      const s = segredos3d[i];
      const g = s.grupo;
      const d = player.position.distanceTo(g.position);
      if (d <= SEGREDOS.raioColeta) { coletarSegredo(s); continue; }
      // 🌑 sem lua o brilho de perto alcança o dobro da distância: o
      // segredo acende de mais longe, para o jogador achar o que a
      // noite escondeu — o halo, o pulso e as faíscas seguem o mesmo
      // "perto", só o raio muda.
      const perto = d <= SEGREDOS.brilhoPerto * (eventoAtivo === 'semLua' ? EVENTOS.semLua.brilhoPertoMult : 1);
      g.position.y = s.baseY + Math.sin(agora / 1000 * 1.5 + s.fase) * 0.4;
      const velPulso = perto ? 6 : 2;
      const pulso = 1 + Math.sin(agora / 1000 * velPulso + s.fase) * (perto ? 0.3 : 0.15);
      s.halo.scale.set(pulso, pulso, pulso);
      s.halo.material.opacity = perto ? 0.45 : 0.22;
      s.nucleo.rotation.y += dt * (perto ? 2.5 : 0.8);
      s.faiscas.forEach((p, k) => {
        const ang = p.userData.ang + agora / 1000 * (perto ? 2.2 : 0.7) + k * 0.5;
        p.position.set(Math.cos(ang) * 1.1, Math.sin(ang * 2) * 0.4, Math.sin(ang) * 1.1);
      });
    }
  }

  // ================= CORRENTES DE SONHO =================
  // Cria o visual de uma corrente: um cilindro translúcido dourado
  // (o "tubo" de ar) com partículas que sobem em espiral dentro dele —
  // dá para ver de longe no céu escuro, como o ar dourado do Windmancer.
  function criarCorrente() {
    const g = new THREE.Group();
    const h = CORRENTES.altura[1] - CORRENTES.altura[0];
    const tubo = new THREE.Mesh(
      new THREE.CylinderGeometry(CORRENTES.raio, CORRENTES.raio, h, 20, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xffd97a, transparent: true, opacity: 0.07, side: THREE.DoubleSide, depthWrite: false }));
    tubo.position.y = (CORRENTES.altura[0] + CORRENTES.altura[1]) / 2;
    g.add(tubo);
    const pontos = [];
    for (let i = 0; i < CORRENTES.pontos; i++) {
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.24, 6, 6),
        new THREE.MeshBasicMaterial({ color: 0xffe9a8 }));
      // espiral: cada partícula nasce numa altura e num ângulo diferentes
      const ang = (i / CORRENTES.pontos) * Math.PI * 2;
      const raioP = 1.2 + (i % 3) * 1.1;
      p.position.set(Math.cos(ang) * raioP,
        CORRENTES.altura[0] + (i / CORRENTES.pontos) * h,
        Math.sin(ang) * raioP);
      p.userData.ang = ang; p.userData.raio = raioP;
      g.add(p);
      pontos.push(p);
    }
    scene.add(g);
    return { grupo: g, tubo, pontos, fase: Math.random() * Math.PI * 2 };
  }

  // Distância de um ponto (x, z) à órbita de uma corrente — a coluna
  // vaga até derivaRaio ao redor da âncora, então a distância que vale
  // para nascer um alvo do céu não é a posição da coluna agora, e sim
  // o ponto mais próximo que ela vai chegar na órbita. Sem isso, um
  // fragmento nascido a 8u da coluna parada seria engolido quando ela
  // derivasse para cima dele — a mesma poluição de recompensa que as
  // regras de nascimento já evitam para a coluna parada.
  function distanciaDaCorrente(c, x, z) {
    const d = Math.hypot((c.derivaCentroX ?? c.grupo.position.x) - x,
      (c.derivaCentroZ ?? c.grupo.position.z) - z);
    return Math.max(0, d - (c.derivaRaio || 0));
  }

  // A órbita inteira cabe no disco de raio `raio` ao redor da âncora:
  // basta exigir da âncora cada regra com a folga somada do raio —
  // pela desigualdade triangular, todo ponto da órbita cumpre a regra
  // original. Exato, sem amostrar o círculo (8 amostras deixavam a
  // coluna roçar a quina de uma casa entre duas amostras — o teste da
  // colisão pegou 1 vez em 8 rodadas).
  function orbitaLivre(x, z, raio) {
    if (!pontoLivreDeColisao(x, 11, z, CORRENTES.raio + raio)) return false;
    if (agenciaPos && Math.hypot(agenciaPos.x - x, agenciaPos.z - z) <= 12 + raio) return false;
    if (casas3d.some(c => c.janelaPos && Math.hypot(c.janelaPos.x - x, c.janelaPos.z - z) <= 9 + raio)) return false;
    if (correntes3d.some(o => Math.hypot(o.derivaCentroX - x, o.derivaCentroZ - z) <= 11 + (o.derivaRaio || 0) + raio)) return false;
    if (fragmentos3d.some(f => Math.hypot(f.grupo.position.x - x, f.grupo.position.z - z) <= 8 + raio)) return false;
    if (segredos3d.some(s => Math.hypot(s.grupo.position.x - x, s.grupo.position.z - z) <= 8 + raio)) return false;
    if (nevoas3d.some(n => Math.hypot(n.grupo.position.x - x, n.grupo.position.z - z) <= 12 + raio)) return false;
    return true;
  }

  // Faz uma corrente nascer num ponto aleatório do céu, longe do
  // jogador (não pode ser um presente grátis) e longe das outras
  // correntes (as 3 ficam espalhadas pelo bairro, para o jogador ter
  // que escolher a rota). Também nunca nasce em cima da Agência nem
  // de uma janela de entrega: esses são os pontos onde o jogador
  // para para recarregar e entregar — uma corrente ali pagaria ⭐ sem
  // o jogador ter voado até ela. A coluna cobre o voo todo (y 2–20),
  // então sempre dá para entrar nela — basta voar até o tubo dourado.
  function nascerCorrente() {
    if (correntes3d.length >= CORRENTES.quantidade) return null;
    let x = 0, z = 0;
    // 40 tentativas (eram 8): ver nascerFragmento — com o céu cheio, 8
    // tentativas nem sempre achavam um ponto longe dos fragmentos e a
    // última sorteada era aceita mesmo colada num deles. A âncora
    // escolhida é a que permite a MAIOR órbita de deriva (não a
    // primeira válida): sem isso, a maioria das âncoras só teria céu
    // livre para órbitas de 0–1u e o céu quase não mudaria — as
    // correntes preferem o céu aberto das ruas e do centro do bairro.
    let melhorRaio = -1, melhorX = 0, melhorZ = 0;
    for (let t = 0; t < 40; t++) {
      x = (Math.random() * 2 - 1) * 55;
      z = (Math.random() * 2 - 1) * 38;
      const longeDoJogador = !player || Math.hypot(player.position.x - x, player.position.z - z) > 12;
      const longeDasOutras = correntes3d.every(c =>
        Math.hypot(c.grupo.position.x - x, c.grupo.position.z - z) > 16);
      const longeDaAgencia = !agenciaPos || Math.hypot(agenciaPos.x - x, agenciaPos.z - z) > 12;
      const longeDasJanelas = casas3d.every(c =>
        !c.janelaPos || Math.hypot(c.janelaPos.x - x, c.janelaPos.z - z) > 9);
      // a corrente não nasce em cima de uma nuvem: a coluna empurraria
      // o jogador para fora do esconderijo (mesma regra da névoa, no
      // outro sentido — hoje as nuvens nascem depois, então esta regra
      // é defensiva, para a ordem de nascimento nunca importar)
      const longeDasNuvens = nevoas3d.every(n =>
        Math.hypot(n.grupo.position.x - x, n.grupo.position.z - z) > 12);
      // a corrente não nasce em cima de um fragmento: quem cavalga a
      // corrente coletaria o fragmento sem querer e a recompensa exata
      // da corrente (+2 ⭐) ficaria poluída — cada alvo do céu é uma
      // decisão de rota separada (a coluna tem raio 5 e o fragmento se
      // coleta a 3u, então 8u deixam folga)
      const longeDosFragmentos = fragmentos3d.every(f =>
        Math.hypot(f.grupo.position.x - x, f.grupo.position.z - z) > 8);
      // 🧱 a coluna não nasce em cima de uma casa ou de uma árvore: o
      // tubo tem raio 5, então o centro precisa de 5u de folga — uma
      // corrente colada na parede empurraria o jogador para fora dela
      // o tempo todo e a cavalgada não funcionaria
      const foraDasColisoes = pontoLivreDeColisao(x, 11, z, CORRENTES.raio);
      if (longeDoJogador && longeDasOutras && longeDaAgencia && longeDasJanelas && longeDasNuvens && longeDosFragmentos && foraDasColisoes) {
        // 🌬️ deriva: tenta o raio máximo e encolhe (4→3→2→1) até achar
        // uma órbita de céu livre; guarda a melhor âncora e só para
        // quando nenhuma outra pode superar o raio máximo.
        let r = 0;
        for (const rr of [CORRENTES.deriva.raioMax, 3, 2, 1]) {
          if (orbitaLivre(x, z, rr)) { r = rr; break; }
        }
        if (r > melhorRaio) { melhorRaio = r; melhorX = x; melhorZ = z; }
        if (r === CORRENTES.deriva.raioMax) break;
      }
    }
    // nenhuma tentativa válida em 40 sorteios: cai no último ponto
    // sorteado, como antes (o céu é grande, quase nunca acontece).
    if (melhorRaio < 0) { melhorRaio = 0; melhorX = x; melhorZ = z; }
    x = melhorX; z = melhorZ;
    const visual = criarCorrente();
    visual.grupo.position.set(x, 0, z);
    // O período varia ±10% por corrente, para as 3 não andarem juntas.
    const derivaRaio = melhorRaio;
    const derivaFase = Math.random() * Math.PI * 2;
    const c = { grupo: visual.grupo, tubo: visual.tubo, pontos: visual.pontos, fase: visual.fase, usada: false, dentroMs: 0, foraMs: 0,
      derivaRaio, derivaCentroX: x, derivaCentroZ: z,
      derivaFase, derivaAng: derivaFase,
      derivaPeriodo: CORRENTES.deriva.periodo * (0.9 + Math.random() * 0.2) };
    correntes3d.push(c);
    return c;
  }

  // Esconde todas as correntes (fim de noite, menu, nova noite). Sem
  // correntes ativas, não faz nada.
  function esconderCorrentes() {
    correntes3d.forEach(c => scene.remove(c.grupo));
    correntes3d = [];
  }

  // A corrente em que o jogador está voando agora (null = fora de
  // todas): distância horizontal do centro menor que o raio e altura
  // dentro da coluna. Usada pelo voo (empurrão + recarga do turbo) e
  // pela recompensa (primeira vez em cada corrente na noite).
  function correnteSobJogador() {
    if (!player) return null;
    for (const c of correntes3d) {
      const dx = player.position.x - c.grupo.position.x;
      const dz = player.position.z - c.grupo.position.z;
      // +0,5 no topo: a flutuação idle empurra o jogador um fio acima
      // do teto do voo (y=20) — no topo da coluna ele continua dentro
      // dela, senão a recarga e o relógio da cavalgada piscariam
      if (Math.hypot(dx, dz) < CORRENTES.raio
        && player.position.y >= CORRENTES.altura[0]
        && player.position.y <= CORRENTES.altura[1] + 0.5) return c;
    }
    return null;
  }

  // Primeira vez nesta corrente na noite: +2 ⭐ (na Noite Infinita
  // também soma nos pontos da corrida), popup dourado, sino ascendente
  // e mensagem — ler o céu e desviar a rota merece ser pago. Entrar
  // de novo na mesma corrente não paga de novo, mas o empurrão e a
  // recarga do turbo continuam valendo.
  function aproveitarCorrente(c, agora) {
    if (c.usada) return;
    c.usada = true;
    const ganho = CORRENTES.recompensa;
    moedasNoite += ganho; save.moedas += ganho;
    if (modoInfinito) pontosInfinito += ganho;
    correntesNoite++;
    save.estatisticas.correntes++;
    explosaoMagica(new THREE.Vector3(c.grupo.position.x, player.position.y + 1, c.grupo.position.z), 0xffd97a, 14, 4);
    mostrarPopupPontos(`+${ganho} ⭐`, new THREE.Vector3(c.grupo.position.x, player.position.y + 1, c.grupo.position.z), 'corrente');
    Audio3.corrente();
    if (navigator.vibrate) navigator.vibrate(20);
    msg(`🌬️ Corrente de sonho! +${ganho} ⭐`);
    Save.save(save);
    atualizarHUD();
  }

  // Anima as correntes (as partículas sobem em espiral e o tubo pulsa
  // devagar) e paga a primeira entrada em cada uma — mas só depois que
  // o jogador cavalga a corrente por CORRENTES.dwell ms DENTRO dela: a
  // térmica se aproveita ficando nela, não só atravessando. O relógio
  // conta tempo acumulado dentro da coluna (dentroMs), não um carimbo
  // de entrada: sair da coluna não zera o progresso na hora — a
  // tolerância (CORRENTES.tolerancia, 1,5s) é o "coyote time" da
  // corrente. Um empurrão de roubo (6u) ou um raspão na parede tira o
  // jogador da coluna no meio da cavalgada; voltar em até 1,5s mantém
  // o que já foi cavalgado, e só passar disso recomeça do zero. Sem
  // isso, o roubo punia duas vezes (o sonho E os 600ms) e o teste da
  // Infinita falhava ~1/30 — o jogador era roubado no meio da
  // cavalgada, saía da coluna e não voltava sozinho (flake 2026-12-07,
  // mecanismo confirmado por reprodução instrumentada em 200 rodadas:
  // frame 14, roubo, salto de d 0,30 → 5,56 e y 11,38 → 14,41).
  // O relógio acumulado também não conta a pausa: esta função só roda
  // com o jogo em andamento, então o tempo parado não soma nem gasta
  // a tolerância. Só roda com o jogo em andamento — na pausa e no modo
  // foto as correntes congelam junto com o resto (o guarda !jogando
  // cobre o fim de noite que acontece no meio do mesmo frame do loop).
  function atualizarCorrentes(dt, agora) {
    if (!jogando) return;
    const t = agora / 1000;
    for (const c of correntes3d) {
      // 🌬️ deriva: a coluna vaga devagar ao redor da âncora (órbita
      // circular, ~0,5 u/s) — o ângulo integra dt, então a pausa
      // congela (esta função nem roda) e a noite nova não dá salto: o
      // tubo, as partículas, a detecção (correnteSobJogador lê o grupo)
      // e o minimapa seguem o grupo.
      if (c.derivaRaio > 0) {
        c.derivaAng += (dt * Math.PI * 2) / c.derivaPeriodo;
        c.grupo.position.x = c.derivaCentroX + Math.cos(c.derivaAng) * c.derivaRaio;
        c.grupo.position.z = c.derivaCentroZ + Math.sin(c.derivaAng) * c.derivaRaio;
      }
      c.grupo.rotation.y += dt * 0.3; // a espiral gira devagar
      c.tubo.material.opacity = 0.06 + Math.sin(t * 2 + c.fase) * 0.025;
      for (const p of c.pontos) {
        p.position.y += 3.5 * dt; // a poeira dourada sobe sem parar
        if (p.position.y > CORRENTES.altura[1]) p.position.y = CORRENTES.altura[0];
      }
    }
    const c = correnteSobJogador();
    // fora de uma corrente que já tinha progresso: conta a ausência —
    // só zera quando a tolerância acaba (voltar antes mantém o relógio)
    for (const o of correntes3d) {
      if (o === c || o.dentroMs <= 0) continue;
      o.foraMs += dt * 1000;
      if (o.foraMs > CORRENTES.tolerancia) { o.dentroMs = 0; o.foraMs = 0; }
    }
    if (!c) return;
    c.foraMs = 0;
    c.dentroMs += dt * 1000;
    if (!c.usada && c.dentroMs >= CORRENTES.dwell) aproveitarCorrente(c, agora);
  }

  // ================= 🛫 VOO RASANTE =================
  // Voar baixo e rápido paga ⭐ — o feito é contínuo: 2s seguidos
  // abaixo de 3,5u e acima de 12 u/s horizontais. A histerese (só sai
  // acima de 4,0u ou abaixo de 10,5 u/s) impede que a flutuação idle
  // ou uma freada curta pisquem o estado; sair do rasante, raspar a
  // parede ou ser roubado zera o relógio — o rasante é um feito
  // contínuo, não um progresso acumulado (diferente da corrente, que
  // tem tolerância porque o roubo empurra o jogador para fora da
  // coluna; aqui o roubo já zera tudo de propósito). Só roda com o
  // jogo em andamento — na pausa e no modo foto o relógio congela
  // junto com o resto (o guarda !jogando cobre o fim de noite que
  // acontece no meio do mesmo frame do loop).
  function emRasanteAgora() {
    if (!player) return false;
    const vh = Math.hypot(vel.x, vel.z);
    if (emRasante) return player.position.y <= RASANTE.alturaSai && vh >= RASANTE.velSai;
    return player.position.y <= RASANTE.alturaMax && vh >= RASANTE.velMin;
  }
  function atualizarRasante(dt) {
    if (!jogando) return;
    emRasante = emRasanteAgora();
    if (emRasante) {
      rasanteMs += dt * 1000;
      if (rasanteMs >= RASANTE.dwell) {
        rasanteMs = 0;
        pagarRasante();
      }
    } else if (rasanteMs > 0) {
      rasanteMs = 0; // saiu do rasante: o relógio recomeça do zero
    }
    atualizarChipRasante();
  }
  // Zera o rasante em andamento (raspão na parede ou roubo de Comedor):
  // o feito quebra junto com o voo — um raspão ou um roubo no meio do
  // rasante não deixa o relógio vivo para pagar logo depois. Não zera
  // os contadores da noite (o que já pagou, pagou).
  function zerarRasante() {
    emRasante = false;
    rasanteMs = 0;
    atualizarChipRasante();
  }
  // Paga um rasante: +1 ⭐ (na Noite Infinita também soma nos pontos
  // da corrida), popup azul-claro, assobio ascendente e vibração curta.
  // O teto por noite (+10 ⭐, por corrida na Infinita) impede que a rua
  // aberta vire fazenda: voar reto na rua paga, mas só até o teto — o
  // resto do valor do rasante é o voo em si, não a moeda. A explicação
  // aparece uma só vez por sessão, no primeiro rasante pago.
  function pagarRasante() {
    if (rasanteGanhosNoite >= RASANTE.tetoNoite) {
      if (!rasanteAvisouMax) {
        rasanteAvisouMax = true;
        msg(`🛫 Rasante no máximo da noite! (+${RASANTE.tetoNoite} ⭐)`);
      }
      return;
    }
    const ganho = RASANTE.recompensa;
    moedasNoite += ganho; save.moedas += ganho;
    if (modoInfinito) pontosInfinito += ganho;
    rasantesNoite++;
    rasanteGanhosNoite += ganho;
    save.estatisticas.rasantes = (save.estatisticas.rasantes || 0) + 1;
    // 🎯 Missões: cada rasante pago soma 2s no melhor da noite
    registrarMissao('rasante', rasantesNoite * 2);
    explosaoMagica(player.position.clone().add(new THREE.Vector3(0, 1, 0)), 0x9fd8ff, 8, 2);
    mostrarPopupPontos(`+${ganho} ⭐ 🛫`, player.position.clone().add(new THREE.Vector3(0, 1.5, 0)), 'rasante');
    Audio3.rasante();
    if (navigator.vibrate) navigator.vibrate(15);
    if (!rasanteAvisou) {
      rasanteAvisou = true;
      msg('🛫 Voo rasante! Voar baixo e rápido paga +1 ⭐ a cada 2s!');
    } else if (rasanteGanhosNoite >= RASANTE.tetoNoite && !rasanteAvisouMax) {
      rasanteAvisouMax = true;
      msg(`🛫 Rasante no máximo da noite! (+${RASANTE.tetoNoite} ⭐)`);
    }
    Save.save(save);
    atualizarHUD();
  }
  // O chip do rasante vive no HUD enquanto o jogador está no rasante:
  // mostra o tempo acumulado (o jogador vê o feito crescendo até os
  // 2s) e "MAX" quando o teto da noite foi atingido. Fora do rasante
  // some — sem chip permanente poluindo o HUD. Chamado todo frame por
  // atualizarRasante e em todo atualizarHUD, para nenhum dos dois
  // deixar o chip desatualizado.
  function atualizarChipRasante() {
    const el = document.getElementById('hud-rasante');
    if (!el) return;
    const mostrar = jogando && emRasante;
    el.style.display = mostrar ? 'inline' : 'none';
    if (mostrar) el.textContent = rasanteGanhosNoite >= RASANTE.tetoNoite ? '🛫 MAX' : `🛫 ${(rasanteMs / 1000).toFixed(1)}s`;
  }

  // ================= ANÉIS DE SONHO =================
  // Cria o visual de um anel: um aro dourado (toro) com brilho suave e
  // 8 faíscas que orbitam ao redor dele — dá para ver de longe no céu
  // escuro, como um portal de luz. O aro fica de pé, virado para uma
  // direção sorteada, para o jogador atravessar o buraco voando.
  function criarAnel() {
    const g = new THREE.Group();
    const aro = new THREE.Mesh(
      new THREE.TorusGeometry(ANEIS.raio, 0.22, 10, 40),
      // 🔤 Prioridade de leitura (LEITURA em sonhos.js): o aro era opaco
      // e desenhava no passe opaco, antes de qualquer transparente — a
      // névoa e o tubo lavavam por cima dele. Com transparent:true e
      // opacidade 1 ele entra no passe tardio e a mistura é idêntica.
      new THREE.MeshBasicMaterial({ color: 0xffd700, transparent: true, opacity: 1 }));
    aro.renderOrder = LEITURA.ordem;
    g.add(aro);
    const brilho = new THREE.Mesh(
      new THREE.TorusGeometry(ANEIS.raio, 0.5, 8, 40),
      new THREE.MeshBasicMaterial({ color: 0xffe9a8, transparent: true, opacity: 0.18, depthWrite: false }));
    brilho.renderOrder = LEITURA.ordem;
    g.add(brilho);
    const faiscas = [];
    for (let i = 0; i < 8; i++) {
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.16, 6, 6),
        // 🔤 Prioridade de leitura: a faísca era opaca e ficava no passe
        // opaco, como o aro — mesmo tratamento, mesma razão.
        new THREE.MeshBasicMaterial({ color: 0xfff3b0, transparent: true, opacity: 1 }));
      p.renderOrder = LEITURA.ordem;
      const ang = (i / 8) * Math.PI * 2;
      p.position.set(Math.cos(ang) * ANEIS.raio, Math.sin(ang) * ANEIS.raio, 0);
      p.userData.ang = ang;
      g.add(p);
      faiscas.push(p);
    }
    scene.add(g);
    return { grupo: g, aro, brilho, faiscas, fase: Math.random() * Math.PI * 2 };
  }

  // Faz um anel nascer num ponto aleatório do céu, dentro dos limites
  // do voo e sempre ao alcance (y 5–18). Não nasce colado no jogador —
  // um anel em cima dele seria uma coleta grátis sem voar — nem colado
  // noutro anel, para os 4 ficarem espalhados pelo céu. Também não
  // nasce colado na Agência nem numa janela de entrega: esses são os
  // pontos onde o jogador para para recarregar e entregar — um anel ali
  // pagaria ⭐ sem o jogador ter voado até ele. E não nasce colado
  // noutro elemento do céu (fragmento, corrente ou nuvem): cada alvo
  // do céu é uma decisão de rota separada — um anel em cima de um
  // fragmento pagaria os dois de uma vez sem o jogador ter escolhido,
  // e um anel dentro da coluna de uma corrente (ou de uma nuvem)
  // seria coletado sem querer por quem só estava cavalgando o ar (ou
  // se escondendo). As distâncias entre anéis, Agência, janelas,
  // correntes e nuvens são horizontais (o que separa dois alvos no céu
  // é o chão que os divide); a do jogador e a dos fragmentos são 3D
  // (atravessar o anel e pegar o fragmento são encontros em 3D). São
  // 10 tentativas e fica o melhor ponto visto — não o último sorteado
  // — para os anéis nunca nascerem colados mesmo quando o céu está cheio.
  function nascerAnel() {
    if (aneis3d.length >= ANEIS.quantidade) return null;
    let melhor = null, melhorNota = -Infinity;
    // 20 tentativas (eram 10): com o céu cheio de alvos, 10 nem sempre
    // achavam um ponto com folga de tudo — a melhor nota podia violar
    // uma regra por pouco (um anel a 5,8u de um segredo, que balança)
    for (let t = 0; t < 20; t++) {
      const x = (Math.random() * 2 - 1) * 55;
      const z = (Math.random() * 2 - 1) * 38;
      const y = ANEIS.altura[0] + Math.random() * (ANEIS.altura[1] - ANEIS.altura[0]);
      const pos = new THREE.Vector3(x, y, z);
      const dJogador = !player ? 1e9 : player.position.distanceTo(pos);
      const dOutros = aneis3d.length
        ? Math.min(...aneis3d.map(a => Math.hypot(a.grupo.position.x - x, a.grupo.position.z - z))) : 1e9;
      const dAgencia = !agenciaPos ? 1e9 : Math.hypot(agenciaPos.x - x, agenciaPos.z - z);
      const dJanelas = casas3d.length
        ? Math.min(...casas3d.map(c => !c.janelaPos ? 1e9 : Math.hypot(c.janelaPos.x - x, c.janelaPos.z - z))) : 1e9;
      const dFragmentos = fragmentos3d.length
        ? Math.min(...fragmentos3d.map(f => f.grupo.position.distanceTo(pos))) : 1e9;
      const dCorrentes = correntes3d.length
        ? Math.min(...correntes3d.map(c => distanciaDaCorrente(c, x, z))) : 1e9;
      const dNuvens = nevoas3d.length
        ? Math.min(...nevoas3d.map(n => Math.hypot(n.grupo.position.x - x, n.grupo.position.z - z))) : 1e9;
      const dSegredos = segredos3d.length
        ? Math.min(...segredos3d.map(s => s.grupo.position.distanceTo(pos))) : 1e9;
      // 🧱 o anel não nasce dentro de uma casa ou de uma copa de árvore:
      // a colisão suave empurra o jogador para fora antes de atravessar
      // o aro, e o anel seria inalcançável — ponto dentro de um colisor
      // perde 100 na nota e nunca é o melhor (o céu é grande, sempre há
      // ponto livre nas 20 tentativas). A folga é 2,1u: 1,5u para chegar
      // perto + 0,6u do balanço vertical do anel, para ele nunca balançar
      // para dentro do colisor depois de nascer.
      const foraDasColisoes = pontoLivreDeColisao(x, y, z, 2.1);
      // nota = a menor folga entre as regras (quanto maior, melhor o ponto)
      // (o segredo pede 7,5u: o anel balança ±0,6u e o segredo ±0,4u)
      const nota = Math.min(dJogador - 8, dOutros - 12, dAgencia - 10, dJanelas - 9,
        dFragmentos - 6, dCorrentes - 8, dNuvens - 9, dSegredos - 7.5, foraDasColisoes ? 1e9 : -100);
      if (nota > melhorNota) { melhorNota = nota; melhor = { x, y, z }; }
      if (nota >= 0) break; // ponto bom: todas as regras cumpridas
    }
    const { x, y, z } = melhor;
    const visual = criarAnel();
    visual.grupo.position.set(x, y, z);
    // o aro fica de pé virado para uma direção sorteada — cada anel
    // pede uma aproximação diferente
    visual.grupo.rotation.y = Math.random() * Math.PI;
    const a = { grupo: visual.grupo, aro: visual.aro, brilho: visual.brilho, faiscas: visual.faiscas, fase: visual.fase, baseY: y };
    aneis3d.push(a);
    return a;
  }

  // Esconde todos os anéis (fim de noite, menu, nova noite). Sem
  // anéis ativos, não faz nada.
  function esconderAneis() {
    aneis3d.forEach(a => scene.remove(a.grupo));
    aneis3d = [];
    proximoAnelEm = 0;
  }

  // Agenda o nascimento do próximo anel no lugar de um coletado.
  function agendarAnel(agora) {
    const faixa = ANEIS.respawn;
    proximoAnelEm = agora + faixa[0] + Math.random() * (faixa[1] - faixa[0]);
  }

  // Atravessa um anel: +2 ⭐ (na Noite Infinita também soma nos pontos
  // da corrida) e o turbo enche na hora — o anel é o "posto" do céu que
  // recompensa o voo preciso. Atravessar outro anel até 8s depois
  // emenda a cadeia: cada nível soma +1 ⭐ (cadeia x2 paga +3, x5 paga
  // +6, o teto), e o som sobe um semitom por nível. Depois da coleta,
  // outro anel nasce em outro lugar do céu após alguns segundos.
  function coletarAnel(a, agora) {
    cadeiaAneis = (agora - ultimoAnelEm < ANEIS.cadeiaJanela)
      ? Math.min(cadeiaAneis + 1, ANEIS.maxCadeia) : 1;
    ultimoAnelEm = agora;
    const ganho = ANEIS.recompensa + (cadeiaAneis - 1) * ANEIS.bonusCadeia;
    moedasNoite += ganho; save.moedas += ganho;
    if (modoInfinito) pontosInfinito += ganho;
    aneisNoite++;
    save.estatisticas.aneis++;
    stamina = 1; // atravessar o anel enche o turbo na hora
    explosaoMagica(a.grupo.position.clone(), 0xffd700, 16, 5);
    mostrarPopupPontos(`+${ganho} ⭐`, a.grupo.position, 'anel');
    Audio3.anel(cadeiaAneis);
    if (navigator.vibrate) navigator.vibrate(20);
    scene.remove(a.grupo);
    aneis3d.splice(aneis3d.indexOf(a), 1);
    agendarAnel(agora);
    Save.save(save);
    atualizarHUD();
    msg(cadeiaAneis > 1
      ? `💍 Anel de sonho! +${ganho} ⭐ · 🔗 cadeia x${cadeiaAneis}`
      : `💍 Anel de sonho! +${ganho} ⭐ · turbo cheio!`);
  }

  // Anima os anéis (balanço suave no lugar, faíscas orbitando o aro e
  // brilho pulsando) e coleta ao atravessar o buraco: a distância 3D do
  // centro menor que o raio é estar dentro do aro. Só roda com o jogo
  // em andamento — na pausa e no modo foto os anéis congelam junto com
  // o resto (o guarda !jogando cobre o fim de noite que acontece no
  // meio do mesmo frame do loop).
  function atualizarAneis(dt, agora) {
    if (!jogando) return;
    // renascimento espaçado: um anel por vez, 8–12s depois do anterior
    // — o céu nunca fica vazio de uma vez, nem enche de repente
    if (aneis3d.length < ANEIS.quantidade && agora >= proximoAnelEm) {
      nascerAnel();
      if (aneis3d.length < ANEIS.quantidade) agendarAnel(agora);
    }
    // a cadeia esfria: 8s sem atravessar nenhum anel e o próximo
    // atravessado começa uma cadeia nova — o HUD atualiza junto para o
    // chip não mostrar uma cadeia que já acabou
    if (cadeiaAneis > 0 && agora - ultimoAnelEm >= ANEIS.cadeiaJanela) {
      cadeiaAneis = 0;
      atualizarHUD();
    }
    // itera de trás para frente: a coleta remove o anel da lista
    for (let i = aneis3d.length - 1; i >= 0; i--) {
      const a = aneis3d[i];
      const g = a.grupo;
      g.position.y = a.baseY + Math.sin(agora / 1000 * 1.5 + a.fase) * 0.6;
      a.brilho.material.opacity = 0.14 + Math.sin(agora / 1000 * 3 + a.fase) * 0.06;
      for (const p of a.faiscas) {
        p.userData.ang += dt * 1.2;
        p.position.set(Math.cos(p.userData.ang) * ANEIS.raio, Math.sin(p.userData.ang) * ANEIS.raio, 0);
      }
      if (player.position.distanceTo(g.position) < ANEIS.raio) coletarAnel(a, agora);
    }
  }

  // ================= NUVENS DE NÉVOA =================
  // Nuvens fofas no céu onde o jogador se esconde dos Comedores: dentro
  // de uma nuvem ele fica invisível — um Comedor em patrulha não começa
  // perseguição e um perseguidor perde o rastro (vai até onde viu o
  // jogador pela última vez e desiste). A nuvem é um grupo de esferas
  // translúcidas branco-azuladas que pulsam devagar — dá para ver de
  // longe no céu escuro, como um algodão brilhando na noite.
  function criarNevoa() {
    const g = new THREE.Group();
    const puffs = [];
    // 6 puffs formam a nuvem: um maior no meio e os outros ao redor,
    // achatados na vertical para parecer uma nuvem de verdade
    const posicoes = [
      [0, 0, 0, 3.1], [3.2, -0.4, 0.6, 2.4], [-3.1, -0.3, -0.5, 2.5],
      [1.2, 0.9, -1.8, 2.2], [-1.4, 0.8, 1.9, 2.2], [0.4, -0.9, 1.4, 2],
    ];
    for (const [x, y, z, r] of posicoes) {
      const baseOp = 0.14 + Math.random() * 0.06;
      const p = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 12),
        new THREE.MeshBasicMaterial({ color: 0xdfe9ff, transparent: true, opacity: baseOp, depthWrite: false }));
      p.position.set(x, y, z);
      p.scale.y = 0.62; // nuvem achatada, não bola
      p.userData.baseOp = baseOp; p.userData.fase = Math.random() * Math.PI * 2;
      g.add(p);
      puffs.push(p);
    }
    scene.add(g);
    return { grupo: g, puffs, fase: Math.random() * Math.PI * 2 };
  }

  // Faz uma nuvem nascer num ponto aleatório do céu, longe do jogador
  // (não pode ser um esconderijo grátis no nascimento) e longe das outras
  // nuvens (as 3 ficam espalhadas pelo bairro). Também nunca nasce em
  // cima da Agência nem de uma janela de entrega: esses são os pontos
  // onde o jogador para para recarregar e entregar — uma nuvem ali
  // esconderia o jogador sem ele ter voado até ela. O centro fica a
  // y 10–14 e o raio é 6u, então sempre dá para entrar voando.
  function nascerNevoa() {
    if (nevoas3d.length >= NUVENS.quantidade) return null;
    let x = 0, z = 0, y = 12;
    // 40 tentativas (eram 8): ver nascerFragmento — com o céu cheio, 8
    // tentativas nem sempre achavam um ponto longe de tudo
    for (let t = 0; t < 40; t++) {
      x = (Math.random() * 2 - 1) * 55;
      z = (Math.random() * 2 - 1) * 38;
      y = NUVENS.altura[0] + Math.random() * (NUVENS.altura[1] - NUVENS.altura[0]);
      const longeDoJogador = !player || Math.hypot(player.position.x - x, player.position.z - z) > 12;
      const longeDasOutras = nevoas3d.every(n =>
        Math.hypot(n.grupo.position.x - x, n.grupo.position.z - z) > 18);
      const longeDaAgencia = !agenciaPos || Math.hypot(agenciaPos.x - x, agenciaPos.z - z) > 12;
      const longeDasJanelas = casas3d.every(c =>
        !c.janelaPos || Math.hypot(c.janelaPos.x - x, c.janelaPos.z - z) > 9);
      // a nuvem não nasce em cima da coluna de uma corrente: a corrente
      // empurraria o jogador para cima, para fora da nuvem (raio 6), e
      // o esconderijo não funcionaria — a coluna tem raio 5, então 12u
      // deixam 1u de folga além do toque (regressão encontrada pelo
      // teste no ciclo dos Anéis de Sonho). Medida à órbita
      // (distanciaDaCorrente): a coluna vaga e atravessaria a nuvem
      // quando derivasse para cima dela.
      const longeDasCorrentes = correntes3d.every(c =>
        distanciaDaCorrente(c, x, z) > 12);
      // 🧱 a nuvem não nasce com o centro dentro de uma casa ou de uma
      // copa de árvore: o esconderijo precisa de céu livre ao redor — a
      // folga é 3u, metade do raio, para o centro nunca ficar grudado
      // numa parede (os puffs da borda podem roçar o telhado, sem travar
      // ninguém: a nuvem é grande e o jogador entra por qualquer lado)
      const foraDasColisoes = pontoLivreDeColisao(x, y, z, 3);
      if (longeDoJogador && longeDasOutras && longeDaAgencia && longeDasJanelas && longeDasCorrentes && foraDasColisoes) break;
    }
    const visual = criarNevoa();
    visual.grupo.position.set(x, y, z);
    const n = { grupo: visual.grupo, puffs: visual.puffs, fase: visual.fase };
    nevoas3d.push(n);
    return n;
  }

  // Esconde todas as nuvens (fim de noite, menu, nova noite). Sem
  // nuvens ativas, não faz nada.
  function esconderNevoas() {
    nevoas3d.forEach(n => scene.remove(n.grupo));
    nevoas3d = [];
  }

  // A nuvem em que o jogador está escondido agora (null = no céu aberto):
  // distância 3D do centro menor que o raio. Usada pela IA dos Comedores
  // (escondido = invisível) e pelo chip "☁️ Escondido" do HUD.
  function nuvemSobJogador() {
    if (!player) return null;
    for (const n of nevoas3d) {
      if (player.position.distanceTo(n.grupo.position) < NUVENS.raio) return n;
    }
    return null;
  }

  // Um perseguidor perdeu o rastro: volta a patrulhar longe dali (não
  // fica rondando a nuvem) e, na primeira vez deste esconderijo, a fuga
  // conta nas estatísticas e no resumo da noite — escapar de um Comedor
  // de verdade merece ser registrado. Som suave descendente, vibração
  // leve e mensagem: o jogador sabe que está seguro por enquanto.
  // pelaZona = o rastro se perdeu na Zona Segura da Agência, não na
  // névoa: o Comedor só volta a patrulhar — sem contar fuga na névoa,
  // sem som e sem mensagem (o chip "🛡️ Zona segura" já diz que você
  // está protegido; a mensagem de estreia da zona vive em
  // atualizarZonaSegura, que só toca quando a zona quebra uma caçada).
  function perderRastro(c, pelaZona) {
    c.perseguindo = false;
    c.ultimoVisto = null; c.perdeuDesde = 0;
    c.alvo.set((Math.random() - 0.5) * 120, 6 + Math.random() * 7, (Math.random() - 0.5) * 76);
    if (pelaZona) return;
    if (nuvemFugaContada) return;
    nuvemFugaContada = true;
    nuvensNoite++;
    save.estatisticas.nuvens++;
    Audio3.nevoa();
    if (navigator.vibrate) navigator.vibrate(20);
    msg('☁️ Escondido na névoa — o Comedor perdeu seu rastro!', 2600);
    Save.save(save);
    atualizarHUD();
  }

  // 🛡️ Zona Segura da Agência: perto dela (raio em XZ do ponto de
  // recarga), o jogador está protegido — os Comedores não o caçam. Sem
  // condição de mochila: o recarregamento é automático por proximidade
  // (a mochila enche no 1º frame dentro de 7,5u), então "mochila vazia
  // na Agência" dura zero frames no jogo de verdade. O nascimento
  // (5,7u) e toda a esfera de recarga (7,5u) cabem no raio de 12u, então
  // o jogador nasce protegido e recarrega protegido — e a proteção
  // acaba no instante em que ele sai do anel, com ou sem sonhos.
  function zonaSeguraAtiva() {
    if (!player || !agenciaPos) return false;
    return Math.hypot(player.position.x - agenciaPos.x, player.position.z - agenciaPos.z) <= ZONA_SEGURA.raio;
  }

  // Anima as nuvens (os puffs pulsam devagar e o grupo gira sem pressa)
  // e mantém o chip "☁️ Escondido" do HUD. Só roda com o jogo em
  // andamento — na pausa e no modo foto as nuvens congelam junto com o
  // resto (o guarda !jogando cobre o fim de noite que acontece no meio
  // do mesmo frame do loop).
  function atualizarNevoas(dt, agora) {
    if (!jogando) return;
    const t = agora / 1000;
    for (const n of nevoas3d) {
      n.grupo.rotation.y += dt * 0.15;
      for (const p of n.puffs) {
        p.material.opacity = p.userData.baseOp + Math.sin(t * 1.2 + p.userData.fase) * 0.04;
      }
    }
    const hn = $('hud-nuvem');
    if (hn) hn.style.display = nuvemSobJogador() ? 'inline' : 'none';
  }

  // 🛡️ Zona Segura da Agência: o chip e o anel leem a proteção a cada
  // frame — o chip só aparece protegido (o atualizarHUD também o
  // sincroniza nos refreshes de evento) e o anel dourado pulsa mais
  // forte quando você está dentro dele. A mensagem de estreia só toca
  // quando a zona quebra uma perseguição de verdade (uma só vez por
  // sessão): no nascimento não há Comedor perseguindo, então não há
  // ruído na abertura da noite — e o chip é o lembrete permanente.
  // Só roda com o jogo em andamento, como atualizarNevoas.
  function atualizarZonaSegura(dt, agora) {
    if (!jogando) return;
    const protegida = zonaSeguraAtiva();
    const hz = $('hud-zona');
    if (hz) hz.style.display = protegida ? 'inline' : 'none';
    if (anelZonaMesh) {
      const t = agora / 1000;
      anelZonaMesh.material.opacity = protegida ? ZONA_SEGURA.opacidadeProtegida + Math.sin(t * 4) * ZONA_SEGURA.pulso : ZONA_SEGURA.opacidadeCalma;
    }
    if (protegida && !zonaSeguraAvisada && comedores3d.some(c => c.perseguindo)) {
      zonaSeguraAvisada = true;
      msg('🛡️ Zona segura — os Comedores não te caçam aqui!', 3200);
    }
  }

  // 🌆 Limite do voo: distância do jogador até uma borda do retângulo
  // do clamp (norte = z +46, sul = z −46, leste = x +68, oeste = x −68).
  // Negativa só existe no frame em que o jogador foi parar além da
  // borda (o clamp segura no mesmo frame, antes desta leitura).
  function distanciaAteBorda(lado) {
    if (!player) return Infinity;
    if (lado === 'norte') return LIM.z - player.position.z;
    if (lado === 'sul') return player.position.z + LIM.z;
    if (lado === 'leste') return LIM.x - player.position.x;
    return player.position.x + LIM.x; // oeste
  }
  function distanciaAteBordaMaisPerto() {
    return Math.min(
      distanciaAteBorda('norte'), distanciaAteBorda('sul'),
      distanciaAteBorda('leste'), distanciaAteBorda('oeste'));
  }

  // 🌆 Limite do voo: a faixa da borda mais perto do jogador brilha
  // mais (proximidade = 1 − dist/10, o mesmo "quente/frio" da Luz do
  // Sonho — a borda avisa antes de o jogador encostar nela) e o aviso
  // rearma quando o jogador se afasta 6u de TODAS as bordas — longe da
  // borda, a próxima aproximação avisa de novo. Só roda com o jogo em
  // andamento, como atualizarZonaSegura (na pausa e no menu as faixas
  // congelam no brilho que tinham).
  function atualizarLimiteVoo(dt, agora) {
    if (!jogando) return;
    for (const b of limiteBordas) {
      const dist = distanciaAteBorda(b.lado);
      const prox = Math.max(0, Math.min(1, 1 - dist / LIMITE_VOO.raioProximidade));
      b.mesh.material.opacity = LIMITE_VOO.opacidadeBase +
        (LIMITE_VOO.opacidadePerto - LIMITE_VOO.opacidadeBase) * prox;
    }
    if (limiteAvisado && distanciaAteBordaMaisPerto() > LIMITE_VOO.avisoRearme) limiteAvisado = false;
  }

  // ================= PIRILAMPO, O VAGA-LUME COMPANHEIRO =================
  // Um vaga-lume verde-dourado voa com você em todas as noites: orbita
  // preguiçoso ao seu redor com uma luzinha suave e, quando um Comedor
  // chega a menos de VAGALUME.raioAlerta, pisca vermelho, dispara para o
  // lado do perigo e avisa. Não muda nenhuma regra nem vale estrela: é
  // companhia e alerta. O grupo é corpo (esfera emissiva), halo (esfera
  // transparente maior) e uma luz pontual fraca.
  function criarVagalume() {
    const g = new THREE.Group();
    const corpo = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 12),
      new THREE.MeshStandardMaterial({ color: 0xa8ff6a, emissive: 0xa8ff6a, emissiveIntensity: 2 }));
    g.add(corpo);
    const halo = new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0xa8ff6a, transparent: true, opacity: 0.22, depthWrite: false }));
    g.add(halo);
    const luz = new THREE.PointLight(0xa8ff6a, 0.55, 10);
    g.add(luz);
    // 🧚 Personagens com vida: duas asinhas translúcidas que batem
    // rápido e dois olhinhos — ele olha para onde voa (o grupo vira
    // para a direção do movimento em atualizarVagalume, então os olhos
    // ficam na frente dele, +z). As asas usam o mesmo padrão das asas
    // do jogador: plano deitado na horizontal, batendo ao redor do
    // eixo do voo.
    const asasV = [];
    [-1, 1].forEach(lado => {
      const piv = new THREE.Group(); piv.position.set(-0.05, 0.1, lado * 0.18);
      const asa = new THREE.Mesh(new THREE.PlaneGeometry(0.22, PERSONAGENS.vagalume.asaComprimento),
        new THREE.MeshBasicMaterial({ color: 0xd8ffd0, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false }));
      asa.rotation.x = lado * Math.PI / 2; asa.position.z = lado * PERSONAGENS.vagalume.asaComprimento / 2; piv.add(asa);
      g.add(piv); asasV.push({ piv, lado });
    });
    const olhosV = [];
    [-0.09, 0.09].forEach(ox => {
      const olho = new THREE.Mesh(new THREE.SphereGeometry(PERSONAGENS.vagalume.olho, 8, 8), mat(0x1c1430));
      olho.position.set(ox, 0.05, 0.22); g.add(olho); olhosV.push(olho);
    });
    g.visible = false;
    scene.add(g);
    vagalume = { grupo: g, corpo, halo, luz, asas: asasV, olhos: olhosV };
    return vagalume;
  }

  // Mostra o Pirilampo no começo da noite (só se a opção estiver ligada)
  // e o coloca ao lado do jogador, sem alerta nem farejo.
  function mostrarVagalume() {
    if (!vagalume || !player) return;
    vagalumeAlerta = false;
    vagalumeFarejo = false;
    farejoAvisados.clear();
    cancelarComemoracaoPirilampo(); // noite nova: sem festa da noite anterior
    vagalume.grupo.position.copy(player.position).add(new THREE.Vector3(VAGALUME.orbita.raio, VAGALUME.orbita.altura, 0));
    vagalume.grupo.visible = !!save.config.vagalume;
  }

  // Esconde o Pirilampo (fim de noite, fim de corrida, menu). Sem
  // vaga-lume criado, não faz nada.
  function esconderVagalume() {
    if (vagalume) vagalume.grupo.visible = false;
    vagalumeAlerta = false;
    vagalumeFarejo = false;
    cancelarComemoracaoPirilampo(); // sem Pirilampo visível, sem festa
  }

  // 🧚 Pirilampo comemora junto: a cada entrega o companheiro dá uma
  // volta rápida ao redor do jogador, com as asinhas mais rápidas, o
  // halo mais forte e um chilro alegre — a festa dele anda junto com o
  // gesto do jogador (mesma duração, mesmo nível: a reação cresce com
  // a importância do momento). Só dispara visível (com o Pirilampo
  // desligado não há festa nem chilro — o chilro é a voz dele) e nunca
  // com um Comedor perto agora (o perigo passa por cima da alegria: a
  // distância é medida na hora, não só no último frame, para o chilro
  // não tocar e a festa ser cancelada no frame seguinte). Se uma
  // entrega acontece no meio de uma festa, o relógio recomeça (a festa
  // nova vale mais que o resto da antiga). O relógio é de dt, então
  // congela na pausa e no modo foto com o resto do voo.
  function iniciarComemoracaoPirilampo(nivel) {
    if (!vagalume || !vagalume.grupo.visible || !player) return false;
    for (const c of comedores3d) {
      if (c.grupo.position.distanceTo(player.position) < VAGALUME.raioAlerta) return false;
    }
    comemoraNivel = nivel === 2 ? 2 : 1;
    comemoraDuracao = comemoraNivel === 2 ? VAGALUME.comemora.duracaoGrande : VAGALUME.comemora.duracao;
    comemoraRestante = comemoraDuracao;
    vagalumeComemora = true;
    Audio3.comemoracao();
    return true;
  }
  function cancelarComemoracaoPirilampo() {
    vagalumeComemora = false; comemoraRestante = 0; comemoraDuracao = 0; comemoraNivel = 1;
  }

  // 🛣️ Vaga-lumes do bairro: pontinhos de luz verde-dourada que dançam
  // baixo sobre os jardins e as ruas — o chão ganha vida à noite sem
  // roubar a atenção dos marcadores (brilho = magia, e o bairro inteiro
  // brilha um pouco). Só visual: não se coleta, não vale ⭐, não tem
  // som. Um só THREE.Points com pool fixo (sem alocar por frame): cada
  // um guarda a base, a fase da dança e a fase do piscar; o brilho vem
  // da cor do ponto (vertexColors), não de um material por ponto.
  // Nasce uma só vez no boot (como o chão) e só a visibilidade muda por
  // noite — os jardins ficam onde estão, então não precisa recriar.
  function criarVagalumesBairro() {
    const qtd = RUAS.vagalumes;
    const pos = new Float32Array(qtd * 3);
    const cor = new Float32Array(qtd * 3);
    vagalumes = [];
    // casas: centros x -45/-15/15/45, z ±24, largura ~10, profundidade 8
    const dentroDeCasa = (x, z) => [-45, -15, 15, 45].some(hx => Math.abs(x - hx) < 6.5) && Math.abs(Math.abs(z) - 24) < 6;
    // Agência: caixa em (-52, -20), 13 x 10
    const dentroDaAgencia = (x, z) => Math.abs(x + 52) < 8 && Math.abs(z + 20) < 7;
    for (let i = 0; i < qtd; i++) {
      let x, z, tentativas = 0;
      do {
        // jardins (z ±11..19, na frente das casas), beira das ruas e
        // volta da Agência — nunca dentro de uma casa ou da Agência
        const zona = Math.random();
        if (zona < 0.45) { x = (Math.random() - 0.5) * 110; z = (Math.random() < 0.5 ? -1 : 1) * (11 + Math.random() * 8); }
        else if (zona < 0.75) { x = (Math.random() < 0.5 ? -1 : 1) * (8 + Math.random() * 5); z = (Math.random() - 0.5) * 90; }
        else { x = -60 + Math.random() * 16; z = -28 + Math.random() * 16; }
        tentativas++;
      } while ((dentroDeCasa(x, z) || dentroDaAgencia(x, z)) && tentativas < 20);
      const base = new THREE.Vector3(x, RUAS.vagalumeAltura[0] + Math.random() * (RUAS.vagalumeAltura[1] - RUAS.vagalumeAltura[0]), z);
      vagalumes.push({
        base, fase: Math.random() * Math.PI * 2,
        piscarFase: Math.random() * Math.PI * 2,
        piscarVel: 0.8 + Math.random() * 1.6, // cada um pisca no seu ritmo
        raio: 0.8 + Math.random() * 1.2, // o quanto ele vagueia da base
      });
      pos[i * 3] = base.x; pos[i * 3 + 1] = base.y; pos[i * 3 + 2] = base.z;
      cor[i * 3] = 1; cor[i * 3 + 1] = 1; cor[i * 3 + 2] = 1;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(cor, 3));
    const matVag = new THREE.PointsMaterial({
      size: RUAS.vagalumeTamanho, map: criarTexturaHalo(), transparent: true,
      depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: true,
    });
    vagalumesPts = new THREE.Points(geo, matVag);
    vagalumesPts.visible = false;
    vagalumesPts.frustumCulled = false; // os pontos vagam em volta da base
    scene.add(vagalumesPts);
  }
  // Mostra/esconde os vaga-lumes do bairro (noite/menu/fim de noite).
  function mostrarVagalumesBairro() { if (vagalumesPts) vagalumesPts.visible = true; }
  function esconderVagalumesBairro() { if (vagalumesPts) vagalumesPts.visible = false; }
  // Anima os vaga-lumes do bairro: cada um vagueia devagar em volta da
  // base e pisca no seu ritmo (o brilho nunca apaga de vez). Só roda
  // com o jogo em andamento: na pausa e no modo foto os vaga-lumes
  // congelam junto com o resto (o loop só chama com o jogo rodando).
  function atualizarVagalumesBairro(dt, agora) {
    if (!vagalumesPts || !vagalumesPts.visible) return;
    const t = agora / 1000;
    const posArr = vagalumesPts.geometry.attributes.position.array;
    const corArr = vagalumesPts.geometry.attributes.color.array;
    const r0 = ((RUAS.vagalumeCor >> 16) & 255) / 255;
    const g0 = ((RUAS.vagalumeCor >> 8) & 255) / 255;
    const b0 = (RUAS.vagalumeCor & 255) / 255;
    for (let i = 0; i < vagalumes.length; i++) {
      const v = vagalumes[i];
      // dança: vagueia em volta da base, devagar, sem sair do jardim
      posArr[i * 3] = v.base.x + Math.sin(t * 0.5 + v.fase) * v.raio;
      posArr[i * 3 + 1] = v.base.y + Math.sin(t * 0.9 + v.fase * 2) * 0.35;
      posArr[i * 3 + 2] = v.base.z + Math.cos(t * 0.4 + v.fase) * v.raio;
      // pisca: o brilho sobe e desce no ritmo de cada um (nunca apaga de vez)
      const b = 0.15 + 0.85 * Math.pow(0.5 + 0.5 * Math.sin(t * v.piscarVel + v.piscarFase), 2);
      corArr[i * 3] = r0 * b; corArr[i * 3 + 1] = g0 * b; corArr[i * 3 + 2] = b0 * b;
    }
    vagalumesPts.geometry.attributes.position.needsUpdate = true;
    vagalumesPts.geometry.attributes.color.needsUpdate = true;
  }

  // Anima o Pirilampo: segue o jogador com atraso (órbita preguiçosa que
  // flutua) e vigia os Comedores. Em alerta ele dispara para o lado do
  // Comedor mais perto, pisca vermelho rápido e avisa uma vez — o aviso
  // rearma quando o perigo se afasta. 🔥 Farejo de segredos: com um
  // segredo por perto ele fica animado (halo mais forte e rápido, luz
  // maior, asinhas mais rápidas) na medida da proximidade — sem apontar
  // direção: é "quente/frio" sem texto. Só roda com o jogo em andamento:
  // na pausa e no modo foto o Pirilampo congela junto com o resto (o
  // loop só chama esta função dentro do bloco de jogo rodando).
  function atualizarVagalume(dt, agora) {
    if (!vagalume || !vagalume.grupo.visible || !player) {
      // escondido (opção desligada, menu, fim de noite): não está
      // farejando nada — sem isto o estado ficava preso no último valor
      vagalumeFarejo = false;
      return;
    }
    const t = agora / 1000;
    // o Comedor mais perto do jogador (null = noite sem Comedores)
    let maisPerto = null, menorDist = Infinity;
    for (const c of comedores3d) {
      const d = c.grupo.position.distanceTo(player.position);
      if (d < menorDist) { menorDist = d; maisPerto = c; }
    }
    const emAlerta = !!maisPerto && menorDist < VAGALUME.raioAlerta;
    if (emAlerta && !vagalumeAlerta) {
      msg('🔥 O Pirilampo avisa: um Comedor está perto!', 2600);
      Audio3.aviso();
    }
    vagalumeAlerta = emAlerta;
    // 🧚 comemoração: o relógio é de dt (congela na pausa e no modo
    // foto, porque esta função só roda com o jogo em andamento) e o
    // alerta de perigo cancela a festa na hora — o perigo passa por
    // cima da alegria, como passa por cima do farejo (o farejo continua
    // valendo por baixo: a festa só toma os canais visuais dele).
    if (comemoraRestante > 0) comemoraRestante = Math.max(0, comemoraRestante - dt);
    if (comemoraRestante <= 0) vagalumeComemora = false;
    if (emAlerta && vagalumeComemora) cancelarComemoracaoPirilampo();
    const emComemoracao = vagalumeComemora && comemoraRestante > 0;
    // 🔥 farejo de segredos: o segredo não coletado mais perto (null =
    // nenhum na noite) — o Pirilampo sente quando está a menos de
    // VAGALUME.farejo.raio e fica animado, sem apontar direção nenhuma:
    // é "quente/frio" sem texto, como a luz do sonho. O alerta de
    // perigo passa por cima do farejo: com um Comedor perto, o
    // Pirilampo avisa do perigo, não do segredo. O aviso (som + mensagem)
    // toca uma só vez por segredo por noite.
    let segredoPerto = null, distSegredo = Infinity;
    for (const s of segredos3d) {
      const d = s.grupo.position.distanceTo(player.position);
      if (d < distSegredo) { distSegredo = d; segredoPerto = s; }
    }
    const emFarejo = !emAlerta && !!segredoPerto && distSegredo <= raioFarejoEfetivo();
    // o aviso toca na ENTRADA no raio (borda de subida) — não no spawn
    // da noite nem a cada frame: entrar, sair e entrar de novo não
    // reavisa o mesmo segredo. O sino toca uma vez por segredo por
    // noite; a mensagem de texto é tutorial e aparece uma só vez por
    // sessão, só depois dos 5s iniciais da noite (a abertura dura 4,2s
    // e não pode ser engolida) — depois disso o visual + o sino bastam,
    // e a mensagem única não rouba a linha de msg de outro sistema.
    if (emFarejo && !vagalumeFarejo && !farejoAvisados.has(segredoPerto)) {
      farejoAvisados.add(segredoPerto);
      Audio3.farejo();
      const decorrido = (agora - inicioNoite) / 1000;
      if (!farejoMensagemMostrada && decorrido > VAGALUME.farejo.msgApos) {
        farejoMensagemMostrada = true;
        msg('🔥 O Pirilampo farejou algo por aqui... explore o bairro!', 3000);
      }
    }
    vagalumeFarejo = emFarejo;
    // proximidade do segredo: 0 na borda do raio, 1 em cima dele — a
    // animação do Pirilampo cresce com ela (o jogador sente o "quente")
    const prox = emFarejo ? 1 - distSegredo / raioFarejoEfetivo() : 0;
    // alvo: em alerta, um ponto entre o jogador e o Comedor (ele aponta
    // o perigo); em festa, uma volta rápida ao redor do jogador (o
    // ângulo avança o bastante para as voltas caberem na duração — a
    // órbita abre e sobe um pouco no meio da volta, como um looping de
    // alegria); calmo, a órbita preguiçosa ao redor do jogador
    const alvo = new THREE.Vector3();
    if (emAlerta) {
      const dir = maisPerto.grupo.position.clone().sub(player.position);
      dir.y = 0;
      if (dir.length() > 0.01) dir.normalize();
      alvo.copy(player.position).addScaledVector(dir, 1.6).add(new THREE.Vector3(0, 1, 0));
    } else if (emComemoracao) {
      const voltas = comemoraNivel === 2 ? VAGALUME.comemora.voltasGrande : VAGALUME.comemora.voltas;
      vagalumeAng += dt * (voltas * Math.PI * 2 / comemoraDuracao);
      const pC = comemoraDuracao > 0 ? 1 - comemoraRestante / comemoraDuracao : 0;
      const raioC = VAGALUME.orbita.raio + VAGALUME.comemora.raioExtra;
      alvo.set(
        player.position.x + Math.cos(vagalumeAng) * raioC,
        player.position.y + VAGALUME.orbita.altura + VAGALUME.comemora.alturaExtra * Math.sin(Math.PI * Math.min(1, pC)) + Math.sin(t * 2) * 0.3,
        player.position.z + Math.sin(vagalumeAng) * raioC);
    } else {
      vagalumeAng += dt * 0.9;
      alvo.set(
        player.position.x + Math.cos(vagalumeAng) * VAGALUME.orbita.raio,
        player.position.y + VAGALUME.orbita.altura + Math.sin(t * 2) * 0.3,
        player.position.z + Math.sin(vagalumeAng) * VAGALUME.orbita.raio);
    }
    // segue com atraso (em alerta dispara mais rápido) — o atraso é o
    // que faz ele parecer vivo, em vez de grudado no jogador; na festa
    // o atraso encurta BASTANTE (ele acompanha a volta rápida, sem
    // grudar nela): o alvo gira a ~7 rad/s e, com taxa 10, a posição
    // ficava para trás e o raio não saía de ~2,8u (o alvo é 3,4u) —
    // com taxa 20 o raio chega a ~3,2u e a órbita abre de verdade
    vagalume.grupo.position.lerp(alvo, Math.min(1, dt * (emAlerta ? 6 : emComemoracao ? 20 : 2.5)));
    // cor e brilho: verde-dourado calmo, vermelho-laranja em alerta
    const cor = emAlerta ? VAGALUME.corAlerta : VAGALUME.cor;
    vagalume.corpo.material.color.set(cor);
    vagalume.corpo.material.emissive.set(cor);
    vagalume.halo.material.color.set(cor);
    vagalume.luz.color.set(cor);
    // pisca devagar calmo, rápido em alerta — e no farejo o halo pulsa
    // mais rápido e mais forte quanto mais perto do segredo (a base
    // sobe de 0,18 para 0,40 e a frequência de 3 para 12 Hz); na festa
    // o halo fica ainda mais forte e rápido que o farejo no auge (a
    // alegria é o estado mais brilhante dele — o calmo nunca passa
    // de 0,26 e a festa nunca cai abaixo de 0,35)
    vagalume.halo.material.opacity = emAlerta
      ? 0.15 + 0.35 * (0.5 + 0.5 * Math.sin(t * 12))
      : emComemoracao
        ? VAGALUME.comemora.haloMax * (0.85 + 0.15 * Math.sin(t * 14))
        : emFarejo
          ? (0.18 + 0.22 * prox) + (0.08 + 0.1 * prox) * Math.sin(t * (3 + 9 * prox))
          : 0.18 + 0.08 * Math.sin(t * 3);
    vagalume.luz.intensity = emAlerta ? 0.8 : emComemoracao ? VAGALUME.comemora.luzMax : 0.55 + (VAGALUME.farejo.luzMax - 0.55) * prox;
    // 🧚 Personagens com vida: as asinhas batem rápido o tempo todo e
    // ele olha para onde voa — o grupo vira para a direção do movimento
    // (só no plano horizontal, para não balançar ao subir e descer).
    // Sem direção (quase parado), mantém a orientação que já tinha.
    // No farejo as asinhas batem mais rápido (até 1,6x no auge) — dá
    // para ver de longe que ele está animado, sem ler nada. Na festa
    // batem no mesmo ritmo do auge do farejo: a alegria e a animação
    // falam a mesma língua de asas.
    const batida = PERSONAGENS.vagalume.batida * (emComemoracao ? VAGALUME.comemora.batidaMult : 1 + (VAGALUME.farejo.batidaMult - 1) * prox);
    vagalume.asas.forEach(a => a.piv.rotation.x = Math.sin(t * batida) * 0.9 * a.lado);
    const dirVoo = alvo.clone().sub(vagalume.grupo.position);
    dirVoo.y = 0;
    if (dirVoo.length() > 0.05) vagalume.grupo.lookAt(vagalume.grupo.position.clone().add(dirVoo));
    // calmo, o corpo respira (pulsa de leve); em alerta ele incha um
    // pouco, como quem se assusta; no farejo o corpo pulsa mais forte e
    // mais rápido com a proximidade do segredo; na festa ele pulsa
    // forte e rápido como no auge do farejo — o corpo inteiro comemora
    const respiro = emAlerta ? 1.08
      : emComemoracao ? 1 + Math.sin(t * 8) * 0.1
      : emFarejo ? 1 + Math.sin(t * (2.5 + 6 * prox)) * (PERSONAGENS.vagalume.respiro + 0.06 * prox)
      : 1 + Math.sin(t * 2.5) * PERSONAGENS.vagalume.respiro;
    vagalume.corpo.scale.set(respiro, respiro, respiro);
  }

  // ================= 🦉 CORUJA DO BAIRRO =================
  // Uma coruja de verdade pousa nos telhados — ela é o corpo do pio
  // dos Sons da noite: quando a coruja pia no som, é ELA que você
  // ouve (a cabeça inclina para cima e o bico abre no mesmo instante
  // do "hu-hu"). Ela vive a vida dela: vira a cabeça para os lados,
  // pisca, e quando o jogador chega perto levanta voo e pousa noutro
  // telhado. Só mundo vivo: não vale ⭐, não tem regra nova, não tem
  // luz nova e não atrapalha entrega nenhuma — ela foge antes de você
  // chegar (o raio de fuga é 8u e o jogador nunca precisa pousar no
  // telhado dela). 10 meshes, materiais partilhados, sem colisor: o
  // voo de fuga é curto e ela nunca fica no caminho de uma entrega.
  function poleiroCasa(c) {
    // o ponto do telhado onde a coruja pousa, por arquétipo — medido
    // na geometria de criarCasas, para os pés não flutuarem nem
    // afundarem no telhado: cumeeira nas duas-águas, meio da laje na
    // inclinada, laje no plano e face do cone (fora do pináculo
    // dourado) na pirâmide e na torre
    const a = c.altura, t = c.arq.telhado;
    if (t === 'duas-aguas') return new THREE.Vector3(c.x, a + 2.85, c.z);
    if (t === 'inclinado') return new THREE.Vector3(c.x, a + 1.35, c.z);
    if (t === 'plano') return new THREE.Vector3(c.x, a + 0.65, c.z);
    return new THREE.Vector3(c.x + 1.5, a + 2.95, c.z); // piramide e torre
  }
  // escolhe um poleiro novo: outra casa que não a atual e a pelo menos
  // CORUJA.distPoleiro do jogador (na prática qualquer outra casa já
  // está a 22u ou mais — a regra só protege o 1º poleiro da noite,
  // perto da Agência, onde o jogador nasce)
  function escolherPoleiro(excluir) {
    const livres = casas3d.map((c, i) => i).filter(i => i !== excluir
      && (!player || poleiroCasa(casas3d[i]).distanceTo(player.position) >= CORUJA.distPoleiro));
    const lista = livres.length ? livres : casas3d.map((c, i) => i).filter(i => i !== excluir);
    return lista.length ? lista[Math.floor(Math.random() * lista.length)] : 0;
  }
  function criarCoruja() {
    const g = new THREE.Group();
    const corpoMat = mat(0x6b5a4a); // marrom-acinzentado, cor de coruja da noite
    const corpo = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 14), corpoMat);
    corpo.scale.set(1, 1.25, 0.9);
    corpo.position.y = 0.45;
    g.add(corpo);
    // cabeça num grupo próprio: ela vira para os lados, inclina no pio
    // e carrega os olhos, o bico e as orelhinhas
    const cabeca = new THREE.Group();
    cabeca.position.y = 0.95;
    g.add(cabeca);
    const cab = new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 14), mat(0x7a6858));
    cabeca.add(cab);
    const olhosC = [];
    [-0.11, 0.11].forEach(ox => {
      const olho = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10),
        new THREE.MeshStandardMaterial({ color: CORUJA.olhosCor, emissive: CORUJA.olhosCor, emissiveIntensity: 1.2 }));
      olho.position.set(ox, 0.03, 0.24);
      cabeca.add(olho); olhosC.push(olho);
    });
    const bico = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.14, 8), mat(0xffa040));
    bico.rotation.x = Math.PI / 2; // aponta para a frente (+z)
    bico.position.set(0, -0.03, 0.3);
    cabeca.add(bico);
    [-0.16, 0.16].forEach(ox => {
      const orelha = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.22, 6), corpoMat);
      orelha.position.set(ox, 0.28, 0);
      cabeca.add(orelha);
    });
    // asas dobradas ao lado do corpo quando pousada; batem no voo
    const asas = [];
    [-1, 1].forEach(lado => {
      const piv = new THREE.Group();
      piv.position.set(lado * 0.38, 0.6, 0);
      const asa = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.55, 0.3), corpoMat);
      asa.position.y = -0.25;
      piv.add(asa);
      piv.rotation.z = lado * 0.15; // dobrada junto ao corpo
      g.add(piv); asas.push({ piv, lado });
    });
    const rabo = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.35, 0.06), corpoMat);
    rabo.position.set(0, 0.22, -0.4);
    rabo.rotation.x = 0.4;
    g.add(rabo);
    g.visible = false;
    scene.add(g);
    coruja = { grupo: g, corpo, cabeca, olhos: olhosC, bico, asas };
    return coruja;
  }
  // Mostra a coruja no começo da noite, pousada num telhado sorteado
  // (longe do jogador, para não assustar na hora em que a noite começa).
  function mostrarCoruja() {
    if (!coruja || !casas3d.length) return;
    corujaCasa = escolherPoleiro(-1);
    corujaEstado = 'pousada';
    corujaVooT = 0;
    corujaGracaAte = 0;
    corujaPioAte = 0;
    corujaPiscarAte = 0;
    corujaProxPiscar = performance.now() + 3000;
    corujaProxVirada = performance.now() + 3000;
    corujaCabecaAlvo = 0;
    corujaPiosVistos = Audio3.estadoAmbiente().corujas; // não piar um pio antigo
    corujasNoite = 0;
    coruja.grupo.position.copy(poleiroCasa(casas3d[corujaCasa]));
    coruja.grupo.rotation.set(0, 0, 0);
    coruja.cabeca.rotation.set(0, 0, 0);
    coruja.grupo.visible = true;
  }
  // Esconde a coruja (fim de noite, fim de corrida, menu).
  function esconderCoruja() {
    if (coruja) coruja.grupo.visible = false;
    corujaEstado = 'pousada';
  }
  // Anima a coruja: pousada ela vira a cabeça, pisca e pia junto com o
  // som; voando, bate as asas no arco até o próximo telhado. Só roda
  // com o jogo em andamento: na pausa e no modo foto ela congela junto
  // com o resto (o loop só chama dentro do bloco de jogo rodando).
  function atualizarCoruja(dt, agora) {
    if (!coruja || !coruja.grupo.visible || !player) return;
    const t = agora / 1000;
    // 🦉 o pio tem corpo: quando o contador de pios do Audio3 cresce,
    // a coruja pia junto — cabeça para cima e bico aberto por
    // CORUJA.pioDuracao. Com os sons desligados o contador não cresce
    // e ela não pia (o gesto é a parte visível do som, não um teatro
    // mudo).
    const pios = Audio3.estadoAmbiente().corujas;
    if (pios !== corujaPiosVistos) {
      corujaPiosVistos = pios;
      if (corujaEstado === 'pousada') corujaPioAte = agora + CORUJA.pioDuracao * 1000;
    }
    if (corujaEstado === 'voando') {
      // voo de fuga: arco do poleiro atual ao próximo, com as asas
      // batendo — o meio do arco fica CORUJA.vooAltura acima do
      // telhado mais alto, para ela passar por cima de tudo
      corujaVooT += dt / CORUJA.vooDuracao;
      const k = Math.min(1, corujaVooT);
      const a = corujaVooDe, b = corujaVooPara, m = corujaVooMeio;
      const x = (1 - k) * (1 - k) * a.x + 2 * (1 - k) * k * m.x + k * k * b.x;
      const y = (1 - k) * (1 - k) * a.y + 2 * (1 - k) * k * m.y + k * k * b.y;
      const z = (1 - k) * (1 - k) * a.z + 2 * (1 - k) * k * m.z + k * k * b.z;
      const antes = coruja.grupo.position.clone();
      coruja.grupo.position.set(x, y, z);
      const dir = coruja.grupo.position.clone().sub(antes);
      dir.y = 0;
      if (dir.length() > 0.01) coruja.grupo.lookAt(coruja.grupo.position.clone().add(dir));
      const batida = Math.sin(t * CORUJA.batida * Math.PI * 2);
      coruja.asas.forEach(w => { w.piv.rotation.z = w.lado * (0.6 + batida * 0.45); });
      if (k >= 1) {
        // pousou no telhado novo: volta à rotina, com um tempo de
        // graça sem fugir de novo (para não pingar de telhado em
        // telhado se o jogador ficar parado embaixo dela)
        corujaEstado = 'pousada';
        corujaGracaAte = agora + CORUJA.graca * 1000;
        coruja.cabeca.rotation.set(0, 0, 0);
        coruja.asas.forEach(w => { w.piv.rotation.z = w.lado * 0.15; });
      }
      return;
    }
    // pousada: a cabeça vira devagar para os lados, de tempos em tempos
    if (agora >= corujaProxVirada) {
      corujaProxVirada = agora + (CORUJA.giroMin + Math.random() * (CORUJA.giroMax - CORUJA.giroMin)) * 1000;
      corujaCabecaAlvo = (Math.random() * 2 - 1) * CORUJA.giroCabeca;
    }
    const piando = agora < corujaPioAte;
    const cabecaYaw = coruja.cabeca.rotation.y + (corujaCabecaAlvo - coruja.cabeca.rotation.y) * Math.min(1, dt * 3);
    // no pio a cabeça inclina para cima (o "hu-hu" sai com o bico para
    // o céu); fora dele, a cabeça fica nivelada
    const cabecaPitch = piando ? -0.5 : 0;
    coruja.cabeca.rotation.set(cabecaPitch, cabecaYaw, 0);
    coruja.bico.scale.set(1, piando ? 1.6 : 1, 1);
    // pisca como o jogador: olhos achatam por 0,12s a cada 2,5–5,5s
    if (agora >= corujaProxPiscar) {
      corujaProxPiscar = agora + (PERSONAGENS.piscar.min + Math.random() * (PERSONAGENS.piscar.max - PERSONAGENS.piscar.min)) * 1000;
      corujaPiscarAte = agora + PERSONAGENS.piscar.duracao * 1000;
    }
    const piscando = agora < corujaPiscarAte;
    coruja.olhos.forEach(o => o.scale.set(1, piscando ? 0.12 : 1, 1));
    // asas dobradas, quietas, enquanto pousada
    coruja.asas.forEach(w => { w.piv.rotation.z = w.lado * 0.15; });
    // fuga: o jogador chegou perto demais — ela levanta voo para outro
    // telhado (e a noite conta quantas vezes você assustou a coruja)
    if (agora >= corujaGracaAte && coruja.grupo.position.distanceTo(player.position) < CORUJA.raioFuga) {
      corujasNoite++;
      save.estatisticas.corujas = (save.estatisticas.corujas || 0) + 1;
      const de = coruja.grupo.position.clone();
      const para = escolherPoleiro(corujaCasa);
      const destino = poleiroCasa(casas3d[para]);
      corujaCasa = para;
      corujaVooDe = de;
      corujaVooPara = destino.clone();
      corujaVooMeio = new THREE.Vector3((de.x + destino.x) / 2, Math.max(de.y, destino.y) + CORUJA.vooAltura, (de.z + destino.z) / 2);
      corujaVooT = 0;
      corujaEstado = 'voando';
    }
  }

  // ================= 🔦 LUZ DO SONHO =================
  // O sonho carregado na mochila brilha: um halo na cor do sonho ao
  // redor do jogador e uma poça de luz no chão abaixo dele. Não é uma
  // terceira seta — a seta e o minimapa já resolvem achar a casa: é
  // presença (a carga ganha corpo, o jogador sente o sonho que leva) e
  // proximidade (quanto mais perto da casa certa, mais forte a luz —
  // "quente/frio" sem texto, sem placa e sem HUD). A cor segue a do
  // marcador da casa-alvo: dourado, relâmpago, especial rosa ou a cor
  // do tipo do sonho. Sem PointLight nova: só um sprite aditivo (que
  // olha sempre para a câmera, como o halo da lua) e um círculo no
  // chão (o mesmo padrão das poças dos postes) — 1 mesh a mais na
  // cena, sem alocação por frame (a cor só é aplicada quando muda).
  // Nasce escondida no boot; o loop liga e desliga a cada frame
  // enquanto o jogo roda (mochila vazia = sem luz) e congela na pausa
  // e no modo foto junto com o resto, porque só roda dentro do bloco
  // jogando && !pausado.
  function criarLuzSonho() {
    const haloMat = new THREE.SpriteMaterial({
      map: criarTexturaBrilho(), color: 0xffd700, transparent: true,
      opacity: LUZ_SONHO.opMin, depthWrite: false, blending: THREE.AdditiveBlending,
    });
    const halo = new THREE.Sprite(haloMat);
    halo.scale.set(LUZ_SONHO.raioMin, LUZ_SONHO.raioMin, 1);
    halo.visible = false;
    scene.add(halo);
    // a poça de luz no chão: círculo raio 1 com a escala regulando o
    // raio (como as poças dos postes, que usam CircleGeometry + opacidade)
    const pocaMat = new THREE.MeshBasicMaterial({
      color: 0xffd700, transparent: true, opacity: LUZ_SONHO.pocaOpMin, depthWrite: false,
    });
    const poca = new THREE.Mesh(new THREE.CircleGeometry(1, 20), pocaMat);
    poca.rotation.x = -Math.PI / 2;
    poca.position.set(0, 0.06, 0);
    poca.visible = false;
    scene.add(poca);
    luzSonho = { halo, haloMat, poca, pocaMat, corAtual: '#ffd700' };
    return luzSonho;
  }
  // Esconde a luz do sonho (fim de noite, fim de corrida, menu).
  function esconderLuzSonho() {
    if (!luzSonho) return;
    luzSonho.halo.visible = false;
    luzSonho.poca.visible = false;
  }
  // O alvo da luz é o mesmo da seta-guia: a casa da próxima entrega
  // mais perto, com pedido pendente e o sonho na mochila. Sem casa
  // (tudo entregue e a mochila ainda com sonhos), o alvo é a Agência
  // — voltar para recarregar. Sem sonho na mochila, não há luz.
  function alvoLuzSonho() {
    if (!mochila.length || !player) return null;
    let melhor = null, melhorD = 1e9;
    for (const c of casas3d) {
      if (c.pedido && !c.entregue && mochila.includes(c.pedido.id)) {
        const d = player.position.distanceTo(c.janelaPos);
        if (d < melhorD) { melhorD = d; melhor = c; }
      }
    }
    if (melhor) return { casa: melhor, dist: melhorD };
    return { casa: null, dist: player.position.distanceTo(agenciaPos) };
  }
  // A cor da luz é a do marcador da casa-alvo (dourado, relâmpago,
  // especial, cadeia ou o tipo do sonho); sem casa, a do primeiro sonho
  // da mochila — o dourado carregado continua dourado.
  function corLuzSonho(alvo) {
    if (alvo.casa) {
      const c = alvo.casa;
      return c.dourado ? DOURADO.cor : c.relampago ? RELAMPAGO.cor
        : c.especial ? ESPECIAIS.cor : c.cadeia ? CADEIA.cor : c.pedido.cor;
    }
    const id = mochila[0];
    if (id === douradoId) return DOURADO.cor;
    const s = SONHOS.find(x => x.id === id);
    return s ? s.cor : '#ffd700';
  }
  // Anima a luz do sonho: halo ao redor do jogador e poça no chão
  // abaixo dele, com a cor do sonho e a força da proximidade — longe
  // da casa o brilho é um sussurro, colado nela ele acende. O brilho
  // respira devagar, no mesmo ritmo calmo do orbe do marcador.
  function atualizarLuzSonho(dt, agora) {
    if (!luzSonho || !player) return;
    const alvo = alvoLuzSonho();
    if (!alvo) { luzSonho.halo.visible = false; luzSonho.poca.visible = false; return; }
    const prox = 1 - Math.min(1, alvo.dist / LUZ_SONHO.distMax);
    const resp = 1 + LUZ_SONHO.respiracao * Math.sin((agora / 1000) * 2.2);
    const cor = corLuzSonho(alvo);
    if (luzSonho.corAtual !== cor) {
      luzSonho.corAtual = cor;
      luzSonho.haloMat.color.set(cor);
      luzSonho.pocaMat.color.set(cor);
    }
    const op = (LUZ_SONHO.opMin + (LUZ_SONHO.opMax - LUZ_SONHO.opMin) * prox) * resp;
    const esc = LUZ_SONHO.raioMin + (LUZ_SONHO.raioMax - LUZ_SONHO.raioMin) * prox;
    luzSonho.haloMat.opacity = Math.min(1, op);
    luzSonho.halo.scale.set(esc, esc, 1);
    luzSonho.halo.position.copy(player.position).add(new THREE.Vector3(0, LUZ_SONHO.yHalo, 0));
    luzSonho.halo.visible = true;
    const pocaOp = LUZ_SONHO.pocaOpMin + (LUZ_SONHO.pocaOpMax - LUZ_SONHO.pocaOpMin) * prox;
    const pocaR = LUZ_SONHO.pocaRaioMin + (LUZ_SONHO.pocaRaioMax - LUZ_SONHO.pocaRaioMin) * prox;
    luzSonho.pocaMat.opacity = Math.min(1, pocaOp * resp);
    luzSonho.poca.scale.set(pocaR, pocaR, 1);
    luzSonho.poca.position.set(player.position.x, 0.06, player.position.z);
    luzSonho.poca.visible = true;
  }

  // ================= MORADOR NA JANELA =================
  // Ao entregar um sonho, o morador da casa aparece na janela de cima e
  // acena — a entrega vira um momento e os moradores finalmente ficam
  // visíveis (até aqui só existiam por nome na placa do pedido especial).
  // O modelo é simples de propósito: cabeça, cabelo, ombros de pijama e
  // um braço que acena, com um brilho quente atrás que "acende" a janela
  // (rosa no pedido especial, como o coração da placa). 1 morador visível
  // por vez, sem luz nova: 8 grupos pequenos, 5 meshes cada — custo
  // desprezível no Redmi Note 8 Pro.
  // 🪟 Janelas vivas — a rotina na janela: 3 sprites na janela de
  // cima da esquerda (a mesma onde o morador nasce): o acordado (em
  // pé, esperando o sonho), o dormindo (deitado, depois da entrega)
  // e o "Z" (que sobe da janela de tempos em tempos). As texturas são
  // criadas uma só vez e partilhadas pelas 8 casas; os sprites nascem
  // escondidos e o atualizarRotinaJanelas decide quem aparece. Como
  // a placa, são sprites com renderOrder 10 (LEITURA.ordem — a névoa
  // não lava a silhueta) e depthWrite false: atrás da casa, o teste
  // de profundidade os esconde, como a placa vista por trás.
  function criarSilhuetaRotina(i, altura, largura, frente, faceZ) {
    if (!texSilhuetaAcordado) texSilhuetaAcordado = criarTexturaSilhuetaAcordado();
    if (!texSilhuetaDormindo) texSilhuetaDormindo = criarTexturaSilhuetaDormindo();
    if (!texSilhuetaTrabalhando) texSilhuetaTrabalhando = criarTexturaSilhuetaTrabalhando();
    if (!texZ) texZ = criarTexturaZ();
    const wx = largura / 2 - 2.1;
    const baseY = altura - 1.6;
    const z = faceZ + frente * JANELA_ROTINA.afastamento;
    const mk = (tex, w, h, dy) => {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
      sp.scale.set(w, h, 1);
      sp.position.set(-wx, baseY + dy, z);
      sp.renderOrder = LEITURA.ordem;
      sp.visible = false;
      return sp;
    };
    // 🕰️ o noturno trabalha na janela: o sprite do acordado dele usa
    // a textura trabalhando (sentado, com a lamparina) — o mesmo sprite,
    // a mesma escala, a mesma posição; só a textura muda, então o censo
    // não muda (0 sprites e 0 meshes novas no bairro inteiro)
    const texAcordado = (MORADORES[i] || {}).turno === 'noite' ? texSilhuetaTrabalhando : texSilhuetaAcordado;
    const acordado = mk(texAcordado, JANELA_ROTINA.larguraAcordado, JANELA_ROTINA.alturaAcordado, 0.05);
    const dormindo = mk(texSilhuetaDormindo, JANELA_ROTINA.larguraDormindo, JANELA_ROTINA.alturaDormindo, -0.3);
    const zSprite = mk(texZ, JANELA_ROTINA.tamanhoZ, JANELA_ROTINA.tamanhoZ, 0.55);
    zSprite.material.opacity = 0;
    return { acordado, dormindo, z: zSprite, estado: 'nenhum', zT: 0, baseY };
  }

  function criarMorador(i, altura, largura, frente, faceZ) {
    const morador = MORADORES[i] || MORADORES[0];
    const g = new THREE.Group();
    // brilho da janela: plano quente atrás do morador, que acende quando
    // ele aparece (material próprio por morador, para não tocar nas
    // janelas das outras casas, que compartilham material)
    const brilho = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 2.5),
      new THREE.MeshBasicMaterial({ color: MORADOR_JANELA.corBrilho, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
    brilho.position.set(0, 0, -0.18);
    g.add(brilho);
    // ombros de pijama (a cor é a do morador) — só o alto do corpo, como
    // quem se debruça na janela; o resto fica atrás do peitoril
    const corpo = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.75, 0.42), mat(morador.pijama));
    corpo.position.set(0, -0.18, 0.02);
    g.add(corpo);
    // cabeça com cabelo (o cabelo é uma esfera achatada um fio maior,
    // deslocada para trás — de frente, vira a moldura do rosto)
    const cabeca = new THREE.Mesh(new THREE.SphereGeometry(0.33, 14, 14), mat(0xffd9a0));
    cabeca.position.set(0, 0.48, 0.02);
    g.add(cabeca);
    const cabelo = new THREE.Mesh(new THREE.SphereGeometry(0.35, 14, 14), mat(morador.cabelo));
    cabelo.scale.set(1, 0.72, 1);
    cabelo.position.set(0, 0.58, -0.05);
    g.add(cabelo);
    // braço que acena: o pivô fica no ombro e o braço estende para cima
    // — a onda gira o pivô, não o braço (se girasse o braço, ele giraria
    // em torno do próprio centro e pareceria uma hélice)
    const braco = new THREE.Group();
    braco.position.set(0.58, 0.05, 0.05);
    const bracoMesh = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.72, 0.17), mat(0xffd9a0));
    bracoMesh.position.set(0, 0.34, 0);
    braco.add(bracoMesh);
    braco.rotation.z = -0.45; // levantado, pronto para acenar
    g.add(braco);
    // nasce na janela de cima da esquerda; mostrarMorador escolhe a
    // janela mais perto do jogador (esquerda ou direita) na hora
    const wx = largura / 2 - 2.1;
    g.position.set(-wx, altura - 1.6, faceZ + frente * 0.30);
    g.rotation.y = frente > 0 ? 0 : Math.PI; // de frente para a rua
    g.visible = false;
    return { grupo: g, braco, brilho, baseY: altura - 1.6 };
  }

  // Mostra o morador da casa na janela: escolhe a janela de cima mais
  // perto do jogador, acende o brilho (rosa no pedido especial), conta o
  // aceno nas estatísticas e toca o sino suave do agradecimento. Se outro
  // morador ainda estiver acenando (entrega rápida seguida), ele some
  // antes — só 1 morador aparece por vez.
  function mostrarMorador(casa, especial) {
    const idx = casas3d.indexOf(casa);
    if (idx < 0 || !moradores3d[idx]) return;
    if (moradorAtivo) moradorAtivo.m.grupo.visible = false;
    const m = moradores3d[idx];
    const wx = casa.largura / 2 - 2.1;
    const jx = (player && player.position.x >= casa.x) ? wx : -wx;
    m.grupo.position.set(jx, casa.altura - 1.6, casa.frente * 4 + casa.frente * 0.30);
    m.grupo.rotation.y = casa.frente > 0 ? 0 : Math.PI;
    m.baseY = casa.altura - 1.6;
    m.brilho.material.color.set(especial ? MORADOR_JANELA.corBrilhoEspecial : MORADOR_JANELA.corBrilho);
    m.grupo.visible = true;
    moradorAtivo = {
      m, casa, t: 0, especial: !!especial,
      duracao: MORADOR_JANELA.duracao + (especial ? MORADOR_JANELA.especialExtra : 0),
    };
    acenosNoite++;
    save.estatisticas.acenos = (save.estatisticas.acenos || 0) + 1;
    Save.save(save);
    Audio3.aceno();
  }

  // Esconde todos os moradores (fim de noite, fim de corrida, menu,
  // noite nova) e restaura a pose de descanso de cada um — sem isto, um
  // morador escondido no meio do balanço ou do encolhimento ficaria com
  // a posição/escala torta na próxima vez que aparecesse. Sem morador
  // criado, não faz nada.
  function esconderMoradores() {
    moradores3d.forEach(m => {
      m.grupo.visible = false;
      m.grupo.scale.set(1, 1, 1);
      m.grupo.position.y = m.baseY;
      m.brilho.material.opacity = 0;
    });
    moradorAtivo = null;
  }

  // Anima o morador que está acenando: entra com um pulinho (escala com
  // overshoot, como quem surge na janela), balança um fio, acena com o
  // braço e some encolhendo no fim do tempo. Só roda com o jogo em
  // andamento — na pausa e no modo foto o morador congela junto com o
  // resto (o loop só chama esta função dentro do bloco de jogo rodando).
  function atualizarMorador(dt, agora) {
    if (!moradorAtivo || !jogando) return;
    const a = moradorAtivo, m = a.m;
    a.t += dt;
    const t = a.t, dur = a.duracao;
    // escala: sobe com overshoot, fica em 1 e encolhe nos últimos 0,3s
    let escala = 1;
    if (t < MORADOR_JANELA.subir) {
      const x = t / MORADOR_JANELA.subir;
      escala = 1 + 2.7 * Math.pow(x - 1, 3) + 1.7 * Math.pow(x - 1, 2); // easeOutBack
    } else if (t > dur - 0.3) {
      escala = Math.max(0.01, 1 - (t - (dur - 0.3)) / 0.3);
    }
    m.grupo.scale.set(escala, escala, escala);
    // balanço leve, como quem se inclina na janela para ver o entregador
    m.grupo.position.y = m.baseY + Math.sin(t * 3) * 0.04;
    // braço acena: gira para lá e para cá em torno do ombro
    m.braco.rotation.z = -0.45 + Math.sin(t * 7) * 0.5;
    // brilho da janela acende junto e apaga no fim, com a escala
    m.brilho.material.opacity = 0.35 * Math.min(1, escala);
    if (t >= dur) { m.grupo.visible = false; moradorAtivo = null; }
  }

  // 🪟 Janelas vivas — a rotina na janela: a cada quadro, o estado de
  // cada casa é derivado de c.pedido/c.entregue (nada guardado além do
  // relógio do "Z"): pedido pendente = 'esperando' (a silhueta acordada
  // na janela, respirando suave) — ou 'trabalhando', se o morador é
  // noturno (a silhueta sentada, com a lamparina, no mesmo sprite);
  // pedido entregue = 'dormindo' (a silhueta deitada + um "Z" subindo
  // a cada intervaloZ); sem pedido = 'nenhum' (janela como antes, sem
  // ninguém). Enquanto o morador 3D acena na casa, as duas silhuetas
  // somem — o aceno é o momento, a silhueta é o estado; ao fim do aceno
  // o estado recalcula sozinho para 'dormindo'. A cadeia pode reacordar
  // uma casa (pedido novo com entregue=false volta a 'esperando' — ou a
  // 'trabalhando', se for noturno) — é o certo: o morador acordou para
  // o segundo sonho. 🕰️ De dia a rotina também existe, do outro lado:
  // o noturno dorme na janela ('dormindo', com o "Z") e o morador do
  // dia não mostra ninguém (está no jardim, não na janela) — menos a
  // casa do dorminhoco depois da entrega: ele acordou e agradeceu, e a
  // janela fica vazia. Só roda com o jogo em andamento: na pausa e no
  // modo foto o "Z" e a respiração congelam junto com o resto.
  function atualizarRotinaJanelas(dt, agora) {
    if (!jogando) return;
    for (let i = 0; i < casas3d.length; i++) {
      const c = casas3d[i], s = silhuetasRotina[i];
      if (!s) continue;
      // o aceno manda na janela: enquanto o morador 3D está lá, nenhuma
      // silhueta aparece (a troca acontece no quadro em que o aceno some)
      const acenando = moradorAtivo && moradorAtivo.casa === c;
      const noturno = (MORADORES[i] || {}).turno === 'noite';
      let estado = 'nenhum';
      if (!acenando) {
        if (emDia) {
          // 🕰️ de dia, quem trabalha à noite dorme — menos a casa do
          // dorminhoco depois da entrega (ele acordou e agradeceu)
          const dormiu = dorminhocoDia && dorminhocoDia.casa === i && dorminhocoDia.entregue;
          if (noturno && !dormiu) estado = 'dormindo';
        } else if (c.pedido && !c.entregue) estado = noturno ? 'trabalhando' : 'esperando';
        else if (c.pedido && c.entregue) estado = 'dormindo';
      }
      s.estado = estado;
      s.acordado.visible = estado === 'esperando' || estado === 'trabalhando';
      s.dormindo.visible = estado === 'dormindo';
      if (estado === 'esperando' || estado === 'trabalhando') {
        // respiração: sobe e desce 0,03u num ciclo lento, com fase por
        // casa (o bairro não respira junto, como um coro)
        s.acordado.position.y = s.baseY + 0.05 + Math.sin(agora / 1000 * 1.2 + i * 1.7) * JANELA_ROTINA.respiracao;
      }
      if (estado === 'dormindo') {
        // o "Z": nasce a cada intervaloZ, sobe subidaZ em duracaoZ e
        // some em fade — o ciclo recomeça sozinho; fora da janela de
        // subida o sprite some (opacidade 0 = invisível mesmo visível)
        s.zT += dt;
        const fase = s.zT % JANELA_ROTINA.intervaloZ;
        if (fase < JANELA_ROTINA.duracaoZ) {
          const k = fase / JANELA_ROTINA.duracaoZ;
          s.z.visible = true;
          s.z.position.y = s.baseY + 0.55 + k * JANELA_ROTINA.subidaZ;
          s.z.material.opacity = 0.9 * (1 - k);
        } else {
          s.z.visible = false;
          s.z.material.opacity = 0;
        }
      } else {
        s.z.visible = false;
        s.z.material.opacity = 0;
      }
    }
  }

  // Esconde todas as silhuetas da rotina (menu, fim de noite/corrida,
  // noite nova, dia) — o mesmo padrão do esconderMoradores: sem isto,
  // a janela da última noite ficaria com o morador dormindo no menu.
  // O relógio do "Z" também zera, para a próxima noite começar com o
  // "Z" nascendo do zero, não no meio da subida.
  function esconderSilhuetasRotina() {
    silhuetasRotina.forEach(s => {
      s.acordado.visible = false;
      s.dormindo.visible = false;
      s.z.visible = false;
      s.z.material.opacity = 0;
      s.estado = 'nenhum';
      s.zT = 0;
    });
  }

  // ================= TELAS / HUD =================
  const $ = id => document.getElementById(id);
  function mostrar(id) {
    ['tela-inicial', 'tela-intro', 'tela-config', 'tela-estatisticas', 'tela-fim-noite', 'tela-fim-jogo', 'tela-loja', 'tela-oficina', 'tela-pausa', 'tela-como-jogar', 'tela-historias'].forEach(t =>
      $(t).style.display = t === id ? 'flex' : 'none');
  }
  function msg(texto, ms = 2400) {
    const el = $('msg'); el.textContent = texto; el.style.opacity = '1';
    clearTimeout(msg._t); msg._t = setTimeout(() => el.style.opacity = '0', ms);
  }
  // 🧹 o toast não fica no menu: ao sair da noite ele some na hora
  // (antes, "Mochila carregada na Agência!" ficava visível sobre o
  // menu até o temporizador apagar sozinho — achado do 4º teste real).
  // Limpa também o temporizador pendente e zera o slot, para nenhum
  // aviso velho apagar o toast de uma noite nova começada na janela.
  function esconderMsg() {
    clearTimeout(msg._t); msg._t = null; $('msg').style.opacity = '0';
  }

  // ================= INTRODUÇÃO =================
  // Abertura narrativa: conta que você é um entregador de sonhos da
  // Agência e resume o que fazer em cada noite. Aparece sozinha na
  // primeira vez que um jogador novo toca em JOGAR; depois, dá para
  // reler no menu ("📖 A história"). modo 'comecar' = o botão começa a
  // Noite 1 (e marca a intro como vista); modo 'ler' = só leitura, o
  // botão volta ao menu.
  let introModo = 'comecar';
  function ehJogadorNovo() { return save.estatisticas.noites === 0 && (!save.guias || !save.guias.intro); }
  function mostrarIntro(modo) {
    introModo = modo || 'comecar';
    $('intro-titulo').textContent = INTRO.titulo;
    $('intro-historia').innerHTML = INTRO.historia.map(p => `<p>${p}</p>`).join('');
    $('intro-passos').innerHTML = INTRO.passos.map(p => `<div class="intro-passo">${p}</div>`).join('');
    $('btn-intro-comecar').textContent = INTRO.botao;
    $('btn-intro-comecar').style.display = introModo === 'comecar' ? 'block' : 'none';
    $('btn-intro-voltar').style.display = introModo === 'ler' ? 'block' : 'none';
    mostrar('tela-intro');
  }
  // Números flutuantes "+N ⭐": o ganho de cada entrega aparece flutuando
  // sobre a janela da casa (ou sobre a estrela coletada) e some sozinho
  // em ~1,3s — o jogador vê o valor na hora, sem ler o HUD (game feel:
  // "floating numbers"). A posição 3D é projetada na tela e presa dentro
  // dos limites, para o número nunca nascer fora da tela. Devolve o
  // popup criado (texto, classe e posição em % da tela) para o teste.
  let popupsAtivos = [], ultimoPopup = null;
  function mostrarPopupPontos(texto, pos3d, classe = '') {
    const el = document.createElement('div');
    el.className = 'popup-pontos' + (classe ? ' ' + classe : '');
    el.textContent = texto;
    let x = 50, y = 40; // centro da tela, se não der para projetar
    if (pos3d && camera && renderer) {
      const v = pos3d.clone().project(camera);
      if (v.z < 1) { // atrás da câmera o projeto inverte: cai no centro
        x = (v.x * 0.5 + 0.5) * 100;
        y = (-v.y * 0.5 + 0.5) * 100;
      }
    }
    x = Math.min(95, Math.max(5, x));
    y = Math.min(92, Math.max(8, y));
    el.style.left = x + '%';
    el.style.top = y + '%';
    const wrap = $('wrap');
    if (wrap && wrap.appendChild) wrap.appendChild(el);
    const popup = { texto, classe, x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
    popupsAtivos.push(popup);
    ultimoPopup = popup;
    setTimeout(() => {
      if (typeof el.remove === 'function') el.remove();
      const i = popupsAtivos.indexOf(popup);
      if (i >= 0) popupsAtivos.splice(i, 1);
    }, 1300);
    return popup;
  }
  function atualizarHUD() {
    // ☀️ O dia tem o HUD dele: os chips da noite (entregas, combo,
    // bolha, correntes, rasante, anéis, segredos, névoa, zona, lua,
    // relâmpago, especiais, evento, vento, vidas) não valem sem noite —
    // mostrar "🎁 3/3" e "PÓ (1)" de dia mentiria sobre o que existe.
    // O chip do dia (☀️ Dia · voo livre) vive na linha de contexto e a
    // mochila mostra o que sobrou da noite (vazia, no fim da festa).
    if (emDia) {
      $('hud-noite').textContent = '☀️ Dia';
      $('hud-moedas').textContent = save.moedas + ' ⭐';
      // 🕵️ o chip do dia conta os desejos descobertos — é o objetivo do
      // dia, legível sem abrir nada (sem desejos, o dia é só voo livre)
      const hd = $('hud-dia');
      if (hd) hd.textContent = (desejosDia
        ? `☀️ Dia · 🕵️ ${desejosDia.lista.filter(d => d.descoberto).length}/${desejosDia.lista.length} desejos`
        : '☀️ Dia · voo livre')
        + (dorminhocoDia ? (dorminhocoDia.entregue ? ' · 😴 entregue' : ' · 😴 dormindo') : '')
        // 🌅 o chip do dia conta as essências (o objetivo de coleta do
        // dia) e o sonho preparado (a decisão da manhã) — sem abrir nada
        + (essenciasDia ? ` · ★ ${essenciasDia.coletadas}/${Nivel.essenciasQuantidade(save)} essências` : '')
        + (save.preparadoDia && save.preparadoDia.noite === save.noite
          ? ` · ★ ${(SONHOS.find(s => s.id === save.preparadoDia.tipo) || {}).nome || ''} preparado` : '');
      $('hud-entregas').style.display = 'none';
      const hv = $('hud-vidas');
      if (hv) hv.style.display = 'none';
      ['hud-combo', 'hud-bolha', 'hud-corrente', 'hud-rasante', 'hud-anel', 'hud-segredo', 'hud-nuvem', 'hud-zona', 'hud-lua', 'hud-relampago', 'hud-especial', 'hud-evento', 'hud-vento', 'hud-missao'].forEach(id => { const el = $(id); if (el) el.style.display = 'none'; });
      $('hud-mochila').textContent = 'Mochila: ' + (mochila.length ? mochila.map(id => (SONHOS.find(x => x.id === id) || {}).nome || id).join(' · ') : 'vazia');
      $('btn-po').style.display = 'none';
      return;
    }
    // na Noite Infinita o HUD mostra a onda em vez da noite, e os ❤ de vida
    $('hud-noite').textContent = modoInfinito ? `∞ Onda ${ondaInfinita}` : 'Noite ' + noiteAtual;
    const hv = $('hud-vidas');
    if (hv) {
      hv.style.display = modoInfinito ? 'inline' : 'none';
      if (modoInfinito) hv.textContent = '❤'.repeat(Math.max(0, vidasInfinito)) + '🖤'.repeat(Math.max(0, vidasMaxInfinito() - vidasInfinito));
    }
    $('hud-moedas').textContent = save.moedas + ' ⭐';
    // 🎁 o dia esconde o contador de entregas (não há entregas de dia)
    // e a noite tem que trazê-lo de volta: sem esta linha, depois de
    // um dia o contador sumia para o resto da campanha (o ramo do dia
    // põe display none e o da noite só trocava o texto — o teste do som
    // do dia pegou, porque ele é o primeiro a visitar o dia antes da
    // seção do HUD enxugado)
    $('hud-entregas').style.display = '';
    $('hud-entregas').textContent = `🎁 ${entregasFeitas}/${cfg.entregas}`;
    // o combo só aparece no HUD a partir de 2 entregas seguidas
    const hc = $('hud-combo');
    hc.style.display = comboAtual >= 2 ? 'inline' : 'none';
    if (comboAtual >= 2) hc.textContent = '🔥 x' + comboAtual;
    // a Bolha de Sonho aparece no HUD enquanto houver cargas na noite
    const hb = $('hud-bolha');
    if (hb) {
      hb.style.display = bolhasRestantes > 0 ? 'inline' : 'none';
      if (bolhasRestantes > 0) hb.textContent = '🫧 x' + bolhasRestantes;
    }
    // as Correntes de Sonho aparecem no HUD só depois da primeira
    // cavalgada da noite — o chip em 0/3 ficava o tempo todo na tela
    // sem dizer nada que o céu não dissesse (a coluna dourada se
    // apresenta sozinha); quando aparece, mostra quantas já foram
    // aproveitadas (HUD enxugado, Missão 02 Fase B)
    const hcorr = $('hud-corrente');
    if (hcorr) {
      hcorr.style.display = correntesNoite > 0 ? 'inline' : 'none';
      if (correntesNoite > 0) hcorr.textContent = `🌬️ ${correntesNoite}/${CORRENTES.quantidade}`;
    }
    // 🛫 o Voo Rasante aparece no HUD enquanto o jogador está no
    // rasante — o chip mostra o tempo acumulado até os 2s (o texto
    // vive em atualizarChipRasante, chamado todo frame; aqui só se
    // garante que nenhum refresh do HUD deixe o chip desatualizado)
    atualizarChipRasante();
    // os Anéis de Sonho aparecem no HUD só depois do primeiro anel
    // atravessado da noite — o "💍 0" permanente era ruído no começo
    // da noite; o anel dourado no céu se apresenta sozinho (HUD
    // enxugado, Missão 02 Fase B)
    const hanel = $('hud-anel');
    if (hanel) {
      hanel.style.display = aneisNoite > 0 ? 'inline' : 'none';
      if (aneisNoite > 0) hanel.textContent = cadeiaAneis > 1 ? `💍 ${aneisNoite} · 🔗x${cadeiaAneis}` : `💍 ${aneisNoite}`;
    }
    // a Nuvem de Névoa aparece no HUD enquanto o jogador está escondido
    // nela — o chip "☁️ Escondido" confirma que os Comedores não te veem
    const hnuv = $('hud-nuvem');
    if (hnuv) hnuv.style.display = nuvemSobJogador() ? 'inline' : 'none';
    // 🛡️ a Zona Segura aparece no HUD enquanto o jogador está protegido
    // (perto da Agência, com ou sem sonhos) — o chip confirma o refúgio;
    // a atualização por frame vive em atualizarZonaSegura, aqui só se
    // garante que nenhum refresh do HUD deixe o chip desatualizado
    const hz = $('hud-zona');
    if (hz) hz.style.display = zonaSeguraAtiva() ? 'inline' : 'none';
    // os Segredos do Bairro aparecem no HUD só depois do primeiro
    // segredo encontrado da noite — a abertura da noite já avisa que
    // há segredos escondidos, então o "🔍 0/3" permanente era ruído;
    // quando não há mais nenhum no céu, o chip some como antes (HUD
    // enxugado, Missão 02 Fase B)
    const hseg = $('hud-segredo');
    if (hseg) {
      hseg.style.display = (segredosNoite > 0 && segredos3d.length) ? 'inline' : 'none';
      if (segredosNoite > 0 && segredos3d.length) hseg.textContent = `🔍 ${segredosNoite}/${qtdSegredosNoite()}`;
    }
    // os Pedidos Especiais aparecem no HUD com quantos ainda faltam
    // entregar nesta noite — o chip lembra que há um morador esperando
    const hesp = $('hud-especial');
    if (hesp) {
      const restantes = casas3d.filter(c => c.especial && !c.entregue).length;
      hesp.style.display = restantes > 0 ? 'inline' : 'none';
      if (restantes > 0) hesp.textContent = restantes === 1 ? '💗 1 especial' : `💗 ${restantes} especiais`;
    }
    // 🎯 a Missão principal aparece no HUD com o progresso — o objetivo
    // da noite, legível sem abrir o menu; some quando não há mais missão
    const hmis = $('hud-missao');
    if (hmis) {
      const p = Missoes.principal(save);
      hmis.style.display = p ? 'inline' : 'none';
      if (p) hmis.textContent = `🎯 ${p.progresso}/${p.meta} ${p.chip}`;
    }
    // a Lua Cheia aparece no HUD durante a noite de lua cheia
    const hl = $('hud-lua');
    if (hl) hl.style.display = luaCheia ? 'inline' : 'none';
    // o Evento Noturno aparece no HUD enquanto está ativo — o texto com
    // os segundos é atualizado todo frame por atualizarEvento() e aqui
    // também, para o chip nunca mostrar o texto do evento anterior
    const hev = $('hud-evento');
    if (hev) {
      hev.style.display = eventoAtivo ? 'inline' : 'none';
      if (eventoAtivo) {
        const segEv = Math.max(0, Math.ceil(eventoRestante));
        hev.textContent = eventoAtivo === 'chuva' ? `🌠 Chuva ${segEv}s` : eventoAtivo === 'alfa' ? `👹 Alfa ${segEv}s` : eventoAtivo === 'meteoros' ? `☄️ Meteoros ${segEv}s` : eventoAtivo === 'luaVermelha' ? `🌕 Lua Vermelha ${segEv}s` : eventoAtivo === 'semLua' ? `🌑 Sem Lua ${segEv}s` : `🌫️ Nevoeiro ${segEv}s`;
      }
    }
    $('hud-mochila').textContent = 'Mochila: ' + (mochila.length
      // o sonho dourado carregado aparece com ★ na mochila, o lapidado
      // com 💎 e o nível do tipo com ★ (Nv.2 = ★, Nv.3 = ★★)
      ? mochila.map(id => {
        // ✨ o sonho criado aparece com o nome da receita — ele não é
        // um tipo de SONHOS, então o mapa de tipos não o encontraria
        const rec = Criacao.ehCriado(id) ? Criacao.receita(id) : null;
        if (rec) return `✨ ${rec.emoji} ${rec.nome}`;
        const s = SONHOS.find(x => x.id === id);
        const nv = Oficina.nivel(save, id);
        // o sonho do pedido especial carregado aparece com 💗 na mochila
        const ehEspecial = casas3d.some(c => c.especial && c.pedido && c.pedido.id === id);
        // 🔗 o sonho da cadeia carregado aparece com 🔗 na mochila
        const ehCadeia = casas3d.some(c => c.cadeia && c.pedido && c.pedido.id === id);
        const pre = (ehEspecial ? '💗 ' : '') + (ehCadeia ? '🔗 ' : '') + (id === douradoId ? '★ ' : '') + (save.oficina && save.oficina.lapidado === id ? '💎 ' : '');
        return pre + s.nome + (nv > 1 ? ' ' + '★'.repeat(nv - 1) : '');
      }).join(' · ')
      : 'vazia — vá à AGÊNCIA');
    $('btn-po').style.display = usosPo > 0 ? 'flex' : 'none';
    $('btn-po').textContent = `PÓ (${usosPo})`;
  }

  // ================= MINIMAPA =================
  // Janela redonda no HUD com o bairro visto de cima (norte para cima):
  // a seta branca é o jogador (gira com o rumo), as casas com pedido
  // pendente usam a cor do tipo de sonho (dourado = ouro com halo,
  // relâmpago = laranja-avermelhado pulsante), a Agência é o quadrado
  // roxo, a estrela cadente é o ponto dourado e os Comedores só aparecem
  // como pontinhos vermelhos quando a Lanterna Lunar os revela (a mesma
  // regra do sinal 3D — sem lanterna, o mapa não entrega o perigo).
  // O canvas vive dentro do #hud, então some junto no modo foto e nos
  // menus; a opção nas configurações desliga só ele.
  function desenharMinimapa(t) {
    if (!minimapaCtx || !jogando || modoFoto || !save.config.minimapa) { minimapaUltimo = null; return; }
    const g = minimapaCtx, T = MINIMAPA.tamanho, c = T / 2;
    // o bairro é retangular (x=±76, z=±54): a escala usa o lado maior
    // para caber inteiro no círculo, com margem para a borda e a seta
    const escala = (c - 7) / Math.max(MINIMAPA.metadeX, MINIMAPA.metadeZ);
    const px = x => c + x * escala; // +x = leste = direita
    const py = z => c + z * escala; // -z = norte = para cima
    g.clearRect(0, 0, T, T);
    g.save();
    g.beginPath(); g.arc(c, c, c - 1, 0, Math.PI * 2); g.clip();
    // fundo noturno e a rua principal (faixa horizontal no meio do mapa)
    g.fillStyle = MINIMAPA.fundo; g.fillRect(0, 0, T, T);
    g.fillStyle = 'rgba(255, 255, 255, 0.07)';
    g.fillRect(0, py(-9), T, py(9) - py(-9));
    // Agência: quadrado roxo com borda branca
    g.fillStyle = '#5a48c8';
    g.fillRect(px(agenciaPos.x) - 4, py(agenciaPos.z) - 4, 8, 8);
    g.strokeStyle = '#ffffff'; g.lineWidth = 1;
    g.strokeRect(px(agenciaPos.x) - 4, py(agenciaPos.z) - 4, 8, 8);
    // 🧳 mochila vazia: anel dourado pulsante ao redor da Agência no
    // mapa — o quadrado roxo já estava lá, o anel diz "é para lá"
    if (mochila.length === 0) {
      g.strokeStyle = '#ffd700'; g.lineWidth = 2;
      g.beginPath(); g.arc(px(agenciaPos.x), py(agenciaPos.z), 8.5 + Math.sin(t * 4) * 1.5, 0, Math.PI * 2); g.stroke();
    }
    // casas: cinza sem pedido; com pedido, a cor do tipo de sonho
    let pedidos = 0, dourado = false, relampago = false, dorminhocoMapa = false;
    for (const casa of casas3d) {
      const temPedido = casa.pedido && !casa.entregue;
      if (temPedido) pedidos++;
      if (casa.dourado) dourado = true;
      if (casa.relampago) relampago = true;
      // 😴 de dia o dorminhoco é o único ponto do mapa: o ponto azul
      // na cor do sono — a casa dele se acha sem voar o bairro inteiro
      // (a noite não tem dorminhoco: o emDia guarda o desenho).
      const temDorminhoco = emDia && dorminhocoDia && !dorminhocoDia.entregue
        && casas3d.indexOf(casa) === dorminhocoDia.casa;
      if (temDorminhoco) dorminhocoMapa = true;
      const cor = temDorminhoco ? DIA.dorminhoco.cor : !temPedido ? '#5a6a85'
        : casa.dourado ? DOURADO.cor
        : casa.relampago ? RELAMPAGO.cor
        : casa.cadeia ? CADEIA.cor
        : casa.pedido.cor;
      if (casa.dourado) { // halo dourado ao redor da casa do sonho dourado
        g.fillStyle = 'rgba(255, 215, 0, 0.35)';
        g.beginPath(); g.arc(px(casa.x), py(casa.z), 8.5, 0, Math.PI * 2); g.fill();
      }
      if (casa.especial && temPedido) { // anel rosa ao redor da casa do pedido especial
        g.strokeStyle = ESPECIAIS.cor; g.lineWidth = 2;
        g.beginPath(); g.arc(px(casa.x), py(casa.z), 7.5, 0, Math.PI * 2); g.stroke();
      }
      if (casa.cadeia && temPedido) { // anel verde-menta ao redor da casa da entrega em cadeia
        g.strokeStyle = CADEIA.cor; g.lineWidth = 2;
        g.beginPath(); g.arc(px(casa.x), py(casa.z), 7.5, 0, Math.PI * 2); g.stroke();
      }
      if (temDorminhoco) { // anel azul ao redor da casa do dorminhoco
        g.strokeStyle = DIA.dorminhoco.cor; g.lineWidth = 2;
        g.beginPath(); g.arc(px(casa.x), py(casa.z), 7.5, 0, Math.PI * 2); g.stroke();
      }
      const raio = casa.relampago ? 4.5 + Math.sin(t * 6) * 1.5 : (temPedido || temDorminhoco) ? 4.5 : 3.5;
      g.fillStyle = cor;
      g.beginPath(); g.arc(px(casa.x), py(casa.z), raio, 0, Math.PI * 2); g.fill();
    }
    // Comedores: só os revelados pela Lanterna Lunar (mesma regra do sinal 3D)
    let comedores = 0;
    for (const cd of comedores3d) {
      if (!cd.sinal.visible) continue;
      comedores++;
      g.fillStyle = '#ff3b30';
      g.beginPath(); g.arc(px(cd.grupo.position.x), py(cd.grupo.position.z), 3.5, 0, Math.PI * 2); g.fill();
    }
    // estrela cadente ativa: ponto dourado brilhante no céu do mapa
    let estrela = false;
    if (estrelaCadente && estrelaCadente.grupo.visible) {
      estrela = true;
      g.fillStyle = '#fff3b0';
      g.beginPath(); g.arc(px(estrelaCadente.grupo.position.x), py(estrelaCadente.grupo.position.z), 4, 0, Math.PI * 2); g.fill();
    }
    // fragmentos de sonho: pontinhos ciano no céu do mapa — ajudam a
    // planejar a rota de coleta entre uma entrega e outra
    let fragmentos = 0;
    for (const f of fragmentos3d) {
      fragmentos++;
      g.fillStyle = FRAGMENTOS.cor;
      g.beginPath(); g.arc(px(f.grupo.position.x), py(f.grupo.position.z), 2, 0, Math.PI * 2); g.fill();
    }
    // correntes de sonho: pontinhos dourados no céu do mapa — mostram
    // onde está o ar que levanta e recarrega o turbo
    let correntes = 0;
    for (const c of correntes3d) {
      correntes++;
      g.fillStyle = CORRENTES.cor;
      g.beginPath(); g.arc(px(c.grupo.position.x), py(c.grupo.position.z), 3, 0, Math.PI * 2); g.fill();
    }
    // nuvens de névoa: pontinhos brancos no céu do mapa — mostram onde
    // dá para se esconder dos Comedores
    let nuvens = 0;
    for (const n of nevoas3d) {
      nuvens++;
      g.fillStyle = NUVENS.cor;
      g.beginPath(); g.arc(px(n.grupo.position.x), py(n.grupo.position.z), 3, 0, Math.PI * 2); g.fill();
    }
    // fragmentos de meteoro caídos: pontinhos laranja no chão do mapa
    // — mostram onde o meteoro pousou, para o jogador voar baixo até lá
    let meteoros = 0;
    for (const m of meteoros3d) {
      meteoros++;
      g.fillStyle = EVENTOS.meteoros.cor;
      g.beginPath(); g.arc(px(m.grupo.position.x), py(m.grupo.position.z), 3, 0, Math.PI * 2); g.fill();
    }
    // anéis de sonho: argolinhas douradas no céu do mapa (só o contorno,
    // para não confundir com os pontinhos cheios das correntes) — mostram
    // onde está o próximo alvo de voo preciso
    let aneis = 0;
    for (const a of aneis3d) {
      aneis++;
      g.strokeStyle = ANEIS.cor;
      g.lineWidth = 1.5;
      g.beginPath(); g.arc(px(a.grupo.position.x), py(a.grupo.position.z), 3.5, 0, Math.PI * 2); g.stroke();
    }
    // jogador: seta branca que gira com o rumo (PI - rumo leva o
    // triângulo, desenhado para cima, para a direção do voo no mapa)
    const jx = px(player.position.x), jy = py(player.position.z);
    g.save();
    g.translate(jx, jy);
    g.rotate(Math.PI - rumo);
    g.fillStyle = '#ffffff';
    g.beginPath(); g.moveTo(0, -7); g.lineTo(5, 6); g.lineTo(-5, 6); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(0, 0, 0, 0.6)'; g.lineWidth = 1; g.stroke();
    g.restore();
    g.restore(); // fim do recorte circular
    // borda do círculo e o "N" do norte
    g.strokeStyle = MINIMAPA.borda; g.lineWidth = 2;
    g.beginPath(); g.arc(c, c, c - 1, 0, Math.PI * 2); g.stroke();
    g.fillStyle = '#ffffff'; g.font = 'bold 11px system-ui, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('N', c, 11);
    minimapaUltimo = { jogador: { x: Math.round(jx), y: Math.round(jy) }, casas: casas3d.length, pedidos, comedores, estrela, dourado, relampago, especiais: casas3d.filter(c => c.especial && !c.entregue).length, cadeias: casas3d.filter(c => c.cadeia && !c.entregue).length, fragmentos, correntes, nuvens, aneis, meteoros,
      anelAgencia: mochila.length === 0, // 🧳 o anel dourado da Agência quando a mochila está vazia
      dorminhoco: dorminhocoMapa, // 😴 o ponto azul do dorminhoco está no mapa
      // 🌬️ deriva: as posições vivas das correntes, para o pontinho
      // dourado do mapa acompanhar o tubo quando ele vaga.
      correntesPos: correntes3d.map(c => ({ x: Math.round(c.grupo.position.x * 10) / 10, z: Math.round(c.grupo.position.z * 10) / 10 })) };
  }

  // Liga/desliga só o canvas do minimapa (o #hud continua aparecendo)
  function atualizarVisibilidadeMinimapa() {
    const cv = $('minimapa');
    if (cv) cv.style.display = save.config.minimapa ? '' : 'none';
  }

  // 🏠 Painel da Agência (Evolução Definitiva, Fase 4, fatia 3, 2026-12-08):
  // o cartão no topo do menu que resume tudo num olhar só — ⭐, nível e
  // XP, elementos colhidos, receitas, sonho criado pronto e sonho
  // preparado — com os atalhos para a Loja e a Oficina (a Loja não
  // tinha acesso pelo menu: só se chegava a ela pelo fim de noite).
  // Só leitura: nenhuma regra, preço ou recompensa muda — os botões só
  // abrem telas que já existem, e o voltar de cada uma devolve ao menu.
  function mostrarPainelMenu() {
    const el = $('painel-menu');
    if (!el) return;
    el.style.display = 'block';
    const n = Nivel.estado(save);
    const c = Criacao.estado(save);
    const desbloqueadas = c.receitas.filter(r => r.desbloqueada).length;
    const paraCriar = c.receitas.find(r => r.podeCriar);
    const pronto = c.pronto ? Criacao.receita(c.pronto) : null;
    const preparado = save.preparadoDia && save.preparadoDia.noite === save.noite
      ? SONHOS.find(s => s.id === save.preparadoDia.tipo) : null;
    const elementos = SONHOS.map(s => `${s.emoji} ${c.elementos[s.id] || 0}`).join(' · ');
    const resumo = n.maximo
      ? `⭐ ${save.moedas} · 🌟 Nv. ${n.nivel} — nível máximo!`
      : `⭐ ${save.moedas} · 🌟 Nv. ${n.nivel} — ${n.xpNoNivel}/${n.xpParaProximo} XP`;
    const barra = n.maximo ? '' : `<div class="desafio-barra"><div class="desafio-preenchimento" style="width:${n.pct}%"></div></div>`;
    const proxima = save.noite > 4
      ? `<div class="painel-linha">🌙 Você já completou o jogo!</div>`
      : `<div class="painel-linha">🌙 Próxima: Noite ${save.noite} · ${NOITES[save.noite - 1].entregas} pedidos</div>`;
    const receitas = paraCriar
      ? `<div class="painel-linha">✨ Dá para criar agora: ${paraCriar.emoji} ${paraCriar.nome} (×${paraCriar.mult})!</div>`
      : `<div class="painel-linha">✨ Receitas: ${desbloqueadas}/${c.receitas.length} desbloqueadas</div>`;
    const prontoHtml = pronto
      ? `<div class="painel-linha">✨ ${pronto.emoji} ${pronto.nome} pronto — entra primeiro na mochila!</div>` : '';
    const preparadoHtml = preparado
      ? `<div class="painel-linha">★ ${preparado.nome} preparado para a noite (+25%)</div>` : '';
    el.innerHTML = `<div class="titulo-titulo">🏠 PAINEL DA AGÊNCIA</div>`
      + `<div class="painel-linha">${resumo}</div>${barra}${proxima}`
      + `<div class="painel-linha">✨ Elementos: ${elementos}</div>${receitas}${prontoHtml}${preparadoHtml}`
      + `<div class="painel-botoes"><button class="painel-botao" data-painel="loja">🛒 LOJA</button><button class="painel-botao" data-painel="oficina">🧪 OFICINA</button></div>`;
    el.querySelectorAll('[data-painel]').forEach(b => b.addEventListener('click', () => {
      tocarSom('clique');
      if (b.getAttribute('data-painel') === 'loja') abrirLojaDoMenu();
      else mostrarOficina('menu');
    }));
  }

  // 🛒 A Loja aberta pelo Painel da Agência (não pelo fim de noite):
  // o botão de continuar vira "VOLTAR AO MENU" e o fechar devolve ao
  // menu (o acaoFimNoite restaura "COMEÇAR A NOITE" antes de abrir).
  function abrirLojaDoMenu() {
    $('btn-loja-continuar').textContent = 'VOLTAR AO MENU';
    mostrar('tela-loja');
    Loja.abrir(save, () => { mostrar('tela-inicial'); atualizarMenu(); });
  }

  // Desafio Diário: cartão no menu com o desafio de hoje, o progresso
  // (barra) e a sequência de dias. Mostra "concluído" quando já foi feito.
  // 🎯 Dificuldade: enquanto o progresso for 0, o cartão mostra as 3
  // opções (nível + desafio + recompensa) e o jogador troca de nível
  // tocando na opção — a recompensa é visível antes da escolha; com
  // progresso, a escolha trava e o cartão mostra só o desafio escolhido.
  function mostrarDesafioMenu() {
    const d = Desafio.estado(save);
    const el = $('desafio-dia');
    if (!d || !el) return;
    el.style.display = 'block';
    const pct = Math.min(100, Math.round((d.progresso / d.meta) * 100));
    const seq = d.sequencia > 0 ? ` · 🔥 ${d.sequencia} dia${d.sequencia > 1 ? 's' : ''} seguido${d.sequencia > 1 ? 's' : ''}` : '';
    const nivel = Desafio.NIVEIS[d.dificuldade] || Desafio.NIVEIS.normal;
    if (d.feito) {
      el.innerHTML = `<div class="desafio-titulo">📅 DESAFIO DO DIA ✅</div><div class="desafio-texto">${d.texto} — concluído! +${d.recompensa} ⭐${seq}</div><div class="desafio-recompensa">Nível ${nivel.nome} · ${d.recompensa} ⭐</div>`;
      return;
    }
    const travado = d.progresso > 0;
    const opcoesHtml = travado ? '' : `<div class="desafio-opcoes">${d.opcoes.map(o =>
      `<button class="desafio-opcao${o.atual ? ' atual' : ''}" data-nivel="${o.nivel}">${o.emoji} ${o.nome} · ${o.texto} · ${o.recompensa} ⭐${o.atual ? ' ✓' : ''}</button>`).join('')}</div>`;
    el.innerHTML = `<div class="desafio-titulo">📅 DESAFIO DO DIA${travado ? '' : ' — ESCOLHA O NÍVEL'}</div>${opcoesHtml}<div class="desafio-texto">${d.texto} — ${d.progresso}/${d.meta}</div><div class="desafio-barra"><div class="desafio-preenchimento" style="width:${pct}%"></div></div><div class="desafio-recompensa">+${d.recompensa} ⭐ ao concluir · Nível ${nivel.nome}${seq}</div>`;
    if (!travado) {
      el.querySelectorAll('[data-nivel]').forEach(b => b.addEventListener('click', () => {
        if (Desafio.escolherDificuldade(save, b.getAttribute('data-nivel'))) mostrarDesafioMenu();
      }));
    }
  }

  // Álbum de Sonhos: cartão no menu com os 7 tipos — coletado mostra a
  // cor e o nome do tipo, o que falta mostra "?" em cinza. Completo,
  // avisa a recompensa de +50 ⭐ (paga uma só vez).
  function mostrarAlbumMenu() {
    const a = Album.estado(save);
    const el = $('album-menu');
    if (!el) return;
    el.style.display = 'block';
    const chips = SONHOS.map(s => {
      const tem = a.tipos.includes(s.id);
      return `<span class="album-tipo${tem ? '' : ' falta'}" style="--cor:${tem ? s.cor : '#5a6a85'}">${tem ? '●' : '?'} ${s.nome}</span>`;
    }).join('');
    el.innerHTML = a.completo
      ? `<div class="album-titulo">📖 ÁLBUM DE SONHOS ✅</div><div class="album-linha">${chips}</div><div class="album-recompensa">Álbum completo! +${a.recompensa} ⭐${a.recompensaPaga ? ' (recompensa já recebida)' : ''}</div>`
      : `<div class="album-titulo">📖 ÁLBUM DE SONHOS</div><div class="album-linha">${chips}</div><div class="album-recompensa">${a.coletados}/${a.total} tipos entregues — complete os 7 e ganhe +${a.recompensa} ⭐</div>`;
  }

  // 📖 Histórias dos Moradores: cartão no menu com os 8 moradores —
  // cada um com os capítulos descobertos (o novo vem marcado com a tag
  // NOVO e a borda dourada) e os que faltam trancados com "???". O
  // cabeçalho conta o progresso (X/24 capítulos, Y/8 completas) e o
  // bônus de completar uma história.
  function mostrarHistoriasMenu() {
    const h = Historias.estado(save);
    const el = $('historias-menu');
    if (!el) return;
    el.style.display = 'block';
    // 📖 Histórias dos Moradores: o cartão com os capítulos vivia dentro
    // do menu e, com nível e missões, empurrava o menu para ~3000px em
    // 1920×1000 — agora ele mora na tela própria #tela-historias (o mesmo
    // precedente do COMO JOGAR) e o menu mostra só o botão com o progresso
    // (X/24). O botão é atualizado por mostrarHistoriasMenu, junto com o
    // cartão — o jogador vê o progresso sem abrir a tela.
    const btnHist = $('btn-historias-menu');
    if (btnHist) btnHist.textContent = `📖 HISTÓRIAS DOS MORADORES · ${h.descobertos}/24`;
    const blocos = h.porMorador.map(p => {
      const caps = [0, 1, 2].map(n => {
        if (n < p.descobertos) {
          const novo = h.ultima && h.ultima.morador === p.indice && h.ultima.capitulo === n + 1;
          return `<div class="historia-cap${novo ? ' novo' : ''}"><b>${n + 1}.</b> ${p.textos[n]}${novo ? ' <span class="historia-novo-tag">★ NOVO</span>' : ''}</div>`;
        }
        return `<div class="historia-cap falta">🔒 ${n + 1}. ???</div>`;
      }).join('');
      const falta = p.completo ? '' : ` <span class="historia-falta">— entregue um sonho para ${p.nome} (ou descubra o desejo dele de dia)</span>`;
      return `<div class="historia-morador"><div class="historia-nome">📖 ${p.nome} — ${p.descobertos}/3${p.completo ? ' ✅' : ''}${falta}</div>${caps}</div>`;
    }).join('');
    el.innerHTML = `<div class="album-titulo">📖 HISTÓRIAS DOS MORADORES</div><div class="album-recompensa">${h.descobertos}/${h.total} capítulos — ${h.completos}/${h.moradores} histórias completas · completar uma história paga +${h.bonusCompleta} ⭐</div>${blocos}`;
  }

  // 🏅 Títulos de Entregador: cartão no menu com o título atual, as
  // entregas totais e a barra até o próximo título (com o bônus que ele
  // paga). No título máximo, mostra que a carreira chegou ao topo.
  // 📈 Nível de Entregador: o cartão do menu mostra o nível atual, a
  // barra de XP até o próximo e o próximo desbloqueio (o motivo de
  // longo prazo para voltar) — no mesmo idioma do cartão de título.
  function mostrarNivelMenu() {
    const n = Nivel.estado(save);
    const el = $('nivel-menu');
    if (!el) return;
    el.style.display = 'block';
    if (n.maximo) {
      el.innerHTML = `<div class="titulo-titulo">🌟 NÍVEL DE ENTREGADOR</div><div class="titulo-texto">Nível ${n.nivel} — o maior nível da Agência! ${n.xp} XP no total.</div>`;
      return;
    }
    el.innerHTML = `<div class="titulo-titulo">🌟 NÍVEL DE ENTREGADOR</div><div class="titulo-texto">Nível ${n.nivel} — ${n.xpNoNivel}/${n.xpParaProximo} XP</div><div class="desafio-barra"><div class="desafio-preenchimento" style="width:${n.pct}%"></div></div><div class="desafio-recompensa">Nv.${n.proximo.nivel}: ${n.proximo.icone} ${n.proximo.nome}</div>`;
  }

  function mostrarTituloMenu() {
    const t = Titulos.estado(save);
    const el = $('titulo-menu');
    if (!el) return;
    el.style.display = 'block';
    if (t.maximo) {
      el.innerHTML = `<div class="titulo-titulo">🏅 TÍTULO DE ENTREGADOR</div><div class="titulo-texto">${t.icone} ${t.nome} — o maior título da Agência! ${t.entregas} entregas no total.</div>`;
      return;
    }
    const pct = Math.min(100, Math.round((t.entregas / t.proximo.entregas) * 100));
    el.innerHTML = `<div class="titulo-titulo">🏅 TÍTULO DE ENTREGADOR</div><div class="titulo-texto">${t.icone} ${t.nome} — ${t.entregas}/${t.proximo.entregas} entregas</div><div class="desafio-barra"><div class="desafio-preenchimento" style="width:${pct}%"></div></div><div class="desafio-recompensa">Faltam ${t.proximo.faltam} entregas para ${t.proximo.icone} ${t.proximo.nome} (+${t.proximo.bonus} ⭐)</div>`;
  }

  // 🎯 Missões: cartão no menu com as 3 próximas missões — cada uma com
  // o texto, a barra de progresso e a recompensa (⭐ e XP). A 1ª é a
  // principal (a do chip do HUD). Com as 12 feitas, o cartão vira
  // troféu, com os totais finitos. O progresso de missões fora da
  // janela também anda — o cartão só mostra as 3 próximas.
  function mostrarMissoesMenu() {
    const m = Missoes.estado(save);
    const el = $('missoes-menu');
    if (!el) return;
    el.style.display = 'block';
    if (m.todasConcluidas) {
      el.innerHTML = `<div class="desafio-titulo">🎯 MISSÕES ✅</div><div class="desafio-texto">Todas as 12 missões concluídas!</div><div class="desafio-recompensa">+${m.totalEstrelas} ⭐ · +${m.totalXp} XP no total — a Agência não tem mais nada a te pedir!</div>`;
      return;
    }
    const itens = m.ativas.map((a, i) => {
      const pct = Math.min(100, Math.round((a.progresso / a.meta) * 100));
      return `<div class="desafio-texto">${i === 0 ? '🎯 ' : '· '}${a.texto} — ${a.progresso}/${a.meta}</div><div class="desafio-barra"><div class="desafio-preenchimento" style="width:${pct}%"></div></div><div class="desafio-recompensa">+${a.estrelas} ⭐ · +${a.xp} XP ao concluir</div>`;
    }).join('');
    el.innerHTML = `<div class="desafio-titulo">🎯 MISSÕES — ${m.concluidas}/${m.total}</div>${itens}`;
  }

  // Oficina de Sonhos: a tela da Agência onde os sonhos são melhorados
  // e lapidados. origem = 'menu' (botão do menu) ou 'loja' (botão da
  // loja, depois de uma noite) — o voltar devolve para onde o jogador
  // estava. Cada compra re-renderiza a tela (moedas e botões mudam).
  let oficinaOrigem = 'menu';
  function mostrarOficina(origem) {
    oficinaOrigem = origem || 'menu';
    // 🌅 Preparação da manhã: a Oficina abre de dia (origem 'dia') e
    // o voo congela com o pausado — o loop já congela tudo com
    // !pausado, e a tela de pausa NÃO aparece (só a flag, sem chamar
    // pausar()). O voltar (voltarDia) despausa. A tecla P não despausa
    // com a Oficina aberta (guarda no keydown).
    if (oficinaOrigem === 'dia') pausado = true;
    const est = Oficina.estado(save);
    $('oficina-moedas').textContent = save.moedas;
    // Melhorar sonhos: um cartão por tipo, com o nível, o multiplicador
    // e o preço do próximo nível (ou NÍVEL MÁXIMO no Nv.3). Os cartões
    // são montados como HTML (como o Álbum) para o teste conseguir ler.
    const listaNv = $('oficina-niveis');
    let htmlNv = '';
    est.tipos.forEach(t => {
      const estrelas = '★'.repeat(t.nivel - 1);
      let botao;
      if (t.nivel >= 3) {
        botao = '<button class="btn-loja" disabled>NÍVEL MÁXIMO</button>';
      } else {
        const pode = save.moedas >= t.custoProximo;
        botao = `<button class="btn-loja" data-melhorar="${t.id}" ${pode ? '' : 'disabled'}>MELHORAR · ${t.custoProximo} ⭐</button>`;
      }
      htmlNv += `
        <div class="loja-card">
          <div class="loja-nome"><span style="color:${t.cor}">●</span> ${t.nome} <span class="loja-nv">Nv.${t.nivel}${estrelas ? ' ' + estrelas : ''}</span></div>
          <div class="loja-desc">Entregas de ${t.nome} valem ×${String(t.mult).replace('.', ',')}</div>
          <div class="loja-prox">${t.nivel < 3 ? 'Próximo nível: ×' + String(OFICINA.multNivel[t.nivel]).replace('.', ',') : 'Melhoria completa!'}</div>
          ${botao}
        </div>`;
    });
    listaNv.innerHTML = htmlNv;
    listaNv.querySelectorAll('[data-melhorar]').forEach(b =>
      b.addEventListener('click', () => {
        const r = Oficina.melhorar(save, b.getAttribute('data-melhorar'));
        if (r.ok) { tocarSom('clique'); mostrarOficina(oficinaOrigem); }
      }));
    // Lapidar sonho: o sonho lapidado esperando entrega, os tipos com
    // 2+ entregas na última noite — ou o aviso de que ainda não há
    // nada para lapidar
    const listaLap = $('oficina-lapidar');
    let htmlLap = '';
    if (est.lapidado) {
      const s = SONHOS.find(x => x.id === est.lapidado);
      htmlLap += `
        <div class="loja-card">
          <div class="loja-nome">💎 ${s.nome} lapidado!</div>
          <div class="loja-desc">A próxima entrega de ${s.nome} vale o dobro.</div>
          <div class="loja-prox">O lapidado some ao ser entregue — dá para lapidar outro depois.</div>
          <button class="btn-loja equipado" disabled>AGUARDANDO ENTREGA ✓</button>
        </div>`;
    }
    const elegiveis = est.tipos.filter(t => t.entregasUltimaNoite >= 2 && t.id !== est.lapidado);
    elegiveis.forEach(t => {
      const pode = est.lapidado === null && save.moedas >= OFICINA.custoLapidar;
      htmlLap += `
        <div class="loja-card">
          <div class="loja-nome">💎 ${t.nome}</div>
          <div class="loja-desc">${t.entregasUltimaNoite} entregas de ${t.nome} na última noite — dá para lapidar!</div>
          <div class="loja-prox">A próxima entrega de ${t.nome} vale o dobro.</div>
          <button class="btn-loja" data-lapidar="${t.id}" ${pode ? '' : 'disabled'}>LAPIDAR · ${OFICINA.custoLapidar} ⭐</button>
        </div>`;
    });
    if (!est.lapidado && !elegiveis.length) {
      htmlLap += `
        <div class="loja-card">
          <div class="loja-nome">💎 Nada para lapidar</div>
          <div class="loja-desc">Entregue o mesmo sonho 2 vezes numa noite para poder lapidá-lo.</div>
          <div class="loja-prox">O sonho lapidado vale o dobro na próxima entrega dele.</div>
        </div>`;
    }
    listaLap.innerHTML = htmlLap;
    listaLap.querySelectorAll('[data-lapidar]').forEach(b =>
      b.addEventListener('click', () => {
        const r = Oficina.lapidar(save, b.getAttribute('data-lapidar'));
        if (r.ok) { tocarSom('clique'); mostrarOficina(oficinaOrigem); }
      }));
    // ✨ Criação de Sonhos: os elementos colhidos nas entregas e as
    // receitas — um cartão por receita, com o que falta e o botão CRIAR.
    // A seção vive em todas as origens (menu, loja e dia): criar de dia
    // prepara a noite seguinte, como a preparação da manhã. Só há 1
    // sonho criado por vez: com um pronto, os botões travam e o cartão
    // dele conta que está esperando na mochila.
    const estCri = Criacao.estado(save);
    const listaCri = $('oficina-criacao');
    let htmlCri = '';
    htmlCri += '\n        <div class="loja-card">\n          <div class="loja-nome">✨ Seus elementos</div>\n          <div class="loja-desc">'
      + SONHOS.map(s => `${s.emoji} ${s.nome} ${estCri.elementos[s.id] || 0}`).join(' · ')
      + '</div>\n          <div class="loja-prox">Cada entrega deixa 1 elemento do tipo entregue (máx. ' + estCri.tetoElemento + ' por tipo).</div>\n        </div>';
    if (estCri.pronto) {
      const rp = Criacao.receita(estCri.pronto);
      htmlCri += `\n        <div class="loja-card">
          <div class="loja-nome">${rp.emoji} ${rp.nome} pronto!</div>
          <div class="loja-desc">Ele entra na mochila ao recarregar na Agência e serve em qualquer pedido — vale ×${String(rp.mult).replace('.', ',')} na entrega.</div>
          <div class="loja-prox">O criado some ao ser entregue — dá para criar outro depois.</div>
          <button class="btn-loja equipado" disabled>PRONTO ✓</button>
        </div>`;
    }
    estCri.receitas.forEach(r => {
      if (r.id === estCri.pronto) return;
      const partes = r.elementos.map(id => {
        const s = SONHOS.find(x => x.id === id);
        const tem = estCri.elementos[id] || 0;
        return `${s.emoji} ${s.nome} ${tem}/1`;
      }).join(' + ');
      let botao;
      if (!r.desbloqueada) {
        // a tranca diz O QUE falta, no idioma do desbloqueio dela
        // ("CRIE 5 SONHOS", "FAÇA 25 ENTREGAS", "COMPLETE 1 HISTÓRIA")
        botao = `<button class="btn-loja" disabled>🔒 ${r.requisito}</button>`;
      } else if (estCri.pronto) {
        botao = '<button class="btn-loja" disabled>CRIAR</button>';
      } else {
        botao = `<button class="btn-loja" data-criar="${r.id}" ${r.podeCriar ? '' : 'disabled'}>CRIAR · ${partes}</button>`;
      }
      htmlCri += `\n        <div class="loja-card">
          <div class="loja-nome">${r.emoji} ${r.nome} <span class="loja-nv">×${String(r.mult).replace('.', ',')}</span></div>
          <div class="loja-desc">${r.desc}</div>
          <div class="loja-prox">${partes} — serve em qualquer pedido.</div>
          ${botao}
        </div>`;
    });
    listaCri.innerHTML = htmlCri;
    listaCri.querySelectorAll('[data-criar]').forEach(b =>
      b.addEventListener('click', () => {
        const r = Criacao.criar(save, b.getAttribute('data-criar'));
        if (r.ok) { Audio3.criacao(); registrarMissao('criado', 1); mostrarOficina(oficinaOrigem); }
      }));
    // 🌅 Preparação da manhã: a seção só existe de dia (origem 'dia')
    // — no menu e na loja ela nasce vazia. Com as 3 essências, cada
    // tipo ganha um botão PREPARAR (de graça, um só por dia); sem as
    // 3, a seção conta quantas faltam; com um sonho já preparado, ela
    // mostra o preparado e trava os botões.
    const listaPrep = $('oficina-preparacao');
    let htmlPrep = '';
    if (oficinaOrigem === 'dia') {
      // a seção de preparação tem o próprio cabeçalho (ela só existe
      // de dia — no menu e na loja nem o título aparece)
      htmlPrep += `
        <h2 class="loja-secao">🌅 Preparação da manhã</h2>
        <p class="sub menor">Colete as ${Nivel.essenciasQuantidade(save)} essências douradas da manhã e prepare um sonho para a noite: as entregas dele valem +25%!</p>`;
      const preparado = save.preparadoDia && save.preparadoDia.noite === save.noite ? save.preparadoDia : null;
      const coletadas = essenciasDia ? essenciasDia.coletadas : 0;
      if (preparado) {
        const s = SONHOS.find(x => x.id === preparado.tipo);
        htmlPrep += `
        <div class="loja-card">
          <div class="loja-nome">★ ${s.nome} preparado!</div>
          <div class="loja-desc">As entregas de ${s.nome} hoje à noite valem +25%.</div>
          <div class="loja-prox">Um sonho preparado por dia — a preparação expira no fim da noite.</div>
          <button class="btn-loja equipado" disabled>PREPARADO ✓</button>
        </div>`;
      } else if (coletadas < Nivel.essenciasQuantidade(save)) {
        htmlPrep += `
        <div class="loja-card">
          <div class="loja-nome">★ Preparação da manhã</div>
          <div class="loja-desc">Colete as ${Nivel.essenciasQuantidade(save)} essências douradas da manhã voando baixo pelo bairro (${coletadas}/${Nivel.essenciasQuantidade(save)}) para preparar um sonho para a noite.</div>
          <div class="loja-prox">O sonho preparado vale +25% nas entregas dele hoje à noite.</div>
        </div>`;
      } else {
        est.tipos.forEach(t => {
          htmlPrep += `
        <div class="loja-card">
          <div class="loja-nome">★ ${t.nome}</div>
          <div class="loja-desc">As entregas de ${t.nome} hoje à noite valem +25%.</div>
          <div class="loja-prox">Um sonho preparado por dia — escolha com calma.</div>
          <button class="btn-loja" data-preparar="${t.id}">PREPARAR</button>
        </div>`;
        });
      }
    }
    listaPrep.innerHTML = htmlPrep;
    listaPrep.querySelectorAll('[data-preparar]').forEach(b =>
      b.addEventListener('click', () => {
        const r = prepararSonhoDia(b.getAttribute('data-preparar'));
        if (r.ok) { tocarSom('clique'); mostrarOficina(oficinaOrigem); }
      }));
    $('btn-oficina-voltar').textContent = oficinaOrigem === 'loja' ? 'VOLTAR À LOJA' : oficinaOrigem === 'dia' ? 'VOLTAR AO DIA' : 'VOLTAR AO MENU';
    mostrar('tela-oficina');
  }

  // 🌅 Voltar ao dia (da Oficina aberta de dia): despausa o voo e
  // restaura o HUD do dia — a tela some e o bairro volta. O jogador
  // não se moveu enquanto a Oficina estava aberta (o pausado congelou
  // o loop), então o dia continua de onde parou.
  function voltarDia() {
    pausado = false;
    mostrar(null);
    $('hud').style.display = 'flex';
    $('controles').style.display = 'block';
    $('tempo-bar').style.display = 'none';
    $('btn-entregar').style.display = 'none';
    const hd = $('hud-dia'); if (hd) hd.style.display = 'inline';
    $('dia-barra').style.display = 'flex';
    atualizarHUD();
  }

  // ================= NOITE =================
  // Noite normal (1..4): grava o progresso e começa com a configuração da noite.
  function novaNoite(n) {
    modoInfinito = false; fimInfinito = false;
    noiteAtual = n;
    save.noite = n; Save.save(save);
    const texto = n === 1
      ? 'Noite 1: pouse na AGÊNCIA para carregar a mochila e entregue os sonhos!'
      : n === 4
        ? 'Noite 4: bairro maior, 8 entregas e vento forte empurrando o voo! Segure firme!'
        : `Noite ${n}: ${NOITES[n - 1].entregas} entregas. Os Comedores estão no céu... fuja ou use o PÓ!`;
    comecarNoite(NOITES[n - 1], texto);
  }

  // Começa uma corrida da Noite Infinita: onda 1, 3 vidas e pontos zerados.
  function iniciarInfinito() {
    modoInfinito = true; fimInfinito = false;
    ondaInfinita = 1; vidasInfinito = INFINITO.vidas + Nivel.vidasInfinitoExtra(save);
    pontosInfinito = 0; entregasInfinito = 0;
    xpNoite = 0; niveisSubidosNoite = []; missoesConcluidasNoite = []; // o XP da corrida ainda não existe
    novaOndaInfinita(1);
  }

  // Prepara a onda N da Noite Infinita: bairro grande da Noite 4, com a
  // dificuldade subindo a cada onda — +1 Comedor (até o máximo), +6 de
  // velocidade e vento com direção sorteada. Os pontos da corrida não zeram.
  // bonusOnda = moedas do bônus da onda anterior (mostrado no texto).
  function novaOndaInfinita(n, bonusOnda) {
    ondaInfinita = n;
    noiteAtual = 4; // o bairro grande é o da Noite 4 (o maior que existe)
    const cfgOnda = {
      entregas: INFINITO.entregas,
      tempo: INFINITO.tempo,
      comedores: Math.min(INFINITO.comedoresBase + (n - 1), INFINITO.comedoresMax),
      velComedor: INFINITO.velBase + (n - 1) * INFINITO.velPorOnda,
      chuva: INFINITO.chuva,
      vento: INFINITO.vento,
      ventoDir: Math.random() * Math.PI * 2,
    };
    let texto = n === 1
      ? '🌙 Noite Infinita! Entregue sem parar — cada roubo tira 1 ❤. Sobreviva o quanto puder!'
      : `Onda ${n}: mais Comedores e mais rápidos! O vento mudou de direção!`;
    if (bonusOnda > 0) texto = `Onda ${n - 1} completa! +${bonusOnda} ⭐ de bônus. ` + texto;
    comecarNoite(cfgOnda, texto);
  }

  // Noite de Lua Cheia: a Noite 4 da campanha é sempre de lua cheia e,
  // na Noite Infinita, a lua cheia volta a cada 4 ondas. aplicarLuaCheia
  // pinta o céu da noite: a lua (e o halo dela) cresce, a luz da lua
  // fica mais forte e o céu clareia um pouco — o loop usa ceuCorNoite
  // todo frame, então a mudança vale na hora e volta ao normal no menu.
  function ehLuaCheia() {
    return modoInfinito ? ondaInfinita % LUA_CHEIA.aCadaOnda === 0 : noiteAtual === 4;
  }
  function aplicarLuaCheia() {
    const escala = luaCheia ? LUA_CHEIA.escalaLua : 1;
    if (luaMesh) luaMesh.scale.set(escala, escala, escala);
    if (luaHalo) luaHalo.scale.set(escala, escala, escala);
    if (luzLua) luzLua.intensity = (chuvaIntensidade > 0 ? LUZ_LUA_CHUVA : LUZ_LUA_BASE) * (luaCheia ? LUA_CHEIA.luzLua : 1);
    if (ceuCorNoite) ceuCorNoite.setHex(luaCheia ? LUA_CHEIA.ceu : 0x0b1030);
    aplicarCeuModo(); // o domo segue o modo (lua cheia clareia o céu)
    atualizarCeu(0); // noite começando: céu cheio, sem alvorada
  }

  // 🌕 Lua Vermelha: pinta a noite de sangue — o céu (aplicarCeuModo
  // já escolhe o modo luaVermelha quando o evento está ativo), a lua
  // (o material tem mapa de crateras, então a cor tinta o disco sem
  // apagar as crateras), o halo dela e a luz da lua no bairro. A névoa
  // segue o horizonte sozinha (atualizarCeu copia o horizonte para a
  // névoa todo frame) e a escala da lua não muda (na Noite 4 ela já é
  // 1,6 pela lua cheia — a lua vermelha não precisa crescer, só sangrar).
  function aplicarLuaVermelha() {
    aplicarCeuModo();
    if (luaMesh) luaMesh.material.color.setHex(EVENTOS.luaVermelha.luaCor);
    if (luaHalo) luaHalo.material.color.setHex(EVENTOS.luaVermelha.haloCor);
    if (luzLua) luzLua.color.setHex(EVENTOS.luaVermelha.luzCor);
    if (ceuCorNoite) ceuCorNoite.setHex(VISUAL.ceu.luaVermelha.horizonte);
  }
  // Restaura a noite: lua branca, halo dourado e luz azul de volta, e o
  // céu volta ao modo da noite (lua cheia ou normal — aplicarCeuModo
  // lê o eventoAtivo, que já é null aqui). Não toca na escala da lua
  // nem na intensidade da luz (a lua vermelha nunca mexeu nelas).
  function restaurarLuaVermelha() {
    if (luaMesh) luaMesh.material.color.setHex(0xffffff);
    if (luaHalo) luaHalo.material.color.setHex(0xf7e8a0);
    if (luzLua) luzLua.color.setHex(0xbdd7ff);
    if (ceuCorNoite) ceuCorNoite.setHex(luaCheia ? LUA_CHEIA.ceu : 0x0b1030);
    aplicarCeuModo();
  }

  // 🌑 Noite sem Lua: a lua some do céu (mesh e halo escondidos — o
  // arco continua andando por baixo, então ela volta no lugar certo),
  // a luz dela enfraquece para 35% (o bairro precisa continuar
  // legível — a escuridão é azul, nunca preta) e o céu escurece pelo
  // modo semLua (aplicarCeuModo já escolhe o modo quando o evento
  // está ativo). A névoa segue o horizonte sozinha (atualizarCeu
  // copia o horizonte para a névoa todo frame) e as estrelas brilham
  // mais forte no loop. O segredo extra nasce no iniciarEvento, não
  // aqui — esta função só pinta a noite.
  function aplicarSemLua() {
    aplicarCeuModo();
    if (luaMesh) luaMesh.visible = false;
    if (luaHalo) luaHalo.visible = false;
    if (luzLua) luzLua.intensity = (chuvaIntensidade > 0 ? LUZ_LUA_CHUVA : LUZ_LUA_BASE) * (luaCheia ? LUA_CHEIA.luzLua : 1) * EVENTOS.semLua.luzLuaMult;
    if (ceuCorNoite) ceuCorNoite.setHex(VISUAL.ceu.semLua.horizonte);
  }
  // Restaura a noite: a lua volta ao céu, a luz volta à força da
  // noite (chuva e lua cheia como antes do evento — a mesma fórmula
  // do aplicarLuaCheia) e o céu volta ao modo da noite (aplicarCeuModo
  // lê o eventoAtivo, que já é null aqui).
  function restaurarSemLua() {
    if (luaMesh) luaMesh.visible = true;
    if (luaHalo) luaHalo.visible = true;
    if (luzLua) luzLua.intensity = (chuvaIntensidade > 0 ? LUZ_LUA_CHUVA : LUZ_LUA_BASE) * (luaCheia ? LUA_CHEIA.luzLua : 1);
    if (ceuCorNoite) ceuCorNoite.setHex(luaCheia ? LUA_CHEIA.ceu : 0x0b1030);
    aplicarCeuModo();
  }

  // Núcleo comum de início de noite: recebe a configuração e o texto de
  // abertura; sorteia pedidos e o sonho dourado, cria os Comedores e liga
  // HUD, chuva e vento. Usado pela noite normal e pelas ondas infinitas.
  function comecarNoite(cfgNoite, textoAbertura) {
    retomar();
    modoFoto = false; // uma noite nova nunca começa no modo foto
    celebrando = false; // 🌅 reiniciar na pausa durante a festa cancela a festa
    resumoAnimando = false; // 🌅 e o resumo animado para junto
    $('dica-foto').style.display = 'none';
    cfg = cfgNoite;
    // 🎵 Música por noite: a noite abre no tema dela (a Infinita tem o
    // tema próprio, independente da onda) — o 1º acorde do tema novo é
    // o próximo a tocar, e o pulso da tensão transpõe junto.
    Audio3.definirMusicaNoite(modoInfinito ? 0 : noiteAtual, modoInfinito);
    // Noite de Lua Cheia: a Noite 4 e as ondas múltiplas de 4 da Infinita
    // têm lua cheia — o céu clareia, a lua cresce e os Comedores voam
    // 10% mais rápido (a velocidade real deles é velPerseguicao/velPatrulha)
    luaCheia = ehLuaCheia();
    aplicarLuaCheia();
    const fatorVelLua = luaCheia ? LUA_CHEIA.velComedor : 1;
    velPerseguicao = 10.6 * fatorVelLua;
    velPatrulha = 5.5 * fatorVelLua;
    tempoRestante = cfg.tempo; moedasNoite = 0; entregasFeitas = 0;
    tituloSubiuNoite = null; // o título novo desta noite ainda não existe
    xpNoite = 0; niveisSubidosNoite = []; missoesConcluidasNoite = []; // o XP desta noite ainda não existe
    comboAtual = 0; // o combo recomeça a cada noite (e a cada onda infinita)
    comboBonusNoite = 0; melhorComboNoite = 0; // o bônus e o melhor combo são da noite/onda
    preparadoBonusNoite = 0; // 🌅 o bônus do preparado também é da noite/onda
    roubosNaNoite = 0; // o desafio "noite sem roubos" conta os roubos desta noite
    entregasTipoNoite = {}; // a contagem por tipo é por noite (para a Oficina)
    Desafio.garantirHoje(save); // o desafio do dia existe a partir da primeira noite
    usosPo = LOJA.po.valor(save.niveis.po) + Nivel.usosPoExtra(save);
    aplicarLanterna(); // a Lanterna Lunar comprada vale já nesta noite
    aplicarBolha(); // a Bolha de Sonho comprada vale já nesta noite
    aplicarAsaEquipada(); // a asa equipada na loja vale já nesta noite
    stamina = 1;
    mergulhoExtra = 0; mergulhoAtivo = false; // 🕊️ o mergulho recomeça zerado a cada noite
    congeladoAte = 0; invulneravelAte = 0; animEntregaAte = 0;
    resetarGesto(); // 🎉 noite nova começa com o entregador em repouso
    resetarReacaoRoubo(); // 😖 e sem o susto do roubo anterior
    esconderEstrelaCadente(); // noite nova começa sem estrela no céu
    estrelasCadentes = 0; // o contador de estrelas coletadas é por noite
    esconderFragmentos(); // noite nova começa com o céu limpo de fragmentos
    fragmentosNoite = 0; // o contador de fragmentos coletados é por noite
    for (let i = 0; i < FRAGMENTOS.quantidade; i++) nascerFragmento();
    esconderCorrentes(); // noite nova começa com o céu limpo de correntes
    correntesNoite = 0; // o contador de correntes é por noite
    rasantesNoite = 0; // 🛫 o contador de rasantes é por noite/onda (resumo)
    // o teto do rasante é por noite; na Infinita, por corrida (como os
    // postes): na onda 2 em diante o que já foi ganho não zera
    if (!modoInfinito || ondaInfinita === 1) rasanteGanhosNoite = 0;
    rasanteAvisouMax = false; // o aviso do teto é por noite (o da explicação é por sessão)
    emRasante = false; rasanteMs = 0; // noite nova começa fora do rasante
    for (let i = 0; i < CORRENTES.quantidade; i++) nascerCorrente();
    esconderNevoas(); // noite nova começa com o céu limpo de nuvens
    nuvensNoite = 0; // o contador de fugas na névoa é por noite
    investidasNoite = 0; // o contador de investidas desviadas é por noite
    nuvemFugaContada = false;
    for (let i = 0; i < NUVENS.quantidade; i++) nascerNevoa();
    esconderAneis(); // noite nova começa com o céu limpo de anéis
    aneisNoite = 0; // o contador de anéis é por noite
    cadeiaAneis = 0; // a cadeia não atravessa a noite
    ultimoAnelEm = 0;
    for (let i = 0; i < ANEIS.quantidade; i++) nascerAnel();
    esconderSegredos(); // noite nova começa com o céu limpo de segredos
    segredosNoite = 0; // o contador de segredos é por noite
    for (let i = 0; i < qtdSegredosNoite(); i++) nascerSegredo();
    esconderMoradores(); // noite nova começa sem ninguém na janela
    esconderSilhuetasRotina(); // e sem silhueta na janela (a rotina nasce com os pedidos)
    acenosNoite = 0; // o contador de acenos é por noite
    raspoesNoite = 0; // 🧱 o contador de raspões é por noite
    resetarPostes(); // 💡 noite nova começa com a rua acesa
    resetarJanelasPerigo(); // 🪟 noite nova começa com o bairro todo aceso
    resetarTrovao(); // ⚡ noite nova agenda o primeiro trovão (12–30s, só com chuva)
    encerrarEvento('fim'); // noite nova começa sem o evento da anterior
    sortearEvento(); // a partir da Noite 2, um evento no meio da noite
    agendarEstrelaCadente(true); // a primeira estrela vem depois de 18–35s
    mostrarVagalume(); // o Pirilampo voa com você nesta noite
    mostrarVagalumesBairro(); // os vaga-lumes do bairro dançam nesta noite
    mostrarCoruja(); // 🦉 a coruja pousa num telhado para esta noite
    limparRelampago(); // noite nova começa sem pedido relâmpago
    inicioNoite = performance.now();
    atualizarLua(0); // 🌕 a lua nasce no leste quando a noite começa
    mochila = [];
    vel.set(0, 0, 0);
    // vento da noite: empurra o voo de lado (só a Noite 4 tem vento)
    const forcaVento = cfg.vento || 0;
    ventoAtual = { x: Math.sin(cfg.ventoDir || 0) * forcaVento, z: Math.cos(cfg.ventoDir || 0) * forcaVento };

    // pedidos embaralhados nas casas (são 7 tipos de sonho; na Noite 4,
    // com 8 entregas, todos os 7 tipos aparecem e 1 se repete — o jogador
    // precisa recarregar na Agência)
    const tipos = [...SONHOS].sort(() => Math.random() - 0.5);
    casas3d.forEach((c, i) => {
      if (c.marcador) { scene.remove(c.marcador); c.marcador = null; }
      c.pedido = i < cfg.entregas ? tipos[i % tipos.length] : null;
      c.entregue = false;
      c.dourado = false;
      c.relampago = false;
      c.especial = false;
      c.cadeia = false; // 🔗 noite nova começa sem nenhuma cadeia pendente
    });
    // 🕵️ Desejos da manhã: o que o jogador investigou de dia vira
    // especial AGORA, antes do dourado e do relâmpago — os dois nunca
    // caem numa casa de desejo (o filtro !c.especial) e o sorteio
    // aleatório de especiais só completa o que os desejos não cobriram.
    const desejosAplicados = aplicarDesejosNaNoite();
    // sonho dourado raro: com chance por noite, um pedido vira dourado
    // (vale o triplo e brilha). Só vale um tipo que aparece uma só vez
    // na noite, para o dourado não se confundir com o pedido repetido.
    douradoId = null; douradoCasa = null;
    const comPedido = casas3d.filter(c => c.pedido);
    if (comPedido.length >= 2 && Math.random() < DOURADO.chance) {
      const contagem = {};
      comPedido.forEach(c => contagem[c.pedido.id] = (contagem[c.pedido.id] || 0) + 1);
      const candidatas = comPedido.filter(c => contagem[c.pedido.id] === 1 && !c.especial);
      if (candidatas.length) {
        douradoCasa = candidatas[Math.floor(Math.random() * candidatas.length)];
        douradoCasa.dourado = true;
        douradoId = douradoCasa.pedido.id;
      }
    }
    // Entrega Relâmpago: com chance por noite, um pedido vira relâmpago
    // (vale +5 ⭐ se entregue em 20s). Nunca é a casa dourada, para os
    // dois bônus não se misturarem na mesma entrega.
    relampagoCasa = null; relampagoRestante = 0; relampagoUltimoTique = -1;
    if (comPedido.length >= 2 && Math.random() < RELAMPAGO.chance) {
      const candidatasR = comPedido.filter(c => c !== douradoCasa && !c.especial);
      if (candidatasR.length) {
        relampagoCasa = candidatasR[Math.floor(Math.random() * candidatasR.length)];
        relampagoCasa.relampago = true;
        relampagoRestante = RELAMPAGO.tempo;
      }
    }
    // Pedidos Especiais dos Moradores: 1 casa (2 a partir da Noite 3,
    // 1 por onda na Infinita) tem um morador que quer aquele sonho —
    // entregar o pedido certo paga +8 ⭐ e o morador agradece. Nunca é a
    // casa dourada nem a relâmpago, para os bônus não se misturarem.
    especiaisNoite = 0; especiaisBonusNoite = 0;
    cadeiasNoite = 0; cadeiasBonusNoite = 0; // 🔗 os contadores de cadeia são por noite/onda, como os especiais
    const qtdEspeciais = modoInfinito ? ESPECIAIS.infinito : (ESPECIAIS.porNoite[noiteAtual - 1] || 1);
    const candidatasE = comPedido.filter(c => c !== douradoCasa && c !== relampagoCasa && !c.especial);
    candidatasE.sort(() => Math.random() - 0.5);
    candidatasE.slice(0, Math.min(Math.max(0, qtdEspeciais - desejosAplicados), candidatasE.length)).forEach(c => { c.especial = true; });
    casas3d.forEach(c => { if (c.pedido) c.marcador = criarMarcador(c); });
    pedidosRestantes = cfg.entregas;

    // comedores
    comedores3d.forEach(c => scene.remove(c.grupo));
    comedores3d = [];
    for (let i = 0; i < cfg.comedores; i++) {
      // 👹 cada Comedor nasce com a sua personalidade, na ordem da
      // tabela (Noite 2: Caçador · Noite 3: + Emboscador · Noite 4:
      // + Volúvel · Infinita: + Tímido e 2º Caçador) — o jogador
      // aprende quem é quem pela cor dos olhos e dos chifres
      const c = criarComedor(PERSONALIDADES.ordem[i % PERSONALIDADES.ordem.length]);
      c.grupo.position.set(20 + i * 22, 8 + i * 2, i % 2 ? 14 : -14);
      c.velPatrulha = cfg.velComedor; // reutiliza o campo como velocidade base
      comedores3d.push(c);
    }

    player.position.set(agenciaPos.x + 4, 6, agenciaPos.z + 4);
    mostrarJogador(); // 🙈 a noite começa com o entregador visível
    rumo = rumoAlvo = Math.PI / 2;
    // 🎯 direção firme: a noite nova não herda o lateral filtrado da
    // noite anterior (o primeiro toque já leria um rumo torto)
    giroAtual = 0; joyLateralSuave = 0;
    // 🎥 o nascimento já nasce com a câmera do loop: a posição diagonal
    // de antes (x-10, z+12) deixava a ponta oeste do letreiro a 46,2° do
    // olhar — na borda do quadro em 1920×1000 (meio-H 46,8°) e cortada em
    // 1280×720 — porque o letreiro é um sprite e a ponta dele é centro +
    // raio angular, não o canto fixo da fachada (a medida diagonal do
    // ciclo da câmera, 46° < 50°, não via o corte horizontal). Nascer no
    // camAlvo do loop (atrás do jogador, no eixo do rumo) + recuo 10 põe
    // a ponta a 32,9° no 1º quadro e 37,7° assentado, e a câmera não
    // desliza no 1º segundo — ela já está onde o loop a levaria.
    const proxAg0 = THREE.MathUtils.clamp(1 - Math.hypot(player.position.x - agenciaPos.x, player.position.z - agenciaPos.z) / CAMERA.agenciaRaio, 0, 1);
    const tras0 = new THREE.Vector3(-Math.sin(rumo), 0, -Math.cos(rumo));
    camera.position.copy(player.position).addScaledVector(tras0, 11.5 + CAMERA.agenciaRecuo * proxAg0).add(new THREE.Vector3(0, 5.5 + CAMERA.agenciaAltura * proxAg0, 0));
    // o olhar nasce no meio entre para onde o jogador vai e a Agência,
    // para o letreiro caber inteiro no 1º quadro — o loop puxa o olhar
    // para o jogador sozinho em ~0,5s, sem pulo (o jogador fica a ~6° do
    // centro e o letreiro, a 33° da borda esquerda)
    olharSuave.set(
      (player.position.x + Math.sin(rumo) * 5 + agenciaPos.x) / 2,
      player.position.y + 1,
      (player.position.z + Math.cos(rumo) * 5 + agenciaPos.z) / 2);
    camera.fov = fovBase();
    camera.updateProjectionMatrix();
    // Tutorial de voo: só na Noite 1 e só para quem ainda não completou
    // nenhuma noite — jogador novo aprende a pilotar na prática
    if (!modoInfinito && noiteAtual === 1 && save.estatisticas.noites === 0) iniciarTutorial();
    else esconderTutorial();

    $('hud').style.display = 'flex';
    $('controles').style.display = 'block';
    atualizarVisibilidadeMinimapa(); // o minimapa respeita a configuração ao começar a noite
    mostrar(null);
    atualizarHUD();
    Audio3.iniciar(save.config);
    // chuva da noite (0 = céu limpo; noites 2 e 3 têm chuva leve)
    configurarChuva(cfg.chuva || 0);
    Audio3.chuva(cfg.chuva || 0);
    // indicador de vento no HUD (só aparece nas noites com vento)
    const hv = $('hud-vento');
    if (hv) {
      hv.style.display = forcaVento > 0 ? 'inline' : 'none';
      if (forcaVento > 0) hv.textContent = `💨 vento ${setaVento(cfg.ventoDir || 0)}`;
    }
    let textoNoite = textoAbertura;
    if (douradoCasa) textoNoite += ` Um sonho dourado ★ ${douradoCasa.pedido.nome} brilha no bairro — vale o triplo!`;
    if (relampagoCasa) textoNoite += ` ⚡ Pedido relâmpago: entregue ${relampagoCasa.pedido.nome} em ${RELAMPAGO.tempo}s e ganhe +${RELAMPAGO.bonus} ⭐!`;
    // Pedidos Especiais: a abertura lista quem quer o quê — o jogador
    // já começa a noite decidindo a rota (seguir a seta ou desviar)
    const especiaisAtivos = casas3d.filter(c => c.especial && c.pedido);
    if (especiaisAtivos.length) {
      const lista = especiaisAtivos.map(c => `${(MORADORES[casas3d.indexOf(c)] || {}).nome || 'Um morador'} quer ${c.pedido.nome}`).join(' · ');
      textoNoite += ` 💗 Pedido especial: ${lista} (+${ESPECIAIS.bonus} ⭐ cada)!`;
    }
    // 🎵 Música por noite: a abertura apresenta o tema da noite — o
    // jogador ouve o tema novo E lê o nome dele, como a intro de cada
    // zona em Temtem (uma apresentação curta, uma só vez por noite).
    textoNoite += ` 🎵 ${MUSICA_NOITES[modoInfinito ? 'infinito' : noiteAtual].nome} — a música desta noite!`;
    if (luaCheia) {
      textoNoite += ` 🌕 Lua Cheia! A lua está enorme — entregas valem 50% a mais, mas os Comedores voam mais rápido!`;
      Audio3.lua();
    }
    // Segredos do Bairro: a abertura avisa que há estrelas escondidas —
    // sem dizer onde, para a exploração continuar sendo o jogo
    if (segredos3d.length) textoNoite += ` 🔍 Há ${segredos3d.length} segredo${segredos3d.length > 1 ? 's' : ''} escondido${segredos3d.length > 1 ? 's' : ''} no bairro esta noite — explore além da seta!`;
    msg(textoNoite, 4200);
    jogando = true;
  }

  function tentarRecarregar() {
    if (player.position.distanceTo(agenciaPos) > 7.5) return;
    // 😴 de dia a mochila carrega SÓ o sonho do dorminhoco (a noite não
    // tem pedidos, então o ramo da noite carregaria nada): sem
    // dorminhoco, ou já entregue, a recarga do dia não carrega nada.
    if (emDia) {
      if (dorminhocoDia && !dorminhocoDia.entregue && !mochila.includes(dorminhocoDia.tipo.id)) {
        mochila.push(dorminhocoDia.tipo.id);
        explosaoMagica(player.position.clone().add(new THREE.Vector3(0, 1, 0)), 0xffe27a, 14, 3);
        msg('Mochila carregada na Agência!');
        atualizarHUD();
      }
      return;
    }
    const cap = LOJA.mochila.valor(save.niveis.mochila);
    // ✨ Criação de Sonhos: o sonho criado entra PRIMEIRO — ele foi
    // feito de propósito na Oficina, então merece o lugar; os sonhos
    // dos pedidos preenchem o resto. Se a mochila já estiver cheia, o
    // criado espera a próxima recarga (como um pedido que não coube).
    // Ele some ao ser entregue.
    const pronto = save.criacao && save.criacao.pronto;
    let mudou = false;
    if (pronto && !mochila.includes(pronto) && mochila.length < cap) {
      mochila.push(pronto); mudou = true;
    }
    const faltam = casas3d.filter(c => c.pedido && !c.entregue).map(c => c.pedido.id);
    for (const id of faltam) {
      if (mochila.length >= cap) break;
      if (!mochila.includes(id)) { mochila.push(id); mudou = true; }
    }
    if (mudou) {
      explosaoMagica(player.position.clone().add(new THREE.Vector3(0, 1, 0)), 0xffe27a, 14, 3);
      msg('Mochila carregada na Agência!');
      atualizarHUD();
    }
  }

  // Desafio Diário: registra um evento e, se o desafio do dia se
  // concluiu, avisa com a recompensa e a sequência de dias.
  function registrarDesafio(tipo, valor) {
    const r = Desafio.registrar(save, tipo, valor);
    if (r && r.concluiu) { avisarDesafioConcluido(r); ganharXp(NIVEL.xp.desafio); }
    return r;
  }
  function avisarDesafioConcluido(r) {
    msg(`🎉 Desafio do dia concluído! +${r.recompensa} ⭐ · 🔥 ${r.sequencia} dia${r.sequencia > 1 ? 's' : ''} seguido${r.sequencia > 1 ? 's' : ''}!`, 4500);
    Audio3.vitoria();
    atualizarHUD();
  }

  // 🎯 Missões: registra um evento e, se alguma missão se concluiu,
  // paga o XP dela (as ⭐ o Missoes.registrar já pagou), guarda para o
  // resumo e conta na estatística. O aviso na linha só aparece quando
  // avisar não é false — na entrega que fecha a noite, a mensagem da
  // entrega e a festa mandam, e a missão concluída é anunciada no
  // resumo do fim de noite (o mesmo padrão do Desafio Diário).
  // Devolve as missões concluídas agora (vazio quando nenhuma concluiu).
  function registrarMissao(tipo, valor, avisar) {
    const concluidas = Missoes.registrar(save, tipo, valor);
    concluidas.forEach(m => {
      ganharXp(m.xp);
      save.estatisticas.missoes = (save.estatisticas.missoes || 0) + 1;
      missoesConcluidasNoite.push(m);
    });
    if (concluidas.length) {
      Save.save(save);
      atualizarHUD();
      if (avisar !== false) concluidas.forEach(avisarMissaoConcluida);
    }
    return concluidas;
  }
  function avisarMissaoConcluida(m) {
    msg(`🎯 Missão concluída: ${m.texto}! +${m.estrelas} ⭐ · +${m.xp} XP`, 4500);
    Audio3.vitoria();
  }

  // 🎉 Gesto de alegria na entrega: o entregador comemora — braços para
  // cima em "V", pulinho e esticada, com faíscas douradas ao redor dele.
  // O giro da entrega já existia; o corpo não reagia — agora reage. Só
  // visual: não mexe na física, nas regras nem no voo. O gesto é maior
  // nas entregas especiais (nível 2): a reação cresce com a importância
  // do momento, como pede o juice. Se uma entrega acontece no meio de
  // um gesto, o relógio recomeça (a festa nova vale mais que o resto
  // da antiga). Congela na pausa e no modo foto (o relógio só anda no
  // bloco jogando && !pausado do loop) e zera na noite nova, no fim de
  // noite e no menu — o entregador nunca fica com os braços para cima
  // fora da festa.
  function iniciarGesto(nivel) {
    resetarReacaoRoubo(); // 😖 a festa nova vale mais que o susto antigo
    gestoNivel = nivel === 2 ? 2 : 1;
    gestoDuracao = gestoNivel === 2 ? PERSONAGENS.gesto.duracaoGrande : PERSONAGENS.gesto.duracao;
    gestoRestante = gestoDuracao;
    explosaoMagica(player.position.clone().add(new THREE.Vector3(0, 1, 0)), 0xffd700,
      gestoNivel === 2 ? 18 : 10, gestoNivel === 2 ? 3.5 : 2.5);
  }
  function atualizarGesto(dt) {
    if (gestoRestante > 0) gestoRestante = Math.max(0, gestoRestante - dt);
    // a amplitude sobe e desce com um seno: 0 no começo e no fim, auge
    // no meio — os braços sobem, o corpo pula e estica, e tudo volta
    // ao repouso sem tranco (em repouso a amplitude é 0, então a pose
    // de voo fica intacta).
    const p = gestoDuracao > 0 ? 1 - gestoRestante / gestoDuracao : 0;
    const amp = gestoRestante > 0 ? Math.sin(Math.PI * Math.min(1, p)) : 0;
    const mult = gestoNivel === 2 ? 1.25 : 1;
    bracosJogador.forEach(piv => { piv.rotation.z = amp * PERSONAGENS.gesto.bracoZ * mult; });
    if (modeloJogador) {
      modeloJogador.position.y = amp * PERSONAGENS.gesto.pulso * (gestoNivel === 2 ? 1.3 : 1);
      modeloJogador.scale.y = 1 + amp * PERSONAGENS.gesto.esticar;
    }
  }
  function resetarGesto() {
    gestoRestante = 0; gestoDuracao = 0; gestoNivel = 1;
    bracosJogador.forEach(piv => { piv.rotation.z = 0; });
    if (modeloJogador) { modeloJogador.position.y = 0; modeloJogador.scale.y = 1; }
  }

  // 😖 Reação ao roubo: o entregador SENTE quando perde o sonho — o
  // espelho do gesto de alegria. Braços caem, corpo afunda e achata
  // (squash & stretch ao contrário da festa), com um tremor curto; o
  // sonho roubado escapa como um sopro lilás ao redor dele. Só visual
  // e sonoro: não mexe na física, nas regras nem no voo — o roubo já
  // pune (sonho, combo, ❤), a reação só mostra que doeu, e o jogador
  // continua voando (flinch, não stagger). O susto cancela a festa
  // (o último evento vence) e zera na noite nova, no fim de noite e
  // no menu — o entregador nunca fica murcho fora do susto. O relógio
  // é de dt, então congela na pausa e no modo foto com o resto do voo.
  function iniciarReacaoRoubo() {
    resetarGesto(); // 😖 o susto vale mais que a festa antiga
    reacaoDuracao = PERSONAGENS.reacaoRoubo.duracao;
    reacaoRestante = reacaoDuracao;
    Audio3.roubo();
    explosaoMagica(player.position.clone().add(new THREE.Vector3(0, 1, 0)), 0xb9a7ff, 12, 2.5);
  }
  function atualizarReacaoRoubo(dt) {
    // sem reação: não toca na pose — o gesto manda (se esta função
    // zerasse a pose aqui, ela apagaria a festa a cada frame).
    if (reacaoRestante <= 0) return;
    reacaoRestante = Math.max(0, reacaoRestante - dt);
    if (reacaoRestante <= 0) { resetarReacaoRoubo(); return; }
    // a amplitude sobe e desce com um seno: 0 no começo e no fim, auge
    // no meio — os braços caem, o corpo murcha e treme, e tudo volta
    // ao repouso sem tranco (o espelho do gesto de alegria).
    const p = reacaoDuracao > 0 ? 1 - reacaoRestante / reacaoDuracao : 0;
    const amp = Math.sin(Math.PI * Math.min(1, p));
    const t = reacaoDuracao - reacaoRestante; // tempo decorrido (s)
    bracosJogador.forEach(piv => { piv.rotation.z = amp * PERSONAGENS.reacaoRoubo.bracoZ; });
    if (modeloJogador) {
      modeloJogador.position.y = -amp * PERSONAGENS.reacaoRoubo.afundar;
      modeloJogador.position.z = Math.sin(t * Math.PI * 2 * PERSONAGENS.reacaoRoubo.tremorHz) * PERSONAGENS.reacaoRoubo.tremor * amp;
      modeloJogador.scale.y = 1 - amp * PERSONAGENS.reacaoRoubo.achatar;
      const alargar = 1 + amp * PERSONAGENS.reacaoRoubo.achatar * 0.5;
      modeloJogador.scale.x = alargar; modeloJogador.scale.z = alargar;
    }
  }
  function resetarReacaoRoubo() {
    reacaoRestante = 0; reacaoDuracao = 0;
    bracosJogador.forEach(piv => { piv.rotation.z = 0; });
    if (modeloJogador) { modeloJogador.position.y = 0; modeloJogador.position.z = 0; modeloJogador.scale.set(1, 1, 1); }
  }

  // 📈 XP + Nível de Entregador: ganha XP por um evento do jogo
  // (entrega, segredo, desvio...), soma no contador da noite e, se subir
  // de nível, guarda a subida para o resumo anunciar. Devolve o resultado
  // do Nivel.ganhar — o texto da subida vai na mensagem do evento que pagou.
  function ganharXp(qtd) {
    const r = Nivel.ganhar(save, qtd);
    xpNoite += r.ganho;
    if (r.subiu) niveisSubidosNoite.push({ nivel: r.nivelNovo, desbloqueios: r.desbloqueios });
    return r;
  }
  // O texto da subida de nível, no mesmo idioma do título novo: o nível
  // e o desbloqueio dele (quando houver). Uma subida por evento, no máximo
  // — o resumo lista todas as da noite.
  function textoSubidaNivel(rXp) {
    if (!rXp || !rXp.subiu) return '';
    const txt = rXp.desbloqueios.map(d => `${d.icone} ${d.nome}`).join(' · ');
    return ` 🌟 Nível ${rXp.nivelNovo}!` + (txt ? ` ${txt}!` : '');
  }
  // 📈 Nv.10 — quantas vidas a corrida da Noite Infinita tem no total
  // (3, ou 4 no Nv.10): o HUD conta os corações pretos por este máximo.
  function vidasMaxInfinito() {
    return INFINITO.vidas + Nivel.vidasInfinitoExtra(save);
  }

  function tentarEntregar() {
    // 😴 a entrega do dia é um ramo separado: o dorminhoco dorme de
    // dia e quer um sonho — sem pedido, sem combo, sem relógio (ver
    // tentarEntregarDorminhoco, na seção do dia).
    if (emDia) { tentarEntregarDorminhoco(); return; }
    // 🌅 durante a festa da vitória não há entrega: a casa já
    // entregou e casaPerto ainda aponta para ela (o ramo do jogando
    // está desligado na celebração) — sem esta guarda, o Espaço
    // repetiria a última entrega e pedidosRestantes iria para -1.
    if (!jogando || pausado || celebrando || !casaPerto) {
      // 🪟 o toque nunca morre em silêncio perto de uma casa: a até 20u
      // da janela o jogador já está no clima da entrega (era o raio do
      // tutorial) — sem a mensagem, o ENTREGAR parece botão quebrado
      // (achado do teste real no navegador, 2026-12-08). Longe de
      // qualquer casa, continua silencioso: apertar no meio do céu não
      // é erro, é só um toque sem alvo — e na festa o silêncio é regra
      // (a guarda acima já voltou antes de chegar aqui).
      if (jogando && !pausado && !celebrando && player) {
        for (const c of casas3d) {
          if (!c.pedido || c.entregue) continue;
          if (player.position.distanceTo(c.janelaPos) < 20) { msg('🪟 Chegue mais perto da janela para entregar!'); break; }
        }
      }
      return;
    }
    const c = casaPerto;
    // ✨ o sonho criado é curinga: serve em qualquer pedido — se o
    // sonho certo não está na mochila, o criado entra no lugar dele
    const idx = mochila.indexOf(c.pedido.id);
    const idxCriado = idx === -1 ? mochila.findIndex(id => Criacao.ehCriado(id)) : -1;
    if (idx === -1 && idxCriado === -1) {
      msg(`Você não tem o sonho "${c.pedido.nome}" na mochila. Volte à Agência!`);
      return;
    }
    const eraCriado = idxCriado !== -1;
    const receitaCriada = eraCriado ? Criacao.receita(mochila[idxCriado]) : null;
    mochila.splice(eraCriado ? idxCriado : idx, 1);
    if (eraCriado) Criacao.consumirPronto(save); // o criado some ao ser entregue
    // 🔗 Entrega em cadeia: é uma entrega de verdade (vale ganho, combo
    // e estatísticas), mas NÃO é um pedido da noite — não conta no
    // contador 🎁 nem nos pedidos restantes, para a noite nunca depender
    // dela: a cadeia é bônus opcional, nunca obrigação.
    const eraCadeia = !!c.cadeia;
    c.entregue = true;
    if (eraCadeia) {
      cadeiasNoite++; cadeiasBonusNoite += CADEIA.bonus;
      save.estatisticas.cadeias = (save.estatisticas.cadeias || 0) + 1;
    } else { entregasFeitas++; pedidosRestantes--; }
    const eraDourado = !!c.dourado;
    if (eraDourado) { douradoId = null; douradoCasa = null; }
    // Entrega Relâmpago: entregar a tempo paga +5 ⭐ de bônus (somado
    // depois do multiplicador do dourado — mas um pedido nunca é os dois
    // ao mesmo tempo) e conta nas estatísticas; o relâmpago da noite acaba.
    const eraRelampago = !!c.relampago;
    if (eraRelampago) { c.relampago = false; limparRelampago(); }
    // Pedido Especial: entregar o sonho que o morador pediu paga +8 ⭐
    // de bônus (fixos, fora dos multiplicadores) e o morador agradece
    const eraEspecial = !!c.especial;
    const morador = MORADORES[casas3d.indexOf(c)] || MORADORES[0];
    if (eraEspecial) { c.especial = false; }
    if (eraCadeia) { c.cadeia = false; }
    if (c.marcador) { scene.remove(c.marcador); c.marcador = null; }
    animEntregaAte = performance.now() + 850; // animação especial de entrega
    if (navigator.vibrate) navigator.vibrate(eraDourado ? [40, 40, 40, 40, 80] : eraRelampago ? [30, 30, 60] : 30);
    vooMagico(player.position.clone(), c.janelaPos.clone(), eraDourado ? DOURADO.cor : eraRelampago ? RELAMPAGO.cor : eraCadeia ? CADEIA.cor : c.pedido.cor);
    // 🪟 Morador na janela: o morador da casa aparece na janela de cima
    // e acena para agradecer (brilho rosa e mais tempo no pedido especial)
    mostrarMorador(c, eraEspecial);
    if (eraDourado) { explosaoMagica(c.janelaPos.clone(), 0xffd700, 40, 6); Audio3.dourado(); }
    else if (eraRelampago) { explosaoMagica(c.janelaPos.clone(), 0xff5e3a, 30, 5); Audio3.relampago(); }
    // Pedido Especial: o som da entrega toca normal (o tom sobe com o
    // combo, como sempre) e o sino do agradecimento toca por cima
    else if (eraEspecial) { explosaoMagica(c.janelaPos.clone(), 0xff7ab8, 30, 5); Audio3.entrega(comboAtual); Audio3.especial(); }
    // 🔗 Entrega em cadeia: explosão verde-menta e o som normal da
    // entrega (o sino da cadeia já tocou quando ela nasceu, na entrega
    // do especial — tocar de novo seria repetir o anúncio)
    else if (eraCadeia) { explosaoMagica(c.janelaPos.clone(), 0x8affd1, 30, 5); Audio3.entrega(comboAtual); }
    // o som da entrega sobe um semitom por entrega seguida: comboAtual
    // ainda é o combo antes desta entrega (o incremento vem abaixo)
    else Audio3.entrega(comboAtual);
    const decorrido = (performance.now() - inicioNoite) / 1000;
    // 🔥 Combo paga ⭐: o bônus entra na base da entrega NORMAL, antes
    // dos multiplicadores — a 2ª entrega seguida +2, a 3ª +4, da 4ª em
    // diante +6 (COMBO.teto). comboAtual aqui é a sequência ANTES
    // desta entrega (0 na 1ª). O sonho dourado NÃO soma o bônus: vale o
    // triplo fixo da base sem combo (45 na 1ª metade, 30 na 2ª), como na
    // versão hospedada (completeDelivery) — a ordem dourado × combo foi
    // confirmada na fonte hospedada em 2026-12-07 e os arquivos foram
    // alinhados a ela (antes, o bônus entrava na base antes do ×3 e um
    // dourado na 2ª entrega pagava 51, não 45).
    const bonusCombo = eraDourado ? 0 : Math.min(COMBO.teto, comboAtual * COMBO.porNivel);
    // o sonho dourado vale o triplo da recompensa normal (10, ou 15 na primeira metade da noite)
    let ganho = (10 + (decorrido < cfg.tempo * 0.5 ? 5 : 0) + bonusCombo) * (eraDourado ? DOURADO.multiplicador : 1);
    // Lua Cheia: as entregas da noite valem 50% a mais (o bônus do
    // relâmpago, +5 ⭐ fixos, entra depois e não é multiplicado)
    if (luaCheia) ganho = Math.round(ganho * LUA_CHEIA.bonus);
    // Oficina de Sonhos: o nível do tipo multiplica o ganho, e um sonho
    // lapidado vale o dobro na próxima entrega daquele tipo — depois da
    // entrega o lapidado some (é um sonho só, não um upgrade permanente)
    const eraLapidado = !!(save.oficina && save.oficina.lapidado === c.pedido.id);
    // 🌅 Preparação da manhã: o tipo preparado de dia vale +25% nesta
    // noite — só ele, só nesta noite (o preparado é do save.preparadoDia
    // e a noite é a de agora; na Infinita nunca vale, porque o dia só
    // prepara noites da campanha). O bônus soma no contador da noite
    // para o resumo; o lapidado some junto, como sempre.
    const eraPreparado = !!(save.preparadoDia && save.preparadoDia.tipo === c.pedido.id && save.preparadoDia.noite === noiteAtual && !modoInfinito);
    // ✨ Criação de Sonhos: o sonho criado multiplica o ganho na mesma
    // cadeia dos outros multiplicadores (nível, lapidado, preparado,
    // lua cheia) — o tipo entregue continua sendo o do pedido, então
    // álbum, Oficina, histórias e desafio contam como sempre.
    const ganhoSemPrep = Math.round(ganho * Oficina.multNivel(Oficina.nivel(save, c.pedido.id)) * (eraLapidado ? OFICINA.multLapidado : 1) * (eraCriado ? receitaCriada.mult : 1));
    ganho = eraPreparado ? Math.round(ganhoSemPrep * DIA.preparacao.mult) : ganhoSemPrep;
    if (eraPreparado) preparadoBonusNoite += ganho - ganhoSemPrep;
    if (eraLapidado) save.oficina.lapidado = null;
    // 🌕 Lua Vermelha: entregar durante o evento vale +50% — o risco
    // tem preço (os Comedores voam 30% mais rápido). O bônus é sobre o
    // ganho já com dourado, lua cheia e Oficina, mas não sobre os bônus
    // fixos (relâmpago, especial, cadeia, nevoeiro) — e soma nos
    // pontos da Infinita como qualquer ganho.
    if (eventoAtivo === 'luaVermelha') {
      const extraLV = Math.round(ganho * (EVENTOS.luaVermelha.multGanho - 1));
      ganho += extraLV; luaVermelhaEntregas++; luaVermelhaBonus += extraLV;
    }
    // 🔥 Combo mostra o valor real: o bônus entra na base e é
    // multiplicado junto (lua cheia, Oficina, lapidado, Lua Vermelha) —
    // então o que o combo PAGA de verdade é maior que o +2/+4/+6 bruto.
    // O popup e o resumo mostravam o valor bruto (ex.: "(+2 ⭐)" numa
    // entrega Nv.3 em lua cheia que pagou +3 de combo de verdade, e
    // "(+2 ⭐)" numa lapidada que pagou +6) e a ajuda já prometia que o
    // bônus "vale mais com lua cheia". A medida certa é refazer a cadeia
    // de multiplicadores com bônus 0 e tirar a diferença — os bônus
    // fixos (relâmpago, especial, cadeia, nevoeiro) não entram, porque
    // não dependem do combo e cancelam na diferença. No dourado e na
    // 1ª entrega o bônus já é 0, então a diferença é 0 sem conta.
    const bonusComboReal = bonusCombo === 0 ? 0 : (() => {
      let g0 = (10 + (decorrido < cfg.tempo * 0.5 ? 5 : 0)) * (eraDourado ? DOURADO.multiplicador : 1);
      if (luaCheia) g0 = Math.round(g0 * LUA_CHEIA.bonus);
      // 🌅 o preparado entra na medida sem combo também — é um
      // multiplicador da base como a Oficina e o lapidado, então
      // cancela na diferença e o valor real do combo não o carrega.
      // ✨ o criado entra pelo mesmo motivo (multiplica a base junto).
      g0 = Math.round(g0 * Oficina.multNivel(Oficina.nivel(save, c.pedido.id)) * (eraLapidado ? OFICINA.multLapidado : 1) * (eraPreparado ? DIA.preparacao.mult : 1) * (eraCriado ? receitaCriada.mult : 1));
      if (eventoAtivo === 'luaVermelha') g0 += Math.round(g0 * (EVENTOS.luaVermelha.multGanho - 1));
      return ganho - g0;
    })();
    if (eraRelampago) ganho += RELAMPAGO.bonus; // bônus do relâmpago: +5 ⭐ fixos
    if (eraEspecial) ganho += ESPECIAIS.bonus; // bônus do pedido especial: +8 ⭐ fixos
    if (eraCadeia) ganho += CADEIA.bonus; // bônus da cadeia: +4 ⭐ fixos (além do ganho normal)
    // Nevoeiro Espesso: entregar no escuro paga +3 ⭐ de bônus (fixos,
    // fora dos multiplicadores, como o relâmpago e o especial) — o
    // nevoeiro é risco, e o jogo paga por enfrentá-lo
    const eraNevoeiro = eventoAtivo === 'nevoeiro';
    if (eraNevoeiro) {
      ganho += EVENTOS.nevoeiro.bonus;
      nevoeiroEntregas++; nevoeiroBonus += EVENTOS.nevoeiro.bonus;
    }
    moedasNoite += ganho; save.moedas += ganho;
    // na Noite Infinita a entrega também soma nos pontos da corrida
    if (modoInfinito) { pontosInfinito += ganho; entregasInfinito++; }
    // estatísticas: cada entrega conta; o combo sobe e o melhor fica salvo
    comboAtual++;
    // 🔥 o bônus desta entrega soma no contador da noite (resumo) e o
    // melhor combo da noite é a maior sequência alcançada nela — o
    // contador soma o valor REAL (multiplicado), não o bruto
    comboBonusNoite += bonusComboReal;
    if (comboAtual > melhorComboNoite) melhorComboNoite = comboAtual;
    save.estatisticas.entregas++;
    // 🎉 Gesto de alegria: o entregador comemora a entrega — o gesto é
    // maior no dourado, no relâmpago, no especial, na cadeia ou com o
    // combo x3+ (a reação cresce com a importância do momento).
    iniciarGesto(eraDourado || eraRelampago || eraEspecial || eraCadeia || comboAtual >= 3 ? 2 : 1);
    // 🧚 o Pirilampo comemora junto: a festa dele anda com o gesto do
    // jogador (mesmo nível, mesma duração) — a entrega é dos dois.
    iniciarComemoracaoPirilampo(eraDourado || eraRelampago || eraEspecial || eraCadeia || comboAtual >= 3 ? 2 : 1);
    // Oficina de Sonhos: a entrega conta para o tipo desta noite
    entregasTipoNoite[c.pedido.id] = (entregasTipoNoite[c.pedido.id] || 0) + 1;
    // ✨ Criação de Sonhos: a entrega rende 1 elemento do tipo
    // entregue — colher é entregar; no teto, não soma. O texto da
    // entrega conta o elemento, para o jogador ver o loop acontecendo.
    const elemAntes = (save.criacao && save.criacao.elementos && save.criacao.elementos[c.pedido.id]) || 0;
    const elemDepois = Criacao.coletarElemento(save, c.pedido.id);
    const coletouElemento = elemDepois !== null && elemDepois > elemAntes;
    if (comboAtual > save.estatisticas.melhorCombo) save.estatisticas.melhorCombo = comboAtual;
    if (eraDourado) save.estatisticas.dourados++;
    if (eraRelampago) save.estatisticas.relampagos++;
    // Pedido Especial: conta nas estatísticas e no resumo da noite
    if (eraEspecial) {
      especiaisNoite++; especiaisBonusNoite += ESPECIAIS.bonus;
      save.estatisticas.especiais = (save.estatisticas.especiais || 0) + 1;
    }
    // 🔗 Entregas em cadeia: entregar um especial faz o vizinho mais
    // próximo sem pedido pendente querer um sonho também — só se a
    // noite continua (se este especial fechou a noite, a cadeia
    // nasceria e expiraria no mesmo instante, sem ninguém ver).
    let cadeiaCriada = null;
    if (eraEspecial && pedidosRestantes > 0) cadeiaCriada = tentarCadeia(c);
    // 🏅 Títulos de Entregador: a entrega pode subir de título — o
    // bônus entra junto no save (como o Álbum) e o resumo do fim de
    // noite anuncia a subida (tituloSubiuNoite)
    const rTitulo = Titulos.verificar(save);
    if (rTitulo.subiu) tituloSubiuNoite = rTitulo.titulo;
    // 📈 XP da entrega: 10 de base + o bônus do tipo de entrega
    // (especial +5, cadeia +2, dourado +10, relâmpago +5)
    const xpEntrega = NIVEL.xp.entrega + (eraEspecial ? NIVEL.xp.especial : 0)
      + (eraCadeia ? NIVEL.xp.cadeia : 0) + (eraDourado ? NIVEL.xp.dourado : 0)
      + (eraRelampago ? NIVEL.xp.relampago : 0);
    const rXp = ganharXp(xpEntrega);
    Save.save(save);
    // Álbum de Sonhos: o tipo entregue entra no álbum; completar os 7
    // tipos paga +50 ⭐ uma única vez (a recompensa já vem somada)
    const rAlbum = Album.registrar(save, c.pedido.id);
    // 📖 Histórias dos moradores: a entrega revela o próximo capítulo
    // da história de quem mora nesta casa (em ordem, 1..3) — completar
    // os 3 paga +10 ⭐ uma só vez (o bônus já vem somado no save, como
    // o Álbum); o texto completo vive no cartão do menu.
    const rHist = Historias.revelar(save, casas3d.indexOf(c));
    // 📈 história completa também rende XP (uma só vez, quando fecha —
    // a recompensa em ⭐ só existe na revelação que completa)
    const rXpHist = (rHist.completo && rHist.recompensa > 0) ? ganharXp(NIVEL.xp.historia) : null;
    // 🎯 Missões: a entrega conta para as missões (entregas, o tipo
    // entregue, especial, cadeia, dourado, combo e história completa) —
    // o registro vem ANTES da mensagem da entrega, e a conclusão vira
    // um trecho dela (como o Álbum, o Título e o Nível): a mensagem da
    // missão nunca cobre a mensagem da entrega (o relâmpago, o dourado,
    // o combo...), nem o contrário. Na entrega que fecha a noite, o
    // resumo também anuncia a missão (o mesmo padrão do Desafio Diário).
    // O XP da missão pode subir o nível — a subida entra no texto.
    const missAntes = missoesConcluidasNoite.length;
    const nivAntes = niveisSubidosNoite.length;
    registrarMissao('entregas', 1, false);
    registrarMissao('tipo-' + c.pedido.id, 1, false);
    if (eraEspecial) registrarMissao('especial', 1, false);
    if (eraCadeia) registrarMissao('cadeia', 1, false);
    if (eraDourado) registrarMissao('dourado', 1, false);
    registrarMissao('combo', comboAtual, false);
    if (rHist.completo && rHist.recompensa > 0) registrarMissao('historia', 1, false);
    const textoMissao = missoesConcluidasNoite.slice(missAntes)
      .map(m => ` 🎯 Missão concluída: ${m.texto}! +${m.estrelas} ⭐ · +${m.xp} XP`).join('');
    const textoNivelMissao = niveisSubidosNoite.slice(nivAntes)
      .map(n => ` 🌟 Nível ${n.nivel}!` + (n.desbloqueios.length ? ` ${n.desbloqueios.map(d => `${d.icone} ${d.nome}`).join(' · ')}!` : '')).join('');
    const textoCombo = comboAtual >= 2 ? ` 🔥 Combo x${comboAtual}!` : '';
    // número flutuante "+N ⭐" sobre a janela da casa: o ganho aparece na
    // hora, maior e dourado no dourado, laranja no relâmpago, azul-claro
    // no lapidado, com o 🔥 do combo quando houver (o texto do popup é
    // o ganho, sem o "!")
    // Pedido Especial: o coração vai junto no número flutuante (um só
    // popup por entrega — o último popup continua sendo o "+N ⭐", como
    // o teste do combo espera) e a classe rosa marca o especial.
    // 🔗 Entrega em cadeia: o elo vai junto no número flutuante, com a
    // classe verde-menta marcando a cadeia.
    mostrarPopupPontos(`+${ganho} ⭐` + (eraEspecial ? ' 💗' : '') + (eraCadeia ? ' 🔗' : '') + (eraPreparado ? ' ★' : '') + (eraCriado ? ' ✨' : '') + (comboAtual >= 2 ? ` 🔥 x${comboAtual}${bonusComboReal > 0 ? ` (+${bonusComboReal} ⭐)` : ''}` : ''),
      c.janelaPos, eraDourado ? 'dourado' : eraRelampago ? 'relampago' : eraLapidado ? 'lapidado' : eraCriado ? 'criado' : eraPreparado ? 'preparado' : eraEspecial ? 'especial' : eraCadeia ? 'cadeia' : (comboAtual >= 2 ? 'combo' : ''));
    const textoAlbum = rAlbum.recompensa > 0
      ? ` 🎉 Álbum completo! +${rAlbum.recompensa} ⭐`
      : rAlbum.novo ? ` 📖 Álbum: ${c.pedido.nome} (${Album.estado(save).coletados}/7)!` : '';
    const textoHistoria = rHist.novo
      ? (rHist.completo ? ` 📖 História de ${morador.nome} completa! +${rHist.recompensa} ⭐` : ` 📖 História de ${morador.nome} (${rHist.capitulo}/3)`)
      : '';
    const textoLua = luaCheia ? ' 🌕 Lua Cheia!' : '';
    const textoLapidado = eraLapidado ? ' 💎 Sonho Lapidado!' : '';
    const textoPreparado = eraPreparado ? ' ★ Sonho Preparado! (+25%)' : '';
    // ✨ o texto conta o sonho criado (nome e multiplicador) e o
    // elemento colhido nesta entrega — o jogador vê o loop inteiro
    // numa linha: criar, entregar valendo mais, colher o próximo.
    const textoCriado = eraCriado ? ` ✨ ${receitaCriada.nome}! (vale ×${String(receitaCriada.mult).replace('.', ',')})` : '';
    const textoElemento = coletouElemento ? ` ✨ +1 ${c.pedido.emoji}` : '';
    const textoEspecial = eraEspecial ? ` 💗 ${morador.nome} agradece! (inclui +${ESPECIAIS.bonus} ⭐ de bônus!)` : '';
    // 🔗 Entrega em cadeia: o texto conta o bônus da cadeia; quando a
    // entrega do especial criou uma cadeia, o texto anuncia o vizinho
    // que também quer um sonho (o jogador decide se desvia para lá)
    const textoCadeia = eraCadeia ? ` 🔗 Entrega em cadeia! (inclui +${CADEIA.bonus} ⭐ de bônus!)` : '';
    const textoCadeiaNova = cadeiaCriada ? ` 🔗 ${(MORADORES[casas3d.indexOf(cadeiaCriada)] || {}).nome || 'Um vizinho'} também quer ${cadeiaCriada.pedido.nome}! (+${CADEIA.bonus} ⭐)` : '';
    const textoNevoeiro = eraNevoeiro ? ` 🌫️ Entrega no nevoeiro! (inclui +${EVENTOS.nevoeiro.bonus} ⭐ de bônus!)` : '';
    // 🏅 Título novo: a subida de título vai no texto da entrega, como
    // o Álbum — o jogador vê o título e o bônus na hora em que ganha
    const textoTitulo = rTitulo.subiu ? ` 🏅 Novo título: ${rTitulo.titulo.icone} ${rTitulo.titulo.nome}! +${rTitulo.bonus} ⭐` : '';
    // 📈 Nível novo: a subida de nível vai no texto da entrega, como o
    // título — o jogador vê o nível e o desbloqueio na hora em que ganha
    const textoNivel = textoSubidaNivel(rXp) + textoSubidaNivel(rXpHist) + textoNivelMissao;
    msg((eraDourado ? `★ SONHO DOURADO! +${ganho} ⭐ (vale o triplo!)`
      : eraRelampago ? `⚡ ENTREGA RELÂMPAGO! +${ganho} ⭐ (inclui +${RELAMPAGO.bonus} de bônus!)`
      : `Entrega certa! +${ganho} ⭐`) + textoCombo + textoAlbum + textoHistoria + textoLua + textoLapidado + textoPreparado + textoCriado + textoElemento + textoEspecial + textoCadeia + textoCadeiaNova + textoNevoeiro + textoTitulo + textoNivel + textoMissao);
    if (rAlbum.recompensa > 0 || rTitulo.subiu || rHist.recompensa > 0 || rXp.subiu || (rXpHist && rXpHist.subiu) || missoesConcluidasNoite.length > missAntes) Audio3.vitoria();
    atualizarHUD();
    // Desafio Diário: a entrega conta para o desafio do dia (entregas,
    // sonho dourado e combo). A mensagem de conclusão só aparece depois
    // do fim da noite/onda, para a tela seguinte não apagá-la.
    let rDesafio = Desafio.registrar(save, 'entregas', 1);
    if (eraDourado) rDesafio = Desafio.registrar(save, 'dourado', 1) || rDesafio;
    rDesafio = Desafio.registrar(save, 'combo', comboAtual) || rDesafio;
    if (pedidosRestantes <= 0) {
      if (modoInfinito) {
        // onda completa: bônus em moedas e nos pontos, e a próxima onda
        // vem mais difícil — a corrida só acaba com 0 vidas ou ao amanhecer
        const bonus = INFINITO.bonusOnda;
        // a onda que acabou era de lua cheia: conta nas estatísticas
        if (luaCheia) save.estatisticas.luasCheias++;
        moedasNoite += bonus; pontosInfinito += bonus; save.moedas += bonus; Save.save(save);
        rDesafio = Desafio.registrar(save, 'onda', 1) || rDesafio;
        novaOndaInfinita(ondaInfinita + 1, bonus);
      } else iniciarCelebracao(rDesafio); // 🌅 a noite não corta para o
        // resumo na hora: primeiro a festa na cena (amanhecer, gesto,
        // fanfarra) e só então fimDaNoite(true) mostra o resumo animado
    }
    // noite continua (ou nova onda): avisa a conclusão do desafio do dia
    if (rDesafio && rDesafio.concluiu && (modoInfinito || pedidosRestantes > 0)) avisarDesafioConcluido(rDesafio);
    // 📈 concluir o desafio do dia também rende XP (uma só vez — o
    // registrar só devolve concluiu na transição)
    if (rDesafio && rDesafio.concluiu) ganharXp(NIVEL.xp.desafio);
  }

  // 🔗 Entregas em cadeia: ao entregar um pedido especial, a casa
  // vizinha mais próxima sem pedido pendente também quer um sonho — o
  // morador "ouviu o sino" e pede também. O alvo é o vizinho de
  // verdade (a casa mais perto, em XZ): sem vizinho livre (Noite 4 no
  // começo, com as 8 casas ocupadas), não há cadeia — a fofoca não
  // acontece, sem aviso e sem punição. A cadeia nunca encadeia a
  // cadeia (uma casa com cadeia não ganha outra) e nunca é a casa que
  // acabou de entregar (a distância dela é zero, então ela seria
  // sempre a "mais próxima" — o vizinho tem que ser outro).
  // O sonho da cadeia é um que o jogador ainda carrega na mochila,
  // para a entrega poder acontecer na hora, sem voltar à Agência —
  // mas nunca o dourado nem o relâmpago: a cadeia não pode roubar o
  // triplo nem o bônus com cronômetro. Sem sonho elegível na mochila
  // (a entrega do especial era o último sonho), sorteia um tipo novo
  // — de preferência um que ninguém pediu ainda nesta noite, para a
  // cadeia não disputar um sonho com outra casa; se todos os tipos
  // já estiverem pedidos (Noite 4), vale qualquer tipo elegível. A
  // recarga na Agência carrega o tipo novo, como qualquer pedido.
  // Devolve a casa da cadeia (ou null, se não houve vizinho livre).
  function tentarCadeia(casaOrigem) {
    let alvo = null, melhorD = 1e9;
    for (const h of casas3d) {
      if (h === casaOrigem || h.cadeia) continue;
      if (h.pedido && !h.entregue) continue; // já tem um pedido esperando
      const d = Math.hypot(h.x - casaOrigem.x, h.z - casaOrigem.z);
      if (d < melhorD) { melhorD = d; alvo = h; }
    }
    if (!alvo) return null;
    const proibidos = new Set([douradoId, relampagoCasa ? relampagoCasa.pedido.id : null]);
    // Só tipos de verdade valem para a cadeia: a mochila pode carregar
    // um sonho criado (o curinga serve em qualquer pedido, mas não É
    // um tipo — sem este filtro, sortear o criado deixava o pedido da
    // cadeia sem tipo e o marcador quebrava ao ler sonho.id).
    const naMochila = mochila.filter(id => SONHOS.some(s => s.id === id) && !proibidos.has(id));
    let tipoId;
    if (naMochila.length) tipoId = naMochila[Math.floor(Math.random() * naMochila.length)];
    else {
      const pendentes = new Set(casas3d.filter(c => c.pedido && !c.entregue).map(c => c.pedido.id));
      const livres = SONHOS.filter(s => !proibidos.has(s.id) && !pendentes.has(s.id));
      const pool = livres.length ? livres : SONHOS.filter(s => !proibidos.has(s.id));
      tipoId = pool[Math.floor(Math.random() * pool.length)].id;
    }
    const tipo = SONHOS.find(s => s.id === tipoId);
    alvo.pedido = tipo;
    alvo.entregue = false;
    alvo.cadeia = true;
    alvo.dourado = false; alvo.relampago = false; alvo.especial = false;
    if (alvo.marcador) scene.remove(alvo.marcador);
    alvo.marcador = criarMarcador(alvo);
    Audio3.cadeia();
    atualizarHUD();
    return alvo;
  }

  function usarPo() {
    // 🌅 sem Pó durante a festa: os Comedores já estão parados e o
    // uso seria gasto à toa no instante da vitória.
    if (!jogando || pausado || celebrando || usosPo <= 0) return;
    usosPo--;
    congeladoAte = performance.now() + 3000;
    comedores3d.forEach(c => explosaoMagica(c.grupo.position.clone(), 0xa8d8ff, 16, 3.5));
    msg('Pó do Sono! Comedores congelados por 3s');
    atualizarHUD();
    // Desafio Diário: cada uso do Pó do Sono conta para o desafio do dia
    registrarDesafio('po', 1);
  }

  function pausar() {
    if (!jogando || pausado) return; pausado = true; $('tela-pausa').style.display = 'flex'; esconderVentoVisual(); Audio3.vento(0); Audio3.zerarAmbiente(); tocarSom('clique');
    // ☀️ no dia a pausa não tem noite para reiniciar: o botão some e
    // o subtítulo fala do dia, não da noite congelada (retomar restaura
    // o botão e desarmarPausa restaura o subtítulo).
    if (emDia) { $('btn-reiniciar-noite').style.display = 'none'; $('pausa-sub').textContent = 'O dia está te esperando — o sol não tem pressa.'; }
  }
  function retomar() { pausado = false; desarmarPausa(); $('btn-reiniciar-noite').style.display = ''; $('tela-pausa').style.display = 'none'; }

  // 🔔 Confirmar antes de sair da noite (Missão 02, Fase F, 2026-12-07):
  // MENU e REINICIAR na pausa abandonam a noite — o progresso da noite,
  // o bônus de +20 ⭐ por completar (e a corrida, na Infinita) se perdem,
  // e um toque acidental no botão logo abaixo do CONTINUAR custava tudo
  // isso sem aviso. O 1º toque só ARMA o botão: ele vira o botão de
  // perigo (vermelho, o único do jogo), repete o verbo ("SAIR MESMO?")
  // e o subtítulo diz o custo — as ⭐ ganhas ficam, porque cada ganho já
  // foi salvo na hora. O 2º toque executa. CONTINUAR desarma (retomar
  // desarma sempre) e armar um botão desarma o outro: só um pede
  // confirmação por vez. Nenhuma regra muda; o MENU do fim de noite não
  // pede confirmação — lá a noite já acabou e não há nada a perder.
  const PAUSA_SUB_PADRAO = 'A noite está te esperando — o tempo está congelado.';
  function desarmarPausa() {
    if (!pausaConfirmar) return;
    pausaConfirmar = null;
    const bMenu = $('btn-pausa-menu'), bRei = $('btn-reiniciar-noite');
    bMenu.textContent = '🏠 MENU'; bMenu.classList.remove('armado');
    bRei.textContent = 'REINICIAR A NOITE'; bRei.classList.remove('armado');
    $('pausa-sub').textContent = PAUSA_SUB_PADRAO;
  }
  function armarPausa(qual) {
    pausaConfirmar = qual;
    const outro = qual === 'menu' ? $('btn-reiniciar-noite') : $('btn-pausa-menu');
    outro.textContent = qual === 'menu' ? 'REINICIAR A NOITE' : '🏠 MENU';
    outro.classList.remove('armado');
    if (qual === 'menu') {
      const b = $('btn-pausa-menu');
      b.textContent = '⚠️ SAIR MESMO?'; b.classList.add('armado');
      $('pausa-sub').textContent = modoInfinito
        ? 'Sair termina a corrida — os pontos se perdem, mas as ⭐ ganhas ficam.'
        : 'Sair abandona a noite — as ⭐ ganhas ficam, mas a noite recomeça do zero e o bônus de +20 ⭐ se perde.';
    } else {
      const b = $('btn-reiniciar-noite');
      b.textContent = 'REINICIAR MESMO?'; b.classList.add('armado');
      $('pausa-sub').textContent = modoInfinito
        ? 'Reiniciar termina a corrida atual — os pontos se perdem, mas as ⭐ ganhas ficam.'
        : 'Reiniciar recomeça a noite do zero — as ⭐ ficam, mas o progresso e o bônus de +20 ⭐ se perdem.';
    }
  }

  // ================= MODO FOTO =================
  // Esconde toda a interface e congela o jogo para tirar print do bairro.
  // Sai com um toque na tela, tecla C ou Esc; o jogo volta de onde parou.
  function entrarModoFoto() {
    if (!jogando || pausado) return;
    modoFoto = true; pausado = true; // congela tempo, Comedores e voo
    esconderVentoVisual(); Audio3.vento(0); Audio3.zerarAmbiente(); // o vento some do print e cala
    $('hud').style.display = 'none';
    $('controles').style.display = 'none';
    $('dia-barra').style.display = 'none'; // ☀️ a barra do dia não aparece no print
    $('msg').style.display = 'none';
    $('dica-entregar').style.display = 'none';
    $('dica-voo').style.display = 'none'; // a dica de voo não aparece no print
    $('dica-guia').style.display = 'none'; // a guia de sistema também não
    const dica = $('dica-foto');
    dica.style.display = 'block'; dica.style.opacity = '1';
    clearTimeout(entrarModoFoto._t);
    // a dica some sozinha para não aparecer no print
    entrarModoFoto._t = setTimeout(() => { dica.style.opacity = '0'; }, 3500);
    tocarSom('clique');
  }
  function sairModoFoto() {
    if (!modoFoto) return;
    modoFoto = false; pausado = false;
    clearTimeout(entrarModoFoto._t);
    $('dica-foto').style.display = 'none';
    $('msg').style.display = '';
    $('hud').style.display = 'flex';
    $('controles').style.display = 'block';
    // ☀️ a barra do dia volta com o jogo, se ainda for dia — mas não no
    // meio do pôr-do-sol (o COMEÇAR A NOITE já foi tocado e a barra saiu)
    if (emDia && !entardecerAtivo) $('dia-barra').style.display = 'flex';
    // a dica de voo volta com o jogo, se o tutorial ainda estiver ativo
    if (tutorial.ativo) $('dica-voo').style.display = 'block';
    // a guia de sistema volta também, se ainda estiver no tempo dela
    if (guiaAtiva) $('dica-guia').style.display = 'block';
    tocarSom('clique');
  }
  // 🙈 o entregador não fica por trás do texto das telas: ao voltar ao
  // menu, a câmera fica atrás dele (onde a noite terminou) e o modelo
  // parado no centro da tela sobrepõe a linha de progresso e o topo do
  // cartão do Desafio do Dia (achado do 3º teste real, 2026-12-08) — e
  // no boot ele já nasce no quadro da câmera do menu, atrás do texto.
  // O menu e o resumo ficam com o bairro, a lua e as estrelas de fundo,
  // sem o personagem: esconder o grupo inteiro (modelo + asas + bolha,
  // tudo filho dele) e mostrar de novo só quando a noite começa — o
  // resumo de fim de noite usa o mesmo desenho. Nenhuma regra muda.
  function esconderJogador() { if (player) player.visible = false; }
  function mostrarJogador() { if (player) player.visible = true; }
  function voltarMenu() {
    retomar(); jogando = false;
    encerrarDiaVisual(); // ☀️ sair do dia para o menu restaura o céu da noite
    celebrando = false; // 🌅 sair para o menu no meio da festa cancela a festa
    resumoAnimando = false; // 🌅 e o resumo animado para junto
    modoInfinito = false; fimInfinito = false; // sair limpa o modo infinito
    esconderTutorial(); // a dica de voo não fica no menu
    esconderGuia(); // a guia de sistema não fica no menu
    esconderGuiaMochila(); // 🧳 nem a guia da mochila vazia
    esconderMsg(); // 🧹 o toast não fica no menu
    esconderEstrelaCadente(); // a estrela não fica no céu do menu
    esconderFragmentos(); // os fragmentos não ficam no céu do menu
    esconderCorrentes(); // as correntes não ficam no céu do menu
    esconderNevoas(); // as nuvens não ficam no céu do menu
    esconderAneis(); // os anéis não ficam no céu do menu
    esconderSegredos(); // os segredos não ficam no céu do menu
    esconderVagalume(); // o Pirilampo não fica no céu do menu
    esconderVagalumesBairro(); // os vaga-lumes não ficam no céu do menu
    esconderCoruja(); // 🦉 a coruja não fica no céu do menu
    esconderLuzSonho(); // 🔦 a luz do sonho não fica no céu do menu
    esconderReflexos(); // 💧 os reflexos não ficam na rua do menu
    resetarJanelasPerigo(); // 🪟 o bairro do menu está todo aceso
    resetarTrovao(); // ⚡ o menu não tem trovão: o clarão apaga e o relógio zera
    esconderMoradores(); // ninguém fica acenando na janela do menu
    esconderSilhuetasRotina(); // nem com a rotina na janela do menu
    resetarGesto(); // 🎉 o entregador volta ao repouso no menu
    resetarReacaoRoubo(); // 😖 e sem o susto do roubo
    esconderVentoVisual(); // o vento não fica no céu do menu
    esconderJogador(); // 🙈 o entregador não fica no menu
    acenderPostes(); // 💡 os postes voltam a acender no menu
    Audio3.vento(0); // o vento cala no menu (antes ficava no último ganho)
    Audio3.zerarAmbiente(); // os grilos e a coruja não ficam no menu
    limparRelampago(); // o relâmpago não fica no menu
    limparEspeciais(); // os pedidos especiais não ficam no menu
    limparCadeias(); // 🔗 as cadeias também não ficam no menu
    encerrarEvento('fim'); // o evento não fica no menu (a névoa abre de novo)
    luaCheia = false; aplicarLuaCheia(); // a lua volta ao normal no menu
    configurarChuva(0); Audio3.chuva(0);
    Audio3.zerarTensao(); // a batida da tensão não fica no menu
    Audio3.definirMusicaNoite(1, false); // 🎵 o menu volta ao tema de casa (Noite 1)
    ventoAtual = { x: 0, z: 0 };
    comedores3d.forEach(c => scene.remove(c.grupo));
    comedores3d = [];
    $('hud').style.display = 'none';
    $('controles').style.display = 'none';
    mostrar('tela-inicial');
    atualizarMenu();
  }

  // 🌅 Celebração da vitória da noite: a última entrega completa a
  // noite, mas o resumo não aparece na hora — o jogo segura a cena e
  // a noite termina com uma festa. O amanhecer sobe até o máximo (o
  // sol nasce sobre a festa), uma explosão dourada estoura ao redor
  // do jogador, o gesto grande e a festa do Pirilampo tocam juntos
  // (a entrega já tinha disparado os dois; aqui eles recomeçam no
  // nível grande) e a fanfarra abre a festa. Nada muda nas regras:
  // as moedas, as estrelas e o desbloqueio já foram contados antes
  // (o fimDaNoite só mostra). Toque na tela (ou Espaço/Enter) pula
  // a festa e vai direto ao resumo — a celebração nunca bloqueia.
  function iniciarCelebracao(rDesafio) {
    // 🎉 Grande Final: na Noite 4 a festa dura mais e tem fogos em
    // sequência — é o fim da campanha, não só de uma noite. Nas Noites
    // 1–3 tudo continua como era: 1 fogo, 2,2s, 1 fanfarra.
    celebracaoFinal = noiteAtual >= 4;
    celebracaoFogos = celebracaoFinal ? CELEBRACAO.fogosFinal : 1;
    celebracaoFogosEstourados = 0;
    const agora = performance.now();
    celebrando = true;
    celebrandoAte = agora + (celebracaoFinal ? CELEBRACAO.duracaoFinal : CELEBRACAO.duracao);
    celebracaoDesafio = rDesafio;
    $('controles').style.display = 'none'; // a festa não tem joystick
    $('dica-entregar').style.display = 'none'; // nem botão de entregar
    iniciarGesto(2); // o grande: braços mais altos, pulinho maior
    iniciarComemoracaoPirilampo(2); // o companheiro comemora junto
    dispararFogoCelebracao(agora); // o 1º fogo estoura na hora
    Audio3.vitoria(); // a fanfarra abre a festa, não o resumo
  }
  // 🎉 os fogos da festa: um por vez, em desvios espalhados ao redor do
  // jogador; no último fogo do Grande Final a fanfarra toca de novo
  // (o "bis"). O relógio é performance.now(), o mesmo da festa — a
  // pausa congela os fogos junto com ela, porque o bloco só roda com
  // !pausado (ver atualizarCelebracao).
  function dispararFogoCelebracao(agora) {
    if (celebracaoFogos <= 0) return;
    const d = CELEBRACAO.fogosDesvios[celebracaoFogosEstourados % CELEBRACAO.fogosDesvios.length] || [0, 1, 0];
    explosaoMagica(player.position.clone().add(new THREE.Vector3(d[0], d[1], d[2])), 0xffd700, CELEBRACAO.explosaoQtd, 6);
    celebracaoFogos--;
    celebracaoFogosEstourados++;
    if (celebracaoFogos === 0 && celebracaoFinal) Audio3.vitoria(); // bis no último fogo
    celebracaoProximoFogo = agora + CELEBRACAO.fogosIntervalo;
  }
  function encerrarCelebracao() {
    if (!celebrando) return;
    celebrando = false;
    fimDaNoite(true, celebracaoDesafio);
  }
  function atualizarCelebracao(dt, agora) {
    // a festa anda e o resto do jogo está parado: o voo, os Comedores,
    // o cronômetro e os sistemas da noite não rodam aqui (o ramo do
    // jogando está desligado enquanto celebrando) — só o personagem,
    // o Pirilampo, os moradores, a coruja e o jardim continuam, e o
    // sol nasce sobre eles. O relógio é performance.now(): a pausa e
    // o modo foto congelam a festa (o bloco só roda com !pausado).
    atualizarGesto(dt);
    atualizarReacaoRoubo(dt);
    atualizarVagalume(dt, agora);
    atualizarCoruja(dt, agora);
    atualizarMorador(dt, agora);
    atualizarHistoriasJardim(dt, agora);
    atualizarVagalumesBairro(dt, agora);
    // o sol nasce sobre a festa: a alvorada sobe do nível da noite
    // até 1 ao longo da festa (o loop já não mexe no céu aqui) — no
    // Grande Final ela sobe devagar, no ritmo dos 4,5s da festa.
    kCeuAtual = Math.min(1, kCeuAtual + dt / ((celebracaoFinal ? CELEBRACAO.duracaoFinal : CELEBRACAO.duracao) / 1000));
    atualizarCeu(kCeuAtual);
    luzAmb.intensity = VISUAL.luzAmbiente + kCeuAtual * 0.45 + trovaoNivel * TROVAO.luzExtra;
    // 🎉 Grande Final: os fogos seguintes estouram no ritmo da festa
    if (celebracaoFogos > 0 && agora >= celebracaoProximoFogo) dispararFogoCelebracao(agora);
    if (agora >= celebrandoAte) encerrarCelebracao();
  }

  // 🌅 Resumo animado do fim de noite: o resumo não aparece pronto —
  // as estrelas estalam uma a uma (cada uma com a sua nota), o total
  // de ⭐ conta de 0 até o valor com ease-out e o detalhe entra por
  // último. A contagem é só apresentação: o valor real já está no
  // save (o ticker persegue o alvo e pousa exato nele, sem arredondar
  // para baixo). O relógio é rAF próprio, fora do loop do jogo — o
  // resumo anima mesmo com jogando=false. Toque na tela pula para o
  // estado final na hora (a regra do Score Ticker: nunca bloquear a
  // progressão enquanto o número rola).
  function duracaoContagemResumo(moedas) {
    return Math.min(CELEBRACAO.contagemMax, CELEBRACAO.contagemBase + moedas * CELEBRACAO.contagemPorMoeda);
  }
  function mostrarResumoAnimado(est, moedas, detalhe) {
    resumoEstrelasTotal = est; resumoMoedasAlvo = moedas;
    const el = $('fim-estrelas');
    el.innerHTML = '';
    for (let i = 0; i < 3; i++) {
      const s = document.createElement('span');
      s.className = 'fim-estrela' + (i < est ? ' cheia' : '');
      s.textContent = i < est ? '★' : '☆';
      s.style.animationDelay = (i * CELEBRACAO.estrelasIntervalo) + 'ms';
      el.appendChild(s);
    }
    $('fim-moedas').textContent = '+0 ⭐';
    const det = $('fim-detalhe');
    det.textContent = detalhe;
    det.style.animation = 'fim-detalhe-entra .5s ease-out both';
    det.style.animationDelay = (3 * CELEBRACAO.estrelasIntervalo + duracaoContagemResumo(moedas)) + 'ms';
    resumoAnimando = true; resumoInicio = performance.now(); resumoEstrelasTocadas = 0;
    requestAnimationFrame(animarResumoPasso);
  }
  function animarResumoPasso() {
    if (!resumoAnimando) return;
    const dec = performance.now() - resumoInicio;
    // cada estrela toca a sua nota ao estalar (só as cheias cantam)
    const n = Math.min(3, Math.floor(dec / CELEBRACAO.estrelasIntervalo) + 1);
    while (resumoEstrelasTocadas < n) {
      if (resumoEstrelasTocadas < resumoEstrelasTotal) Audio3.estrela(resumoEstrelasTocadas);
      resumoEstrelasTocadas++;
    }
    // contagem com ease-out: começa rápido e pousa legível no alvo
    const dur = duracaoContagemResumo(resumoMoedasAlvo);
    const p = Math.min(1, dec / dur);
    const ease = 1 - (1 - p) * (1 - p);
    const valor = p >= 1 ? resumoMoedasAlvo : Math.floor(ease * resumoMoedasAlvo);
    $('fim-moedas').textContent = `+${valor} ⭐`;
    if (dec < Math.max(3 * CELEBRACAO.estrelasIntervalo, dur)) requestAnimationFrame(animarResumoPasso);
    else { resumoAnimando = false; $('fim-moedas').textContent = `+${resumoMoedasAlvo} ⭐`; }
  }
  // pulo do resumo: estado final exato, sem tocar as notas que faltam
  // (pular não pode virar uma rajada de notas) — só o visual final.
  function finalizarResumo() {
    if (!resumoAnimando) return;
    resumoAnimando = false;
    resumoEstrelasTocadas = 3;
    $('fim-moedas').textContent = `+${resumoMoedasAlvo} ⭐`;
  }
  // limpa o resumo animado (derrota, fim da corrida infinita e noite
  // nova): as estrelas e o total são só da vitória da campanha.
  function limparResumoAnimado() {
    resumoAnimando = false;
    $('fim-estrelas').innerHTML = '';
    $('fim-moedas').textContent = '';
    const det = $('fim-detalhe');
    det.style.animation = '';
    det.style.animationDelay = '';
  }

  function fimDaNoite(venceu, rDesafio) {
    if (!jogando) return;
    jogando = false;
    celebrando = false; // a festa acabou (ou nunca começou, na derrota)
    limparResumoAnimado(); // o resumo animado é só da vitória da campanha
    // Oficina de Sonhos: as entregas por tipo desta noite viram a base
    // para lapidar — só dá para lapidar um tipo entregue 2+ vezes
    Oficina.garantir(save).ultimaNoite = Object.assign({}, entregasTipoNoite);
    // 🌅 Preparação da manhã: o preparado era desta noite — expira
    // com ela (a próxima noite precisa de um dia novo para preparar).
    save.preparadoDia = null;
    esconderTutorial(); // a noite acabou: a dica de voo some junto
    esconderGuia(); // a noite acabou: a guia de sistema some junto
    esconderEstrelaCadente(); // a noite acabou: a estrela sai do céu
    esconderFragmentos(); // a noite acabou: os fragmentos saem do céu
    esconderCorrentes(); // a noite acabou: as correntes saem do céu
    esconderNevoas(); // a noite acabou: as nuvens saem do céu
    esconderAneis(); // a noite acabou: os anéis saem do céu
    esconderSegredos(); // a noite acabou: os segredos saem do céu
    esconderVagalume(); // a noite acabou: o Pirilampo volta para a Agência
    esconderVagalumesBairro(); // a noite acabou: os vaga-lumes voltam a dormir
    esconderCoruja(); // a noite acabou: a coruja volta a dormir
    esconderLuzSonho(); // a noite acabou: a luz do sonho apaga com ela
    esconderReflexos(); // a noite acabou: a rua seca, sem reflexo
    resetarJanelasPerigo(); // a noite acabou: o bairro volta a acender
    resetarTrovao(); // ⚡ a noite acabou: o clarão apaga e o relógio zera
    esconderMoradores(); // a noite acabou: ninguém fica na janela
    esconderSilhuetasRotina(); // a rotina também acaba com a noite
    resetarGesto(); // 🎉 a noite acabou: o entregador volta ao repouso
    resetarReacaoRoubo(); // 😖 a noite acabou: o susto some junto
    esconderVentoVisual(); // a noite acabou: o vento some com ela
    esconderJogador(); // 🙈 o entregador não fica por trás do texto do resumo
    acenderPostes(); // 💡 a noite acabou: os postes voltam a acender
    limparRelampago(); // a noite acabou: o relâmpago expira junto
    limparEspeciais(); // a noite acabou: os pedidos especiais expiram junto
    limparCadeias(); // 🔗 a noite acabou: as cadeias expiram junto
    encerrarEvento('fim'); // a noite acabou: o evento termina sem bônus de fuga
    Audio3.vento(0);
    Audio3.chuva(0);
    Audio3.zerarTensao(); // a noite acabou: a batida da tensão some junto
    Audio3.zerarAmbiente(); // os grilos e a coruja calam com a noite
    $('controles').style.display = 'none';
    $('dica-entregar').style.display = 'none';
    esconderGuiaMochila(); // 🧳 a noite acabou: a guia da mochila não fica no resumo
    $('btn-fim-menu').style.display = 'none'; // o botão MENU só aparece no fim da corrida infinita
    $('btn-fim-dia').style.display = 'none'; // ☀️ o botão do dia só aparece na vitória da campanha (Noites 1–3)
    if (venceu) {
      save.moedas += 20; moedasNoite += 20;
      const frac = tempoRestante / cfg.tempo;
      const est = frac > 0.4 ? 3 : frac > 0.2 ? 2 : 1;
      save.estrelasTotal += est;
      save.estatisticas.noites++; // noite completa conta nas estatísticas
      if (luaCheia) save.estatisticas.luasCheias++; // noite de lua cheia completa conta também
      save.noite = noiteAtual + 1;
      // completar a Noite 4 desbloqueia a Noite Infinita (modo sem fim)
      let textoDesbloqueio = '';
      if (noiteAtual >= 4 && !save.infinitoDesbloqueado) {
        save.infinitoDesbloqueado = true;
        textoDesbloqueio = ' 🌙 Noite Infinita desbloqueada no menu!';
      }
      // Desafio Diário: o bônus de 20 ⭐ pode completar o desafio de
      // moedas, e a noite sem nenhum roubo conta para o desafio de noite
      // limpa; um desafio concluído nesta última entrega também entra aqui
      // (a mensagem de fim de noite fica por cima do aviso, então o texto
      // vai no detalhe em vez do balão).
      let textoDesafio = '';
      const rBonus = Desafio.registrar(save, 'checagem', 0);
      if (rBonus && rBonus.concluiu) { textoDesafio = ` 🎉 Desafio do dia concluído! +${rBonus.recompensa} ⭐`; ganharXp(NIVEL.xp.desafio); }
      if (roubosNaNoite === 0) {
        const r = Desafio.registrar(save, 'noiteLimpa', 1);
        if (r && r.concluiu && !textoDesafio) { textoDesafio = ` 🎉 Desafio do dia concluído! +${r.recompensa} ⭐`; ganharXp(NIVEL.xp.desafio); }
      }
      if (rDesafio && rDesafio.concluiu && !textoDesafio) textoDesafio = ` 🎉 Desafio do dia concluído! +${rDesafio.recompensa} ⭐`;
      // 🎯 Missões: a noite sem nenhum roubo conta para a missão de
      // noites limpas, e o rasante da noite fecha aqui — o resto da
      // parcial que não chegou a pagar (menos de 2s) também vale. Sem
      // aviso na linha: o resumo abaixo anuncia as missões concluídas.
      if (roubosNaNoite === 0) registrarMissao('noiteLimpa', 1, false);
      registrarMissao('rasante', rasantesNoite * 2 + Math.floor(rasanteMs / 1000), false);
      // estrelas cadentes coletadas nesta noite entram no resumo
      const textoEstrela = estrelasCadentes > 0 ? ` · 🌠 ${estrelasCadentes} estrela${estrelasCadentes > 1 ? 's' : ''} cadente${estrelasCadentes > 1 ? 's' : ''}` : '';
      // fragmentos de sonho coletados nesta noite entram no resumo
      const textoFragmento = fragmentosNoite > 0 ? ` · ✨ ${fragmentosNoite} fragmento${fragmentosNoite > 1 ? 's' : ''} de sonho` : '';
      // correntes de sonho aproveitadas nesta noite entram no resumo
      const textoCorrente = correntesNoite > 0 ? ` · 🌬️ ${correntesNoite} corrente${correntesNoite > 1 ? 's' : ''} de sonho` : '';
      // voos rasantes pagos nesta noite entram no resumo (com os ⭐ do teto)
      const textoRasante = rasantesNoite > 0 ? ` · 🛫 ${rasantesNoite} rasante${rasantesNoite > 1 ? 's' : ''} (+${rasanteGanhosNoite} ⭐)` : '';
      // fugas na névoa nesta noite entram no resumo
      const textoNuvem = nuvensNoite > 0 ? ` · ☁️ ${nuvensNoite} fuga${nuvensNoite > 1 ? 's' : ''} na névoa` : '';
      // anéis de sonho atravessados nesta noite entram no resumo
      const textoAnel = aneisNoite > 0 ? ` · 💍 ${aneisNoite} anel${aneisNoite > 1 ? 'is' : ''} de sonho` : '';
      // pedidos especiais entregues nesta noite entram no resumo
      const textoEspecial = especiaisNoite > 0 ? ` · 💗 ${especiaisNoite} pedido${especiaisNoite > 1 ? 's' : ''} especial${especiaisNoite > 1 ? 'is' : ''} (+${especiaisBonusNoite} ⭐)` : '';
      // 🔗 entregas em cadeia nesta noite entram no resumo
      const textoCadeia = cadeiasNoite > 0 ? ` · 🔗 ${cadeiasNoite} entrega${cadeiasNoite > 1 ? 's' : ''} em cadeia (+${cadeiasBonusNoite} ⭐)` : '';
      // segredos do bairro encontrados nesta noite entram no resumo
      const textoSegredo = segredosNoite > 0 ? ` · 🔍 ${segredosNoite} segredo${segredosNoite > 1 ? 's' : ''} do bairro` : '';
      // moradores que acenaram na janela nesta noite entram no resumo
      const textoAceno = acenosNoite > 0 ? ` · 👋 ${acenosNoite} aceno${acenosNoite > 1 ? 's' : ''} na janela` : '';
      // postes reacendidos nesta noite entram no resumo
      const textoPoste = postesNoite > 0 ? ` · 💡 ${postesNoite} poste${postesNoite > 1 ? 's' : ''} reacendido${postesNoite > 1 ? 's' : ''}` : '';
      // noite de lua cheia entra no resumo
      const textoLua = luaCheia ? ' · 🌕 Lua Cheia' : '';
      // evento noturno desta noite entra no resumo (só houve evento se
      // a noite sorteou um — a Noite 1 nunca tem)
      const textoEvento = !eventoSorteado ? '' : eventoSorteado === 'chuva'
        ? ` · 🌠 Chuva de Estrelas: ${chuvaColetadas} pega${chuvaColetadas !== 1 ? 's' : ''} (+${chuvaGanhas} ⭐)`
        : eventoSorteado === 'alfa'
          ? (alfaBonus > 0 ? ` · 👹 Comedor Alfa: escapou! +${alfaBonus} ⭐` : ` · 👹 Comedor Alfa${alfaRoubou ? ' roubou um sonho' : ''}`)
          : eventoSorteado === 'meteoros'
            ? ` · ☄️ Chuva de Meteoros: ${meteorosColetados} pego${meteorosColetados !== 1 ? 's' : ''} (+${meteorosGanhos} ⭐)`
            : eventoSorteado === 'luaVermelha'
              ? ` · 🌕 Lua Vermelha: ${luaVermelhaEntregas} entrega${luaVermelhaEntregas !== 1 ? 's' : ''} (+${luaVermelhaBonus} ⭐)`
              : eventoSorteado === 'semLua'
                ? ` · 🌑 Noite sem Lua: ${semLuaSegredos} segredo${semLuaSegredos !== 1 ? 's' : ''} (+${semLuaBonus} ⭐)`
              : ` · 🌫️ Nevoeiro: ${nevoeiroEntregas} entrega${nevoeiroEntregas !== 1 ? 's' : ''} (+${nevoeiroBonus} ⭐)`;
      // 🏅 título novo nesta noite entra no resumo (só houve subida se
      // uma entrega cruzou o marco durante a noite)
      const textoTitulo = tituloSubiuNoite ? ` · 🏅 Novo título: ${tituloSubiuNoite.icone} ${tituloSubiuNoite.nome}!` : '';
      // 📈 XP da noite entra no resumo (quanto ganhou e as subidas de
      // nível com os desbloqueios que elas destravaram)
      const textoXp = xpNoite > 0 ? ` · 📈 +${xpNoite} XP` : '';
      const textoNivel = niveisSubidosNoite.length > 0
        ? ' · 🌟 ' + niveisSubidosNoite.map(s => `Nível ${s.nivel}` + (s.desbloqueios.length ? ` (${s.desbloqueios.map(d => d.icone + ' ' + d.nome).join(', ')})` : '')).join(' · 🌟 ')
        : '';
      // 👹 investidas do Alfa desviadas nesta noite entram no resumo
      const textoInvestida = investidasNoite > 0 ? ` · 👹 ${investidasNoite} investida${investidasNoite > 1 ? 's' : ''} desviada${investidasNoite > 1 ? 's' : ''}` : '';
      // 🔥 o combo da noite entra no resumo (melhor sequência e ⭐ pagos por ela)
      const textoCombo = comboBonusNoite > 0 ? ` · 🔥 combo x${melhorComboNoite} (+${comboBonusNoite} ⭐)` : '';
      // 🌅 o sonho preparado entra no resumo (quantos ⭐ o +25% pagou a mais)
      const textoPreparado = preparadoBonusNoite > 0 ? ` · ★ Sonho preparado (+${preparadoBonusNoite} ⭐)` : '';
      // 🎯 Missões concluídas nesta noite entram no resumo (cada uma
      // com a recompensa — o aviso na linha já passou, ou nem houve,
      // quando a missão fechou na última entrega)
      const textoMissao = missoesConcluidasNoite.length > 0
        ? ' · 🎯 ' + missoesConcluidasNoite.map(m => `Missão concluída: ${m.texto} (+${m.estrelas} ⭐ · +${m.xp} XP)`).join(' · 🎯 ')
        : '';
      Save.save(save);
      // 🌅 a fanfarra já tocou no início da festa (iniciarCelebracao) —
      // aqui só aparece o resumo animado: as estrelas estalam uma a
      // uma, o total conta de 0 até o valor e o detalhe entra por último.
      // O total já inclui o bônus de 20 ⭐ (ele fica explicado na 1ª
      // linha do detalhe); as estrelas saíram do texto e ganharam a
      // linha própria (#fim-estrelas).
      $('fim-titulo').textContent = noiteAtual >= 4 ? '🌟 Campanha completa!' : `Noite ${noiteAtual} completa!`;
      mostrarResumoAnimado(est, moedasNoite, `${entregasFeitas} entregas · +20 ⭐ de bônus por completar a noite${textoCombo}${textoPreparado}${textoEstrela}${textoFragmento}${textoCorrente}${textoRasante}${textoNuvem}${textoAnel}${textoEspecial}${textoCadeia}${textoSegredo}${textoAceno}${textoPoste}${textoLua}${textoEvento}${textoInvestida}${textoTitulo}${textoXp}${textoNivel}${textoDesbloqueio}${textoDesafio}${textoMissao}`);
      $('btn-fim-acao').textContent = noiteAtual >= 4 ? 'VER FIM DO JOGO' : 'IR PARA A LOJA';
      // ☀️ O dia nasce aqui: só na vitória da campanha e só antes da
      // última noite — depois da Noite 4 o fluxo é o fim do jogo (o
      // dia é o respiro entre as noites, não depois do fim). Na derrota
      // não há dia: a noite não foi completa.
      $('btn-fim-dia').style.display = noiteAtual < 4 ? 'block' : 'none';
    } else {
      Save.save(save);
      Audio3.derrota();
      $('fim-titulo').textContent = 'O sol nasceu...';
      // 🌅 com 0 entregas, as ⭐ da noite vieram de outras fontes
      // (rasante, fragmentos, anéis...) — "das entregas feitas" mente
      // (primeiro teste real no navegador, 2026-12-07: 0/3 entregas e
      // o resumo dizia "manteve as 2 ⭐ das entregas feitas").
      // 🌅 concordância (4º teste real, 2026-12-08): "Você manteve as 1 ⭐"
      // e "as 0 ⭐" estão errados — o artigo "as" só vale com 2+ ⭐; e
      // "Faltaram 1 entregas" erra igual quando só falta uma. Sem artigo
      // com 0/1, "Faltou 1 entrega" no singular. A vitória nunca tem 1
      // entrega (a Noite 1 já tem 3), então só a derrota precisa disto.
      const artMoedas = moedasNoite >= 2 ? 'as ' : '';
      const faltamTxt = pedidosRestantes === 1 ? 'Faltou 1 entrega' : `Faltaram ${pedidosRestantes} entregas`;
      $('fim-detalhe').textContent = `${faltamTxt}. Você manteve ${artMoedas}${moedasNoite} ⭐ ${entregasFeitas > 0 ? 'das entregas feitas' : 'da noite'}. Tente de novo!`;
      $('btn-fim-acao').textContent = 'TENTAR DE NOVO';
    }
    mostrar('tela-fim-noite');
  }

  // Fim da corrida da Noite Infinita: salva o recorde (se for novo) e
  // mostra o resumo. motivo = 'tempo' (o sol nasceu no meio de uma onda)
  // ou 'roubo' (as 3 vidas acabaram).
  function fimDaNoiteInfinito(motivo) {
    if (!jogando) return;
    jogando = false;
    fimInfinito = true;
    limparResumoAnimado(); // 🌅 o fim da corrida não tem estrelas nem
    // contagem — o resumo animado é só da vitória da campanha
    // Oficina de Sonhos: as entregas por tipo da última onda viram a
    // base para lapidar, como no fim de uma noite normal
    Oficina.garantir(save).ultimaNoite = Object.assign({}, entregasTipoNoite);
    esconderTutorial(); // a corrida acabou: a dica de voo some junto
    esconderGuia(); // a corrida acabou: a guia de sistema some junto
    esconderEstrelaCadente(); // a corrida acabou: a estrela sai do céu
    esconderFragmentos(); // a corrida acabou: os fragmentos saem do céu
    esconderCorrentes(); // a corrida acabou: as correntes saem do céu
    esconderNevoas(); // a corrida acabou: as nuvens saem do céu
    esconderAneis(); // a corrida acabou: os anéis saem do céu
    esconderSegredos(); // a corrida acabou: os segredos saem do céu
    esconderVagalume(); // a corrida acabou: o Pirilampo volta para a Agência
    esconderVagalumesBairro(); // a corrida acabou: os vaga-lumes voltam a dormir
    esconderCoruja(); // a corrida acabou: a coruja volta a dormir
    esconderLuzSonho(); // a corrida acabou: a luz do sonho apaga com ela
    esconderReflexos(); // a corrida acabou: a rua seca, sem reflexo
    resetarJanelasPerigo(); // a corrida acabou: o bairro volta a acender
    resetarTrovao(); // ⚡ a corrida acabou: o clarão apaga e o relógio zera
    esconderMoradores(); // a corrida acabou: ninguém fica na janela
    esconderSilhuetasRotina(); // a rotina também acaba com a corrida
    resetarGesto(); // 🎉 a corrida acabou: o entregador volta ao repouso
    resetarReacaoRoubo(); // 😖 a corrida acabou: o susto some junto
    esconderVentoVisual(); // a corrida acabou: o vento some com ela
    esconderJogador(); // 🙈 o entregador não fica por trás do texto do resumo
    acenderPostes(); // 💡 a corrida acabou: os postes voltam a acender
    limparRelampago(); // a corrida acabou: o relâmpago expira junto
    limparEspeciais(); // a corrida acabou: os pedidos especiais expiram junto
    limparCadeias(); // 🔗 a corrida acabou: as cadeias expiram junto
    encerrarEvento('fim'); // a corrida acabou: o evento termina sem bônus de fuga
    Audio3.vento(0);
    Audio3.chuva(0);
    Audio3.zerarTensao(); // a corrida acabou: a batida da tensão some junto
    Audio3.zerarAmbiente(); // os grilos e a coruja calam com a corrida
    $('controles').style.display = 'none';
    $('dica-entregar').style.display = 'none';
    esconderGuiaMochila(); // 🧳 a corrida acabou: a guia da mochila não fica no resumo
    const recorde = pontosInfinito > save.estatisticas.melhorInfinito;
    if (recorde) { save.estatisticas.melhorInfinito = pontosInfinito; Save.save(save); }
    // 🎯 Missões: o rasante da corrida fecha aqui (a parcial que não
    // chegou a pagar também vale) — sem aviso na linha, o resumo
    // abaixo anuncia as missões concluídas
    registrarMissao('rasante', rasantesNoite * 2 + Math.floor(rasanteMs / 1000), false);
    Audio3.derrota();
    $('fim-titulo').textContent = motivo === 'tempo'
      ? 'O sol nasceu na Noite Infinita...'
      : 'Os Comedores te pegaram 3 vezes...';
    const textoEstrelaInf = estrelasCadentes > 0 ? ` · 🌠 ${estrelasCadentes}` : '';
    const textoFragmentoInf = fragmentosNoite > 0 ? ` · ✨ ${fragmentosNoite}` : '';
    const textoCorrenteInf = correntesNoite > 0 ? ` · 🌬️ ${correntesNoite}` : '';
    const textoRasanteInf = rasantesNoite > 0 ? ` · 🛫 ${rasantesNoite}` : '';
    const textoNuvemInf = nuvensNoite > 0 ? ` · ☁️ ${nuvensNoite}` : '';
    const textoAnelInf = aneisNoite > 0 ? ` · 💍 ${aneisNoite}` : '';
    const textoEspecialInf = especiaisNoite > 0 ? ` · 💗 ${especiaisNoite} (+${especiaisBonusNoite} ⭐)` : '';
    const textoCadeiaInf = cadeiasNoite > 0 ? ` · 🔗 ${cadeiasNoite} (+${cadeiasBonusNoite} ⭐)` : '';
    const textoSegredoInf = segredosNoite > 0 ? ` · 🔍 ${segredosNoite}` : '';
    const textoAcenoInf = acenosNoite > 0 ? ` · 👋 ${acenosNoite}` : '';
    const textoPosteInf = postesNoite > 0 ? ` · 💡 ${postesNoite}` : '';
    const textoLuaInf = luaCheia ? ' · 🌕 Lua Cheia' : '';
    // evento noturno da onda entra no resumo da corrida
    const textoEventoInf = !eventoSorteado ? '' : eventoSorteado === 'chuva'
      ? ` · 🌠 ${chuvaColetadas} (+${chuvaGanhas} ⭐)`
      : eventoSorteado === 'alfa'
        ? (alfaBonus > 0 ? ` · 👹 Alfa escapou! +${alfaBonus} ⭐` : ` · 👹 Alfa${alfaRoubou ? ' roubou' : ''}`)
        : eventoSorteado === 'meteoros'
          ? ` · ☄️ ${meteorosColetados} (+${meteorosGanhos} ⭐)`
          : eventoSorteado === 'luaVermelha'
            ? ` · 🌕 ${luaVermelhaEntregas} (+${luaVermelhaBonus} ⭐)`
            : eventoSorteado === 'semLua'
              ? ` · 🌑 ${semLuaSegredos} (+${semLuaBonus} ⭐)`
            : ` · 🌫️ ${nevoeiroEntregas} (+${nevoeiroBonus} ⭐)`;
    // 🏅 título novo nesta corrida entra no resumo (como no fim de noite)
    const textoTituloInf = tituloSubiuNoite ? ` · 🏅 ${tituloSubiuNoite.icone} ${tituloSubiuNoite.nome}` : '';
    // 📈 XP da corrida entra no resumo (como no fim de noite)
    const textoXpInf = xpNoite > 0 ? ` · 📈 +${xpNoite} XP` : '';
    const textoNivelInf = niveisSubidosNoite.length > 0
      ? ' · 🌟 ' + niveisSubidosNoite.map(s => `Nível ${s.nivel}` + (s.desbloqueios.length ? ` (${s.desbloqueios.map(d => d.icone + ' ' + d.nome).join(', ')})` : '')).join(' · 🌟 ')
      : '';
    // 👹 investidas do Alfa desviadas nesta corrida entram no resumo
    const textoInvestidaInf = investidasNoite > 0 ? ` · 👹 ${investidasNoite}` : '';
    // 🔥 o combo da onda entra no resumo (melhor sequência e ⭐ pagos por ela)
    const textoComboInf = comboBonusNoite > 0 ? ` · 🔥 combo x${melhorComboNoite} (+${comboBonusNoite} ⭐)` : '';
    // 🎯 Missões concluídas nesta corrida entram no resumo (como no fim de noite)
    const textoMissaoInf = missoesConcluidasNoite.length > 0
      ? ' · 🎯 ' + missoesConcluidasNoite.map(m => `Missão concluída: ${m.texto} (+${m.estrelas} ⭐ · +${m.xp} XP)`).join(' · 🎯 ')
      : '';
    $('fim-detalhe').textContent = `Onda ${ondaInfinita} · ${entregasInfinito} entregas · ${pontosInfinito} ⭐ na corrida${textoEstrelaInf}${textoFragmentoInf}${textoCorrenteInf}${textoRasanteInf}${textoNuvemInf}${textoAnelInf}${textoEspecialInf}${textoCadeiaInf}${textoComboInf}${textoSegredoInf}${textoAcenoInf}${textoPosteInf}${textoLuaInf}${textoEventoInf}${textoInvestidaInf}${textoTituloInf}${textoXpInf}${textoNivelInf}${textoMissaoInf}`
      + (recorde ? ' — NOVO RECORDE! 🌙' : ` · recorde: ${save.estatisticas.melhorInfinito} ⭐`);
    $('btn-fim-acao').textContent = '🌙 DE NOVO';
    $('btn-fim-dia').style.display = 'none'; // ☀️ o fim da corrida não tem dia (a Infinita não é campanha)
    $('btn-fim-menu').style.display = 'block';
    mostrar('tela-fim-noite');
  }

  function acaoFimNoite() {
    // fim de corrida infinita: o botão de ação recomeça a corrida
    if (fimInfinito) { iniciarInfinito(); return; }
    if (save.noite > 4) {
      $('fim-jogo-detalhe').textContent = `Você completou as 4 noites! Total: ${save.estrelasTotal} ★ e ${save.moedas} ⭐ no bolso.`;
      $('hud').style.display = 'none';
      $('btn-fim-jogo-infinito').style.display = save.infinitoDesbloqueado ? 'block' : 'none';
      mostrar('tela-fim-jogo');
    } else if (pedidosRestantes > 0 && tempoRestante <= 0) {
      novaNoite(noiteAtual);
    } else {
      // 🏠 o botão da Loja volta a ser "COMEÇAR A NOITE" — o Painel da
      // Agência o troca para "VOLTAR AO MENU" quando abre a Loja por lá
      $('btn-loja-continuar').textContent = 'COMEÇAR A NOITE';
      mostrar('tela-loja');
      Loja.abrir(save, () => novaNoite(save.noite));
    }
  }

  // ================= ☀️ O DIA (Evolução Definitiva, Fase 1 — fatia 1) =================
  // Depois de completar uma noite da campanha (Noites 1–3), o resumo
  // oferece "☀️ VER O DIA": o bairro amanhece e o jogador voa livre,
  // sem Comedores, sem pedidos, sem relógio e sem eventos — até tocar
  // em "🌙 COMEÇAR A NOITE" (que começa a próxima noite) ou "🏠 MENU".
  // O dia é curto e opcional por desenho (a regra de segurança da Fase
  // 1): pular é só não tocar no botão, e o fluxo da noite não muda —
  // o resumo, a loja, o menu e o JOGAR funcionam exatamente como
  // antes. O conteúdo do dia (investigar moradores, coletar materiais,
  // preparar sonhos) é das Fases 2–3 e não entra nesta fatia: aqui o dia
  // existe, se vê e se voa. O estado do dia vive na flag emDia: o loop
  // continua rodando o voo e a câmera (o jogador voa de verdade), mas
  // os sistemas da noite (cronômetro, Comedores, entregas, eventos,
  // recompensas) são pulados com guardas !emDia — o dia não inventa
  // regra nova, só desliga a noite por um tempo.
  // ☁️🐦 Céu do dia com vida (Fase 5, fatia 2, 2026-12-08): as duas
  // metades do céu da manhã. aplicarNuvensDia pinta o material ÚNICO
  // das 9 nuvens decorativas com a cor e a opacidade da fase (branco
  // quente e opaco de dia, azul-pálido translúcido à noite — 0 meshes
  // novas, 0 texturas novas: o mesmo material muda de roupa).
  // criarPassarosDia constrói o bando (sprites, sem mesh): o líder
  // guarda a travessia e cada ave o seu desvio da formação. mostrar/
  // esconderPassarosDia são o interruptor do dia. atualizarPassarosDia
  // é o voo: o líder avança, as aves seguem com o balanço, as asas
  // batem trocando a textura e o fade das bordas apaga o bando antes
  // do teleporte — o jogador nunca vê um pássaro sumir no meio do céu.
  // Ao cruzar o limite, o bando recomeça do outro lado com altura,
  // profundidade e velocidade novas sorteadas (a travessia seguinte
  // nunca é igual à anterior). Congela na pausa e no modo foto (vive
  // no ramo do jogo, ao lado do atualizarDia) e some no menu e no fim
  // de noite (só existe com emDia).
  function aplicarNuvensDia() {
    if (!matNuvem) return;
    const n = emDia ? DIA.nuvens.dia : DIA.nuvens.noite;
    matNuvem.color.setHex(n.cor);
    matNuvem.opacity = n.opacidade;
  }
  function criarPassarosDia() {
    passarosDiaTexCima = criarTexturaPassaro(true);
    passarosDiaTexBaixo = criarTexturaPassaro(false);
    passarosDia = [];
    for (let i = 0; i < DIA.passaros.quantidade; i++) {
      const mat = new THREE.SpriteMaterial({
        map: passarosDiaTexCima, color: parseInt(DIA.passaros.cor.slice(1), 16),
        transparent: true, opacity: 0, depthWrite: false,
      });
      const sprite = new THREE.Sprite(mat);
      sprite.scale.set(DIA.passaros.escala, DIA.passaros.escala * 0.5, 1);
      sprite.visible = false;
      scene.add(sprite);
      passarosDia.push({
        sprite,
        dx: -i * 3, // atrás do líder, em fila solta
        dy: (i % 2 === 0 ? 1.2 : -0.9) * (i % 3),
        dz: (i - (DIA.passaros.quantidade - 1) / 2) * 5,
        fase: i * 1.7, // o balanço não é em coro: cada ave tem a sua fase
        asaTempo: i * DIA.passaros.baterAsas / DIA.passaros.quantidade,
        asaCima: true,
      });
    }
  }
  function mostrarPassarosDia() {
    passarosLiderX = -DIA.passaros.limiteX; // a travessia começa na borda oeste
    passarosLiderY = DIA.passaros.altura[0] + Math.random() * (DIA.passaros.altura[1] - DIA.passaros.altura[0]);
    passarosLiderZ = -60 + Math.random() * 100;
    passarosLiderVel = DIA.passaros.velocidade[0] + Math.random() * (DIA.passaros.velocidade[1] - DIA.passaros.velocidade[0]);
    passarosDia.forEach(p => { p.sprite.visible = true; });
  }
  function esconderPassarosDia() {
    passarosDia.forEach(p => { p.sprite.visible = false; });
  }
  function atualizarPassarosDia(dt, agora) {
    if (!emDia || !passarosDia.length) return;
    const t = agora / 1000;
    passarosLiderX += passarosLiderVel * dt;
    if (passarosLiderX > DIA.passaros.limiteX) {
      // a travessia acabou: o bando recomeça do outro lado com altura,
      // profundidade e velocidade novas — o fade já apagou todo mundo
      // nas bordas, então o teleporte não se vê.
      passarosLiderX = -DIA.passaros.limiteX;
      passarosLiderY = DIA.passaros.altura[0] + Math.random() * (DIA.passaros.altura[1] - DIA.passaros.altura[0]);
      passarosLiderZ = -60 + Math.random() * 100;
      passarosLiderVel = DIA.passaros.velocidade[0] + Math.random() * (DIA.passaros.velocidade[1] - DIA.passaros.velocidade[0]);
    }
    for (const p of passarosDia) {
      const x = passarosLiderX + p.dx;
      const y = passarosLiderY + p.dy + Math.sin(t * 1.3 + p.fase) * 0.8;
      p.sprite.position.set(x, y, passarosLiderZ + p.dz);
      // fade nas bordas: some nos últimos margemSome u da travessia e
      // aparece nos primeiros — a 100u do centro ninguém some de repente.
      const fade = Math.min((x + DIA.passaros.limiteX) / DIA.passaros.margemSome, (DIA.passaros.limiteX - x) / DIA.passaros.margemSome);
      p.sprite.material.opacity = Math.max(0, Math.min(1, fade));
      // a asa bate: a cada baterAsas a textura troca (asa para cima /
      // asa para baixo) — o relógio é por ave, com fase própria.
      p.asaTempo += dt;
      if (p.asaTempo >= DIA.passaros.baterAsas) {
        p.asaTempo = 0;
        p.asaCima = !p.asaCima;
        p.sprite.material.map = p.asaCima ? passarosDiaTexCima : passarosDiaTexBaixo;
        p.sprite.material.needsUpdate = true;
        passarosDiaTrocas++;
      }
    }
  }
  function iniciarDia() {
    // o dia só nasce do resumo de fim de noite (jogando=false): a
    // noite já acabou, o save já avançou (save.noite = noiteAtual + 1)
    // e a mochila já está vazia (a vitória entregou tudo).
    if (emDia) return;
    emDia = true;
    mostrar(null); // o resumo sai e o bairro aparece
    jogando = true;
    mostrarJogador(); // 🙈 o entregador volta a aparecer (o resumo o escondia)
    vel.set(0, 0, 0); // o dia começa parado, onde a noite terminou
    // os Comedores vão embora com a noite (o dia não tem perigo)
    comedores3d.forEach(c => scene.remove(c.grupo));
    comedores3d = [];
    // os pedidos acabaram com a noite: os marcadores saem do céu e as
    // casas ficam sem pedido — o minimapa não mostra ponto nenhum no
    // dia (comecarNoite sorteia os pedidos da próxima noite do zero)
    casas3d.forEach(c => {
      if (c.marcador) { scene.remove(c.marcador); c.marcador = null; }
      c.pedido = null;
    });
    // 🪟 a rotina é da noite e do dia: no dia os moradores do dia
    // estão no jardim, não na janela — mas o noturno dorme nela (o
    // atualizarRotinaJanelas mostra a silhueta dormindo com o "Z" no
    // próximo quadro). O esconder aqui só zera o relógio do "Z" para o
    // dia começar com o "Z" nascendo do zero, não no meio da subida.
    esconderSilhuetasRotina();
    // 🕵️ os desejos da manhã: o dia sorteia o que cada morador quer
    // hoje à noite e os moradores acordam no jardim com o balão 💭 —
    // a noite seguinte honra exatamente esta lista (ver
    // aplicarDesejosNaNoite, no comecarNoite)
    desejosDia = sortearDesejos(save.noite);
    mostrarMoradoresDia();
    // 😴 o dorminhoco diurno: sorteado junto com os desejos (fora das
    // casas de desejo) — a entrega do dia, com marcador próprio.
    dorminhocoDia = sortearDorminhoco();
    mostrarDorminhocoDia();
    // 🌅 as essências da manhã: 3 essências douradas baixas pelo
    // bairro — o que coletar no dia (a preparação nasce com elas).
    nascerEssenciasDia();
    // o céu amanhece: aplicarCeuModo já escolhe as cores do dia
    // (emDia) e o kCeuAtual desce de ~1 (a alvorada da festa) para 0
    // em DIA.nascerSeg (6s) no loop — o sol nasce por cima da alvorada,
    // subindo do horizonte leste enquanto o céu clareia, sem pulo.
    // A chuva zera ANTES do sol acender: configurarChuva chama
    // aplicarLuaCheia, que repinta a luz da lua (0,85) — se viesse
    // depois, apagaria o sol (1,1) que acabou de acender (o teste de
    // fumaça pegou a ordem errada: a luz media 0,85 no dia).
    configurarChuva(0); Audio3.chuva(0);
    ventoAtual = { x: 0, z: 0 };
    Audio3.definirMusicaDia(); // ☀️ o dia tem tema próprio (Manhã no Bairro) — não o da Noite 1
    Audio3.zerarAmbiente(); // ☀️ a noite cala antes da manhã: grilos e coruja zeram, o relógio do pássaro começa do zero (1º trinado em ~6 s)
    aplicarCeuModo();
    aplicarNuvensDia(); // ☁️ as nuvens ficam brancas ao sol (Fase 5, fatia 2)
    mostrarPassarosDia(); // 🐦 o bando cruza o céu — o corpo do canto da manhã
    // a lua e as estrelas se escondem (o loop mantém as estrelas em 0
    // no dia) e o sol acende — alto e fixo, porque o dia não tem
    // relógio e o sol não atravessa o céu.
    if (luaMesh) luaMesh.visible = false;
    if (luaHalo) luaHalo.visible = false;
    if (estrelasMatA) estrelasMatA.opacity = 0;
    if (estrelasMatB) estrelasMatB.opacity = 0;
    // 🌅 o sol nasce no horizonte leste (laranja e maior) e o ramo do
    // dia o sobe até o lugar dele em DIA.nascerSeg — o nascerK0 guarda
    // a alvorada deste dia para o progresso ser medido dela. Se a
    // alvorada já estiver em 0 (a festa não rodou), o sol já nasce no
    // alto, como antes — sem nascer para medir.
    nascerK0 = kCeuAtual;
    if (solMesh) {
      solMesh.visible = true;
      if (nascerK0 > 0.05) {
        const h = DIA.solNascente;
        solMesh.position.set(h.x, h.y, h.z);
        const esc = DIA.solTamanho * DIA.solEscalaHorizonte;
        solMesh.scale.set(esc, esc, 1);
        solMesh.material.color.setHex(DIA.solCorQuente);
      } else {
        solMesh.position.set(DIA.solPos.x, DIA.solPos.y, DIA.solPos.z);
        solMesh.scale.set(DIA.solTamanho, DIA.solTamanho, 1);
        solMesh.material.color.setHex(DIA.solCor);
      }
    }
    // a luz do dia: ambiente cheia (o nível da alvorada da festa) e a
    // luz direcional da lua vira sol — quente, forte e alto.
    luzAmb.intensity = VISUAL.luzAmbiente + DIA.luzAmbExtra;
    if (luzLua) {
      luzLua.color.setHex(DIA.corSol);
      luzLua.intensity = DIA.luzSol;
      luzLua.position.set(DIA.posSol.x, DIA.posSol.y, DIA.posSol.z);
    }
    // o anel da zona segura some (sem perigo não há refúgio) e a
    // seta-guia some (sem entrega não há destino) — os dois voltam na
    // próxima noite, pelo loop e pelo encerrarDiaVisual.
    if (anelZonaMesh) anelZonaMesh.visible = false;
    if (setaGuia) setaGuia.visible = false;
    // o HUD do dia: sem barra de tempo, sem botão de entregar, com o
    // chip do dia e a barra de saída (COMEÇAR A NOITE / MENU)
    $('hud').style.display = 'flex';
    $('controles').style.display = 'block';
    $('tempo-bar').style.display = 'none';
    // o chip do dia marca o modo de voo livre — o texto é escrito no
    // atualizarHUD (com a conta dos desejos descobertos) e não só no
    // HTML, para o estado do chip ser legível em qualquer lugar.
    const hd = $('hud-dia'); if (hd) hd.style.display = 'inline';
    $('btn-entregar').style.display = 'none';
    $('dia-barra').style.display = 'flex';
    atualizarHUD(); // o ramo do dia esconde os chips da noite
    msg(dorminhocoDia
      ? `☀️ Bom dia! Os moradores estão acordados no jardim — voe perto deles para descobrir o que querem sonhar hoje à noite. 😴 ${(MORADORES[dorminhocoDia.casa] || MORADORES[0]).nome} ${(MORADORES[dorminhocoDia.casa] || {}).trabalho ? 'trabalha à noite (' + (MORADORES[dorminhocoDia.casa] || {}).trabalho + ') e ' : ''}dorme de dia e quer um sonho de ${dorminhocoDia.tipo.nome} — carregue na Agência e leve até a janela dele (+${DIA.dorminhoco.recompensa} ⭐). ★ ${Nivel.essenciasQuantidade(save)} essências douradas flutuam baixas pelo bairro — colete as ${Nivel.essenciasQuantidade(save)} para preparar um sonho na Oficina! Quando quiser, toque em 🌙 COMEÇAR A NOITE.`
      : '☀️ Bom dia! Os moradores estão acordados no jardim — voe perto deles para descobrir o que querem sonhar hoje à noite. ★ ' + Nivel.essenciasQuantidade(save) + ' essências douradas flutuam baixas pelo bairro — colete as ' + Nivel.essenciasQuantidade(save) + ' para preparar um sonho na Oficina! Quando quiser, toque em 🌙 COMEÇAR A NOITE.', 5000);
  }
  // 🌇 Entardecer (Fase 5, fatia 3, 2026-12-08): o sol se põe quando o
  // jogador toca em "🌙 COMEÇAR A NOITE" — em vez do corte instantâneo
  // de azul para índigo, o sol desce do lugar dele para o horizonte
  // oeste em DIA.porSolSeg (3,5s) e o céu passa pelo entardecer antes
  // da noite. O jogador continua voando durante o pôr-do-sol (é
  // ambiente, como o nascer — a noite só começa quando o sol some).
  // Cada quadro pinta tudo que o dia muda: o céu (dia → entardecer
  // até porSolFaseCeu, depois entardecer → noite), o sol (posição,
  // cor laranja e tamanho), as nuvens (brancas → laranja → azul da
  // noite), a luz ambiente e a direcional (de sol para lua). As
  // estrelas voltam no ramo delas do loop, na 2ª fase. No fim, o dia
  // se encerra pelo caminho comum (encerrarDiaVisual) e a próxima
  // noite começa — o céu do fim do entardecer JÁ é o da noite, então
  // não há pulo nenhum na troca.
  function atualizarEntardecer(dt) {
    entardecerK = Math.min(1, entardecerK + dt / DIA.porSolSeg);
    const k = entardecerK, fase = DIA.porSolFaseCeu;
    // o sol desce do lugar dele para o horizonte oeste, ficando laranja
    // e maior conforme se aproxima dele — a mesma leitura do nascer, ao
    // contrário (o sol nasce no leste e se põe no oeste, como a lua).
    if (solMesh) {
      const h = DIA.solPoente;
      solMesh.position.set(
        DIA.solPos.x + (h.x - DIA.solPos.x) * k,
        DIA.solPos.y + (h.y - DIA.solPos.y) * k,
        DIA.solPos.z + (h.z - DIA.solPos.z) * k);
      const esc = DIA.solTamanho * (1 + (DIA.solEscalaHorizonte - 1) * k);
      solMesh.scale.set(esc, esc, 1);
      solMesh.material.color.setHex(DIA.solCor).lerp(tmpCorCeu.setHex(DIA.solCorQuente), k);
    }
    // o céu: 1ª metade dia → entardecer, 2ª metade entardecer → noite.
    if (k < fase) pintarCeuPaletas(VISUAL.ceu.dia, VISUAL.ceu.entardecer, k / fase);
    else pintarCeuPaletas(VISUAL.ceu.entardecer, VISUAL.ceu.normal, (k - fase) / (1 - fase));
    // as nuvens acompanham o céu: brancas de dia, laranja no pôr-do-sol,
    // azul-pálidas à noite (a mesma técnica das nuvens brancas do dia).
    if (matNuvem) {
      const nDia = DIA.nuvens.dia, nEnt = DIA.nuvemEntardecer, nNoite = DIA.nuvens.noite;
      if (k < fase) {
        const t = k / fase;
        matNuvem.color.setHex(nDia.cor).lerp(tmpCorCeu.setHex(nEnt.cor), t);
        matNuvem.opacity = nDia.opacidade + (nEnt.opacidade - nDia.opacidade) * t;
      } else {
        const t = (k - fase) / (1 - fase);
        matNuvem.color.setHex(nEnt.cor).lerp(tmpCorCeu.setHex(nNoite.cor), t);
        matNuvem.opacity = nEnt.opacidade + (nNoite.opacidade - nEnt.opacidade) * t;
      }
    }
    // a luz do dia vira a luz da noite junto com o sol: o ambiente
    // desce do cheio ao da noite e a direcional volta a ser lua (cor,
    // intensidade e posição — o comecarNoite acerta o resto no caminho).
    if (luzAmb) luzAmb.intensity = (VISUAL.luzAmbiente + DIA.luzAmbExtra) * (1 - k) + VISUAL.luzAmbiente * k;
    if (luzLua) {
      luzLua.color.setHex(DIA.corSol).lerp(tmpCorCeu.setHex(0xbdd7ff), k);
      luzLua.intensity = DIA.luzSol + (LUZ_LUA_BASE - DIA.luzSol) * k;
      luzLua.position.set(
        DIA.posSol.x + (40 - DIA.posSol.x) * k,
        DIA.posSol.y + (60 - DIA.posSol.y) * k,
        DIA.posSol.z + (-30 - DIA.posSol.z) * k);
    }
    // o sol sumiu no horizonte: o dia acaba pelo caminho comum e a
    // próxima noite começa (o céu já é o da noite — sem pulo).
    if (k >= 1) {
      encerrarDiaVisual();
      novaNoite(save.noite);
    }
  }
  function iniciarEntardecer() {
    if (!emDia || entardecerAtivo) return;
    entardecerAtivo = true;
    entardecerK = 0;
    // a barra do dia sai (o COMEÇAR A NOITE já foi tocado — um 2º toque
    // não recomeça o pôr-do-sol) e a mensagem conta o que está
    // acontecendo; o jogador continua voando enquanto o sol desce.
    const db = $('dia-barra'); if (db) db.style.display = 'none';
    msg('🌇 O sol se põe sobre o bairro… a noite começa.', 4000);
  }
  // Restaura tudo que o dia mudou no visual e no HUD — o caminho
  // comum de volta, usado tanto para começar a próxima noite quanto
  // para ir ao menu. A intensidade da luz da lua não volta aqui:
  // comecarNoite (aplicarLuaCheia) e voltarMenu (aplicarLuaCheia)
  // acertam ela no caminho deles.
  function encerrarDiaVisual() {
    if (!emDia) return;
    emDia = false;
    // 🌇 se o jogador saiu para o menu no meio do pôr-do-sol (pausa →
    // MENU), o entardecer morre aqui: sem ele, o flag ficaria preso e
    // o ramo das estrelas da noite leria um entardecerK congelado.
    entardecerAtivo = false;
    entardecerK = 0;
    nascerK0 = 0;
    // 🕵️ os moradores do dia voltam para dentro (a noite é dos sonhos,
    // não dos moradores acordados) — os desejos ficam, para o JOGAR do
    // menu honrar a investigação mesmo sem passar pelo dia de novo
    esconderMoradoresDia();
    esconderDorminhocoDia(); // 😴 o dorminhoco volta a dormir (a noite não o vê)
    esconderEssenciasDia(); // 🌅 as essências somem com o dia (o preparado, no save, fica)
    // o sol se põe e a lua volta: a noite que vem já pinta o céu dela
    if (solMesh) solMesh.visible = false;
    if (luaMesh) luaMesh.visible = true;
    if (luaHalo) luaHalo.visible = true;
    if (luzLua) { luzLua.color.setHex(0xbdd7ff); luzLua.position.set(40, 60, -30); }
    aplicarCeuModo(); // o céu volta a ser o da noite (emDia=false)
    aplicarNuvensDia(); // ☁️ as nuvens voltam ao azul-pálido da noite
    esconderPassarosDia(); // 🐦 os pássaros se escondem com o dia
    atualizarCeu(0); // noite começando: céu cheio, sem alvorada
    kCeuAtual = 0;
    // a barra do tempo, o botão de entregar e o anel da zona voltam
    $('tempo-bar').style.display = '';
    $('btn-entregar').style.display = '';
    if (anelZonaMesh) anelZonaMesh.visible = true;
    // o chip do dia sai e a barra do dia some
    const hd = $('hud-dia'); if (hd) hd.style.display = 'none';
    $('dia-barra').style.display = 'none';
  }
  // "🌙 COMEÇAR A NOITE": o dia termina com o pôr-do-sol — o sol desce
  // em DIA.porSolSeg e a noite começa quando ele some (o
  // atualizarEntardecer chama o encerrarDiaVisual e a novaNoite no fim).
  // O 2º toque durante o pôr-do-sol não faz nada (a barra do dia já
  // sumiu, mas a guarda protege o caminho do teste também).
  function encerrarDia() {
    if (!emDia || entardecerAtivo) return;
    iniciarEntardecer();
  }

  // ================= 🕵️ DESEJOS DA MANHÃ (Fase 1, fatia 2) =================
  // O dia ganha o que fazer: os moradores estão acordados no jardim e
  // cada um quer um sonho hoje à noite. O jogador voa pelo bairro, lê
  // os balões 💭 e descobre os desejos de perto — e a noite seguinte
  // HONRA a investigação: cada desejo vira um Pedido Especial na casa
  // dele (o sorteio aleatório da noite só completa o que falta). É a
  // primeira causalidade dia → noite do jogo: o dia vira o prólogo da
  // noite, não um passeio solto. A quantidade de desejos é a de
  // especiais da próxima noite (ESPECIAIS.porNoite) e os tipos são
  // distintos entre si, para o jogador planejar a rota sem ambiguidade.
  function sortearDesejos(noiteSeguinte) {
    const qtd = ESPECIAIS.porNoite[noiteSeguinte - 1] || 1;
    // só valem as casas que TERÃO pedido na próxima noite (as primeiras
    // cfg.entregas, na ordem fixa do sorteio da noite) — um desejo numa
    // casa sem pedido seria uma promessa que a noite não poderia cumprir.
    // 🕰️ E só valem os moradores do DIA: o noturno dorme de manhã e não
    // está no jardim para contar o desejo dele — ele aparece no dia
    // como dorminhoco, não como morador acordado. (Noite 2: 4 do dia
    // entre as 5 primeiras casas para 1 desejo; Noite 3: 4 para 2;
    // Noite 4: 5 para 2 — sempre sobra.)
    const entregas = (NOITES[noiteSeguinte - 1] || NOITES[0]).entregas;
    const casas = [];
    for (let i = 0; i < Math.min(entregas, casas3d.length); i++)
      if ((MORADORES[i] || {}).turno !== 'noite') casas.push(i);
    casas.sort(() => Math.random() - 0.5);
    const tipos = [...SONHOS].sort(() => Math.random() - 0.5);
    const lista = casas.slice(0, Math.min(qtd, casas.length)).map((casa, k) => ({
      casa,
      tipo: tipos[k % tipos.length],
      emocao: DIA.desejos.emocoes[Math.floor(Math.random() * DIA.desejos.emocoes.length)],
      descoberto: false,
    }));
    return { noite: noiteSeguinte, lista, bonusPago: false };
  }
  // O morador acordado no jardim: a mesma família do morador da janela
  // (cabeça, cabelo, pijama na cor dele), em pé no jardim da frente —
  // no lado oposto ao objeto da história do jardim, para não tapar a
  // pipa, o telescópio ou o banco de ninguém. O balão 💭 acima da
  // cabeça mostra o estado dele e o sonho que ele quer. Só existe de
  // dia: são 5 meshes por morador (corpo, cabeça, cabelo, 2 braços) e
  // o balão é sprite (0 meshes) — e o dia não tem Comedores, marcadores
  // nem eventos, então o censo do dia fica folgado mesmo com eles.
  function criarMoradorDia(i, desejo) {
    const morador = MORADORES[i] || MORADORES[0];
    const casa = casas3d[i];
    const h = HISTORIAS_JARDIM[i] || { dx: 0 };
    const g = new THREE.Group();
    const corpo = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.05, 0.45), mat(morador.pijama));
    corpo.position.set(0, 0.85, 0); g.add(corpo);
    const cabeca = new THREE.Mesh(new THREE.SphereGeometry(0.33, 14, 14), mat(0xffd9a0));
    cabeca.position.set(0, 1.72, 0); g.add(cabeca);
    const cabelo = new THREE.Mesh(new THREE.SphereGeometry(0.35, 14, 14), mat(morador.cabelo));
    cabelo.scale.set(1, 0.72, 1); cabelo.position.set(0, 1.82, -0.05); g.add(cabelo);
    [-0.56, 0.56].forEach(bx => {
      const braco = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.7, 0.16), mat(0xffd9a0));
      braco.position.set(bx, 0.95, 0); g.add(braco);
    });
    // o balão do desejo: o estado dele + o sonho que ele quer, legível
    // de longe — é a investigação de longe, antes de voar para perto
    const balao = new THREE.Sprite(new THREE.SpriteMaterial({
      map: criarTexturaBalao(desejo.emocao.emoji, desejo.tipo.emoji),
      transparent: true, depthWrite: false,
    }));
    balao.scale.set(3.4, 1.7, 1);
    balao.position.set(0, 2.9, 0);
    balao.renderOrder = LEITURA.ordem; // o que informa, desenha por último
    g.add(balao);
    // no jardim da frente, do lado oposto ao objeto da história dele,
    // de frente para a rua (o mesmo rumo do morador da janela)
    const dx = h.dx > 0 ? -2.6 : 2.6;
    g.position.set(dx, 0, casa.frente * 5.0);
    g.rotation.y = casa.frente > 0 ? 0 : Math.PI;
    casa.grupo.add(g);
    return {
      grupo: g, cabeca, balao, desejo, casa: i,
      fase: Math.random() * Math.PI * 2,
      mundoX: casa.x + dx, mundoZ: casa.z + casa.frente * 5.0,
    };
  }
  function mostrarMoradoresDia() {
    esconderMoradoresDia();
    if (!desejosDia) return;
    desejosDia.lista.forEach(d => moradoresDia.push(criarMoradorDia(d.casa, d)));
  }
  function esconderMoradoresDia() {
    moradoresDia.forEach(m => { if (m.grupo.parent) m.grupo.parent.remove(m.grupo); });
    moradoresDia = [];
  }
  // O dia vivo: cada morador se mexe do jeito do estado dele e a
  // descoberta acontece voando perto. Animado pula de leve, cansado
  // balança devagar de cabeça baixa, preocupado vira a cabeça de um
  // lado para o outro — o estado se lê sem ler nada. A descoberta usa
  // a distância HORIZONTAL (o jogador voa alto; o que vale é passar
  // pelo jardim dele) e só acontece uma vez por morador por dia.
  function atualizarDia(dt, agora) {
    if (!emDia || !desejosDia) return;
    const t = agora / 1000;
    moradoresDia.forEach(m => {
      const e = m.desejo.emocao.id;
      if (e === 'animado') {
        m.grupo.position.y = Math.abs(Math.sin(t * 3 + m.fase)) * 0.18;
        m.cabeca.rotation.x = 0;
      } else if (e === 'cansado') {
        m.grupo.rotation.z = Math.sin(t * 0.8 + m.fase) * 0.06;
        m.cabeca.rotation.x = 0.25; // cabeça baixa, de sono
      } else { // preocupado
        m.cabeca.rotation.y = Math.sin(t * 1.2 + m.fase) * 0.6;
        m.cabeca.rotation.x = 0;
      }
      m.balao.position.y = 2.9 + Math.sin(t * 2 + m.fase) * 0.08;
      // a descoberta: voar perto do jardim dele revela o desejo
      if (!m.desejo.descoberto && player) {
        const dxz = Math.hypot(player.position.x - m.mundoX, player.position.z - m.mundoZ);
        if (dxz <= DIA.desejos.raioDescoberta) {
          m.desejo.descoberto = true;
          const morador = MORADORES[m.casa] || MORADORES[0];
          // 📖 a investigação também revela a história: descobrir o
          // desejo do morador conta o próximo capítulo dele — o dia
          // investiga de manhã o que a noite entrega à noite
          const rHistDia = Historias.revelar(save, m.casa);
          const textoHistDia = rHistDia.novo
            ? (rHistDia.completo ? ` 📖 História de ${morador.nome} completa! +${rHistDia.recompensa} ⭐` : ` 📖 História de ${morador.nome} (${rHistDia.capitulo}/3)`)
            : '';
          msg(`💭 ${morador.nome} ${m.desejo.emocao.emoji} quer um sonho de ${m.desejo.tipo.nome} hoje à noite! (+8 ⭐ se entregar o certo)` + textoHistDia, 4200);
          Audio3.especial(); // o sino quente do especial, que o desejo anuncia
          atualizarHUD(); // o chip do dia conta o desejo descoberto
          if (desejosDia.lista.every(d => d.descoberto) && !desejosDia.bonusPago) {
            desejosDia.bonusPago = true;
            save.moedas += DIA.desejos.bonusTodos;
            Save.save(save);
            mostrarPopupPontos(`+${DIA.desejos.bonusTodos} ⭐ 🕵️`, new THREE.Vector3(m.mundoX, 3.4, m.mundoZ), 'desejo');
            msg(`🕵️ Todos os desejos descobertos! +${DIA.desejos.bonusTodos} ⭐ — a noite já tem os pedidos especiais marcados.` + textoHistDia, 4200);
            atualizarHUD();
          }
        }
      }
    });
    // 😴 o marcador do dorminhoco balança com o ritmo do tipo dele —
    // o mesmo idioma do marcador da noite (o loop da noite só anima
    // c.marcador, então o do dia balança aqui); a placa fica parada no
    // mundo, como a da noite.
    if (dorminhocoDia && dorminhocoDia.marcador && !dorminhocoDia.entregue) {
      const cd = casas3d[dorminhocoDia.casa];
      const u = dorminhocoDia.marcador.userData;
      const pd = u.perfil || ORBES.voar;
      dorminhocoDia.marcador.position.y = u.baseY + Math.sin(t * 2 + cd.x) * pd.balanco;
      if (u.placaObj) u.placaObj.position.y = u.placaLocalY - (dorminhocoDia.marcador.position.y - u.baseY);
      u.anel.rotation.z += dt * pd.anel;
      const sd = 1 + pd.amp * (2 * ondaOrbe(pd.forma, t * pd.freq * Math.PI * 2 + cd.x) - 1);
      u.orbe.scale.set(sd, sd, sd);
    }
  }
  // A noite honra o dia: cada desejo vira um Pedido Especial na casa
  // dele, com o tipo desejado (o tipo pode se repetir com outra casa —
  // a Noite 4 já tem um tipo repetido por desenho — e o dourado, que
  // exige tipo único, simplesmente não cai nessas casas). Chamado no
  // comecarNoite logo depois do sorteio dos pedidos, antes do dourado
  // e do relâmpago — os dois nunca caem numa casa de desejo, para os
  // bônus não se misturarem. Sem desejos (o dia foi pulado), a noite
  // sorteia os especiais como sempre. Devolve quantos desejos viraram
  // especiais, para o sorteio aleatório completar só o que falta.
  function aplicarDesejosNaNoite() {
    let aplicados = 0;
    if (desejosDia && desejosDia.noite === noiteAtual && !modoInfinito) {
      desejosDia.lista.forEach(d => {
        const casa = casas3d[d.casa];
        if (casa && casa.pedido) { casa.pedido = d.tipo; casa.especial = true; aplicados++; }
      });
    }
    desejosDia = null; // o dia já entregou os desejos — a noite é deles agora
    return aplicados;
  }

  // ================= 😴 DORMINHOCO DIURNO (Fase 1, fatia 3) =================
  // O dia ganha uma entrega: um morador dorme de dia (trabalha à
  // noite) e quer um sonho. O jogador carrega o sonho dele na Agência
  // e entrega na janela, como à noite — e o morador acorda descansado
  // e acena. O sorteio exclui as casas de desejo (o dia não mistura os
  // dois conteúdos na mesma casa); se um dia todas as casas fossem de
  // desejo, não há dorminhoco (null) e o dia segue só com os desejos.
  function sortearDorminhoco() {
    const casasDesejo = new Set((desejosDia ? desejosDia.lista : []).map(d => d.casa));
    // 🕰️ o dorminhoco é sempre um NOTURNO: quem trabalha à noite dorme
    // de dia — a entrega do dia agora tem um motivo que o jogador pode
    // ler (a mensagem da manhã conta o trabalho dele). São 3 noturnos
    // e os desejos nunca caem neles, então sempre sobra pelo menos um.
    const livres = [];
    for (let i = 0; i < casas3d.length; i++)
      if ((MORADORES[i] || {}).turno === 'noite' && !casasDesejo.has(i)) livres.push(i);
    if (!livres.length) return null;
    const casa = livres[Math.floor(Math.random() * livres.length)];
    const tipo = SONHOS[Math.floor(Math.random() * SONHOS.length)];
    return { casa, tipo, entregue: false, marcador: null };
  }
  // O marcador do dorminhoco: o mesmo idioma do marcador da noite
  // (orbe + anel + placa na fachada + luz), em azul de sono — mas num
  // campo separado (dorminhocoDia.marcador, nunca c.marcador): a noite
  // não vê o dorminhoco e o dia não vê os pedidos. O balanço vive no
  // atualizarDia, porque o loop da noite só anima c.marcador.
  function criarMarcadorDorminhoco(casa, tipo) {
    const morador = MORADORES[casas3d.indexOf(casa)] || MORADORES[0];
    const cor = parseInt(DIA.dorminhoco.cor.slice(1), 16);
    const perfil = ORBES[tipo.id] || ORBES.voar;
    const g = new THREE.Group();
    const orbe = new THREE.Mesh(new THREE.SphereGeometry(0.62 * perfil.tamanho, 16, 16),
      new THREE.MeshStandardMaterial({ color: cor, emissive: cor, emissiveIntensity: 1.5, transparent: true, opacity: 0.95 }));
    orbe.renderOrder = LEITURA.ordem;
    g.add(orbe);
    const anel = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.09, 8, 24),
      new THREE.MeshStandardMaterial({ color: cor, emissive: cor, emissiveIntensity: 1, transparent: true, opacity: 1 }));
    anel.renderOrder = LEITURA.ordem;
    anel.rotation.x = perfil.inclinacao; g.add(anel);
    const textoPlaca = `💤 ${morador.curto} · ${tipo.nome.toUpperCase()}`;
    const placa = textoSprite(textoPlaca, '#10162e', 48);
    placa.position.set(0, (casa.janelaPos.y + PLACA.acimaJanela) - (casa.altura + 4.6),
      (casa.janelaPos.z - casa.z) + casa.frente * PLACA.afastamento);
    placa.scale.set(6.4, 1.6, 1); g.add(placa);
    const luz = new THREE.PointLight(cor, 0.8, 11); g.add(luz);
    g.position.set(casa.x, casa.altura + 4.6, casa.z);
    g.userData = { orbe, anel, baseY: casa.altura + 4.6, placa: textoPlaca, placaObj: placa, placaLocalY: placa.position.y, dorminhoco: true, tipo: tipo.id, perfil };
    scene.add(g);
    return g;
  }
  function mostrarDorminhocoDia() {
    if (!dorminhocoDia) return;
    if (dorminhocoDia.marcador) scene.remove(dorminhocoDia.marcador);
    const casa = casas3d[dorminhocoDia.casa];
    if (!casa) return;
    dorminhocoDia.marcador = criarMarcadorDorminhoco(casa, dorminhocoDia.tipo);
  }
  // Esconde o dorminhoco do dia: tira o marcador da cena e, se o sonho
  // dele ficou na mochila sem entregar, tira ele de lá também — a
  // noite (ou o menu) começa com a mochila limpa, como sempre. Se a
  // entrega aconteceu, a mochila já está vazia e não há nada a tirar.
  function esconderDorminhocoDia() {
    if (dorminhocoDia) {
      if (dorminhocoDia.marcador) { scene.remove(dorminhocoDia.marcador); dorminhocoDia.marcador = null; }
      if (!dorminhocoDia.entregue) {
        const idx = mochila.indexOf(dorminhocoDia.tipo.id);
        if (idx !== -1) mochila.splice(idx, 1);
      }
    }
    dorminhocoDia = null;
  }
  // 😴 Entregar ao dorminhoco: a entrega do dia. Perto da janela dele
  // (< raioEntrega) com o sonho na mochila, o sonho some, o morador
  // acorda e acena na janela e o jogador ganha a recompensa fixa —
  // sem combo, lua cheia, Oficina ou lapidado (é um momento do dia,
  // não da noite) e sem tocar em entregasFeitas, pedidosRestantes,
  // Desafio Diário, Álbum ou Títulos. Sem o sonho, a mensagem manda
  // voltar à Agência; longe da janela (até raioAviso), o aviso é o
  // mesmo da noite ("chegue mais perto").
  function tentarEntregarDorminhoco() {
    if (!jogando || pausado || !dorminhocoDia || dorminhocoDia.entregue) return;
    const c = casas3d[dorminhocoDia.casa];
    if (!c || !player) return;
    const d = player.position.distanceTo(c.janelaPos);
    if (d >= DIA.dorminhoco.raioEntrega) {
      if (d < DIA.dorminhoco.raioAviso) msg('🪟 Chegue mais perto da janela para entregar!');
      return;
    }
    const idx = mochila.indexOf(dorminhocoDia.tipo.id);
    if (idx === -1) {
      msg(`Você não tem o sonho "${dorminhocoDia.tipo.nome}" na mochila. Volte à Agência!`);
      return;
    }
    mochila.splice(idx, 1);
    dorminhocoDia.entregue = true;
    if (dorminhocoDia.marcador) { scene.remove(dorminhocoDia.marcador); dorminhocoDia.marcador = null; }
    const morador = MORADORES[dorminhocoDia.casa] || MORADORES[0];
    // o morador acorda descansado e acena na janela (o mesmo gesto de
    // agradecimento da noite — o atualizarMorador roda no dia quando
    // há morador ativo, para a onda animar e sumir sozinha)
    mostrarMorador(c, false);
    iniciarGesto(1); // a festa pequena da entrega, como na noite
    vooMagico(player.position.clone(), c.janelaPos.clone(), 0x7ab8ff);
    explosaoMagica(c.janelaPos.clone(), 0x7ab8ff, 30, 5);
    Audio3.entrega(0);
    Audio3.especial(); // o sino quente do agradecimento
    if (navigator.vibrate) navigator.vibrate(30);
    save.moedas += DIA.dorminhoco.recompensa;
    save.estatisticas.dorminhocos = (save.estatisticas.dorminhocos || 0) + 1;
    // 📈 acordar o dorminhoco também rende XP
    const rXpDorm = ganharXp(NIVEL.xp.dorminhoco);
    Save.save(save);
    // 📖 acordar o dorminhoco também revela a história dele — a
    // entrega do dia conta como entrega para o morador
    const rHistDorm = Historias.revelar(save, dorminhocoDia.casa);
    // 📈 história completa de dia também rende XP (uma só vez)
    const rXpHistDorm = (rHistDorm.completo && rHistDorm.recompensa > 0) ? ganharXp(NIVEL.xp.historia) : null;
    const textoHistDorm = rHistDorm.novo
      ? (rHistDorm.completo ? ` 📖 História de ${morador.nome} completa! +${rHistDorm.recompensa} ⭐` : ` 📖 História de ${morador.nome} (${rHistDorm.capitulo}/3)`)
      : '';
    mostrarPopupPontos(`+${DIA.dorminhoco.recompensa} ⭐ 😴`, c.janelaPos.clone(), 'dorminhoco');
    msg(`😴 ${morador.nome} acordou descansado! +${DIA.dorminhoco.recompensa} ⭐` + textoHistDorm + textoSubidaNivel(rXpDorm) + textoSubidaNivel(rXpHistDorm), 4200);
    atualizarHUD();
  }

  // ================= 🌅 ESSÊNCIAS DA MANHÃ + PREPARAÇÃO (Fase 1, fatia 4) =================
  // O dia ganha o que coletar e o que preparar: 3 essências douradas
  // flutuam BAIXAS pelo bairro (o dia é para voar baixo, perto dos
  // jardins — o oposto dos fragmentos da noite, que vivem no alto do
  // céu). Cada uma paga +2 ⭐ na hora; coletar as 3 destrava a
  // preparação na Oficina: o jogador escolhe UM tipo de sonho e as
  // entregas dele na noite seguinte valem +25%. É a terceira
  // causalidade dia → noite (depois de desejos → especiais e do
  // dorminhoco): de manhã o jogador decide onde a noite vai pagar
  // mais — preparar o tipo do desejo investigado é o lance certo.
  // Cria o visual de uma essência: núcleo dourado + halo, no mesmo
  // idioma do fragmento (esfera + halo que pulsa) mas na cor quente
  // da manhã — o jogador lê "dia" sem ler texto. 2 meshes por essência.
  function criarEssenciaDia() {
    const g = new THREE.Group();
    const nucleo = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 10),
      new THREE.MeshBasicMaterial({ color: DIA.essencias.cor }));
    g.add(nucleo);
    const halo = new THREE.Mesh(new THREE.SphereGeometry(0.95, 10, 10),
      new THREE.MeshBasicMaterial({ color: DIA.essencias.corHalo, transparent: true, opacity: 0.3 }));
    g.add(halo);
    scene.add(g);
    return { grupo: g, halo };
  }

  // Faz uma essência nascer baixa (y 2,5–4u), dentro dos limites do
  // voo e sempre ao alcance — com as mesmas folgas dos fragmentos
  // (longe do jogador, da Agência, das janelas, das outras essências
  // e fora de colisões), mais uma própria: longe dos moradores do dia
  // (8u XZ), para a coleta nunca vir de brinde junto com a descoberta
  // de um desejo — cada alvo do dia é uma decisão de rota separada.
  function nascerEssenciaDia() {
    if (!essenciasDia || essenciasDia.lista.length >= Nivel.essenciasQuantidade(save)) return null;
    let x = 0, y = 0, z = 0;
    for (let t = 0; t < 40; t++) {
      x = (Math.random() * 2 - 1) * 60;
      z = (Math.random() * 2 - 1) * 40;
      y = DIA.essencias.altura[0] + Math.random() * (DIA.essencias.altura[1] - DIA.essencias.altura[0]);
      const pos = new THREE.Vector3(x, y, z);
      const longeDoJogador = !player || player.position.distanceTo(pos) > 8;
      const longeDosOutros = essenciasDia.lista.every(e => e.grupo.position.distanceTo(pos) > 6);
      const longeDaAgencia = !agenciaPos || Math.hypot(agenciaPos.x - x, agenciaPos.z - z) > 10;
      const longeDasJanelas = casas3d.every(c =>
        !c.janelaPos || Math.hypot(c.janelaPos.x - x, c.janelaPos.z - z) > 9);
      const longeDosMoradores = moradoresDia.every(m => Math.hypot(m.mundoX - x, m.mundoZ - z) > 8);
      const foraDasColisoes = pontoLivreDeColisao(x, y, z, 2.0);
      if (longeDoJogador && longeDosOutros && longeDaAgencia && longeDasJanelas && longeDosMoradores && foraDasColisoes) break;
    }
    const visual = criarEssenciaDia();
    visual.grupo.position.set(x, y, z);
    // nascY = a altura do nascimento (o balanço e o ímã movem a
    // essência depois — o teste confere a regra do nascimento nela)
    const e = { grupo: visual.grupo, halo: visual.halo, baseY: y, nascY: y, fase: Math.random() * Math.PI * 2 };
    essenciasDia.lista.push(e);
    return e;
  }

  // As 3 essências do dia nascem juntas no iniciarDia (o dia tem um
  // total fixo, sem respawn: 3 é o dia inteiro). Reentrar no dia
  // limpa antes de nascer, para nunca duplicar.
  function nascerEssenciasDia() {
    esconderEssenciasDia();
    essenciasDia = { lista: [], coletadas: 0, avisoTodas: false };
    for (let i = 0; i < Nivel.essenciasQuantidade(save); i++) nascerEssenciaDia();
  }

  // Esconde todas as essências (sair do dia — noite ou menu — e fim
  // de noite): sem essências ativas, não faz nada. A contagem
  // coletada morre junto (o dia acabou); o preparado, que vive no
  // save, não morre aqui — só no fimDaNoite da noite dele.
  function esconderEssenciasDia() {
    if (!essenciasDia) return;
    essenciasDia.lista.forEach(e => scene.remove(e.grupo));
    essenciasDia = null;
  }

  // Coleta uma essência: +2 ⭐ na hora (como um fragmento de dia),
  // brilho dourado, popup e sino — o tom sobe um semitom por coleta
  // rápida seguida (a mesma janela de 0,8s dos fragmentos, com o
  // contador próprio do dia). Com as 3, o jogo avisa uma só vez que
  // dá para preparar um sonho na Oficina.
  function coletarEssenciaDia(e, agora) {
    const ganho = DIA.essencias.recompensa;
    save.moedas += ganho;
    save.estatisticas.essencias = (save.estatisticas.essencias || 0) + 1;
    // 📈 coletar uma essência também rende XP
    ganharXp(NIVEL.xp.essencia);
    passosEssencia = (agora - ultimoEssenciaEm < 800) ? passosEssencia + 1 : 0;
    ultimoEssenciaEm = agora;
    explosaoMagica(e.grupo.position.clone(), DIA.essencias.cor, 10, 3);
    mostrarPopupPontos(`+${ganho} ⭐ ★`, e.grupo.position, 'essencia');
    Audio3.fragmento(passosEssencia);
    if (navigator.vibrate) navigator.vibrate(15);
    scene.remove(e.grupo);
    essenciasDia.lista.splice(essenciasDia.lista.indexOf(e), 1);
    essenciasDia.coletadas++;
    Save.save(save);
    atualizarHUD();
    if (essenciasDia.coletadas >= Nivel.essenciasQuantidade(save) && !essenciasDia.avisoTodas) {
      essenciasDia.avisoTodas = true;
      msg('★ Todas as essências coletadas! Prepare um sonho na Oficina — toque em 🧪 OFICINA na barra do dia.', 5000);
    }
  }

  // Move as essências: balanço suave no lugar, atração do Ímã de
  // Sonhos (o mesmo raio da noite — quem comprou o ímã, usa de dia
  // também) e coleta ao voar perto. Só roda no dia, com o jogo em
  // andamento — na pausa e no modo foto as essências congelam junto
  // com o resto, e na Oficina aberta de dia o pausado já congela o
  // loop inteiro antes de chegar aqui.
  function atualizarEssenciasDia(dt, agora) {
    if (!emDia || !essenciasDia || !jogando) return;
    const raioIma = LOJA.ima.valor(save.niveis.ima);
    for (let i = essenciasDia.lista.length - 1; i >= 0; i--) {
      const e = essenciasDia.lista[i];
      const g = e.grupo;
      const d = player.position.distanceTo(g.position);
      if (d <= DIA.essencias.raioColeta) { coletarEssenciaDia(e, agora); continue; }
      if (d <= raioIma) {
        const dir = player.position.clone().sub(g.position).normalize();
        const vel = 6 + (1 - d / raioIma) * 18;
        g.position.addScaledVector(dir, vel * dt);
        e.baseY = g.position.y;
      } else {
        g.position.y = e.baseY + Math.sin(agora / 1000 * 2 + e.fase) * 0.5;
      }
      const pulso = 1 + Math.sin(agora / 1000 * 3 + e.fase) * 0.15;
      e.halo.scale.set(pulso, pulso, pulso);
    }
  }

  // Prepara um tipo de sonho para a noite seguinte: de graça, uma só
  // vez por dia, só com as 3 essências coletadas e só durante o dia.
  // Devolve { ok, tipo, noite } ou { ok: false, motivo } — sem
  // essências, sem dia ou com um sonho já preparado, não prepara nada.
  // O preparado vive no save ({ tipo, noite }) para sobreviver à
  // saída do dia para o menu, e expira no fimDaNoite da noite dele.
  function prepararSonhoDia(tipoId) {
    if (!emDia) return { ok: false, motivo: 'só de dia' };
    if (!SONHOS.some(s => s.id === tipoId)) return { ok: false, motivo: 'tipo inválido' };
    if (save.preparadoDia && save.preparadoDia.noite === save.noite) return { ok: false, motivo: 'um sonho já está preparado para esta noite' };
    if (!essenciasDia || essenciasDia.coletadas < Nivel.essenciasQuantidade(save)) return { ok: false, motivo: `colete as ${Nivel.essenciasQuantidade(save)} essências da manhã primeiro` };
    save.preparadoDia = { tipo: tipoId, noite: save.noite };
    Save.save(save);
    return { ok: true, tipo: tipoId, noite: save.noite };
  }

  // ================= IA DOS COMEDORES =================
  function atualizarComedores(dt, agora) {
    const congelado = agora < congeladoAte;
    // Nuvens de Névoa: dentro de uma nuvem o jogador está escondido —
    // os Comedores não enxergam ele (não começam perseguição nem roubam)
    // e um perseguidor perde o rastro depois de um tempo sem ver o
    // jogador. Sair da nuvem rearma a fuga: um novo esconderijo vale
    // uma nova fuga.
    const escondido = !!nuvemSobJogador();
    if (!escondido) nuvemFugaContada = false;
    // 🛡️ Zona Segura da Agência: o mesmo "sem visão" da névoa, com a
    // condição própria (perto da Agência, com ou sem sonhos na mochila)
    // — o Comedor não começa a caçada nem rouba, e quem perseguia perde
    // o rastro (perderRastro com pelaZona, sem contar fuga na névoa). A
    // contagem de fuga continua só da névoa: o `if (!escondido)` acima
    // não muda, e a investida do Alfa também se cancela sem visão.
    const protegido = zonaSeguraAtiva();
    const semVisao = escondido || protegido;
    // 🌕 Lua Vermelha: os Comedores voam 30% mais rápido (patrulha E
    // perseguição) — o multiplicador vive no evento, não no global
    // (como o multAlfa), então fora do evento a velocidade é a de
    // sempre e o gatilho de 20u e o roubo não mudam.
    const multLV = eventoAtivo === 'luaVermelha' ? EVENTOS.luaVermelha.velComedor : 1;
    // 🧭 destino da patrulha com farejo: ao chegar ao ponto de
    // patrulha, o Comedor às vezes para e fareja o ar (fica parado
    // girando devagar, olhando ao redor) antes de escolher o próximo
    // ponto — a patrulha deixa de ser uma linha reta sem fim e o
    // jogador ganha janelas legíveis para passar. A pausa nunca cega:
    // a perseguição é decidida fora daqui, antes, e começa na hora.
    function destinoPatrulha(c, agora, multAlfa) {
      if (agora < c.pausaAte) return { destino: c.grupo.position, velocidade: 0 };
      if (c.grupo.position.distanceTo(c.alvo) < 3) {
        if (Math.random() < IA_COMEDORES.farejoChance) {
          c.pausaAte = agora + (IA_COMEDORES.farejoMin + Math.random() * (IA_COMEDORES.farejoMax - IA_COMEDORES.farejoMin)) * 1000;
          return { destino: c.grupo.position, velocidade: 0 };
        }
        c.alvo.set((Math.random() - 0.5) * 120, 6 + Math.random() * 7, (Math.random() - 0.5) * 76);
      }
      return { destino: c.alvo, velocidade: velPatrulha * multAlfa * multLV };
    }
    // 👹 ponto previsto do jogador (posição + velocidade × antecipação,
    // presa aos limites do voo): para onde o Emboscador — e o Volúvel
    // sem Caçador para espelhar — miram quando cortam o caminho. A
    // previsão é recalculada a cada frame e tem teto curto, então
    // virar de repente quebra a interceptação e a fuga continua justa.
    function pontoPrevisto(c, distJogador, multLV) {
      const t = Math.min(distJogador / (velPerseguicao * multLV), IA_COMEDORES.pincaAntecipacaoMax);
      const L = IA_COMEDORES.pincaLimite;
      c.alvoPrevisto.set(
        Math.max(-L.x, Math.min(L.x, player.position.x + vel.x * t)),
        Math.max(L.yMin, Math.min(L.yMax, player.position.y + vel.y * t)),
        Math.max(-L.z, Math.min(L.z, player.position.z + vel.z * t)));
      return c.alvoPrevisto;
    }
    for (const c of comedores3d) {
      const pos = c.grupo.position;
      // 🧚 em perseguição as asas batem quase 2x mais rápido — o voo
      // dele fica visivelmente mais urgente
      c.fase += dt * (c.perseguindo ? PERSONAGENS.comedor.batidaCaca : PERSONAGENS.comedor.batidaPatrulha);
      c.asasC.forEach(a => a.piv.rotation.x = Math.sin(c.fase) * 0.7 * a.lado);
      c.corpoMat.emissive.setHex(congelado ? 0x2a6db0 : 0x120a24);
      // sinal da Lanterna Lunar: mostra o Comedor quando ele está dentro
      // do alcance de revelação do nível comprado (Nv.1 não revela nada).
      // Fica antes do "continue" do congelado para o sinal não sumir
      // enquanto o Comedor está congelado pelo Pó do Sono.
      const distJogador = pos.distanceTo(player.position);
      const alcance = LOJA.lanterna.revela(save.niveis.lanterna);
      c.sinal.visible = alcance > 0 && distJogador <= alcance;
      if (c.sinal.visible) {
        const pulso = 1 + Math.sin(c.fase * 2) * 0.25;
        c.sinal.scale.set(pulso, pulso, pulso);
      }
      // 🧚 Personagens com vida: em perseguição os olhos inflam (maiores
      // e mais brilhantes) e o corpo estica para a frente — a ameaça se
      // LÊ de longe, antes do rugido. Ao começar a perseguição ele treme
      // por 0,4s (o rugido ganha corpo). Congelado pelo Pó, a reação
      // fica como estava (o olho arregalado de quem foi pego no meio
      // da caçada) — este bloco vem antes do "continue" de propósito.
      const cacando = c.perseguindo;
      c.olhosC.forEach(o => {
        o.scale.setScalar(cacando ? PERSONAGENS.comedor.olhoEscala : 1);
        o.material.emissiveIntensity = cacando ? PERSONAGENS.comedor.emissivaCaca : PERSONAGENS.comedor.emissivaNormal;
      });
      c.corpo.scale.set(
        cacando ? PERSONAGENS.comedor.esticar : 1,
        cacando ? PERSONAGENS.comedor.achatar : 1,
        cacando ? PERSONAGENS.comedor.achatar : 1);
      // 👹 Investida do Alfa: durante a mira o ataque se LÊ antes de
      // acontecer — os olhos inflam mais que na caçada, o brilho roxo
      // pulsa acima da cabeça e o corpo recua (a inclinação entra no
      // rotation.z junto com o tremor e o farejo, mais abaixo). Sem
      // mira, tudo volta ao normal da caçada. Congelado pelo Pó, a
      // reação fica como estava (como os olhos da caçada) — este bloco
      // vem antes do "continue" de propósito.
      if (c.alfa) {
        const INV = EVENTOS.alfa.investida;
        const mirando = c.investida === 'mirar';
        c.investidaBrilho.visible = mirando;
        if (mirando) {
          const pulsoInv = 1 + Math.sin(c.fase * 4) * 0.15;
          c.investidaBrilho.scale.setScalar(2.2 * pulsoInv);
          c.investidaBrilho.material.opacity = 0.6 + Math.sin(c.fase * 4) * 0.25;
          c.olhosC.forEach(o => {
            o.scale.setScalar(INV.olhoEscala);
            o.material.emissiveIntensity = INV.olhoEmissiva;
          });
        }
      }
      // 🐾 inclinação de farejo: o nariz desce para o chão — a postura
      // conta que ele está farejando, não parado à toa. Soma ao tremor
      // do rugido (giro no mesmo eixo local) sem brigar com ele: o
      // tremor é o termo oscilante, a inclinação é o termo constante.
      c.grupo.rotation.z = (agora < c.tremorAte ? Math.sin(agora / 28) * PERSONAGENS.comedor.tremorAmp : 0) + c.inclinacaoFarejo + c.inclinacaoInvestida;
      // 🐾 sinal do farejo: o farejo precisa se LER de longe — sem
      // sinal, a pausa do Comedor é só um vulto girando devagar e o
      // jogador não sabe se ele está distraído ou prestes a caçar
      // (Damian Isla, Halo 2: "se não se lê na tela, é como se não
      // existisse"). "?" âmbar acima da cabeça (curiosidade, não perigo
      // — o vermelho é da caçada), corpo inclinado para baixo farejando
      // o chão e farejo audível de perto (só uma vez por entrada no
      // alcance, para não virar ruído). Sem regra nova: a pausa não
      // cega — a perseguição continua decidida fora daqui, e a caçada
      // apaga o sinal na hora (pausaAte = 0). Congelado pelo Pó, o
      // sinal fica como estava (como os olhos da caçada) — este bloco
      // vem antes do "continue" de propósito.
      const farejando = agora < c.pausaAte;
      c.farejoSinal.visible = farejando;
      if (farejando) {
        const pulsoSinal = 1 + Math.sin(c.fase * 2) * 0.12;
        c.farejoSinal.scale.setScalar(IA_COMEDORES.sinalFarejo.escala * pulsoSinal);
        c.farejoSinal.material.opacity = 0.75 + Math.sin(c.fase * 2) * 0.15;
      }
      const pertoFarejo = distJogador <= IA_COMEDORES.sinalFarejo.somAlcance;
      if (farejando && pertoFarejo && !c.farejoSomTocou && !congelado) { Audio3.farejoComedor(); c.farejoSomTocou = true; }
      if (!farejando || !pertoFarejo) c.farejoSomTocou = false;
      // 🐾 sinal da pinça: o interceptador (e o flanqueador) precisa
      // se LER — sem sinal, os Comedores perseguindo parecem iguais e
      // o jogador só percebe que está sendo cercado quando o segundo
      // aparece na frente dele (datafield.dev, cap. 27: "role
      // assignment" — engager vs flanker — e "show the player what
      // the AI sees"). "!" laranja acima da cabeça enquanto ele
      // corta o caminho (mirando o ponto previsto ou o flanco, não o
      // jogador), com o mesmo pulso suave do "?". Sem regra nova: o
      // papel é decidido pela personalidade, o sinal só o mostra. Congelado pelo Pó,
      // o sinal fica como estava (como o "?" e os olhos da caçada) —
      // este bloco vem antes do "continue" de propósito. O "!" nunca
      // aparece junto com o "?" (a caçada cancela o farejo) e some
      // na hora quando o Comedor vira o perseguidor direto (o papel
      // passa ao próximo se o primeiro desistir).
      c.pincaSinal.visible = c.interceptando;
      if (c.interceptando) {
        const pulsoPinca = 1 + Math.sin(c.fase * 2) * 0.12;
        c.pincaSinal.scale.setScalar(IA_COMEDORES.sinalPinca.escala * pulsoPinca);
        c.pincaSinal.material.opacity = 0.75 + Math.sin(c.fase * 2) * 0.15;
      }
      // inclinação de farejo: nariz para baixo (negativo = +x para −y
      // no eixo local, que é o rumo do voo depois do giro de heading)
      // com um balanço leve, como quem cheira o chão — e volta a 0
      // quando a pausa acaba. O lerp suaviza a entrada e a saída.
      const inclinacaoAlvo = farejando ? -IA_COMEDORES.sinalFarejo.inclinacao * (0.8 + 0.2 * Math.sin(c.fase * 1.5)) : 0;
      c.inclinacaoFarejo += (inclinacaoAlvo - c.inclinacaoFarejo) * Math.min(1, dt * 6);
      // 👹 inclinação da investida: o Alfa recua o corpo na mira (nariz
      // para cima, como quem toma impulso — o mesmo eixo do farejo, mas
      // para o outro lado) e volta ao normal depois, com lerp suave
      const investidaAlvo = (c.alfa && c.investida === 'mirar') ? 0.3 : 0;
      c.inclinacaoInvestida += (investidaAlvo - c.inclinacaoInvestida) * Math.min(1, dt * 8);
      if (congelado) continue;
      let destino, velocidade;
      // Comedor Alfa: 20% mais rápido que o Comedor comum, em patrulha
      // e em perseguição (o multiplicador vive no evento, não no global)
      const multAlfa = c.alfa ? EVENTOS.alfa.vel : 1;
      // 👹 a névoa quebra a investida: sem ver o jogador, o Alfa perde
      // a mira — ele vai até onde viu o jogador pela última vez, como
      // qualquer Comedor, e a investida não atravessa a nuvem (sair da
      // nuvem rearma a recarga do zero, como se a investida nunca
      // tivesse começado)
      if (semVisao && c.alfa && c.investida !== 'nenhuma') { c.investida = 'nenhuma'; c.investidaEspera = 0; }
      if (semVisao && c.perseguindo) {
        // perseguidor sem ver o jogador: guarda onde viu ele pela última
        // vez e voa até lá em velocidade de patrulha — sem o "cheiro"
        // fresco, ele não corre mais atrás do jogador
        if (!c.ultimoVisto) { c.ultimoVisto = player.position.clone(); c.perdeuDesde = agora; }
        destino = c.ultimoVisto; velocidade = velPatrulha * multAlfa * multLV; c.interceptando = false;
      } else if (semVisao) {
        // em patrulha e sem enxergar o jogador escondido: continua a
        // ronda sem começar perseguição (com farejo, como em céu aberto)
        const pat = destinoPatrulha(c, agora, multAlfa);
        destino = pat.destino; velocidade = pat.velocidade; c.interceptando = false;
      } else {
        // céu aberto: o rastro guardado não vale mais (o jogador está visível)
        c.ultimoVisto = null; c.perdeuDesde = 0;
        const perseguindo = distJogador < 20;
        // Guia de primeira vez: o primeiro Comedor que persegue explica
        // o perigo e o Pó do Sono na hora — nunca antes (a Noite 1 não
        // tem Comedores, então a dica só aparece a partir da Noite 2)
        if (perseguindo && !c.perseguindo) mostrarGuia('comedor');
        if (perseguindo && !c.perseguindo && agora - c.rugiuEm > 5000) { Audio3.rugido(); c.rugiuEm = agora; }
        // 🧚 o tremor do rugido começa em TODA perseguição, não só
        // quando o som toca (o rugido tem 5s de espera entre um e outro)
        if (perseguindo && !c.perseguindo) c.tremorAte = agora + PERSONAGENS.comedor.tremorDuracao * 1000;
        c.perseguindo = perseguindo;
        if (perseguindo) {
          // 🧭 a caçada cancela o farejo — o Comedor não para no meio
          // da perseguição para cheirar o ar
          c.pausaAte = 0;
          // 👹 personalidades: o papel na caçada é da personalidade,
          // não do índice entre os que perseguem (Pac-Man: cada
          // fantasma tem um jeito próprio — o Caçador vai direto, o
          // Emboscador corta o caminho, o Volúvel flanqueia pelo
          // outro lado do Caçador e o Tímido recua quando chega
          // perto demais). O papel não muda no meio da caçada: o
          // "!" do interceptador e do flanqueador fica aceso
          // enquanto eles cortam o caminho, e o Alfa (Caçador)
          // nunca intercepta — a investida dele vale sempre que
          // ele caça. Antes, o papel vinha do índice (o 1º ia
          // direto, os outros interceptavam) e mudava quando o 1º
          // desistia — agora quem é quem se lê na cor dos olhos.
          const P = PERSONALIDADES[c.personalidade] || PERSONALIDADES.cacador;
          const L = IA_COMEDORES.pincaLimite;
          if (c.personalidade === 'timido' && distJogador < P.medoDist && agora >= (c.medoProximoAte || 0)) {
            c.medoAte = agora + P.medoDuracao * 1000;
            c.medoProximoAte = agora + (P.medoDuracao + P.medoRecarga) * 1000;
          }
          if (c.personalidade === 'timido' && agora < (c.medoAte || 0)) {
            // com medo: foge do jogador (15u para longe, preso aos
            // limites do voo) em velocidade de patrulha — não rouba
            // nem intercepta enquanto recua; o destino é recalculado
            // a cada frame, então ele foge de verdade, não para num ponto
            const afastar = pos.clone().sub(player.position); afastar.y = 0;
            if (afastar.lengthSq() < 0.01) afastar.set(1, 0, 0);
            afastar.normalize();
            c.alvoPrevisto.set(
              Math.max(-L.x, Math.min(L.x, pos.x + afastar.x * 15)),
              Math.max(L.yMin, Math.min(L.yMax, pos.y)),
              Math.max(-L.z, Math.min(L.z, pos.z + afastar.z * 15)));
            destino = c.alvoPrevisto; velocidade = velPatrulha * multAlfa * multLV; c.interceptando = false;
          } else if (c.personalidade === 'emboscador') {
            // corta o caminho: mira onde o jogador vai estar
            destino = pontoPrevisto(c, distJogador, multLV);
            velocidade = velPerseguicao * multAlfa * multLV; c.interceptando = true;
          } else if (c.personalidade === 'voluvel') {
            // flanqueia: mira o espelho do Caçador em relação ao
            // jogador — o ponto do outro lado, a flancoDist — para
            // vir de onde o jogador não está olhando (Inky: o alvo
            // dele nasce da posição do Blinky). Sem Caçador caçando,
            // corta o caminho como o Emboscador.
            const cac = comedores3d.find(o => o !== c && o.personalidade === 'cacador' && o.perseguindo);
            if (cac) {
              const espelho = player.position.clone().sub(cac.grupo.position); espelho.y = 0;
              if (espelho.lengthSq() < 1) {
                destino = pontoPrevisto(c, distJogador, multLV);
              } else {
                espelho.normalize();
                c.alvoPrevisto.set(
                  Math.max(-L.x, Math.min(L.x, player.position.x + espelho.x * P.flancoDist)),
                  Math.max(L.yMin, Math.min(L.yMax, player.position.y)),
                  Math.max(-L.z, Math.min(L.z, player.position.z + espelho.z * P.flancoDist)));
                destino = c.alvoPrevisto;
              }
            } else {
              destino = pontoPrevisto(c, distJogador, multLV);
            }
            velocidade = velPerseguicao * multAlfa * multLV; c.interceptando = true;
          } else {
            // Caçador (e o Alfa): vai direto ao jogador
            destino = player.position; velocidade = velPerseguicao * multAlfa * multLV; c.interceptando = false;
          }
        } else {
          c.interceptando = false;
          const pat = destinoPatrulha(c, agora, multAlfa);
          destino = pat.destino; velocidade = pat.velocidade;
        }
        // 👹 Investida do Alfa: o Alfa é o único Comedor que ataca de
      // verdade — em vez de só voar atrás do jogador, ele para, mira e
      // investe em linha reta, sem virar (Boss Fight Atlas: "Charge —
      // the boss aims, locks its direction, and charges forward. It
      // cannot turn after the lock"). O ritmo é mirar → investir →
      // recuperar: na mira ele paira brilhando roxo (o telegraph — dá
      // para ver E ouvir, e desviar para o lado); na investida ele voa
      // para o ponto travado (posição + velocidade do jogador ×
      // antecipação, preso aos limites do voo) e não vira mais; na
      // recuperação ele para e o jogador ganha a abertura para fugir.
      // Só investe quando é o perseguidor direto (nunca interceptando
      // na pinça — o papel dele na caçada não muda no meio da
      // investida), na faixa de distância da config e com a recarga
      // pronta. O relógio é por dt, então congela na pausa e no modo
      // foto (a função só roda com o jogo em andamento). Desviar de
      // uma investida conta nas estatísticas e no resumo da noite — é
      // a vitória pequena dentro do evento. O roubo continua igual:
      // se o Alfa te alcançar na investida, ele rouba como sempre.
      if (c.alfa) {
        const INV = EVENTOS.alfa.investida;
        if (c.investida === 'nenhuma') {
          c.investidaEspera += dt;
          if (perseguindo && !c.interceptando && c.investidaEspera >= INV.recarga
              && distJogador >= INV.distMin && distJogador <= INV.distMax) {
            c.investida = 'mirar'; c.investidaTempo = 0; c.investidaRoubou = false;
            Audio3.alfaMirar();
            if (!c.investidaAvisada) {
              c.investidaAvisada = true;
              msg('👹 O Comedor Alfa vai investir! Desvie para o lado!', 2600);
            }
          }
        } else if (c.investida === 'mirar') {
          c.investidaTempo += dt;
          destino = pos; velocidade = 0; // paira, mirando
          c.interceptando = false;
          if (c.investidaTempo >= INV.mirar) {
            // trava a mira: para onde o jogador vai estar (não onde
            // está — a antecipação é o que torna a investida perigosa,
            // e virar de repente é o que quebra ela, como na pinça)
            const L = IA_COMEDORES.pincaLimite;
            c.investidaAlvo.set(
              Math.max(-L.x, Math.min(L.x, player.position.x + vel.x * INV.antecipacao)),
              Math.max(L.yMin, Math.min(L.yMax, player.position.y + vel.y * INV.antecipacao)),
              Math.max(-L.z, Math.min(L.z, player.position.z + vel.z * INV.antecipacao)));
            c.investida = 'investir'; c.investidaTempo = 0;
            Audio3.alfaInvestida();
          }
        } else if (c.investida === 'investir') {
          c.investidaTempo += dt;
          destino = c.investidaAlvo; velocidade = INV.vel; // sem virar: a direção travou na mira
          c.interceptando = false;
          if (pos.distanceTo(c.investidaAlvo) < 1 || c.investidaTempo >= INV.duracaoMax) {
            // fim da investida: chegou (ou passou do tempo) sem roubar —
            // o jogador desviou, e o desvio conta
            if (!c.investidaRoubou) {
              investidasNoite++;
              save.estatisticas.investidas = (save.estatisticas.investidas || 0) + 1;
              // 📈 desviar da investida do Alfa também rende XP
              ganharXp(NIVEL.xp.investida);
              // 🎯 Missões: o desvio conta para a missão de investidas
              registrarMissao('investida', 1);
              Save.save(save);
            }
            c.investida = 'recuperar'; c.investidaTempo = 0;
          }
        } else if (c.investida === 'recuperar') {
          c.investidaTempo += dt;
          destino = pos; velocidade = 0; // recupera o fôlego, parado
          c.interceptando = false;
          if (c.investidaTempo >= INV.recuperar) { c.investida = 'nenhuma'; c.investidaEspera = 0; }
        }
      }
      }
      const dir = destino.clone().sub(pos); dir.y *= 0.7;
      const dist = dir.length();
      if (dist > 0.01) {
        dir.normalize();
        pos.addScaledVector(dir, Math.min(dist, velocidade * dt));
        const alvoRumo = Math.atan2(dir.x, dir.z) - Math.PI / 2;
        c.grupo.rotation.y += ((alvoRumo - c.grupo.rotation.y + Math.PI * 3) % (Math.PI * 2) - Math.PI) * Math.min(1, dt * 4);
      }
      // 🧭 farejando, o Comedor gira devagar olhando ao redor — é o
      // sinal legível de que ele parou para cheirar o ar (o balanço
      // de flutuação continua, então ele paira, não congela)
      if (agora < c.pausaAte) c.grupo.rotation.y += IA_COMEDORES.farejoGiro * dt;
      pos.y += Math.sin(c.fase * 0.7) * dt * 1.2;
      // 💡 o Comedor apaga o poste por onde passa: a luz da rua some
      // onde o perigo esteve — mas um Comedor só apaga um poste a cada
      // 8s, para a escuridão se espalhar aos poucos em vez de apagar o
      // bairro todo de uma vez. O congelado pelo Pó não apaga (este
      // trecho vem depois do "continue" do congelado, de propósito).
      if (agora - (c.apagouEm || 0) >= POSTES.apagarRecarga) {
        for (const p of postes3d) {
          if (p.aceso && pos.distanceTo(p.lampPos) <= POSTES.apagarDist) {
            apagarPoste(p); c.apagouEm = agora; break;
          }
        }
      }
      // perdeu o rastro: chegou onde viu o jogador pela última vez sem
      // encontrar nada, ou passou o tempo sem ver o jogador. Na zona
      // segura, o rastro se perde do mesmo jeito — mas sem contar fuga
      // na névoa (pelaZona = protegido sem névoa; com névoa junto, a
      // fuga conta como névoa, como antes).
      if (semVisao && c.perseguindo && (dist < 3 || agora - c.perdeuDesde >= NUVENS.perderRastroEm)) perderRastro(c, protegido && !escondido);
      // roubo: o Comedor te pegou — rouba um sonho e zera o combo da
      // noite. Escondido na névoa, o Comedor não te acha: sem roubo.
      // Protegido na zona segura, também não: sem visão, sem roubo
      // (nem o susto da mochila vazia — a zona é refúgio de verdade).
      // O Alfa é maior (escala 1,35), então o alcance do roubo dele é
      // um pouco maior também — na mesma proporção do corpo dele.
      const alfaRoubouAntes = alfaRoubou, bolhasAntes = bolhasRestantes;
      if (!semVisao && agora > invulneravelAte && distJogador < 2.6 * (c.alfa ? EVENTOS.alfa.escala : 1)) aplicarRoubo(c);
      // 👹 roubo (ou Bolha estourada) no meio da investida: a investida
      // acaba ali — sem contar desvio (o jogador não desviou, foi pego
      // ou se protegeu) e sem deixar o Alfa investindo para o nada. Na
      // mira, o roubo só marca a investida (o Alfa ainda investe — ele
      // acabou de roubar e o jogador está invulnerável por 2,5s, então
      // a investida não pode roubar de novo; o desvio não conta).
      if (c.alfa && (c.investida === 'mirar' || c.investida === 'investir')
          && (alfaRoubou !== alfaRoubouAntes || bolhasRestantes !== bolhasAntes)) {
        c.investidaRoubou = true;
        if (c.investida === 'investir') { c.investida = 'recuperar'; c.investidaTempo = 0; }
      }
    }
  }

  // Um Comedor te pegou: rouba um sonho da mochila e zera o combo da noite.
  // Na Noite Infinita, também tira 1 ❤; sem vidas, a corrida acaba.
  function aplicarRoubo(c) {
    const pos = c.grupo.position;
    // Bolha de Sonho: se ainda houver cargas, a bolha estoura no lugar do
    // jogador — nada é roubado, o combo fica e, na Noite Infinita, não
    // perde ❤. O Comedor é empurrado para longe e o jogador fica
    // invulnerável por 2,5s. Um roubo bloqueado não conta como roubo para
    // o desafio "noite sem roubos" nem para as estatísticas.
    if (bolhasRestantes > 0) {
      bolhasRestantes--;
      if (bolhaMesh) bolhaMesh.visible = bolhasRestantes > 0;
      invulneravelAte = performance.now() + 2500;
      if (navigator.vibrate) navigator.vibrate(40);
      explosaoMagica(player.position.clone(), 0x9fe8ff, 24, 4.5);
      Audio3.bolha();
      const empurrao = c.grupo.position.clone().sub(player.position).normalize().multiplyScalar(9);
      c.grupo.position.add(empurrao);
      c.perseguindo = false;
      msg(`🫧 A Bolha de Sonho estourou e protegeu você!${bolhasRestantes > 0 ? ` Restam ${bolhasRestantes} bolha${bolhasRestantes > 1 ? 's' : ''}!` : ' Era a última bolha!'}`, 2600);
      atualizarHUD();
      return;
    }
    // Comedor Alfa: se ele roubou, não há bônus de fuga quando ele for
    // embora — a marca fica aqui (depois do bloqueio da Bolha, que não
    // conta como roubo e mantém o bônus vivo)
    if (c.alfa) alfaRoubou = true;
    // 😖 o entregador SENTE o roubo: braços caem, corpo murcha e treme,
    // sopro lilás ao redor dele e o som do susto — com a mochila vazia
    // também (antes o som só tocava quando havia sonho para roubar).
    // A Bolha, acima, já retornou: o roubo bloqueado não é roubo e tem
    // a festa própria dela (o estouro azul), sem susto.
    iniciarReacaoRoubo();
    cancelarComemoracaoPirilampo(); // 😖 o susto vale mais que a festa do Pirilampo
    roubosNaNoite++; // a noite deixa de ser "limpa" para o Desafio Diário
    // 🛫 um roubo de verdade quebra o rasante em andamento — o feito
    // não sobrevive ao Comedor (o bloqueio da Bolha, acima, não conta
    // como roubo e mantém o relógio vivo: a bolha protegeu o voo)
    zerarRasante();
    invulneravelAte = performance.now() + 2500;
    if (navigator.vibrate) navigator.vibrate([60, 40, 60]);
    explosaoMagica(pos.clone(), 0x8a2be2, 20, 4);
    const tinhaCombo = comboAtual >= 2;
    comboAtual = 0;
    save.estatisticas.roubos++;
    Save.save(save);
    if (modoInfinito) vidasInfinito--;
    const textoVidas = modoInfinito
      ? (vidasInfinito > 0 ? ` Restam ${vidasInfinito} ❤!` : ' Sem ❤!')
      : '';
    if (mochila.length) {
      const roubado = mochila.pop();
      msg(`Um Comedor roubou o sonho "${SONHOS.find(s => s.id === roubado).nome}"!${tinhaCombo ? ' Combo perdido!' : ''}${textoVidas} Volte à Agência.`, 2800);
    } else {
      msg('Um Comedor te alcançou, mas a mochila estava vazia!' + (tinhaCombo ? ' Combo perdido!' : '') + textoVidas, 2400);
    }
    // empurrão para dar chance de fuga
    const fuga = player.position.clone().sub(pos).normalize().multiplyScalar(6);
    player.position.add(fuga);
    atualizarHUD();
    if (modoInfinito && vidasInfinito <= 0) fimDaNoiteInfinito('roubo');
  }

  // ================= MÚSICA REATIVA =================
  // 🎵 A batida da tensão segue o perigo: 2 = um Comedor persegue (o
  // ouvido avisa antes do olho, inclusive quando o Comedor está atrás
  // da câmera), 1 = um Comedor está perto sem perseguir (a mesma
  // distância do aviso do Pirilampo — o ouvido avisa junto com o
  // vaga-lume), 0 = céu limpo. Congelado pelo Pó do Sono, os Comedores
  // estão parados — sem tensão. Esta função só roda com o jogo rodando
  // e sem pausa, então o pulso congela na pausa e no modo foto junto
  // com o resto, e some no fim da noite com zerarTensao().
  function atualizarMusicaReativa(dt, agora) {
    let nivel = 0;
    if (agora >= congeladoAte && player) {
      for (const c of comedores3d) {
        if (c.perseguindo) { nivel = 2; break; }
        if (c.grupo.position.distanceTo(player.position) < MUSICA_REATIVA.raioAlerta) nivel = 1;
      }
    }
    Audio3.tensao(nivel, dt);
  }

  // 🌙 Sons da noite: a cama de grilos e o pio da coruja só existem
  // durante o voo — esta função só roda no bloco jogando && !pausado do
  // loop, então congela na pausa e no modo foto junto com o resto, e
  // some no menu e no fim da noite com zerarAmbiente(). Na chuva (noites
  // 2–4), os grilos cantam mais baixo e a coruja pia menos.
  // ☀️ De dia a função continua rodando (o dia também voa), mas passa
  // emDia para a ambiência: os grilos calam, a coruja dorme e quem
  // canta é o pássaro — a manhã tem som próprio, não o da noite.
  function atualizarAmbiente(dt) {
    Audio3.ambiente(dt, (cfg && cfg.chuva) > 0, emDia);
  }

  // ⚡ Trovão distante: só nas noites de chuva, em intervalos
  // irregulares (25–60s, sorteados — nunca metrônomo). O clarão vem
  // primeiro e o estrondo chega 1–3s depois, como na vida real. Só roda
  // no bloco jogando && !pausado do loop, então congela na pausa e no
  // modo foto junto com a ambiência; a noite nova agenda o primeiro
  // trovão e o fim/menu zeram tudo com resetarTrovao(). Sem chuva não
  // há trovão — e se o clarão estiver acontecendo quando a chuva some,
  // ele é cancelado (a chuva só some no fim da noite, que reseta).
  function atualizarTrovao(dt) {
    if (chuvaIntensidade <= 0) { if (trovaoTempo >= 0) resetarTrovao(); return; }
    // o estrondo chega depois do clarão — a luz viaja mais rápido que
    // o som. O relógio do som anda sozinho, mesmo depois do clarão
    // apagar (o clarão dura 0,9s e o estrondo chega 1–3s depois dele);
    // se ele vivesse dentro do ramo do clarão, o som nunca dispararia.
    if (trovaoSomEm >= 0) {
      trovaoSomEm -= dt;
      if (trovaoSomEm <= 0) { trovaoSomEm = -1; Audio3.trovao(); }
    }
    if (trovaoTempo < 0) {
      trovaoProximoEm -= dt;
      if (trovaoProximoEm > 0) return;
      trovaoTempo = 0;
      trovaoSomEm = TROVAO.atrasoSomMin + Math.random() * (TROVAO.atrasoSomMax - TROVAO.atrasoSomMin);
      return;
    }
    trovaoTempo += dt;
    // o clarão: dois pulsos lentos em 0,9s — sobe rápido, cai, sobe
    // menos e apaga. Nunca um estrobo: o pico é modesto, o evento é
    // raro (25–60s) e o envelope é todo em rampa, sem corte seco.
    const f = trovaoTempo / TROVAO.flashDuracao;
    if (f < 0.15) trovaoNivel = f / 0.15;
    else if (f < 0.4) trovaoNivel = 1 - (f - 0.15) / 0.25 * 0.7;
    else if (f < 0.55) trovaoNivel = 0.3 + (f - 0.4) / 0.15 * 0.5;
    else if (f < 1) trovaoNivel = 0.8 * (1 - (f - 0.55) / 0.45);
    else { trovaoNivel = 0; trovaoTempo = -1; trovaoProximoEm = TROVAO.intervaloMin + Math.random() * (TROVAO.intervaloMax - TROVAO.intervaloMin); }
  }
  // zera o trovão (noite nova, fim de noite/corrida, menu): o clarão
  // apaga, o estrondo pendente some e o primeiro da próxima noite é
  // sorteado de novo (12–30s depois do início).
  function resetarTrovao() {
    trovaoProximoEm = TROVAO.primeiroMin + Math.random() * (TROVAO.primeiroMax - TROVAO.primeiroMin);
    trovaoTempo = -1; trovaoSomEm = -1; trovaoNivel = 0;
  }

  // ================= LOOP PRINCIPAL =================
  const camAlvo = new THREE.Vector3();
  // ================= DESEMPENHO (FPS + QUALIDADE AUTOMÁTICA) ==============
  // 📊 Medidor de FPS com qualidade automática (Missão 02, Fase F,
  // 2026-12-07): o jogo não media nada — nenhuma decisão de desempenho
  // tinha dado real. O medidor conta os quadros numa janela de 1s e a
  // qualidade cai em níveis quando o FPS fica baixo por 2 janelas
  // seguidas, e só volta a subir depois de 8 janelas boas seguidas.
  function sombrasEfetivas() {
    // a sombra efetiva é o E entre a escolha do jogador e o nível de
    // qualidade em vigor: a automática nunca liga uma sombra que o
    // jogador desligou, e nunca grava nada no save (o nível é só da
    // sessão — na próxima abertura o jogo começa na qualidade total).
    const nv = DESEMPENHO.niveis[desempenho.nivel] || DESEMPENHO.niveis[0];
    return !!(save && save.config.sombras) && nv.sombras;
  }
  // o rótulo do botão de sombras tem 3 estados (primeiro teste real
  // no navegador, 2026-12-07): LIGADAS (preferência + nível com
  // sombras), PAUSADAS (o jogador quer sombras, mas a qualidade
  // automática tirou — nível 2+) e DESLIGADAS (o jogador desligou).
  // Antes o rótulo só mostrava o efetivo: com a automática em N2/N3,
  // clicar no botão mudava só a preferência e o rótulo ficava em
  // DESLIGADAS para sempre — o botão parecia morto.
  function rotuloSombras() {
    if (!save || !save.config.sombras) return 'DESLIGADAS';
    return sombrasEfetivas() ? 'LIGADAS' : 'PAUSADAS';
  }
  function aplicarQualidade(nivel) {
    // troca o nível de qualidade entre quadros (nunca no meio de um
    // render): o pixelRatio corta o custo de preenchimento — o maior
    // multiplicador de GPU no celular — e o nível 2+ apaga as sombras
    // em tempo real. O setPixelRatio do Three já reaplica o tamanho do
    // buffer sozinho (r128 chama setSize por dentro). A escolha do
    // jogador em save.config.sombras não muda: só a sombra efetiva.
    desempenho.nivel = Math.max(0, Math.min(DESEMPENHO.niveis.length - 1, nivel));
    const nv = DESEMPENHO.niveis[desempenho.nivel];
    if (renderer) renderer.setPixelRatio(Math.min(devicePixelRatio, nv.tetoPixelRatio));
    if (luzLua) luzLua.castShadow = sombrasEfetivas();
    desempenho.janelasBaixas = 0; desempenho.janelasAltas = 0;
    // o botão de sombras das Configurações mostra o estado EFETIVO
    // (como na hospedada): se o nível mudou com as Configurações
    // abertas, o rótulo acompanha na hora em vez de ficar velho até o
    // próximo clique — a preferência do jogador não muda, só o texto.
    const elSombras = $('cfg-sombras');
    if (elSombras) elSombras.textContent = rotuloSombras();
  }
  function registrarQuadro(agora, dt) {
    // o medidor: acumula o dt (já limitado a 0,05s pelo loop — um
    // engasgo isolado vale no máximo 50ms na média) e, a cada janela
    // de 1s, tira a média dos quadros. A decisão só existe com a
    // qualidade automática ligada e depois do aquecimento; sem ela, o
    // medidor só alimenta o mostrador de FPS. No meio (entre os dois
    // pisos) os contadores zeram — uma janela boa no meio de duas
    // ruins não deixa a queda acumular aos poucos.
    if (!desempenho.inicio) desempenho.inicio = agora;
    desempenho.quadros++;
    desempenho.acumMs += dt * 1000;
    if (desempenho.acumMs < DESEMPENHO.janelaMs) return;
    const fps = desempenho.quadros / (desempenho.acumMs / 1000);
    desempenho.fps = fps;
    if (!desempenho.pior || fps < desempenho.pior) desempenho.pior = fps;
    desempenho.quadros = 0; desempenho.acumMs = 0;
    // 📊 o chip também SINCRONIZA o display a cada janela: depois de
    // recarregar a página, o mostrarFps vem LIGADO do save mas o chip
    // nasce com display:none no HTML — só o clique no botão mudava o
    // display, então o chip nunca reaparecia na noite seguinte (achado
    // do primeiro teste real no navegador, 2026-12-07).
    const elFps = $('hud-fps');
    if (elFps) elFps.style.display = (save && save.config.mostrarFps) ? 'inline-block' : 'none';
    if (save && save.config.mostrarFps && elFps) {
      elFps.textContent = `${Math.round(fps)} FPS${desempenho.nivel > 0 ? ' · Q' + desempenho.nivel : ''}`;
    }
    if (!save || !save.config.qualidadeAuto) return;
    if (agora - desempenho.inicio < DESEMPENHO.aquecimentoMs) return;
    if (fps < DESEMPENHO.pisoBaixo) {
      desempenho.janelasBaixas++; desempenho.janelasAltas = 0;
      if (desempenho.janelasBaixas >= DESEMPENHO.janelasParaDescer && desempenho.nivel < DESEMPENHO.niveis.length - 1) {
        desempenho.ultimoNivel = desempenho.nivel;
        aplicarQualidade(desempenho.nivel + 1);
      }
    } else if (fps > DESEMPENHO.pisoAlto) {
      desempenho.janelasAltas++; desempenho.janelasBaixas = 0;
      if (desempenho.janelasAltas >= DESEMPENHO.janelasParaSubir && desempenho.nivel > 0) {
        desempenho.ultimoNivel = desempenho.nivel;
        aplicarQualidade(desempenho.nivel - 1);
      }
    } else {
      desempenho.janelasBaixas = 0; desempenho.janelasAltas = 0;
    }
  }

  function loop() {
    requestAnimationFrame(loop);
    quadroLoop();
  }
  // 🧰 quadro do loop real, extraído para o gancho passo() de teste
  // (2026-12-08): o corpo é o mesmo, só mudou de endereço — o loop
  // continua chamando quadroLoop() a cada quadro, e o gancho passo()
  // chama o mesmo quadro com o portão da pausa. Sem a extração, o
  // gancho teria que duplicar o ramo do jogo ou chamar loop() e
  // agendar um quadro a mais.
  function quadroLoop() {
    const dt = Math.min(0.05, relogio.getDelta());
    const agora = performance.now();
    registrarQuadro(agora, dt);
    const t = agora / 1000;

    // nuvens sempre se movem (menu também vive); o vento da noite as empurra mais rápido
    const ventoNuvem = 1 + Math.hypot(ventoAtual.x, ventoAtual.z) * 0.15;
    for (const n of nuvens) { n.position.x += n.userData.vel * ventoNuvem * dt; if (n.position.x > 95) n.position.x = -95; }
    // 🌌 estrelas cintilando: as duas camadas respiram fora de fase —
    // de dia elas apagam (o sol está no céu; iniciarDia já zerou as
    // duas e o ramo do dia mantém o zero).
    if (emDia && !entardecerAtivo) {
      if (estrelasMatA) estrelasMatA.opacity = 0;
      if (estrelasMatB) estrelasMatB.opacity = 0;
    } else if (entardecerAtivo) {
      // 🌇 no pôr-do-sol as estrelas voltam com a noite: apagadas na
      // 1ª metade (dia → entardecer) e subindo na 2ª (entardecer →
      // noite), no mesmo ritmo do céu — o kEstrelas é o progresso da
      // 2ª fase com suavização, lido do entardecerK (que congela na
      // pausa, como o resto do entardecer).
      const tB = Math.min(1, Math.max(0, (entardecerK - DIA.porSolFaseCeu) / (1 - DIA.porSolFaseCeu)));
      const kEst = tB * tB * (3 - 2 * tB);
      if (estrelasMatA) estrelasMatA.opacity = Math.min(1, (0.55 + 0.3 * Math.sin(t * 0.7)) * kEst);
      if (estrelasMatB) estrelasMatB.opacity = Math.min(1, (0.65 + 0.3 * Math.sin(t * 1.1 + 2)) * kEst);
    } else {
      // 🌑 sem lua as estrelas brilham mais forte: a opacidade das
      // duas camadas é multiplicada (travada em 1,0 — o teto achata
      // o pico da onda, não o brilho; o mínimo sobe junto, então o
      // céu nunca apaga por baixo).
      const fEst = eventoAtivo === 'semLua' ? EVENTOS.semLua.estrelaMult : 1;
      if (estrelasMatA) estrelasMatA.opacity = Math.min(1, (0.55 + 0.3 * Math.sin(t * 0.7)) * fEst);
      if (estrelasMatB) estrelasMatB.opacity = Math.min(1, (0.65 + 0.3 * Math.sin(t * 1.1 + 2)) * fEst);
    }
    // marcadores pulsando: cada tipo de sonho brilha do seu jeito — o
    // pulso, o balanço e o anel contam o tipo de longe, sem ler a placa.
    // O dourado e o relâmpago mantêm o pulso próprio deles (o estado
    // grita mais alto que o tipo); o especial usa o ritmo do tipo dele
    for (const c of casas3d) {
      if (c.marcador) {
        const u = c.marcador.userData;
        const p = u.perfil || ORBES.voar;
        const ehDourado = u.dourado, ehRelampago = u.relampago;
        c.marcador.position.y = u.baseY + Math.sin(t * 2 + c.x) * (ehDourado || ehRelampago ? 0.45 : p.balanco);
        // 🪟 a placa é uma placa de verdade, presa à fachada: não balança
        // com o orbe — sem esta compensação ela subiria e desceria junto
        // com o grupo (±0,45u) e pareceria flutuar na parede. O orbe, o
        // anel e a luz balançam; a placa fica parada no mundo.
        if (u.placaObj) u.placaObj.position.y = u.placaLocalY - (c.marcador.position.y - u.baseY);
        u.anel.rotation.z += dt * (ehDourado || ehRelampago ? 1.4 : p.anel);
        // o dourado pulsa mais forte e as faíscas orbitam o orbe; o
        // relâmpago pulsa ainda mais rápido, para gritar "pressa!"
        const s = ehDourado ? 1.12 + Math.sin(t * 3 + c.x) * 0.18
          : ehRelampago ? 1.08 + Math.sin(t * 5 + c.x) * 0.22
          : 1 + p.amp * (2 * ondaOrbe(p.forma, t * p.freq * Math.PI * 2 + c.x) - 1);
        u.orbe.scale.set(s, s, s);
        if (u.faiscas) u.faiscas.rotation.y += dt * 1.6;
      }
    }
    atualizarParticulas(dt);
    atualizarChuva(dt); // a chuva cai mesmo com o jogo pausado (é ambiente)

    if (player) {
      // batida das asas e flutuação
      const flap = jogando ? 14 : 6;
      asas.forEach(a => a.piv.rotation.x = Math.sin(t * flap) * 0.85 * a.lado);
      // 🧚 Personagens com vida: o cachecol esvoaça e os olhos piscam.
      // A onda viaja elo a elo (defasagem) e a amplitude cresce com a
      // velocidade — parado, balança de leve; em turbo, estica para
      // trás e tremula. O caimento cai com a velocidade: o tecido
      // "deita" para trás em vez de ficar pendurado.
      const fVel = Math.min(1, vel.length() / PERSONAGENS.cachecol.velRef);
      const ampCachecol = PERSONAGENS.cachecol.ampBase + PERSONAGENS.cachecol.ampVel * fVel;
      const caimento = 0.25 - fVel * 0.2;
      cachecolSegs.forEach((piv, i) => {
        piv.rotation.z = caimento + Math.sin(t * PERSONAGENS.cachecol.freq - i * PERSONAGENS.cachecol.defasagem) * ampCachecol;
        piv.rotation.y = Math.sin(t * PERSONAGENS.cachecol.freq * 0.7 - i * PERSONAGENS.cachecol.defasagem) * ampCachecol * 0.6;
      });
      // piscar: a cada 2,5–5,5s os olhos fecham por 0,12s (o sorteio é
      // por piscar, para o ritmo não parecer metrônomo)
      if (agora > proximoPiscar) {
        piscandoAte = agora + PERSONAGENS.piscar.duracao * 1000;
        proximoPiscar = agora + PERSONAGENS.piscar.min * 1000 + Math.random() * (PERSONAGENS.piscar.max - PERSONAGENS.piscar.min) * 1000;
      }
      const piscando = agora < piscandoAte;
      olhosJogador.forEach(o => { o.olho.scale.y = piscando ? 0.12 : 1; o.brilho.scale.y = piscando ? 0.12 : 1; });
      // Asas Arco-íris: o matiz das asas gira sem parar enquanto voa
      if (save.asas && save.asas.equipada === 'arcoiris') {
        const matiz = (t * 0.08) % 1;
        asas.forEach(a => {
          if (!a.mat) return;
          a.mat.color.setHSL(matiz, 0.8, 0.62);
          a.mat.emissive.setHSL(matiz, 0.8, 0.55);
        });
      }
      player.position.y += 0; // voo livre controla o Y
      // a Bolha de Sonho pulsa devagar ao redor do jogador
      if (bolhaMesh && bolhaMesh.visible) {
        const s = 1 + Math.sin(t * 3) * 0.04;
        bolhaMesh.scale.set(s, s, s);
      }
    }

    if (setaGuia && !jogando) setaGuia.visible = false;
    // 🌅 durante a festa da vitória o ramo do jogando fica desligado
    // (o voo, os Comedores e o cronômetro param) e só a celebração anda
    if (jogando && player && !pausado && !celebrando) {
      // ☀️ no dia o relógio não anda: não há noite para acabar (o
      // cronômetro e o fim por tempo são da noite — o dia não tem prazo).
      if (!emDia) {
        tempoRestante -= dt;
        // o sol nasceu: na noite normal, a noite falha; na Infinita, a corrida acaba
        if (tempoRestante <= 0) { tempoRestante = 0; if (modoInfinito) fimDaNoiteInfinito('tempo'); else fimDaNoite(false); }
      }

      // --- entrada ---
      let ix = (teclas.ArrowRight || teclas.KeyD ? 1 : 0) - (teclas.ArrowLeft || teclas.KeyA ? 1 : 0) + joy.dx;
      let iz = (teclas.ArrowDown || teclas.KeyS ? 1 : 0) - (teclas.ArrowUp || teclas.KeyW ? 1 : 0) + joy.dy;
      // 🎯 direção firme: só o lateral é filtrado — é ele que vira o
      // avião, e é nele que mora o tremor do polegar no vidro. O
      // frente/trás fica cru, para a resposta imediata não mudar.
      const kLat = 1 - Math.exp(-dt * VOO.direcaoFirme.suavizacao);
      joyLateralSuave += (ix - joyLateralSuave) * kLat;
      ix = joyLateralSuave;
      // cone reto: um polegar até ~3,4° torto voa reto — o "reto" não
      // precisa ser perfeito para ser reto. Só vale com entrada firme
      // (o mesmo 0,15 que arma o rumoAlvo), para não comer a correção
      // do vento da Noite 4 (que pede ~10° de lateral).
      if (Math.hypot(ix, iz) > 0.15) {
        const angReto = Math.atan2(ix, -iz);
        if (Math.abs(angReto) < VOO.direcaoFirme.coneReto) ix = 0;
      }
      // joystick: cima = para longe da câmera (frente), baixo = para perto
      const frente = new THREE.Vector3(Math.sin(rumo), 0, Math.cos(rumo));
      const direita = new THREE.Vector3(frente.z, 0, -frente.x);
      const desejo = new THREE.Vector3()
        .addScaledVector(direita, ix)
        .addScaledVector(frente, -iz);
      if (desejo.length() > 1) desejo.normalize();
      let iy = (teclas.KeyR || botoesVoo.cima ? 1 : 0) - (teclas.KeyF || botoesVoo.baixo ? 1 : 0);

      let velMax = 13.5 * LOJA.asa.valor(save.niveis.asa);
      // Corrente de Sonho: dentro do tubo dourado o turbo recarrega
      // quase 3x mais rápido — a corrente é o "posto" do céu
      const correnteAtual = correnteSobJogador();
      const querTurbo = (botoesVoo.turbo || teclas.ShiftLeft || teclas.ShiftRight) && desejo.length() > 0.1;
      if (querTurbo && stamina > 0.02) {
        velMax *= 1.7; stamina = Math.max(0, stamina - dt / 1.8);
        // Guia de primeira vez: usar o turbo pela 1ª vez explica o que
        // ele faz e o que ele gasta (só aparece uma vez por save)
        mostrarGuia('turbo');
      }
      else stamina = Math.min(1, stamina + dt / (correnteAtual ? CORRENTES.recargaTurbo : 4));
      const tf = document.getElementById('turbo-fill'); if (tf) tf.style.width = (stamina * 100) + '%';
      // o turbo não passa do teto do vento (VENTO.velMax, 23 u/s — o
      // mesmo que a corrente já alcançava): a asa melhor cruza mais
      // rápido, o turbo leva qualquer asa ao teto.
      velMax = Math.min(velMax, VENTO.velMax);
      // ⚖️ afinação do teto por arrasto: o arrasto com entrada persegue
      // o teto — aceleracao / (teto × 1,14). Com o arrasto fixo antigo
      // (2.6), o equilíbrio era ~15,4 u/s: a Asa Nv.2 e a Nv.3 voavam
      // igual e o turbo dava só ~+14%, e a loja mentia (+25%/+50%).
      // Agora: Nv.1 cruza a 13,5, Nv.2 a 16,9, Nv.3 a 20,3 — exatamente
      // o que a loja promete — e o turbo a ~23. Os 14% de folga são o
      // desenho antigo preservado (15,4/13,5): com o equilíbrio acima
      // do teto, o clamp segura o cruzeiro firme contra vento e curvas;
      // na Nv.1 o arrasto volta a ser exatamente 2.6, como era. O
      // arrasto sem entrada não muda: soltar o joystick continua
      // freando com arrastoFreio (5.5), igual antes. O clamp
      // velMax + mergulhoExtra continua como backstop — o mergulho e
      // a corrente podem passar do cruzeiro, como já podiam.
      arrastoVoo = VOO.aceleracao / (velMax * 1.14);
      // Física do voo: aceleração maior (resposta imediata ao joystick)
      // e freio ao soltar — sem entrada o arrasto quase dobra, então o
      // jogador para rápido em vez de deslizar; subir/descer tem a mesma
      // força do voo horizontal (antes era 0.8x e subir parecia pesado)
      const temEntrada = desejo.length() > 0.01 || iy !== 0;
      vel.x += desejo.x * VOO.aceleracao * dt;
      vel.z += desejo.z * VOO.aceleracao * dt;
      vel.y += iy * VOO.aceleracao * VOO.vertical * dt;
      // a Corrente de Sonho empurra o jogador para cima enquanto ele
      // estiver dentro do tubo — o arrasto abaixo limita a subida, e o
      // teto do voo (y=20) segura o resto
      if (correnteAtual) vel.y += CORRENTES.elevacao * dt;
      // vento da noite empurra o voo de lado (o arrasto abaixo limita a deriva)
      vel.x += ventoAtual.x * dt;
      vel.z += ventoAtual.z * dt;
      // 🕊️ mergulho: descer em picada troca altura por velocidade — a
      // gravidade alimenta o voo ao longo da direção em que ele já vai
      // (só enquanto vel.y está abaixo do limiar; a corrente empurra para
      // cima, então dentro dela não há mergulho, e a flutuação idle não
      // chega nem perto do limiar)
      if (vel.y < MERGULHO.velYMin) {
        const sp = vel.length();
        if (sp > 1) vel.addScaledVector(vel, MERGULHO.gravidade * dt / sp);
      }
      // arrasto (sensação de peso): com entrada, voo solto — o arrasto
      // persegue o teto (arrastoVoo, calculado acima); sem entrada,
      // freio aerodinâmico — soltar o joystick é frear
      const arrasto = Math.exp(-dt * (temEntrada ? arrastoVoo : VOO.arrastoFreio));
      vel.multiplyScalar(arrasto);
      // 🕊️ o orçamento do mergulho: enche mergulhando, esvazia nivelado
      // e esvazia 2x mais rápido subindo forte — altura e velocidade são
      // um orçamento só (a subida "paga" a velocidade que o mergulho
      // "ganhou"). O teto de velocidade sobe junto com o orçamento, e o
      // embalo sobrevive ~1,7s depois da saída do mergulho — o bastante
      // para o "slingshot" (mergulhar e sair voando baixo e rápido, por
      // exemplo direto para o rasante), curto o bastante para não virar
      // velocidade grátis permanente.
      const mergulhando = vel.y < MERGULHO.velYMin;
      const subindoForte = vel.y > MERGULHO.velYSubida;
      if (mergulhando) {
        mergulhoExtra = Math.min(MERGULHO.extraMax, mergulhoExtra + MERGULHO.crescimento * dt);
        if (!mergulhoAtivo && mergulhoExtra >= 1) {
          mergulhoAtivo = true;
          Audio3.mergulho(); // o "fiu" do mergulho, uma vez por mergulho
          mostrarGuia('mergulho'); // ensina uma só vez por save
        }
      } else {
        mergulhoExtra = Math.max(0, mergulhoExtra - (subindoForte ? MERGULHO.decaimentoSubida : MERGULHO.decaimento) * dt);
        if (mergulhoExtra <= 0) mergulhoAtivo = false;
      }
      const rapidez = vel.length();
      if (rapidez > velMax + mergulhoExtra) vel.multiplyScalar((velMax + mergulhoExtra) / rapidez);
      player.position.addScaledVector(vel, dt);
      // 🌆 Limite do voo: o clamp é invisível — sem aviso, o jogador
      // para no vazio lilás sem entender por quê. Quando o clamp segura
      // de verdade (a posição mudou por causa dele), o aviso toca uma
      // vez por aproximação, com um "bump" grave e suave — o rearmamento
      // vive em atualizarLimiteVoo (afastar 6u de todas as bordas).
      const limXAntes = player.position.x, limZAntes = player.position.z;
      player.position.x = Math.max(-LIM.x, Math.min(LIM.x, player.position.x));
      player.position.z = Math.max(-LIM.z, Math.min(LIM.z, player.position.z));
      if ((player.position.x !== limXAntes || player.position.z !== limZAntes) && !limiteAvisado) {
        limiteAvisado = true;
        msg(LIMITE_VOO.msg, 2800);
        Audio3.limite();
      }
      player.position.y = Math.max(LIM.yMin, Math.min(LIM.yMax, player.position.y));
      // 🧱 colisão suave com casas e árvores: o bairro é sólido — o
      // jogador desliza pelas paredes em vez de atravessá-las
      resolverColisoes(agora);
      player.position.y += Math.sin(t * 2.2) * dt * 0.35; // flutuação idle
      // o chão continua valendo depois do empurrão e da flutuação: a
      // copa da árvore nunca afunda o jogador abaixo do piso do voo
      player.position.y = Math.max(LIM.yMin, Math.min(LIM.yMax, player.position.y));
      Audio3.vento(rapidez);
      // 💨 vento e velocidade visíveis: os traços correm para trás
      // conforme a velocidade — o voo rápido passa a parecer rápido
      atualizarVentoVisual(dt, rapidez);

      // --- rumo e inclinação ---
      if (desejo.length() > 0.15) rumoAlvo = Math.atan2(desejo.x, desejo.z);
      let dif = (rumoAlvo - rumo + Math.PI * 3) % (Math.PI * 2) - Math.PI;
      // 🎯 direção firme: a taxa de giro cresce com a potência do erro
      // de rumo — um polegar 10° torto virava ~50°/s (5 × 0,17 rad) e o
      // jogador corrigia para o outro lado, balançando de um lado para
      // o outro; agora vira ~5°/s e o giro grande continua rápido (teto
      // giroMax). Sem entrada o rumo assenta com a taxa linear de
      // antes, para não rastejar nos últimos graus. curva = 1 é o
      // comportamento antigo (só para o teste provar a diferença).
      if (desejo.length() > 0.15) {
        const g = 5 * Math.pow(Math.abs(dif), VOO.direcaoFirme.curva) / Math.pow(Math.PI / 2, VOO.direcaoFirme.curva - 1);
        giroAtual = Math.sign(dif) * Math.min(VOO.direcaoFirme.giroMax, g);
      } else {
        giroAtual = dif * 5;
      }
      rumo += giroAtual * dt;
      player.rotation.y = rumo;
      const entregando = agora < animEntregaAte;
      if (entregando) player.rotation.y += dt * 10; // giro especial da entrega
      // 🎉 o gesto de alegria anda junto com o giro: os braços sobem, o
      // corpo pula e estica enquanto o entregador gira — o relógio é de
      // dt, então congela na pausa e no modo foto com o resto do voo
      atualizarGesto(dt);
      // 😖 a reação ao roubo anda no mesmo lugar do gesto (e escreve
      // depois dele): enquanto o susto dura, ele vence a festa.
      atualizarReacaoRoubo(dt);
      // Inclinação (banking) nas curvas: o corpo inclina com a taxa de
      // giro de verdade, não com o erro de rumo — voando quase reto o
      // corpo fica nivelado, e no giro grande a inclinação chega ao
      // teto (giroMax × 0,2 ≈ bancoMax). Voar tem que parecer voar.
      const bancoAlvo = THREE.MathUtils.clamp(-giroAtual * 0.2, -VOO.bancoMax, VOO.bancoMax);
      player.rotation.z = THREE.MathUtils.lerp(player.rotation.z, bancoAlvo, dt * 6);
      // Arfagem: o nariz desce com a velocidade e sobe ao subir (vel.y > 0
      // empurra o nariz para cima), desce mais ao mergulhar — rotation.x
      // positivo é nariz para baixo no modelo, por isso o sinal negativo.
      const pitchAlvo = THREE.MathUtils.clamp(rapidez * 0.012, 0, 0.25)
        - THREE.MathUtils.clamp(vel.y * 0.03, -0.3, 0.3);
      player.rotation.x = THREE.MathUtils.lerp(player.rotation.x, pitchAlvo, dt * 4);

      // --- câmera suave atrás do personagem ---
      const tras = new THREE.Vector3(-Math.sin(rumo), 0, -Math.cos(rumo));
      // 🎥 a câmera respeita a Agência: voando perto dela (nascimento,
      // recarga), o letreiro de 13u ficava a ~9u da câmera e preenchia a
      // tela cortado ("NCIA DOS SONHOS") — e a câmera sentava na altura
      // do telhado (11,6u), colada no prédio. Perto, ela sobe e recua
      // (fator 1 colado, 0 a agenciaRaio); longe da Agência o voo não
      // muda nada. O fator é contínuo na posição do jogador e a câmera
      // já interpola o alvo, então não há pulo ao entrar ou sair da zona.
      const distAg = Math.hypot(player.position.x - agenciaPos.x, player.position.z - agenciaPos.z);
      proxAg = THREE.MathUtils.clamp(1 - distAg / CAMERA.agenciaRaio, 0, 1);
      camAlvo.copy(player.position).addScaledVector(tras, 11.5 + CAMERA.agenciaRecuo * proxAg).add(new THREE.Vector3(0, 5.5 + CAMERA.agenciaAltura * proxAg, 0));
      // A altura da câmera segue mais devagar que o plano horizontal: a
      // flutuação idle e as subidas/descidas curtas não balançam a tela,
      // e a subida ou o mergulho sustentado é acompanhado sem atraso.
      const taxaXZ = 1 - Math.exp(-dt * 3.2);
      const taxaY = 1 - Math.exp(-dt * CAMERA.suavizacaoVertical);
      camera.position.x += (camAlvo.x - camera.position.x) * taxaXZ;
      camera.position.z += (camAlvo.z - camera.position.z) * taxaXZ;
      camera.position.y += (camAlvo.y - camera.position.y) * taxaY;
      // Olhar à frente: quanto mais rápido, mais longe a câmera olha; e
      // agora o olhar também antecipa para onde o jogador vai subir ou
      // descer — subindo, a câmera olha para cima; mergulhando, para
      // baixo. Antes o olhar era sempre jogador.y + 1: numa subida
      // brusca o jogador voava para fora do topo da tela, e no mergulho
      // ele perdia as casas e o chão abaixo de vista.
      const olharDist = Math.min(VOO.olharFrente + rapidez * VOO.olharPorVelocidade, VOO.olharMax);
      const olharVertical = THREE.MathUtils.clamp(vel.y * CAMERA.antecipacao, -CAMERA.olharVerticalMax, CAMERA.olharVerticalMax);
      olharSuave.lerp(
        new THREE.Vector3(player.position.x - tras.x * olharDist, player.position.y + 1 + olharVertical, player.position.z - tras.z * olharDist),
        1 - Math.exp(-dt * 4));
      camera.lookAt(olharSuave);
      // Rolagem nas curvas: a câmera inclina com a taxa de giro de
      // verdade — o horizonte só gira quando o avião vira de verdade,
      // não quando o polegar treme (rolagemCurva agora é por rad/s de
      // giro). Sem enjoar (teto baixo, mesmo sinal do banking).
      camera.rotateZ(THREE.MathUtils.clamp(-giroAtual * CAMERA.rolagemCurva, -CAMERA.rolagemMax, CAMERA.rolagemMax));
      // FOV por velocidade: abre com a velocidade (e mais com o turbo),
      // devagar para não enjoar — a base depende da orientação (retrato
      // 76°, paisagem 58°), para enxergar para onde se voa nas duas.
      const fovAlvo = fovBase() + Math.min(rapidez / velMax, 1) * VOO.fovVelocidade
        + (querTurbo && stamina > 0.02 ? VOO.fovTurbo : 0);
      if (Math.abs(camera.fov - fovAlvo) > 0.05) {
        camera.fov += (fovAlvo - camera.fov) * Math.min(1, dt * 3);
        camera.updateProjectionMatrix();
      }

      // ☀️ os sistemas da noite não rodam no dia: tutorial, guia da
      // mochila, recarga/entregas, Comedores, postes, janelas de perigo,
      // música reativa, trovão, estrela cadente, fragmentos, correntes,
      // rasante, anéis, segredos, névoas e zona segura são da noite — no
      // dia o jogador só voa (o voo, a câmera, o limite, os rastros, os
      // reflexos, os jardins e os vaga-lumes escondidos continuam fora
      // deste bloco, como antes).
      // ☀️ A ambiência roda aqui, fora do bloco, porque tem ramo de dia:
      // de dia os grilos calam, a coruja dorme e quem canta é o pássaro
      // (atualizarAmbiente recebe emDia e escolhe o ramo).
      atualizarAmbiente(dt);
      if (!emDia) {
        // --- tutorial de voo: dicas vivas na Noite 1 (só para estreantes) ---
        atualizarTutorial(dt);

        // --- 🧳 guia da mochila vazia: com a mochila vazia, o caminho de volta à Agência ---
        atualizarGuiaMochila();

        // --- agência e entregas ---
        tentarRecarregar();
        casaPerto = null;
        let menor = 7;
        for (const c of casas3d) {
          if (!c.pedido || c.entregue) continue;
          const d = player.position.distanceTo(c.janelaPos);
          if (d < menor) { menor = d; casaPerto = c; }
        }
        // 📦 o botão ENTREGAR só convida quando o sonho está na mochila:
        // perto de uma casa cujo sonho o jogador NÃO carrega, a dica diz
        // qual sonho falta e onde buscar (a Agência) e o botão fica
        // apagado — sem isso, o jogador voava até a casa, apertava
        // ENTREGAR e só então descobria que faltava o sonho (o botão
        // verde e pulsante prometia uma entrega que não podia acontecer:
        // falsa affordance). O toque continua valendo: tentarEntregar()
        // mostra a mesma mensagem, para quem apertar mesmo assim.
        // ✨ o sonho criado é curinga: com ele na mochila, qualquer casa
        // convida — e a dica marca o curinga, para o jogador saber que
        // vai entregar o sonho criado, não o pedido.
        const temCriadoPerto = !!(casaPerto && !mochila.includes(casaPerto.pedido.id) && mochila.some(id => Criacao.ehCriado(id)));
        const temSonhoPerto = !!(casaPerto && (mochila.includes(casaPerto.pedido.id) || temCriadoPerto));
        const faltaSonho = !!(casaPerto && !temSonhoPerto);
        $('dica-entregar').style.display = casaPerto ? 'block' : 'none';
        if (casaPerto) $('dica-entregar').textContent = temSonhoPerto
          ? (casaPerto.dourado ? 'ENTREGAR ★ DOURADO' : casaPerto.relampago ? 'ENTREGAR ⚡ RELÂMPAGO' : casaPerto.cadeia ? 'ENTREGAR 🔗 CADEIA' : temCriadoPerto ? '✨ ENTREGAR' : 'ENTREGAR')
          : '🧳 Falta o sonho de ' + casaPerto.pedido.nome + ' — volte à Agência';
        // a dica apagada quando falta o sonho: sem o verde que convida e
        // sem o pulo (o estado "falta o sonho" se lê antes do toque)
        $('dica-entregar').style.background = faltaSonho ? 'linear-gradient(180deg,#5a6a8c,#3c4a66)' : '';
        $('dica-entregar').style.color = faltaSonho ? '#dbe4f5' : '';
        $('dica-entregar').style.animation = faltaSonho ? 'none' : '';
        // botão dourado quando a casa perto é a do sonho dourado, vermelho quando é relâmpago, verde-menta quando é cadeia; apagado quando falta o sonho
        $('btn-entregar').style.background = !casaPerto ? 'linear-gradient(180deg,#5effa2,#28c76f)'
          : faltaSonho ? 'linear-gradient(180deg,#7b8aa8,#4a5878)'
          : casaPerto.dourado ? 'linear-gradient(180deg,#fff3a0,#ffd700)'
          : casaPerto.relampago ? 'linear-gradient(180deg,#ffb08a,#ff5e3a)'
          : casaPerto.cadeia ? 'linear-gradient(180deg,#b8ffd9,#3ddc97)'
          : 'linear-gradient(180deg,#ffe27a,#ffb02e)';
        $('btn-entregar').style.opacity = faltaSonho ? '0.7' : '';

        atualizarComedores(dt, agora);

        // --- postes apagados: o Comedor apaga, o jogador reacende ---
        atualizarPostes(dt, agora);

        // --- janelas que escurecem com o perigo: a luz do bairro lê a caçada ---
        atualizarJanelasPerigo(dt, agora);

        // --- música reativa: a batida da tensão segue o perigo ---
        atualizarMusicaReativa(dt, agora);
        atualizarTrovao(dt); // ⚡ o trovão distante só existe no voo, com chuva

        // --- estrela cadente: nasce, cruza o céu e some (ou é coletada) ---
        atualizarEstrelaCadente(dt, agora);

        // --- fragmentos de sonho: flutuam, são atraídos pelo ímã e coletados ---
        atualizarFragmentos(dt, agora);

        // --- correntes de sonho: empurram para cima, recarregam o turbo e pagam +2 ⭐ ---
        atualizarCorrentes(dt, agora);

        // --- voo rasante: voar baixo e rápido paga ⭐ (com teto por noite) ---
        atualizarRasante(dt);

        // --- anéis de sonho: atravessar paga ⭐, enche o turbo e emenda cadeia ---
        atualizarAneis(dt, agora);

        // --- segredos do bairro: estrelas escondidas que brilham de perto ---
        atualizarSegredos(dt, agora);

        // --- nuvens de névoa: escondem o jogador dos Comedores ---
        atualizarNevoas(dt, agora);

        // --- 🛡️ zona segura da Agência: protege quem recarrega de mochila vazia ---
        atualizarZonaSegura(dt, agora);
      } // ☀️ fim dos sistemas da noite (o dia pula este bloco inteiro)

      // 😴 de dia o botão ENTREGAR só existe para o dorminhoco: perto
      // da janela dele (< raioEntrega) com o sonho na mochila, o botão
      // convida em azul; sem o sonho, a dica manda voltar à Agência
      // (o mesmo idioma da noite — sem isso, o jogador voava até a
      // casa e só então descobria que faltava o sonho).
      if (emDia) {
        tentarRecarregar(); // ramo diurno: carrega o sonho do dorminhoco
        casaPerto = null;
        if (dorminhocoDia && !dorminhocoDia.entregue && player) {
          const c = casas3d[dorminhocoDia.casa];
          if (c && player.position.distanceTo(c.janelaPos) < DIA.dorminhoco.raioEntrega) casaPerto = c;
        }
        const temSonhoDia = !!(casaPerto && dorminhocoDia && mochila.includes(dorminhocoDia.tipo.id));
        const faltaSonhoDia = !!(casaPerto && !temSonhoDia);
        $('dica-entregar').style.display = casaPerto ? 'block' : 'none';
        if (casaPerto) $('dica-entregar').textContent = temSonhoDia
          ? '💤 ENTREGAR'
          : '🧳 Falta o sonho de ' + dorminhocoDia.tipo.nome + ' — volte à Agência';
        $('dica-entregar').style.background = faltaSonhoDia ? 'linear-gradient(180deg,#5a6a8c,#3c4a66)' : '';
        $('dica-entregar').style.color = faltaSonhoDia ? '#dbe4f5' : '';
        $('dica-entregar').style.animation = faltaSonhoDia ? 'none' : '';
        $('btn-entregar').style.display = casaPerto ? '' : 'none';
        $('btn-entregar').style.background = !casaPerto ? 'linear-gradient(180deg,#5effa2,#28c76f)'
          : faltaSonhoDia ? 'linear-gradient(180deg,#7b8aa8,#4a5878)'
          : 'linear-gradient(180deg,#a8c8ff,#5b8cff)';
        $('btn-entregar').style.opacity = faltaSonhoDia ? '0.7' : '';
      }

      // --- 🌆 limite do voo: a borda do bairro brilha perto e o aviso rearma longe dela ---
      atualizarLimiteVoo(dt, agora);

      // --- rastros de sonho: poeira brilhante atrás do jogador no voo ---
      soltarRastro(agora, t);

      // --- Pirilampo: o vaga-lume companheiro orbita e vigia os Comedores ---
      atualizarVagalume(dt, agora);

      // --- 🦉 Coruja do bairro: vira a cabeça, pia junto com o som e foge quando o jogador chega perto ---
      atualizarCoruja(dt, agora);

      // --- 🔦 Luz do sonho: o sonho na mochila brilha e fica mais forte perto da casa certa ---
      // ☀️ a luz do sonho é da noite: de dia a mochila está vazia e não
      // há casa certa — o halo não reacende no dia.
      if (!emDia) atualizarLuzSonho(dt, agora);

      // --- 💧 Reflexos na rua molhada: a luz dos postes no asfalto molhado ---
      atualizarReflexos(dt, agora);

      // --- vaga-lumes do bairro: dançam baixo sobre os jardins e as ruas ---
      atualizarVagalumesBairro(dt, agora);

      // --- histórias do jardim: a pipa voa, a cadeira balança, o telescópio varre o céu ---
      atualizarHistoriasJardim(dt, agora);

      // --- 🕵️ desejos da manhã: os moradores do dia se mexem e a
      // descoberta acontece voando perto (só no dia; congela na pausa e
      // no modo foto como o resto deste bloco, que só roda jogando)
      if (emDia) atualizarDia(dt, agora);

      // --- 🐦 pássaros do dia: o bando cruza o céu (só no dia; congela
      // na pausa e no modo foto como o resto deste bloco, que só roda
      // jogando) — o corpo do canto que o jogador ouve desde a fatia 1
      if (emDia) atualizarPassarosDia(dt, agora);

      // --- 🌅 essências da manhã: flutuam baixas e são coletadas
      // voando perto (só no dia; congela na pausa, no modo foto e com
      // a Oficina aberta — o pausado congela o loop antes de chegar aqui)
      if (emDia) atualizarEssenciasDia(dt, agora);

      // --- 🌇 pôr-do-sol: o sol desce e a noite começa quando ele some
      // (só no dia; congela na pausa e no modo foto como o resto deste
      // bloco, que só roda jogando)
      if (entardecerAtivo) atualizarEntardecer(dt);

      // ☀️ morador, relâmpago e evento são da noite: ninguém aparece na
      // janela sem entrega, não há pedido com pressa nem evento no dia.
      // O morador ATIVO é a exceção: a onda do dorminhoco (a entrega do
      // dia) precisa animar e sumir sozinha no dia também — sem isto,
      // ele ficaria acenando para sempre na janela.
      if (!emDia || moradorAtivo) {
        // --- morador na janela: aparece na entrega, acena e some sozinho ---
        atualizarMorador(dt, agora);
      }
      // --- 🪟 rotina na janela: a silhueta conta se a casa espera o
      // sonho, trabalha até tarde ou já dormiu (à noite) — e de dia
      // conta quem dorme de dia (o noturno, com o "Z")
      atualizarRotinaJanelas(dt, agora);
      if (!emDia) {
        // --- entrega relâmpago: o cronômetro do pedido com pressa ---
        atualizarRelampago(dt);

        // --- evento noturno: começa no meio da noite e dura o tempo dele ---
        atualizarEvento(dt, agora);
      }

      // ☀️ a seta-guia é da noite: sem entrega não há destino — no dia
      // ela fica escondida (iniciarDia já a escondeu) e não aponta nada.
      if (!emDia) {
        // seta-guia: aponta para a casa da próxima entrega (ou para a Agência)
        if (setaGuia) {
          let alvo = agenciaPos, melhorD = 1e9;
          for (const c of casas3d) {
            if (c.pedido && !c.entregue && mochila.includes(c.pedido.id)) {
              const d = player.position.distanceTo(c.janelaPos);
              if (d < melhorD) { melhorD = d; alvo = c.janelaPos; }
            }
          }
          const dirA = alvo.clone().sub(player.position); dirA.y = 0;
          if (dirA.length() > 3.5) {
            dirA.normalize();
            setaGuia.visible = true;
            setaGuia.position.copy(player.position).add(new THREE.Vector3(0, 3.4, 0));
            setaGuia.setDirection(dirA);
          } else setaGuia.visible = false;
          // 🧳 com a mochila vazia não há casa entregável: a seta aponta
          // a Agência — ela pulsa para o jogador seguir a direção sem
          // precisar ler o texto (fora do nevoeiro, que já tem o pulso
          // dele; quando a seta some, a escala volta a 1 junto)
          setaAlvoAgencia = (alvo === agenciaPos);
          if (eventoAtivo !== 'nevoeiro') {
            setaGuia.scale.setScalar(setaAlvoAgencia
              ? 1 + Math.sin(agora / 1000 * 4) * GUIA_MOCHILA.pulsoSeta : 1);
          }
        }
      } // ☀️ fim da seta-guia (o dia não tem destino)

      // --- céu clareando (alvorada): o domo e a névoa esquentam juntos ---
      if (emDia) {
        if (entardecerAtivo) {
          // 🌇 o céu é do entardecer: o atualizarEntardecer já pintou
          // o domo, as nuvens, as estrelas e a luz neste quadro — o
          // ramo do dia não toca em nada aqui.
        } else {
          // ☀️ o amanhecer da festa vira o céu de dia: kCeuAtual desce
          // de ~1 para 0 em DIA.nascerSeg (6s) e o céu de dia
          // (aplicarCeuModo já escolheu as cores dele) aparece por
          // baixo da alvorada — a lua já foi escondida no iniciarDia e
          // não atravessa o céu de dia, e a luz ambiente fica cheia o
          // dia inteiro.
          kCeuAtual = Math.max(0, kCeuAtual - dt / DIA.nascerSeg);
          atualizarCeu(kCeuAtual);
          luzAmb.intensity = VISUAL.luzAmbiente + DIA.luzAmbExtra;
          // 🌅 o sol nasce junto com o céu: enquanto a alvorada desce,
          // o sol sobe do horizonte leste até o lugar dele — p é o
          // progresso do nascer (0 no horizonte, 1 no alto), medido
          // pelo mesmo kCeuAtual, para o sol e o céu andarem juntos. O
          // sol baixo é laranja e maior; no alto, dourado e do tamanho
          // do dia. Quando kCeuAtual chega a 0, p = 1 e o sol está
          // exatamente no solPos — o nascer terminou e o relógio zera.
          if (solMesh && nascerK0 > 0.05) {
            const p = Math.min(1, 1 - kCeuAtual / nascerK0);
            const h = DIA.solNascente;
            solMesh.position.set(
              h.x + (DIA.solPos.x - h.x) * p,
              h.y + (DIA.solPos.y - h.y) * p,
              h.z + (DIA.solPos.z - h.z) * p);
            const esc = DIA.solTamanho * (DIA.solEscalaHorizonte + (1 - DIA.solEscalaHorizonte) * p);
            solMesh.scale.set(esc, esc, 1);
            solMesh.material.color.setHex(DIA.solCorQuente).lerp(tmpCorCeu.setHex(DIA.solCor), p);
            if (kCeuAtual <= 0) nascerK0 = 0;
          }
        }
      } else {
        const frac = tempoRestante / cfg.tempo;
        kCeuAtual = Math.pow(1 - frac, 2) * 0.85; // 🌅 a festa sobe o sol daqui
        atualizarCeu(kCeuAtual);
        atualizarLua(1 - frac); // 🌕 a lua atravessa o céu junto com a noite
        luzAmb.intensity = VISUAL.luzAmbiente + (1 - frac) * 0.45 + trovaoNivel * TROVAO.luzExtra; // ⚡ o clarão levanta a luz ambiente junto com o céu
        $('tempo-fill').style.width = (frac * 100) + '%';
        const seg = Math.max(0, Math.ceil(tempoRestante));
        $('hud-tempo').textContent = `${Math.floor(seg / 60)}:${String(seg % 60).padStart(2, '0')}`;
      }
    }
    // 🌅 festa da vitória: só a celebração anda (o resto do jogo parou)
    if (celebrando && player && !pausado) atualizarCelebracao(dt, agora);
    renderer.render(scene, camera);
    // Minimapa: redesenha o bairro visto de cima a cada frame da noite
    desenharMinimapa(t);
  }

  // ================= CONTROLES =================
  function ligarControles() {
    addEventListener('keydown', e => {
      teclas[e.code] = true;
      // 🌅 pulo da festa: Espaço/Enter durante a celebração vão direto
      // ao resumo (antes do tentarEntregar, que está guardado contra a
      // festa) — a celebração nunca prende o jogador.
      if (celebrando && (e.code === 'Space' || e.code === 'Enter')) { e.preventDefault(); encerrarCelebracao(); return; }
      // ☀️ o Espaço entrega no dia também — só ao dorminhoco (o ramo
      // diurno do tentarEntregar): sem dorminhoco por perto, o toque é
      // silencioso, como era. O X continua não gastando o Pó no dia
      // (não há Comedor para congelar) — o voo (WASD/setas, R/F,
      // turbo, P, C) continua valendo no dia.
      if (e.code === 'Space') { e.preventDefault(); tentarEntregar(); }
      if (e.code === 'KeyX' && !emDia) usarPo();
      // ⌨️ Tecla P pausa e retoma (o botão de pausa promete "(P)" no título —
      // sem este ramo a tecla não fazia nada: o atalho era uma promessa
      // vazia, achado da sonda ao vivo do 4º teste real, 2026-12-08 —
      // um toque na tecla P não pausou, o cronômetro seguiu andando).
      // É o mesmo par pausar()/retomar() do botão: no menu e no fim de
      // noite pausar() volta sozinho (jogando=false); no modo foto a
      // tecla não entra, para não desfazer o congelamento da foto — lá
      // só C, Esc e o toque saem. Segurar a tecla não alterna sem parar
      // (o repeat do keydown é ignorado).
      // 🌅 a tecla P não despausa com a Oficina aberta de dia: o
      // pausado ali é o congelamento da Oficina, não a pausa — só o
      // VOLTAR AO DIA despausa (sem esta guarda, um toque em P
      // descongelaria o voo atrás da tela da Oficina).
      if (e.code === 'KeyP' && !e.repeat && !modoFoto && $('tela-oficina').style.display === 'none') { if (pausado) retomar(); else pausar(); }
      // modo foto: C entra/sai, Esc sai
      if (e.code === 'KeyC') { modoFoto ? sairModoFoto() : entrarModoFoto(); }
      if (e.code === 'Escape' && modoFoto) sairModoFoto();
    });
    addEventListener('keyup', e => teclas[e.code] = false);
    // 🌅 pulo da festa por toque: tocar na cena (o #gl, o mesmo que
    // sai do modo foto) durante a celebração vai direto ao resumo.
    $('gl').addEventListener('pointerdown', () => { if (celebrando) encerrarCelebracao(); });
    // 🌅 pulo do resumo: tocar na tela de fim de noite enquanto as
    // estrelas estalam e o total conta pula para o estado final.
    $('tela-fim-noite').addEventListener('pointerdown', () => { if (resumoAnimando) finalizarResumo(); });

    const base = $('joy-base'), knob = $('joy-knob'), zona = $('joy-zona');
    const setKnob = (dx, dy) => knob.style.transform = `translate(calc(-50% + ${dx * 32}px), calc(-50% + ${dy * 32}px))`;
    // 🎯 Joystick flutuante (Missão 02, Fase D, 2026-12-07): a base
    // aparece onde o polegar pousa na metade esquerda, em vez de exigir
    // acertar os 124px fixos — o primeiro contato sempre lê zero (o
    // centro É o toque), então não há tranco ao pousar o dedo e não há
    // como "errar" o joystick. A base fica onde o polegar a deixou (é a
    // nova "casa" dela) e o próximo toque noutro lugar a move de novo.
    // O centro é travado dentro da zona (com a margem do raio da base),
    // para a base nunca sair da tela nem subir por cima do HUD; num
    // toque na beirada o centro trava na borda e o primeiro movimento já
    // lê a diferença — a base visível explica o deslocamento. A zona e
    // a base ouvem o mesmo começo: um toque direto na base também
    // flutua (o centro vira o toque), e a zona vive dentro do
    // #controles, então some junto nos menus, na pausa, no modo foto e
    // na festa. Pesquisa: paxl.co ("Floating stick: the stick appears
    // wherever the thumb first touches inside a large zone, usually the
    // left half of the screen"), new2games.com ("if you're new to touch
    // controls, use a floating joystick: its centre appears wherever
    // your thumb lands, so nothing moves until you mean it to") e
    // simplified.media ("a floating origin ... is the better default
    // for action games").
    const iniciarJoy = (x, y, id) => {
      const r = base.getBoundingClientRect().width / 2;
      const zr = zona.getBoundingClientRect();
      // o centro é travado dentro da zona com a margem do raio — a conta
      // usa left+width/top+height (não right/bottom), porque o retângulo
      // pode vir sem as bordas calculadas.
      const cx = Math.min(Math.max(x, zr.left + r), zr.left + zr.width - r);
      const cy = Math.min(Math.max(y, zr.top + r), zr.top + zr.height - r);
      base.style.left = (cx - r) + 'px';
      base.style.top = (cy - r) + 'px';
      base.style.bottom = 'auto';
      joy.ativo = true; joy.id = id; joy.cx = cx; joy.cy = cy;
      joy.dx = 0; joy.dy = 0; setKnob(0, 0);
    };
    const comecoToqueJoy = e => {
      // 🖐️ Multi-toque (Missão 02, Fase D, 2026-12-07): o joystick
      // pertence ao dedo que começou a pilotar — um segundo dedo na
      // zona não rouba o id. A checagem é por vivacidade (o id ainda
      // está em e.touches), não por joy.ativo puro: se o toque do
      // piloto sumiu sem touchend (aba oculta, por exemplo), um toque
      // novo pode assumir o joystick em vez de ficar ignorado.
      const pilotoVivo = joy.ativo && e.touches && [...e.touches].some(t => t.identifier === joy.id);
      if (pilotoVivo) return;
      const t = e.changedTouches[0]; iniciarJoy(t.clientX, t.clientY, t.identifier);
    };
    zona.addEventListener('touchstart', comecoToqueJoy, { passive: true });
    base.addEventListener('touchstart', comecoToqueJoy, { passive: true });
    zona.addEventListener('mousedown', e => iniciarJoy(e.clientX, e.clientY, 'mouse'));
    base.addEventListener('mousedown', e => iniciarJoy(e.clientX, e.clientY, 'mouse'));
    addEventListener('touchmove', e => {
      if (!joy.ativo) return;
      const t = [...e.changedTouches].find(x => x.identifier === joy.id); if (!t) return;
      let dx = (t.clientX - joy.cx) / 44, dy = (t.clientY - joy.cy) / 44;
      const m = Math.hypot(dx, dy); if (m > 1) { dx /= m; dy /= m; }
      [joy.dx, joy.dy] = aplicarZonaMorta(dx, dy);
      setKnob(joy.dx, joy.dy);
      if (e.cancelable) e.preventDefault();
    }, { passive: false });
    addEventListener('mousemove', e => {
      if (!joy.ativo || joy.id !== 'mouse') return;
      let dx = (e.clientX - joy.cx) / 44, dy = (e.clientY - joy.cy) / 44;
      const m = Math.hypot(dx, dy); if (m > 1) { dx /= m; dy /= m; }
      [joy.dx, joy.dy] = aplicarZonaMorta(dx, dy);
      setKnob(joy.dx, joy.dy);
    });
    // 🖐️ Multi-toque (Missão 02, Fase D, 2026-12-07): o fim do joystick
    // só vale para o dedo que pilota. Antes o touchend era global:
    // soltar o TURBO (ou o PÓ) com o outro polegar zerava o joystick e
    // o avião parava de virar até o jogador tocar de novo na base —
    // pilotar com uma mão e apertar botão com a outra era impossível
    // sem perder a direção a cada toque. O touchcancel também solta:
    // sem ele, um toque interrompido pelo sistema (notificação, gesto)
    // deixava o joystick preso no último rumo. O mouseup não tem
    // changedTouches e sempre vale — só há um mouse. Pesquisa:
    // goodfirstissue.org (o mesmo defeito num joystick virtual — o 2º
    // dedo levantar zerava o controle com o 1º ainda segurando) e
    // simplified.media (rastrear cada dedo pelo id; tratar o
    // cancelamento como fim).
    const fimJoy = e => {
      if (e && e.changedTouches && ![...e.changedTouches].some(t => t.identifier === joy.id)) return;
      joy.ativo = false; joy.id = null; joy.dx = 0; joy.dy = 0; setKnob(0, 0);
    };
    addEventListener('touchend', fimJoy); addEventListener('touchcancel', fimJoy); addEventListener('mouseup', fimJoy);

    const segurar = (id, chave) => {
      const el = $(id);
      const on = e => { botoesVoo[chave] = true; e.preventDefault(); };
      const off = () => botoesVoo[chave] = false;
      el.addEventListener('touchstart', on, { passive: false });
      el.addEventListener('mousedown', on);
      el.addEventListener('touchend', off); el.addEventListener('mouseup', off); el.addEventListener('mouseleave', off);
    };
    segurar('btn-cima', 'cima'); segurar('btn-baixo', 'baixo'); segurar('btn-turbo', 'turbo');
    $('btn-pausa').onclick = () => pausar();
    // modo foto: botão no HUD e toque na tela para sair
    $('btn-foto').addEventListener('click', entrarModoFoto);
    $('gl').addEventListener('click', () => { if (modoFoto) sairModoFoto(); });
    $('btn-pausa-continuar').onclick = () => { tocarSom('clique'); retomar(); };
    // reiniciar: na Noite Infinita recomeça a corrida (novaNoite(5) não existe — o jogo só tem 4 noites)
    // 🔔 o 1º toque só arma ("REINICIAR MESMO?") — a noite só recomeça no 2º
    $('btn-reiniciar-noite').onclick = () => { tocarSom('clique'); if (pausaConfirmar === 'reiniciar') { if (modoInfinito) iniciarInfinito(); else novaNoite(save.noite); } else armarPausa('reiniciar'); };
    // 🔔 o 1º toque só arma ("SAIR MESMO?") — o menu só abre no 2º
    $('btn-pausa-menu').onclick = () => { tocarSom('clique'); if (pausaConfirmar === 'menu') voltarMenu(); else armarPausa('menu'); };
    // 👆 Ação no toque (Missão 02, Fase D, 2026-12-07): ENTREGAR e PÓ
    // respondiam no 'click' — só quando o dedo LEVANTA. Num jogo de
    // voo, isso se lê como atraso: o botão afunda no toque (:active)
    // mas a ação só acontece na soltura, e se o dedo escorregar para
    // fora do botão o toque se perde sem fazer nada. Os outros
    // controles já respondem no toque (▲/▼/TURBO no touchstart, o
    // joystick no touchstart, a cena no pointerdown) — ENTREGAR e PÓ
    // eram os únicos que esperavam a soltura. Agora a ação dispara no
    // 'pointerdown' e o 'click' da soltura é ignorado por 500ms: sem a
    // guarda, o mesmo toque entregaria/usaria o pó duas vezes (o Pó
    // gastaria 2 doses de uma vez). O clique de teclado não tem
    // pointerdown antes, então continua valendo — e Espaço/X já
    // chamam as ações direto pelo teclado. Pesquisa: skills.cat
    // (feedback no pointer-down; o botão que só muda no click
    // responde quando o dedo sai, e isso se lê como lag mesmo com
    // 0ms) e astabyte.com (a resposta tem que chegar em 100ms, no
    // pointer down, não no click).
    const acaoNoToque = (id, fn) => {
      const el = $(id); let ultimoToque = 0;
      el.addEventListener('pointerdown', () => { ultimoToque = Date.now(); fn(); });
      el.addEventListener('click', () => { if (Date.now() - ultimoToque > 500) fn(); });
    };
    acaoNoToque('btn-entregar', tentarEntregar);
    acaoNoToque('btn-po', usarPo);
  }

  // ================= CONFIGURAÇÕES =================
  function ligarConfig() {
    const atualiza = () => {
      $('cfg-musica').textContent = save.config.musica ? 'LIGADA' : 'DESLIGADA';
      $('cfg-sons').textContent = save.config.sons ? 'LIGADOS' : 'DESLIGADOS';
      $('cfg-sombras').textContent = rotuloSombras();
      $('cfg-minimapa').textContent = save.config.minimapa ? 'LIGADO' : 'DESLIGADO';
      $('cfg-vagalume').textContent = save.config.vagalume ? 'LIGADO' : 'DESLIGADO';
      // 📊 Desempenho: a qualidade automática (ligada por padrão) e o
      // mostrador de FPS (desligado por padrão — só quem quer medir)
      $('cfg-qualidade-auto').textContent = save.config.qualidadeAuto ? 'LIGADA' : 'DESLIGADA';
      $('cfg-mostrar-fps').textContent = save.config.mostrarFps ? 'LIGADO' : 'DESLIGADO';
    };
    $('btn-config').addEventListener('click', () => { atualiza(); mostrar('tela-config'); });
    $('btn-config-voltar').addEventListener('click', () => mostrar('tela-inicial'));
    $('cfg-musica').addEventListener('click', () => { save.config.musica = !save.config.musica; Save.save(save); Audio3.setConfig(save.config); atualiza(); });
    $('cfg-sons').addEventListener('click', () => { save.config.sons = !save.config.sons; Save.save(save); Audio3.setConfig(save.config); atualiza(); });
    $('cfg-sombras').addEventListener('click', () => { save.config.sombras = !save.config.sombras; Save.save(save); if (luzLua) luzLua.castShadow = sombrasEfetivas(); atualiza(); });
    $('cfg-minimapa').addEventListener('click', () => { save.config.minimapa = !save.config.minimapa; Save.save(save); atualizarVisibilidadeMinimapa(); atualiza(); });
    $('cfg-vagalume').addEventListener('click', () => { save.config.vagalume = !save.config.vagalume; Save.save(save); if (vagalume) vagalume.grupo.visible = save.config.vagalume && jogando; atualiza(); });
    // 📊 Desempenho: desligar a automática volta à qualidade total na
    // hora (o nível é só da sessão — nada fica gravado); ligar de novo
    // recomeça o aquecimento, para não decidir com janelas velhas.
    $('cfg-qualidade-auto').addEventListener('click', () => {
      save.config.qualidadeAuto = !save.config.qualidadeAuto; Save.save(save);
      if (!save.config.qualidadeAuto) aplicarQualidade(0);
      else { desempenho.inicio = performance.now(); desempenho.fps = 0; desempenho.pior = 0; desempenho.quadros = 0; desempenho.acumMs = 0; }
      atualiza();
    });
    // 📊 Mostrar FPS: o chip aparece/some na hora (ele vive no HUD, que
    // já some no menu e no modo foto sozinho); o texto é escrito a cada
    // janela de 1s pelo medidor, nunca a cada quadro.
    $('cfg-mostrar-fps').addEventListener('click', () => {
      save.config.mostrarFps = !save.config.mostrarFps; Save.save(save);
      const el = $('hud-fps'); if (el) el.style.display = save.config.mostrarFps ? 'inline-block' : 'none';
      atualiza();
    });
    return atualiza;
  }

  // Atualiza o menu inicial (botão CONTINUAR, Noite Infinita, status,
  // Desafio Diário e Álbum de Sonhos). Fica no escopo do jogo — antes
  // vivia dentro do boot e voltarMenu() não a enxergava: clicar em MENU
  // na pausa quebrava com ReferenceError e o menu não se atualizava.
  function atualizarMenu() {
    const tem = save.noite > 1 || save.moedas > 0 || save.estrelasTotal > 0;
    $('btn-continuar').style.display = (tem && save.noite <= 4) ? 'block' : 'none';
    // a Noite Infinita só aparece no menu depois de completar as 4 noites
    $('btn-infinito').style.display = save.infinitoDesbloqueado ? 'block' : 'none';
    $('menu-status').textContent = save.noite > 4
      ? 'Você já completou o jogo! Pode jogar de novo.'
      : tem ? `Progresso: Noite ${save.noite} · ${save.moedas} ⭐ · ${save.estrelasTotal} ★`
      : 'Novo jogo — 4 noites te esperam';
    if (save.infinitoDesbloqueado) {
      $('menu-status').textContent += ` · 🌙 melhor infinita: ${save.estatisticas.melhorInfinito} ⭐`;
    }
    // 🏠 Painel da Agência: o cartão no topo do menu resume tudo num
    // olhar só (⭐, nível e XP, elementos, receitas, sonho criado e
    // preparado) e dá acesso à Loja e à Oficina
    mostrarPainelMenu();
    // Desafio Diário: o cartão do menu mostra o desafio de hoje e o progresso
    mostrarDesafioMenu();
    // Álbum de Sonhos: o cartão do menu mostra os 7 tipos coletados
    mostrarAlbumMenu();
    // 📖 Histórias dos Moradores: o cartão com os capítulos descobertos
    // de cada morador (e os que faltam trancados) mora na tela própria
    // #tela-historias; o botão no menu mostra o progresso (X/24)
    mostrarHistoriasMenu();
    // 🏅 Títulos de Entregador: o cartão do menu mostra o título atual
    // e a barra até o próximo (o motivo de longo prazo para voltar)
    mostrarTituloMenu();
    // 📈 Nível de Entregador: o cartão do menu mostra o nível atual, a
    // barra de XP até o próximo e o próximo desbloqueio
    mostrarNivelMenu();
    // 🎯 Missões: o cartão do menu mostra as 3 próximas missões com o
    // progresso e a recompensa de cada uma
    mostrarMissoesMenu();
  }

  // ================= BOOT =================
  // 🌙 Boot fatiado (Missão 02, Fase F, 2026-12-07): o carregamento é
  // real — cada etapa avisa a barra antes de ceder o quadro, para o
  // jogador ver o jogo nascendo em vez de uma página parada. Se alguma
  // etapa falhar, a tela de carga some e a tela de erro aparece (com
  // RECARREGAR), em vez de deixar a barra parada para sempre.
  document.addEventListener('DOMContentLoaded', async () => {
    try {
    save = Save.load();
    passoCarregamento(5, 'Carregando seu progresso…');
    await ceder();
    await criarCena(passoCarregamento);
    // Minimapa: contexto 2D do canvas do HUD (null se o canvas não existir)
    const cvMin = document.getElementById('minimapa');
    minimapaCtx = cvMin && cvMin.getContext ? cvMin.getContext('2d') : null;
    player = criarJogador();
    passoCarregamento(93, 'Acordando o Pirilampo…');
    await ceder();
    criarVagalume(); // o vaga-lume companheiro nasce junto com o jogador
    criarVagalumesBairro(); // os vaga-lumes do bairro nascem junto com o Pirilampo
    criarCoruja(); // 🦉 a coruja do bairro nasce junto com as casas
    criarLuzSonho(); // 🔦 a luz do sonho nasce junto com o jogador (escondida, sem mochila)
    setaGuia = new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), player.position.clone(), 2.4, 0xffe27a, 0.9, 0.5);
    setaGuia.visible = false;
    scene.add(setaGuia);
    player.position.set(agenciaPos.x + 6, 6, agenciaPos.z + 8);
    esconderJogador(); // 🙈 o menu nasce sem o entregador no quadro
    rumo = rumoAlvo = Math.PI / 2;
    ligarControles();
    ligarConfig();
    const comecar = n => { Audio3.iniciar(save.config); novaNoite(n); };
    // Jogador novo (nenhuma noite completa e intro não vista): JOGAR
    // mostra a abertura narrativa antes da primeira noite — depois disso,
    // JOGAR vai direto para a noite, como sempre
    $('btn-jogar').addEventListener('click', () => {
      if (ehJogadorNovo()) { tocarSom('clique'); mostrarIntro('comecar'); }
      else comecar(1);
    });
    // "📖 A história" no menu reabre a abertura só para ler
    $('btn-historia').addEventListener('click', () => { tocarSom('clique'); mostrarIntro('ler'); });
    // "📖 COMO JOGAR" no menu abre o manual completo na tela própria
    // (Missão 02, Fase F, 2026-12-07): antes o manual vivia dentro do
    // menu e empurrava o JOGAR para baixo da dobra; agora o menu fica
    // só com o logotipo, a introdução e os botões
    $('btn-como-jogar').addEventListener('click', () => { tocarSom('clique'); mostrar('tela-como-jogar'); });
    $('btn-como-jogar-voltar').addEventListener('click', () => { tocarSom('clique'); mostrar('tela-inicial'); });
    // 📖 HISTÓRIAS no menu abre a tela própria com os 24 capítulos
    // (2026-12-08): o cartão saiu do menu para o menu caber no 1º quadro;
    // o voltar devolve ao menu e atualiza os cartões (o progresso X/24)
    $('btn-historias-menu').addEventListener('click', () => { tocarSom('clique'); mostrar('tela-historias'); });
    $('btn-historias-voltar').addEventListener('click', () => { tocarSom('clique'); mostrar('tela-inicial'); atualizarMenu(); });
    // Oficina de Sonhos: abre do menu ou da loja (depois de uma noite);
    // o voltar devolve para onde o jogador estava
    $('btn-oficina').addEventListener('click', () => { tocarSom('clique'); mostrarOficina('menu'); });
    $('btn-oficina-loja').addEventListener('click', () => { tocarSom('clique'); mostrarOficina('loja'); });
    $('btn-oficina-voltar').addEventListener('click', () => {
      tocarSom('clique');
      if (oficinaOrigem === 'loja') mostrar('tela-loja');
      else if (oficinaOrigem === 'dia') voltarDia();
      else { mostrar('tela-inicial'); atualizarMenu(); }
    });
    // Começar a primeira noite marca a intro como vista (não repete)
    $('btn-intro-comecar').addEventListener('click', () => {
      tocarSom('clique');
      if (save.guias) { save.guias.intro = true; Save.save(save); }
      comecar(1);
    });
    $('btn-intro-voltar').addEventListener('click', () => { tocarSom('clique'); mostrar('tela-inicial'); });
    $('btn-continuar').addEventListener('click', () => comecar(Math.min(save.noite, 4)));
    // Noite Infinita: entra direto na corrida (só aparece no menu quando desbloqueada)
    $('btn-infinito').addEventListener('click', () => { tocarSom('clique'); Audio3.iniciar(save.config); iniciarInfinito(); });
    $('btn-fim-jogo-infinito').addEventListener('click', () => { tocarSom('clique'); iniciarInfinito(); });
    // fim de corrida infinita: volta ao menu
    $('btn-fim-menu').addEventListener('click', () => { tocarSom('clique'); voltarMenu(); });
    // tela de estatísticas: preenche com o save e mostra (12 = 4 noites x 3 estrelas)
    $('btn-estatisticas').addEventListener('click', () => { tocarSom('clique'); mostrarEstatisticas(); });
    $('btn-estatisticas-voltar').addEventListener('click', () => mostrar('tela-inicial'));
    function mostrarEstatisticas() {
      const e = save.estatisticas;
      $('estat-entregas').textContent = e.entregas;
      // 🏅 Título de Entregador: o título atual aparece nas estatísticas
      const t = Titulos.estado(save);
      $('estat-titulo').textContent = t.icone + ' ' + t.nome;
      // 📈 Nível de Entregador: o nível atual e o XP total nas estatísticas
      const n = Nivel.estado(save);
      $('estat-nivel').textContent = 'Nv. ' + n.nivel + (n.maximo ? ' (máximo)' : '');
      $('estat-xp').textContent = n.xp + ' XP';
      $('estat-combo').textContent = 'x' + e.melhorCombo;
      $('estat-estrelas').textContent = save.estrelasTotal + ' / 12';
      $('estat-noites').textContent = e.noites;
      $('estat-dourados').textContent = e.dourados;
      $('estat-relampagos').textContent = e.relampagos || 0;
      $('estat-fragmentos').textContent = e.fragmentos || 0;
      $('estat-correntes').textContent = e.correntes || 0;
      $('estat-rasantes').textContent = e.rasantes || 0; // 🛫 quantos voos rasantes já pagaram ⭐
      $('estat-aneis').textContent = e.aneis || 0;
      $('estat-nuvens').textContent = e.nuvens || 0;
      $('estat-luas').textContent = e.luasCheias || 0;
      $('estat-especiais').textContent = e.especiais || 0;
      $('estat-cadeias').textContent = e.cadeias || 0; // 🔗 quantas entregas em cadeia você já fez
      $('estat-segredos').textContent = e.segredos || 0;
      $('estat-acenos').textContent = e.acenos || 0;
      $('estat-eventos').textContent = e.eventos || 0;
      $('estat-raspoes').textContent = e.raspoes || 0;
      $('estat-postes').textContent = e.postes || 0;
      $('estat-corujas').textContent = e.corujas || 0; // 🦉 quantas vezes você assustou a coruja
      $('estat-investidas').textContent = e.investidas || 0; // 👹 quantas investidas do Alfa você desviou
      $('estat-dorminhocos').textContent = e.dorminhocos || 0; // 😴 quantos dorminhocos você já acordou de dia
      $('estat-essencias').textContent = e.essencias || 0; // 🌅 quantas essências da manhã você já coletou
      $('estat-criados').textContent = e.criados || 0; // ✨ quantos sonhos você já criou na Oficina
      $('estat-missoes').textContent = e.missoes || 0; // 🎯 quantas missões você já concluiu
      // 📖 Histórias dos Moradores: quantas histórias completas e
      // quantos capítulos descobertos (de 8 e de 24)
      const hEst = Historias.estado(save);
      $('estat-historias').textContent = hEst.completos + ' / ' + hEst.moradores;
      $('estat-capitulos').textContent = hEst.descobertos + ' / ' + hEst.total;
      $('estat-roubos').textContent = e.roubos;
      $('estat-infinito').textContent = e.melhorInfinito + ' ⭐';
      mostrar('tela-estatisticas');
    }
    $('btn-apagar').addEventListener('click', () => { save = Save.apagar(); atualizarMenu(); msg('Save apagado. Começando do zero!'); });
    $('btn-fim-acao').addEventListener('click', acaoFimNoite);
    // ☀️ O dia: o resumo oferece VER O DIA (só na vitória, Noites 1–3)
    // e a barra do dia oferece COMEÇAR A NOITE (próxima noite) e MENU.
    $('btn-fim-dia').addEventListener('click', () => { tocarSom('clique'); iniciarDia(); });
    $('btn-dia-noite').addEventListener('click', () => { tocarSom('clique'); encerrarDia(); });
    // 🌅 a Oficina abre de dia: o voo congela e a preparação vive lá
    $('btn-dia-oficina').addEventListener('click', () => { tocarSom('clique'); mostrarOficina('dia'); });
    $('btn-dia-menu').addEventListener('click', () => { tocarSom('clique'); voltarMenu(); });
    $('btn-de-novo').addEventListener('click', () => { save.noite = 1; Save.save(save); comecar(1); });
    atualizarMenu();
    passoCarregamento(100, 'Pronto!');
    await ceder();
    bootPronto = true;
    const tc = $('tela-carregamento');
    if (tc) tc.style.display = 'none';
    mostrar('tela-inicial');
    menuAoFim = $('tela-inicial') ? $('tela-inicial').style.display : '';
    loop();
    } catch (erro) {
      // Se o boot falhar no meio, a tela de carga não pode ficar parada:
      // some com ela e mostra a tela de erro (que já tem RECARREGAR).
      try { const tc2 = $('tela-carregamento'); if (tc2) tc2.style.display = 'none'; } catch (e2) {}
      const sub = $('erro-sub');
      if (sub) sub.textContent = 'Algo falhou ao carregar o jogo. Recarregue a página — se o problema continuar, limpe o cache do navegador e tente de novo.';
      document.getElementById('tela-erro').style.display = 'flex';
    }
  });
})();
