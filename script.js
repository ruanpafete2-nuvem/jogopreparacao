(function () {
  const SAVE_KEY = "garagem_br_2d_v3";

  const CARROS_LOJA = [
    {
      id: "gol_quadrado",
      nome: "VW Gol Quadrado CL 1.8",
      ano: 1989,
      estilo: "hatch_quadrado",
      motor: "AP 1.8",
      tracao: "Dianteira",
      peso: 930,
      cvBase: 92,
      torqueBase: 15.2,
      preco: 16500,
      corPadrao: "#dc2626"
    },
    {
      id: "chevette_sl",
      nome: "Chevrolet Chevette SL 1.6",
      ano: 1986,
      estilo: "sedan_antigo",
      motor: "OHC 1.6",
      tracao: "Traseira",
      peso: 910,
      cvBase: 75,
      torqueBase: 12.6,
      preco: 14500,
      corPadrao: "#2563eb"
    },
    {
      id: "uno_mille",
      nome: "Fiat Uno Mille 1.0",
      ano: 1994,
      estilo: "hatch_compacto",
      motor: "Fiasa / Fire 1.0",
      tracao: "Dianteira",
      peso: 810,
      cvBase: 56,
      torqueBase: 8.2,
      preco: 11800,
      corPadrao: "#f8fafc"
    },
    {
      id: "corsa_wind",
      nome: "Chevrolet Corsa Wind 1.6",
      ano: 1998,
      estilo: "hatch_redondo",
      motor: "Família I 1.6",
      tracao: "Dianteira",
      peso: 895,
      cvBase: 92,
      torqueBase: 13.0,
      preco: 15900,
      corPadrao: "#64748b"
    },
    {
      id: "civic_vti",
      nome: "Honda Civic Hatch VTi",
      ano: 1995,
      estilo: "hatch_jdm",
      motor: "B16A2 VTEC",
      tracao: "Dianteira",
      peso: 1080,
      cvBase: 160,
      torqueBase: 15.3,
      preco: 38000,
      corPadrao: "#111827"
    },
    {
      id: "opala_comodoro",
      nome: "Chevrolet Opala 4.1 6 Cil.",
      ano: 1984,
      estilo: "sedan_grande",
      motor: "GM 250-S 4.1",
      tracao: "Traseira",
      peso: 1290,
      cvBase: 148,
      torqueBase: 29.5,
      preco: 34000,
      corPadrao: "#7f1d1d"
    }
  ];

  const CORES_DISPONIVEIS = [
    "#dc2626",
    "#2563eb",
    "#f8fafc",
    "#111827",
    "#eab308",
    "#16a34a",
    "#64748b"
  ];

  const CATALOGO_PECAS = [
    {
      id: "escape_inox",
      nome: "Coletor Dimensionado + Escape Inox 2,5\"",
      desc: "Libera fluxo de gases e adiciona ponteira esportiva cromada.",
      ganho: "+9 cv • +1,5 kgfm",
      preco: 2100,
      cv: 9,
      torque: 1.5
    },
    {
      id: "comando_bravo",
      nome: "Comando Esportivo 276° + Polia Regulável",
      desc: "Aumenta enchimento em alta rotação e deixa a lenta embaralhando.",
      ganho: "+16 cv • +2,1 kgfm",
      preco: 3200,
      cv: 16,
      torque: 2.1
    },
    {
      id: "kit_turbo",
      nome: "Kit Turbo (.50/.48) + Intercooler Frontal",
      desc: "Habilita pressão de turbo na oficina e instala intercooler aparente na frente.",
      ganho: "Libera Turbo até 2,2 bar",
      preco: 6800,
      cv: 18,
      torque: 3.0,
      habilitaTurbo: true
    },
    {
      id: "bicos_80lbs",
      nome: "Bicos Injetores 80 lbs + Bomba 12 bar",
      desc: "Evita falta de combustível (saturação) quando você sobe a pressão do turbo.",
      ganho: "Suporta até 1,6 bar sem falta",
      preco: 2600,
      cv: 4,
      torque: 0.6,
      capacidadeBar: 1.6
    },
    {
      id: "injecao_prog",
      nome: "Injeção Programável (FT450) + Wideband",
      desc: "Controle fino de ponto e mistura. Necessária para pressões altas e forjado.",
      ganho: "+12 cv • Segurança de acerto",
      preco: 5400,
      cv: 12,
      torque: 1.8,
      injecaoProg: true
    },
    {
      id: "miolo_forjado",
      nome: "Pistões e Bielas Forjados",
      desc: "Reforça o miolo do motor para aguentar 2,2 bar sem quebrar.",
      ganho: "Suporta 2,2 bar • +10 cv",
      preco: 7200,
      cv: 10,
      torque: 1.5,
      forjado: true
    },
    {
      id: "suspensao_rosca",
      nome: "Suspensão de Rosca + Freios Ventilados",
      desc: "Rebaixa o carro visualmente na garagem e melhora tração na arrancada.",
      ganho: "Visual rebaixado • +Tração",
      preco: 2400,
      cv: 0,
      torque: 0,
      rebaixar: 10
    },
    {
      id: "rodas_weld",
      nome: "Rodas Esportivas Aro 15\" + Pneus Semi-Slick",
      desc: "Troca o desenho das rodas e melhora a arrancada.",
      ganho: "Visual pista • -0,3s no 0-100",
      preco: 3500,
      cv: 2,
      torque: 0.4,
      rodaEsportiva: true
    }
  ];

  function estadoPadrao() {
    return {
      aba: "loja",
      dinheiro: 32000,
      carroAtual: null
    };
  }

  let estado = carregarEstado();

  // Estado visual/animado em tempo real (não precisa ir para o localStorage)
  const sim = {
    motorLigado: false,
    rpm: 0,
    rpmAlvo: 0,
    velocidade: 0,
    marcha: 1,
    rodaAngulo: 0,
    fumaca: [],
    chamaEscape: 0,
    trepidacao: 0,
    puxandoDyno: false,
    picoCvDyno: 0,
    zeroACem: 0,
    ultimoTempo: performance.now(),
    audioCtx: null
  };

  function carregarEstado() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return estadoPadrao();
      const parsed = JSON.parse(raw);
      return {
        aba: parsed.aba || "loja",
        dinheiro: typeof parsed.dinheiro === "number" ? parsed.dinheiro : 32000,
        carroAtual: parsed.carroAtual || null
      };
    } catch (_) {
      return estadoPadrao();
    }
  }

  function salvarEstado() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(estado));
    } catch (_) {}
  }

  function toast(msg) {
    const el = document.getElementById("toast-msg");
    if (!el) return;
    el.textContent = msg;
    el.classList.remove("oculto");
  }

  function moeda(v) {
    return Number(v || 0).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
      maximumFractionDigits: 0
    });
  }

  function tocarRonco(rpm, turboBar) {
    try {
      if (!sim.audioCtx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) sim.audioCtx = new AudioCtx();
      }
      if (!sim.audioCtx) return;
      if (sim.audioCtx.state === "suspended") sim.audioCtx.resume();

      const osc = sim.audioCtx.createOscillator();
      const gain = sim.audioCtx.createGain();
      osc.type = "sawtooth";
      const freqBase = 34 + (rpm / 7500) * 145;
      osc.frequency.setValueAtTime(freqBase, sim.audioCtx.currentTime);
      gain.gain.setValueAtTime(0.035, sim.audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, sim.audioCtx.currentTime + 0.14);

      osc.connect(gain);
      gain.connect(sim.audioCtx.destination);
      osc.start();
      osc.stop(sim.audioCtx.currentTime + 0.14);

      if (turboBar > 0.3 && rpm > 4800) {
        const blow = sim.audioCtx.createOscillator();
        const blowGain = sim.audioCtx.createGain();
        blow.type = "triangle";
        blow.frequency.setValueAtTime(1450, sim.audioCtx.currentTime);
        blow.frequency.exponentialRampToValueAtTime(520, sim.audioCtx.currentTime + 0.18);
        blowGain.gain.setValueAtTime(0.025, sim.audioCtx.currentTime);
        blowGain.gain.exponentialRampToValueAtTime(0.001, sim.audioCtx.currentTime + 0.18);
        blow.connect(blowGain);
        blowGain.connect(sim.audioCtx.destination);
        blow.start();
        blow.stop(sim.audioCtx.currentTime + 0.18);
      }
    } catch (_) {}
  }

  function calcularMecanica() {
    const c = estado.carroAtual;
    if (!c) return null;

    let cv = c.cvBase;
    let torque = c.torqueBase;
    let temTurbo = false;
    let temBicos = false;
    let temProg = false;
    let temForjado = false;
    let rebaixar = 0;
    let rodaEsportiva = false;
    let valorPecas = 0;

    for (const id of c.pecas) {
      const p = CATALOGO_PECAS.find((x) => x.id === id);
      if (!p) continue;
      cv += p.cv;
      torque += p.torque;
      if (p.habilitaTurbo) temTurbo = true;
      if (p.capacidadeBar) temBicos = true;
      if (p.injecaoProg) temProg = true;
      if (p.forjado) temForjado = true;
      if (p.rebaixar) rebaixar += p.rebaixar;
      if (p.rodaEsportiva) rodaEsportiva = true;
      valorPecas += Math.round(p.preco * 0.78);
    }

    const pressao = temTurbo ? Number(c.pressaoAlvo || 0) : 0;
    const etanol = c.combustivel === "etanol";

    if (etanol) {
      cv = Math.round(cv * 1.08);
      torque = torque * 1.07;
    }

    if (pressao > 0) {
      const ganhoTurbo = 1 + pressao * (etanol ? 0.68 : 0.56);
      cv = Math.round(cv * ganhoTurbo);
      torque = torque * (1 + pressao * 0.62);
    }

    // Cálculo de sonda e risco de acerto
    const misturaOffset = Number(c.mistura || 0) / 100;
    let lambda = 0.90 - misturaOffset * 0.22 + pressao * (temBicos ? 0.03 : 0.14);
    if (etanol) lambda -= 0.03;
    lambda = Math.max(0.72, Math.min(1.18, lambda));

    const limiteBico = temBicos ? (temProg ? 2.2 : 1.5) : 0.6;
    const limiteMiolo = temForjado ? 2.2 : 1.1;

    let statusAcerto = "Acerto Seguro";
    let riscoQuebra = false;

    if (pressao > limiteBico || lambda > 0.99) {
      statusAcerto = "Falta de Combustível (Saturação)";
      riscoQuebra = true;
      cv = Math.round(cv * 0.84);
    } else if (pressao > limiteMiolo) {
      statusAcerto = "Excesso de Pressão no Miolo Original";
      riscoQuebra = true;
    }

    const fatorSaude = Math.max(0.45, c.saude / 100);
    cv = Math.round(cv * fatorSaude);
    torque = Number((torque * fatorSaude).toFixed(1));

    const relacaoPesoPotencia = c.peso / Math.max(40, cv);
    const zeroCem = Number(Math.max(2.9, relacaoPesoPotencia * 0.78 - (rodaEsportiva ? 0.35 : 0)).toFixed(1));

    return {
      cv,
      torque,
      pressao,
      lambda: Number(lambda.toFixed(2)),
      temTurbo,
      temBicos,
      temProg,
      temForjado,
      rebaixar,
      rodaEsportiva,
      statusAcerto,
      riscoQuebra,
      zeroCem,
      valorMercado: c.preco + valorPecas
    };
  }

  function comprarCarro(idCarro) {
    const modelo = CARROS_LOJA.find((x) => x.id === idCarro);
    if (!modelo) return;

    if (estado.dinheiro < modelo.preco) {
      toast("Dinheiro insuficiente para comprar este carro.");
      return;
    }

    if (estado.carroAtual) {
      const mecAtual = calcularMecanica();
      const retorno = mecAtual ? mecAtual.valorMercado : estado.carroAtual.preco;
      estado.dinheiro += retorno;
      toast(`Você vendeu o carro anterior por ${moeda(retorno)} e comprou o ${modelo.nome}!`);
    } else {
      toast(`Parabéns! Você comprou o ${modelo.nome}.`);
    }

    estado.dinheiro -= modelo.preco;
    estado.carroAtual = {
      ...modelo,
      cor: modelo.corPadrao,
      pecas: [],
      combustivel: "gasolina",
      pressaoAlvo: 0,
      mistura: 0,
      saude: 100
    };
    estado.aba = "garagem";
    sim.motorLigado = true;
    sim.rpm = 950;
    sim.rpmAlvo = 950;
    tocarRonco(1200, 0);
    salvarEstado();
    renderizarTudo();
  }

  function alternarPeca(idPeca) {
    const c = estado.carroAtual;
    if (!c) return;
    const peca = CATALOGO_PECAS.find((x) => x.id === idPeca);
    if (!peca) return;

    const idx = c.pecas.indexOf(idPeca);
    if (idx >= 0) {
      c.pecas.splice(idx, 1);
      estado.dinheiro += peca.preco;
      if (peca.habilitaTurbo) c.pressaoAlvo = 0;
      toast(`Peça removida: ${peca.nome} (+${moeda(peca.preco)})`);
    } else {
      if (estado.dinheiro < peca.preco) {
        toast("Saldo insuficiente para instalar esta peça.");
        return;
      }
      estado.dinheiro -= peca.preco;
      c.pecas.push(idPeca);
      if (peca.habilitaTurbo && c.pressaoAlvo === 0) {
        c.pressaoAlvo = 0.6;
      }
      toast(`Peça instalada: ${peca.nome} (-${moeda(peca.preco)})`);
    }

    salvarEstado();
    renderizarTudo();
  }

  function executarTeste(tipo) {
    const c = estado.carroAtual;
    const mec = calcularMecanica();
    if (!c || !mec) return;

    if (c.saude <= 15) {
      toast("Motor muito desgastado! Faça uma retífica na Oficina antes de acelerar.");
      return;
    }

    sim.motorLigado = true;
    sim.puxandoDyno = true;
    sim.rpm = 2200;
    sim.rpmAlvo = 7400;
    sim.chamaEscape = 1.0;
    tocarRonco(6800, mec.pressao);

    if (mec.riscoQuebra) {
      const dano = 24;
      c.saude = Math.max(10, c.saude - dano);
      const premioParcial = 650;
      estado.dinheiro += premioParcial;
      sim.picoCvDyno = mec.cv;
      sim.zeroACem = mec.zeroCem;
      toast(`ALERTA: ${mec.statusAcerto}! O motor sofreu dano (-${dano}% saúde). Prêmio: ${moeda(premioParcial)}.`);
    } else {
      c.saude = Math.max(20, c.saude - 3);
      const basePremio = tipo === "arrancada" ? 2100 : 1450;
      const premio = basePremio + Math.round(mec.cv * 11);
      estado.dinheiro += premio;
      sim.picoCvDyno = mec.cv;
      sim.zeroACem = mec.zeroCem;
      toast(
        tipo === "arrancada"
          ? `Vitória nos 201m (${mec.zeroCem}s no 0-100)! Você ganhou ${moeda(premio)}.`
          : `Puxada limpa no dinamômetro: ${mec.cv} cv! Prêmio: ${moeda(premio)}.`
      );
    }

    salvarEstado();
    renderizarTudo();
  }

  function revisarMotor() {
    const c = estado.carroAtual;
    if (!c) return;
    const custo = 1800;
    if (estado.dinheiro < custo) {
      toast("Saldo insuficiente para retificar o motor.");
      return;
    }
    estado.dinheiro -= custo;
    c.saude = 100;
    salvarEstado();
    renderizarTudo();
    toast("Motor retificado! Saúde restaurada para 100%.");
  }

  function venderCarroAtual() {
    const mec = calcularMecanica();
    if (!estado.carroAtual || !mec) return;
    const valor = mec.valorMercado;
    const nome = estado.carroAtual.nome;
    estado.dinheiro += valor;
    estado.carroAtual = null;
    estado.aba = "loja";
    sim.motorLigado = false;
    sim.rpm = 0;
    salvarEstado();
    renderizarTudo();
    toast(`Você vendeu o ${nome} por ${moeda(valor)}!`);
  }

  function mudarAba(novaAba) {
    estado.aba = novaAba;
    salvarEstado();
    renderizarTudo();
  }

  function renderizarLoja() {
    const grid = document.getElementById("lista-carros-loja");
    if (!grid) return;
    grid.innerHTML = "";

    CARROS_LOJA.forEach((carro) => {
      const card = document.createElement("div");
      card.className = "carro-loja-card";

      const ehAtual = estado.carroAtual?.id === carro.id;
      const poderCompra = estado.dinheiro + (estado.carroAtual ? (calcularMecanica()?.valorMercado || 0) : 0) >= carro.preco;

      card.innerHTML = `
        <div>
          <div class="carro-loja-topo">
            <h3>${carro.nome}</h3>
            <span class="carro-loja-ano">${carro.ano}</span>
          </div>
          <div class="carro-specs-mini">
            <span class="spec-tag">Motor ${carro.motor}</span>
            <span class="spec-tag">${carro.cvBase} cv</span>
            <span class="spec-tag">${carro.torqueBase.toFixed(1).replace(".", ",")} kgfm</span>
            <span class="spec-tag">${carro.peso} kg</span>
            <span class="spec-tag">Tração ${carro.tracao}</span>
          </div>
        </div>
        <div class="carro-loja-rodape">
          <span class="preco-carro">${moeda(carro.preco)}</span>
          <button type="button" class="btn ${ehAtual ? "btn-escuro" : "btn-vermelho"}" ${!poderCompra && !ehAtual ? "disabled" : ""}>
            ${ehAtual ? "Na Garagem" : "Comprar"}
          </button>
        </div>
      `;

      const btn = card.querySelector("button");
      if (btn && !ehAtual) {
        btn.addEventListener("click", () => comprarCarro(carro.id));
      } else if (btn && ehAtual) {
        btn.addEventListener("click", () => mudarAba("garagem"));
      }

      grid.appendChild(card);
    });
  }

  function renderizarGaragem() {
    const c = estado.carroAtual;
    const mec = calcularMecanica();

    document.getElementById("sem-carro-garagem")?.classList.toggle("oculto", !!c);
    document.getElementById("conteudo-garagem")?.classList.toggle("oculto", !c);

    if (!c || !mec) return;

    document.getElementById("garagem-modelo").textContent = `${c.nome} (${c.ano})`;
    const tagMotor = document.getElementById("garagem-motor-tag");
    tagMotor.textContent = mec.pressao > 0 ? `${c.motor} • Turbo ${mec.pressao.toFixed(1).replace(".", ",")} bar` : `${c.motor} • Aspirado`;
    tagMotor.classList.toggle("alerta", mec.riscoQuebra);

    document.getElementById("tele-cv").textContent = `${mec.cv} cv`;
    document.getElementById("tele-torque").textContent = `${mec.torque.toFixed(1).replace(".", ",")} kgfm`;
    document.getElementById("tele-pressao").textContent = `${mec.pressao.toFixed(1).replace(".", ",")} bar`;
    document.getElementById("tele-sonda").textContent = `${mec.lambda.toFixed(2).replace(".", ",")} λ`;
    document.getElementById("tele-temp").textContent = sim.motorLigado ? `${86 + Math.round(sim.rpm / 350)} °C` : "32 °C";
    document.getElementById("tele-saude").textContent = `${c.saude}%`;

    const btnLigar = document.getElementById("btn-ligar-motor");
    if (btnLigar) {
      btnLigar.textContent = sim.motorLigado ? "Desligar Motor" : "Ligar Motor";
      btnLigar.classList.toggle("ativo", sim.motorLigado);
    }

    const paleta = document.getElementById("paleta-cores");
    if (paleta) {
      paleta.innerHTML = "";
      CORES_DISPONIVEIS.forEach((hex) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = `cor-bolinha ${c.cor === hex ? "ativa" : ""}`;
        b.style.backgroundColor = hex;
        b.addEventListener("click", () => {
          c.cor = hex;
          salvarEstado();
          renderizarGaragem();
        });
        paleta.appendChild(b);
      });
    }
  }

  function renderizarOficina() {
    const c = estado.carroAtual;
    const mec = calcularMecanica();

    document.getElementById("sem-carro-oficina")?.classList.toggle("oculto", !!c);
    document.getElementById("conteudo-oficina")?.classList.toggle("oculto", !c);

    if (!c || !mec) return;

    const badgeAcerto = document.getElementById("status-acerto-badge");
    badgeAcerto.textContent = mec.statusAcerto;
    badgeAcerto.classList.toggle("alerta", mec.riscoQuebra);

    const selComb = document.getElementById("select-combustivel");
    if (selComb) selComb.value = c.combustivel;

    const rangePressao = document.getElementById("range-pressao");
    const labelPressao = document.getElementById("label-pressao-alvo");
    if (rangePressao && labelPressao) {
      rangePressao.disabled = !mec.temTurbo;
      rangePressao.value = mec.temTurbo ? c.pressaoAlvo : 0;
      labelPressao.textContent = mec.temTurbo
        ? `${Number(c.pressaoAlvo).toFixed(1).replace(".", ",")} bar`
        : "Instale o Kit Turbo";
    }

    const rangeMistura = document.getElementById("range-mistura");
    const labelMistura = document.getElementById("label-mistura");
    if (rangeMistura && labelMistura) {
      rangeMistura.value = c.mistura || 0;
      const val = Number(c.mistura || 0);
      labelMistura.textContent = val > 0 ? `+${val}%` : `${val}%`;
    }

    document.getElementById("contador-pecas").textContent = `${c.pecas.length}/${CATALOGO_PECAS.length} instaladas`;

    const lista = document.getElementById("lista-pecas");
    lista.innerHTML = "";
    CATALOGO_PECAS.forEach((peca) => {
      const instalada = c.pecas.includes(peca.id);
      const podePagar = estado.dinheiro >= peca.preco;

      const row = document.createElement("div");
      row.className = "peca-row";
      row.innerHTML = `
        <div>
          <h4>${peca.nome}</h4>
          <p>${peca.desc}</p>
          <span class="peca-tag-ganho">${peca.ganho} • ${moeda(peca.preco)}</span>
        </div>
        <button type="button" class="btn-peca ${instalada ? "remover" : "instalar"}" ${!instalada && !podePagar ? "disabled" : ""}>
          ${instalada ? "Remover" : "Instalar"}
        </button>
      `;
      row.querySelector("button").addEventListener("click", () => alternarPeca(peca.id));
      lista.appendChild(row);
    });
  }

  function renderizarPista() {
    const c = estado.carroAtual;
    const mec = calcularMecanica();

    document.getElementById("sem-carro-pista")?.classList.toggle("oculto", !!c);
    document.getElementById("conteudo-pista")?.classList.toggle("oculto", !c);

    if (!c || !mec) return;

    document.getElementById("dyno-pico-cv").textContent = `${sim.picoCvDyno || mec.cv} cv`;
    document.getElementById("dyno-zero-cem").textContent = `${mec.zeroCem.toFixed(1).replace(".", ",")} s`;
    document.getElementById("venda-titulo").textContent = `Vender ${c.nome}`;
    document.getElementById("venda-valor").textContent = moeda(mec.valorMercado);
  }

  function renderizarTudo() {
    document.getElementById("hud-dinheiro").textContent = moeda(estado.dinheiro);
    document.getElementById("status-carro-topo").textContent = estado.carroAtual
      ? `${estado.carroAtual.nome} (${estado.carroAtual.motor})`
      : "Sem carro selecionado";

    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.aba === estado.aba);
    });

    document.querySelectorAll(".aba").forEach((sec) => {
      sec.classList.toggle("ativa", sec.id === `aba-${estado.aba}`);
    });

    renderizarLoja();
    renderizarGaragem();
    renderizarOficina();
    renderizarPista();
  }

  // Renderização 2D ilustrada e animada do carro no Canvas
  function desenharCarro2D(ctx, w, h, dt) {
    const c = estado.carroAtual;
    const mec = calcularMecanica();

    // Fundo da oficina / pista
    const sky = ctx.createLinearGradient(0, 0, 0, h * 0.76);
    sky.addColorStop(0, "#0e1522");
    sky.addColorStop(1, "#192436");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h * 0.76);

    // Detalhes da oficina ao fundo (janelas e colunas)
    ctx.fillStyle = "#111927";
    for (let x = 50; x < w; x += 210) {
      ctx.fillRect(x, 38, 130, 86);
      ctx.strokeStyle = "#29374f";
      ctx.lineWidth = 2;
      ctx.strokeRect(x, 38, 130, 86);
      ctx.beginPath();
      ctx.moveTo(x + 65, 38);
      ctx.lineTo(x + 65, 124);
      ctx.moveTo(x, 81);
      ctx.lineTo(x + 130, 81);
      ctx.stroke();
    }

    // Bancada lateral
    ctx.fillStyle = "#1f293b";
    ctx.fillRect(36, 178, 145, 76);
    ctx.fillStyle = "#475569";
    ctx.fillRect(30, 172, 157, 8);

    // Asfalto / Piso da oficina
    ctx.fillStyle = "#161b24";
    ctx.fillRect(0, h * 0.76, w, h * 0.24);
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.76);
    ctx.lineTo(w, h * 0.76);
    ctx.stroke();

    // Faixas do piso correndo quando acelera
    ctx.strokeStyle = "rgba(245, 158, 11, 0.35)";
    ctx.lineWidth = 4;
    const offsetPiso = (sim.rodaAngulo * 28) % 80;
    for (let x = -80; x < w + 80; x += 80) {
      ctx.beginPath();
      ctx.moveTo(x - offsetPiso, h * 0.87);
      ctx.lineTo(x + 38 - offsetPiso, h * 0.87);
      ctx.stroke();
    }

    if (!c || !mec) return;

    // Vibração do motor ligado
    const vibraY = sim.motorLigado ? Math.sin(performance.now() * (0.03 + sim.rpm * 0.00001)) * (1.1 + sim.rpm / 3200) : 0;
    const rebaixado = mec.rebaixar || 0;
    const baseY = 235 + rebaixado + vibraY;

    // Sombra no chão
    ctx.fillStyle = "rgba(0,0,0,0.6)";
    ctx.beginPath();
    ctx.ellipse(425, 266, 235, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    // Escape esportivo (se instalado)
    if (c.pecas.includes("escape_inox")) {
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 8;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(215, baseY + 2);
      ctx.lineTo(165, baseY + 2);
      ctx.lineTo(156, baseY - 6);
      ctx.stroke();
    }

    // Fumaça / Chama no escape
    if (sim.motorLigado && Math.random() < 0.35) {
      sim.fumaca.push({
        x: 158,
        y: baseY - 4,
        vx: -1.8 - Math.random() * 2.2,
        vy: -0.4 - Math.random() * 0.7,
        r: 4 + Math.random() * 4,
        alpha: 0.55
      });
    }

    for (let i = sim.fumaca.length - 1; i >= 0; i--) {
      const f = sim.fumaca[i];
      f.x += f.vx;
      f.y += f.vy;
      f.r += 0.25;
      f.alpha -= 0.018;
      if (f.alpha <= 0) {
        sim.fumaca.splice(i, 1);
        continue;
      }
      ctx.fillStyle = `rgba(203, 213, 225, ${f.alpha})`;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }

    if (sim.chamaEscape > 0.05) {
      ctx.fillStyle = `rgba(251, 146, 60, ${sim.chamaEscape})`;
      ctx.beginPath();
      ctx.ellipse(144, baseY - 6, 18 * sim.chamaEscape, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      sim.chamaEscape *= 0.88;
    }

    // Carroceria lateral (adaptada por silhueta do modelo)
    ctx.fillStyle = c.cor;
    ctx.strokeStyle = "#090d16";
    ctx.lineWidth = 3.5;

    ctx.beginPath();
    if (c.estilo === "sedan_antigo" || c.estilo === "sedan_grande") {
      // Silhueta 3 volumes (Chevette / Opala)
      const extraL = c.estilo === "sedan_grande" ? 24 : 0;
      ctx.moveTo(175 - extraL, baseY - 35);
      ctx.lineTo(182 - extraL, baseY - 72);
      ctx.lineTo(285, baseY - 75);
      ctx.lineTo(335, baseY - 134);
      ctx.lineTo(510, baseY - 134);
      ctx.lineTo(568, baseY - 76);
      ctx.lineTo(665 + extraL, baseY - 66);
      ctx.lineTo(672 + extraL, baseY - 28);
      ctx.lineTo(656 + extraL, baseY);
      ctx.lineTo(184 - extraL, baseY);
    } else if (c.estilo === "hatch_jdm" || c.estilo === "hatch_redondo") {
      // Silhueta Hatch esportivo arredondado (Civic / Corsa)
      ctx.moveTo(192, baseY - 32);
      ctx.quadraticCurveTo(196, baseY - 82, 240, baseY - 122);
      ctx.lineTo(475, baseY - 128);
      ctx.quadraticCurveTo(535, baseY - 118, 575, baseY - 75);
      ctx.quadraticCurveTo(655, baseY - 66, 672, baseY - 34);
      ctx.lineTo(660, baseY);
      ctx.lineTo(200, baseY);
    } else {
      // Silhueta Hatch Quadrado / Compacto (Gol Quadrado / Uno)
      ctx.moveTo(195, baseY - 32);
      ctx.lineTo(205, baseY - 76);
      ctx.lineTo(235, baseY - 134);
      ctx.lineTo(515, baseY - 134);
      ctx.lineTo(575, baseY - 76);
      ctx.lineTo(668, baseY - 66);
      ctx.lineTo(672, baseY - 30);
      ctx.lineTo(656, baseY);
      ctx.lineTo(200, baseY);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Vidros laterais
    ctx.fillStyle = "#0f172a";
    ctx.strokeStyle = "#64748b";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(260, baseY - 80);
    ctx.lineTo(295, baseY - 125);
    ctx.lineTo(405, baseY - 125);
    ctx.lineTo(405, baseY - 80);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(418, baseY - 80);
    ctx.lineTo(418, baseY - 125);
    ctx.lineTo(502, baseY - 125);
    ctx.lineTo(552, baseY - 80);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Friso lateral e maçanetas
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(198, baseY - 34, 462, 7);
    ctx.fillStyle = "#cbd5e1";
    ctx.fillRect(378, baseY - 66, 20, 5);

    // Farol e lanterna
    ctx.fillStyle = "#fef08a";
    ctx.fillRect(650, baseY - 58, 20, 14);
    ctx.fillStyle = "#ef4444";
    ctx.fillRect(194, baseY - 60, 13, 18);

    // Para-choques
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(664, baseY - 26, 16, 20);
    ctx.fillRect(182, baseY - 26, 16, 20);

    // Intercooler frontal (se instalado)
    if (mec.temTurbo) {
      ctx.fillStyle = "#e2e8f0";
      ctx.fillRect(672, baseY - 44, 13, 28);
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(672, baseY - 44, 13, 28);
    }

    // Rodas dianteira e traseira girando
    const rodasX = [292, 578];
    const rodaY = 235;
    rodasX.forEach((rx) => {
      // Caixa de roda
      ctx.fillStyle = "#080b10";
      ctx.beginPath();
      ctx.arc(rx, rodaY, 44, Math.PI, 0);
      ctx.fill();

      // Pneu
      ctx.fillStyle = "#181f2c";
      ctx.beginPath();
      ctx.arc(rx, rodaY, 38, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#090d16";
      ctx.lineWidth = 3;
      ctx.stroke();

      // Aro girando
      ctx.save();
      ctx.translate(rx, rodaY);
      ctx.rotate(sim.rodaAngulo);

      ctx.fillStyle = mec.rodaEsportiva ? "#f8fafc" : "#94a3b8";
      ctx.beginPath();
      ctx.arc(0, 0, 23, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = mec.rodaEsportiva ? "#ef4444" : "#334155";
      ctx.lineWidth = 3.5;
      for (let a = 0; a < Math.PI; a += Math.PI / 3) {
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * -20, Math.sin(a) * -20);
        ctx.lineTo(Math.cos(a) * 20, Math.sin(a) * 20);
        ctx.stroke();
      }

      ctx.fillStyle = "#1e293b";
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  function loopAnimacao(agora) {
    const dt = Math.min(0.05, (agora - sim.ultimoTempo) / 1000);
    sim.ultimoTempo = agora;

    if (sim.motorLigado) {
      const marchaLenta = estado.carroAtual?.pecas.includes("comando_bravo")
        ? 1050 + Math.sin(agora * 0.025) * 140
        : 920;

      if (sim.rpmAlvo > marchaLenta) {
        sim.rpm += (sim.rpmAlvo - sim.rpm) * 0.14;
        if (sim.rpm >= 7100) {
          sim.chamaEscape = 0.9;
          sim.rpmAlvo = marchaLenta;
          sim.puxandoDyno = false;
        }
      } else {
        sim.rpm += (marchaLenta - sim.rpm) * 0.12;
      }

      if (sim.puxandoDyno) {
        sim.rodaAngulo += dt * (sim.rpm / 220);
        sim.velocidade = Math.min(245, Math.round((sim.rpm - 900) * 0.032));
        sim.marcha = Math.min(5, Math.max(1, Math.ceil(sim.velocidade / 45)));
      } else {
        sim.velocidade = Math.max(0, Math.round(sim.velocidade * 0.92));
        sim.marcha = 1;
      }
    } else {
      sim.rpm = 0;
      sim.velocidade = 0;
      sim.marcha = 1;
    }

    const rpmFill = document.getElementById("dyno-rpm-fill");
    const rpmTxt = document.getElementById("dyno-rpm-texto");
    const kmhTxt = document.getElementById("dyno-kmh");
    if (rpmFill && rpmTxt && kmhTxt) {
      const pct = Math.min(100, Math.max(6, (sim.rpm / 7500) * 100));
      rpmFill.style.width = `${pct}%`;
      rpmTxt.textContent = `${Math.round(sim.rpm)} RPM • ${sim.marcha}ª Marcha`;
      kmhTxt.textContent = `${sim.velocidade} km/h`;
    }

    const canvas = document.getElementById("canvas-carro");
    if (canvas) {
      const ctx = canvas.getContext("2d");
      if (ctx) desenharCarro2D(ctx, canvas.width, canvas.height, dt);
    }

    requestAnimationFrame(loopAnimacao);
  }

  function inicializarEventos() {
    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.dataset.aba) mudarAba(btn.dataset.aba);
      });
    });

    document.getElementById("btn-ir-loja")?.addEventListener("click", () => mudarAba("loja"));
    document.getElementById("btn-garagem-oficina")?.addEventListener("click", () => mudarAba("oficina"));
    document.getElementById("btn-garagem-pista")?.addEventListener("click", () => mudarAba("pista"));

    document.getElementById("btn-ligar-motor")?.addEventListener("click", () => {
      if (!estado.carroAtual) return;
      sim.motorLigado = !sim.motorLigado;
      if (sim.motorLigado) {
        sim.rpm = 1200;
        sim.rpmAlvo = 950;
        tocarRonco(1400, 0);
      }
      renderizarGaragem();
    });

    document.getElementById("btn-acelerar-parado")?.addEventListener("click", () => {
      const mec = calcularMecanica();
      if (!estado.carroAtual || !mec) return;
      sim.motorLigado = true;
      sim.rpmAlvo = 7200;
      sim.chamaEscape = 1.0;
      tocarRonco(6900, mec.pressao);
    });

    document.getElementById("select-combustivel")?.addEventListener("change", (e) => {
      if (!estado.carroAtual) return;
      estado.carroAtual.combustivel = e.target.value;
      salvarEstado();
      renderizarTudo();
    });

    document.getElementById("range-pressao")?.addEventListener("input", (e) => {
      if (!estado.carroAtual) return;
      estado.carroAtual.pressaoAlvo = Number(e.target.value);
      salvarEstado();
      renderizarTudo();
    });

    document.getElementById("range-mistura")?.addEventListener("input", (e) => {
      if (!estado.carroAtual) return;
      estado.carroAtual.mistura = Number(e.target.value);
      salvarEstado();
      renderizarTudo();
    });

    document.getElementById("btn-revisar-motor")?.addEventListener("click", revisarMotor);
    document.getElementById("btn-puxada-dyno")?.addEventListener("click", () => executarTeste("dyno"));
    document.getElementById("btn-arrancada")?.addEventListener("click", () => executarTeste("arrancada"));
    document.getElementById("btn-vender-atual")?.addEventListener("click", venderCarroAtual);

    document.getElementById("btn-reset-geral")?.addEventListener("click", () => {
      estado = estadoPadrao();
      sim.motorLigado = false;
      sim.rpm = 0;
      try {
        localStorage.removeItem(SAVE_KEY);
      } catch (_) {}
      renderizarTudo();
      toast("Jogo resetado! Você voltou aos Classificados com R$ 32.000.");
    });
  }

  function start() {
    inicializarEventos();
    renderizarTudo();
    requestAnimationFrame(loopAnimacao);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
