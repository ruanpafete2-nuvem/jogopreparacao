(function () {
  const SAVE_KEY = "garagem2d_save_v2";

  // Opcional: se você subir imagens próprias para essas pastas no GitHub,
  // basta colocar o caminho aqui (ex.: "assets/cenarios/oficina.png").
  // Enquanto estiver null, ele usa os desenhos 2D vetoriais nativos.
  const ASSETS_OPCIONAIS = {
    cenarioGaragem: null,
    carroAtual: null
  };

  const PECAS = [
    {
      id: "escape_4x1",
      nome: "Coletor 4x1 + Escapamento Esportivo",
      desc: "Melhora a vazão dos gases no motor AP 1.8 e adiciona ponteira esportiva.",
      ganho: "+8 cv • +1,4 kgfm",
      preco: 2200,
      cv: 8,
      torque: 1.4,
      bar: 0,
      rebaixarPx: 0,
      layerId: "peca-vis-escape"
    },
    {
      id: "comando_276",
      nome: "Comando de Válvulas 276°",
      desc: "Aumenta a permanência de abertura das válvulas para subir giro com força.",
      ganho: "+15 cv • +1,9 kgfm",
      preco: 3400,
      cv: 15,
      torque: 1.9,
      bar: 0,
      rebaixarPx: 0,
      layerId: null
    },
    {
      id: "kit_turbo_08",
      nome: "Kit Turbo + Intercooler Frontal (0,8 bar)",
      desc: "Pressurização de admissão com intercooler na frente e pico de 0,8 bar.",
      ganho: "+62 cv • +10,2 kgfm • 0,8 bar",
      preco: 8500,
      cv: 62,
      torque: 10.2,
      bar: 0.8,
      rebaixarPx: 0,
      layerId: "peca-vis-intercooler"
    },
    {
      id: "suspensao_rosca",
      nome: "Suspensão de Rosca Esportiva",
      desc: "Baixa o centro de gravidade do Gol quadrado na garagem e melhora estabilidade.",
      ganho: "+4 cv • +0,8 kgfm • Altura ajustada",
      preco: 2600,
      cv: 4,
      torque: 0.8,
      bar: 0,
      rebaixarPx: 7,
      layerId: null
    },
    {
      id: "rodas_15_liga",
      nome: "Rodas Liga Leve 15\" Esportivas",
      desc: "Rodas mais leves com acabamento esportivo.",
      ganho: "+3 cv • +0,6 kgfm",
      preco: 3200,
      cv: 3,
      torque: 0.6,
      bar: 0,
      rebaixarPx: 0,
      layerId: null
    }
  ];

  function estadoInicial() {
    return {
      tela: "inicio",
      dinheiro: 25000,
      ultimoDyno: null,
      carro: {
        nome: "VW Gol Quadrado (1988)",
        motor: "AP 1.8",
        valorBase: 18000,
        cvBase: 92,
        torqueBase: 15.2,
        pecas: []
      }
    };
  }

  function carregarSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return estadoInicial();
      const parsed = JSON.parse(raw);
      const base = estadoInicial();
      return {
        tela: typeof parsed.tela === "string" ? parsed.tela : base.tela,
        dinheiro: typeof parsed.dinheiro === "number" ? parsed.dinheiro : base.dinheiro,
        ultimoDyno: parsed.ultimoDyno || null,
        carro: {
          nome: parsed.carro?.nome || base.carro.nome,
          motor: parsed.carro?.motor || base.carro.motor,
          valorBase: typeof parsed.carro?.valorBase === "number" ? parsed.carro.valorBase : base.carro.valorBase,
          cvBase: typeof parsed.carro?.cvBase === "number" ? parsed.carro.cvBase : base.carro.cvBase,
          torqueBase: typeof parsed.carro?.torqueBase === "number" ? parsed.carro.torqueBase : base.carro.torqueBase,
          pecas: Array.isArray(parsed.carro?.pecas) ? parsed.carro.pecas : []
        }
      };
    } catch (_) {
      return estadoInicial();
    }
  }

  let estado = carregarSave();

  function salvar() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(estado));
    } catch (_) {}
  }

  function mostrarAviso(msg) {
    const el = document.getElementById("alerta-sistema");
    if (!el) return;
    el.textContent = msg;
    el.classList.remove("oculto");
  }

  function grana(v) {
    return Number(v || 0).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
      maximumFractionDigits: 0
    });
  }

  function calcularStats() {
    let cv = estado.carro.cvBase;
    let torque = estado.carro.torqueBase;
    let bar = 0;
    let rebaixarPx = 0;
    let valorPecas = 0;

    for (const id of estado.carro.pecas) {
      const p = PECAS.find((item) => item.id === id);
      if (p) {
        cv += p.cv;
        torque += p.torque;
        bar += p.bar;
        rebaixarPx += p.rebaixarPx;
        valorPecas += Math.round(p.preco * 0.75);
      }
    }

    return {
      cv,
      torque: Number(torque.toFixed(1)),
      bar: Number(bar.toFixed(1)),
      rebaixarPx,
      valorVenda: estado.carro.valorBase + valorPecas
    };
  }

  function irParaTela(nomeTela) {
    estado.tela = nomeTela;
    salvar();
    renderizar();
  }

  function alternarPeca(idPeca) {
    const peca = PECAS.find((p) => p.id === idPeca);
    if (!peca) return;

    const idx = estado.carro.pecas.indexOf(idPeca);
    if (idx >= 0) {
      estado.carro.pecas.splice(idx, 1);
      estado.dinheiro += peca.preco;
      mostrarAviso(`Removido: ${peca.nome} (+${grana(peca.preco)})`);
    } else {
      if (estado.dinheiro < peca.preco) {
        mostrarAviso("Saldo insuficiente para instalar esta peça.");
        return;
      }
      estado.dinheiro -= peca.preco;
      estado.carro.pecas.push(idPeca);
      mostrarAviso(`Instalado: ${peca.nome} (-${grana(peca.preco)})`);
    }

    salvar();
    renderizar();
  }

  function puxarDinamometro() {
    const stats = calcularStats();
    const premio = 1200 + Math.round(stats.cv * 12);
    estado.dinheiro += premio;
    estado.ultimoDyno = `${stats.cv} cv • ${stats.torque.toFixed(1).replace(".", ",")} kgfm (+${grana(premio)})`;
    salvar();
    renderizar();
    mostrarAviso(`Puxada concluída no dinamômetro! Prêmio recebido: ${grana(premio)}.`);
  }

  function venderCarro() {
    const stats = calcularStats();
    const valorRecebido = stats.valorVenda;
    estado.dinheiro += valorRecebido;
    estado.ultimoDyno = null;
    estado.carro = {
      nome: "VW Gol Quadrado GL (1991)",
      motor: "AP 1.8",
      valorBase: 19500,
      cvBase: 94,
      torqueBase: 15.5,
      pecas: []
    };
    salvar();
    renderizar();
    mostrarAviso(`Carro vendido por ${grana(valorRecebido)}! Um novo Gol entrou na garagem.`);
  }

  function resetarSave() {
    estado = estadoInicial();
    try {
      localStorage.removeItem(SAVE_KEY);
    } catch (_) {}
    renderizar();
    mostrarAviso("Progresso resetado para o início.");
  }

  function atualizarVisual(stats) {
    const instaladas = estado.carro.pecas;

    const imgCenario = document.getElementById("img-cenario-custom");
    if (imgCenario && ASSETS_OPCIONAIS.cenarioGaragem) {
      imgCenario.src = ASSETS_OPCIONAIS.cenarioGaragem;
      imgCenario.classList.remove("oculto");
    }

    const imgCarro = document.getElementById("img-carro-custom");
    const svgCarro = document.getElementById("svg-carro-2d");
    if (imgCarro && ASSETS_OPCIONAIS.carroAtual) {
      imgCarro.src = ASSETS_OPCIONAIS.carroAtual;
      imgCarro.classList.remove("oculto");
      if (svgCarro) svgCarro.classList.add("oculto");
    } else {
      if (imgCarro) imgCarro.classList.add("oculto");
      if (svgCarro) svgCarro.classList.remove("oculto");
    }

    PECAS.forEach((p) => {
      if (!p.layerId) return;
      const el = document.getElementById(p.layerId);
      if (el) {
        el.classList.toggle("oculto", !instaladas.includes(p.id));
      }
    });

    const grupoSusp = document.getElementById("grupo-suspensao");
    if (grupoSusp) {
      grupoSusp.setAttribute("transform", `translate(0, ${stats.rebaixarPx})`);
    }

    const temRodas15 = instaladas.includes("rodas_15_liga");
    document.querySelectorAll(".roda-aro").forEach((aro) => {
      aro.setAttribute("fill", temRodas15 ? "#f8fafc" : "#cbd5e1");
      aro.setAttribute("stroke", temRodas15 ? "#ef4444" : "none");
      aro.setAttribute("stroke-width", temRodas15 ? "3" : "0");
    });

    const badge = document.getElementById("garagem-badge-acerto");
    if (badge) {
      badge.textContent = stats.bar > 0
        ? `${estado.carro.motor} • Turbo ${stats.bar.toFixed(1).replace(".", ",")} bar`
        : `${estado.carro.motor} • Aspirado`;
      badge.classList.toggle("turbo", stats.bar > 0);
    }
  }

  function renderizarOficina() {
    const lista = document.getElementById("lista-pecas-oficina");
    const resumo = document.getElementById("oficina-resumo-pecas");
    if (resumo) {
      resumo.textContent = `${estado.carro.pecas.length}/${PECAS.length} peças`;
    }
    if (!lista) return;

    lista.innerHTML = "";
    PECAS.forEach((peca) => {
      const instalada = estado.carro.pecas.includes(peca.id);
      const podeComprar = estado.dinheiro >= peca.preco;

      const card = document.createElement("div");
      card.className = "peca-card";

      const info = document.createElement("div");
      info.className = "peca-info";
      info.innerHTML = `
        <h3>${peca.nome}</h3>
        <p>${peca.desc}</p>
        <span class="peca-meta">${peca.ganho} • ${grana(peca.preco)}</span>
      `;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `btn-acao-peca ${instalada ? "remover" : "instalar"}`;
      btn.textContent = instalada ? "Remover" : "Instalar";
      btn.disabled = !instalada && !podeComprar;
      btn.addEventListener("click", () => alternarPeca(peca.id));

      card.appendChild(info);
      card.appendChild(btn);
      lista.appendChild(card);
    });
  }

  function renderizar() {
    const stats = calcularStats();

    const granaEl = document.getElementById("hud-dinheiro");
    if (granaEl) granaEl.textContent = grana(estado.dinheiro);

    document.querySelectorAll(".tela").forEach((sec) => {
      sec.classList.toggle("ativa", sec.id === `tela-${estado.tela}`);
    });

    document.querySelectorAll(".nav-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tela === estado.tela);
    });

    const nomeCarro = document.getElementById("garagem-nome-carro");
    if (nomeCarro) nomeCarro.textContent = estado.carro.nome;

    const motorEl = document.getElementById("garagem-motor");
    if (motorEl) motorEl.textContent = estado.carro.motor;

    const cvEl = document.getElementById("garagem-potencia");
    if (cvEl) cvEl.textContent = `${stats.cv} cv`;

    const torqEl = document.getElementById("garagem-torque");
    if (torqEl) torqEl.textContent = `${stats.torque.toFixed(1).replace(".", ",")} kgfm`;

    const barEl = document.getElementById("garagem-pressao");
    if (barEl) barEl.textContent = `${stats.bar.toFixed(1).replace(".", ",")} bar`;

    const dynoRes = document.getElementById("dyno-resultado");
    if (dynoRes) {
      dynoRes.textContent = estado.ultimoDyno || "Aguardando puxada...";
    }

    const valVendaEl = document.getElementById("valor-avaliacao-carro");
    if (valVendaEl) valVendaEl.textContent = grana(stats.valorVenda);

    atualizarVisual(stats);
    renderizarOficina();
  }

  function inicializar() {
    document.querySelectorAll(".nav-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.dataset.tela) irParaTela(btn.dataset.tela);
      });
    });

    document.getElementById("btn-comecar-jogo")?.addEventListener("click", () => irParaTela("garagem"));
    document.getElementById("btn-ir-oficina")?.addEventListener("click", () => irParaTela("oficina"));
    document.getElementById("btn-ir-dyno")?.addEventListener("click", () => irParaTela("dinamometro"));
    document.getElementById("btn-puxar-dyno")?.addEventListener("click", puxarDinamometro);
    document.getElementById("btn-vender-carro")?.addEventListener("click", venderCarro);
    document.getElementById("btn-reset-save")?.addEventListener("click", resetarSave);

    renderizar();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", inicializar);
  } else {
    inicializar();
  }
})();
