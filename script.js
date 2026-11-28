* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
  -webkit-tap-highlight-color: transparent;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  background-color: #0b0e14;
  color: #f3f5f8;
  min-height: 100dvh;
}

#app {
  max-width: 820px;
  margin: 0 auto;
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
}

.topo {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  padding: 14px 16px;
  background-color: #131822;
  border-bottom: 1px solid #232c3d;
  position: sticky;
  top: 0;
  z-index: 10;
}

.marca {
  display: flex;
  align-items: center;
  gap: 8px;
}

.badge {
  background-color: #ef4444;
  color: #ffffff;
  font-size: 0.72rem;
  font-weight: 800;
  padding: 3px 7px;
  border-radius: 6px;
}

.topo h1 {
  font-size: 1rem;
  font-weight: 700;
}

.topo-acoes {
  display: flex;
  align-items: center;
  gap: 8px;
}

.saldo {
  background-color: #12261e;
  border: 1px solid #1f4d3a;
  color: #34d399;
  padding: 6px 10px;
  border-radius: 8px;
  font-weight: 700;
  font-size: 0.9rem;
  white-space: nowrap;
}

.btn-ghost {
  background-color: #1d2533;
  color: #e2e8f0;
  border: 1px solid #2f3b52;
  padding: 6px 10px;
  border-radius: 8px;
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
}

.tela {
  display: none;
  padding: 16px;
  flex: 1;
}

.tela.ativa {
  display: block;
}

.hero-card {
  margin-top: 12px;
  background: linear-gradient(160deg, #161c28 0%, #10141d 100%);
  border: 1px solid #253044;
  border-radius: 16px;
  padding: 24px 20px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.tag-estilo {
  color: #f87171;
  font-size: 0.75rem;
  font-weight: 800;
  letter-spacing: 0.06em;
}

.hero-card h2 {
  font-size: 1.55rem;
  line-height: 1.2;
}

.descricao {
  color: #9aa7bd;
  font-size: 0.95rem;
  line-height: 1.5;
}

.btn-primario {
  margin-top: 6px;
  background-color: #ef4444;
  color: #ffffff;
  border: none;
  border-radius: 12px;
  padding: 14px 18px;
  font-size: 1rem;
  font-weight: 700;
  cursor: pointer;
  width: 100%;
}

.btn-primario:active {
  transform: scale(0.99);
  background-color: #dc2626;
}

.painel-carro {
  background-color: #131822;
  border: 1px solid #232c3d;
  border-radius: 16px;
  padding: 16px;
  margin-bottom: 16px;
}

.carro-cabecalho {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 10px;
  margin-bottom: 12px;
}

.subtitulo {
  font-size: 0.7rem;
  font-weight: 700;
  color: #94a3b8;
  letter-spacing: 0.05em;
}

.carro-cabecalho h2 {
  font-size: 1.15rem;
  margin-top: 2px;
}

.pill {
  background-color: #1e293b;
  color: #e2e8f0;
  border: 1px solid #334155;
  font-size: 0.75rem;
  font-weight: 700;
  padding: 5px 10px;
  border-radius: 999px;
  white-space: nowrap;
}

.pill.turbo {
  background-color: #3b1419;
  border-color: #ef4444;
  color: #fca5a5;
}

.cenario-2d {
  background: linear-gradient(180deg, #0f1520 0%, #172030 78%, #181d26 78%, #181d26 100%);
  border: 1px solid #263248;
  border-radius: 12px;
  overflow: hidden;
  padding: 8px 4px 0;
}

.gol-ilustracao {
  width: 100%;
  height: auto;
  display: block;
}

.peca-visual.oculta {
  display: none;
}

.telemetria {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  margin-top: 14px;
}

.stat-box {
  background-color: #0e121a;
  border: 1px solid #222b3c;
  border-radius: 10px;
  padding: 10px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.stat-label {
  font-size: 0.72rem;
  color: #94a3b8;
}

.stat-valor {
  font-size: 0.98rem;
  font-weight: 800;
}

.destaque-verde {
  color: #34d399;
}

.preparacao-card {
  background-color: #131822;
  border: 1px solid #232c3d;
  border-radius: 16px;
  padding: 16px;
}

.secao-topo {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
}

.secao-topo h3 {
  font-size: 1.05rem;
}

.btn-secundario {
  background-color: #1d2533;
  color: #cbd5e1;
  border: 1px solid #2f3b52;
  border-radius: 8px;
  padding: 6px 10px;
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
}

.dica-pecas {
  color: #94a3b8;
  font-size: 0.85rem;
  margin-bottom: 14px;
}

.lista-pecas {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.peca-item {
  background-color: #0e121a;
  border: 1px solid #222b3c;
  border-radius: 12px;
  padding: 12px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.peca-info h4 {
  font-size: 0.95rem;
  margin-bottom: 3px;
}

.peca-info p {
  font-size: 0.78rem;
  color: #94a3b8;
}

.peca-ganho {
  color: #38bdf8;
  font-size: 0.76rem;
  font-weight: 700;
  margin-top: 4px;
  display: inline-block;
}

.btn-peca {
  min-width: 112px;
  padding: 10px 12px;
  border-radius: 10px;
  border: none;
  font-size: 0.82rem;
  font-weight: 700;
  cursor: pointer;
  flex-shrink: 0;
}

.btn-peca.instalar {
  background-color: #2563eb;
  color: #ffffff;
}

.btn-peca.remover {
  background-color: #334155;
  color: #f8fafc;
}

.btn-peca:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
