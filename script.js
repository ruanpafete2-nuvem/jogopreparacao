(() => {
  "use strict";

  const SAVE_KEY = "ap_garage_2d_v1_save";

  // Opcional: se quiser usar PNGs reais nas pastas assets/, preencha aqui.
  // Enquanto estiver null, o jogo desenha o cenário e o Gol em Canvas 2D.
  const CUSTOM_ASSETS = {
    garageBg: null, // ex.: "assets/cenarios/garagem.png"
    golBody: null   // ex.: "assets/carros/gol-quadrado.png"
  };

  const PARTS_CATALOG = [
    {
      id: "filtro_esportivo",
      name: "Filtro de Ar Esportivo Cônico",
      category: "Admissão",
      price: 650,
      weightDelta: -1.5,
      hpDelta: 3,
      torqueDelta: 0.4,
      compatiblePlatforms: ["VW_BX_AP"],
      compatibleGearboxes: ["MQ_5M", "PV_5M"],
      visualTag: "admissao",
      desc: "Melhora a respiração do AP em giro alto com resposta mais direta."
    },
    {
      id: "coletor_4x1",
      name: "Coletor Dimensionado 4x1 + Escape",
      category: "Escapamento",
      price: 1850,
      weightDelta: -6,
      hpDelta: 8,
      torqueDelta: 1.4,
      compatiblePlatforms: ["VW_BX_AP"],
      compatibleGearboxes: ["MQ_5M", "PV_5M"],
      visualTag: "escape",
      desc: "Reduz contrapressão dos gases de escape e adiciona ponteira esportiva."
    },
    {
      id: "comando_276",
      name: "Comando de Válvulas 276°",
      category: "Motor AP",
      price: 2900,
      weightDelta: 0.5,
      hpDelta: 14,
      torqueDelta: 1.8,
      compatiblePlatforms: ["VW_BX_AP"],
      compatibleGearboxes: ["MQ_5M", "PV_5M"],
      visualTag: "comando",
      desc: "Aumenta o tempo de abertura das válvulas; deixa a lenta mais nervosa."
    },
    {
      id: "suspensao_rosca",
      name: "Suspensão de Rosca Esportiva",
      category: "Chassi",
      price: 2200,
      weightDelta: -3,
      hpDelta: 0,
      torqueDelta: 0,
      compatiblePlatforms: ["VW_BX_AP"],
      compatibleGearboxes: ["MQ_5M", "PV_5M"],
      visualTag: "rebaixado",
      desc: "Baixa a altura do Gol na garagem e firma o conjunto em curvas."
    },
    {
      id: "rodas_orbital_15",
      name: "Rodas Liga Leve Aro 15\" Estilo Orbital",
      category: "Rodas",
      price: 3400,
      weightDelta: -8,
      hpDelta: 2,
      torqueDelta: 0.5,
      compatiblePlatforms: ["VW_BX_AP"],
      compatibleGearboxes: ["MQ_5M", "PV_5M"],
      visualTag: "rodas15",
      desc: "Conjunto mais leve que reduz massa não suspensa e muda o visual lateral."
    }
  ];

  function createDefaultState() {
    return {
      version: 1,
      started: false,
      money: 15000,
      inventory: [], // IDs de peças compradas mas não instaladas
      car: {
        id: "vw_gol_cl_1988",
        name: "VW Gol CL 1988",
        platform: "VW_BX_AP",
        gearbox: "MQ_5M",
        drivetrain: "FWD",
        engineName: "AP 1.6",
        baseHp: 83,
        baseTorque: 13.4,
        baseWeight: 910,
        bodyColor: "#b8292f",
        installedParts: []
      },
      lastSavedAt: null
    };
  }

  let state = loadState();

  const runtime = {
    engineOn: false,
    rpm: 0,
    targetRpm: 0,
    revTimer: 0,
    wheelAngle: 0,
    smokeParticles: [],
    lastFrame: performance.now(),
    audioCtx: null,
    activeDrawerTab: "loja",
    feedbackText: "Toque em Comprar para adicionar peças ao inventário ou instalar direto."
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      const def = createDefaultState();
      return {
        ...def,
        ...parsed,
        inventory: Array.isArray(parsed.inventory) ? parsed.inventory : [],
        car: {
          ...def.car,
          ...(parsed.car || {}),
          installedParts: Array.isArray(parsed.car?.installedParts) ? parsed.car.installedParts : []
        }
      };
    } catch (_) {
      return createDefaultState();
    }
  }

  function saveState(showNotice = false) {
    state.lastSavedAt = new Date().toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit"
    });
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
      if (showNotice) {
        setFeedback(`Progresso salvo às ${state.lastSavedAt}.`);
      }
    } catch (_) {
      if (showNotice) {
        setFeedback("Não foi possível salvar no armazenamento local.");
      }
    }
  }

  function setFeedback(msg) {
    runtime.feedbackText = msg;
    const el = document.getElementById("drawer-feedback");
    if (el) el.textContent = msg;
  }

  function formatBRL(value) {
    return Number(value || 0).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
      maximumFractionDigits: 0
    });
  }

  function isPartCompatible(part, car) {
    const platOk = !part.compatiblePlatforms || part.compatiblePlatforms.includes(car.platform);
    const gearOk = !part.compatibleGearboxes || part.compatibleGearboxes.includes(car.gearbox);
    return platOk && gearOk;
  }

  function computeCarStats(car) {
    let hp = car.baseHp;
    let torque = car.baseTorque;
    let weight = car.baseWeight;
    let lowered = false;
    let sportWheels = false;
    let sportExhaust = false;

    for (const partId of car.installedParts) {
      const part = PARTS_CATALOG.find((p) => p.id === partId);
      if (!part) continue;
      hp += part.hpDelta;
      torque += part.torqueDelta;
      weight += part.weightDelta;
      if (part.visualTag === "rebaixado") lowered = true;
      if (part.visualTag === "rodas15") sportWheels = true;
      if (part.visualTag === "escape") sportExhaust = true;
    }

    const powerToWeight = (hp / Math.max(1, weight)).toFixed(3);

    return {
      hp: Math.round(hp),
      torque: Number(torque.toFixed(1)),
      weight: Math.round(weight),
      powerToWeight,
      lowered,
      sportWheels,
      sportExhaust
    };
  }

  function playEnginePulse(rpm) {
    try {
      if (!runtime.audioCtx) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) return;
        runtime.audioCtx = new AudioContext();
      }
      if (runtime.audioCtx.state === "suspended") {
        runtime.audioCtx.resume();
      }
      const now = runtime.audioCtx.currentTime;
      const osc = runtime.audioCtx.createOscillator();
      const gain = runtime.audioCtx.createGain();
      osc.type = "triangle";
      const freq = 36 + (rpm / 7200) * 125;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.03, now);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.12);
      osc.connect(gain);
      gain.connect(runtime.audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.13);
    } catch (_) {}
  }

  function buyPart(partId, installImmediately = false) {
    const part = PARTS_CATALOG.find((p) => p.id === partId);
    if (!part) return;

    if (!isPartCompatible(part, state.car)) {
      setFeedback(`${part.name} não é compatível com a configuração atual do carro.`);
      return;
    }

    if (state.money < part.price) {
      setFeedback(`Saldo insuficiente para comprar ${part.name}.`);
      return;
    }

    state.money -= part.price;

    if (installImmediately) {
      if (!state.car.installedParts.includes(part.id)) {
        state.car.installedParts.push(part.id);
      }
      setFeedback(`Comprado e instalado: ${part.name}.`);
    } else {
      state.inventory.push(part.id);
      setFeedback(`Adicionado ao inventário: ${part.name}.`);
    }

    saveState(false);
    renderUI();
  }

  function installFromInventory(index) {
    if (index < 0 || index >= state.inventory.length) return;
    const partId = state.inventory[index];
    const part = PARTS_CATALOG.find((p) => p.id === partId);
    if (!part) return;

    if (!isPartCompatible(part, state.car)) {
      setFeedback(`${part.name} incompatível com ${state.car.name}.`);
      return;
    }

    if (state.car.installedParts.includes(partId)) {
      setFeedback(`${part.name} já está instalado no carro.`);
      return;
    }

    state.inventory.splice(index, 1);
    state.car.installedParts.push(partId);
    setFeedback(`Instalado no Gol: ${part.name}.`);
    saveState(false);
    renderUI();
  }

  function removeInstalledPart(partId) {
    const idx = state.car.installedParts.indexOf(partId);
    if (idx === -1) return;
    const part = PARTS_CATALOG.find((p) => p.id === partId);
    state.car.installedParts.splice(idx, 1);
    state.inventory.push(partId);
    setFeedback(`Removido e guardado no inventário: ${part ? part.name : partId}.`);
    saveState(false);
    renderUI();
  }

  function sellInventoryItem(index) {
    if (index < 0 || index >= state.inventory.length) return;
    const partId = state.inventory[index];
    const part = PARTS_CATALOG.find((p) => p.id === partId);
    const refund = part ? Math.round(part.price * 0.7) : 200;
    state.inventory.splice(index, 1);
    state.money += refund;
    setFeedback(`Vendido por ${formatBRL(refund)}: ${part ? part.name : "Peça"}.`);
    saveState(false);
    renderUI();
  }

  function openDrawer(tabName = "loja") {
    runtime.activeDrawerTab = tabName;
    document.getElementById("workshop-drawer")?.classList.remove("hidden");
    renderDrawerTabs();
    renderDrawerPanels();
  }

  function closeDrawer() {
    document.getElementById("workshop-drawer")?.classList.add("hidden");
  }

  function renderDrawerTabs() {
    document.querySelectorAll(".drawer-tab").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tab === runtime.activeDrawerTab);
    });
    document.querySelectorAll(".drawer-panel").forEach((panel) => {
      panel.classList.toggle("active", panel.id === `tab-${runtime.activeDrawerTab}`);
    });
  }

  function renderDrawerPanels() {
    const stats = computeCarStats(state.car);

    // Aba 1: Loja
    const lojaEl = document.getElementById("tab-loja");
    if (lojaEl) {
      lojaEl.innerHTML = "";
      PARTS_CATALOG.forEach((part) => {
        const ownedInstalled = state.car.installedParts.includes(part.id);
        const ownedInv = state.inventory.includes(part.id);
        const compat = isPartCompatible(part, state.car);
        const canAfford = state.money >= part.price;

        const card = document.createElement("div");
        card.className = "item-card";
        card.innerHTML = `
          <div class="item-top">
            <span class="item-title">${part.name}</span>
            <span class="item-price">${formatBRL(part.price)}</span>
          </div>
          <div class="item-desc">${part.desc}</div>
          <div class="item-compat ${compat ? "ok" : ""}">
            ${compat ? "Compatível: Plataforma AP • Câmbio 5M" : "Incompatível"} • ${part.hpDelta >= 0 ? "+" : ""}${part.hpDelta} cv / ${part.torqueDelta >= 0 ? "+" : ""}${part.torqueDelta.toFixed(1)} kgfm / ${part.weightDelta >= 0 ? "+" : ""}${part.weightDelta} kg
          </div>
          <div class="item-actions">
            <button type="button" class="mini-action-btn" data-act="buy" ${!compat || !canAfford || ownedInstalled ? "disabled" : ""}>
              ${ownedInstalled ? "Instalado" : ownedInv ? "Comprar +1" : "Comprar"}
            </button>
            <button type="button" class="mini-action-btn install" data-act="buy-install" ${!compat || !canAfford || ownedInstalled ? "disabled" : ""}>
              Comprar e Instalar
            </button>
          </div>
        `;

        card.querySelector('[data-act="buy"]')?.addEventListener("click", () => buyPart(part.id, false));
        card.querySelector('[data-act="buy-install"]')?.addEventListener("click", () => buyPart(part.id, true));
        lojaEl.appendChild(card);
      });
    }

    // Aba 2: Inventário & Instaladas
    const invEl = document.getElementById("tab-inventario");
    if (invEl) {
      invEl.innerHTML = "";

      const installedTitle = document.createElement("div");
      installedTitle.className = "item-compat ok";
      installedTitle.textContent = `PEÇAS INSTALADAS NO GOL (${state.car.installedParts.length})`;
      invEl.appendChild(installedTitle);

      if (state.car.installedParts.length === 0) {
        const emptyInst = document.createElement("div");
        emptyInst.className = "item-card";
        emptyInst.innerHTML = `<span class="item-desc">Nenhuma peça instalada além do conjunto original AP 1.6.</span>`;
        invEl.appendChild(emptyInst);
      } else {
        state.car.installedParts.forEach((partId) => {
          const part = PARTS_CATALOG.find((p) => p.id === partId);
          if (!part) return;
          const card = document.createElement("div");
          card.className = "item-card";
          card.innerHTML = `
            <div class="item-top">
              <span class="item-title">${part.name}</span>
              <span class="item-price">Ativa</span>
            </div>
            <div class="item-desc">${part.hpDelta >= 0 ? "+" : ""}${part.hpDelta} cv • ${part.torqueDelta >= 0 ? "+" : ""}${part.torqueDelta.toFixed(1)} kgfm • ${part.weightDelta >= 0 ? "+" : ""}${part.weightDelta} kg</div>
            <div class="item-actions">
              <button type="button" class="mini-action-btn remove">Remover para Inventário</button>
            </div>
          `;
          card.querySelector("button")?.addEventListener("click", () => removeInstalledPart(partId));
          invEl.appendChild(card);
        });
      }

      const invTitle = document.createElement("div");
      invTitle.className = "item-compat";
      invTitle.style.marginTop = "6px";
      invTitle.textContent = `NO INVENTÁRIO (${state.inventory.length})`;
      invEl.appendChild(invTitle);

      if (state.inventory.length === 0) {
        const emptyInv = document.createElement("div");
        emptyInv.className = "item-card";
        emptyInv.innerHTML = `<span class="item-desc">Seu inventário está vazio no momento.</span>`;
        invEl.appendChild(emptyInv);
      } else {
        state.inventory.forEach((partId, idx) => {
          const part = PARTS_CATALOG.find((p) => p.id === partId);
          if (!part) return;
          const card = document.createElement("div");
          card.className = "item-card";
          card.innerHTML = `
            <div class="item-top">
              <span class="item-title">${part.name}</span>
              <span class="item-price">Guardada</span>
            </div>
            <div class="item-actions">
              <button type="button" class="mini-action-btn install" data-act="inst">Instalar</button>
              <button type="button" class="mini-action-btn remove" data-act="sell">Vender (${formatBRL(Math.round(part.price * 0.7))})</button>
            </div>
          `;
          card.querySelector('[data-act="inst"]')?.addEventListener("click", () => installFromInventory(idx));
          card.querySelector('[data-act="sell"]')?.addEventListener("click", () => sellInventoryItem(idx));
          invEl.appendChild(card);
        });
      }
    }

    // Aba 3: Ficha e Save
    const fichaEl = document.getElementById("tab-ficha");
    if (fichaEl) {
      fichaEl.innerHTML = `
        <div class="spec-box">
          <div class="spec-row"><span>Veículo</span><strong>${state.car.name}</strong></div>
          <div class="spec-row"><span>Motor</span><strong>${state.car.engineName} (${state.car.platform})</strong></div>
          <div class="spec-row"><span>Câmbio / Tração</span><strong>${state.car.gearbox} / ${state.car.drivetrain}</strong></div>
          <div class="spec-row"><span>Potência</span><strong>${stats.hp} cv</strong></div>
          <div class="spec-row"><span>Torque</span><strong>${stats.torque.toFixed(1)} kgfm</strong></div>
          <div class="spec-row"><span>Peso Estimado</span><strong>${stats.weight} kg</strong></div>
          <div class="spec-row"><span>Relação Peso/Potência</span><strong>${stats.powerToWeight} cv/kg</strong></div>
          <div class="spec-row"><span>Último Save</span><strong>${state.lastSavedAt || "Automático"}</strong></div>
        </div>
        <button type="button" class="btn-primary" id="btn-drawer-save">Salvar Agora</button>
        <button type="button" class="btn-secondary" id="btn-drawer-reset">Resetar Jogo (R$ 15.000)</button>
      `;

      fichaEl.querySelector("#btn-drawer-save")?.addEventListener("click", () => {
        saveState(true);
        renderDrawerPanels();
      });
      fichaEl.querySelector("#btn-drawer-reset")?.addEventListener("click", () => {
        resetGame();
      });
    }

    const fb = document.getElementById("drawer-feedback");
    if (fb) fb.textContent = runtime.feedbackText;
  }

  function renderUI() {
    const stats = computeCarStats(state.car);

    document.getElementById("hud-top")?.classList.toggle("hud-hidden", !state.started);
    document.getElementById("garage-dock")?.classList.toggle("hud-hidden", !state.started);
    document.getElementById("start-overlay")?.classList.toggle("hidden", state.started);

    const nameEl = document.getElementById("hud-car-name");
    const specEl = document.getElementById("hud-car-spec");
    const moneyEl = document.getElementById("hud-money");

    if (nameEl) nameEl.textContent = state.car.name;
    if (specEl) specEl.textContent = `${state.car.engineName} • ${stats.hp} cv • ${stats.torque.toFixed(1)} kgfm • ${stats.weight} kg`;
    if (moneyEl) moneyEl.textContent = formatBRL(state.money);

    const engBtn = document.getElementById("btn-toggle-engine");
    if (engBtn) {
      engBtn.textContent = runtime.engineOn ? "Desligar" : "Ligar Motor";
      engBtn.classList.toggle("active-state", runtime.engineOn);
    }

    if (!document.getElementById("workshop-drawer")?.classList.contains("hidden")) {
      renderDrawerTabs();
      renderDrawerPanels();
    }
  }

  // Cenário lateral da garagem + VW Gol Quadrado em Canvas 2D
  function drawGarageScene(ctx, w, h, stats, now) {
    // Fundo da garagem
    const wallGrad = ctx.createLinearGradient(0, 0, 0, h * 0.75);
    wallGrad.addColorStop(0, "#141b26");
    wallGrad.addColorStop(1, "#0d121a");
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, w, h * 0.75);

    // Faixa de parede da oficina
    ctx.fillStyle = "#192230";
    ctx.fillRect(0, h * 0.44, w, h * 0.31);
    ctx.strokeStyle = "rgba(255,255,255,0.08)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.44);
    ctx.lineTo(w, h * 0.44);
    ctx.stroke();

    // Prateleira e bancada de oficina à esquerda
    ctx.fillStyle = "#222d3f";
    ctx.fillRect(46, 155, 175, 10);
    ctx.fillRect(42, 290, 210, 115);
    ctx.fillStyle = "#34435c";
    ctx.fillRect(36, 282, 222, 10);

    // Piso da garagem
    const floorGrad = ctx.createLinearGradient(0, h * 0.75, 0, h);
    floorGrad.addColorStop(0, "#1d2430");
    floorGrad.addColorStop(1, "#11151d");
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, h * 0.75, w, h * 0.25);

    ctx.strokeStyle = "rgba(255,255,255,0.14)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.75);
    ctx.lineTo(w, h * 0.75);
    ctx.stroke();

    // Faixa de guia no piso
    ctx.strokeStyle = "rgba(244, 162, 97, 0.28)";
    ctx.setLineDash([24, 16]);
    ctx.beginPath();
    ctx.moveTo(120, h * 0.87);
    ctx.lineTo(w - 120, h * 0.87);
    ctx.stroke();
    ctx.setLineDash([]);

    // Vibração do motor
    const vibY = runtime.engineOn
      ? Math.sin(now * (0.04 + runtime.rpm * 0.000015)) * (1.2 + runtime.rpm / 2800)
      : 0;
    const dropPx = stats.lowered ? 12 : 0;
    const groundY = h * 0.75;
    const wheelRadius = stats.sportWheels ? 46 : 43;
    const wheelY = groundY - wheelRadius;
    const bodyBaseY = wheelY + dropPx + vibY;

    // Sombra embaixo do Gol
    ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
    ctx.beginPath();
    ctx.ellipse(500, groundY + 4, 245, 13, 0, 0, Math.PI * 2);
    ctx.fill();

    // Fumaça do escapamento
    for (let i = runtime.smokeParticles.length - 1; i >= 0; i--) {
      const p = runtime.smokeParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.r += 0.35;
      p.alpha -= 0.015;
      if (p.alpha <= 0) {
        runtime.smokeParticles.splice(i, 1);
        continue;
      }
      ctx.fillStyle = `rgba(210, 220, 232, ${p.alpha})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Ponteira do escapamento (traseira esquerda)
    ctx.strokeStyle = stats.sportExhaust ? "#e2e8f0" : "#64748b";
    ctx.lineWidth = stats.sportExhaust ? 9 : 6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(278, bodyBaseY - 14);
    ctx.lineTo(246, bodyBaseY - 12);
    ctx.stroke();

    // Carroceria do VW Gol Quadrado (vista lateral)
    ctx.fillStyle = state.car.bodyColor;
    ctx.strokeStyle = "#0b0e14";
    ctx.lineWidth = 4;
    ctx.lineJoin = "round";

    ctx.beginPath();
    ctx.moveTo(276, bodyBaseY - 18);
    ctx.lineTo(284, bodyBaseY - 82);
    ctx.lineTo(318, bodyBaseY - 148);
    ctx.lineTo(568, bodyBaseY - 148);
    ctx.lineTo(626, bodyBaseY - 84);
    ctx.lineTo(714, bodyBaseY - 72);
    ctx.lineTo(718, bodyBaseY - 22);
    ctx.lineTo(702, bodyBaseY - 12);
    ctx.lineTo(286, bodyBaseY - 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Janelas laterais características do Gol quadrado
    ctx.fillStyle = "#101a28";
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(334, bodyBaseY - 88);
    ctx.lineTo(354, bodyBaseY - 138);
    ctx.lineTo(465, bodyBaseY - 138);
    ctx.lineTo(465, bodyBaseY - 88);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(478, bodyBaseY - 88);
    ctx.lineTo(478, bodyBaseY - 138);
    ctx.lineTo(558, bodyBaseY - 138);
    ctx.lineTo(605, bodyBaseY - 88);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Coluna central e friso lateral
    ctx.fillStyle = "#111620";
    ctx.fillRect(280, bodyBaseY - 42, 434, 8);
    ctx.fillStyle = "#cbd5e1";
    ctx.fillRect(435, bodyBaseY - 74, 22, 5);

    // Farol dianteiro e lanterna traseira
    ctx.fillStyle = "#fde68a";
    ctx.fillRect(694, bodyBaseY - 64, 18, 16);
    ctx.fillStyle = "#ef4444";
    ctx.fillRect(278, bodyBaseY - 66, 12, 20);

    // Para-choques
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(712, bodyBaseY - 30, 14, 18);
    ctx.fillRect(266, bodyBaseY - 30, 14, 18);

    // Rodas girando
    const wheelPositionsX = [362, 628];
    wheelPositionsX.forEach((wx) => {
      ctx.fillStyle = "#07090d";
      ctx.beginPath();
      ctx.arc(wx, wheelY, wheelRadius + 7, Math.PI, 0);
      ctx.fill();

      ctx.fillStyle = "#151b24";
      ctx.beginPath();
      ctx.arc(wx, wheelY, wheelRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#07090d";
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.save();
      ctx.translate(wx, wheelY);
      ctx.rotate(runtime.wheelAngle);

      ctx.fillStyle = stats.sportWheels ? "#e2e8f0" : "#94a3b8";
      ctx.beginPath();
      ctx.arc(0, 0, wheelRadius * 0.62, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = stats.sportWheels ? "#334155" : "#475569";
      ctx.lineWidth = 3.5;
      for (let i = 0; i < 4; i++) {
        const ang = (i * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(Math.cos(ang) * -wheelRadius * 0.52, Math.sin(ang) * -wheelRadius * 0.52);
        ctx.lineTo(Math.cos(ang) * wheelRadius * 0.52, Math.sin(ang) * wheelRadius * 0.52);
        ctx.stroke();
      }

      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // Indicador compacto de RPM no canto do Canvas
    ctx.fillStyle = "rgba(10, 14, 21, 0.75)";
    ctx.fillRect(w - 196, 16, 180, 34);
    ctx.strokeStyle = "rgba(255,255,255,0.12)";
    ctx.lineWidth = 1;
    ctx.strokeRect(w - 196, 16, 180, 34);

    ctx.fillStyle = runtime.engineOn ? "#2ec4b6" : "#9aa7b8";
    ctx.font = "700 12px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillText(
      runtime.engineOn ? `MOTOR AP • ${Math.round(runtime.rpm)} RPM` : "MOTOR DESLIGADO",
      w - 184,
      38
    );
  }

  function stepSimulation(now) {
    const dt = Math.min(0.05, (now - runtime.lastFrame) / 1000);
    runtime.lastFrame = now;

    const hasCam = state.car.installedParts.includes("comando_276");
    const idleRpm = hasCam ? 1080 + Math.sin(now * 0.024) * 150 : 900;

    if (runtime.engineOn) {
      if (runtime.revTimer > 0) {
        runtime.revTimer -= dt;
        runtime.targetRpm = 6800;
      } else {
        runtime.targetRpm = idleRpm;
      }
      runtime.rpm += (runtime.targetRpm - runtime.rpm) * Math.min(1, dt * 8.5);
      runtime.wheelAngle += dt * (runtime.rpm / 1400);

      if (Math.random() < (runtime.rpm > 3500 ? 0.55 : 0.16)) {
        runtime.smokeParticles.push({
          x: 244,
          y: 355,
          vx: -1.4 - Math.random() * 1.8,
          vy: -0.35 - Math.random() * 0.55,
          r: 4 + Math.random() * 3.5,
          alpha: 0.45
        });
      }
    } else {
      runtime.rpm += (0 - runtime.rpm) * Math.min(1, dt * 10);
      if (runtime.rpm < 20) runtime.rpm = 0;
    }

    const canvas = document.getElementById("game-canvas");
    if (canvas) {
      const ctx = canvas.getContext("2d");
      if (ctx) {
        const stats = computeCarStats(state.car);
        drawGarageScene(ctx, canvas.width, canvas.height, stats, now);
      }
    }

    requestAnimationFrame(stepSimulation);
  }

  function resetGame() {
    state = createDefaultState();
    state.started = true;
    runtime.engineOn = false;
    runtime.rpm = 0;
    setFeedback("Jogo reiniciado com R$ 15.000 e VW Gol CL 1988 original.");
    saveState(false);
    renderUI();
  }

  function bindEvents() {
    document.getElementById("btn-start-game")?.addEventListener("click", () => {
      state.started = true;
      runtime.engineOn = true;
      runtime.rpm = 1100;
      playEnginePulse(1200);
      saveState(false);
      renderUI();
    });

    document.getElementById("btn-reset-save")?.addEventListener("click", () => {
      resetGame();
    });

    document.getElementById("btn-hud-save")?.addEventListener("click", () => {
      saveState(true);
    });

    document.getElementById("btn-hud-menu")?.addEventListener("click", () => {
      openDrawer("loja");
    });

    document.getElementById("btn-open-workshop")?.addEventListener("click", () => {
      openDrawer("loja");
    });

    document.getElementById("btn-open-status")?.addEventListener("click", () => {
      openDrawer("ficha");
    });

    document.getElementById("btn-close-drawer")?.addEventListener("click", () => {
      closeDrawer();
    });

    document.querySelectorAll(".drawer-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.dataset.tab) openDrawer(btn.dataset.tab);
      });
    });

    document.getElementById("btn-toggle-engine")?.addEventListener("click", () => {
      runtime.engineOn = !runtime.engineOn;
      if (runtime.engineOn) {
        runtime.rpm = 1150;
        playEnginePulse(1300);
      } else {
        runtime.revTimer = 0;
      }
      renderUI();
    });

    document.getElementById("btn-rev-engine")?.addEventListener("click", () => {
      runtime.engineOn = true;
      runtime.revTimer = 0.85;
      playEnginePulse(6600);
      renderUI();
    });

    // Toque direto no carro ou bancada dentro do Canvas
    document.getElementById("game-canvas")?.addEventListener("click", (ev) => {
      if (!state.started) return;
      const rect = ev.currentTarget.getBoundingClientRect();
      const scaleX = ev.currentTarget.width / rect.width;
      const scaleY = ev.currentTarget.height / rect.height;
      const x = (ev.clientX - rect.left) * scaleX;
      const y = (ev.clientY - rect.top) * scaleY;

      // Bancada esquerda abre a oficina
      if (x >= 35 && x <= 260 && y >= 275 && y <= 415) {
        openDrawer("loja");
        return;
      }

      // Toque no Gol acelera o motor
      if (x >= 270 && x <= 725 && y >= 240 && y <= 440) {
        runtime.engineOn = true;
        runtime.revTimer = 0.7;
        playEnginePulse(6200);
        renderUI();
      }
    });
  }

  function init() {
    bindEvents();
    renderUI();
    requestAnimationFrame(stepSimulation);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
