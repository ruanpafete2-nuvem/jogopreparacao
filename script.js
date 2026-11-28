const estadoBase = {
  dinheiroInicial: 25000,
  versao: "0.1.0-base"
};

function formatarMoeda(valor) {
  return valor.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0
  });
}

function iniciarBase() {
  const saldoEl = document.getElementById("saldo-topo");
  if (saldoEl) {
    saldoEl.textContent = formatarMoeda(estadoBase.dinheiroInicial);
  }
  console.log("Jogo de Preparação iniciado:", estadoBase);
}

document.addEventListener("DOMContentLoaded", iniciarBase);
