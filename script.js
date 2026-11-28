const STORAGE_KEY = "prep_auto_2d_save_v1";

const CATALOGO_PECAS = [
  {
    id: "escape_4x1",
    nome: "Coletor 4x1 + Abafador",
    descricao: "Melhora a evacuação dos gases do motor AP 1.8.",
    ganhoTexto: "+8 cv e +1,4 kgfm",
    preco: 2200,
    potencia: 8,
    torque: 1.4,
    visual: "escape"
  },
  {
    id: "comando_276",
    nome: "Comando Esportivo 276°",
    descricao: "Aumenta o tempo de abertura das válvulas em médias e altas rotações.",
    ganhoTexto: "+14 cv e +1,8 kgfm",
    preco: 3400,
    potencia: 14,
    torque: 1.8,
    visual: null
  },
  {
    id: "kit_turbo_08",
    nome: "Kit Turbo + Intercooler (0,8 bar)",
    descricao: "Pressurização de admissão com resfriamento do ar.",
    ganhoTexto: "+58 cv e +9,5 kgfm",
    preco: 8500,
    potencia: 58,
    torque: 9.5,
    visual: "intercooler",
    turbo: true
  },
  {
    id: "rodas_liga_15",
    nome: "Rodas Liga Leve 15\" Esportivas",
    descricao: "Conjunto mais leve e visual de rua acertado.",
    ganhoTexto: "+3 cv e +0,5 kgfm",
    preco: 3100,
    potencia: 3,
    torque: 0.5,
    visual: "rodas"
  }
];

function criarEstadoPadrao() {
  return {
    telaAtual: "inicial",
    dinheiro: 25000,
    carro: {
      nome: "VW Gol Quadrado (1988)",
      motor: "AP 1.8",
      potenciaBase: 92,
      torqueBase: 15.2,
      pecasInstaladas: []
    }
  };
}

let estado = carregarEstado();

function carregarEstado() {
  try {
    const salvo = localStorage.getItem(STORAGE_KEY);
    if (!salvo) return criarEstadoPadrao();
    const parsed = JSON.parse(salvo);
    const padrao = criarEstadoPadrao();
    return {
      ...padrao,
      ...parsed,
      carro: {
        ...padrao.carro,
        ...(parsed.carro || {}),
        pecasInstaladas: Array.isArray(parsed.carro?.pecasInstaladas)
          ? parsed.carro.pecasInstaladas
          : []
      }
    };
  } catch (e) {
    return criarEstadoPadrao();
  }
}

function salvarEstado() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(estado));
  } catch (e) {
    console.warn("Não foi possível salvar no localStorage:", e);
  }
}

function formatarMoeda(valor) {
  return valor.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0
  });
}

function calcularDesempenho() {
  let potencia = estado.carro.potenciaBase;
  let torque = estado.carro.torqueBase;
  let temTurbo = false;

  for (const id of estado.carro.pecasInstaladas) {
    const peca = CATALOGO_PECAS.find((item) => item.id === id);
    if (peca) {
      potencia += peca.potencia;
      torque += peca.torque;
      if (peca.turbo) temTurbo = true;
    }
  }

  return {
    potencia,
    torque: Number(torque.toFixed(1)),
    temTurbo
  };
}

function alternarPeca(idPeca) {
  const peca = CATALOGO_PECAS.find((item) => item.id === idPeca);
  if (!peca) return;

  const indice = estado.carro.pecasInstaladas.indexOf(idPeca);
  const jaInstalada = indice !== -1;

  if (jaInstalada) {
    estado.carro.pecasInstaladas.splice(indice, 1);
    estado.dinheiro += peca.preco;
  } else {
    if (estado.dinheiro < peca.preco) return;
    estado.dinheiro -= peca.preco;
    estado.carro.pecasInstaladas.push(idPeca);
  }

  salvarEstado();
  renderizar();
}

function mudarTela(nomeTela) {
  estado.telaAtual = nomeTela;
  salvarEstado();
  renderizar();
}

function resetarJogo() {
  estado = criarEstadoPadrao();
  salvarEstado();
  renderizar();
}

function atualizarVisualCarro(desempenho) {
  const instaladas = estado.carro.pecasInstaladas;

  const escapeEl = document.getElementById("layer-escape");
  if (escapeEl) {
    escapeEl.classList.toggle("oculta", !instaladas.includes("escape_4x1"));
  }

  const intercoolerEl = document.getElementById("layer-intercooler");
  if (intercoolerEl) {
    intercoolerEl.classList.toggle("oculta", !instaladas.includes("kit_turbo_08"));
  }

  const rodasEsportivas = instaladas.includes("rodas_liga_15");
  document.querySelectorAll(".aro-roda").forEach((aro) => {
    aro.setAttribute("fill", rodasEsportivas ? "#f8fafc" : "#94a3b8");
    aro.setAttribute("stroke", rodasEsportivas ? "#ef4444" : "none");
    aro.setAttribute("stroke-width", rodasEsportivas ? "2.5" : "0");
  });

  const statusPill = document.getElementById("status-aspiracao");
  if (statusPill) {
    statusPill.textContent = desempenho.temTurbo ? "Turbo Alimentado" : "Aspirado";
    statusPill.classList.toggle("turbo", desempenho.temTurbo);
  }
}

function renderizarPecas() {
  const container = document.getElementById("lista-pecas");
  if (!container) return;

  container.innerHTML = "";

  CATALOGO_PECAS.forEach((peca) => {
    const instalada = estado.carro.pecasInstaladas.includes(peca.id);
    const podeComprar = estado.dinheiro >= peca.preco;

    const item = document.createElement("div");
    item.className = "peca-item";

    const info = document.createElement("div");
    info.className = "peca-info";
    info.innerHTML = `
      <h4>${peca.nome}</h4>
      <p>${
